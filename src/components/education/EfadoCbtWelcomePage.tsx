import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  WifiOff,
  ArrowRight,
  ShoppingCart,
  LogIn,
  ShieldCheck,
  Headphones,
  Building2,
  Globe,
  MessageSquare,
  FileText,
  Scale,
  Phone,
  X,
  ExternalLink,
  UserCheck,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { OFFICE_ADDRESSES, PHONE_NUMBERS, SUPPORT_EMAILS } from '../../constants/businessProfile';
import type { UserProfile } from '../../types';

export interface EfadoCbtWelcomePageProps {
  user: UserProfile;
  isOnline: boolean;
  onContinue: () => void;
  onBuyPin: () => void;
  onLogin: () => void;
  onOpenSuperApp: () => void;
  onOpenNexusHub: () => void;
}

type InfoModalType = 'privacy' | 'terms' | 'contact' | null;

export const EfadoCbtWelcomePage: React.FC<EfadoCbtWelcomePageProps> = ({
  user,
  isOnline,
  onContinue,
  onBuyPin,
  onLogin,
  onOpenSuperApp,
  onOpenNexusHub,
}) => {
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const isSignedIn = Boolean(user?.uid && user.uid !== 'offline_jamb_student');

  return (
    <div
      className="fixed inset-0 z-[140] overflow-y-auto bg-gradient-to-b from-[#022C22] via-[#064E3B] to-[#022C22] text-white flex flex-col justify-between px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      role="main"
      aria-label="Welcome to EFADO CBT - JAMB, Post-UTME"
    >
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center py-2 space-y-5">
        {/* Top: Logo, App Name, Tagline */}
        <header className="text-center space-y-3">
          <div className="mx-auto w-20 h-20 sm:w-24 sm:h-24 rounded-3xl overflow-hidden border-2 border-[#F59E0B] shadow-2xl bg-[#022C22]">
            <img
              src="/efado_jamb_cbt_192.png"
              alt="EFADO CBT - JAMB, Post-UTME Logo"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
              EFADO CBT - JAMB, Post-UTME
            </h1>
            <p className="text-xs sm:text-sm font-bold text-[#FDE68A] leading-snug">
              JAMB, Post-UTME, Job CBT &amp; Interview Practice
            </p>
          </div>
        </header>

        {/* What this app does — 3 clear points */}
        <section
          aria-label="App Highlights"
          className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm p-4 space-y-3 shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-[#6EE7B7]" />
            </div>
            <p className="text-sm font-extrabold text-white">4800+ Questions</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-[#FDE68A]" />
            </div>
            <p className="text-sm font-extrabold text-white">
              Real CBT Timer and Real Exam Experience
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-400/20 border border-sky-300/30 flex items-center justify-center shrink-0">
              <WifiOff className="w-5 h-5 text-sky-200" />
            </div>
            <p className="text-sm font-extrabold text-white">
              Works Offline After First Setup
            </p>
          </div>
        </section>

        {/* Action Buttons: Continue / Buy PIN - 500 Naira / Login */}
        <section className="space-y-2.5">
          <button
            type="button"
            onClick={onContinue}
            className="w-full min-h-[48px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-[#022C22] text-sm sm:text-base font-black shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onBuyPin}
              className="min-h-[46px] px-3 py-3 rounded-2xl bg-white hover:bg-emerald-50 text-[#022C22] text-xs sm:text-sm font-black shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-[#059669] shrink-0" />
              <span>Buy PIN - 500 Naira</span>
            </button>

            <button
              type="button"
              onClick={isSignedIn ? onContinue : onLogin}
              className="min-h-[46px] px-3 py-3 rounded-2xl bg-[#065F46] hover:bg-[#047857] border border-white/25 text-white text-xs sm:text-sm font-black shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSignedIn ? (
                <>
                  <UserCheck className="w-4 h-4 text-[#FDE68A] shrink-0" />
                  <span className="truncate">{user.displayName || 'Account Active'}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 text-[#FDE68A] shrink-0" />
                  <span>Login</span>
                </>
              )}
            </button>
          </div>

          {!isOnline && (
            <p className="text-[11px] text-center font-bold text-[#FDE68A]">
              Offline detected — tap Continue to start offline CBT practice anytime.
            </p>
          )}
        </section>

        {/* Trust Section: Protected Orders / 24/7 Support / Physical Offices */}
        <section
          aria-label="Trust and Verification"
          className="grid grid-cols-3 gap-2 text-center"
        >
          <div className="rounded-xl bg-black/25 border border-white/10 p-2.5 flex flex-col items-center justify-center gap-1">
            <ShieldCheck className="w-4 h-4 text-[#6EE7B7]" />
            <span className="text-[11px] font-bold text-white leading-tight">
              Protected Orders
            </span>
          </div>
          <div className="rounded-xl bg-black/25 border border-white/10 p-2.5 flex flex-col items-center justify-center gap-1">
            <Headphones className="w-4 h-4 text-[#FDE68A]" />
            <span className="text-[11px] font-bold text-white leading-tight">
              24/7 Support
            </span>
          </div>
          <div className="rounded-xl bg-black/25 border border-white/10 p-2.5 flex flex-col items-center justify-center gap-1">
            <Building2 className="w-4 h-4 text-sky-300" />
            <span className="text-[11px] font-bold text-white leading-tight">
              Physical Offices
            </span>
          </div>
        </section>

        {/* Links: Open Full EFADO Super App / Open Nexus Hub / Privacy Policy / Terms / Contact */}
        <section className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenSuperApp}
              className="min-h-[42px] px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
              <span>Open Full EFADO Super App</span>
            </button>

            <button
              type="button"
              onClick={onOpenNexusHub}
              className="min-h-[42px] px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>Open Nexus Hub</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs font-bold text-emerald-100/90">
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="hover:text-[#FDE68A] underline underline-offset-4 cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('terms')}
              className="hover:text-[#FDE68A] underline underline-offset-4 cursor-pointer"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('contact')}
              className="hover:text-[#FDE68A] underline underline-offset-4 cursor-pointer"
            >
              Contact
            </button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-md mx-auto pt-3 border-t border-white/15 text-center">
        <p className="text-xs font-extrabold text-[#FDE68A] tracking-wide">
          EFADO Super App - One App For Everything
        </p>
      </footer>

      {/* Info Sheets for Privacy Policy / Terms / Contact */}
      {infoModal && (
        <div
          className="fixed inset-0 z-[150] bg-slate-950/80 backdrop-blur-sm p-4 flex items-center justify-center"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white text-slate-900 p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                {infoModal === 'privacy' && <FileText className="w-5 h-5 text-[#065F46]" />}
                {infoModal === 'terms' && <Scale className="w-5 h-5 text-[#065F46]" />}
                {infoModal === 'contact' && <Phone className="w-5 h-5 text-[#065F46]" />}
                <h2 className="text-base font-black text-[#022C22]">
                  {infoModal === 'privacy'
                    ? 'Privacy Policy'
                    : infoModal === 'terms'
                      ? 'Terms of Service'
                      : 'Contact & Physical Offices'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {infoModal === 'privacy' && (
              <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  <strong>EFADO CBT - JAMB, Post-UTME</strong> (package{' '}
                  <code className="font-mono font-bold">com.efado.jambcbt</code>) respects your privacy.
                </p>
                <p>
                  <strong>Data We Collect:</strong> Name, Phone Number, and Payment Reference via Paystack only for PIN delivery, activation, and account login across EFADO Super App.
                </p>
                <p>
                  <strong>Data We Do NOT Collect:</strong> We do NOT collect Location, Contacts, Files, or Photos.
                </p>
                <a
                  href="https://e-fado.com"
                  target={Capacitor.isNativePlatform() ? '_system' : '_blank'}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-black text-[#065F46] hover:underline"
                >
                  <span>Full Privacy Policy at e-fado.com</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {infoModal === 'terms' && (
              <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  Practice CBT questions and mock exams work offline once initially cached on your device.
                </p>
                <p>
                  Access PINs are sector-specific and issued via Paystack or authorized tutorial centres for device activation.
                </p>
                <p>
                  Your EFADO account lets you sign into both <strong>EFADO CBT - JAMB, Post-UTME</strong> and the full <strong>EFADO Super App</strong> at <span className="font-bold">e-fado.com</span>.
                </p>
              </div>
            )}

            {infoModal === 'contact' && (
              <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <div>
                  <p className="font-black text-[#022C22]">Support Email</p>
                  <p>{SUPPORT_EMAILS.EDUCATION}</p>
                </div>
                <div>
                  <p className="font-black text-[#022C22]">24/7 Support Lines</p>
                  <p>{PHONE_NUMBERS.CONTACT_1} · {PHONE_NUMBERS.CONTACT_2} · {PHONE_NUMBERS.CONTACT_3}</p>
                </div>
                <div>
                  <p className="font-black text-[#022C22]">Head Office</p>
                  <p>{OFFICE_ADDRESSES.HEAD_OFFICE}</p>
                </div>
                <div>
                  <p className="font-black text-[#022C22]">Branch Office</p>
                  <p className="whitespace-pre-line">{OFFICE_ADDRESSES.BRANCH_OFFICE}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-black cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
