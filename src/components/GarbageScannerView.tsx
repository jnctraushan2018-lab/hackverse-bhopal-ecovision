import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Coins,
  Leaf,
  Loader2,
  Recycle,
  RefreshCw,
  ScanLine,
  Search,
  Sparkles,
  StopCircle,
  Upload,
} from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import { ASSET_IMAGES } from '../data/ecoData';

interface ScanResultPayload {
  itemName: string;
  category: string;
  binColor: string;
  confidencePct: number;
  recyclable: boolean;
  preparation: string;
  estimatedCo2SavedKg: number;
  environmentalTip: string;
  suggestedCoins: number;
}

function resizeImageToJpeg(
  source: HTMLImageElement | HTMLVideoElement,
  maxDim = 900,
  quality = 0.82
): { dataUrl: string; thumbUrl: string; fingerprint: string } {
  const sw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const sh = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
  const scale = Math.min(1, maxDim / Math.max(sw || 1, sh || 1));
  const dw = Math.max(1, Math.round(sw * scale));
  const dh = Math.max(1, Math.round(sh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(source, 0, 0, dw, dh);
  }
  const dataUrl = canvas.toDataURL('image/jpeg', quality);

  // Small thumbnail for localStorage history
  const tCanvas = document.createElement('canvas');
  const tScale = Math.min(1, 160 / Math.max(sw || 1, sh || 1));
  tCanvas.width = Math.max(1, Math.round(sw * tScale));
  tCanvas.height = Math.max(1, Math.round(sh * tScale));
  const tCtx = tCanvas.getContext('2d');
  if (tCtx) tCtx.drawImage(source, 0, 0, tCanvas.width, tCanvas.height);
  const thumbUrl = tCanvas.toDataURL('image/jpeg', 0.6);

  // Fast FNV-1a fingerprint over downsampled thumbnail pixels for duplicate-photo detection
  const sample = thumbUrl.slice(0, 4000);
  let h = 2166136261;
  for (let i = 0; i < sample.length; i++) {
    h ^= sample.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const fingerprint = `scan-${(h >>> 0).toString(16)}`;
  return { dataUrl, thumbUrl, fingerprint };
}

function binBadgeStyle(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('recycl')) return 'bg-sky-50 border-sky-200 text-sky-900';
  if (lower.includes('compost') || lower.includes('organic'))
    return 'bg-[#e6f4ea] border-[#15803d]/30 text-[#14532d]';
  if (lower.includes('e-waste')) return 'bg-violet-50 border-violet-200 text-violet-900';
  if (lower.includes('hazard')) return 'bg-red-50 border-red-200 text-red-900';
  return 'bg-slate-100 border-slate-200 text-slate-800';
}

export const GarbageScannerView: React.FC = () => {
  const { state, recordGarbageScan } = useEcoRewards();
  const [mode, setMode] = useState<'camera' | 'upload' | 'text'>('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | undefined>(undefined);
  const [fingerprint, setFingerprint] = useState<string>('');
  const [userNote, setUserNote] = useState('');
  const [textQuery, setTextQuery] = useState('');

  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResultPayload | null>(null);
  const [claimState, setClaimState] = useState<{ ok: boolean; message: string } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  const startCamera = async (desiredFacing: 'environment' | 'user' = facingMode) => {
    stopCamera();
    setCameraError(null);
    setScanError(null);
    setResult(null);
    setClaimState(null);
    setPreviewUrl(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera is not supported in this browser. Switch to Upload Photo instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: desiredFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera permission denied.';
      setCameraError(`Could not open camera (${msg}). You can upload a photo directly instead.`);
    }
  };

  const analyzeImageBase64 = async (dataUrl: string, thumb: string, fp: string) => {
    setScanning(true);
    setScanError(null);
    setResult(null);
    setClaimState(null);

    try {
      const res = await fetch('/api/gemini/scan-garbage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: 'image/jpeg',
          note: userNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScanError(data.error || 'Gemini vision scan failed. Please try again.');
        return;
      }
      setThumbUrl(thumb);
      setFingerprint(fp);
      setResult(data as ScanResultPayload);
    } catch {
      setScanError('Network error reaching /api/gemini/scan-garbage.');
    } finally {
      setScanning(false);
    }
  };

  const handleCaptureAndScan = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setCameraError('Camera stream is still warming up. Wait a moment and tap Capture again.');
      return;
    }
    const { dataUrl, thumbUrl: thumb, fingerprint: fp } = resizeImageToJpeg(video);
    setPreviewUrl(dataUrl);
    stopCamera();
    analyzeImageBase64(dataUrl, thumb, fp);
  };

  const handleFileSelected = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setScanError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    setScanError(null);
    setResult(null);
    setClaimState(null);

    const reader = new FileReader();
    reader.onerror = () => setScanError('Could not read the selected image file.');
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => setScanError('Unsupported image format. Please pick a JPG, PNG, or WEBP.');
      img.onload = () => {
        const { dataUrl, thumbUrl: thumb, fingerprint: fp } = resizeImageToJpeg(img);
        setPreviewUrl(dataUrl);
        setThumbUrl(thumb);
        setFingerprint(fp);
        // Auto-scan immediately so users get instant results after uploading
        analyzeImageBase64(dataUrl, thumb, fp);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleTrySampleScan = () => {
    stopCamera();
    setMode('upload');
    setScanError(null);
    setResult(null);
    setClaimState(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => setScanError('Could not load the sample recycling photo.');
    img.onload = () => {
      const { dataUrl, thumbUrl: thumb, fingerprint: fp } = resizeImageToJpeg(img);
      setPreviewUrl(dataUrl);
      setThumbUrl(thumb);
      setFingerprint(fp);
      analyzeImageBase64(dataUrl, thumb, fp);
    };
    img.src = ASSET_IMAGES.wasteHub;
  };

  const runTextLookup = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query) return;
    setTextQuery(query);
    setScanning(true);
    setScanError(null);
    setResult(null);
    setClaimState(null);
    try {
      const res = await fetch('/api/gemini/waste-sort', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: query }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScanError(data.error || 'Could not classify item.');
        return;
      }
      const cat = String(data.category || 'General Waste');
      const lower = cat.toLowerCase();
      const binColor = lower.includes('recycl')
        ? 'Blue Bin (Dry Recycling)'
        : lower.includes('compost') || lower.includes('organic')
          ? 'Green Bin (Wet / Compost)'
          : lower.includes('e-waste')
            ? 'Purple Bin (E-Waste Drop-Off)'
            : lower.includes('hazard')
              ? 'Red Bin (Hazardous Waste)'
              : 'Grey Bin (General Landfill)';

      const fp = `text-${query.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      setFingerprint(fp);
      setThumbUrl(undefined);
      setResult({
        itemName: query,
        category: cat,
        binColor,
        confidencePct: 90,
        recyclable: lower.includes('recycl') || lower.includes('compost') || lower.includes('e-waste'),
        preparation: data.preparation || 'Follow local municipal segregation guidelines.',
        estimatedCo2SavedKg: lower.includes('e-waste') ? 0.65 : lower.includes('recycl') ? 0.18 : 0.08,
        environmentalTip: data.impactNote || 'Proper sorting keeps valuable materials out of landfills.',
        suggestedCoins: 10,
      });
    } catch {
      setScanError('Network error reaching /api/gemini/waste-sort.');
    } finally {
      setScanning(false);
    }
  };

  const handleTextScan = async (e: React.FormEvent) => {
    e.preventDefault();
    await runTextLookup(textQuery);
  };


  const handleClaimScanCoins = () => {
    if (!result || claimState) return;
    const res = recordGarbageScan({
      fingerprint: fingerprint || `scan-${Date.now()}`,
      itemName: result.itemName,
      category: result.category,
      binColor: result.binColor,
      confidencePct: result.confidencePct,
      recyclable: result.recyclable,
      preparation: result.preparation,
      estimatedCo2SavedKg: result.estimatedCo2SavedKg,
      environmentalTip: result.environmentalTip,
      suggestedCoins: result.suggestedCoins,
      thumbnailDataUrl: thumbUrl,
    });
    setClaimState({ ok: res.ok, message: res.message });
  };

  const totalCo2Saved = state.garbageScans.reduce(
    (acc, s) => acc + (s.duplicatePrevented ? 0 : s.estimatedCo2SavedKg),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#15803d]">
            EcoVision AI · Gemini Multimodal Waste Recognition
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            AI Garbage Scanner
          </h1>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-xl border border-[#dbe6de] self-start sm:self-auto">
          {(
            [
              { id: 'camera', label: 'Live Camera', icon: Camera },
              { id: 'upload', label: 'Upload Photo', icon: Upload },
              { id: 'text', label: 'Quick Search', icon: Search },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id !== 'camera') stopCamera();
                  setMode(tab.id);
                  setScanError(null);
                  setCameraError(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-white text-[#0f2419] shadow-sm'
                    : 'text-[#465e51] hover:text-[#0f2419]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Scanner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Capture / Upload / Search Surface */}
        <div className="lg:col-span-7 bg-white border border-[#dbe6de] rounded-2xl p-5 space-y-4">
          {mode === 'camera' && (
            <div className="space-y-4">
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#0f2419] border border-[#dbe6de] flex items-center justify-center">
                {cameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className="w-full h-full object-cover"
                    />
                    {/* Viewfinder frame guides */}
                    <div className="pointer-events-none absolute inset-8 border border-white/30 rounded-xl">
                      <span className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                      <span className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                      <span className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                      <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
                    </div>
                  </>
                ) : previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Captured waste item preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-6 space-y-3 text-emerald-50">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 flex items-center justify-center">
                      <ScanLine className="w-7 h-7 text-emerald-300" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Point camera at any waste item</p>
                      <p className="text-xs text-emerald-100/80 mt-1 max-w-xs mx-auto">
                        Plastic bottles, food scraps, cardboard, e-waste, batteries, or glass jars.
                      </p>
                    </div>
                  </div>
                )}

                {scanning && (
                  <div className="absolute inset-0 bg-black/55 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-2">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-300" />
                    <p className="text-xs font-medium">Analyzing item with Gemini Vision...</p>
                  </div>
                )}
              </div>

              {cameraError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <span>{cameraError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                {!cameraActive ? (
                  <button
                    onClick={() => startCamera(facingMode)}
                    disabled={scanning}
                    className="flex-1 sm:flex-none px-5 py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{previewUrl ? 'Open Camera Again' : 'Start Camera'}</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleCaptureAndScan}
                      disabled={scanning}
                      className="flex-1 px-5 py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <ScanLine className="w-4 h-4" />
                      <span>Capture &amp; Scan Garbage</span>
                    </button>
                    <button
                      onClick={() => {
                        const next = facingMode === 'environment' ? 'user' : 'environment';
                        setFacingMode(next);
                        startCamera(next);
                      }}
                      title="Switch camera"
                      className="px-3.5 py-2.5 text-xs font-medium text-[#0f2419] bg-[#edf4ef] hover:bg-[#dcebe1] rounded-xl flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span className="hidden sm:inline">Flip</span>
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-3.5 py-2.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-xl flex items-center gap-1.5"
                    >
                      <StopCircle className="w-4 h-4" />
                      <span className="hidden sm:inline">Stop</span>
                    </button>
                  </>
                )}

                <button
                  onClick={() => {
                    stopCamera();
                    setMode('upload');
                  }}
                  className="px-4 py-2.5 text-xs font-medium text-[#0f2419] bg-[#edf4ef] hover:bg-[#dcebe1] rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                </button>
                <button
                  type="button"
                  disabled={scanning}
                  onClick={handleTrySampleScan}
                  className="px-4 py-2.5 text-xs font-medium text-[#0369a1] bg-[#f0f9ff] hover:bg-[#e0f2fe] border border-[#bae6fd] rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Try Sample Photo</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'upload' && (
            <div className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleFileSelected(f);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className="relative aspect-[4/3] w-full rounded-xl border-2 border-dashed border-[#b7d2c0] hover:border-[#15803d] bg-[#f6faf7] overflow-hidden flex items-center justify-center transition-colors"
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Uploaded waste item preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-6 space-y-2">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-[#e6f4ea] text-[#15803d] flex items-center justify-center">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-[#0f2419]">
                      Tap to upload or drop a garbage photo
                    </p>
                    <p className="text-xs text-[#465e51]">
                      Supports JPG, PNG, WEBP · Automatically resized for fast AI scanning
                    </p>
                  </div>
                )}

                {scanning && (
                  <div className="absolute inset-0 bg-black/55 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-2">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-300" />
                    <p className="text-xs font-medium">Scanning image with Gemini Vision...</p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) handleFileSelected(f);
                }}
              />

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={userNote}
                  onChange={(e) => setUserNote(e.target.value)}
                  placeholder="Optional note (e.g., inside has food oil, broken glass)"
                  className="flex-1 px-3.5 py-2.5 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                />
                <button
                  disabled={!previewUrl || scanning}
                  onClick={() => {
                    if (previewUrl) analyzeImageBase64(previewUrl, thumbUrl ?? previewUrl, fingerprint);
                  }}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-45 rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}
                  <span>{scanning ? 'Scanning...' : result ? 'Re-scan Photo' : 'Scan Photo'}</span>
                </button>
                <button
                  type="button"
                  disabled={scanning}
                  onClick={handleTrySampleScan}
                  className="px-4 py-2.5 text-xs font-medium text-[#0369a1] bg-[#f0f9ff] hover:bg-[#e0f2fe] border border-[#bae6fd] rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Try Sample</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'text' && (
            <form onSubmit={handleTextScan} className="space-y-4 py-2">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#0f2419]">Quick Item Lookup</h2>
                <p className="text-xs text-[#465e51]">
                  No camera nearby? Type any waste item and Gemini will return the right bin and sorting steps.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={textQuery}
                  onChange={(e) => setTextQuery(e.target.value)}
                  placeholder="e.g., empty shampoo bottle, banana peel, old laptop charger..."
                  className="flex-1 px-3.5 py-2.5 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                />
                <button
                  type="submit"
                  disabled={scanning || !textQuery.trim()}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-45 rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Recycle className="w-4 h-4" />}
                  <span>{scanning ? 'Checking...' : 'Identify Bin'}</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {['Plastic PET bottle', 'Lithium AA battery', 'Coffee grounds', 'Greasy pizza box', 'Tetra Pak carton'].map(
                  (sample) => (
                    <button
                      type="button"
                      key={sample}
                      onClick={() => runTextLookup(sample)}
                      disabled={scanning}
                      className="px-3 py-1.5 text-xs bg-[#edf4ef] hover:bg-[#dcebe1] text-[#0f2419] rounded-lg transition-colors disabled:opacity-50"
                    >
                      {sample}
                    </button>
                  )
                )}
              </div>
            </form>
          )}

          {scanError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {scanError}
            </div>
          )}
        </div>

        {/* Right: Result + Impact Summary */}
        <div className="lg:col-span-5 space-y-5">
          {result ? (
            <div className="bg-white border border-[#15803d]/40 rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#465e51] font-mono tabular-nums">
                    AI Confidence: {result.confidencePct}% · {result.recyclable ? 'Divertible' : 'Landfill'}
                  </p>
                  <h2 className="text-xl font-semibold text-[#0f2419] mt-0.5">{result.itemName}</h2>
                </div>
                <Recycle className="w-5 h-5 text-[#15803d] shrink-0" />
              </div>

              <div className={`p-3.5 rounded-xl border ${binBadgeStyle(result.category)}`}>
                <p className="text-[11px] opacity-80">Recommended Disposal Bin</p>
                <p className="text-sm font-semibold mt-0.5">
                  {result.binColor} — {result.category}
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-semibold text-[#0f2419]">Preparation Step</p>
                  <p className="text-[#465e51] mt-0.5 leading-relaxed">{result.preparation}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#0f2419]">Environmental Tip</p>
                  <p className="text-[#465e51] mt-0.5 leading-relaxed">{result.environmentalTip}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#edf4ef] font-mono tabular-nums">
                  <span className="text-[#465e51]">Est. CO2 saved if sorted</span>
                  <span className="font-semibold text-[#15803d]">
                    {result.estimatedCo2SavedKg.toFixed(2)} kg CO2e
                  </span>
                </div>
              </div>

              {claimState ? (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                    claimState.ok
                      ? 'bg-[#e6f4ea] border-[#15803d]/30 text-[#14532d]'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  {claimState.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  )}
                  <span>{claimState.message}</span>
                </div>
              ) : (
                <button
                  onClick={handleClaimScanCoins}
                  className="w-full py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Coins className="w-4 h-4" />
                  <span>Log Scan &amp; Claim +{result.suggestedCoins} Demo Coins</span>
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white border border-[#dbe6de] rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#e6f4ea] text-[#15803d] flex items-center justify-center">
                  <Leaf className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#0f2419]">Bin Color Guide</h2>
                  <p className="text-[11px] text-[#465e51]">Scan results appear here</p>
                </div>
              </div>
              <div className="space-y-2 text-xs text-[#465e51]">
                <div className="flex justify-between py-1.5 border-b border-[#edf4ef]">
                  <span className="font-medium text-sky-900">Blue Bin</span>
                  <span>Dry Recycling (PET, paper, metal, glass)</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#edf4ef]">
                  <span className="font-medium text-[#14532d]">Green Bin</span>
                  <span>Wet Waste &amp; Compostable Organics</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#edf4ef]">
                  <span className="font-medium text-violet-900">Purple Kiosk</span>
                  <span>E-Waste (cables, phones, batteries)</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#edf4ef]">
                  <span className="font-medium text-red-800">Red Bin</span>
                  <span>Hazardous (chemicals, paint, meds)</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="font-medium text-slate-700">Grey Bin</span>
                  <span>Non-recyclable General Waste</span>
                </div>
              </div>
            </div>
          )}

          {/* Scanner Stats */}
          <div className="bg-white border border-[#dbe6de] rounded-2xl p-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#465e51]">Items Scanned</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-[#0f2419] mt-1">
                {state.garbageScans.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#465e51]">Est. CO2 Diverted</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-[#15803d] mt-1">
                {totalCo2Saved.toFixed(2)} <span className="text-xs font-normal">kg</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scan History */}
      <div className="bg-white border border-[#dbe6de] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0f2419]">Recent Scan History</h2>
            <p className="text-xs text-[#465e51]">
              Duplicate photos are automatically flagged to prevent coin farming
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#465e51]">
            {state.garbageScans.length} logged
          </span>
        </div>

        {state.garbageScans.length === 0 ? (
          <p className="text-xs text-[#465e51] py-4">
            No scans logged yet. Capture or upload a waste photo above to identify the right bin and earn Demo Eco Coins.
          </p>
        ) : (
          <div className="divide-y divide-[#edf4ef]">
            {state.garbageScans.map((rec) => (
              <div key={rec.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {rec.thumbnailDataUrl ? (
                    <img
                      src={rec.thumbnailDataUrl}
                      alt={rec.itemName}
                      className="w-11 h-11 rounded-lg object-cover border border-[#dbe6de] shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-[#edf4ef] text-[#15803d] flex items-center justify-center shrink-0">
                      <Recycle className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0f2419] truncate">{rec.itemName}</p>
                    <p className="text-[11px] text-[#465e51] truncate">
                      {rec.binColor} · {rec.estimatedCo2SavedKg.toFixed(2)} kg CO2e ·{' '}
                      {new Date(rec.scannedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    rec.duplicatePrevented ? 'text-amber-700' : 'text-[#15803d]'
                  }`}
                >
                  {rec.duplicatePrevented ? 'Duplicate (0)' : `+${rec.coinsAwarded} coins`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
