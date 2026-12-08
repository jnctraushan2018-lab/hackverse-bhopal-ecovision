/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  Building2,
  Coins,
  Droplets,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Recycle,
  Satellite,
  ScanLine,
  TicketPercent,
  Trophy,
  User,
  Users,
  Wind,
  X,
} from 'lucide-react';
import { EcoRewardsProvider, useEcoRewards } from './context/EcoRewardsContext';
import { EcoRewardsHubView } from './components/EcoRewardsHubView';
import { GarbageScannerView } from './components/GarbageScannerView';
import { EcoQuizView } from './components/EcoQuizView';
import { EcoCoinsView } from './components/EcoCoinsView';
import { EcoCouponsView } from './components/EcoCouponsView';
import { UserProfileView } from './components/UserProfileView';
import { AuthPanel } from './components/AuthPanel';
import { EcoLogo } from './components/EcoLogo';
import { SafeImage } from './components/SafeImage';
import type { NavSection } from './types';

// Lazy-load heavier chart and QR modules so the initial preview renders immediately
const EcoLeaderboardView = lazy(() =>
  import('./components/EcoLeaderboardView').then((m) => ({ default: m.EcoLeaderboardView }))
);
const EcoCertificatesView = lazy(() =>
  import('./components/EcoCertificatesView').then((m) => ({ default: m.EcoCertificatesView }))
);
const PartnerDashboardView = lazy(() =>
  import('./components/PartnerDashboardView').then((m) => ({ default: m.PartnerDashboardView }))
);
const AqiDashboardView = lazy(() =>
  import('./components/EcoVisionCoreViews').then((m) => ({ default: m.AqiDashboardView }))
);
const SatelliteAnalysisView = lazy(() =>
  import('./components/EcoVisionCoreViews').then((m) => ({ default: m.SatelliteAnalysisView }))
);
const WaterMonitoringView = lazy(() =>
  import('./components/EcoVisionCoreViews').then((m) => ({ default: m.WaterMonitoringView }))
);
const WasteManagementView = lazy(() =>
  import('./components/EcoVisionCoreViews').then((m) => ({ default: m.WasteManagementView }))
);
const CommunityHubView = lazy(() =>
  import('./components/EcoVisionCoreViews').then((m) => ({ default: m.CommunityHubView }))
);
const GeminiAnalystView = lazy(() =>
  import('./components/EcoVisionCoreViews').then((m) => ({ default: m.GeminiAnalystView }))
);

interface ErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#f6faf7] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#dbe6de] rounded-2xl p-6 space-y-4">
            <h1 className="text-lg font-semibold text-[#0f2419]">Something went wrong</h1>
            <p className="text-xs text-[#465e51] leading-relaxed">
              {this.state.error.message || 'An unexpected rendering error occurred.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ViewFallback: React.FC = () => (
  <div className="bg-white border border-[#dbe6de] rounded-2xl p-8 space-y-3 animate-pulse">
    <div className="h-4 w-40 bg-[#edf4ef] rounded" />
    <div className="h-7 w-72 bg-[#edf4ef] rounded" />
    <div className="h-40 w-full bg-[#f6faf7] rounded-xl mt-4" />
  </div>
);

interface NavItem {
  id: NavSection;
  label: string;
  group: 'EcoRewards' | 'EcoVision AI';
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'rewards-hub', label: 'Home', group: 'EcoRewards', icon: Home },
  { id: 'garbage-scanner', label: 'Garbage Scanner', group: 'EcoRewards', icon: ScanLine },
  { id: 'eco-quiz', label: 'Eco Quiz', group: 'EcoRewards', icon: BookOpenCheck },
  { id: 'eco-coins', label: 'Eco Coins', group: 'EcoRewards', icon: Coins },
  { id: 'eco-coupons', label: 'Eco Coupons', group: 'EcoRewards', icon: TicketPercent },
  { id: 'eco-certificates', label: 'Eco Certificates', group: 'EcoRewards', icon: Award },
  { id: 'eco-leaderboard', label: 'Leaderboard', group: 'EcoRewards', icon: Trophy },
  { id: 'partner-dashboard', label: 'Partner Dashboard', group: 'EcoRewards', icon: Building2 },
  { id: 'user-profile', label: 'User Profile', group: 'EcoRewards', icon: User },

  { id: 'env-aqi', label: 'AQI Dashboard', group: 'EcoVision AI', icon: Wind },
  { id: 'env-satellite', label: 'Satellite Analysis', group: 'EcoVision AI', icon: Satellite },
  { id: 'env-water', label: 'Water Monitoring', group: 'EcoVision AI', icon: Droplets },
  { id: 'env-waste', label: 'Waste Management', group: 'EcoVision AI', icon: Recycle },
  { id: 'env-community', label: 'Community Hub', group: 'EcoVision AI', icon: Users },
  { id: 'env-gemini', label: 'Gemini Analyst', group: 'EcoVision AI', icon: MessageSquare },
];

