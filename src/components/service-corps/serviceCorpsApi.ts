import { auth } from '../../firebase';
import type {
  JobApplication,
  OfficeJobPost,
  PaymentPlanMode,
  ServiceCorpsAlert,
  ServiceCorpsChatMessage,
  ServiceCorpsChatThread,
  ServiceCorpsOrder,
  ServiceCorpsReview,
  ServiceCorpsSection,
  ServiceCorpsWorker,
  SkillCategoryGroup,
  UploadedFileRef
} from '../../types/serviceCorps';

export function formatNaira(amount: number, showDecimals: boolean = false): string {
  const num = Number(amount || 0);
  const hasDecimals = showDecimals || !Number.isInteger(num);
  return `₦${num.toLocaleString('en-NG', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  })}`;
}

async function getBearerHeaders(requireAuth: boolean = true): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  let user = auth.currentUser;
  if (!user && auth.authStateReady) {
    await auth.authStateReady();
    user = auth.currentUser;
  }
  if (user) {
    const token = await user.getIdToken();
    headers['Authorization'] = `Bearer ${token}`;
  } else if (requireAuth) {
    throw new Error('Please sign in to continue.');
  }
  return headers;
}

async function apiJson<T = any>(url: string, options: RequestInit = {}, requireAuth: boolean = true): Promise<T> {
  const headers = await getBearerHeaders(requireAuth);
  const res = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text || 'Unexpected server response' };
  }
  if (!res.ok) {
    const err: any = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data?.code;
    err.data = data;
    throw err;
  }
  return data as T;
}

async function compressImageIfNeeded(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  if (!file.type.startsWith('image/') || file.size <= 350 * 1024) {
    return { dataUrl: rawDataUrl, mimeType: file.type || 'image/jpeg' };
  }

  return await new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1100;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ dataUrl: rawDataUrl, mimeType: file.type });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const out = canvas.toDataURL('image/jpeg', 0.8);
      resolve({ dataUrl: out, mimeType: 'image/jpeg' });
    };
    img.onerror = () => resolve({ dataUrl: rawDataUrl, mimeType: file.type });
    img.src = rawDataUrl;
  });
}

// ============================================================================
// REAL FILE UPLOAD TO BACKEND STORAGE
// ============================================================================
export async function uploadServiceCorpsFile(
  file: File,
  category: 'avatar' | 'cv' | 'certificate' | 'portfolio' | 'before_photo' | 'after_photo' | 'company_logo' | 'chat_media'
): Promise<UploadedFileRef> {
  const { dataUrl, mimeType } = await compressImageIfNeeded(file);
  const res = await apiJson<{ success: boolean; file: UploadedFileRef }>('/api/service-corps/upload', {
    method: 'POST',
    body: JSON.stringify({
      fileName: file.name,
      mimeType: mimeType || file.type || 'application/octet-stream',
      dataUrl,
      category
    })
  });
  return res.file;
}

// ============================================================================
// SKILLS CATALOG & CUSTOM SKILLS
// ============================================================================
export async function fetchServiceCorpsSkills() {
  return apiJson<{
    success: boolean;
    groups: SkillCategoryGroup[];
    customSkills: Array<{ skill: string; section: ServiceCorpsSection; addedByName?: string }>;
  }>('/api/service-corps/skills', { method: 'GET' }, false);
}

export async function addCustomSkill(skill: string, section: ServiceCorpsSection) {
  return apiJson<{ success: boolean; skill: string; section: ServiceCorpsSection }>('/api/service-corps/skills', {
    method: 'POST',
    body: JSON.stringify({ skill, section })
  });
}

// ============================================================================
// WORKERS / FREELANCERS SEARCH, DETAIL & REGISTRATION
// ============================================================================
export async function searchServiceCorpsWorkers(params: {
  section?: ServiceCorpsSection | 'ALL';
  skill?: string;
  location?: string;
  q?: string;
  verifiedOnly?: boolean;
}) {
  const qs = new URLSearchParams();
  if (params.section && params.section !== 'ALL') qs.set('section', params.section);
  if (params.skill && params.skill !== 'all') qs.set('skill', params.skill);
  if (params.location) qs.set('location', params.location);
  if (params.q) qs.set('q', params.q);
  if (params.verifiedOnly) qs.set('verifiedOnly', 'true');
  return apiJson<{ success: boolean; workers: ServiceCorpsWorker[] }>(
    `/api/service-corps/workers?${qs.toString()}`,
    { method: 'GET' },
    false
  );
}

export async function fetchWorkerDetail(workerId: string) {
  return apiJson<{ success: boolean; worker: ServiceCorpsWorker; reviews: ServiceCorpsReview[] }>(
    `/api/service-corps/workers/${encodeURIComponent(workerId)}`,
    { method: 'GET' },
    false
  );
}

export async function fetchMyWorkerProfile() {
  return apiJson<{
    success: boolean;
    worker: ServiceCorpsWorker | null;
    stats: { totalEarnedNgn: number; escrowHeldNgn: number };
  }>('/api/service-corps/workers/me', { method: 'GET' });
}

