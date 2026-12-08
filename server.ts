import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
let primaryCooldownUntil = 0;

function isTransientModelError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const lower = msg.toLowerCase();
  const status = (err as { status?: number })?.status;
  return (
    status === 503 ||
    status === 504 ||
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('try again later')
  );
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  const callFallback = () => {
    const { thinkingConfig: _omitThinking, ...restConfig } = (params.config ?? {}) as Record<
      string,
      unknown
    >;
    return ai.models.generateContent({
      model: FALLBACK_MODEL,
      ...params,
      config: restConfig,
    });
  };

  // Skip waiting on primary while it is actively returning 503 high-demand errors
  if (Date.now() < primaryCooldownUntil) {
    return await callFallback();
  }

  try {
    return await ai.models.generateContent({
      model: PRIMARY_MODEL,
      ...params,
    });
  } catch (err) {
    if (!isTransientModelError(err)) {
      throw err;
    }
    primaryCooldownUntil = Date.now() + 90_000;
    return await callFallback();
  }
}

function safeParseJson<T>(raw: string | undefined, fallback: T): T {
  const cleaned = (raw ?? '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) return fallback;
  return JSON.parse(cleaned) as T;
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const message = err instanceof Error ? err.message : 'Unexpected server error while calling Gemini API.';
  const lower = message.toLowerCase();
  if (lower.includes('not configured')) {
    return { status: 503, message };
  }
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please check your API key in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API quota exceeded. Please try again shortly or upgrade your key in Settings > Secrets.',
    };
  }
  if (isTransientModelError(err)) {
    return {
      status: 503,
      message: 'Gemini vision service is temporarily busy due to high demand. Please retry in a few seconds.',
    };
  }
  return { status: 500, message };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.post('/api/gemini/analyze', async (req, res) => {
    try {
      const { prompt, context, history } = req.body as {
        prompt?: string;
        context?: string;
        history?: Array<{ role: string; text: string }>;
      };
      if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 2) {
        return res.status(400).json({ error: 'Please provide a valid environmental question.' });
      }
      if (prompt.length > 1500) {
        return res.status(400).json({ error: 'Question must be 1,500 characters or fewer.' });
      }

      const ai = getGeminiClient();
      const contextBlock =
        context && typeof context === 'string'
          ? `Current EcoVision AI Dashboard Context:\n${context.slice(0, 1400)}\n`
          : '';

      const safeHistory = Array.isArray(history)
        ? history
            .filter(
              (m) =>
                m &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.text === 'string' &&
                m.text.trim().length > 0
            )
            .slice(-6)
            .map((m) => `${m.role === 'user' ? 'Student' : 'Analyst'}: ${m.text.trim().slice(0, 500)}`)
            .join('\n')
        : '';

      const historyBlock = safeHistory ? `\nRecent Conversation:\n${safeHistory}\n` : '';

      const response = await generateWithFallback(ai, {
        contents: `${contextBlock}${historyBlock}\nStudent Question: ${prompt.trim()}`,
        config: {
          systemInstruction:
            'You are the EcoVision AI Environmental Analyst helping students learn environmental science and take real sustainability action. Provide clear, scientifically accurate, friendly, and actionable answers covering air quality (AQI/PM2.5), satellite vegetation/NDVI, water quality (pH, DO, turbidity, TDS), waste segregation, climate change, biodiversity, and Indian cities/states. Reply in the same language the student uses (English, Hindi, or Hinglish). Keep answers concise (under 240 words), formatted with clean short paragraphs or bullet points, and never claim live real-world sensor access beyond the provided sample dashboard metrics.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text?.trim();
      if (!text) {
        return res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
      }
      return res.json({ reply: text });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/gemini/quiz', async (req, res) => {
    try {
      const { topic, difficulty } = req.body as { topic?: string; difficulty?: string };
      const allowedTopics = [
        'Air Pollution',
        'Water Conservation',
        'Plastic Pollution',
        'Recycling',
        'Climate Change',
        'Biodiversity',
        'Sustainability',
      ];
      const allowedDifficulties = ['Beginner', 'Intermediate', 'Advanced'];

      const safeTopic = allowedTopics.includes(topic ?? '') ? (topic as string) : 'Sustainability';
      const safeDifficulty = allowedDifficulties.includes(difficulty ?? '')
        ? (difficulty as string)
        : 'Intermediate';

      const ai = getGeminiClient();
      const response = await generateWithFallback(ai, {
        contents: `Create a 4-question multiple-choice environmental quiz on "${safeTopic}" at the "${safeDifficulty}" difficulty level. Each question must have exactly 4 distinct answer choices, one unambiguous correct answer index (0 to 3), and a concise scientific explanation (1 to 2 sentences). Also include a crisp quiz title and a 1-sentence description.`,
        config: {
          systemInstruction:
            'You are an environmental science educator building accurate multiple-choice assessments for EcoRewards. Avoid trick questions and ensure every fact and number is scientifically sound.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['title', 'description', 'questions'],
          },
        },
      });

      const parsed = safeParseJson<{
        title: string;
        description: string;
        questions: Array<{
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }>;
      }>(response.text, { title: '', description: '', questions: [] });

      if (!parsed.questions || parsed.questions.length === 0) {
        return res.status(502).json({ error: 'Unable to parse generated quiz questions.' });
      }

      const normalizedQuestions = parsed.questions.slice(0, 4).map((q, idx) => ({
        id: `ai-q-${Date.now()}-${idx}`,
        question: q.question,
        options: q.options.slice(0, 4),
        correctIndex: Math.min(Math.max(Number(q.correctIndex) || 0, 0), 3),
        explanation: q.explanation,
      }));

      return res.json({
        title: parsed.title,
        description: parsed.description,
        topic: safeTopic,
        difficulty: safeDifficulty,
        questions: normalizedQuestions,
      });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/gemini/waste-sort', async (req, res) => {
    try {
      const { item } = req.body as { item?: string };
      if (!item || typeof item !== 'string' || item.trim().length < 2) {
        return res.status(400).json({ error: 'Please enter a waste item to classify.' });
      }
      if (item.length > 200) {
        return res.status(400).json({ error: 'Item description must be 200 characters or fewer.' });
      }

      const ai = getGeminiClient();
      const response = await generateWithFallback(ai, {
        contents: `Classify this item for proper waste management and recycling: "${item.trim()}".`,
        config: {
          systemInstruction:
            'You are a municipal waste diversion advisor. Return the single best bin category (Recycling, Compost / Organics, E-Waste, Hazardous, or General Waste), a short preparation step, environmental impact note, and whether it can commonly be reused.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              preparation: { type: Type.STRING },
              impactNote: { type: Type.STRING },
              reusable: { type: Type.BOOLEAN },
            },
            required: ['category', 'preparation', 'impactNote', 'reusable'],
          },
        },
      });

      const parsed = safeParseJson(response.text, {
        category: 'General Waste',
        preparation: 'Follow local municipal segregation guidelines.',
        impactNote: 'Proper sorting keeps recyclables clean and out of landfills.',
        reusable: false,
      });
      return res.json(parsed);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/gemini/scan-garbage', async (req, res) => {
    try {
      const { imageBase64, mimeType, note } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        note?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string' || imageBase64.length < 50) {
        return res.status(400).json({ error: 'Please capture or upload a clear photo of the waste item.' });
      }

      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
      const safeMime = allowedMimes.includes(mimeType ?? '') ? (mimeType as string) : 'image/jpeg';
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

      const ai = getGeminiClient();
      const extraNote = note && typeof note === 'string' && note.trim()
        ? ` User note: "${note.trim().slice(0, 150)}".`
        : '';

      const imagePart = {
        inlineData: {
          mimeType: safeMime,
          data: cleanBase64,
        },
      };
      const textPart = {
        text: `Identify the primary garbage, packaging, recyclable, organic, or electronic waste item shown in this photo and provide proper environmental disposal guidance.${extraNote}`,
      };

      const response = await generateWithFallback(ai, {
        contents: { parts: [imagePart, textPart] },
        config: {
          systemInstruction:
            'You are the EcoVision AI Garbage & Recycling Vision Scanner. Examine the image carefully. Classify the main item into one of: "Recycling", "Compost / Organics", "E-Waste", "Hazardous", or "General Waste". Assign a matching binColor ("Blue Bin (Dry Recycling)", "Green Bin (Wet / Compost)", "Purple Bin (E-Waste Drop-Off)", "Red Bin (Hazardous Waste)", or "Grey Bin (General Landfill)"). Estimate confidencePct (0-100), realistic estimatedCo2SavedKg (0.01 to 2.5 if properly diverted), concise preparation step, a 1-sentence environmentalTip, and suggestedCoins (10 for general waste, 15 for compost/recycling, 25 for e-waste/hazardous proper handling). If the image does not clearly show a waste item, set category to "General Waste", confidencePct low, and explain honestly in itemName and preparation.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              itemName: { type: Type.STRING },
              category: { type: Type.STRING },
              binColor: { type: Type.STRING },
              confidencePct: { type: Type.INTEGER },
              recyclable: { type: Type.BOOLEAN },
              preparation: { type: Type.STRING },
              estimatedCo2SavedKg: { type: Type.NUMBER },
              environmentalTip: { type: Type.STRING },
              suggestedCoins: { type: Type.INTEGER },
            },
            required: [
              'itemName',
              'category',
              'binColor',
              'confidencePct',
              'recyclable',
              'preparation',
              'estimatedCo2SavedKg',
              'environmentalTip',
              'suggestedCoins',
            ],
          },
        },
      });

      const rawParsed = safeParseJson<Record<string, unknown>>(response.text, {});
      const normalized = {
        itemName: String(rawParsed.itemName || 'Unidentified Waste Item'),
        category: String(rawParsed.category || 'General Waste'),
        binColor: String(rawParsed.binColor || 'Grey Bin (General Landfill)'),
        confidencePct: Math.min(100, Math.max(0, Math.round(Number(rawParsed.confidencePct) || 75))),
        recyclable: Boolean(rawParsed.recyclable),
        preparation: String(
          rawParsed.preparation || 'Empty and rinse if recyclable, then place in the matching bin.'
        ),
        estimatedCo2SavedKg: Math.max(0.01, Number(rawParsed.estimatedCo2SavedKg) || 0.12),
        environmentalTip: String(
          rawParsed.environmentalTip || 'Source segregation keeps dry recyclables clean and reusable.'
        ),
        suggestedCoins: Math.min(25, Math.max(5, Math.round(Number(rawParsed.suggestedCoins) || 15))),
      };
      return res.json(normalized);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use((req, res, next) => {
      if (req.path === '/' || req.path.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store');
      }
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EcoVision AI server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start EcoVision AI server:', err);
  process.exit(1);
});
