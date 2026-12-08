import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AccountRole,
  ActivitySubmission,
  BadgeDefinition,
  CoinTransaction,
  CommunityEvent,
  CommunityPost,
  EcoCertificate,
  EcoCoupon,
  EcoTopic,
  GarbageScanRecord,
  LocalAuthAccount,
  PartnerCampaign,
  PartnerOrganization,
  QuizAttempt,
  QuizItem,
  RedeemedCoupon,
  UserProfileData,
} from '../types';
import { INITIAL_QUIZZES } from '../data/quizBank';
import {
  ECOVISION_DEMO_CERTIFICATE,
  ELIGIBLE_ACTIVITIES,
  INITIAL_ACTIVITY_SUBMISSIONS,
  INITIAL_CAMPAIGNS,
  INITIAL_CERTIFICATES,
  INITIAL_COMMUNITY_EVENTS,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_COUPONS,
  INITIAL_PARTNERS,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_REDEEMED_COUPONS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE,
} from '../data/ecoData';

const STORAGE_KEY = 'ecovision_ecorewards_state_v1';

interface PersistedState {
  profile: UserProfileData;
  quizzes: QuizItem[];
  quizAttempts: QuizAttempt[];
  transactions: CoinTransaction[];
  claimedRewardKeys: string[];
  usedProofCodes: string[];
  activitySubmissions: ActivitySubmission[];
  coupons: EcoCoupon[];
  redeemedCoupons: RedeemedCoupon[];
  certificates: EcoCertificate[];
  partners: PartnerOrganization[];
  activePartnerId: string;
  campaigns: PartnerCampaign[];
  communityEvents: CommunityEvent[];
  communityPosts: CommunityPost[];
  garbageScans: GarbageScanRecord[];
  accounts: LocalAuthAccount[];
  isAuthenticated: boolean;
  currentUserRole: AccountRole;
}

const DEMO_PASS_SEED_HASH = 'demo:eco2026';

async function hashPassword(password: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(`ecovision_v1:${password}`);
      const buf = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below if subtle crypto is unavailable
  }
  return makeShortHash(`ecovision_v1:${password}`);
}

function getDefaultState(): PersistedState {
  return {
    profile: INITIAL_USER_PROFILE,
    quizzes: INITIAL_QUIZZES,
    quizAttempts: INITIAL_QUIZ_ATTEMPTS,
    transactions: INITIAL_TRANSACTIONS,
    claimedRewardKeys: [
      'quiz:quiz-seed-intro',
      'quiz:quiz-seed-waste',
      'activity:act-seed-audit',
      'activity:act-seed-canopy',
      'coupon:cpn-seed-bottle',
    ],
    usedProofCodes: ['AUD-2026-114', 'TREE-2026-089'],
    activitySubmissions: INITIAL_ACTIVITY_SUBMISSIONS,
    coupons: INITIAL_COUPONS,
    redeemedCoupons: INITIAL_REDEEMED_COUPONS,
    certificates: INITIAL_CERTIFICATES,
    partners: INITIAL_PARTNERS,
    activePartnerId: INITIAL_PARTNERS[0].id,
    campaigns: INITIAL_CAMPAIGNS,
    communityEvents: INITIAL_COMMUNITY_EVENTS,
    communityPosts: INITIAL_COMMUNITY_POSTS,
    garbageScans: [
      {
        id: 'scan-seed-1',
        fingerprint: 'scan-seed-pet-bottle',
        itemName: 'Clear PET Beverage Bottle (Sample)',
        category: 'Recycling',
        binColor: 'Blue Bin (Dry Recycling)',
        confidencePct: 95,
        recyclable: true,
        preparation: 'Empty liquid, quick rinse, flatten bottle, keep cap loosely attached.',
        estimatedCo2SavedKg: 0.14,
        environmentalTip: 'Recycling one PET bottle saves enough energy to power an LED bulb for 3 hours.',
        coinsAwarded: 15,
        duplicatePrevented: false,
        scannedAt: '2026-12-06T10:15:00.000Z',
      },
    ],
    accounts: [
      {
        id: 'acct-demo-ananya',
        name: INITIAL_USER_PROFILE.name,
        email: INITIAL_USER_PROFILE.email,
        passwordHash: DEMO_PASS_SEED_HASH,
        role: 'citizen',
        college: INITIAL_USER_PROFILE.college,
        city: INITIAL_USER_PROFILE.city,
        state: INITIAL_USER_PROFILE.state,
        createdAt: '2026-08-14T08:00:00.000Z',
      },
    ],
    isAuthenticated: true,
    currentUserRole: 'citizen',
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    const existingCerts = Array.isArray(parsed.certificates)
      ? parsed.certificates
      : defaults.certificates;
    const hasDemoCert = existingCerts.some((c) => c.id === ECOVISION_DEMO_CERTIFICATE.id);
    return {
      ...defaults,
      ...parsed,
      certificates: hasDemoCert ? existingCerts : [ECOVISION_DEMO_CERTIFICATE, ...existingCerts],
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
    };
  } catch {
    return getDefaultState();
  }
}

