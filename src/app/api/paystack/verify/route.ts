import { auth } from '../../../../lib/server-firestore.js';
import { centralPaymentAndAccessEngine } from '../../../../lib/central-payment-engine.js';

async function verifyLogic(reference: string, callerUid: string | null) {
  const cleanRef = String(reference || '').trim();
  if (!cleanRef) {
    return Response.json({ success: false, error: 'reference parameter is required' }, { status: 400 });
  }

  const result = await centralPaymentAndAccessEngine({
    reference: cleanRef,
    gateway: 'paystack',
    userId: callerUid || undefined,
  });

  // Security check: if caller is signed in and this is strictly another user's wallet deposit
  if (
    callerUid &&
    result.ok &&
    result.productType === 'WALLET_TOPUP' &&
    result.userId &&
    result.userId !== callerUid
  ) {
    return Response.json(
      { success: false, error: 'Unauthorized: Payment does not match signed-in user account' },
      { status: 403 }
    );
  }

  if (!result.ok) {
    const statusCode = result.status === 'NOT_PAID' ? 400 : result.transientError ? 502 : 400;
    return Response.json(
      {
        success: false,
        credited: false,
        status: result.status,
        reference: cleanRef,
        error: result.message,
        message: result.message,
      },
      { status: statusCode }
    );
  }

  return Response.json({
    success: true,
    credited: true,
    alreadyCredited: result.alreadyVerified,
    alreadyVerified: result.alreadyVerified,
    status: result.status,
    productType: result.productType,
    amount: result.amount,
    currency: result.currency || 'NGN',
    newBalance: result.newBalance,
    reference: result.reference,
    pin: result.pin,
    exam: result.exam,
    sector: result.sector,
    classCode: result.classCode,
    groupId: result.groupId,
    classLabel: result.classLabel,
    classTime: result.classTime,
    joinLink: result.joinLink,
    creditedPocket:
      result.productType === 'WALLET_TOPUP' && result.userId
        ? `wallets/${result.userId}/${result.currency || 'NGN'}/depositWallet`
        : undefined,
    message: result.message,
  });
}

async function resolveOptionalUid(req: Request): Promise<string | null> {
  const authHeader = req.headers.get('Authorization') || req.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split('Bearer ')[1]?.trim() : null;
  if (!token) return null;
  try {
    const decoded = await auth().verifyIdToken(token);
    return decoded?.uid || null;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  try {
    const userId = await resolveOptionalUid(req);
    const { searchParams } = new URL(req.url);
    const reference = (searchParams.get('reference') || searchParams.get('trxref') || '').trim();
    return await verifyLogic(reference, userId);
  } catch (error: any) {
    console.error('[Next.js Paystack Verify Error]:', error);
    return Response.json({ success: false, error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await resolveOptionalUid(req);
    const body = await req.json().catch(() => ({}));
    const reference = String(body?.reference || body?.trxref || '').trim();
    return await verifyLogic(reference, userId);
  } catch (error: any) {
    console.error('[Next.js Paystack Verify POST Error]:', error);
    return Response.json({ success: false, error: error.message || 'Server error' }, { status: 500 });
  }
}
