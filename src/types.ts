export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  coverPhotoURL?: string;
  bio?: string;
  followers?: string[];
  following?: string[];
  playerWallet: number;
  depositWallet: number;
  cashOutWallet: number;
  walletPockets?: Record<string, number>;
  usd_balance?: number;
  gbp_balance?: number;
  eur_balance?: number;
  fullName?: string;
  phoneNumber?: string;
  miningWallet?: number;
  miningProgress?: {
    stage: 'E' | 'F' | 'A' | 'D' | 'O' | 'EFADO' | 'COMPLETED';
    collectedInStage: number;
  };
  creatorEarnings?: {
    totalTips: number;
    adRevenueShare: number;
    trafficRewards: number;
    level: 'Novice' | 'Rising Star' | 'Influencer' | 'Global Authority';
    points: number;
  };
  role: 'player' | 'admin';
  is_super_admin?: boolean;
  admin_otp_phone?: string;
  createdAt: string;
  wallet?: UserWallet;
  csccRegistered?: boolean;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  bankCode?: string;
  bankAddedAt?: string | number;
  externalWallet?: string;
  usdtAddress?: string;
  btcAddress?: string;
  mobileMoneyNumber?: string;
  mobileMoneyProvider?: string;
  promoWallet?: number;
  alias?: string;
  dateOfBirth?: string;
  nationality?: string;
  gender?: string;
  address?: string;
  country?: string;
  kycStatus?: 'verified' | 'pending' | 'unverified';
  hasTransactionPin?: boolean;
  twoFactorEnabled?: boolean;
  biometricEnabled?: boolean;
  nightSafeSentryEnabled?: boolean;
  opayShieldEnabled?: boolean;
  activeTradingGameBet?: {
    expiry: number;
  };
  hasReceivedSignupBonus?: boolean;
  efadoId?: string;
  emailLower?: string;
  profileCompleted?: boolean;
  lastLoginUid?: string;
}

export interface UserWallet {
  id: string;
  userId: string;
  balance: number;
  currency: 'NGN' | 'USD';
  paymentMethods: PaymentMethod[];
  transactionHistory: Transaction[];
  securitySettings: {
    twoFactorEnabled: boolean;
    encryptionEnabled: boolean;
  };
}

export interface PaymentMethod {
  id: string;
  type: 'bank_transfer' | 'credit_card' | 'crypto' | 'paypal' | 'mobile_money';
  name: string;
  details: string; // Masked for UI display
  isDefault: boolean;
  network?: string;
  createdAt?: string | number;
}

export interface Transaction {
  id?: string;
  userId: string;
  type: 'deposit' | 'withdrawal' | 'game_bet' | 'game_win' | 'payment' | 'payout' | 'swap' | 'reward';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  method?: string;
  fee?: number;
  hub?: string;
  purpose?: string;
  reference?: string;
  timestamp: any;
  description?: string;
  metadata?: any;
}

export interface AdminStats {
  adminWallet: number; // NGN Sovereign Admin Wallet
  totalHouseGain: number; // NGN Total House Gain
  totalPlayers: number;
  pendingPayouts: number; // NGN Pending Payouts
  // Segregated Sovereign Multi-Currency Admin Vaults
  adminWalletUSD?: number; // USD Dollar Admin Vault
  adminWalletEUR?: number; // EUR Euro Admin Vault
  adminWalletGBP?: number; // GBP Pound Admin Vault
  totalHouseGainUSD?: number;
  totalHouseGainEUR?: number;
  totalHouseGainGBP?: number;
  pendingPayoutsUSD?: number;
  pendingPayoutsEUR?: number;
  pendingPayoutsGBP?: number;
  gameWallets: {
    spinGame: number;
    moneyCard: number;
    tradingGame: number;
    equilibrium: number;
    deepSeaJet: number;
    moneyQuiz: number;
  };
  lastUpdated: any;
}

export interface Announcement {
  id?: string;
  message: string;
  timestamp: any;
  active: boolean;
  type?: 'banner' | 'modal' | 'toast';
  tier?: 'info' | 'success' | 'warning' | 'urgent';
  actionText?: string;
  actionUrl?: string;
  title?: string;
}

export interface WithdrawalRequest {
  id?: string;
  userId: string;
  userEmail: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  accountDetails: any;
  timestamp: any;
}

export interface GameOutcome {
  multiplier: number;
  label: string;
  color: string;
  weight: number;
}

