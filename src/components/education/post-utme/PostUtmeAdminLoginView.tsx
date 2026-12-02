import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { postUtmeAdminApiFetch } from './postUtmeAdminApi';

interface PostUtmeAdminLoginViewProps {
  onAuthenticated: (payload: { adminEmail: string; token: string }) => void;
  onBackHome: () => void;
}

export const PostUtmeAdminLoginView: React.FC<PostUtmeAdminLoginViewProps> = ({
  onAuthenticated,
  onBackHome,
}) => {
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);
  const [locked, setLocked] = useState(false);
  const [lockoutRemainingSec, setLockoutRemainingSec] = useState(0);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSecretCode, setShowSecretCode] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const onAuthenticatedRef = useRef(onAuthenticated);
  onAuthenticatedRef.current = onAuthenticated;

  useEffect(() => {
    let active = true;
    const loadAuthStatus = async () => {
      try {
        const res = await postUtmeAdminApiFetch<{
          ok?: boolean;
          configured?: boolean;
          authenticated?: boolean;
          adminEmail?: string | null;
          locked?: boolean;
          lockoutRemainingSec?: number;
        }>('/api/post-utme-admin/auth-status');
        if (!active) return;
        if (res.ok && res.data) {
          setIsConfigured(res.data.configured !== false);
          if (res.data.locked) {
            setLocked(true);
            setLockoutRemainingSec(Number(res.data.lockoutRemainingSec || 900));
            setErrorMsg('Too many attempts. Try again later.');
          }
          if (res.data.authenticated && res.data.adminEmail) {
            onAuthenticatedRef.current({
              adminEmail: res.data.adminEmail,
              token: '',
            });
          }
        }
      } catch {
        // Keep login form ready
      } finally {
        if (active) setCheckingStatus(false);
      }
    };
    void loadAuthStatus();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!locked) return;
    const timer = setInterval(() => {
      setLockoutRemainingSec((prev) => {
        if (prev <= 1) {
          setLocked(false);
          setErrorMsg(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [locked]);

  const formatCountdown = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSubmitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) {
      setErrorMsg('Too many attempts. Try again later.');
      return;
    }

    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      const endpoint = isConfigured ? '/api/post-utme-admin/login' : '/api/post-utme-admin/setup';
      const res = await postUtmeAdminApiFetch<{
        ok?: boolean;
        adminEmail?: string;
        token?: string;
        locked?: boolean;
        remainingSec?: number;
        needsSetup?: boolean;
        message?: string;
      }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password,
          secretCode,
        }),
      });

      if (res.data?.needsSetup) {
        setIsConfigured(false);
        setInfoMsg('First-time setup required: set your Post-UTME Admin Email, Password, and Secret Admin Code.');
        return;
      }

      if (res.status === 429 || res.data?.locked) {
        setLocked(true);
        setLockoutRemainingSec(Number(res.data?.remainingSec || 900));
        setErrorMsg('Too many attempts. Try again later.');
        return;
      }

      if (!res.ok || !res.data?.ok || !res.data?.adminEmail) {
        if (res.data?.message) {
          setErrorMsg(res.data.message);
        } else if (res.status === 404 || res.status >= 500) {
          setErrorMsg(`Post-UTME Admin login service unreachable (HTTP ${res.status}). Check deployment API routing.`);
        } else {
          setErrorMsg('Invalid credentials.');
        }
        return;
      }

      onAuthenticated({
        adminEmail: res.data.adminEmail,
        token: res.data.token || '',
      });
    } catch {
      setErrorMsg('Network error while verifying Post-UTME Admin credentials. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071B12] text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white text-[#0A1D4E] rounded-3xl p-6 sm:p-8 shadow-2xl border border-emerald-200 space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600 hover:text-[#0A4D2E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="px-2.5 py-1 rounded-lg bg-[#0A4D2E] text-[#FDE047] text-[10px] font-black uppercase tracking-wider">
            Post-UTME Boss Control
          </span>
        </div>

        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-[#0A4D2E] text-[#FDE047] flex items-center justify-center mx-auto shadow-lg">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-[#0A1D4E]">
            {isConfigured ? 'EFADO Post-UTME Admin Login' : 'Configure Post-UTME Boss Control'}
          </h1>
          <p className="text-xs font-semibold text-slate-500">
            {isConfigured
              ? 'Restricted to EFADO Post-UTME Administrator (/post-utme-admin/login). Email, Password, and Secret Admin Code required.'
              : 'No server Post-UTME Admin credentials configured yet. Create your Admin Password and Secret Admin Code once.'}
          </p>
        </div>

        {checkingStatus ? (
          <div className="py-8 text-center text-sm font-bold text-slate-500">
            Verifying security status...
          </div>
        ) : (
          <form onSubmit={handleSubmitLogin} className="space-y-4">
            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <div>
                  <p>{errorMsg}</p>
                  {locked && lockoutRemainingSec > 0 && (
                    <p className="mt-1 font-mono text-[11px] text-rose-700">
                      Lock expires in {formatCountdown(lockoutRemainingSec)}
                    </p>
                  )}
                </div>
              </div>
            )}

            {infoMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                <span>{infoMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="efado226@gmail.com"
                  disabled={locked || submitting}
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                {isConfigured ? 'Password' : 'Create Password (min 8 chars)'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  disabled={locked || submitting}
                  required
                  autoComplete={isConfigured ? 'current-password' : 'new-password'}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                {isConfigured ? 'Secret Admin Code' : 'Create Secret Admin Code (min 4 chars)'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showSecretCode ? 'text' : 'password'}
                  value={secretCode}
                  onChange={(e) => setSecretCode(e.target.value)}
                  placeholder="Enter Secret Admin Code"
                  disabled={locked || submitting}
                  required
                  autoComplete="off"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E]"
                />
                <button
                  type="button"
                  onClick={() => setShowSecretCode((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle secret code visibility"
                >
                  {showSecretCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={locked || submitting}
              className="w-full py-3.5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-50 text-white font-black text-sm shadow-lg transition-all cursor-pointer"
            >
              {submitting
                ? 'VERIFYING...'
                : isConfigured
                ? 'LOGIN TO POST-UTME BOSS CONTROL'
                : 'SAVE & ENTER POST-UTME BOSS CONTROL'}
            </button>

            <p className="text-[11px] text-center font-semibold text-slate-500">
              3 failed attempts lock login automatically for 15 minutes.
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
