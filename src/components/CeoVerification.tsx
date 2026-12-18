import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Lock, ChevronRight, X, AlertCircle } from 'lucide-react';
import { ceoApi } from '../lib/ceo-api';

interface CeoVerificationProps {
  onSuccess: () => void;
  onClose: () => void;
  email?: string;
}

export const CeoVerification: React.FC<CeoVerificationProps> = ({ onSuccess, onClose, email }) => {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    setErrorMessage(null);

    if (value && index < 5) {
      const nextInput = document.getElementById(`code-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = async () => {
    const enteredCode = code.join('');
    if (enteredCode.length < 6 || isVerifying) return;

    setIsVerifying(true);
    setErrorMessage(null);

    try {
      await ceoApi.verifySecurityCode({ code: enteredCode, email });
      onSuccess();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Invalid verification code');
      setCode(['', '', '', '', '', '']);
      document.getElementById('code-input-0')?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-blue-950/85 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.95, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-md bg-emerald-50 border-2 border-emerald-400 rounded-2xl overflow-hidden shadow-2xl relative text-slate-900"
      >
        <div className="bg-emerald-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-sky-200" />
            <h2 className="text-base font-bold uppercase tracking-wide">CEO Verification</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-emerald-100 hover:text-white rounded-lg hover:bg-emerald-600 transition-colors cursor-pointer"
            aria-label="Close verification"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-center">
          <p className="text-slate-700 text-sm font-medium">
            Enter your 6-digit executive security code to proceed to the CEO Portal.
          </p>

          <div className="flex justify-center gap-2.5">
            {code.map((digit, i) => (
              <input
                key={i}
                id={`code-input-${i}`}
                type="password"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`w-11 h-14 bg-white border-2 rounded-xl text-center text-xl font-bold text-slate-900 focus:outline-none transition-colors ${
                  errorMessage
                    ? 'border-rose-500 text-rose-700'
                    : 'border-emerald-300 focus:border-purple-600'
                }`}
                autoFocus={i === 0}
              />
            ))}
          </div>

          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex items-center justify-center gap-2 text-rose-700 text-xs font-bold bg-rose-100 border border-rose-300 rounded-xl py-2 px-3"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={handleVerify}
            disabled={code.join('').length < 6 || isVerifying}
            className="w-full py-3.5 min-h-[44px] bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            {isVerifying ? (
              <span>Verifying...</span>
            ) : (
              <>
                <span>Verify Identity</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 text-emerald-800">
            <Lock className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold">Server-Verified Executive Session</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
