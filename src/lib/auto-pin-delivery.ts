import { getServerTimestamp } from './server-firestore.js';
import { normalizeNigerianPhoneDigits } from '../constants/jambPinConfig.js';
import { EXAM_PAYMENT_LABELS, BANK_TRANSFER_DETAILS, type ExamPaymentType } from '../constants/paymentVoucherConfig.js';
import { normalizeNexusPhoneKey, sendPinToNexusChat } from './nexus-edu-connect-routes.js';

export interface AutoPinDeliveryParams {
  sectorLabel: string;
  exam: ExamPaymentType;
  pin: string;
  packageLabel: string;
  amountNgn: number;
  durationDays: number;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  reference: string;
  provider: 'PAYSTACK' | 'FLUTTERWAVE' | 'SQUAD';
  userUid?: string | null;
}

export interface AutoPinDeliveryResult {
  smsDelivered: boolean;
  emailDelivered: boolean;
  channels: Array<'sms' | 'email' | 'in_app'>;
}

function formatInternationalPhone(rawPhone: string): { e164: string; termiiPhone: string } | null {
  const trimmed = String(rawPhone || '').trim();
  const digits = normalizeNigerianPhoneDigits(trimmed);
  if (!digits || digits.length < 8) return null;

  if (digits.startsWith('234') && digits.length >= 13) {
    return { e164: `+${digits}`, termiiPhone: digits };
  }
  if (digits.startsWith('0') && digits.length === 11) {
    const intl = `234${digits.slice(1)}`;
    return { e164: `+${intl}`, termiiPhone: intl };
  }
  if (digits.length === 10 && /^[789]/.test(digits)) {
    const intl = `234${digits}`;
    return { e164: `+${intl}`, termiiPhone: intl };
  }
  const cleanDigits = trimmed.replace(/\D/g, '');
  if (cleanDigits.length >= 10) {
    return { e164: `+${cleanDigits}`, termiiPhone: cleanDigits };
  }
  return null;
}

