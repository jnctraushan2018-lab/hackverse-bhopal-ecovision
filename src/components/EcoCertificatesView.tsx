import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Award,
  Check,
  CheckCircle2,
  Download,
  Pencil,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import { ASSET_IMAGES, ECOVISION_DEMO_CERTIFICATE } from '../data/ecoData';
import { EcoLogo } from './EcoLogo';
import type { EcoCertificate } from '../types';

function buildQrPayload(cert: EcoCertificate): string {
  return `ecovision://verify?id=${encodeURIComponent(cert.id)}&hash=${encodeURIComponent(
    cert.verificationHash
  )}&issuer=${encodeURIComponent(cert.issuerType)}`;
}

async function downloadCertificatePng(cert: EcoCertificate, qrDataUrl: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 980;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDemoSample = cert.id === ECOVISION_DEMO_CERTIFICATE.id;

  // Soft botanical-aqua background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bgGrad.addColorStop(0, '#f4fbf7');
  bgGrad.addColorStop(0.55, '#ffffff');
  bgGrad.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top emerald-to-aqua header ribbon bar
  const topGrad = ctx.createLinearGradient(36, 36, canvas.width - 36, 36);
  topGrad.addColorStop(0, '#14532d');
  topGrad.addColorStop(0.55, '#15803d');
  topGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = topGrad;
  ctx.fillRect(36, 36, canvas.width - 72, 18);

  // Outer dual-tone border
  ctx.strokeStyle = topGrad;
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Inner hairline border
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 66, canvas.width - 116, canvas.height - 124);

  // Centered EcoVision AI logo at 55% visibility (multiply blends white margin cleanly)
  try {
    const logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    await new Promise<void>((resolve) => {
      logoImg.onload = () => resolve();
      logoImg.onerror = () => resolve();
      logoImg.src = ASSET_IMAGES.logo;
    });
    if (logoImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.globalCompositeOperation = 'multiply';
      const logoSize = 620;
      ctx.drawImage(
        logoImg,
        (canvas.width - logoSize) / 2,
        (canvas.height - logoSize) / 2 + 10,
        logoSize,
        logoSize
      );
      ctx.restore();
    }
  } catch {
    // ignore logo load error
  }

  // Header text
  ctx.fillStyle = '#15803d';
  ctx.font = '700 22px sans-serif';
  ctx.fillText('ECOVISION AI  ·  ECOREWARDS', 110, 140);

  ctx.fillStyle = '#0369a1';
  ctx.font = '600 17px sans-serif';
  ctx.fillText(cert.authorizationLabel.toUpperCase(), 110, 174);

  // Demo sample ribbon badge (top right, crisp and solid)
  if (isDemoSample) {
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(1020, 112, 270, 44);
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.strokeRect(1020, 112, 270, 44);
    ctx.fillStyle = '#0369a1';
    ctx.font = '700 15px monospace';
    ctx.fillText('OFFICIAL DEMO SAMPLE', 1054, 140);
  }

  // Main Title
  ctx.fillStyle = '#0f2419';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('Certificate of Environmental Achievement', 110, 282);

  ctx.fillStyle = '#465e51';
  ctx.font = '400 24px sans-serif';
  ctx.fillText('This proudly recognizes that', 110, 355);

  // Participant Name
  ctx.fillStyle = '#0f2419';
  ctx.font = '700 56px sans-serif';
  ctx.fillText(cert.participantName, 110, 434);

  // Emerald-to-aqua divider line under name
  const lineGrad = ctx.createLinearGradient(110, 462, 820, 462);
  lineGrad.addColorStop(0, '#15803d');
  lineGrad.addColorStop(1, '#0284c7');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(110, 462);
  ctx.lineTo(820, 462);
  ctx.stroke();

  ctx.fillStyle = '#465e51';
  ctx.font = '400 22px sans-serif';
  ctx.fillText(
    'has successfully completed the environmental learning & conservation milestone:',
    110,
    518
  );

  // Activity title
  ctx.fillStyle = '#14532d';
  ctx.font = '700 33px sans-serif';
  ctx.fillText(cert.activityTitle.slice(0, 62), 110, 574);

  ctx.fillStyle = '#0369a1';
  ctx.font = '600 21px sans-serif';
  ctx.fillText(`Topic: ${cert.topic}   ·   ${cert.scoreOrHours}`, 110, 622);

  // Circular Gold/Emerald Seal Emblem on right middle
  const sealX = 1170;
  const sealY = 470;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 76, 0, Math.PI * 2);
  ctx.fillStyle = '#fef9c3';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ca8a04';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealX, sealY, 60, 0, Math.PI * 2);
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#14532d';
  ctx.font = '700 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ECOVISION AI', sealX, sealY - 12);
  ctx.fillStyle = '#0284c7';
  ctx.font = '700 13px monospace';
  ctx.fillText(isDemoSample ? 'DEMO SEAL' : 'VERIFIED', sealX, sealY + 12);
  ctx.fillStyle = '#854d0e';
  ctx.font = '600 12px sans-serif';
  ctx.fillText('2026', sealX, sealY + 34);
  ctx.textAlign = 'left';

  // Metadata footer grid
  ctx.strokeStyle = '#dbe6de';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 695);
  ctx.lineTo(980, 695);
  ctx.stroke();

  ctx.fillStyle = '#465e51';
  ctx.font = '600 16px sans-serif';
  ctx.fillText('ISSUING ORGANIZATION', 110, 738);
  ctx.fillText('DATE ISSUED', 560, 738);
  ctx.fillText('CERTIFICATE ID', 110, 822);
  ctx.fillText('SIGNATURE · EDUCATION BOARD', 560, 822);

  ctx.fillStyle = '#0f2419';
  ctx.font = '600 20px sans-serif';
  ctx.fillText(cert.issuingOrganization.slice(0, 42), 110, 770);
  ctx.fillText(cert.issuedDate, 560, 770);
  ctx.font = '600 19px monospace';
  ctx.fillText(cert.id, 110, 852);
  ctx.fillStyle = '#14532d';
  ctx.font = 'italic 700 24px Georgia, serif';
  ctx.fillText('EcoVision AI Board', 560, 854);

  ctx.fillStyle = '#465e51';
  ctx.font = '500 14px monospace';
  ctx.fillText(`HASH: ${cert.verificationHash}`, 110, 892);

  // QR Code
  if (qrDataUrl) {
    const img = new Image();
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = qrDataUrl;
    });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1055, 650, 230, 230);
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2;
    ctx.strokeRect(1055, 650, 230, 230);
    ctx.drawImage(img, 1070, 665, 200, 200);

    ctx.fillStyle = '#0369a1';
    ctx.font = '600 14px monospace';
    ctx.fillText('SCAN TO VERIFY', 1105, 902);
  }

  const link = document.createElement('a');
  link.download = `${cert.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export const EcoCertificatesView: React.FC = () => {
  const {
    state,
    generatePlatformCertificate,
    updateCertificateParticipantName,
    verifyCertificate,
  } = useEcoRewards();

  const initialId =
    state.certificates.find((c) => c.id === ECOVISION_DEMO_CERTIFICATE.id)?.id ??
    state.certificates[0]?.id ??
    '';

  const [selectedCertId, setSelectedCertId] = useState<string>(initialId);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [nameSaved, setNameSaved] = useState(false);
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyChecked, setVerifyChecked] = useState(false);
  const [verifiedCert, setVerifiedCert] = useState<EcoCertificate | null>(null);
  const [issueNotice, setIssueNotice] = useState<{ ok: boolean; message: string } | null>(null);

  const selectedCert =
    state.certificates.find((c) => c.id === selectedCertId) ?? state.certificates[0] ?? null;

  useEffect(() => {
    setEditingName(false);
    setNameDraft(selectedCert?.participantName ?? '');
  }, [selectedCert?.id, selectedCert?.participantName]);

  const handleSaveParticipantName = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectedCert) return;
    const cleaned = nameDraft.trim();
    if (!cleaned) return;
    updateCertificateParticipantName(selectedCert.id, cleaned);
    setEditingName(false);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const displayedName = editingName && nameDraft.trim() ? nameDraft : selectedCert?.participantName ?? '';

  const isSelectedDemo = selectedCert?.id === ECOVISION_DEMO_CERTIFICATE.id;
  const demoCertRecord = state.certificates.find((c) => c.id === ECOVISION_DEMO_CERTIFICATE.id);

  useEffect(() => {
    let active = true;
    const generateAll = async () => {
      const next: Record<string, string> = {};
      for (const cert of state.certificates) {
        try {
          next[cert.id] = await QRCode.toDataURL(buildQrPayload(cert), {
            width: 220,
            margin: 1,
            color: { dark: '#0f2419', light: '#ffffff' },
          });
        } catch {
          // ignore
        }
      }
      if (active) setQrMap(next);
    };
    generateAll();
    return () => {
      active = false;
    };
  }, [state.certificates]);

  // Eligible passed quizzes/activities that do not yet have a certificate
  const claimableActivities = [
    ...state.quizAttempts
      .filter((a) => a.passed)
      .map((a) => ({
        key: `q-${a.quizId}`,
        title: a.quizTitle,
        topic: a.topic,
        scoreOrHours: `Quiz Score: ${a.scorePct}% (${a.correctCount}/${a.totalQuestions})`,
      })),
    ...state.activitySubmissions
      .filter((s) => s.status === 'Verified (Demo)')
      .map((s) => ({
        key: `a-${s.activityId}`,
        title: s.activityTitle,
        topic: s.category,
        scoreOrHours: `Verified Activity · Proof ${s.proofCode}`,
      })),
  ].filter(
    (item, idx, arr) =>
      arr.findIndex((x) => x.title.toLowerCase() === item.title.toLowerCase()) === idx &&
      !state.certificates.some((c) => c.activityTitle.toLowerCase() === item.title.toLowerCase())
  );

  const handleVerify = (queryOverride?: string) => {
    const q = queryOverride ?? verifyInput;
    if (queryOverride !== undefined) setVerifyInput(queryOverride);
    const result = verifyCertificate(q);
    setVerifiedCert(result);
    setVerifyChecked(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#465e51]">
            EcoRewards · Digital Credentials &amp; QR Verification
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Eco Certificates
          </h1>
        </div>
        {demoCertRecord && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedCertId(demoCertRecord.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors inline-flex items-center gap-1.5 ${
                isSelectedDemo
                  ? 'bg-[#0284c7] text-white border-[#0284c7]'
                  : 'bg-[#f0f9ff] text-[#0369a1] border-[#bae6fd] hover:bg-[#e0f2fe]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Preview EcoVision Demo Certificate</span>
            </button>
          </div>
        )}
      </div>

      {/* Transparency / Authorization Note */}
      <div className="p-3.5 rounded-xl bg-[#f0f9ff] border border-[#bae6fd] text-xs text-[#0c4a6e] flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
        <span>
          <strong>EcoVision AI Official Sample Included:</strong> Every student starts with a
          sample <strong>Demo Certificate</strong> (<span className="font-mono">ECO-CERT-2026-DEMO</span>)
          from EcoVision AI so you can preview how downloadable QR certificates look. Official
          partner-endorsed certificates can only be issued by verified partner accounts inside the
          Partner Dashboard—never without authorization.
        </span>
      </div>

      {/* Interactive Certificate Preview */}
      {selectedCert && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border-2 border-[#15803d]/80 rounded-2xl overflow-hidden shadow-xs">
            {/* Emerald to Aqua top gradient ribbon */}
            <div className="h-3 bg-gradient-to-r from-[#14532d] via-[#15803d] to-[#0284c7]" />

            <div className="p-5 sm:p-7 space-y-5">
              <div className="relative overflow-hidden border border-[#bae6fd] rounded-xl p-5 sm:p-8 space-y-6 bg-gradient-to-br from-[#f6fcf8] via-white to-[#f0f9ff]">
                {/* Centered EcoVision AI Logo inside certificate at 55% visibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0"
                >
                  <img
                    src={ASSET_IMAGES.logo}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-72 h-72 sm:w-96 sm:h-96 object-contain opacity-55 mix-blend-multiply"
                  />
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <EcoLogo size="sm" useArtwork />
                    <div>
                      <p className="text-xs font-bold tracking-wider text-[#15803d]">
                        ECOVISION AI · ECOREWARDS
                      </p>
                      <p className="text-[11px] font-medium text-[#0369a1] mt-0.5">
                        {selectedCert.authorizationLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:items-end gap-1.5">
                    {isSelectedDemo && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#e0f2fe] border border-[#0284c7]/40 text-[10px] font-mono font-bold text-[#0369a1]">
                        DEMO SAMPLE PREVIEW
                      </span>
                    )}
                    <span className="font-mono text-xs text-[#465e51] tabular-nums">
                      {selectedCert.id}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center py-2">
                  <div className="sm:col-span-9 space-y-2.5">
                    <h2 className="text-2xl sm:text-3xl font-semibold text-[#0f2419] font-serif leading-tight drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                      Certificate of Environmental Achievement
                    </h2>
                    <p className="text-xs font-medium text-[#2c4538]">This proudly recognizes that</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-2xl sm:text-3xl font-bold text-[#0f2419] pb-2 border-b-[3px] border-[#15803d] inline-block drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                        {displayedName}
                      </p>
                      {!editingName && (
                        <button
                          type="button"
                          onClick={() => {
                            setNameDraft(selectedCert.participantName);
                            setEditingName(true);
                          }}
                          title="Edit participant name"
                          className="p-1.5 rounded-lg bg-white/90 hover:bg-[#e0f2fe] border border-[#bae6fd] text-[#0369a1] transition-colors shadow-2xs"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#2c4538] pt-1">
                      has completed the environmental learning or conservation milestone:
                    </p>
                    <p className="text-lg font-semibold text-[#14532d] drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                      {selectedCert.activityTitle}
                    </p>
                    <p className="text-xs font-semibold text-[#0369a1]">
                      {selectedCert.topic} · {selectedCert.scoreOrHours}
                    </p>
                  </div>

                  {/* Gold & Emerald Official Seal Emblem */}
                  <div className="sm:col-span-3 flex sm:justify-end">
                    <div className="w-24 h-24 rounded-full bg-amber-50/95 border-4 border-amber-500/80 flex items-center justify-center p-1.5 shadow-xs shrink-0">
                      <div className="w-full h-full rounded-full border border-[#15803d]/60 flex flex-col items-center justify-center text-center leading-tight">
                        <Award className="w-4 h-4 text-[#15803d] mb-0.5" />
                        <span className="text-[8px] font-bold tracking-wide text-[#14532d]">
                          ECOVISION AI
                        </span>
                        <span className="text-[8px] font-mono font-bold text-[#0284c7]">
                          {isSelectedDemo ? 'DEMO SEAL' : 'VERIFIED'}
                        </span>
                        <span className="text-[7px] font-semibold text-amber-800">2026</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 pt-5 border-t border-[#dbe6de] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-xs">
                    <div>
                      <p className="text-[10px] text-[#465e51]">Issuing Organization</p>
                      <p className="font-semibold text-[#0f2419] mt-0.5">
                        {selectedCert.issuingOrganization}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#465e51]">Date Issued</p>
                      <p className="font-mono tabular-nums font-semibold text-[#0f2419] mt-0.5">
                        {selectedCert.issuedDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#465e51]">Authorized Signature</p>
                      <p className="font-serif italic font-semibold text-sm text-[#14532d] mt-0.5">
                        EcoVision AI Board
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#465e51]">Verification Hash</p>
                      <p className="font-mono text-[11px] text-[#465e51] mt-0.5 truncate max-w-[180px]">
                        {selectedCert.verificationHash}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center shrink-0">
                    {qrMap[selectedCert.id] ? (
                      <img
                        src={qrMap[selectedCert.id]}
                        alt={`QR verification code for ${selectedCert.id}`}
                        className="w-24 h-24 border border-[#bae6fd] rounded-lg bg-white p-1"
                      />
                    ) : (
                      <div className="w-24 h-24 border border-[#bae6fd] rounded-lg bg-white flex items-center justify-center">
                        <QrCode className="w-8 h-8 text-[#0284c7]" />
                      </div>
                    )}
                    <span className="text-[10px] font-mono text-[#0369a1] mt-1">
                      Scan to verify
                    </span>
                  </div>
                </div>
              </div>

              {/* Editable Participant Name Bar */}
              {editingName && (
                <form
                  onSubmit={handleSaveParticipantName}
                  className="p-3 rounded-xl bg-[#f0f9ff] border border-[#bae6fd] flex flex-col sm:flex-row sm:items-center gap-2.5"
                >
                  <label
                    htmlFor="cert-participant-name"
                    className="text-xs font-semibold text-[#0369a1] whitespace-nowrap"
                  >
                    Participant Name:
                  </label>
                  <input
                    id="cert-participant-name"
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    maxLength={60}
                    placeholder="Enter participant full name"
                    className="flex-1 px-3 py-1.5 text-sm bg-white border border-[#bae6fd] rounded-lg focus:outline-none focus:border-[#0284c7]"
                    autoFocus
                  />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="submit"
                      disabled={!nameDraft.trim()}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-50 rounded-lg inline-flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Name</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(selectedCert.participantName);
                        setEditingName(false);
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium text-[#465e51] hover:text-[#0f2419] bg-white border border-[#dbe6de] rounded-lg inline-flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleVerify(buildQrPayload(selectedCert))}
                    className="px-4 py-2 text-xs font-medium text-[#0369a1] bg-[#f0f9ff] hover:bg-[#e0f2fe] border border-[#bae6fd] rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Simulate QR Scan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(selectedCert.participantName);
                      setEditingName((v) => !v);
                    }}
                    className="px-3.5 py-2 text-xs font-medium text-[#0f2419] bg-[#edf4ef] hover:bg-[#dcebe1] rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#15803d]" />
                    <span>{editingName ? 'Editing Name…' : 'Edit Name'}</span>
                  </button>
                  {nameSaved && (
                    <span className="text-xs font-medium text-[#15803d] inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Name saved
                    </span>
                  )}
                </div>
                <button
                  onClick={() =>
                    downloadCertificatePng(
                      { ...selectedCert, participantName: displayedName },
                      qrMap[selectedCert.id] ?? ''
                    )
                  }
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#15803d] to-[#0284c7] hover:opacity-95 rounded-lg transition-opacity flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PNG Certificate</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#dbe6de] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#0f2419]">
                  Your Vault ({state.certificates.length})
                </h2>
                <Award className="w-4 h-4 text-[#15803d]" />
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {state.certificates.map((cert) => {
                  const isDemo = cert.id === ECOVISION_DEMO_CERTIFICATE.id;
                  return (
                    <button
                      key={cert.id}
                      onClick={() => setSelectedCertId(cert.id)}
                      className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                        cert.id === selectedCert.id
                          ? isDemo
                            ? 'bg-[#f0f9ff] border-[#0284c7]/60'
                            : 'bg-[#e6f4ea] border-[#15803d]/50'
                          : 'bg-white border-[#dbe6de] hover:bg-[#f6faf7]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-mono text-[10px] text-[#465e51] truncate">
                          {cert.id}
                        </p>
                        {isDemo && (
                          <span className="text-[9px] font-mono font-bold text-[#0369a1] bg-[#e0f2fe] px-1.5 py-0.5 rounded shrink-0">
                            DEMO
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-[#0f2419] mt-0.5 line-clamp-1">
                        {cert.activityTitle}
                      </p>
                      <p className="text-[11px] text-[#465e51] mt-0.5">
                        {cert.issuedDate} ·{' '}
                        {cert.issuerType === 'platform' ? 'EcoVision AI' : 'Authorized Partner'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Claim Platform Certificate for Completed Activities */}
            <div className="bg-white border border-[#dbe6de] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-[#0f2419]">
                Generate Platform Certificate
              </h2>
              <p className="text-xs text-[#465e51]">
                Issue a downloadable EcoVision AI certificate for completed quizzes or verified
                activities.
              </p>
              {issueNotice && (
                <div className="p-2.5 rounded-lg bg-[#e6f4ea] text-[11px] text-[#14532d]">
                  {issueNotice.message}
                </div>
              )}
              {claimableActivities.length === 0 ? (
                <p className="text-xs text-[#465e51] italic">
                  All completed activities already have certificates. Pass another quiz or log an
                  activity to unlock more.
                </p>
              ) : (
                <div className="space-y-2">
                  {claimableActivities.slice(0, 4).map((item) => (
                    <div
                      key={item.key}
                      className="p-2.5 rounded-lg bg-[#f6faf7] border border-[#dbe6de] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#0f2419] truncate">{item.title}</p>
                        <p className="text-[10px] text-[#465e51] truncate">{item.scoreOrHours}</p>
                      </div>
                      <button
                        onClick={() => {
                          const res = generatePlatformCertificate({
                            activityTitle: item.title,
                            topic: item.topic,
                            scoreOrHours: item.scoreOrHours,
                          });
                          setIssueNotice({ ok: res.ok, message: res.message });
                          if (res.data) setSelectedCertId(res.data.id);
                        }}
                        className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-md shrink-0"
                      >
                        Issue
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* QR / ID Verification Portal */}
      <div className="bg-white border border-[#dbe6de] rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#0f2419]">
            QR &amp; Certificate ID Verification Portal
          </h2>
          <p className="text-xs text-[#465e51] mt-0.5">
            Enter a Certificate ID (e.g.{' '}
            <span className="font-mono text-[#0369a1]">ECO-CERT-2026-DEMO</span>) or paste a scanned
            QR payload to verify authenticity in the local registry.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleVerify();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#465e51] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value)}
              placeholder="ECO-CERT-2026-DEMO or ecovision://verify?id=..."
              className="w-full pl-9 pr-3 py-2.5 text-sm font-mono bg-[#f6faf7] border border-[#dbe6de] rounded-lg focus:outline-none focus:border-[#0284c7]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0284c7] hover:bg-[#0369a1] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Verify Credential
          </button>
        </form>

        {verifyChecked &&
          (verifiedCert ? (
            <div className="p-4 rounded-xl bg-[#e6f4ea] border border-[#15803d]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#14532d]">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#15803d] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Valid Certificate Record Found</p>
                  <p className="mt-1">
                    <strong>{verifiedCert.participantName}</strong> · {verifiedCert.activityTitle}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px]">
                    ID: {verifiedCert.id} · Issued: {verifiedCert.issuedDate} · Issuer:{' '}
                    {verifiedCert.issuingOrganization}
                  </p>
                </div>
              </div>
              <span className="font-semibold whitespace-nowrap">
                {verifiedCert.id === ECOVISION_DEMO_CERTIFICATE.id
                  ? 'Official Demo Sample'
                  : verifiedCert.issuerType === 'authorized-partner'
                    ? 'Authorized Partner (Demo)'
                    : 'Platform-Issued (Demo)'}
              </span>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800">
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Certificate Not Found</p>
                <p className="mt-0.5">
                  No issued certificate matched that ID or hash in the EcoRewards registry.
                  Double-check the code or beware of unauthorized documents.
                </p>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};