export interface VendorProfile {
  id?: string;
  fullName: string;
  businessName: string;
  vendorType: 'Individual' | 'Company' | 'Organization';
  email: string;
  phone: string;
  whatsapp?: string;
  country: string;
  city: string;
  village?: string;
  address: string;
  landmark?: string;
  registrationNumber?: string;
  pickupMethod: 'Pickup' | 'Delivery' | 'Both';
  termsAccepted: boolean;
  createdAt: any;
  // Flutterwave Automated Subaccount & Payment Split System
  account_number?: string;
  bank_code?: string;
  bank_name?: string;
  business_email?: string;
  business_mobile?: string;
  currency?: string;
  split_percentage?: number;
  subaccount_id?: string;
  flutterwave_status?: 'active' | 'pending' | 'failed';
}

export interface MarketProduct {
  id?: string;
  vendorId?: string;
  title: string;
  categoryPath: {
    level1: string;
    level2: string;
    level3: string;
    level4?: string;
  };
  brand?: string;
  condition?: 'New' | 'Like New' | 'Good' | 'Fair' | 'Used' | string;
  quantity?: number;
  price: number;
  currency: string;
  description: string;
  photos?: string[];
  images?: string[];
  location?: string;
  village?: string;
  landmark?: string;
  whatsapp?: string;
  phone?: string;
  email?: string;
  warranty?: string;
  complianceConfirmed?: boolean;
  video?: string;
  isReelPromotion?: boolean;
  createdAt?: any;
  vendorPickupLocation?: string;
  rating?: number;
  reviewsCount?: number;
  vendor?: {
    id?: string;
    name?: string;
    verified?: boolean;
    rating?: number;
  };
  delivery?: {
    methods?: string[];
    estimatedDays?: string;
  };
  stock?: number;
  attributes?: {
    condition?: string;
    location?: string;
    phone?: string;
    [key: string]: any;
  };
}

export interface MarketOrder {
  id?: string;
  orderCode: string; // EDADOxxxx
  userId: string;
  items: {
    productId: string;
    productTitle: string;
    price: number;
    quantity: number;
    photo: string;
  }[];
  totalAmount: number;
  currency: string;
  deliveryDetails: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    method: 'Standard' | 'Expedited' | 'Instant';
    fulfillmentType?: 'DELIVERY' | 'PICKUP';
    pickupLocationType?: 'OFFICE' | 'VENDOR';
    landmark?: string;
    instructions?: string;
  };
  paymentMethod: string;
  paystackRef?: string | null;
  flwRef?: string | null;
  directProof?: any;
  status: 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'pending_manual_verification' | 'verifying';
  trackingNumber?: string;
  trackingHistory?: {
    status: string;
    location: string;
    timestamp: any;
    description: string;
  }[];
  reviewCompleted?: boolean;
  reviewDetails?: {
    rating: number;
    text: string;
    checks: string[];
    timestamp: number;
  };
  createdAt: any;
}

export interface SocialPost {
  id?: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  content: string;
  postType?: 'text' | 'image' | 'video' | 'poll' | 'voice_note' | 'location' | 'product_listing';
  media?: {
    type: 'image' | 'video';
    url: string;
  }[];
  likes: string[];
  reactions?: {
    like?: string[];
    love?: string[];
    laugh?: string[];
    wow?: string[];
    sad?: string[];
    angry?: string[];
  };
  bookmarks?: string[];
  reposts?: string[];
  voiceNoteUrl?: string;
  voiceNoteDuration?: number;
  locationTag?: {
    name: string;
    city?: string;
    country?: string;
  };
  comments: SocialComment[];
  category?: string;
  community?: string;
  communityTag?: string;
  marketplaceListing?: {
    title: string;
    price: number;
    currency: string;
    condition: 'Brand New' | 'Like New' | 'Fairly Used';
    location: string;
    contactPhone?: string;
  };
  poll?: {
    question: string;
    options: {
      text: string;
      votes: string[];
    }[];
  };
  viewsCount?: number;
  watchTimeSeconds?: number;
  sharesCount?: number;
  createdAt: any;
}

export interface CreatorStats {
  userId?: string;
  availableBalance: number;
  pendingBalance: number;
  totalViews: number;
  todayViews: number;
  todayEarnings: number;
  inviteBonus: number;
  rate?: number;
  launchBonusRate?: number;
  launchBonusEnd?: string;
  qualifiedViews?: number;
  totalEarnings?: number;
  invitedFriends?: number;
  followersCount?: number;
  withdrawnAmount?: number;
  pendingEarnings?: number;
  lastUpdated?: any;
}

export interface WalletsDoc {
  userId?: string;
  mainWallet: {
    balance: number;
  };
  creatorWallet: {
    available: number;
    pending: number;
  };
}

