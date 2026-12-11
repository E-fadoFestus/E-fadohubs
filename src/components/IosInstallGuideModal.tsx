import React from 'react';
import { motion } from 'motion/react';
import { X, Share2, Smartphone } from 'lucide-react';

interface IosInstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  appName?: string;
  iconUrl?: string;
  launchNote?: string;
}

export const IosInstallGuideModal: React.FC<IosInstallGuideModalProps> = ({
  isOpen,
  onClose,
  appName = 'EFADO Super App',
  iconUrl = '/efado_super_app_192.png',
  launchNote,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
        id="ios-install-backdrop"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', duration: 0.5 }}
        className="bg-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative z-10 overflow-hidden"
        id="ios-install-modal"
      >
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          id="ios-install-close"
          aria-label="Close iPhone install guide"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border border-white/20 bg-slate-950 shrink-0 flex items-center justify-center shadow-lg">
            {iconUrl ? (
              <img src={iconUrl} alt={appName} className="w-full h-full object-cover" />
            ) : (
              <Smartphone className="w-6 h-6 text-indigo-400" />
            )}
          </div>
          <div className="min-w-0 pr-6">
            <h3 className="text-lg font-black text-white tracking-tight leading-tight">
              Install {appName}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Add to your iPhone / iPad Home Screen in 3 quick taps
            </p>
          </div>
        </div>

        {/* Content / Steps */}
        <div className="space-y-5 text-left">
          <div className="flex gap-4 items-start">
            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-sm font-bold">
              1
            </div>
            <div>
              <p className="text-sm font-bold text-slate-200">Open in Safari browser</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Make sure you are viewing this page directly in Safari on your iPhone or iPad.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-sm font-bold">
              2
            </div>
            <div>
              <p className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                Tap the Share button <Share2 className="w-4 h-4 text-indigo-400 inline" />
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Look for the Share icon in Safari&apos;s bottom toolbar (iPhone) or top toolbar (iPad).
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-sm font-bold">
              3
            </div>
            <div>
              <p className="text-sm font-bold text-slate-200">Tap &ldquo;Add to Home Screen&rdquo;</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Scroll down, choose <strong className="text-indigo-400">&ldquo;Add to Home Screen&rdquo;</strong>, keep the name{' '}
                <strong className="text-white">{appName}</strong>, then tap <strong className="text-white">Add</strong>.
              </p>
            </div>
          </div>
        </div>

        {launchNote && (
          <div className="mt-5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-200 font-medium">
            {launchNote}
          </div>
        )}

        {/* Footer info */}
        <div className="mt-6 pt-5 border-t border-white/5 text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            Opens directly as its own Home Screen icon
          </p>
        </div>
      </motion.div>
    </div>
  );
};
