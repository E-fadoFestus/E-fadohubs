import React, { useEffect, useState } from 'react';
import { ShieldCheck, Lock, KeyRound, Mail, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { ceoApi } from '../lib/ceo-api';
import { Efado3DLogo } from './Efado3DLogo';

interface CeoLoginPanelProps {
  defaultEmail?: string;
  onUnlock: (email: string) => void;
  onClose: () => void;
}

export const CeoLoginPanel: React.FC<CeoLoginPanelProps> = ({
  defaultEmail = '',
  onUnlock,
  onClose,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    if (defaultEmail && !email) {
      setEmail(defaultEmail);
    }
  }, [defaultEmail]);

  useEffect(() => {
    let active = true;
    ceoApi
      .getAuthStatus()
      .then((res) => {
        if (!active) return;
        setNeedsSetup(Boolean(res.requiresPasswordSetup));
      })
      .catch(() => {
        // Fallback to standard login UI if network check lags
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusNote(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Enter your authorized executive email.');
      return;
    }

    if (needsSetup) {
      if (password.length < 8) {
        setError('Executive password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!/^\d{6}$/.test(secretCode.trim())) {
        setError('Set a 6-digit numeric security code.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await ceoApi.setupCredentials({
          email: cleanEmail,
          password,
          secretCode: secretCode.trim(),
        });
        setStatusNote(res.message || 'Credentials saved. Entering CEO Portal...');
        onUnlock(res.email || cleanEmail);
      } catch (err: any) {
        setError(err?.message || 'Unable to initialize credentials.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password || !/^\d{6}$/.test(secretCode.trim())) {
      setError('Enter your password and 6-digit security code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await ceoApi.login({
        email: cleanEmail,
        password,
        secretCode: secretCode.trim(),
      });
      onUnlock(res.email || cleanEmail);
    } catch (err: any) {
      if (err?.data?.requiresPasswordSetup) {
        setNeedsSetup(true);
        setError('First-time CEO security setup required before signing in.');
      } else {
        setError(err?.message || 'Invalid CEO credentials. Access denied.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-950 via-blue-800 to-sky-400 flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] bg-purple-700 hover:bg-purple-600 text-white rounded-xl text-xs font-bold shadow-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-950/60 border border-sky-300/40 text-sky-100 text-xs font-semibold">
            <Lock className="w-3.5 h-3.5 text-emerald-300" />
            Verified Server Auth
          </span>
        </div>

        {/* Green Executive Login Card */}
        <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl shadow-2xl overflow-hidden text-slate-900">
          {/* Card Header Banner */}
          <div className="bg-emerald-700 text-white px-6 py-5 border-b border-emerald-600 flex items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-sky-200 shrink-0" />
                <h1 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                  {needsSetup ? 'CEO Security Setup' : 'CEO Portal Login'}
                </h1>
              </div>
              <p className="text-xs text-emerald-100">
                {needsSetup
                  ? 'Initialize your encrypted executive password & 6-digit code'
                  : 'Sign in to access EFADO Executive Operations & Treasury'}
              </p>
            </div>
            <div className="shrink-0 hidden sm:block">
              <Efado3DLogo size="sm" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {checkingStatus && (
              <div className="p-3 bg-sky-100 border border-sky-300 rounded-xl text-blue-900 text-xs font-medium">
                Checking executive security status...
              </div>
            )}

            {error && (
              <div className="p-3.5 bg-rose-100 border border-rose-300 rounded-xl text-rose-900 text-xs font-semibold flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {statusNote && (
              <div className="p-3.5 bg-emerald-200 border border-emerald-400 rounded-xl text-emerald-950 text-xs font-semibold flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <span>{statusNote}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-emerald-950 uppercase tracking-wide">
                Executive Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-emerald-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="efado226@gmail.com"
                  className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white border border-emerald-300 rounded-xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-purple-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-emerald-950 uppercase tracking-wide">
                {needsSetup ? 'Create Password (min 8 chars)' : 'Executive Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-emerald-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-11 py-3 min-h-[44px] bg-white border border-emerald-300 rounded-xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-purple-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-700 hover:text-purple-700 p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-emerald-950 uppercase tracking-wide">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full px-4 py-3 min-h-[44px] bg-white border border-emerald-300 rounded-xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-purple-600"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-emerald-950 uppercase tracking-wide">
                6-Digit Security Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-emerald-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={secretCode}
                  onChange={(e) => setSecretCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white border border-emerald-300 rounded-xl text-base font-mono font-bold tracking-[0.35em] text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-purple-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || checkingStatus}
              className="w-full py-3.5 min-h-[46px] bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white rounded-xl font-bold text-sm tracking-wide shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {submitting
                  ? 'Verifying...'
                  : needsSetup
                  ? 'Save Credentials & Enter Portal'
                  : 'Sign In to CEO Portal'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-sky-100/90 font-medium">
          Authorized EFADO Executive Directorate • Encrypted Session Control
        </p>
      </div>
    </div>
  );
};
