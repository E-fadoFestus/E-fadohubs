import React, { useState, useRef } from 'react';
import {
  Camera,
  CheckCircle2,
  Phone,
  Sparkles,
  User as UserIcon,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { UserProfile } from '../types';

interface CompleteProfileModalProps {
  isOpen: boolean;
  user: UserProfile;
  pendingDestinationLabel?: string | null;
  onSave: (data: { displayName: string; phoneNumber: string; photoURL: string }) => Promise<void>;
}

const AVATAR_PRESETS = [
  'https://api.dicebear.com/7.x/initials/svg?seed=EF&backgroundColor=f59e0b',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=EfadoOne&backgroundColor=1e293b',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=EfadoTwo&backgroundColor=0f172a',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=EfadoThree&backgroundColor=312e81'
];

export const CompleteProfileModal: React.FC<CompleteProfileModalProps> = ({
  isOpen,
  user,
  pendingDestinationLabel,
  onSave
}) => {
  const [displayName, setDisplayName] = useState(
    user.fullName || user.displayName || user.email?.split('@')[0] || ''
  );
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');
  const [photoURL, setPhotoURL] = useState(user.photoURL || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Please pick a photo smaller than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setPhotoURL(canvas.toDataURL('image/jpeg', 0.82));
          setError(null);
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = displayName.trim();
    const cleanPhone = phoneNumber.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.replace(/[^0-9+]/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        displayName: cleanName,
        phoneNumber: cleanPhone,
        photoURL: photoURL.trim()
      });
    } catch (err: any) {
      setError(err?.message || 'Could not save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      id="complete-profile-modal"
      className="fixed inset-0 z-[1050] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-fadeIn"
    >
      <div className="relative w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl text-white">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              First-Time Setup
            </span>
            <h2 className="text-xl font-black text-white mt-0.5">Complete Your Profile</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Confirm your details once to unlock your EFADO ID &amp; wallet.
            </p>
          </div>
          {user.efadoId && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[10px] font-mono font-bold text-amber-300 shrink-0">
              {user.efadoId}
            </span>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Photo Picker */}
          <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-950/80 border border-white/10">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-slate-800 border border-amber-400/40 shrink-0 flex items-center justify-center">
              {photoURL ? (
                <img src={photoURL} alt="Profile preview" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-200 mb-1.5">Profile Photo</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-amber-400" />
                  <span>Upload</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <div className="flex items-center gap-1">
                  {AVATAR_PRESETS.map((preset, i) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPhotoURL(preset)}
                      title={`Preset ${i + 1}`}
                      className={`w-6 h-6 rounded-full overflow-hidden border transition-all cursor-pointer ${
                        photoURL === preset ? 'border-amber-400 scale-110' : 'border-white/20 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img src={preset} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <UserIcon className="w-3 h-3 text-cyan-400" />
              Full Name
            </label>
            <input
              id="complete-profile-name"
              type="text"
              required
              placeholder="Enter your full name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-white/10 rounded-xl text-sm font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-emerald-400" />
              Phone Number
            </label>
            <input
              id="complete-profile-phone"
              type="tel"
              required
              placeholder="e.g. 08012345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-white/10 rounded-xl text-sm font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Submit */}
          <button
            id="complete-profile-save-btn"
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 transition-all active:scale-95 cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {saving
                ? 'Saving Profile...'
                : pendingDestinationLabel === 'EFADO CBT - JAMB, Post-UTME'
                  ? `Save & Continue to ${pendingDestinationLabel}`
                  : 'Save & Go to Dashboard'}
            </span>
            {!saving && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
};
