import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpenCheck,
  Building2,
  Camera,
  Coins,
  Droplets,
  Flame,
  MapPin,
  MessageSquare,
  Recycle,
  Satellite,
  ScanLine,
  TicketPercent,
  Trophy,
  Users,
  Wind,
} from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import { ASSET_IMAGES } from '../data/ecoData';
import { EcoLogo } from './EcoLogo';
import { SafeImage } from './SafeImage';
import type { NavSection } from '../types';

interface HubProps {
  onNavigate: (section: NavSection) => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const EcoRewardsHubView: React.FC<HubProps> = ({ onNavigate, onOpenAuth }) => {
  const {
    state,
    coinBalance,
    lifetimeEarned,
    userLevel,
    levelTitle,
    nextLevelCoins,
    levelProgressPct,
    passedQuizCount,
    avgQuizScorePct,
    badges,
    joinPartnerCampaign,
  } = useEcoRewards();

  const [campaignNotice, setCampaignNotice] = useState<string | null>(null);
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const activeCampaigns = state.campaigns.filter((c) => c.status === 'Active').slice(0, 2);
  const featuredQuizzes = state.quizzes.slice(0, 3);
  const recentTx = state.transactions.slice(0, 4);
  const totalCo2 = state.garbageScans.reduce(
    (acc, s) => acc + (s.duplicatePrevented ? 0 : s.estimatedCo2SavedKg),
    0
  );
  const firstName = state.profile.name.split(' ')[0] || state.profile.name;
  const coinsToNext = Math.max(0, nextLevelCoins - lifetimeEarned);

  const primaryTiles: Array<{
    id: NavSection;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBox: string;
    cardHover: string;
  }> = [
    {
      id: 'garbage-scanner',
      label: 'Garbage Scanner',
      sub: 'Scan item to find bin',
      icon: ScanLine,
      iconBox: 'bg-[#15803d] text-white',
      cardHover: 'hover:border-[#15803d]/50',
    },
    {
      id: 'eco-quiz',
      label: 'Eco Quizzes',
      sub: `${state.quizzes.length} topics · Earn coins`,
      icon: BookOpenCheck,
      iconBox: 'bg-[#e6f4ea] text-[#15803d]',
      cardHover: 'hover:border-[#15803d]/50',
    },
    {
      id: 'eco-leaderboard',
      label: 'India Map & Ranks',
      sub: 'States, districts & podium',
      icon: Trophy,
      iconBox: 'bg-[#e0f2fe] text-[#0284c7]',
      cardHover: 'hover:border-[#0284c7]/50',
    },
    {
      id: 'eco-certificates',
      label: 'Eco Certificates',
      sub: `${state.certificates.length} incl. Demo QR`,
      icon: Award,
      iconBox: 'bg-teal-50 text-teal-700',
      cardHover: 'hover:border-teal-400',
    },
  ];

  const secondaryTools: Array<{
    id: NavSection;
    label: string;
    meta: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'eco-coins', label: 'Eco Wallet', meta: `${coinBalance} coins`, icon: Coins },
    { id: 'eco-coupons', label: 'Demo Coupons', meta: 'Redeem offers', icon: TicketPercent },
    { id: 'partner-dashboard', label: 'Partner Hub', meta: 'Campaigns', icon: Building2 },
    { id: 'env-gemini', label: 'Eco Analyst', meta: 'Ask Gemini AI', icon: MessageSquare },
  ];

