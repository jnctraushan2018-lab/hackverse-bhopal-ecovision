import React, { useRef, useState } from 'react';
import { Award, Camera, Check, Medal, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import { ASSET_IMAGES } from '../data/ecoData';
import { SafeImage } from './SafeImage';
import type { NavSection } from '../types';

function cropAndCompressAvatar(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image format.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not prepare image canvas.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface ProfileProps {
  onNavigate: (section: NavSection) => void;
}

type ProfileTab = 'badges' | 'quizzes' | 'certificates' | 'coupons' | 'activities';

export const UserProfileView: React.FC<ProfileProps> = ({ onNavigate }) => {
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
    updateProfile,
    resetDemoData,
  } = useEcoRewards();

  const [tab, setTab] = useState<ProfileTab>('badges');
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(state.profile.name);
  const [college, setCollege] = useState(state.profile.college);
  const [city, setCity] = useState(state.profile.city);
  const [stateName, setStateName] = useState(state.profile.state);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isCustomAvatar = state.profile.avatarUrl !== ASSET_IMAGES.avatar;

  const flashSaved = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2400);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError(null);

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('Image must be smaller than 10 MB.');
      return;
    }

    setUploadingPhoto(true);
    try {
      const dataUrl = await cropAndCompressAvatar(file, 256);
      updateProfile({ avatarUrl: dataUrl });
      flashSaved('Photo updated');
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Failed to update profile image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleResetAvatar = () => {
    setPhotoError(null);
    updateProfile({ avatarUrl: ASSET_IMAGES.avatar });
    flashSaved('Default photo restored');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || state.profile.name,
      college: college.trim() || state.profile.college,
      city: city.trim() || state.profile.city,
      state: stateName.trim() || state.profile.state,
    });
    setEditing(false);
    flashSaved('Profile saved');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#465e51]">
            EcoRewards · Participant Account &amp; Local Demo History
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            User Profile
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="px-3 py-1.5 text-xs font-medium text-[#465e51] hover:text-red-700 bg-white border border-[#dbe6de] rounded-lg flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg text-xs">
              <span className="text-red-800">Reset all local progress?</span>
              <button
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="font-semibold text-red-700 hover:underline"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="text-[#465e51] hover:underline"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white border border-[#dbe6de] rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative group shrink-0">
              <SafeImage
                src={state.profile.avatarUrl}
                alt={state.profile.name}
                fallbackLabel={state.profile.name.slice(0, 2)}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[#dbe6de]"
              />
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Update profile photo"
                title="Change profile photo"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-[#15803d] hover:bg-[#166534] text-white border-2 border-white shadow-xs flex items-center justify-center transition-colors disabled:opacity-60"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#0f2419]">{state.profile.name}</h2>
              <p className="text-xs text-[#465e51] mt-0.5">
                {state.profile.college} · {state.profile.city}, {state.profile.state}
              </p>
              <p className="text-xs text-[#15803d] font-medium mt-1">
                Level {userLevel} · {levelTitle} · {state.profile.streakDays}-day streak
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] font-medium text-[#0369a1] hover:underline inline-flex items-center gap-1"
                >
                  <Upload className="w-3 h-3" />
                  <span>{uploadingPhoto ? 'Updating...' : 'Change photo'}</span>
                </button>
                {isCustomAvatar && (
                  <button
                    type="button"
                    onClick={handleResetAvatar}
                    className="text-[11px] font-medium text-[#465e51] hover:text-red-700 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="text-xs text-[#15803d] flex items-center gap-1 font-medium">
                <Check className="w-3.5 h-3.5" /> {savedNotice}
              </span>
            )}
            <button
              onClick={() => {
                setName(state.profile.name);
                setCollege(state.profile.college);
                setCity(state.profile.city);
                setStateName(state.profile.state);
                setEditing((v) => !v);
              }}
              className="px-4 py-2 text-xs font-medium text-[#0f2419] bg-[#edf4ef] hover:bg-[#dcebe1] rounded-lg transition-colors"
            >
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>
        </div>

        {photoError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {photoError}
          </div>
        )}

        {editing && (
          <form onSubmit={handleSaveProfile} className="pt-4 border-t border-[#edf4ef] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <input
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="College / Organization"
              className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
            />
            <div className="flex gap-2">
              <input
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State"
                className="flex-1 px-3 py-2 text-xs bg-[#f6faf7] border border-[#dbe6de] rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[#465e51]">Progress toward Level {userLevel + 1}</span>
            <span className="font-mono tabular-nums text-[#0f2419]">
              {lifetimeEarned} / {nextLevelCoins} coins ({levelProgressPct}%)
            </span>
          </div>
          <div className="h-2.5 bg-[#edf4ef] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#15803d] rounded-full transition-all duration-300"
              style={{ width: `${levelProgressPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#edf4ef] text-xs">
          <div>
            <p className="text-[#465e51]">Demo Coin Balance</p>
            <p className="text-2xl font-mono font-semibold tabular-nums text-[#15803d] mt-1">
              {coinBalance}
            </p>
          </div>
          <div>
            <p className="text-[#465e51]">Quizzes Passed</p>
            <p className="text-2xl font-mono font-semibold tabular-nums text-[#0f2419] mt-1">
              {passedQuizCount} <span className="text-xs font-normal text-[#465e51]">({avgQuizScorePct}% avg)</span>
            </p>
          </div>
          <div>
            <p className="text-[#465e51]">Badges Earned</p>
            <p className="text-2xl font-mono font-semibold tabular-nums text-[#0f2419] mt-1">
              {badges.filter((b) => b.unlocked).length}/{badges.length}
            </p>
          </div>
          <div>
            <p className="text-[#465e51]">Certificates</p>
            <p className="text-2xl font-mono font-semibold tabular-nums text-[#0f2419] mt-1">
              {state.certificates.length}
            </p>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-lg border border-[#dbe6de] overflow-x-auto w-fit max-w-full">
        {(
          [
            { id: 'badges', label: `Badges (${badges.filter((b) => b.unlocked).length})` },
            { id: 'quizzes', label: `Quiz Scores (${state.quizAttempts.length})` },
            { id: 'certificates', label: `Certificates (${state.certificates.length})` },
            { id: 'coupons', label: `Redeemed Coupons (${state.redeemedCoupons.length})` },
            { id: 'activities', label: `Participation (${state.activitySubmissions.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === t.id ? 'bg-white text-[#0f2419] shadow-sm' : 'text-[#465e51]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'badges' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((b) => {
            const pct = Math.min(100, Math.round((b.progressCurrent / b.progressTarget) * 100));
            return (
              <div
                key={b.id}
                className={`rounded-xl p-5 border flex flex-col justify-between space-y-4 ${
                  b.unlocked
                    ? 'bg-white border-[#15803d]/40'
                    : 'bg-[#f6faf7] border-[#dbe6de] opacity-80'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Medal
                      className={`w-5 h-5 ${
                        b.unlocked
                          ? b.tier === 'Gold'
                            ? 'text-amber-600'
                            : 'text-[#15803d]'
                          : 'text-[#94a3b8]'
                      }`}
                    />
                    <span className="text-[11px] font-medium text-[#465e51]">
                      {b.tier} · {b.unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0f2419]">{b.title}</h3>
                  <p className="text-xs text-[#465e51] leading-relaxed">{b.description}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#465e51]">
                    <span>{b.requirementText}</span>
                    <span>
                      {b.progressCurrent}/{b.progressTarget}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#dbe6de] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${b.unlocked ? 'bg-[#15803d]' : 'bg-[#94a3b8]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'quizzes' && (
        <div className="bg-white border border-[#dbe6de] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f6faf7] border-b border-[#dbe6de] text-[#465e51]">
                <tr>
                  <th className="py-3 px-4 font-medium">Quiz Title</th>
                  <th className="py-3 px-4 font-medium">Topic</th>
                  <th className="py-3 px-4 font-medium text-right">Score</th>
                  <th className="py-3 px-4 font-medium text-right">Coins</th>
                  <th className="py-3 px-4 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf4ef]">
                {state.quizAttempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 px-4 font-medium text-[#0f2419]">{a.quizTitle}</td>
                    <td className="py-3 px-4 text-[#465e51]">{a.topic} · {a.difficulty}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {a.scorePct}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#15803d]">
                      +{a.coinsAwarded}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#465e51]">
                      {new Date(a.completedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'certificates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.certificates.map((cert) => (
            <div key={cert.id} className="bg-white border border-[#dbe6de] rounded-xl p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#465e51]">{cert.id}</p>
                <h3 className="text-sm font-semibold text-[#0f2419]">{cert.activityTitle}</h3>
                <p className="text-xs text-[#465e51]">{cert.issuingOrganization}</p>
                <p className="text-[11px] text-[#15803d]">{cert.issuedDate} · {cert.scoreOrHours}</p>
              </div>
              <button
                onClick={() => onNavigate('eco-certificates')}
                className="px-3 py-1.5 text-xs font-medium text-[#0f2419] bg-[#edf4ef] hover:bg-[#dcebe1] rounded-lg flex items-center gap-1 shrink-0"
              >
                <Award className="w-3.5 h-3.5" />
                <span>View / QR</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'coupons' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.redeemedCoupons.map((rc) => (
            <div key={rc.id} className="bg-white border border-[#dbe6de] rounded-xl p-5 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#465e51]">{rc.partnerName}</span>
                <span className="font-mono font-semibold text-[#15803d]">{rc.discountLabel}</span>
              </div>
              <h3 className="text-sm font-semibold text-[#0f2419]">{rc.title}</h3>
              <p className="font-mono text-xs text-[#0f2419]">Code: {rc.voucherCode}</p>
              <p className="text-[11px] text-[#465e51] font-mono tabular-nums">
                {rc.coinCost} coins · Expires {rc.expiryDate}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'activities' && (
        <div className="bg-white border border-[#dbe6de] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f6faf7] border-b border-[#dbe6de] text-[#465e51]">
                <tr>
                  <th className="py-3 px-4 font-medium">Activity</th>
                  <th className="py-3 px-4 font-medium">Proof Ref</th>
                  <th className="py-3 px-4 font-medium">Location</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Coins</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf4ef]">
                {state.activitySubmissions.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-medium text-[#0f2419]">{s.activityTitle}</td>
                    <td className="py-3 px-4 font-mono text-[#465e51]">{s.proofCode}</td>
                    <td className="py-3 px-4 text-[#465e51]">{s.location}</td>
                    <td className="py-3 px-4">
                      <span
                        className={
                          s.status === 'Verified (Demo)'
                            ? 'text-[#15803d] font-medium'
                            : 'text-amber-700 font-medium'
                        }
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#15803d]">
                      +{s.coinsAwarded}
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
