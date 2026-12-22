import React from 'react';
import { FileText, Shield, X } from 'lucide-react';

interface TermsPrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export const TermsPrivacyModal: React.FC<TermsPrivacyModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white text-slate-900 shadow-2xl border border-slate-200">
        <div className="sticky top-0 bg-[#0A4D2E] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="text-base font-black">EFADO Nexus Hub — Terms &amp; Privacy</h2>
              <p className="text-[11px] text-emerald-100">Simple one-page summary of your rights and data safety</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/15 cursor-pointer"
            aria-label="Close Terms and Privacy"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm leading-relaxed">
          <section className="space-y-1.5">
            <h3 className="font-black text-[#0A1D4E] inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#0A4D2E]" /> 1. Creator Vault Privacy
            </h3>
            <p className="text-slate-700 text-xs">
              Your original stays private with you. Recipient sees only the final polished or translated version.
              Your private originals (<code>original_text</code>, <code>original_voice</code>, <code>original_image</code>, and <code>original_lyrics</code>) are stored strictly under your own account ID (<code>users/{'{uid}'}/creator_vault</code>) and cannot be read by other users or recipients.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-black text-[#0A1D4E]">2. Free-Mode AI &amp; Generic Voice</h3>
            <p className="text-slate-700 text-xs">
              Translation, writing helpers, and Lyrics → Song run on free-tier Gemini Flash models and built-in offline tools (no custom voice cloning required). When the free daily limit is resting, messages queue safely and retry automatically after 5 minutes, 30 minutes, and on daily reset (Midnight Pacific Time).
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-black text-[#0A1D4E]">3. Data Backup &amp; Your Control</h3>
            <p className="text-slate-700 text-xs">
              Messages, Creator Vault entries, per-contact language preferences, and wallet transactions are backed up to Firebase Firestore. You can permanently erase all Vault originals using <strong>Delete My Vault</strong> or remove your account data using <strong>Delete Account</strong> in Settings at any time.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-black text-[#0A1D4E]">4. Payments, Wallet &amp; Seminar Time Lock</h3>
            <p className="text-slate-700 text-xs">
              Real-money deposits and payments are processed strictly on the live EFADO platform via Paystack using server-side environment keys — never faked in preview environments. Seminar access codes obey scheduled Time Lock windows to keep classes fair for all students.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-black text-[#0A1D4E]">5. Respectful Use &amp; Safety</h3>
            <p className="text-slate-700 text-xs">
              Do not send scams, illegal content, or harassment on EFADO Nexus Hub. Violations may result in account suspension. For questions or data removal assistance, contact EFADO support via <strong>www.e-fado.com</strong>.
            </p>
          </section>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-black cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