const MOBILE_TABS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'rewards-hub', label: 'Home', icon: Home },
  { id: 'eco-quiz', label: 'Quiz', icon: BookOpenCheck },
  { id: 'garbage-scanner', label: 'Scan', icon: ScanLine },
  { id: 'eco-coupons', label: 'Rewards', icon: TicketPercent },
  { id: 'user-profile', label: 'Profile', icon: User },
];

const AppShell: React.FC = () => {
  const { state, coinBalance, userLevel, logoutAccount } = useEcoRewards();
  const [active, setActive] = useState<NavSection>('rewards-hub');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register' | null>(null);

  // Full dedicated Login / Registration screen when signed out
  if (!state.isAuthenticated) {
    return (
      <AuthPanel
        mode="signin"
        onSuccess={() => setActive('rewards-hub')}
      />
    );
  }

  const activeMeta = NAV_ITEMS.find((i) => i.id === active) ?? NAV_ITEMS[0];

  const handleSelect = (id: NavSection) => {
    setActive(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderNavGroup = (groupName: 'EcoRewards' | 'EcoVision AI') => {
    const items = NAV_ITEMS.filter((i) => i.group === groupName);
    return (
      <div className="space-y-1">
        <p className="px-3 pb-1 text-[11px] font-semibold text-[#465e51]">{groupName}</p>
        {items.map((item) => {
          const Icon = item.icon;
          const isCurrent = item.id === active;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-colors whitespace-nowrap ${
                isCurrent
                  ? 'bg-[#e6f4ea] text-[#14532d] font-semibold'
                  : 'text-[#465e51] hover:bg-[#edf4ef] hover:text-[#0f2419] font-medium'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-[#15803d]' : ''}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f6faf7] text-[#0f2419] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#dbe6de] no-print">
        <div className="h-16 px-4 flex items-center border-b border-[#edf4ef] shrink-0">
          <button onClick={() => handleSelect('rewards-hub')} className="text-left">
            <EcoLogo size="sm" showWordmark useArtwork />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {renderNavGroup('EcoRewards')}
          {renderNavGroup('EcoVision AI')}
        </nav>

        <div className="p-3 border-t border-[#edf4ef] space-y-2">
          <button
            onClick={() => handleSelect('user-profile')}
            className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#f6faf7] transition-colors text-left"
          >
            <SafeImage
              src={state.profile.avatarUrl}
              alt={state.profile.name}
              className="w-9 h-9 rounded-xl object-cover border border-[#dbe6de] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#0f2419] truncate">{state.profile.name}</p>
              <p className="text-[11px] text-[#465e51] font-mono tabular-nums">
                Lv.{userLevel} · {coinBalance} coins
              </p>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setAuthModalMode('register')}
              className="px-2.5 py-1.5 text-[11px] font-medium text-[#0f2419] bg-[#edf4ef] hover:bg-[#dcebe1] rounded-lg transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <LogIn className="w-3 h-3" />
              <span>Switch</span>
            </button>
            <button
              onClick={logoutAccount}
              className="px-2.5 py-1.5 text-[11px] font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <LogOut className="w-3 h-3" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-[#dbe6de] z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[#edf4ef]">
              <EcoLogo size="sm" showWordmark useArtwork />
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-xl text-[#465e51] hover:bg-[#edf4ef]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
              {renderNavGroup('EcoRewards')}
              {renderNavGroup('EcoVision AI')}
            </nav>
            <div className="p-3 border-t border-[#edf4ef] flex gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalMode('signin');
                }}
                className="flex-1 py-2 text-xs font-semibold text-[#14532d] bg-[#e6f4ea] rounded-xl"
              >
                Sign In / Register
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logoutAccount();
                }}
                className="px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 rounded-xl"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-13 sm:h-16 bg-white/95 backdrop-blur border-b border-[#dbe6de] px-4 sm:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-xl text-[#0f2419] hover:bg-[#edf4ef]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <EcoLogo size="sm" useArtwork />
            </div>
            <div className="text-xs sm:text-sm text-[#465e51] flex items-center gap-2 truncate">
              <span className="hidden sm:inline">{activeMeta.group}</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-[#0f2419] truncate">{activeMeta.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              onClick={() => handleSelect('eco-coins')}
              className="px-3 py-1.5 rounded-xl bg-[#edf4ef] hover:bg-[#dcebe1] text-xs font-mono font-semibold text-[#14532d] tabular-nums flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Coins className="w-3.5 h-3.5 text-[#15803d]" />
              <span>{coinBalance}</span>
              <span className="hidden sm:inline">Coins</span>
            </button>
            <button
              onClick={() => setAuthModalMode('signin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#15803d] hover:bg-[#166534] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Register</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-5 sm:py-8 pb-20 lg:pb-8">
          <Suspense fallback={<ViewFallback />}>
            {active === 'rewards-hub' && (
              <EcoRewardsHubView
                onNavigate={handleSelect}
                onOpenAuth={(mode) => setAuthModalMode(mode)}
              />
            )}
            {active === 'garbage-scanner' && <GarbageScannerView />}
            {active === 'eco-quiz' && <EcoQuizView />}
            {active === 'eco-coins' && <EcoCoinsView />}
            {active === 'eco-coupons' && <EcoCouponsView />}
            {active === 'eco-certificates' && <EcoCertificatesView />}
            {active === 'eco-leaderboard' && <EcoLeaderboardView />}
            {active === 'partner-dashboard' && <PartnerDashboardView />}
            {active === 'user-profile' && <UserProfileView onNavigate={handleSelect} />}

            {active === 'env-aqi' && <AqiDashboardView onNavigate={handleSelect} />}
            {active === 'env-satellite' && <SatelliteAnalysisView onNavigate={handleSelect} />}
            {active === 'env-water' && <WaterMonitoringView onNavigate={handleSelect} />}
            {active === 'env-waste' && <WasteManagementView onNavigate={handleSelect} />}
            {active === 'env-community' && <CommunityHubView onNavigate={handleSelect} />}
            {active === 'env-gemini' && <GeminiAnalystView />}
          </Suspense>
        </main>

        <footer className="hidden lg:flex border-t border-[#dbe6de] bg-white/70 px-8 py-4 text-xs text-[#465e51] items-center justify-between gap-2 no-print">
          <span>EcoVision AI &amp; EcoRewards</span>
          <span>Local demo auth, coins, scans, and sample partner offers stored in your browser.</span>
        </footer>

        {/* Mobile App Bottom Navigation Bar */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 backdrop-blur border-t border-[#dbe6de] grid grid-cols-5 items-center px-1 no-print"
        >
          {MOBILE_TABS.map((t) => {
            const Icon = t.icon;
            const isCurrent = active === t.id;
            const isScan = t.id === 'garbage-scanner';
            return (
              <button
                key={t.id}
                onClick={() => handleSelect(t.id)}
                className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
                  isCurrent ? 'text-[#15803d]' : 'text-[#465e51]'
                }`}
              >
                {isScan ? (
                  <span
                    className={`w-9 h-9 -mt-3 rounded-2xl flex items-center justify-center shadow-md ${
                      isCurrent ? 'bg-[#14532d] text-white' : 'bg-[#15803d] text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                ) : (
                  <Icon className="w-4 h-4" />
                )}
                <span className={`text-[10px] leading-none ${isCurrent ? 'font-semibold' : 'font-medium'}`}>
                  {t.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sign In / Register Modal */}
      {authModalMode && (
        <AuthPanel
          mode={authModalMode}
          isModal
          onClose={() => setAuthModalMode(null)}
          onSuccess={() => setAuthModalMode(null)}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <EcoRewardsProvider>
        <AppShell />
      </EcoRewardsProvider>
    </AppErrorBoundary>
  );
}
