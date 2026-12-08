import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import type { EcoTopic, QuizAttempt, QuizCadence, QuizDifficulty, QuizItem } from '../types';

const TOPICS: Array<EcoTopic | 'All'> = [
  'All',
  'Air Pollution',
  'Water Conservation',
  'Plastic Pollution',
  'Recycling',
  'Climate Change',
  'Biodiversity',
  'Sustainability',
];

const CADENCES: Array<QuizCadence | 'All'> = ['All', 'Daily', 'Weekly', 'Monthly', 'Sponsored'];
const DIFFICULTIES: Array<QuizDifficulty | 'All'> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const EcoQuizView: React.FC = () => {
  const { state, recordQuizCompletion, addCustomQuiz } = useEcoRewards();

  const [cadenceFilter, setCadenceFilter] = useState<QuizCadence | 'All'>('All');
  const [topicFilter, setTopicFilter] = useState<EcoTopic | 'All'>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<QuizDifficulty | 'All'>('All');
  const [viewMode, setViewMode] = useState<'browse' | 'history'>('browse');

  // Active quiz session
  const [activeQuiz, setActiveQuiz] = useState<QuizItem | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finishedAttempt, setFinishedAttempt] = useState<QuizAttempt | null>(null);

  // Gemini AI Quiz generator
  const [showAiGenerator, setShowAiGenerator] = useState(false);
  const [aiTopic, setAiTopic] = useState<EcoTopic>('Air Pollution');
  const [aiDifficulty, setAiDifficulty] = useState<QuizDifficulty>('Intermediate');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const filteredQuizzes = useMemo(() => {
    return state.quizzes.filter((q) => {
      if (cadenceFilter !== 'All' && q.cadence !== cadenceFilter) return false;
      if (topicFilter !== 'All' && q.topic !== topicFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [state.quizzes, cadenceFilter, topicFilter, difficultyFilter]);

  const startQuiz = (quiz: QuizItem) => {
    setActiveQuiz(quiz);
    setQIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinishedAttempt(null);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return; // Lock choice for instant feedback
    setSelectedOption(idx);
    setAnswers((prev) => [...prev, idx]);
  };

  const handleNextQuestion = () => {
    if (!activeQuiz || selectedOption === null) return;
    if (qIndex + 1 < activeQuiz.questions.length) {
      setQIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      const correctCount = activeQuiz.questions.reduce(
        (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
        0
      );
      const attempt = recordQuizCompletion(activeQuiz, correctCount);
      setFinishedAttempt(attempt);
    }
  };

  const handleGenerateAiQuiz = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/gemini/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: aiTopic, difficulty: aiDifficulty }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'Failed to generate AI quiz.');
        return;
      }
      const rewardMap: Record<QuizDifficulty, number> = {
        Beginner: 35,
        Intermediate: 55,
        Advanced: 80,
      };
      const generated: QuizItem = {
        id: `quiz-ai-${Date.now()}`,
        title: data.title,
        description: data.description,
        cadence: 'Daily',
        topic: data.topic,
        difficulty: data.difficulty,
        coinReward: rewardMap[aiDifficulty],
        estimatedMinutes: 4,
        passThresholdPct: 60,
        isAiGenerated: true,
        questions: data.questions,
      };
      addCustomQuiz(generated);
      setShowAiGenerator(false);
      startQuiz(generated);
    } catch {
      setAiError('Network error reaching /api/gemini/quiz.');
    } finally {
      setAiLoading(false);
    }
  };

  // Active Quiz Runner View
  if (activeQuiz) {
    if (finishedAttempt) {
      return (
        <div className="max-w-2xl mx-auto bg-white border border-[#dbe6de] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#465e51]">
              {activeQuiz.cadence} · {activeQuiz.topic} · {activeQuiz.difficulty}
            </p>
            <h1 className="text-2xl font-semibold text-[#0f2419]">
              {finishedAttempt.passed ? 'Quiz Passed!' : 'Keep Practicing'}
            </h1>
            <p className="text-sm text-[#465e51]">{activeQuiz.title}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 py-5 border-y border-[#edf4ef]">
            <div>
              <p className="text-xs text-[#465e51]">Score</p>
              <p
                className={`text-3xl font-mono font-semibold tabular-nums mt-1 ${
                  finishedAttempt.passed ? 'text-[#15803d]' : 'text-red-700'
                }`}
              >
                {finishedAttempt.scorePct}%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#465e51]">Correct Answers</p>
              <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-1">
                {finishedAttempt.correctCount}/{finishedAttempt.totalQuestions}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#465e51]">Demo Coins Awarded</p>
              <p className="text-3xl font-mono font-semibold tabular-nums text-[#15803d] mt-1">
                +{finishedAttempt.coinsAwarded}
              </p>
            </div>
          </div>

          {finishedAttempt.duplicatePrevented && (
            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Duplicate reward prevented: You already earned Eco Coins for this quiz previously.
              This practice retake score has been saved to your history.
            </div>
          )}

          {!finishedAttempt.passed && (
            <div className="p-3.5 rounded-lg bg-[#f6faf7] border border-[#dbe6de] text-xs text-[#465e51]">
              You need at least <span className="font-mono font-semibold">{activeQuiz.passThresholdPct}%</span> to earn the{' '}
              <span className="font-mono font-semibold">{activeQuiz.coinReward}</span> Demo Eco Coins reward. Review the explanations and try again.
            </div>
          )}

          {finishedAttempt.coinsAwarded > 0 && activeQuiz.cadence === 'Monthly' && (
            <div className="p-3.5 rounded-lg bg-[#e6f4ea] border border-[#15803d]/30 text-xs text-[#14532d]">
              Bonus: A downloadable platform learning certificate has been automatically added to your Eco Certificates vault.
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveQuiz(null)}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg transition-colors"
            >
              Back to Quizzes
            </button>
            <button
              onClick={() => startQuiz(activeQuiz)}
              className="px-4 py-2.5 text-sm font-medium text-[#0f2419] bg-[#edf4ef] hover:bg-[#dcebe1] rounded-lg transition-colors flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Quiz</span>
            </button>
          </div>
        </div>
      );
    }

    const question = activeQuiz.questions[qIndex];
    const progressPct = Math.round(((qIndex + (selectedOption !== null ? 1 : 0)) / activeQuiz.questions.length) * 100);
    const isCorrect = selectedOption === question.correctIndex;
    const alreadyClaimed = state.claimedRewardKeys.includes(`quiz:${activeQuiz.id}`);

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActiveQuiz(null)}
            className="flex items-center gap-1.5 text-xs font-medium text-[#465e51] hover:text-[#0f2419]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Exit quiz</span>
          </button>
          <span className="text-xs text-[#465e51] font-mono tabular-nums">
            Question {qIndex + 1} of {activeQuiz.questions.length}
            {alreadyClaimed ? ' · Practice Mode (0 coins)' : ` · +${activeQuiz.coinReward} Demo Coins`}
          </span>
        </div>

        <div className="h-2 bg-[#e1ece5] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#15803d] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="bg-white border border-[#dbe6de] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs text-[#465e51]">
              {activeQuiz.topic} · {activeQuiz.difficulty} · {activeQuiz.title}
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0f2419] mt-2 leading-snug">
              {question.question}
            </h2>
          </div>

          <div className="space-y-3">
            {question.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isAnswer = question.correctIndex === idx;
              let styleClass =
                'bg-[#f6faf7] border-[#dbe6de] text-[#0f2419] hover:border-[#15803d] hover:bg-[#edf4ef]';

              if (selectedOption !== null) {
                if (isAnswer) {
                  styleClass = 'bg-[#e6f4ea] border-[#15803d] text-[#0f2419] font-medium';
                } else if (isSelected && !isAnswer) {
                  styleClass = 'bg-red-50 border-red-400 text-red-900';
                } else {
                  styleClass = 'bg-white border-[#e5ede7] text-[#465e51] opacity-70';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={selectedOption !== null}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${styleClass}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs mt-0.5 text-[#465e51]">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span>{opt}</span>
                  </div>
                  {selectedOption !== null && isAnswer && (
                    <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0" />
                  )}
                  {selectedOption !== null && isSelected && !isAnswer && (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div
              className={`p-4 rounded-xl border text-sm space-y-1 ${
                isCorrect
                  ? 'bg-[#e6f4ea] border-[#15803d]/30 text-[#14532d]'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              <p className="font-semibold text-xs">
                {isCorrect ? 'Correct answer' : 'Not quite — explanation'}
              </p>
              <p className="text-xs leading-relaxed">{question.explanation}</p>
            </div>
          )}

          <div className="flex justify-end">
            <button
              disabled={selectedOption === null}
              onClick={handleNextQuestion}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-40 rounded-lg transition-colors flex items-center gap-2"
            >
              <span>{qIndex + 1 === activeQuiz.questions.length ? 'Finish & Calculate Score' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Browse & History View
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#465e51]">
            EcoRewards · Daily, Weekly &amp; Monthly Assessments
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Eco Quiz Arena
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-lg border border-[#dbe6de]">
            <button
              onClick={() => setViewMode('browse')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'browse' ? 'bg-white text-[#0f2419] shadow-sm' : 'text-[#465e51]'
              }`}
            >
              Quizzes ({state.quizzes.length})
            </button>
            <button
              onClick={() => setViewMode('history')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'history' ? 'bg-white text-[#0f2419] shadow-sm' : 'text-[#465e51]'
              }`}
            >
              History ({state.quizAttempts.length})
            </button>
          </div>
          <button
            onClick={() => setShowAiGenerator((v) => !v)}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Quiz</span>
          </button>
        </div>
      </div>

      {showAiGenerator && (
        <div className="bg-white border border-[#15803d]/30 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0f2419]">Generate Custom Quiz with Gemini</h2>
              <p className="text-xs text-[#465e51] mt-0.5">
                Creates a fresh 4-question multiple-choice quiz with scientific explanations via the server-side Gemini API.
              </p>
            </div>
            <button
              onClick={() => setShowAiGenerator(false)}
              className="text-xs text-[#465e51] hover:text-[#0f2419]"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value as EcoTopic)}
              className="px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            >
              {TOPICS.filter((t) => t !== 'All').map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={aiDifficulty}
              onChange={(e) => setAiDifficulty(e.target.value as QuizDifficulty)}
              className="px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            >
              <option value="Beginner">Beginner (+35 Coins)</option>
              <option value="Intermediate">Intermediate (+55 Coins)</option>
              <option value="Advanced">Advanced (+80 Coins)</option>
            </select>
            <button
              disabled={aiLoading}
              onClick={handleGenerateAiQuiz}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-50 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{aiLoading ? 'Generating...' : 'Generate & Start'}</span>
            </button>
          </div>
          {aiError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {aiError}
            </div>
          )}
        </div>
      )}

      {viewMode === 'browse' ? (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-lg border border-[#dbe6de] overflow-x-auto">
              {CADENCES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCadenceFilter(c)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    cadenceFilter === c
                      ? 'bg-white text-[#0f2419] shadow-sm'
                      : 'text-[#465e51] hover:text-[#0f2419]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value as EcoTopic | 'All')}
                className="px-3 py-2 text-xs bg-white border border-[#dbe6de] rounded-lg text-[#0f2419]"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All topics' : t}
                  </option>
                ))}
              </select>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as QuizDifficulty | 'All')}
                className="px-3 py-2 text-xs bg-white border border-[#dbe6de] rounded-lg text-[#0f2419]"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All difficulties' : d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredQuizzes.length === 0 ? (
            <div className="bg-white border border-[#dbe6de] rounded-xl p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[#0f2419]">No quizzes match the selected filters.</p>
              <button
                onClick={() => {
                  setCadenceFilter('All');
                  setTopicFilter('All');
                  setDifficultyFilter('All');
                }}
                className="px-4 py-2 text-xs font-semibold text-[#15803d] bg-[#e6f4ea] rounded-lg"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredQuizzes.map((quiz) => {
                const claimed = state.claimedRewardKeys.includes(`quiz:${quiz.id}`);
                const bestAttempt = state.quizAttempts
                  .filter((a) => a.quizId === quiz.id)
                  .sort((a, b) => b.scorePct - a.scorePct)[0];

                return (
                  <div
                    key={quiz.id}
                    className="bg-white border border-[#dbe6de] rounded-xl p-5 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-2">
                      <p className="text-xs text-[#465e51]">
                        {quiz.cadence} · {quiz.topic} · {quiz.difficulty}
                        {quiz.isAiGenerated ? ' · Gemini AI' : ''}
                      </p>
                      <h3 className="text-base font-semibold text-[#0f2419] leading-snug">
                        {quiz.title}
                      </h3>
                      <p className="text-xs text-[#465e51] leading-relaxed">{quiz.description}</p>
                      {quiz.sponsorName && (
                        <p className="text-[11px] text-[#15803d] font-medium pt-1">
                          Sponsored by {quiz.sponsorName} (Demo)
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#edf4ef] space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#465e51] font-mono tabular-nums">
                        <span>{quiz.questions.length} Qs · {quiz.estimatedMinutes} min</span>
                        <span className={claimed ? 'text-[#465e51]' : 'text-[#15803d] font-semibold'}>
                          {claimed ? 'Coins claimed' : `+${quiz.coinReward} Demo Coins`}
                        </span>
                      </div>
                      {bestAttempt && (
                        <p className="text-[11px] text-[#465e51] font-mono tabular-nums">
                          Best score: {bestAttempt.scorePct}% ({bestAttempt.correctCount}/{bestAttempt.totalQuestions})
                        </p>
                      )}
                      <button
                        onClick={() => startQuiz(quiz)}
                        className={`w-full py-2 text-xs font-semibold rounded-lg transition-colors ${
                          claimed
                            ? 'bg-[#edf4ef] text-[#0f2419] hover:bg-[#dcebe1]'
                            : 'bg-[#15803d] text-white hover:bg-[#166534]'
                        }`}
                      >
                        {claimed ? 'Practice Retake (0 Coins)' : 'Start Quiz'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="bg-white border border-[#dbe6de] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f6faf7] border-b border-[#dbe6de] text-[#465e51]">
                <tr>
                  <th className="py-3 px-4 font-medium">Quiz</th>
                  <th className="py-3 px-4 font-medium">Topic / Level</th>
                  <th className="py-3 px-4 font-medium text-right">Score</th>
                  <th className="py-3 px-4 font-medium text-right">Coins</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf4ef]">
                {state.quizAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-[#f6faf7]/70">
                    <td className="py-3 px-4 font-medium text-[#0f2419]">{att.quizTitle}</td>
                    <td className="py-3 px-4 text-[#465e51]">
                      {att.topic} · {att.difficulty}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0f2419]">
                      {att.scorePct}% ({att.correctCount}/{att.totalQuestions})
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#15803d]">
                      +{att.coinsAwarded}
                    </td>
                    <td className="py-3 px-4">
                      {att.duplicatePrevented ? (
                        <span className="text-amber-700 font-medium">Retake (duplicate blocked)</span>
                      ) : att.passed ? (
                        <span className="text-[#15803d] font-medium">Passed</span>
                      ) : (
                        <span className="text-red-700 font-medium">Below threshold</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#465e51]">
                      {new Date(att.completedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
