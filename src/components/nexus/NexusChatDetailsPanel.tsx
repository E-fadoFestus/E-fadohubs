import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  BellOff,
  Copy,
  FileText,
  Fingerprint,
  Image as ImageIcon,
  Link2,
  Lock,
  Palette,
  Pin,
  Shield,
  Upload,
  Vote,
  X,
} from 'lucide-react';
import {
  NEXUS_CHAT_THEMES,
  NEXUS_PREMIUM_WALLPAPERS,
  getAvatarGradient,
  getInitials,
} from './nexusChatTheme';

interface NexusChatDetailsPanelProps {
  open: boolean;
  onClose: () => void;
  room: { id: string; name: string; kind: string; rules?: string };
  messages: any[];
  mediaItems: any[];
  pref: Record<string, any>;
  activeThemeId: string;
  activeWallpaperId: string;
  customWallpaperUrl?: string;
  secretChatEnabled: boolean;
  disappearingHours: number;
  darkMode: boolean;
  isVerifiedRoom?: boolean;
  onUpdatePref: (patch: Record<string, any>) => void;
  onChangeTheme: (themeId: string) => void;
  onChangeWallpaper: (wallpaperId: string) => void;
  onUploadCustomWallpaper: (dataUrl: string) => void;
  onToggleSecretChat: (enabled: boolean) => void;
  onChangeDisappearing: (hours: number) => void;
  onOpenProfileModal: () => void;
  onFeedback: (msg: string) => void;
}

type DetailTab = 'MEDIA' | 'FILES' | 'LINKS' | 'POLLS' | 'PINNED' | 'STYLE';