  const envModules: Array<{
    id: NavSection;
    title: string;
    metric: string;
    status: string;
    icon: React.ComponentType<{ className?: string }>;
    cardClass: string;
    iconClass: string;
    metricClass: string;
  }> = [
    {
      id: 'env-water',
      title: 'Water Quality',
      metric: 'pH 7.3',
      status: 'Healthy · 7.7 mg/L DO',
      icon: Droplets,
      cardClass: 'bg-[#f0f9ff] border-[#bae6fd] hover:border-[#0284c7]',
      iconClass: 'text-[#0284c7] bg-white border border-[#bae6fd]',
      metricClass: 'text-[#0369a1]',
    },
    {
      id: 'env-aqi',
      title: 'Air Quality (AQI)',
      metric: '74 AQI',
      status: 'Moderate · Pune',
      icon: Wind,
      cardClass: 'bg-amber-50/70 border-amber-200/80 hover:border-amber-400',
      iconClass: 'text-amber-700 bg-white border border-amber-200',
      metricClass: 'text-amber-800',
    },
    {
      id: 'env-satellite',
      title: 'Satellite NDVI',
      metric: '0.74',
      status: '+0.04 YoY canopy',
      icon: Satellite,
      cardClass: 'bg-[#f2fbf5] border-[#cce6d4] hover:border-[#15803d]',
      iconClass: 'text-[#15803d] bg-white border border-[#cce6d4]',
      metricClass: 'text-[#14532d]',
    },
    {
      id: 'env-waste',
      title: 'Waste Diversion',
      metric: '82%',
      status: 'Blue & green bins',
      icon: Recycle,
      cardClass: 'bg-teal-50/60 border-teal-200/80 hover:border-teal-500',
      iconClass: 'text-teal-700 bg-white border border-teal-200',
      metricClass: 'text-teal-900',
    },
    {
      id: 'env-community',
      title: 'Community',
      metric: `${state.communityEvents.length} drives`,
      status: 'Campus events',
      icon: Users,
      cardClass: 'bg-white border-[#dbe6de] hover:border-[#15803d]/60',
      iconClass: 'text-[#465e51] bg-[#f6faf7] border border-[#dbe6de]',
      metricClass: 'text-[#0f2419]',
    },
  ];