export interface EfadoCoinTransaction {
  id?: string;
  userId: string;
  amount: number;
  type: 'purchase' | 'gift_sent' | 'gift_received' | 'withdrawal' | 'tip' | 'invite_bonus';
  date: any;
  metadata?: any;
}

export interface EfadoGift {
  id: string;
  name: string;
  coinPrice: number;
  icon: string;
  emoji?: string;
  animationType?: string;
}

export interface GistStory {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  createdAt: any;
  expiresAt: any;
  views?: string[];
}

export interface CommunityGroup {
  id: string;
  name: string;
  tag: string;
  category: string;
  description: string;
  avatarUrl: string;
  bannerUrl: string;
  membersCount: number;
  members: string[];
  moderators: string[];
  rules: string[];
}

export interface LiveStreamSession {
  id: string;
  hostId: string;
  hostName: string;
  hostPhoto?: string;
  title: string;
  category: string;
  status: 'live' | 'ended';
  viewersCount: number;
  likesCount: number;
  totalCoinsEarned: number;
  startedAt: any;
}

export interface SocialComment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: any;
}

export interface Reel {
  id?: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  videoUrl: string;
  caption: string;
  likes: string[];
  comments?: {
    id: string;
    authorName: string;
    text: string;
    createdAt?: any;
  }[];
  shares: number;
  tags?: string[];
  createdAt: any;
}

export interface ChatMessage {
  id?: string;
  senderId: string;
  senderName?: string;
  receiverId: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'contact' | 'file' | 'sticker' | 'gif' | 'buzz';
  mediaUrl?: string;
  metadata?: any;
  createdAt: any;
}

export interface Advertisement {
  id?: string;
  advertiserId: string;
  advertiserName: string;
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  budget: number;
  status: 'active' | 'paused' | 'completed';
  createdAt: any;
}

export interface ServiceProvider {
  id?: string;
  userId: string;
  businessName: string;
  serviceFamily: string;
  subcategory: string;
  services: string[];
  location: {
    country: string;
    state: string;
    city: string;
    village?: string;
    address: string;
    coordinates?: { lat: number; lng: number };
  };
  scope: 'Local' | 'International' | 'Both';
  plan: 'Free' | 'Basic' | 'Express' | 'Corporate';
  bio: string;
  contactEmail: string;
  contactPhone: string;
  whatsapp?: string;
  photos: string[];
  workSamples?: string[];
  rating: number;
  reviewsCount: number;
  verified: boolean;
  createdAt: any;
}

export interface ServiceRequest {
  id?: string;
  clientId: string;
  clientName: string;
  providerId?: string;
  serviceFamily: string;
  subcategory: string;
  description: string;
  location: {
    country: string;
    state: string;
    city: string;
    village?: string;
    address: string;
  };
  urgency: 'Low' | 'Medium' | 'High' | 'Emergency';
  budget?: string;
  photos?: string[];
  whatsapp?: string;
  status: 'pending' | 'accepted' | 'bargaining' | 'completed' | 'cancelled';
  plan?: 'Free' | 'Basic' | 'Express' | 'Corporate';
  familyId?: string;
  specialty?: string;
  createdAt: any;
}

export interface ServiceBargain {
  id?: string;
  requestId: string;
  providerId: string;
  clientId: string;
  initialPrice: number;
  currentOffer: number;
  clientAccepted: boolean;
  providerAccepted: boolean;
  offers: {
    authorId: string;
    amount: number;
    message: string;
    timestamp: any;
  }[];
  messages: {
    id?: string;
    senderId: string;
    text: string;
    proposedPrice?: number;
    timestamp: any;
  }[];
  status: 'active' | 'agreed' | 'rejected' | 'negotiating';
  finalAmount?: number;
  createdAt: any;
}

export interface CSCCGroup {
  id?: string;
  adminId: string;
  name: string;
  type?: 'STANDARD' | 'PLUS';
  description: string;
  contributionAmount: number;
  bonusTier?: 25 | 50 | 75 | 100;
  currency: string;
  cycleDuration: 'daily' | 'weekly' | 'monthly' | 'quarterly' | '6-month' | 'yearly';
  maxMembers: number;
  payoutOrder: string[]; // Array of user UIDs in payout order (if predetermined)
  raffleResults?: Record<number, string>; // cycleIndex -> userId (if using raffle)
  useRaffle: boolean;
  status: 'pending' | 'active' | 'completed';
  currentCycleIndex: number;
  nextPayoutDate: any;
  rules: string;
  isPublic: boolean;
  progressivePayments?: Record<number, string[]>; // cycleIndex -> list of userIds who paid
  createdAt: any;
}

