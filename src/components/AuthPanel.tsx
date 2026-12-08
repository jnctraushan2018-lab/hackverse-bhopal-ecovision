import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  School,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { EcoLogo } from './EcoLogo';
import { useEcoRewards } from '../context/EcoRewardsContext';
import type { AccountRole } from '../types';

interface AuthPanelProps {
  mode?: 'signin' | 'register';
  isModal?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const AuthPanel: React.FC<AuthPanelProps> = ({
  mode: initialMode = 'signin',
  isModal = false,
  onClose,
  onSuccess,
}) => {
  const { loginAccount, registerAccount, loginDemoGuest } = useEcoRewards();
  const [tab, setTab] = useState<'signin' | 'register'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sign In fields
  const [loginEmail, setLoginEmail] = useState('ananya.verma@example.edu');
  const [loginPassword, setLoginPassword] = useState('eco2026');

  // Registration fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regRole, setRegRole] = useState<AccountRole>('citizen');
  const [regCollege, setRegCollege] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regState, setRegState] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const res = await loginAccount(loginEmail, loginPassword);
      if (!res.ok) {
        setError(res.message);
      } else {
        setSuccessMsg(res.message);
        onSuccess?.();
        onClose?.();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (regPassword !== regConfirm) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await registerAccount({
        name: regName,
        email: regEmail,
        password: regPassword,
        role: regRole,
        college: regCollege,
        city: regCity,
        state: regState,
      });
      if (!res.ok) {
        setError(res.message);
      } else {
        setSuccessMsg(res.message);
        onSuccess?.();
        onClose?.();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDemoContinue = () => {
    loginDemoGuest();
    onSuccess?.();
    onClose?.();
  };

  const card = (
    <div className="w-full max-w-[960px] bg-white border border-[#dbe6de] rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-xl">
      {/* Left Environmental Brand Column */}
      <div className="md:col-span-5 bg-gradient-to-br from-[#14532d] via-[#15803d] to-[#0284c7] text-white p-7 sm:p-9 flex flex-col justify-between space-y-8 relative">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-3">
            <EcoLogo size="lg" useArtwork />
            <div>
              <p className="font-display text-2xl font-bold tracking-tight leading-none">
                EcoVision AI
              </p>
              <p className="text-xs text-emerald-100 mt-1">Environmental Intelligence</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-white">
              Scan waste, master climate science, earn EcoRewards.
            </h2>
            <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
              Your unified eco app for AI garbage scanning, live AQI &amp; satellite insights,
              daily quizzes, Eco Coins, demo rewards, and QR-verifiable certificates.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-emerald-50/95 border-t border-white/15 pt-5">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-200 shrink-0 mt-0.5" />
            <span>
              <strong>Local Demo Auth:</strong> Accounts are stored securely in your browser using
              SHA-256 hashed passwords. Firebase cloud sync is disabled.
            </span>
          </div>
          <p className="font-mono text-[11px] text-emerald-100/90">
            Demo account: ananya.verma@example.edu / eco2026
          </p>
        </div>
      </div>

      {/* Right Sign In / Register Form */}
      <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-between space-y-6 relative bg-white">
        {isModal && onClose && (
          <button
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="absolute top-4 right-4 p-2 rounded-xl text-[#465e51] hover:bg-[#edf4ef] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="space-y-5">
          <div className="space-y-2 pr-8">
            <h1 className="font-display text-2xl font-semibold text-[#0f2419]">
              {tab === 'signin' ? 'Welcome back' : 'Create your Eco account'}
            </h1>
            <p className="text-xs text-[#465e51]">
              {tab === 'signin'
                ? 'Sign in to access your Eco Coins wallet, garbage scan logs, and certificates.'
                : 'Register as a student/citizen or demo partner organization in seconds.'}
            </p>
          </div>

          {/* Segmented Tabs */}
          <div className="grid grid-cols-2 p-1 bg-[#edf4ef] rounded-xl border border-[#dbe6de]">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                tab === 'signin'
                  ? 'bg-white text-[#0f2419] shadow-sm'
                  : 'text-[#465e51] hover:text-[#0f2419]'
              }`}
            >
              Sign In / Login
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                tab === 'register'
                  ? 'bg-white text-[#0f2419] shadow-sm'
                  : 'text-[#465e51] hover:text-[#0f2419]'
              }`}
            >
              Register / Sign Up
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-[#e6f4ea] border border-[#15803d]/30 text-xs text-[#14532d]">
              {successMsg}
            </div>
          )}

          {tab === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#0f2419]" htmlFor="login-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#465e51] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.edu"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#15803d]/25 focus:border-[#15803d]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#0f2419]" htmlFor="login-password">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#465e51] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#15803d]/25 focus:border-[#15803d]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#465e51] hover:text-[#0f2419]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 text-sm font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-50 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <span>{busy ? 'Signing in...' : 'Sign In to EcoVision AI'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              {/* Role selector */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRegRole('citizen')}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-colors flex items-center gap-2 ${
                    regRole === 'citizen'
                      ? 'bg-[#e6f4ea] border-[#15803d] text-[#14532d] font-semibold'
                      : 'bg-[#f6faf7] border-[#dbe6de] text-[#465e51]'
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span>Student / Citizen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRegRole('partner')}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-colors flex items-center gap-2 ${
                    regRole === 'partner'
                      ? 'bg-[#e6f4ea] border-[#15803d] text-[#14532d] font-semibold'
                      : 'bg-[#f6faf7] border-[#dbe6de] text-[#465e51]'
                  }`}
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Partner Org (Demo)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <User className="w-4 h-4 text-[#465e51] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Full name"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                  />
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#465e51] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                  />
                </div>
              </div>

              <div className="relative">
                <School className="w-4 h-4 text-[#465e51] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={regCollege}
                  onChange={(e) => setRegCollege(e.target.value)}
                  placeholder={
                    regRole === 'partner' ? 'Organization / NGO name' : 'College / School / Workplace'
                  }
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#465e51] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="City"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={regState}
                  onChange={(e) => setRegState(e.target.value)}
                  placeholder="State"
                  className="w-full px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#465e51] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Password (6+ chars)"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                  />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:border-[#15803d]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-50 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <span>{busy ? 'Creating account...' : 'Create Account & Start'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        <div className="pt-4 border-t border-[#edf4ef] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <span className="text-[11px] text-[#465e51]">Just exploring the app?</span>
          <button
            type="button"
            onClick={handleDemoContinue}
            className="px-4 py-2 text-xs font-semibold text-[#14532d] bg-[#e6f4ea] hover:bg-[#d3ecd9] rounded-xl transition-colors whitespace-nowrap"
          >
            Quick Demo Login (Ananya Verma)
          </button>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs overflow-y-auto">
        {card}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f6f2] flex items-center justify-center p-4 sm:p-6">
      {card}
    </div>
  );
};
