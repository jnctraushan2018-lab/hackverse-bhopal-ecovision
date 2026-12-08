import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Building2, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import type { CouponCategory, EcoTopic, QuizDifficulty, QuizItem } from '../types';

type PartnerTab = 'campaigns' | 'quiz' | 'offers' | 'certificates';

export const PartnerDashboardView: React.FC = () => {
  const {
    state,
    activePartner,
    setActivePartnerId,
    createPartnerCampaign,
    createPartnerCoupon,
    addCustomQuiz,
    issuePartnerCertificate,
  } = useEcoRewards();

  const [tab, setTab] = useState<PartnerTab>('campaigns');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Campaign form
  const [campTitle, setCampTitle] = useState('');
  const [campTopic, setCampTopic] = useState<EcoTopic>('Air Pollution');
  const [campDesc, setCampDesc] = useState('');
  const [campReward, setCampReward] = useState(80);
  const [campTarget, setCampTarget] = useState(250);
  const [campStart, setCampStart] = useState('2026-12-10');
  const [campEnd, setCampEnd] = useState('2027-01-31');

  // Sponsored quiz form
  const [qTitle, setQTitle] = useState('');
  const [qTopic, setQTopic] = useState<EcoTopic>('Sustainability');
  const [qDifficulty, setQDifficulty] = useState<QuizDifficulty>('Beginner');
  const [qReward, setQReward] = useState(60);
  const [qPrompt, setQPrompt] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplain, setQExplain] = useState('');

  // Reward offer form
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDiscount, setOfferDiscount] = useState('20% OFF');
  const [offerCategory, setOfferCategory] = useState<CouponCategory>('Sustainable Living');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerCost, setOfferCost] = useState(110);
  const [offerExpiry, setOfferExpiry] = useState('2027-03-31');
  const [offerStock, setOfferStock] = useState(30);

  // Certificate form
  const [certRecipient, setCertRecipient] = useState(state.profile.name);
  const [certActivity, setCertActivity] = useState('');
  const [certTopic, setCertTopic] = useState<EcoTopic>('Sustainability');
  const [certHours, setCertHours] = useState('4 Verified Volunteer Hours');

  const isApproved = activePartner.verificationStatus === 'approved';
  const partnerCampaigns = state.campaigns.filter((c) => c.partnerId === activePartner.id);
  const totalParticipants = partnerCampaigns.reduce((acc, c) => acc + c.currentParticipants, 0);
  const chartData = partnerCampaigns.map((c) => ({
    name: c.title.length > 22 ? `${c.title.slice(0, 20)}…` : c.title,
    joined: c.currentParticipants,
    target: c.targetParticipants,
  }));

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createPartnerCampaign({
      title: campTitle,
      topic: campTopic,
      description: campDesc,
      coinReward: campReward,
      targetParticipants: campTarget,
      startDate: campStart,
      endDate: campEnd,
    });
    setFeedback({ ok: res.ok, message: res.message });
    if (res.ok) {
      setCampTitle('');
      setCampDesc('');
    }
  };

  const handleCreateQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isApproved) {
      setFeedback({
        ok: false,
        message: 'Only verified partners can publish sponsored quizzes to Eco Quiz.',
      });
      return;
    }
    if (
      qTitle.trim().length < 4 ||
      qPrompt.trim().length < 8 ||
      !qOptA.trim() ||
      !qOptB.trim() ||
      !qOptC.trim() ||
      !qOptD.trim()
    ) {
      setFeedback({ ok: false, message: 'Complete the quiz title, question, and all 4 answer options.' });
      return;
    }
    const newQuiz: QuizItem = {
      id: `quiz-spon-${Date.now()}`,
      title: qTitle.trim(),
      description: `Sponsored awareness check by ${activePartner.name} (Demo Partner).`,
      cadence: 'Sponsored',
      topic: qTopic,
      difficulty: qDifficulty,
      coinReward: Math.min(Math.max(Number(qReward) || 50, 20), 200),
      estimatedMinutes: 2,
      passThresholdPct: 60,
      sponsorName: activePartner.name,
      isDemoSponsor: true,
      questions: [
        {
          id: `sq-${Date.now()}-1`,
          question: qPrompt.trim(),
          options: [qOptA.trim(), qOptB.trim(), qOptC.trim(), qOptD.trim()],
          correctIndex: qCorrect,
          explanation: qExplain.trim() || 'Reviewed and supplied by the sponsoring demo organization.',
        },
      ],
    };
    addCustomQuiz(newQuiz);
    setFeedback({
      ok: true,
      message: `Sponsored quiz "${newQuiz.title}" published to the Eco Quiz Arena (Sponsored tab).`,
    });
    setQTitle('');
    setQPrompt('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQExplain('');
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createPartnerCoupon({
      title: offerTitle,
      discountLabel: offerDiscount,
      category: offerCategory,
      description: offerDesc,
      coinCost: offerCost,
      expiryDate: offerExpiry,
      stockRemaining: offerStock,
      minLevel: 1,
    });
    setFeedback({ ok: res.ok, message: res.message });
    if (res.ok) {
      setOfferTitle('');
      setOfferDesc('');
    }
  };

  const handleIssueCert = (e: React.FormEvent) => {
    e.preventDefault();
    const res = issuePartnerCertificate({
      partnerId: activePartner.id,
      participantName: certRecipient,
      activityTitle: certActivity,
      topic: certTopic,
      scoreOrHours: certHours,
    });
    setFeedback({ ok: res.ok, message: res.message });
    if (res.ok) {
      setCertActivity('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#465e51]">
            EcoRewards · Partner Portal (Sample Demo Organizations)
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Partner Dashboard
          </h1>
        </div>

        {/* Partner Switcher to demonstrate Approved vs Pending verification gating */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#465e51] whitespace-nowrap">Active Demo Org:</span>
          <select
            value={activePartner.id}
            onChange={(e) => {
              setActivePartnerId(e.target.value);
              setFeedback(null);
            }}
            className="px-3 py-2 text-xs font-medium bg-white border border-[#dbe6de] rounded-lg text-[#0f2419]"
          >
            {state.partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.verificationStatus === 'approved' ? 'Approved Demo' : 'Pending Review'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Partner Verification Status Card */}
      <div
        className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isApproved
            ? 'bg-[#e6f4ea] border-[#15803d]/30 text-[#14532d]'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}
      >
        <div className="flex items-start gap-3">
          {isApproved ? (
            <ShieldCheck className="w-5 h-5 text-[#15803d] shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <p className="text-sm font-semibold flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              <span>{activePartner.name}</span>
              <span className="text-xs font-mono font-normal">· {activePartner.licenseCode}</span>
            </p>
            <p className="text-xs opacity-90">{activePartner.description}</p>
          </div>
        </div>
        <span className="text-xs font-semibold whitespace-nowrap shrink-0">
          Status: {isApproved ? 'Verified Approved (Demo)' : 'Pending Verification'}
        </span>
      </div>

      {/* Partner KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Org Campaigns</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-2">
            {partnerCampaigns.length}
          </p>
          <p className="text-xs text-[#465e51] mt-1">
            {partnerCampaigns.filter((c) => c.status === 'Active').length} active
          </p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Total Participants</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#15803d] mt-2">
            {totalParticipants.toLocaleString()}
          </p>
          <p className="text-xs text-[#465e51] mt-1">Across campaigns</p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Partner Demo Offers</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-2">
            {state.coupons.filter((c) => c.offerType === 'partner-demo').length}
          </p>
          <p className="text-xs text-[#465e51] mt-1">Marketplace listings</p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Partner Certificates</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-2">
            {state.certificates.filter((c) => c.issuerType === 'authorized-partner').length}
          </p>
          <p className="text-xs text-[#465e51] mt-1">
            {isApproved ? 'Issuance enabled' : 'Locked until verified'}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
            feedback.ok
              ? 'bg-[#e6f4ea] border-[#15803d]/30 text-[#14532d]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Lock className="w-4 h-4 shrink-0" />}
            {feedback.message}
          </span>
          <button onClick={() => setFeedback(null)} className="font-semibold hover:underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-lg border border-[#dbe6de] overflow-x-auto w-fit max-w-full">
        {(
          [
            { id: 'campaigns', label: 'Campaigns' },
            { id: 'quiz', label: 'Sponsored Quiz' },
            { id: 'offers', label: 'Reward Offers' },
            { id: 'certificates', label: 'Issue Certificates' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id);
              setFeedback(null);
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === t.id ? 'bg-white text-[#0f2419] shadow-sm' : 'text-[#465e51]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'campaigns' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#dbe6de] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#0f2419]">Campaign Participation</h2>
            {chartData.length > 0 ? (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ede7" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#465e51' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#465e51' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#dbe6de',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="joined" name="Participants" fill="#15803d" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="target" name="Target" fill="#d1e3d7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-xs text-[#465e51]">No campaigns yet for this partner.</p>
            )}

            <div className="divide-y divide-[#edf4ef] pt-2">
              {partnerCampaigns.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#0f2419]">{c.title}</p>
                    <p className="text-[#465e51]">
                      {c.topic} · {c.startDate} to {c.endDate} · +{c.coinReward} coins
                    </p>
                  </div>
                  <span
                    className={`font-medium whitespace-nowrap ${
                      c.status === 'Active' ? 'text-[#15803d]' : 'text-amber-700'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCreateCampaign}
            className="lg:col-span-5 bg-white border border-[#dbe6de] rounded-xl p-5 space-y-3.5"
          >
            <h2 className="text-base font-semibold text-[#0f2419]">Create Environmental Campaign</h2>
            <input
              type="text"
              value={campTitle}
              onChange={(e) => setCampTitle(e.target.value)}
              placeholder="Campaign title (e.g., Campus Tree Census)"
              className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={campTopic}
                onChange={(e) => setCampTopic(e.target.value as EcoTopic)}
                className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
              >
                <option value="Air Pollution">Air Pollution</option>
                <option value="Water Conservation">Water Conservation</option>
                <option value="Plastic Pollution">Plastic Pollution</option>
                <option value="Recycling">Recycling</option>
                <option value="Climate Change">Climate Change</option>
                <option value="Biodiversity">Biodiversity</option>
                <option value="Sustainability">Sustainability</option>
              </select>
              <input
                type="number"
                min={20}
                max={250}
                value={campReward}
                onChange={(e) => setCampReward(Number(e.target.value))}
                placeholder="Coin reward"
                className="px-3 py-2 text-xs font-mono bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={10}
                value={campTarget}
                onChange={(e) => setCampTarget(Number(e.target.value))}
                placeholder="Target"
                className="px-2.5 py-2 text-xs font-mono bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
              />
              <input
                type="date"
                value={campStart}
                onChange={(e) => setCampStart(e.target.value)}
                className="px-2 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
              />
              <input
                type="date"
                value={campEnd}
                onChange={(e) => setCampEnd(e.target.value)}
                className="px-2 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
              />
            </div>
            <textarea
              rows={3}
              value={campDesc}
              onChange={(e) => setCampDesc(e.target.value)}
              placeholder="Goals, verification steps, and expected environmental impact..."
              className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg transition-colors"
            >
              {isApproved ? 'Publish Campaign' : 'Save Campaign as Draft'}
            </button>
          </form>
        </div>
      )}

      {tab === 'quiz' && (
        <form
          onSubmit={handleCreateQuiz}
          className="max-w-2xl bg-white border border-[#dbe6de] rounded-xl p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-semibold text-[#0f2419]">Add Sponsored Eco Quiz</h2>
            <p className="text-xs text-[#465e51] mt-0.5">
              Published quizzes appear under the Sponsored tab in Eco Quiz Arena with clear demo attribution.
            </p>
          </div>
          <input
            type="text"
            value={qTitle}
            onChange={(e) => setQTitle(e.target.value)}
            placeholder="Sponsored quiz title"
            className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
          />
          <div className="grid grid-cols-3 gap-3">
            <select
              value={qTopic}
              onChange={(e) => setQTopic(e.target.value as EcoTopic)}
              className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            >
              <option value="Sustainability">Sustainability</option>
              <option value="Air Pollution">Air Pollution</option>
              <option value="Water Conservation">Water Conservation</option>
              <option value="Plastic Pollution">Plastic Pollution</option>
              <option value="Recycling">Recycling</option>
              <option value="Climate Change">Climate Change</option>
              <option value="Biodiversity">Biodiversity</option>
            </select>
            <select
              value={qDifficulty}
              onChange={(e) => setQDifficulty(e.target.value as QuizDifficulty)}
              className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <input
              type="number"
              min={20}
              max={200}
              value={qReward}
              onChange={(e) => setQReward(Number(e.target.value))}
              className="px-3 py-2 text-xs font-mono bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
          </div>
          <input
            type="text"
            value={qPrompt}
            onChange={(e) => setQPrompt(e.target.value)}
            placeholder="Multiple-choice question prompt"
            className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={qOptA} onChange={(e) => setQOptA(e.target.value)} placeholder="Option A" className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg" />
            <input value={qOptB} onChange={(e) => setQOptB(e.target.value)} placeholder="Option B" className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg" />
            <input value={qOptC} onChange={(e) => setQOptC(e.target.value)} placeholder="Option C" className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg" />
            <input value={qOptD} onChange={(e) => setQOptD(e.target.value)} placeholder="Option D" className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={qCorrect}
              onChange={(e) => setQCorrect(Number(e.target.value))}
              className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            >
              <option value={0}>Correct: Option A</option>
              <option value={1}>Correct: Option B</option>
              <option value={2}>Correct: Option C</option>
              <option value={3}>Correct: Option D</option>
            </select>
            <input
              value={qExplain}
              onChange={(e) => setQExplain(e.target.value)}
              placeholder="Short explanation shown after answering"
              className="sm:col-span-2 px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={!isApproved}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:bg-[#cbd5e1] disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            {isApproved ? 'Publish Sponsored Quiz' : 'Locked — Verification Required'}
          </button>
        </form>
      )}

      {tab === 'offers' && (
        <form
          onSubmit={handleCreateOffer}
          className="max-w-2xl bg-white border border-[#dbe6de] rounded-xl p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-semibold text-[#0f2419]">Add Demo Reward Offer</h2>
            <p className="text-xs text-[#465e51] mt-0.5">
              New listings are automatically labeled as Partner Demo Offers inside Eco Coupons.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={offerTitle}
              onChange={(e) => setOfferTitle(e.target.value)}
              placeholder="Offer title (e.g., Bike Tune-Up Voucher)"
              className="sm:col-span-2 px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <input
              type="text"
              value={offerDiscount}
              onChange={(e) => setOfferDiscount(e.target.value)}
              placeholder="20% OFF"
              className="px-3 py-2 text-sm font-mono bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <select
              value={offerCategory}
              onChange={(e) => setOfferCategory(e.target.value as CouponCategory)}
              className="col-span-2 sm:col-span-1 px-2.5 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            >
              <option value="Sustainable Living">Sustainable Living</option>
              <option value="Local Transit">Local Transit</option>
              <option value="Organic Food">Organic Food</option>
              <option value="Eco Gear">Eco Gear</option>
              <option value="Campus Perks">Campus Perks</option>
            </select>
            <input
              type="number"
              min={20}
              value={offerCost}
              onChange={(e) => setOfferCost(Number(e.target.value))}
              placeholder="Coins"
              className="px-3 py-2 text-xs font-mono bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <input
              type="number"
              min={1}
              value={offerStock}
              onChange={(e) => setOfferStock(Number(e.target.value))}
              placeholder="Stock"
              className="px-3 py-2 text-xs font-mono bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <input
              type="date"
              value={offerExpiry}
              onChange={(e) => setOfferExpiry(e.target.value)}
              className="px-2 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
          </div>
          <textarea
            rows={2}
            value={offerDesc}
            onChange={(e) => setOfferDesc(e.target.value)}
            placeholder="Short reward description..."
            className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
          />
          <button
            type="submit"
            disabled={!isApproved}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:bg-[#cbd5e1] disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            {isApproved ? 'Publish Demo Reward Offer' : 'Locked — Verification Required'}
          </button>
        </form>
      )}

      {tab === 'certificates' && (
        <form
          onSubmit={handleIssueCert}
          className="max-w-2xl bg-white border border-[#dbe6de] rounded-xl p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-semibold text-[#0f2419]">
              Issue Partner-Endorsed Certificate (Demo)
            </h2>
            <p className="text-xs text-[#465e51] mt-0.5">
              Official partner certificates strictly require verified authorization. Switch the active
              organization to <strong>Metro Eco Collective</strong> above to test the authorization block.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={certRecipient}
              onChange={(e) => setCertRecipient(e.target.value)}
              placeholder="Participant full name"
              className="px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <select
              value={certTopic}
              onChange={(e) => setCertTopic(e.target.value as EcoTopic)}
              className="px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            >
              <option value="Sustainability">Sustainability</option>
              <option value="Air Pollution">Air Pollution</option>
              <option value="Water Conservation">Water Conservation</option>
              <option value="Plastic Pollution">Plastic Pollution</option>
              <option value="Recycling">Recycling</option>
              <option value="Climate Change">Climate Change</option>
              <option value="Biodiversity">Biodiversity</option>
            </select>
          </div>
          <input
            type="text"
            value={certActivity}
            onChange={(e) => setCertActivity(e.target.value)}
            placeholder="Verified campaign or activity title"
            className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
          />
          <input
            type="text"
            value={certHours}
            onChange={(e) => setCertHours(e.target.value)}
            placeholder="e.g., 4 Verified Field Hours"
            className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
          />
          <button
            type="submit"
            className={`px-5 py-2.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
              isApproved
                ? 'bg-[#15803d] text-white hover:bg-[#166534]'
                : 'bg-amber-100 text-amber-900 border border-amber-300'
            }`}
          >
            {!isApproved && <Lock className="w-3.5 h-3.5" />}
            <span>
              {isApproved ? 'Issue Authorized Partner Certificate' : 'Attempt Issuance (Authorization Check)'}
            </span>
          </button>
        </form>
      )}
    </div>
  );
};