export interface CSCCMembership {
  id?: string;
  groupId: string;
  userId: string;
  userName: string;
  status: 'pending' | 'approved' | 'rejected';
  penaltiesPaid?: Record<number, boolean>; // cycleIndex -> true if penalty for that cycle was paid
  joinedAt: any;
}

export interface CSCCCycle {
  id?: string;
  groupId: string;
  cycleIndex: number;
  payoutRecipientId: string;
  status: 'open' | 'processing' | 'completed';
  totalContributed: number;
  payoutAmount: number;
  startDate: any;
  endDate: any;
}

export interface CSCCContribution {
  id?: string;
  groupId: string;
  cycleId: string;
  userId: string;
  amount: number;
  status: 'pending' | 'completed';
  timestamp: any;
}

export interface Loan {
  id?: string;
  userId: string;
  amount: number;
  principal: number;
  interest: number;
  fees: number;
  totalRepayment: number;
  remainingAmount: number;
  tenor: string; // e.g., "3 months"
  status: 'active' | 'overdue' | 'closed';
  nextDueDate: any;
  repaymentSchedule: {
    dueDate: any;
    amount: number;
    status: 'pending' | 'paid' | 'overdue';
  }[];
  createdAt: any;
}

export interface LoanApplication {
  id?: string;
  userId: string;
  userName?: string;
  amount: number;
  tenor: string;
  purpose?: string;
  interest?: number;
  totalRepayment?: number;
  monthlyInstallment?: number;
  status: 'submitted' | 'under_review' | 'approved' | 'disbursed' | 'rejected' | 'pending';
  kycStatus?: 'pending' | 'verified' | 'failed';
  eligibilitySignals?: {
    walletBalance: number;
    creditScore: number;
    repaymentHistory: string;
  };
  kyc?: any;
  createdAt: any;
}

export interface LoanRepayment {
  id?: string;
  loanId: string;
  userId: string;
  amount: number;
  method: 'wallet' | 'bank' | 'card';
  status: 'completed' | 'pending' | 'failed';
  timestamp: any;
}

export interface LoanOffer {
  id: string;
  amount: number;
  tenor: string;
  interestRate: number;
  fees: number;
  description: string;
}

export interface LoanVendor {
  id?: string;
  userId: string;
  userName?: string;
  businessName: string;
  vendorType?: string;
  registrationNumber: string;
  licenseNumber: string;
  fccpcApprovalNumber?: string;
  issuingAuthority: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  subscriptionTier?: string;
  subscriptionPrice?: number;
  settlement?: {
    bank: string;
    accountName: string;
    accountNumber: string;
    escrowOptIn: boolean;
  };
  lendingParameters: {
    minAmount: number;
    maxAmount: number;
    interestRange: string;
    supportedTenors: string[];
    capacity?: number;
    targetAudience?: string;
    webhookUrl?: string;
  };
  status: 'pending' | 'verified' | 'suspended';
  verifiedAt?: any;
  createdAt: any;
}

export interface DomainSeller {
  id?: string;
  name: string;
  logoUrl: string;
  status: 'active' | 'inactive';
  integrationType: 'reseller_api' | 'affiliate_redirect';
  apiConfig?: {
    endpoint: string;
    apiKey: string;
  };
  affiliateConfig?: {
    baseUrl: string;
    trackingParam: string;
  };
  commissionRate: number;
  supportedTlds: string[];
}

export interface DomainCatalog {
  id?: string;
  sellerId: string;
  tld: string;
  pricing: {
    registration: number;
    renewal: number;
    transfer: number;
  };
  lastUpdated: any;
}

export interface DomainOrder {
  id?: string;
  userId: string;
  sellerId: string;
  domainName: string;
  tld: string;
  termYears: number;
  amountCharged: number;
  commissionAmount: number;
  sellerAmount: number;
  status: 'pending' | 'paid' | 'fulfilled' | 'failed';
  sellerReferenceId?: string;
  createdAt: any;
}

export interface QuizQuestion {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index 0-3
}

export interface QuizSession {
  id?: string;
  userId: string;
  stake: number;
  potentialWin: number;
  questions: string[]; // Array of question IDs
  answers: number[]; // User's answers
  score: number;
  status: 'active' | 'won' | 'lost';
  startTime: any;
  endTime?: any;
}