export async function saveWorkerProfile(payload: Record<string, any>) {
  return apiJson<{ success: boolean; worker: ServiceCorpsWorker }>('/api/service-corps/workers', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function pingWorkerPresence() {
  return apiJson<{ success: boolean; online: boolean; lastSeenAt: string }>('/api/service-corps/worker/presence', {
    method: 'POST',
    body: JSON.stringify({})
  });
}

// ============================================================================
// CHAT & NEGOTIATION PRICE LOCK
// ============================================================================
export async function fetchMyServiceCorpsChats() {
  return apiJson<{ success: boolean; threads: ServiceCorpsChatThread[] }>('/api/service-corps/chats/my', {
    method: 'GET'
  });
}

export async function fetchWorkerChatThread(workerId: string, customerId?: string) {
  const qs = customerId ? `?customerId=${encodeURIComponent(customerId)}` : '';
  return apiJson<{
    success: boolean;
    threadId: string;
    thread: ServiceCorpsChatThread | null;
    messages: ServiceCorpsChatMessage[];
    worker: ServiceCorpsWorker | null;
  }>(`/api/service-corps/chat/worker/${encodeURIComponent(workerId)}${qs}`, { method: 'GET' });
}

export async function fetchChatThreadById(threadId: string) {
  return apiJson<{
    success: boolean;
    threadId: string;
    thread: ServiceCorpsChatThread | null;
    messages: ServiceCorpsChatMessage[];
  }>(`/api/service-corps/chat/thread/${encodeURIComponent(threadId)}`, { method: 'GET' });
}

export async function sendServiceCorpsChat(payload: {
  threadId?: string;
  workerId?: string;
  customerId?: string;
  text: string;
  messageType?: 'text' | 'photo' | 'voice' | 'interview';
  mediaUrl?: string;
}) {
  return apiJson<{ success: boolean; message: ServiceCorpsChatMessage }>('/api/service-corps/chat/send', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function negotiateServicePrice(payload: {
  workerId: string;
  threadId?: string;
  customerId?: string;
  action: 'offer' | 'counter' | 'accept' | 'reject';
  amountNgn?: number;
  paymentPlan?: PaymentPlanMode;
  serviceAddress?: string;
  serviceNotes?: string;
  actingAs?: 'customer' | 'worker';
}) {
  return apiJson<{
    success: boolean;
    thread: ServiceCorpsChatThread;
    message: ServiceCorpsChatMessage;
    order?: ServiceCorpsOrder | null;
  }>('/api/service-corps/negotiate', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

// ============================================================================
// PIN, ESCROW PAYMENT, VERIFICATION CODE, WORK DONE, SOS, REVIEWS
// ============================================================================
export async function checkServiceCorpsPinStatus() {
  return apiJson<{ success: boolean; hasPin: boolean }>('/api/service-corps/pin/status', { method: 'GET' });
}

export async function requestServiceCorpsPinResetOtp() {
  return apiJson<{ success: boolean; message: string }>('/api/service-corps/pin/reset-request', {
    method: 'POST',
    body: JSON.stringify({})
  });
}

export async function confirmServiceCorpsPinReset(otp: string, newPin: string) {
  return apiJson<{ success: boolean; message: string }>('/api/service-corps/pin/reset-confirm', {
    method: 'POST',
    body: JSON.stringify({ otp, newPin })
  });
}

export async function createServiceCorpsOrder(payload: {
  workerId: string;
  threadId?: string;
  serviceAddress: string;
  serviceNotes?: string;
  paymentPlan?: PaymentPlanMode;
}) {
  return apiJson<{ success: boolean; order: ServiceCorpsOrder }>('/api/service-corps/order/create', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function authorizeServiceCorpsPayment(orderId: string, pin: string) {
  return apiJson<{ success: boolean; authToken: string; expiresAt: string }>('/api/service-corps/order/authorize', {
    method: 'POST',
    body: JSON.stringify({ orderId, pin })
  });
}

export async function payServiceCorpsEscrow(payload: {
  orderId: string;
  paymentMethod: 'wallet' | 'card' | 'bank' | 'opay';
  authToken: string;
  milestoneKey?: 'M1' | 'M2' | 'M3' | 'FULL';
}) {
  return apiJson<{
    success: boolean;
    paid: boolean;
    gateway?: string;
    reference?: string;
    redirectUrl?: string;
    order?: ServiceCorpsOrder;
  }>('/api/service-corps/order/pay', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      returnOrigin: typeof window !== 'undefined' ? window.location.origin : ''
    })
  });
}

export async function verifyServiceCorpsPayment(reference: string) {
  return apiJson<{ success: boolean; order: ServiceCorpsOrder }>('/api/service-corps/order/verify-payment', {
    method: 'POST',
    body: JSON.stringify({ reference })
  });
}

export async function fetchMyServiceCorpsOrders() {
  return apiJson<{
    success: boolean;
    customerOrders: ServiceCorpsOrder[];
    workerOrders: ServiceCorpsOrder[];
  }>('/api/service-corps/orders/my', { method: 'GET' });
}

export async function verifyWorkerArrivalCode(orderId: string, code: string) {
  return apiJson<{ success: boolean; workStarted: boolean; message: string; order: ServiceCorpsOrder }>(
    '/api/service-corps/order/verify-arrival',
    {
      method: 'POST',
      body: JSON.stringify({ orderId, code })
    }
  );
}

export async function attachOrderPhoto(orderId: string, stage: 'before' | 'after', file: UploadedFileRef) {
  return apiJson<{ success: boolean; order: ServiceCorpsOrder }>('/api/service-corps/order/photos', {
    method: 'POST',
    body: JSON.stringify({ orderId, stage, file })
  });
}

export async function confirmWorkDoneRelease(orderId: string, pin: string, milestoneKey?: 'M1' | 'M2' | 'M3' | 'ALL') {
  return apiJson<{
    success: boolean;
    releasedNgn: number;
    completed: boolean;
    message: string;
    order: ServiceCorpsOrder;
  }>('/api/service-corps/order/work-done', {
    method: 'POST',
    body: JSON.stringify({ orderId, pin, milestoneKey })
  });
}

export async function submitOrderDisputeOrGuarantee(orderId: string, reason: string) {
  return apiJson<{ success: boolean; disputeId: string; order: ServiceCorpsOrder }>(
    '/api/service-corps/order/dispute',
    {
      method: 'POST',
      body: JSON.stringify({ orderId, reason })
    }
  );
}

export async function triggerOrderSos(orderId: string, note: string) {
  return apiJson<{ success: boolean; sosId: string; message: string; order: ServiceCorpsOrder }>(
    '/api/service-corps/order/sos',
    {
      method: 'POST',
      body: JSON.stringify({ orderId, note })
    }
  );
}

export async function submitWorkerReview(payload: {
  workerId: string;
  orderId?: string;
  rating: number;
  comment: string;
  tags?: string[];
}) {
  return apiJson<{ success: boolean; review: ServiceCorpsReview; averageRating: number; reviewsCount: number }>(
    '/api/service-corps/reviews',
    {
      method: 'POST',
      body: JSON.stringify(payload)
    }
  );
}

// ============================================================================
// OFFICE & COMPANY JOBS (SECTION 3)
// ============================================================================
export async function searchOfficeJobs(params: { q?: string; location?: string; jobType?: string }) {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.location) qs.set('location', params.location);
  if (params.jobType && params.jobType !== 'All') qs.set('jobType', params.jobType);
  return apiJson<{ success: boolean; jobs: OfficeJobPost[] }>(`/api/service-corps/jobs?${qs.toString()}`, { method: 'GET' }, false);
}

export async function postOfficeJob(payload: {
  companyName: string;
  companyLogoUrl?: string;
  title: string;
  description: string;
  duties: string;
  requirements: string;
  salary: string;
  location: string;
  jobType: OfficeJobPost['jobType'];
  interviewDate?: string;
  interviewPlaceOrLink?: string;
  deadline?: string;
}) {
  return apiJson<{ success: boolean; job: OfficeJobPost }>('/api/service-corps/jobs', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function fetchMyPostedJobs() {
  return apiJson<{ success: boolean; jobs: OfficeJobPost[] }>('/api/service-corps/jobs/my-posted', { method: 'GET' });
}

export async function fetchMyJobApplications() {
  return apiJson<{ success: boolean; applications: JobApplication[] }>('/api/service-corps/jobs/my-applications', {
    method: 'GET'
  });
}

export async function applyForOfficeJob(jobId: string, payload: { coverNote?: string; cvFile?: UploadedFileRef | null }) {
  return apiJson<{ success: boolean; application: JobApplication; message: string }>(
    `/api/service-corps/jobs/${encodeURIComponent(jobId)}/apply`,
    {
      method: 'POST',
      body: JSON.stringify(payload)
    }
  );
}

export async function fetchJobApplicants(jobId: string) {
  return apiJson<{ success: boolean; job: OfficeJobPost; applicants: JobApplication[] }>(
    `/api/service-corps/jobs/${encodeURIComponent(jobId)}/applicants`,
    { method: 'GET' }
  );
}

export async function updateApplicationStatus(
  applicationId: string,
  payload: {
    status: 'INTERVIEW_INVITED' | 'HIRED' | 'REJECTED';
    note?: string;
    interviewDate?: string;
    interviewPlaceOrLink?: string;
  }
) {
  return apiJson<{ success: boolean; application: JobApplication; chatThreadId?: string }>(
    `/api/service-corps/applications/${encodeURIComponent(applicationId)}/status`,
    {
      method: 'POST',
      body: JSON.stringify(payload)
    }
  );
}

export async function reportOfficeJob(jobId: string, reason: string) {
  return apiJson<{ success: boolean; reportId: string; message: string }>(
    `/api/service-corps/jobs/${encodeURIComponent(jobId)}/report`,
    {
      method: 'POST',
      body: JSON.stringify({ reason })
    }
  );
}

// ============================================================================
// ALERTS
// ============================================================================
export async function fetchServiceCorpsAlerts() {
  return apiJson<{ success: boolean; alerts: ServiceCorpsAlert[] }>('/api/service-corps/alerts', { method: 'GET' });
}