export const NexusChatDetailsPanel: React.FC<NexusChatDetailsPanelProps> = ({
  open,
  onClose,
  room,
  messages,
  mediaItems,
  pref,
  activeThemeId,
  activeWallpaperId,
  customWallpaperUrl,
  secretChatEnabled,
  disappearingHours,
  darkMode,
  isVerifiedRoom,
  onUpdatePref,
  onChangeTheme,
  onChangeWallpaper,
  onUploadCustomWallpaper,
  onToggleSecretChat,
  onChangeDisappearing,
  onOpenProfileModal,
  onFeedback,
}) => {
  const [tab, setTab] = useState<DetailTab>('STYLE');
  const [pinDraft, setPinDraft] = useState('');

  const { photosVideos, files, links, polls, pinnedMsgs } = useMemo(() => {
    const pv: any[] = [];
    const fl: any[] = [];
    const lk: Array<{ id: string; url: string; sender: string }> = [];
    const pl: any[] = [];
    const pn: any[] = [];
    for (const m of messages) {
      if (m.msgType === 'image' || m.msgType === 'video' || m.msgType === 'circle_video') pv.push(m);
      if (m.msgType === 'file') fl.push(m);
      if (m.poll || m.msgType === 'poll') pl.push(m);
      if (m.pinned || (Array.isArray(m.starredBy) && m.starredBy.length > 0)) pn.push(m);
      const urlMatches = String(m.content || '').match(/https?:\/\/[^\s)]+/gi);
      if (urlMatches) {
        for (const u of urlMatches) {
          lk.push({ id: `${m.id}-${u}`, url: u, sender: m.senderName || 'Member' });
        }
      }
    }
    return { photosVideos: pv, files: fl, links: lk.slice(-30), polls: pl, pinnedMsgs: pn };
  }, [messages]);

  if (!open) return null;

  const surface = darkMode
    ? 'bg-[#0B1628]/95 text-white border-white/10'
    : 'bg-white/95 text-slate-900 border-emerald-900/10';
  const muted = darkMode ? 'text-slate-300' : 'text-slate-600';
  const subtleBox = darkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200';

  const handleBiometricVerify = async () => {
    if (typeof window === 'undefined' || !window.PublicKeyCredential) {
      onFeedback('Device fingerprint lock is not supported in this browser. Use a 4-digit Chat PIN below.');
      return;
    }
    try {
      const available = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (available) {
        onUpdatePref({ biometricLock: !pref.biometricLock });
        onFeedback(!pref.biometricLock ? 'Fingerprint Chat Lock enabled on this device.' : 'Fingerprint Chat Lock turned off.');
      } else {
        onFeedback('No fingerprint sensor detected. You can protect this chat with a 4-digit PIN.');
      }
    } catch {
      onFeedback('Could not check biometric sensor. Use a 4-digit Chat PIN instead.');
    }
  };

  return (
    <aside
      className={`w-full xl:w-[310px] shrink-0 rounded-2xl border backdrop-blur-md shadow-xl flex flex-col max-h-[760px] overflow-hidden ${surface}`}
    >
      {/* Header */}
      <div className={`px-4 py-3 border-b flex items-center justify-between ${darkMode ? 'border-white/10' : 'border-slate-100'}`}>
        <span className="text-sm font-bold">Chat details</span>
        <button
          type="button"
          onClick={onClose}
          className={`p-1.5 rounded-lg cursor-pointer ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
          aria-label="Close details panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Room Hero */}
        <div className="text-center space-y-2">
          <div
            className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-br ${getAvatarGradient(room.id)} text-white flex items-center justify-center text-xl font-bold ring-4 ring-emerald-500/25 shadow-md`}
          >
            {getInitials(room.name)}
          </div>
          <div>
            <p className="text-sm font-bold inline-flex items-center gap-1 justify-center">
              <span>{room.name}</span>
              {isVerifiedRoom && <BadgeCheck className="w-4 h-4 text-sky-500" />}
            </p>
            <p className={`text-xs ${muted}`}>{room.kind}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => onUpdatePref({ pinned: !pref.pinned })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                pref.pinned ? 'bg-[#1E7A46] text-white' : darkMode ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-800'
              }`}
            >
              <Pin className="w-3.5 h-3.5" />
              <span>{pref.pinned ? 'Pinned' : 'Pin'}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdatePref({ muted: !pref.muted })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                pref.muted ? 'bg-[#0F4C8C] text-white' : darkMode ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-800'
              }`}
            >
              <BellOff className="w-3.5 h-3.5" />
              <span>{pref.muted ? 'Muted' : 'Mute'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenProfileModal}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                darkMode ? 'bg-white/10 text-white' : 'bg-emerald-50 text-[#0A4D2E]'
              }`}
            >
              <span>Profile / QR</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className={`grid grid-cols-3 gap-1 p-1 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
          {(
            [
              { id: 'STYLE', label: 'Style' },
              { id: 'MEDIA', label: `Media (${photosVideos.length || mediaItems.length})` },
              { id: 'FILES', label: `Files (${files.length})` },
              { id: 'LINKS', label: `Links (${links.length})` },
              { id: 'POLLS', label: `Polls (${polls.length})` },
              { id: 'PINNED', label: `Saved (${pinnedMsgs.length})` },
            ] as Array<{ id: DetailTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold cursor-pointer truncate ${
                tab === t.id
                  ? 'bg-[#0A4D2E] text-white shadow-sm'
                  : darkMode
                    ? 'text-slate-300 hover:bg-white/10'
                    : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'STYLE' && (
          <div className="space-y-4 text-xs">
            {/* Per-Chat Color Theme */}
            <div className="space-y-2">
              <p className="font-bold inline-flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-emerald-500" />
                Chat Theme
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {NEXUS_CHAT_THEMES.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => onChangeTheme(th.id)}
                    className={`p-2 rounded-lg border text-left flex items-center gap-2 cursor-pointer transition-all ${
                      activeThemeId === th.id
                        ? 'border-emerald-500 ring-1 ring-emerald-500'
                        : darkMode
                          ? 'border-white/10 hover:bg-white/5'
                          : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: th.accentHex }} />
                    <span className="truncate font-semibold">{th.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 12 Premium Wallpapers + Custom Upload */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold inline-flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                  12 Wallpapers
                </p>
                <label className="text-[11px] font-bold text-emerald-600 hover:underline cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const result = String(reader.result || '');
                        if (result) onUploadCustomWallpaper(result);
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {NEXUS_PREMIUM_WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onChangeWallpaper(wp.id)}
                    className={`p-1.5 rounded-lg border text-left flex items-center gap-2 cursor-pointer ${
                      activeWallpaperId === wp.id && !customWallpaperUrl
                        ? 'border-emerald-500 ring-1 ring-emerald-500'
                        : darkMode
                          ? 'border-white/10 hover:bg-white/5'
                          : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-md shrink-0 border border-black/10" style={{ background: wp.swatch }} />
                    <span className="truncate text-[11px] font-semibold">{wp.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Secret Chat / Self-Destruct */}
            <div className={`p-3 rounded-xl border space-y-2 ${subtleBox}`}>
              <p className="font-bold inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                Secret Chat &amp; Self-Destruct
              </p>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className={muted}>Screenshot shield watermark</span>
                <input
                  type="checkbox"
                  checked={secretChatEnabled}
                  onChange={(e) => onToggleSecretChat(e.target.checked)}
                />
              </label>
              <div className="flex items-center justify-between gap-2">
                <span className={muted}>Self-destruct timer</span>
                <select
                  value={disappearingHours}
                  onChange={(e) => onChangeDisappearing(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-semibold"
                >
                  <option value={0}>Off</option>
                  <option value={1}>1 hour</option>
                  <option value={24}>24 hours</option>
                  <option value={168}>7 days</option>
                  <option value={2160}>90 days</option>
                </select>
              </div>
            </div>

            {/* Chat Lock + Fingerprint */}
            <div className={`p-3 rounded-xl border space-y-2 ${subtleBox}`}>
              <p className="font-bold inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                Chat Lock &amp; Fingerprint
              </p>
              <div className="flex gap-1.5">
                <input
                  type="password"
                  value={pinDraft}
                  onChange={(e) => setPinDraft(e.target.value)}
                  placeholder="4-digit PIN (empty clears)"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdatePref({ lockedPin: pinDraft.trim() });
                    setPinDraft('');
                    onFeedback(pinDraft.trim() ? 'Chat locked with PIN and moved to Hidden.' : 'Chat PIN cleared.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#0A4D2E] text-white text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
              <button
                type="button"
                onClick={() => void handleBiometricVerify()}
                className="w-full py-1.5 px-2.5 rounded-lg bg-[#0A1D4E] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Fingerprint className="w-3.5 h-3.5" />
                <span>{pref.biometricLock ? 'Fingerprint Lock ON' : 'Enable Fingerprint Lock'}</span>
              </button>
            </div>

            {/* Invite Link */}
            <div className={`p-3 rounded-xl border space-y-2 ${subtleBox}`}>
              <p className="font-bold">Room Invite Link</p>
              <button
                type="button"
                onClick={() => {
                  const link = `${window.location.origin}/hub/nexus-hub/connect?room=${room.id}`;
                  navigator.clipboard?.writeText(link).catch(() => {});
                  onFeedback('Invite link copied.');
                }}
                className="w-full py-1.5 rounded-lg bg-[#0F4C8C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Room Link</span>
              </button>
              <p className={`text-[11px] ${muted}`}>{room.rules || 'Be respectful. No spam or scams.'}</p>
            </div>
          </div>
        )}

        {tab === 'MEDIA' && (
          <div className="grid grid-cols-3 gap-1.5">
            {photosVideos.map((m) => (
              <a
                key={m.id}
                href={m.mediaUrl}
                target="_blank"
                rel="noreferrer"
                className="aspect-square rounded-lg overflow-hidden bg-slate-200 block border border-black/10"
              >
                {m.msgType === 'image' ? (
                  <img src={m.mediaUrl} alt="Shared media" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#0A1D4E] text-white text-[10px] font-bold">
                    VIDEO
                  </div>
                )}
              </a>
            ))}
            {photosVideos.length === 0 && (
              <p className={`col-span-3 text-xs text-center py-8 ${muted}`}>No photos or videos shared yet.</p>
            )}
          </div>
        )}

        {tab === 'FILES' && (
          <div className="space-y-2">
            {files.map((f) => (
              <a
                key={f.id}
                href={f.mediaUrl}
                download={f.fileName || 'efado-file'}
                className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs ${subtleBox}`}
              >
                <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate font-semibold">{f.fileName || f.content}</span>
              </a>
            ))}
            {files.length === 0 && <p className={`text-xs text-center py-8 ${muted}`}>No files shared yet.</p>}
          </div>
        )}

        {tab === 'LINKS' && (
          <div className="space-y-2">
            {links.map((lk) => (
              <a
                key={lk.id}
                href={lk.url}
                target="_blank"
                rel="noreferrer"
                className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs ${subtleBox}`}
              >
                <Link2 className="w-4 h-4 text-sky-600 shrink-0" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-sky-600">{lk.url}</p>
                  <p className={`text-[10px] ${muted}`}>{lk.sender}</p>
                </div>
              </a>
            ))}
            {links.length === 0 && <p className={`text-xs text-center py-8 ${muted}`}>No links shared yet.</p>}
          </div>
        )}

        {tab === 'POLLS' && (
          <div className="space-y-2">
            {polls.map((p) => (
              <div key={p.id} className={`p-2.5 rounded-xl border text-xs space-y-1 ${subtleBox}`}>
                <p className="font-bold inline-flex items-center gap-1.5">
                  <Vote className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{p.poll?.question || p.content}</span>
                </p>
                <p className={muted}>
                  {Array.isArray(p.poll?.options) ? `${p.poll.options.length} options` : 'Poll'}
                </p>
              </div>
            ))}
            {polls.length === 0 && <p className={`text-xs text-center py-8 ${muted}`}>No polls yet.</p>}
          </div>
        )}

        {tab === 'PINNED' && (
          <div className="space-y-2">
            {pinnedMsgs.map((pm) => (
              <div key={pm.id} className={`p-2.5 rounded-xl border text-xs space-y-1 ${subtleBox}`}>
                <p className="font-bold">{pm.senderName || 'Member'}</p>
                <p className={`line-clamp-3 ${muted}`}>{pm.content}</p>
              </div>
            ))}
            {pinnedMsgs.length === 0 && <p className={`text-xs text-center py-8 ${muted}`}>No starred or pinned messages yet.</p>}
          </div>
        )}
      </div>
    </aside>
  );
};