export async function sendAutoPinNotifications(
  db: any,
  params: AutoPinDeliveryParams
): Promise<AutoPinDeliveryResult> {
  let smsDelivered = false;
  let emailDelivered = false;
  const channels: Array<'sms' | 'email' | 'in_app'> = [];
  const nowIso = new Date().toISOString();
  const examLabel = EXAM_PAYMENT_LABELS[params.exam] || params.sectorLabel;
  const expiryNote = `${params.durationDays} Day${params.durationDays > 1 ? 's' : ''} from activation`;

  const smsMessage = `EFADO ${params.sectorLabel}: Your PIN is ${params.pin}. Plan: ${params.packageLabel} (${expiryNote}). Open EFADO app, tap Activate Now. Do not share.`;
  const emailSubject = `Your EFADO ${params.sectorLabel} PIN: ${params.pin}`;
  const emailText = [
    `Hello ${params.buyerName || 'Student'},`,
    '',
    `Your payment of NGN ${Number(params.amountNgn || 0).toLocaleString()} (${params.provider}) has been verified!`,
    '',
    `Exam / Sector: ${params.sectorLabel} (${examLabel})`,
    `Plan: ${params.packageLabel} (${expiryNote})`,
    `Your Official PIN: ${params.pin}`,
    `Reference: ${params.reference}`,
    '',
    `How to activate:`,
    `1. Open https://www.e-fado.com and select ${params.sectorLabel}`,
    `2. Enter Name: ${params.buyerName}, Phone: ${params.buyerPhone}, PIN: ${params.pin}`,
    `3. Click Verify & Start (Internet is needed once to activate; 100% offline afterwards).`,
    '',
    `One PIN = One Sector = One Device = ${expiryNote}.`,
    `Support: ${BANK_TRANSFER_DETAILS.proofEmail}`,
  ].join('\n');

  // 1. Real SMS Delivery via Termii or Twilio (when configured)
  const formattedPhone = formatInternationalPhone(params.buyerPhone);
  if (formattedPhone) {
    const termiiKey = String(process.env.TERMII_API_KEY || '').trim();
    const termiiSender = String(process.env.TERMII_SENDER_ID || 'EFADO').trim();
    const twilioSid = String(process.env.TWILIO_ACCOUNT_SID || '').trim();
    const twilioToken = String(process.env.TWILIO_AUTH_TOKEN || '').trim();
    const twilioFrom = String(process.env.TWILIO_FROM_NUMBER || '').trim();

    if (termiiKey) {
      try {
        const res = await fetch('https://api.ng.termii.com/api/sms/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: formattedPhone.termiiPhone,
            from: termiiSender,
            sms: smsMessage,
            type: 'plain',
            channel: 'generic',
            api_key: termiiKey,
          }),
        });
        if (res.ok) {
          smsDelivered = true;
          channels.push('sms');
        }
      } catch (err) {
        console.warn('[AutoPIN Termii SMS Notice]:', (err as any)?.message || err);
      }
    } else if (twilioSid && twilioToken && twilioFrom) {
      try {
        const authBasic = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
        const body = new URLSearchParams({
          To: formattedPhone.e164,
          From: twilioFrom,
          Body: smsMessage,
        });
        const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authBasic}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        });
        if (res.ok) {
          smsDelivered = true;
          channels.push('sms');
        }
      } catch (err) {
        console.warn('[AutoPIN Twilio SMS Notice]:', (err as any)?.message || err);
      }
    }
  }

  // 2. Real Email Delivery via Resend or SendGrid (when configured and email is a real address)
  const cleanEmail = String(params.buyerEmail || '').trim().toLowerCase();
  const isRealEmail =
    cleanEmail.includes('@') &&
    !cleanEmail.endsWith('@buyer.e-fado.com') &&
    !cleanEmail.endsWith('.e-fado.com');

  if (isRealEmail) {
    const resendKey = String(process.env.RESEND_API_KEY || '').trim();
    const sendgridKey = String(process.env.SENDGRID_API_KEY || '').trim();
    const fromEmail = String(process.env.RESEND_FROM_EMAIL || process.env.OTP_FROM_EMAIL || 'EFADO CBT <noreply@e-fado.com>').trim();

    if (resendKey) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [cleanEmail],
            reply_to: BANK_TRANSFER_DETAILS.proofEmail,
            subject: emailSubject,
            text: emailText,
          }),
        });
        if (res.ok) {
          emailDelivered = true;
          channels.push('email');
        }
      } catch (err) {
        console.warn('[AutoPIN Resend Email Notice]:', (err as any)?.message || err);
      }
    } else if (sendgridKey) {
      try {
        const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${sendgridKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: cleanEmail }] }],
            from: { email: BANK_TRANSFER_DETAILS.proofEmail, name: 'EFADO CBT' },
            subject: emailSubject,
            content: [{ type: 'text/plain', value: emailText }],
          }),
        });
        if (res.ok) {
          emailDelivered = true;
          channels.push('email');
        }
      } catch (err) {
        console.warn('[AutoPIN SendGrid Email Notice]:', (err as any)?.message || err);
      }
    }
  }

  // 3. Always record in-app EFADO Notification & internal EFADO mailbox if present
  try {
    const phoneDigits = normalizeNigerianPhoneDigits(params.buyerPhone || '');
    await db.collection('efado_notifications').add({
      id: `notif_autopin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: params.userUid || (phoneDigits ? `phone:${phoneDigits}` : `ref:${params.reference}`),
      type: 'AUTO_PIN_ISSUED',
      title: `${params.sectorLabel} PIN Ready: ${params.pin}`,
      message: smsMessage,
      pinCode: params.pin,
      exam: params.exam,
      paymentId: params.reference,
      isRead: false,
      link: '/education',
      createdAt: nowIso,
    });
    channels.push('in_app');
  } catch {
    // Non-fatal
  }

  // 3B. Automatically deliver CBT PIN into EFADO Nexus Hub Chat (non-blocking additive hook)
  try {
    const rawBuyerPhone = String(params.buyerPhone || '').trim();
    if (
      !params.sectorLabel.toLowerCase().includes('offline connect') &&
      rawBuyerPhone &&
      !rawBuyerPhone.includes('*') &&
      normalizeNexusPhoneKey(rawBuyerPhone)
    ) {
      await sendPinToNexusChat(db, {
        phone: rawBuyerPhone,
        email: params.buyerEmail,
        name: params.buyerName,
        sector: params.exam || params.sectorLabel,
        pin: params.pin,
        uid: params.userUid || null,
        source: `AUTO_PIN_${params.provider}`,
      }).catch(() => {});
    }
  } catch {
    // Non-fatal
  }

  if (isRealEmail || params.userUid) {
    try {
      let accDocs: any[] = [];
      if (params.userUid) {
        const snap = await db.collection('email_accounts').where('userId', '==', params.userUid).limit(2).get();
        accDocs = snap.docs || [];
      }
      if (accDocs.length === 0 && isRealEmail) {
        const snap = await db.collection('email_accounts').where('emailAddress', '==', cleanEmail).limit(2).get();
        accDocs = snap.docs || [];
      }
      for (const accDoc of accDocs) {
        await db.collection('email_messages').add({
          accountId: accDoc.id,
          sender: BANK_TRANSFER_DETAILS.proofEmail,
          recipients: [accDoc.data()?.emailAddress || cleanEmail],
          subject: emailSubject,
          content: emailText,
          folder: 'inbox',
          isRead: false,
          hasAttachments: false,
          timestamp: getServerTimestamp(),
        });
        emailDelivered = true;
      }
    } catch {
      // Non-fatal
    }
  }

  return { smsDelivered, emailDelivered, channels };
}

export async function syncStoreVoucherOnPinActivate(
  db: any,
  params: {
    pin: string;
    pinData: any;
    name: string;
    phoneRaw: string;
    maskedPhone: string;
    deviceId: string;
    activatedAt: string;
    expiresAt: string;
  }
): Promise<void> {
  try {
    const voucherDocId = String(params.pinData?.voucherCode || params.pin || '').trim().toUpperCase();
    if (!voucherDocId) return;
    if (params.pinData?.source !== 'VOUCHER' && params.pinData?.voucherType !== 'STORE') return;

    const vRef = db.collection('vouchers').doc(voucherDocId);
    const vSnap = await vRef.get();
    const exists = vSnap && (typeof vSnap.exists === 'function' ? vSnap.exists() : Boolean(vSnap.exists));
    if (!exists) return;

    await vRef.update({
      status: 'USED',
      usedAt: params.activatedAt,
      usedByName: params.name,
      usedByPhone: params.phoneRaw || params.maskedPhone,
      usedByPhoneMasked: params.maskedPhone,
      usedDeviceId: params.deviceId,
      issuedPin: params.pin,
      expiresAt: params.expiresAt,
    });
  } catch {
    // Non-fatal background sync
  }
}