  return (
    <div className="space-y-7">
      {/* Clean App Greeting Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <EcoLogo size="md" useArtwork />
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0f2419] leading-tight truncate">
              {getGreeting()}, {firstName}
            </h1>
            <p className="text-xs sm:text-[13px] text-[#465e51] flex items-center gap-1.5 mt-0.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
              <span className="truncate">
                {state.profile.city}, {state.profile.state}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0f2419] shrink-0">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                {state.profile.streakDays}-day streak
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            onClick={() => onOpenAuth('register')}
            className="px-3.5 py-2 text-xs font-medium text-[#0f2419] bg-white hover:bg-[#edf4ef] border border-[#dbe6de] rounded-xl transition-colors whitespace-nowrap"
          >
            Switch Account
          </button>
          <button
            onClick={() => onNavigate('eco-leaderboard')}
            className="px-3.5 py-2 text-xs font-semibold text-[#0369a1] bg-[#f0f9ff] hover:bg-[#e0f2fe] border border-[#bae6fd] rounded-xl transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <span>India Map</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bento Hero Row: Wallet Card (7) + Visual Impact Card (5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Luminous Emerald-to-Aqua Wallet Card */}
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#0f5132] via-[#15803d] to-[#0284c7] text-white p-6 sm:p-8 flex flex-col justify-between gap-7 shadow-sm relative overflow-hidden">
          {/* Soft geometric highlight orbs (no clutter) */}
          <div
            aria-hidden="true"
            className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-sky-300/20 blur-2xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -left-10 w-48 h-48 rounded-full bg-emerald-300/15 blur-2xl pointer-events-none"
          />

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-100/95">
                EcoRewards Wallet · Demo Balance
              </p>
              <div className="flex items-baseline gap-2.5 mt-2">
                <span className="font-mono text-5xl sm:text-[56px] font-bold tabular-nums tracking-tight leading-none">
                  {coinBalance.toLocaleString()}
                </span>
                <span className="text-sm font-medium text-sky-100">Eco Coins</span>
              </div>
            </div>

            <div className="text-right shrink-0 bg-white/12 backdrop-blur-xs border border-white/15 rounded-2xl px-3.5 py-2">
              <p className="text-[10px] font-medium text-emerald-100">Current Level</p>
              <p className="text-sm font-semibold text-white mt-0.5 whitespace-nowrap">
                Lv.{userLevel} · {levelTitle}
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-emerald-50/90">
                <span>
                  {coinsToNext > 0
                    ? `${coinsToNext} coins to reach Level ${userLevel + 1}`
                    : 'Top milestone reached!'}
                </span>
                <span className="font-mono tabular-nums font-medium">
                  {lifetimeEarned} / {nextLevelCoins}
                </span>
              </div>
              <div className="h-2.5 bg-black/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-200 to-sky-200 rounded-full transition-all duration-300"
                  style={{ width: `${levelProgressPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('garbage-scanner')}
                className="px-5 py-3 text-xs sm:text-sm font-semibold text-[#0f3d26] bg-white hover:bg-emerald-50 rounded-xl transition-colors inline-flex items-center gap-2 shadow-xs whitespace-nowrap"
              >
                <Camera className="w-4 h-4 text-[#15803d]" />
                <span>Scan Garbage</span>
              </button>
              <button
                onClick={() => onNavigate('eco-quiz')}
                className="px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Take Daily Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Full-Bleed Campus Impact Photo Card */}
        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#dbe6de] bg-[#0f2419] relative min-h-[240px] flex flex-col justify-end shadow-xs">
          <SafeImage
            src={ASSET_IMAGES.hero}
            alt="Sunlit sustainable botanical campus courtyard"
            fallbackLabel="EcoVision AI Campus"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f15]/90 via-[#0b1f15]/30 to-transparent" />

          <div className="relative z-10 p-5 sm:p-6 space-y-4 text-white">
            <div>
              <p className="text-[11px] font-medium text-sky-200">Your Student Impact</p>
              <p className="text-base font-semibold leading-snug mt-0.5">
                {state.profile.college}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/15">
              <div>
                <p className="font-mono text-lg font-bold tabular-nums leading-none">
                  {state.garbageScans.length}
                </p>
                <p className="text-[10px] text-emerald-100/85 mt-1">Items scanned</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold tabular-nums leading-none">
                  {totalCo2.toFixed(1)}kg
                </p>
                <p className="text-[10px] text-emerald-100/85 mt-1">CO2e saved</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold tabular-nums leading-none">
                  {avgQuizScorePct}%
                </p>
                <p className="text-[10px] text-emerald-100/85 mt-1">
                  {passedQuizCount} quizzes · {unlockedBadgesCount} badges
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary App Action Tiles + Secondary Quick Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-semibold text-[#0f2419]">Quick Actions</h2>
          <span className="text-xs text-[#465e51]">Core EcoRewards tools</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {primaryTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                onClick={() => onNavigate(tile.id)}
                className={`group text-left bg-white border border-[#dbe6de] ${tile.cardHover} rounded-2xl p-4 sm:p-5 transition-all hover:-translate-y-0.5 hover:shadow-xs flex flex-col justify-between gap-4`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${tile.iconBox}`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#94a3b8] group-hover:text-[#0f2419] transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0f2419] leading-tight">{tile.label}</p>
                  <p className="text-xs text-[#465e51] mt-1 truncate">{tile.sub}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {secondaryTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => onNavigate(tool.id)}
                className="flex items-center gap-3 px-3.5 py-3 bg-white border border-[#dbe6de] hover:border-[#15803d]/40 hover:bg-[#f6faf7] rounded-xl text-left transition-colors"
              >
                <Icon className="w-4 h-4 text-[#465e51] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0f2419] truncate">{tool.label}</p>
                  <p className="text-[11px] text-[#465e51] truncate">{tool.meta}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accurate Color-Coded Environmental Telemetry Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-semibold text-[#0f2419]">
            Live Environmental Suite
          </h2>
          <span className="text-xs text-[#465e51]">Sample reference telemetry</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {envModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                onClick={() => onNavigate(mod.id)}
                className={`text-left border rounded-2xl p-4 transition-all hover:-translate-y-0.5 space-y-3 ${mod.cardClass}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${mod.iconClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#64748b] opacity-70" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0f2419]">{mod.title}</p>
                  <p className={`text-base font-mono font-bold tabular-nums mt-0.5 ${mod.metricClass}`}>
                    {mod.metric}
                  </p>
                  <p className="text-[11px] text-[#465e51] truncate mt-0.5">{mod.status}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {campaignNotice && (
        <div className="p-3.5 rounded-xl bg-[#e6f4ea] border border-[#15803d]/30 text-xs text-[#14532d] flex items-center justify-between">
          <span>{campaignNotice}</span>
          <button
            onClick={() => setCampaignNotice(null)}
            className="font-semibold hover:underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Today's Quizzes + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#dbe6de] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0f2419]">Today&apos;s Eco Quizzes</h2>
              <p className="text-xs text-[#465e51]">Score 60%+ to unlock Demo Eco Coins</p>
            </div>
            <button
              onClick={() => onNavigate('eco-quiz')}
              className="text-xs font-semibold text-[#15803d] hover:underline whitespace-nowrap"
            >
              See all →
            </button>
          </div>

          <div className="divide-y divide-[#edf4ef]">
            {featuredQuizzes.map((q) => {
              const claimed = state.claimedRewardKeys.includes(`quiz:${q.id}`);
              return (
                <div
                  key={q.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#465e51]">
                      {q.cadence} · {q.topic} · {q.difficulty}
                    </p>
                    <h3 className="text-sm font-semibold text-[#0f2419] truncate mt-0.5">
                      {q.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => onNavigate('eco-quiz')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                      claimed
                        ? 'bg-[#edf4ef] text-[#465e51] hover:bg-[#dcebe1]'
                        : 'bg-[#e6f4ea] text-[#14532d] hover:bg-[#15803d] hover:text-white'
                    }`}
                  >
                    {claimed ? 'Practice' : `+${q.coinReward} coins`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#dbe6de] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0f2419]">Recent Activity</h2>
              <p className="text-xs text-[#465e51]">Latest wallet ledger entries</p>
            </div>
            <button
              onClick={() => onNavigate('eco-coins')}
              className="text-xs font-semibold text-[#0284c7] hover:underline whitespace-nowrap"
            >
              Wallet →
            </button>
          </div>

          <div className="divide-y divide-[#edf4ef]">
            {recentTx.map((tx) => (
              <div
                key={tx.id}
                className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0f2419] truncate">{tx.title}</p>
                  <p className="text-[11px] text-[#465e51] truncate mt-0.5">{tx.note}</p>
                </div>
                <span
                  className={`text-xs font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    tx.type === 'earned'
                      ? 'text-[#15803d]'
                      : tx.type === 'redeemed'
                        ? 'text-[#0f2419]'
                        : 'text-amber-700'
                  }`}
                >
                  {tx.type === 'earned'
                    ? `+${tx.amount}`
                    : tx.type === 'redeemed'
                      ? `${tx.amount}`
                      : 'Blocked'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Eco Campaigns */}
      <div className="bg-white border border-[#dbe6de] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#0f2419]">Featured Eco Campaigns (Demo)</h2>
            <p className="text-xs text-[#465e51]">Join approved sample partner drives</p>
          </div>
          <button
            onClick={() => onNavigate('partner-dashboard')}
            className="text-xs font-semibold text-[#15803d] hover:underline whitespace-nowrap"
          >
            Partner Portal →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeCampaigns.map((camp) => {
            const pct = Math.min(
              100,
              Math.round((camp.currentParticipants / camp.targetParticipants) * 100)
            );
            return (
              <div
                key={camp.id}
                className="p-4 sm:p-5 rounded-2xl bg-[#f6faf7] border border-[#dbe6de] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1">
                  <p className="text-[11px] text-[#465e51]">
                    {camp.partnerName} (Demo) · {camp.topic} · Ends {camp.endDate}
                  </p>
                  <h3 className="text-sm font-semibold text-[#0f2419]">{camp.title}</h3>
                  <p className="text-xs text-[#465e51] leading-relaxed">{camp.description}</p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between text-[11px] text-[#465e51] font-mono tabular-nums">
                    <span>
                      {camp.currentParticipants} / {camp.targetParticipants} joined
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 bg-[#dbe6de] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#15803d] to-[#0284c7] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-mono font-semibold text-[#15803d]">
                      +{camp.coinReward} Demo Coins
                    </span>
                    <button
                      disabled={camp.joinedByUser}
                      onClick={() => {
                        const res = joinPartnerCampaign(camp.id);
                        setCampaignNotice(res.message);
                      }}
                      className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                        camp.joinedByUser
                          ? 'bg-[#e6f4ea] text-[#15803d] cursor-default'
                          : 'bg-[#15803d] text-white hover:bg-[#166534]'
                      }`}
                    >
                      {camp.joinedByUser ? 'Enrolled' : 'Join'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
