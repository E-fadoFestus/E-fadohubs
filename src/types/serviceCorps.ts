export type ServiceCorpsSection = 'ARTISAN' | 'FREELANCER';

export type PricingUnit = 'PER_DAY' | 'PER_JOB' | 'PER_HOUR';

export type PaymentPlanMode = 'FULL_ESCROW' | 'MILESTONE_30_40_30';

export interface UploadedFileRef {
  fileId: string;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes?: number;
  uploadedAt?: string;
}

export interface WorkerPortfolioItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  fileId?: string;
  uploadedAt: string;
}

export interface ServiceCorpsWorker {
  id: string; // matches userId
  userId: string;
  efadoId: string;
  section: ServiceCorpsSection;
  name: string;
  headline: string;
  photoUrl: string;
  phone?: string; // ONLY populated by backend when caller is the worker OR has a paid escrow order with this worker
  phoneHidden?: boolean;
  location: {
    country: string;
    state: string;
    city: string;
    village?: string;
    address?: string;
    scope: 'Local' | 'International' | 'Both';
  };
  skills: string[];
  primarySkill: string;
  yearsExperience: number;
  about: string;
  whatYouCanDo: string[];
  whatYouHaveDoneBefore: string[];
  cvFile: UploadedFileRef | null;
  certificates: UploadedFileRef[];
  portfolio: WorkerPortfolioItem[];
  pricingUnit: PricingUnit;
  rateNgn: number;
  rateKobo: number;
  verified: boolean;
  rating: number;
  reviewsCount: number;
  jobsCompleted: number;
  guaranteeDays: number; // 7 Days Guarantee
  online: boolean;
  lastSeenAt: string;
  shareUrl: string;
  payoutPreference?: 'wallet' | 'bank';
  bankName?: string;
  accountName?: string;
  accountNumberMasked?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceCorpsReview {
  id: string;
  workerId: string;
  orderId: string;
  customerId: string;
  customerName: string;
  customerPhoto?: string;
  rating: number;
  comment: string;
  tags: string[];
  createdAt: string;
}

export interface ServiceCorpsChatMessage {
  id: string;
  threadId: string;
  workerId: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  text: string;
  messageType: 'text' | 'photo' | 'voice' | 'offer' | 'counter' | 'agree' | 'interview';
  mediaUrl?: string;
  offerAmountNgn?: number;
  paymentPlan?: PaymentPlanMode;
  offerStatus?: string;
  createdAt: string;
}

export interface ServiceCorpsChatThread {
  threadId: string;
  kind: 'SERVICE_HIRE' | 'JOB_INTERVIEW';
  workerId?: string;
  workerName?: string;
  workerPhoto?: string;
  workerEfadoId?: string;
  customerId: string;
  customerName: string;
  jobId?: string;
  jobTitle?: string;
  agreedPriceNgn?: number | null;
  priceLocked?: boolean;
  paymentPlan?: PaymentPlanMode;
  negotiationStatus?: 'NONE' | 'PENDING_WORKER' | 'COUNTERED' | 'AGREED';
  proposedBy?: 'customer' | 'worker';
  lastOfferNgn?: number;
  lastOfferBy?: string;
  lastMessage: string;
  lastMessageAt: string;
}

export interface MilestoneTranche {
  key: 'M1' | 'M2' | 'M3';
  label: string;
  percent: number; // 30, 40, 30
  amountNgn: number;
  amountKobo: number;
  funded: boolean;
  fundedAt?: string | null;
  released: boolean;
  releasedAt?: string | null;
  paymentMethod?: string;
  paymentReference?: string;
}

export interface OrderTimelineEvent {
  step: string;
  label: string;
  description: string;
  at: string;
}

export interface ServiceCorpsOrder {
  id: string;
  threadId: string;
  workerId: string;
  workerUserId: string;
  workerName: string;
  workerEfadoId: string;
  workerFacePhoto: string;
  workerSkill: string;
  workerLocationText: string;
  workerPhone?: string; // revealed ONLY after payment
  customerId: string;
  customerName: string;
  customerPhone?: string;
  serviceAddress: string;
  serviceNotes: string;
  agreedPriceNgn: number;
  agreedPriceKobo: number;
  priceLocked: boolean;
  paymentPlan: PaymentPlanMode;
  milestones: MilestoneTranche[];
  totalFundedNgn: number;
  totalReleasedNgn: number;
  paid: boolean;
  escrowStatus: 'UNPAID' | 'HELD' | 'PARTIAL_RELEASED' | 'RELEASED' | 'DISPUTED' | 'REFUNDED';
  status: 'AGREED_UNPAID' | 'PAID_AWAITING_ARRIVAL' | 'IN_PROGRESS' | 'COMPLETED' | 'DISPUTED' | 'REFUNDED';
  arrivalCode?: string; // Visible to worker (and arrival alert); customer enters it to verify arrival
  faceVerified: boolean;
  workStarted: boolean;
  workStartedAt?: string | null;
  arrivalFailedAttempts: number;
  beforePhotos: UploadedFileRef[];
  afterPhotos: UploadedFileRef[];
  guaranteeDays: number; // 7
  guaranteeExpiresAt?: string | null;
  sosTriggered: boolean;
  sosEvents?: Array<{ id: string; by: string; note: string; at: string }>;
  disputeReason?: string;
  disputedAt?: string;
  reviewed: boolean;
  paymentMethod?: string;
  paymentGateway?: string;
  paymentReference?: string;
  trackingHistory: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface OfficeJobPost {
  id: string;
  employerId: string;
  employerName: string;
  companyName: string;
  companyLogoUrl: string;
  title: string;
  description: string;
  duties: string;
  requirements: string;
  salary: string;
  location: string;
  jobType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Remote' | 'Hybrid';
  interviewDate: string;
  interviewPlaceOrLink: string;
  deadline: string;
  applicantsCount: number;
  reportsCount: number;
  status: 'OPEN' | 'CLOSED';
  hasApplied?: boolean;
  myApplicationStatus?: JobApplication['status'] | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  employerId: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantPhoto: string;
  applicantHeadline: string;
  applicantSkills: string[];
  yearsExperience: number;
  locationText: string;
  cvFile: UploadedFileRef | null;
  certificates: UploadedFileRef[];
  coverNote: string;
  status: 'APPLIED' | 'INTERVIEW_INVITED' | 'HIRED' | 'REJECTED';
  interviewDate?: string;
  interviewPlaceOrLink?: string;
  chatThreadId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceCorpsAlert {
  id: string;
  userId: string;
  type: 'NEGOTIATION' | 'PAYMENT' | 'ARRIVAL_CODE' | 'WORK_DONE' | 'SOS' | 'DISPUTE' | 'JOB_APPLY' | 'INTERVIEW' | 'JOB_DECISION' | 'REVIEW';
  title: string;
  message: string;
  orderId?: string;
  jobId?: string;
  workerId?: string;
  read: boolean;
  createdAt: string;
}

export interface SkillCategoryGroup {
  id: string;
  name: string;
  section: ServiceCorpsSection;
  regionTag: string;
  skills: string[];
}
