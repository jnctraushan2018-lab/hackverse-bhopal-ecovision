export type NavSection =
  | 'rewards-hub'
  | 'garbage-scanner'
  | 'eco-quiz'
  | 'eco-coins'
  | 'eco-coupons'
  | 'eco-certificates'
  | 'eco-leaderboard'
  | 'partner-dashboard'
  | 'user-profile'
  | 'env-aqi'
  | 'env-satellite'
  | 'env-water'
  | 'env-waste'
  | 'env-community'
  | 'env-gemini';

export type QuizCadence = 'Daily' | 'Weekly' | 'Monthly' | 'Sponsored';
export type QuizDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type EcoTopic =
  | 'Air Pollution'
  | 'Water Conservation'
  | 'Plastic Pollution'
  | 'Recycling'
  | 'Climate Change'
  | 'Biodiversity'
  | 'Sustainability';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizItem {
  id: string;
  title: string;
  description: string;
  cadence: QuizCadence;
  topic: EcoTopic;
  difficulty: QuizDifficulty;
  coinReward: number;
  estimatedMinutes: number;
  passThresholdPct: number;
  sponsorName?: string;
  isDemoSponsor?: boolean;
  isAiGenerated?: boolean;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  topic: EcoTopic;
  cadence: QuizCadence;
  difficulty: QuizDifficulty;
  correctCount: number;
  totalQuestions: number;
  scorePct: number;
  passed: boolean;
  coinsAwarded: number;
  duplicatePrevented: boolean;
  completedAt: string;
}

export type TransactionType = 'earned' | 'redeemed' | 'blocked';
export type TransactionSource = 'quiz' | 'challenge' | 'activity' | 'coupon' | 'campaign' | 'scanner' | 'security';

export interface CoinTransaction {
  id: string;
  referenceKey: string;
  type: TransactionType;
  source: TransactionSource;
  title: string;
  note: string;
  amount: number; // positive for earned, negative for redeemed, 0 for blocked
  timestamp: string;
  isDemo: boolean;
}

export interface EligibleActivity {
  id: string;
  title: string;
  category: EcoTopic;
  description: string;
  coinReward: number;
  verificationMethod: string;
  sampleProofHint: string;
  locationLabel: string;
  certificateEligible: boolean;
}

export interface ActivitySubmission {
  id: string;
  activityId: string;
  activityTitle: string;
  category: EcoTopic;
  proofCode: string;
  location: string;
  notes: string;
  coinsAwarded: number;
  status: 'Verified (Demo)' | 'Duplicate Blocked';
  submittedAt: string;
}

export type CouponCategory =
  | 'Sustainable Living'
  | 'Local Transit'
  | 'Organic Food'
  | 'Eco Gear'
  | 'Campus Perks';

export interface EcoCoupon {
  id: string;
  title: string;
  partnerName: string;
  discountLabel: string;
  category: CouponCategory;
  description: string;
  coinCost: number;
  expiryDate: string; // YYYY-MM-DD
  minLevel: number;
  minQuizzesPassed: number;
  stockRemaining: number;
  offerType: 'demo' | 'partner-demo';
  terms: string;
}

export interface RedeemedCoupon {
  id: string;
  couponId: string;
  title: string;
  partnerName: string;
  discountLabel: string;
  coinCost: number;
  voucherCode: string;
  expiryDate: string;
  redeemedAt: string;
  offerType: 'demo' | 'partner-demo';
  status: 'Active Demo Voucher' | 'Expired';
}

export type CertificateIssuerType = 'platform' | 'authorized-partner';

export interface EcoCertificate {
  id: string; // e.g., ECO-CERT-2026-4821
  participantName: string;
  activityTitle: string;
  topic: EcoTopic;
  issuedDate: string;
  issuingOrganization: string;
  issuerType: CertificateIssuerType;
  authorizationLabel: string;
  scoreOrHours: string;
  verificationHash: string;
  isDemo: boolean;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  tier: 'Bronze' | 'Silver' | 'Gold';
  requirementText: string;
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
}

export interface UserProfileData {
  name: string;
  email: string;
  college: string;
  city: string;
  state: string;
  joinedDate: string;
  streakDays: number;
  avatarUrl: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  subtitle: string;
  region: string;
  coins: number;
  activitiesCompleted: number;
  quizzesPassed: number;
  avgScorePct: number;
  isCurrentUser?: boolean;
  isSample?: boolean;
}

export type PartnerVerificationStatus = 'approved' | 'pending' | 'unverified';

export interface PartnerOrganization {
  id: string;
  name: string;
  sector: string;
  city: string;
  verificationStatus: PartnerVerificationStatus;
  licenseCode: string;
  isDemo: boolean;
  description: string;
}

export interface PartnerCampaign {
  id: string;
  partnerId: string;
  partnerName: string;
  title: string;
  topic: EcoTopic;
  description: string;
  coinReward: number;
  targetParticipants: number;
  currentParticipants: number;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Scheduled' | 'Draft';
  joinedByUser?: boolean;
}

export interface CommunityPost {
  id: string;
  author: string;
  collegeOrCity: string;
  topic: EcoTopic;
  title: string;
  body: string;
  postedAt: string;
  likes: number;
  likedByUser?: boolean;
}

export interface CommunityEvent {
  id: string;
  title: string;
  organizer: string;
  topic: EcoTopic;
  date: string;
  location: string;
  attendees: number;
  coinReward: number;
  rsvped?: boolean;
}

export interface GarbageScanRecord {
  id: string;
  fingerprint: string;
  itemName: string;
  category: string;
  binColor: string;
  confidencePct: number;
  recyclable: boolean;
  preparation: string;
  estimatedCo2SavedKg: number;
  environmentalTip: string;
  coinsAwarded: number;
  duplicatePrevented: boolean;
  scannedAt: string;
  thumbnailDataUrl?: string;
}

export type AccountRole = 'citizen' | 'partner';

export interface LocalAuthAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: AccountRole;
  college: string;
  city: string;
  state: string;
  createdAt: string;
}