export interface EmailAccount {
  id?: string;
  userId: string;
  emailAddress: string; // e.g., username@efado.com or username@custom.com
  displayName?: string;
  recoveryEmail?: string;
  customPin?: string;
  signature?: string;
  domain: string;
  plan: 'free' | 'basic' | 'premium' | 'business' | 'express';
  storageUsed: number; // in bytes
  storageLimit: number; // in bytes
  status: 'active' | 'suspended' | 'pending_payment';
  isCustomDomain: boolean;
  dnsConfig?: DNSConfig;
  twoFactorEnabled: boolean;
  createdAt: any;
}

export interface EmailMessage {
  id?: string;
  accountId: string;
  sender: string;
  recipients: string[];
  subject: string;
  content: string;
  folder: 'inbox' | 'sent' | 'drafts' | 'trash';
  isRead: boolean;
  hasAttachments: boolean;
  attachments?: {
    name: string;
    url: string;
    size: number;
  }[];
  timestamp: any;
}

export interface DNSConfig {
  mxRecords: string[];
  spfRecord: string;
  dkimRecord: string;
  verificationStatus: 'verified' | 'pending' | 'failed';
}

export interface EmailPlan {
  id: string;
  name: string;
  price: number;
  billingCycle: 'monthly' | 'quarterly' | 'biannually' | 'yearly';
  features: string[];
  storageLimit: number;
}

export interface TechContent {
  id: string;
  title: string;
  slug: string;
  creatorId: string;
  creatorName: string;
  isVerified: boolean;
  topic: string;
  format: 'video' | 'event' | 'course' | 'tool';
  region: string;
  language: string;
  price?: number;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  industry: string;
  thumbnail: string;
  views: number;
  duration?: string;
  isLive?: boolean;
  contentType: 'video' | 'live' | 'learning' | 'product' | 'showcase';
  rating?: number;
  createdAt: any;
}

export interface TechCreator {
  id: string;
  name: string;
  photo?: string;
  isVerified: boolean;
  specialization: string;
  followers: number;
}

export interface AdListing {
  id: string;
  vendorId: string;
  userId?: string;
  ownerName?: string;
  hub?: string;
  type: 'ADVERT' | 'SELL';
  category: string;
  groupId?: string;
  customCategoryName?: string;
  slug?: string;
  title: string;
  description: string;
  price: number;
  location: {
    state: string;
    city: string;
    village?: string;
    address: string;
    landmark?: string;
  };
  details: Record<string, any>;
  photos: string[];
  video?: string;
  isReelPromotion?: boolean;
  contact?: {
    phone?: string;
    whatsapp?: string;
    email?: string;
  };
  plan: 'Free' | 'Weekly' | 'Monthly' | 'Quarterly' | 'BiAnnual' | 'Yearly' | 'Express' | string;
  expiryDate: any;
  status: 'active' | 'expired' | 'pending' | 'sold_out' | 'finished' | 'deleted';
  viewsCount?: number;
  sharesCount?: number;
  likes?: string[];
  commentsCount?: number;
  syndication?: any;
  createdAt: any;
  updatedAt?: any;
}

export interface AdvertComment {
  id?: string;
  adId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: any;
}

export interface CustomAdvertCategory {
  id: string;
  slug: string;
  name: string;
  groupId: string;
  submissionCount: number;
  submitters?: string[];
  promoted: boolean;
  createdAt: any;
  updatedAt?: any;
}

export interface AdPlan {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  features: string[];
}

export type DeepSeaCurrency = 'NGN' | 'USD' | 'EUR' | 'GBP' | 'BTC' | 'ETH' | 'USDT';

export interface DeepSeaBet {
  id: string;
  betAmount: number;
  currency: DeepSeaCurrency;
  autoCashoutMultiplier?: number;
  isAutoCashout: boolean;
  status: 'idle' | 'placed' | 'cashed_out' | 'crashed';
  cashoutMultiplier?: number;
  winAmount?: number;
  consoleId: 1 | 2;
}

export interface DeepSeaRoundOutcome {
  roundId: string;
  crashMultiplier: number;
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  hash: string;
  timestamp: number;
}

export interface SubmarinePilot {
  id: string;
  callsign: string;
  avatar?: string;
  betAmount: number;
  currency: DeepSeaCurrency;
  status: 'diving' | 'cashed_out' | 'crashed';
  cashoutMultiplier?: number;
  profit?: number;
  isUser?: boolean;
  rank: string;
}

export interface RadioCommsMessage {
  id: string;
  sender: string;
  avatar?: string;
  text: string;
  timestamp: string;
  isSystemAlert?: boolean;
  rank?: string;
  badge?: string;
}