function makeShortHash(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const part1 = (h >>> 0).toString(16).padStart(8, '0');
  const part2 = ((h * 2654435761) >>> 0).toString(16).padStart(8, '0');
  return `sha256:${part1}${part2}`;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

interface EcoRewardsContextValue {
  state: PersistedState;
  coinBalance: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  blockedAttemptsCount: number;
  userLevel: number;
  levelTitle: string;
  nextLevelCoins: number;
  levelProgressPct: number;
  passedQuizCount: number;
  avgQuizScorePct: number;
  badges: BadgeDefinition[];
  activePartner: PartnerOrganization;
  updateProfile: (patch: Partial<UserProfileData>) => void;
  recordQuizCompletion: (quiz: QuizItem, correctCount: number) => QuizAttempt;
  addCustomQuiz: (quiz: QuizItem) => void;
  submitActivityClaim: (params: {
    activityId: string;
    proofCode: string;
    location: string;
    notes: string;
  }) => ActionResult<ActivitySubmission>;
  redeemCoupon: (couponId: string) => ActionResult<RedeemedCoupon>;
  generatePlatformCertificate: (params: {
    activityTitle: string;
    topic: EcoTopic;
    scoreOrHours: string;
  }) => ActionResult<EcoCertificate>;
  issuePartnerCertificate: (params: {
    partnerId: string;
    participantName: string;
    activityTitle: string;
    topic: EcoTopic;
    scoreOrHours: string;
  }) => ActionResult<EcoCertificate>;
  updateCertificateParticipantName: (certId: string, participantName: string) => void;
  verifyCertificate: (query: string) => EcoCertificate | null;
  setActivePartnerId: (partnerId: string) => void;
  createPartnerCampaign: (params: {
    title: string;
    topic: EcoTopic;
    description: string;
    coinReward: number;
    targetParticipants: number;
    startDate: string;
    endDate: string;
  }) => ActionResult<PartnerCampaign>;
  createPartnerCoupon: (params: {
    title: string;
    discountLabel: string;
    category: EcoCoupon['category'];
    description: string;
    coinCost: number;
    expiryDate: string;
    stockRemaining: number;
    minLevel: number;
  }) => ActionResult<EcoCoupon>;
  joinPartnerCampaign: (campaignId: string) => ActionResult;
  toggleEventRsvp: (eventId: string) => ActionResult;
  addCommunityPost: (params: { title: string; topic: EcoTopic; body: string }) => ActionResult;
  toggleLikePost: (postId: string) => void;
  recordGarbageScan: (params: {
    fingerprint: string;
    itemName: string;
    category: string;
    binColor: string;
    confidencePct: number;
    recyclable: boolean;
    preparation: string;
    estimatedCo2SavedKg: number;
    environmentalTip: string;
    suggestedCoins: number;
    thumbnailDataUrl?: string;
  }) => ActionResult<GarbageScanRecord>;
  registerAccount: (params: {
    name: string;
    email: string;
    password: string;
    role: AccountRole;
    college: string;
    city: string;
    state: string;
  }) => Promise<ActionResult>;
  loginAccount: (email: string, password: string) => Promise<ActionResult>;
  loginDemoGuest: () => void;
  logoutAccount: () => void;
  resetDemoData: () => void;
}

const EcoRewardsContext = createContext<EcoRewardsContextValue | null>(null);

export const EcoRewardsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [state]);

  const { coinBalance, lifetimeEarned, lifetimeRedeemed, blockedAttemptsCount } = useMemo(() => {
    let earned = 0;
    let redeemed = 0;
    let blocked = 0;
    for (const tx of state.transactions) {
      if (tx.type === 'earned') earned += tx.amount;
      else if (tx.type === 'redeemed') redeemed += Math.abs(tx.amount);
      else if (tx.type === 'blocked') blocked += 1;
    }
    return {
      coinBalance: Math.max(0, earned - redeemed),
      lifetimeEarned: earned,
      lifetimeRedeemed: redeemed,
      blockedAttemptsCount: blocked,
    };
  }, [state.transactions]);

  const { userLevel, levelTitle, nextLevelCoins, levelProgressPct } = useMemo(() => {
    const tiers = [
      { level: 1, min: 0, max: 400, title: 'Seedling Explorer' },
      { level: 2, min: 400, max: 800, title: 'Canopy Steward' },
      { level: 3, min: 800, max: 1300, title: 'Watershed Guardian' },
      { level: 4, min: 1300, max: 2000, title: 'Climate Advocate' },
      { level: 5, min: 2000, max: 3000, title: 'Earth Champion' },
    ];
    const current = tiers.find((t) => lifetimeEarned < t.max) ?? tiers[tiers.length - 1];
    const span = current.max - current.min;
    const pct = Math.min(100, Math.round(((lifetimeEarned - current.min) / span) * 100));
    return {
      userLevel: current.level,
      levelTitle: current.title,
      nextLevelCoins: current.max,
      levelProgressPct: pct,
    };
  }, [lifetimeEarned]);

  const passedQuizCount = useMemo(() => {
    const uniquePassed = new Set(state.quizAttempts.filter((a) => a.passed).map((a) => a.quizId));
    return uniquePassed.size;
  }, [state.quizAttempts]);

  const avgQuizScorePct = useMemo(() => {
    if (state.quizAttempts.length === 0) return 0;
    const sum = state.quizAttempts.reduce((acc, a) => acc + a.scorePct, 0);
    return Math.round(sum / state.quizAttempts.length);
  }, [state.quizAttempts]);

  const badges = useMemo<BadgeDefinition[]>(() => {
    const perfectCount = state.quizAttempts.filter((a) => a.scorePct === 100).length;
    const airWaterCount = state.quizAttempts.filter(
      (a) => a.passed && (a.topic === 'Air Pollution' || a.topic === 'Water Conservation')
    ).length;
    const verifiedActivities = state.activitySubmissions.filter(
      (s) => s.status === 'Verified (Demo)'
    ).length;

    return [
      {
        id: 'badge-first-quiz',
        title: 'Eco Learner',
        description: 'Pass your first environmental awareness quiz.',
        tier: 'Bronze',
        requirementText: 'Pass 1 quiz',
        unlocked: passedQuizCount >= 1,
        progressCurrent: Math.min(passedQuizCount, 1),
        progressTarget: 1,
      },
      {
        id: 'badge-perfect-score',
        title: 'Precision Scholar',
        description: 'Achieve a 100% score on any Eco Quiz.',
        tier: 'Silver',
        requirementText: 'Score 100% once',
        unlocked: perfectCount >= 1,
        progressCurrent: Math.min(perfectCount, 1),
        progressTarget: 1,
      },
      {
        id: 'badge-quiz-master',
        title: 'Sustainability Sage',
        description: 'Pass 5 distinct environmental quizzes across topics.',
        tier: 'Gold',
        requirementText: 'Pass 5 unique quizzes',
        unlocked: passedQuizCount >= 5,
        progressCurrent: Math.min(passedQuizCount, 5),
        progressTarget: 5,
      },
      {
        id: 'badge-field-steward',
        title: 'Field Steward',
        description: 'Complete 3 verified environmental participation entries.',
        tier: 'Silver',
        requirementText: '3 verified activities',
        unlocked: verifiedActivities >= 3,
        progressCurrent: Math.min(verifiedActivities, 3),
        progressTarget: 3,
      },
      {
        id: 'badge-air-water',
        title: 'Air & Water Defender',
        description: 'Pass quizzes on Air Pollution or Water Conservation.',
        tier: 'Bronze',
        requirementText: 'Pass 2 Air/Water quizzes',
        unlocked: airWaterCount >= 2,
        progressCurrent: Math.min(airWaterCount, 2),
        progressTarget: 2,
      },
      {
        id: 'badge-coin-saver',
        title: 'Eco Coin Collector',
        description: 'Earn 500 lifetime Demo Eco Coins from eligible actions.',
        tier: 'Gold',
        requirementText: '500 lifetime coins',
        unlocked: lifetimeEarned >= 500,
        progressCurrent: Math.min(lifetimeEarned, 500),
        progressTarget: 500,
      },
      {
        id: 'badge-reward-redeemer',
        title: 'Circular Shopper',
        description: 'Redeem an eco-friendly reward in the Demo Coupons store.',
        tier: 'Bronze',
        requirementText: 'Redeem 1 demo coupon',
        unlocked: state.redeemedCoupons.length >= 1,
        progressCurrent: Math.min(state.redeemedCoupons.length, 1),
        progressTarget: 1,
      },
      {
        id: 'badge-certified',
        title: 'Certified Contributor',
        description: 'Earn 3 verifiable QR digital certificates.',
        tier: 'Silver',
        requirementText: 'Hold 3 certificates',
        unlocked: state.certificates.length >= 3,
        progressCurrent: Math.min(state.certificates.length, 3),
        progressTarget: 3,
      },
    ];
  }, [
    state.quizAttempts,
    state.activitySubmissions,
    state.redeemedCoupons.length,
    state.certificates.length,
    passedQuizCount,
    lifetimeEarned,
  ]);

  const activePartner = useMemo(
    () => state.partners.find((p) => p.id === state.activePartnerId) ?? state.partners[0],
    [state.partners, state.activePartnerId]
  );

  const updateProfile = (patch: Partial<UserProfileData>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const recordQuizCompletion = (quiz: QuizItem, correctCount: number): QuizAttempt => {
    const totalQuestions = quiz.questions.length;
    const scorePct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const passed = scorePct >= quiz.passThresholdPct;
    const rewardKey = `quiz:${quiz.id}`;
    const alreadyClaimed = state.claimedRewardKeys.includes(rewardKey);
    const coinsAwarded = passed && !alreadyClaimed ? quiz.coinReward : 0;
    const nowIso = new Date().toISOString();

    const attempt: QuizAttempt = {
      id: `att-${Date.now()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      topic: quiz.topic,
      cadence: quiz.cadence,
      difficulty: quiz.difficulty,
      correctCount,
      totalQuestions,
      scorePct,
      passed,
      coinsAwarded,
      duplicatePrevented: passed && alreadyClaimed,
      completedAt: nowIso,
    };

    setState((prev) => {
      const nextTransactions = [...prev.transactions];
      const nextClaimed = [...prev.claimedRewardKeys];
      const nextCerts = [...prev.certificates];

      if (coinsAwarded > 0) {
        nextClaimed.push(rewardKey);
        nextTransactions.unshift({
          id: `tx-${Date.now()}`,
          referenceKey: rewardKey,
          type: 'earned',
          source: 'quiz',
          title: `Quiz Completed: ${quiz.title}`,
          note: `Score ${scorePct}% (${correctCount}/${totalQuestions}) · ${quiz.difficulty} ${quiz.cadence}`,
          amount: coinsAwarded,
          timestamp: nowIso,
          isDemo: true,
        });

        // Auto-issue a platform certificate for Monthly quizzes passed
        if (quiz.cadence === 'Monthly' && !prev.certificates.some((c) => c.activityTitle === quiz.title)) {
          const certId = `ECO-CERT-2026-${Math.floor(2000 + Math.random() * 7999)}`;
          nextCerts.unshift({
            id: certId,
            participantName: prev.profile.name,
            activityTitle: quiz.title,
            topic: quiz.topic,
            issuedDate: nowIso.slice(0, 10),
            issuingOrganization: 'EcoVision AI Platform',
            issuerType: 'platform',
            authorizationLabel: 'Platform-Issued Learning Certificate (Demo)',
            scoreOrHours: `Quiz Score: ${scorePct}% (${correctCount}/${totalQuestions})`,
            verificationHash: makeShortHash(`${certId}:${prev.profile.name}:${quiz.title}`),
            isDemo: true,
          });
        }
      } else if (passed && alreadyClaimed) {
        nextTransactions.unshift({
          id: `tx-blk-${Date.now()}`,
          referenceKey: rewardKey,
          type: 'blocked',
          source: 'security',
          title: `Duplicate Reward Blocked: ${quiz.title}`,
          note: `Practice retake (${scorePct}%) — coins already awarded previously`,
          amount: 0,
          timestamp: nowIso,
          isDemo: true,
        });
      }

      return {
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts],
        transactions: nextTransactions,
        claimedRewardKeys: nextClaimed,
        certificates: nextCerts,
      };
    });

    return attempt;
  };

  const addCustomQuiz = (quiz: QuizItem) => {
    setState((prev) => ({
      ...prev,
      quizzes: [quiz, ...prev.quizzes],
    }));
  };

  const submitActivityClaim: EcoRewardsContextValue['submitActivityClaim'] = ({
    activityId,
    proofCode,
    location,
    notes,
  }) => {
    const activity = ELIGIBLE_ACTIVITIES.find((a) => a.id === activityId);
    if (!activity) {
      return { ok: false, message: 'Selected activity was not found.' };
    }

    const cleanProof = proofCode.trim().toUpperCase();
    const cleanLocation = location.trim();
    const cleanNotes = notes.trim();

    if (cleanProof.length < 5 || !/^[A-Z0-9-]+$/.test(cleanProof)) {
      return {
        ok: false,
        message: 'Enter a valid alphanumeric proof code (at least 5 characters, e.g. RIV-2026-402).',
      };
    }
    if (cleanLocation.length < 3) {
      return { ok: false, message: 'Please specify the activity location.' };
    }
    if (cleanNotes.length < 12) {
      return {
        ok: false,
        message: 'Please include a short verification note (at least 12 characters).',
      };
    }

    const rewardKey = `activity:${activity.id}`;
    const nowIso = new Date().toISOString();
    const isDuplicateActivity = state.claimedRewardKeys.includes(rewardKey);
    const isDuplicateProof = state.usedProofCodes.includes(cleanProof);

    if (isDuplicateActivity || isDuplicateProof) {
      const reason = isDuplicateProof
        ? `Proof code ${cleanProof} was already submitted. Duplicate claims are blocked.`
        : `You have already claimed Eco Coins for "${activity.title}". Duplicate rewards are prevented.`;

      const blockedSub: ActivitySubmission = {
        id: `sub-blk-${Date.now()}`,
        activityId: activity.id,
        activityTitle: activity.title,
        category: activity.category,
        proofCode: cleanProof,
        location: cleanLocation,
        notes: cleanNotes,
        coinsAwarded: 0,
        status: 'Duplicate Blocked',
        submittedAt: nowIso,
      };

      setState((prev) => ({
        ...prev,
        activitySubmissions: [blockedSub, ...prev.activitySubmissions],
        transactions: [
          {
            id: `tx-blk-${Date.now()}`,
            referenceKey: rewardKey,
            type: 'blocked',
            source: 'security',
            title: `Duplicate Claim Blocked: ${activity.title}`,
            note: reason,
            amount: 0,
            timestamp: nowIso,
            isDemo: true,
          },
          ...prev.transactions,
        ],
      }));

      return { ok: false, message: reason, data: blockedSub };
    }

    const submission: ActivitySubmission = {
      id: `sub-${Date.now()}`,
      activityId: activity.id,
      activityTitle: activity.title,
      category: activity.category,
      proofCode: cleanProof,
      location: cleanLocation,
      notes: cleanNotes,
      coinsAwarded: activity.coinReward,
      status: 'Verified (Demo)',
      submittedAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      claimedRewardKeys: [...prev.claimedRewardKeys, rewardKey],
      usedProofCodes: [...prev.usedProofCodes, cleanProof],
      activitySubmissions: [submission, ...prev.activitySubmissions],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          referenceKey: rewardKey,
          type: 'earned',
          source: 'activity',
          title: `Verified Participation: ${activity.title}`,
          note: `Proof ref ${cleanProof} · ${cleanLocation}`,
          amount: activity.coinReward,
          timestamp: nowIso,
          isDemo: true,
        },
        ...prev.transactions,
      ],
    }));

    return {
      ok: true,
      message: `Verified! +${activity.coinReward} Demo Eco Coins added to your wallet.`,
      data: submission,
    };
  };

  const redeemCoupon: EcoRewardsContextValue['redeemCoupon'] = (couponId) => {
    const coupon = state.coupons.find((c) => c.id === couponId);
    if (!coupon) return { ok: false, message: 'Coupon not found.' };

    const todayStr = new Date().toISOString().slice(0, 10);
    if (coupon.expiryDate < todayStr) {
      return { ok: false, message: 'This demo coupon has expired and can no longer be redeemed.' };
    }
    if (coupon.stockRemaining <= 0) {
      return { ok: false, message: 'No sample vouchers remain for this offer.' };
    }
    if (state.redeemedCoupons.some((r) => r.couponId === coupon.id)) {
      return { ok: false, message: 'You have already redeemed this demo coupon.' };
    }
    if (userLevel < coupon.minLevel) {
      return { ok: false, message: `Requires Level ${coupon.minLevel} to redeem.` };
    }
    if (passedQuizCount < coupon.minQuizzesPassed) {
      return {
        ok: false,
        message: `Pass at least ${coupon.minQuizzesPassed} unique quiz${coupon.minQuizzesPassed > 1 ? 'zes' : ''} to unlock this reward.`,
      };
    }
    if (coinBalance < coupon.coinCost) {
      return {
        ok: false,
        message: `Insufficient Demo Eco Coins. You need ${coupon.coinCost - coinBalance} more coins.`,
      };
    }

    const nowIso = new Date().toISOString();
    const codeDigits = Math.floor(1000 + Math.random() * 8999);
    const redeemed: RedeemedCoupon = {
      id: `rc-${Date.now()}`,
      couponId: coupon.id,
      title: coupon.title,
      partnerName: coupon.partnerName,
      discountLabel: coupon.discountLabel,
      coinCost: coupon.coinCost,
      voucherCode: `DEMO-ECO-${codeDigits}`,
      expiryDate: coupon.expiryDate,
      redeemedAt: nowIso,
      offerType: coupon.offerType,
      status: 'Active Demo Voucher',
    };

    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) =>
        c.id === coupon.id ? { ...c, stockRemaining: Math.max(0, c.stockRemaining - 1) } : c
      ),
      redeemedCoupons: [redeemed, ...prev.redeemedCoupons],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          referenceKey: `coupon:${coupon.id}`,
          type: 'redeemed',
          source: 'coupon',
          title: `Redeemed Demo Coupon: ${coupon.title}`,
          note: `Voucher ${redeemed.voucherCode} · Demo reward only`,
          amount: -coupon.coinCost,
          timestamp: nowIso,
          isDemo: true,
        },
        ...prev.transactions,
      ],
    }));

    return {
      ok: true,
      message: `Redeemed! Your sample voucher code is ${redeemed.voucherCode}.`,
      data: redeemed,
    };
  };

  const generatePlatformCertificate: EcoRewardsContextValue['generatePlatformCertificate'] = ({
    activityTitle,
    topic,
    scoreOrHours,
  }) => {
    const cleanTitle = activityTitle.trim();
    if (!cleanTitle) return { ok: false, message: 'Activity title is required.' };
    if (
      state.certificates.some(
        (c) =>
          c.activityTitle.toLowerCase() === cleanTitle.toLowerCase() &&
          c.participantName.toLowerCase() === state.profile.name.toLowerCase()
      )
    ) {
      return { ok: false, message: 'A certificate for this activity has already been issued.' };
    }

    const certId = `ECO-CERT-2026-${Math.floor(2000 + Math.random() * 7999)}`;
    const issuedDate = new Date().toISOString().slice(0, 10);
    const cert: EcoCertificate = {
      id: certId,
      participantName: state.profile.name,
      activityTitle: cleanTitle,
      topic,
      issuedDate,
      issuingOrganization: 'EcoVision AI Platform',
      issuerType: 'platform',
      authorizationLabel: 'Platform-Issued Certificate (Demo)',
      scoreOrHours,
      verificationHash: makeShortHash(`${certId}:${state.profile.name}:${cleanTitle}:${issuedDate}`),
      isDemo: true,
    };

    setState((prev) => ({
      ...prev,
      certificates: [cert, ...prev.certificates],
    }));

    return { ok: true, message: `Platform certificate ${certId} issued.`, data: cert };
  };

  const issuePartnerCertificate: EcoRewardsContextValue['issuePartnerCertificate'] = ({
    partnerId,
    participantName,
    activityTitle,
    topic,
    scoreOrHours,
  }) => {
    const partner = state.partners.find((p) => p.id === partnerId);
    if (!partner) return { ok: false, message: 'Partner organization not found.' };
    if (partner.verificationStatus !== 'approved') {
      return {
        ok: false,
        message: `Authorization blocked: "${partner.name}" has status "${partner.verificationStatus}". Official partner certificates cannot be issued without verification approval.`,
      };
    }

    const cleanName = participantName.trim();
    const cleanActivity = activityTitle.trim();
    if (cleanName.length < 2 || cleanActivity.length < 4) {
      return { ok: false, message: 'Please provide both participant name and activity title.' };
    }

    const certId = `ECO-PRT-2026-${Math.floor(3000 + Math.random() * 6999)}`;
    const issuedDate = new Date().toISOString().slice(0, 10);
    const cert: EcoCertificate = {
      id: certId,
      participantName: cleanName,
      activityTitle: cleanActivity,
      topic,
      issuedDate,
      issuingOrganization: `${partner.name} (Approved Demo Partner)`,
      issuerType: 'authorized-partner',
      authorizationLabel: 'Authorized Partner Certificate (Demo Sample)',
      scoreOrHours: scoreOrHours.trim() || 'Verified Campaign Participation',
      verificationHash: makeShortHash(`${certId}:${cleanName}:${partner.id}:${cleanActivity}`),
      isDemo: true,
    };

    setState((prev) => ({
      ...prev,
      certificates: [cert, ...prev.certificates],
    }));

    return { ok: true, message: `Partner demo certificate ${certId} issued.`, data: cert };
  };

  const updateCertificateParticipantName = (certId: string, participantName: string) => {
    const cleaned = participantName.trim();
    if (!cleaned) return;
    setState((prev) => ({
      ...prev,
      certificates: prev.certificates.map((c) =>
        c.id === certId ? { ...c, participantName: cleaned } : c
      ),
    }));
  };

  const verifyCertificate = (query: string): EcoCertificate | null => {
    const trimmed = query.trim();
    if (!trimmed) return null;
    // Support raw cert ID or QR verification string containing id=...
    let targetId = trimmed.toUpperCase();
    const match = trimmed.match(/ECO-(?:CERT|PRT)-\d{4}-[A-Z0-9]+/i);
    if (match) targetId = match[0].toUpperCase();

    return (
      state.certificates.find(
        (c) => c.id.toUpperCase() === targetId || c.verificationHash.toLowerCase() === trimmed.toLowerCase()
      ) ?? null
    );
  };

  const setActivePartnerId = (partnerId: string) => {
    setState((prev) => ({ ...prev, activePartnerId: partnerId }));
  };

  const createPartnerCampaign: EcoRewardsContextValue['createPartnerCampaign'] = (params) => {
    if (params.title.trim().length < 4) {
      return { ok: false, message: 'Campaign title must be at least 4 characters.' };
    }
    const partner = activePartner;
    const campaign: PartnerCampaign = {
      id: `camp-${Date.now()}`,
      partnerId: partner.id,
      partnerName: partner.name,
      title: params.title.trim(),
      topic: params.topic,
      description: params.description.trim() || 'Community sustainability campaign.',
      coinReward: Math.min(Math.max(Number(params.coinReward) || 50, 20), 250),
      targetParticipants: Math.max(Number(params.targetParticipants) || 100, 10),
      currentParticipants: 1,
      startDate: params.startDate,
      endDate: params.endDate,
      status: partner.verificationStatus === 'approved' ? 'Active' : 'Draft',
      joinedByUser: false,
    };

    setState((prev) => ({
      ...prev,
      campaigns: [campaign, ...prev.campaigns],
    }));

    return {
      ok: true,
      message:
        partner.verificationStatus === 'approved'
          ? `Campaign "${campaign.title}" published.`
          : `Saved as Draft — partner verification is required before live publication.`,
      data: campaign,
    };
  };

  const createPartnerCoupon: EcoRewardsContextValue['createPartnerCoupon'] = (params) => {
    const partner = activePartner;
    if (partner.verificationStatus !== 'approved') {
      return {
        ok: false,
        message: 'Only verified partners can publish reward offers to the Eco Coupons marketplace.',
      };
    }
    if (params.title.trim().length < 4) {
      return { ok: false, message: 'Offer title must be at least 4 characters.' };
    }

    const coupon: EcoCoupon = {
      id: `cpn-prt-${Date.now()}`,
      title: params.title.trim(),
      partnerName: `${partner.name} (Demo Partner)`,
      discountLabel: params.discountLabel.trim() || '15% OFF',
      category: params.category,
      description: params.description.trim() || 'Partner-sponsored sample eco reward.',
      coinCost: Math.max(Number(params.coinCost) || 80, 20),
      expiryDate: params.expiryDate,
      minLevel: Math.max(Number(params.minLevel) || 1, 1),
      minQuizzesPassed: 1,
      stockRemaining: Math.max(Number(params.stockRemaining) || 25, 1),
      offerType: 'partner-demo',
      terms: 'DEMO PARTNER OFFER. Created in Partner Dashboard preview; not a live retail coupon.',
    };

    setState((prev) => ({
      ...prev,
      coupons: [coupon, ...prev.coupons],
    }));

    return {
      ok: true,
      message: `Demo reward "${coupon.title}" added to Eco Coupons marketplace.`,
      data: coupon,
    };
  };

  const joinPartnerCampaign = (campaignId: string): ActionResult => {
    const campaign = state.campaigns.find((c) => c.id === campaignId);
    if (!campaign) return { ok: false, message: 'Campaign not found.' };
    if (campaign.status !== 'Active') {
      return { ok: false, message: 'Only Active campaigns accept participant check-ins.' };
    }
    const rewardKey = `campaign:${campaign.id}`;
    if (campaign.joinedByUser || state.claimedRewardKeys.includes(rewardKey)) {
      return { ok: false, message: 'You have already joined and earned coins for this campaign.' };
    }

    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaign.id
          ? { ...c, currentParticipants: c.currentParticipants + 1, joinedByUser: true }
          : c
      ),
      claimedRewardKeys: [...prev.claimedRewardKeys, rewardKey],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          referenceKey: rewardKey,
          type: 'earned',
          source: 'campaign',
          title: `Joined Campaign: ${campaign.title}`,
          note: `Sponsored by ${campaign.partnerName} (Demo)`,
          amount: campaign.coinReward,
          timestamp: nowIso,
          isDemo: true,
        },
        ...prev.transactions,
      ],
    }));

    return {
      ok: true,
      message: `Enrolled in "${campaign.title}"! +${campaign.coinReward} Demo Eco Coins awarded.`,
    };
  };

  const toggleEventRsvp = (eventId: string): ActionResult => {
    const evt = state.communityEvents.find((e) => e.id === eventId);
    if (!evt) return { ok: false, message: 'Event not found.' };
    const nextRsvp = !evt.rsvped;

    setState((prev) => ({
      ...prev,
      communityEvents: prev.communityEvents.map((e) =>
        e.id === eventId
          ? { ...e, rsvped: nextRsvp, attendees: e.attendees + (nextRsvp ? 1 : -1) }
          : e
      ),
    }));

    return {
      ok: true,
      message: nextRsvp
        ? `RSVP confirmed for "${evt.title}". Log your check-in code in Eco Coins after attending.`
        : `RSVP canceled for "${evt.title}".`,
    };
  };

  const addCommunityPost: EcoRewardsContextValue['addCommunityPost'] = ({ title, topic, body }) => {
    if (title.trim().length < 4 || body.trim().length < 10) {
      return { ok: false, message: 'Please enter a title and at least a short update.' };
    }
    const post: CommunityPost = {
      id: `post-${Date.now()}`,
      author: state.profile.name,
      collegeOrCity: `${state.profile.city} · ${state.profile.college}`,
      topic,
      title: title.trim(),
      body: body.trim(),
      postedAt: 'Just now',
      likes: 1,
      likedByUser: true,
    };
    setState((prev) => ({
      ...prev,
      communityPosts: [post, ...prev.communityPosts],
    }));
    return { ok: true, message: 'Community update posted.' };
  };

  const toggleLikePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) => {
        if (p.id !== postId) return p;
        const liked = !p.likedByUser;
        return { ...p, likedByUser: liked, likes: p.likes + (liked ? 1 : -1) };
      }),
    }));
  };

  const recordGarbageScan: EcoRewardsContextValue['recordGarbageScan'] = (params) => {
    const rewardKey = `scan:${params.fingerprint}`;
    const alreadyClaimed = state.claimedRewardKeys.includes(rewardKey);
    const coinsToAward = alreadyClaimed
      ? 0
      : Math.min(Math.max(Math.round(params.suggestedCoins) || 10, 5), 30);
    const nowIso = new Date().toISOString();

    const record: GarbageScanRecord = {
      id: `scan-${Date.now()}`,
      fingerprint: params.fingerprint,
      itemName: params.itemName,
      category: params.category,
      binColor: params.binColor,
      confidencePct: params.confidencePct,
      recyclable: params.recyclable,
      preparation: params.preparation,
      estimatedCo2SavedKg: Number(params.estimatedCo2SavedKg) || 0.05,
      environmentalTip: params.environmentalTip,
      coinsAwarded: coinsToAward,
      duplicatePrevented: alreadyClaimed,
      scannedAt: nowIso,
      thumbnailDataUrl: params.thumbnailDataUrl,
    };

    setState((prev) => ({
      ...prev,
      garbageScans: [record, ...prev.garbageScans].slice(0, 25),
      claimedRewardKeys: alreadyClaimed
        ? prev.claimedRewardKeys
        : [...prev.claimedRewardKeys, rewardKey],
      transactions: [
        alreadyClaimed
          ? {
              id: `tx-blk-${Date.now()}`,
              referenceKey: rewardKey,
              type: 'blocked',
              source: 'security',
              title: `Duplicate Scan Blocked: ${params.itemName}`,
              note: 'Same photo/item already claimed — 0 duplicate coins awarded',
              amount: 0,
              timestamp: nowIso,
              isDemo: true,
            }
          : {
              id: `tx-${Date.now()}`,
              referenceKey: rewardKey,
              type: 'earned',
              source: 'scanner',
              title: `Garbage Scan Verified: ${params.itemName}`,
              note: `${params.binColor} · Est. ${record.estimatedCo2SavedKg.toFixed(2)} kg CO2e saved`,
              amount: coinsToAward,
              timestamp: nowIso,
              isDemo: true,
            },
        ...prev.transactions,
      ],
    }));

    if (alreadyClaimed) {
      return {
        ok: false,
        message: 'Duplicate scan prevented: This exact photo or item was already rewarded.',
        data: record,
      };
    }

    return {
      ok: true,
      message: `Scan logged! +${coinsToAward} Demo Eco Coins added to your wallet.`,
      data: record,
    };
  };

  const registerAccount: EcoRewardsContextValue['registerAccount'] = async (params) => {
    const cleanEmail = params.email.trim().toLowerCase();
    const cleanName = params.name.trim();
    if (cleanName.length < 2) {
      return { ok: false, message: 'Please enter your full name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (params.password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters.' };
    }
    if (state.accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return {
        ok: false,
        message: 'An account with this email already exists. Please sign in instead.',
      };
    }

    const passwordHash = await hashPassword(params.password);
    const nowIso = new Date().toISOString();
    const newAcct: LocalAuthAccount = {
      id: `acct-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      role: params.role,
      college: params.college.trim() || 'Independent Eco Learner',
      city: params.city.trim() || 'Pune',
      state: params.state.trim() || 'Maharashtra',
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      accounts: [newAcct, ...prev.accounts],
      isAuthenticated: true,
      currentUserRole: newAcct.role,
      profile: {
        ...prev.profile,
        name: newAcct.name,
        email: newAcct.email,
        college: newAcct.college,
        city: newAcct.city,
        state: newAcct.state,
        joinedDate: nowIso.slice(0, 10),
      },
    }));

    return { ok: true, message: `Welcome to EcoVision AI, ${newAcct.name}!` };
  };

  const loginAccount: EcoRewardsContextValue['loginAccount'] = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const acct = state.accounts.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!acct) {
      return { ok: false, message: 'No local account found for that email. Try Register or Quick Demo Login.' };
    }
    const isSeedDemoMatch = acct.passwordHash === DEMO_PASS_SEED_HASH && password === 'eco2026';
    const computedHash = await hashPassword(password);
    if (!isSeedDemoMatch && acct.passwordHash !== computedHash) {
      return { ok: false, message: 'Incorrect password. Please try again.' };
    }

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUserRole: acct.role,
      profile: {
        ...prev.profile,
        name: acct.name,
        email: acct.email,
        college: acct.college,
        city: acct.city,
        state: acct.state,
      },
    }));

    return { ok: true, message: `Signed in as ${acct.name}.` };
  };

  const loginDemoGuest = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUserRole: 'citizen',
      profile: {
        ...prev.profile,
        name: INITIAL_USER_PROFILE.name,
        email: INITIAL_USER_PROFILE.email,
        college: INITIAL_USER_PROFILE.college,
        city: INITIAL_USER_PROFILE.city,
        state: INITIAL_USER_PROFILE.state,
      },
    }));
  };

  const logoutAccount = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  };

  const resetDemoData = () => {
    const fresh = getDefaultState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  };

  return (
    <EcoRewardsContext.Provider
      value={{
        state,
        coinBalance,
        lifetimeEarned,
        lifetimeRedeemed,
        blockedAttemptsCount,
        userLevel,
        levelTitle,
        nextLevelCoins,
        levelProgressPct,
        passedQuizCount,
        avgQuizScorePct,
        badges,
        activePartner,
        updateProfile,
        recordQuizCompletion,
        addCustomQuiz,
        submitActivityClaim,
        redeemCoupon,
        generatePlatformCertificate,
        issuePartnerCertificate,
        updateCertificateParticipantName,
        verifyCertificate,
        setActivePartnerId,
        createPartnerCampaign,
        createPartnerCoupon,
        joinPartnerCampaign,
        toggleEventRsvp,
        addCommunityPost,
        toggleLikePost,
        recordGarbageScan,
        registerAccount,
        loginAccount,
        loginDemoGuest,
        logoutAccount,
        resetDemoData,
      }}
    >
      {children}
    </EcoRewardsContext.Provider>
  );
};

export function useEcoRewards(): EcoRewardsContextValue {
  const ctx = useContext(EcoRewardsContext);
  if (!ctx) throw new Error('useEcoRewards must be used inside EcoRewardsProvider');
  return ctx;
}
