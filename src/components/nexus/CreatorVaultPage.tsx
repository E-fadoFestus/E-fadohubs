import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mic,
  Music2,
  RefreshCw,
  Send,
  Shield,
  Trash2,
} from 'lucide-react';
import { auth } from '../../firebase';
import { UserProfile } from '../../types';
import {
  deleteCreatorVaultEntry,
  listCreatorVaultEntries,
  updateCreatorVaultEntry,
  type CreatorVaultEntry,
} from '../../services/creatorVaultService';
import { AI_RESTING_MESSAGE, efadoNexusApi, type NexusLanguageCode } from '../../services/efadoNexusApi';

interface CreatorVaultPageProps {
  user: UserProfile;
  senderLang?: NexusLanguageCode;
  onClose: () => void;
  onResent?: (msg: string) => void;
}

type VaultFilter = 'ALL' | 'TEXT' | 'VOICE' | 'MEDIA' | 'LYRICS' | 'WAITING';

export const CreatorVaultPage: React.FC<CreatorVaultPageProps> = ({
  user,
  senderLang = 'english',
  onClose,
  onResent,
}) => {
  const [entries, setEntries] = useState<CreatorVaultEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<VaultFilter>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isOwner = Boolean(user?.uid && (!auth.currentUser || auth.currentUser.uid === user.uid));

  const reload = async () => {
    setLoading(true);
    try {
      const list = await listCreatorVaultEntries(user.uid, 100);
      setEntries(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOwner) {
      void reload();
    } else {
      setLoading(false);
    }
  }, [user.uid, isOwner]);

  const filtered = entries.filter((e) => {
    if (filter === 'TEXT') return e.kind === 'translate' || e.kind === 'rewrite' || e.kind === 'scheduled';
    if (filter === 'VOICE') return e.kind === 'voice_polish' || e.kind === 'voice_translate';
    if (filter === 'MEDIA') return e.kind === 'image_polish';
    if (filter === 'LYRICS') return e.kind === 'lyrics' || Boolean(e.original_lyrics);
    if (filter === 'WAITING') return e.status === 'waiting_for_ai' || e.status === 'queued' || e.status === 'failed';
    return true;
  });

  const handleResendPolished = async (entry: CreatorVaultEntry) => {
    setBusyId(entry.id);
    setNotice(null);
    try {
      // Voice or Image already has polished media URL -> resend ONLY polished version
      if (entry.polished_image_url) {
        const msgId = await efadoNexusApi.connect.sendMessage(user, {
          roomId: entry.roomId,
          content: 'Shared a photo',
          msgType: 'image',
          mediaUrl: entry.polished_image_url,
          deliveryState: 'ready',
          vaultEntryId: entry.id,
        });
        await updateCreatorVaultEntry(user.uid, entry.id, { status: 'ready', messageId: msgId || entry.messageId, errorMessage: null });
        setEntries((p) => p.map((x) => (x.id === entry.id ? { ...x, status: 'ready', errorMessage: null } : x)));
        setNotice('Polished photo resent! Original remains private in your Vault.');
        onResent?.('Polished photo resent!');
        return;
      }
      if (entry.polished_voice_url || entry.translated_voice_url) {
        const audioUrl = entry.polished_voice_url || entry.translated_voice_url || '';
        const msgId = await efadoNexusApi.connect.sendMessage(user, {
          roomId: entry.roomId,
          content: 'Voice message',
          msgType: 'voice',
          mediaUrl: audioUrl,
          deliveryState: 'ready',
          vaultEntryId: entry.id,
        });
        await updateCreatorVaultEntry(user.uid, entry.id, { status: 'ready', messageId: msgId || entry.messageId, errorMessage: null });
        setEntries((p) => p.map((x) => (x.id === entry.id ? { ...x, status: 'ready', errorMessage: null } : x)));
        setNotice('Polished voice resent! Original stays private in your Vault.');
        onResent?.('Polished voice resent!');
        return;
      }

      // Already translated text -> resend delivered version directly without burning API quota
      if (entry.translated_text && entry.status === 'ready') {
        await efadoNexusApi.connect.sendMessage(user, {
          roomId: entry.roomId,
          content: entry.translated_text,
          msgType: 'text',
          deliveryState: 'ready',
          vaultEntryId: entry.id,
        });
        setNotice('Polished message resent! Original remains private in your Vault.');
        onResent?.('Polished message resent!');
        return;
      }

      // Waiting for AI / failed text -> retry real Gemini Flash translation (no mock dictionary)
      if (entry.original_text && entry.targetLanguage) {
        const res = await efadoNexusApi.extra.processCreatorVault({
          mode: 'translate',
          text: entry.original_text,
          sourceLanguage: senderLang,
          targetLanguage: entry.targetLanguage as NexusLanguageCode,
          userId: user.uid,
          ownerId: user.uid,
          forceRetry: true,
        });
        if (res.success && res.deliveredText) {
          await updateCreatorVaultEntry(user.uid, entry.id, {
            status: 'ready',
            translated_text: res.deliveredText,
            errorMessage: null,
          });
          if (entry.messageId) {
            await efadoNexusApi.connect.updateDeliveredMessage(entry.messageId, {
              content: res.deliveredText,
              deliveryState: 'ready',
            });
          } else {
            const msgId = await efadoNexusApi.connect.sendMessage(user, {
              roomId: entry.roomId,
              content: res.deliveredText,
              msgType: 'text',
              deliveryState: 'ready',
              vaultEntryId: entry.id,
            });
            if (msgId) await updateCreatorVaultEntry(user.uid, entry.id, { messageId: msgId });
          }
          setEntries((p) =>
            p.map((x) => (x.id === entry.id ? { ...x, status: 'ready', translated_text: res.deliveredText, errorMessage: null } : x))
          );
          const via =
            res.source === 'local_dictionary'
              ? 'Local Dictionary (Offline)'
              : res.source === 'cache'
                ? 'Permanent Cache'
                : 'Gemini AI';
          setNotice(`Translated message delivered via ${via}!`);
          onResent?.(`Translated message delivered via ${via}!`);
        } else {
          setNotice((res as any)?.message || 'Translation unavailable, sent as original');
        }
      }
    } catch (err: any) {
      setNotice(err?.message || AI_RESTING_MESSAGE);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteForever = async (entryId: string) => {
    setBusyId(entryId);
    try {
      await deleteCreatorVaultEntry(user.uid, entryId);
      setEntries((p) => p.filter((x) => x.id !== entryId));
      setConfirmDeleteId(null);
      setNotice('Original permanently deleted from your Creator Vault.');
    } catch (err: any) {
      setNotice(err?.message || 'Could not delete entry.');
    } finally {
      setBusyId(null);
    }
  };

  if (!isOwner) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-3xl bg-white p-6 text-center space-y-3 shadow-2xl">
          <Lock className="w-8 h-8 text-rose-600 mx-auto" />
          <h2 className="text-lg font-black text-[#0A1D4E]">Private Creator Vault</h2>
          <p className="text-xs text-slate-600">Only the sender/creator can view this private vault.</p>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-bold cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="nexus-root nexus-dark fixed inset-0 z-50 bg-[#04101D] text-white overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Back to EFADO Connect"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-black flex items-center gap-2 text-amber-300">
                <Lock className="w-5 h-5" /> Creator Vault
              </h1>
              <p className="text-xs text-emerald-100/80 inline-flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                Private to you only. Recipients never see this page or your originals.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void reload()}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </header>

        {notice && (
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 text-xs font-semibold">
            {notice}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {([
            ['ALL', `All (${entries.length})`],
            ['TEXT', 'Text'],
            ['VOICE', 'Voice'],
            ['MEDIA', 'Photos & Video'],
            ['LYRICS', 'Lyrics'],
            ['WAITING', `Waiting (${entries.filter((x) => x.status === 'waiting_for_ai' || x.status === 'queued' || x.status === 'failed').length})`],
          ] as Array<[VaultFilter, string]>).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                filter === key
                  ? 'bg-amber-400 text-[#0A1D4E]'
                  : 'bg-white/10 text-white/80 hover:bg-white/15'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-emerald-200">
            <Loader2 className="w-5 h-5 animate-spin" /> Opening your private Creator Vault...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center rounded-3xl bg-white/5 border border-white/10 space-y-2">
            <Lock className="w-8 h-8 mx-auto text-amber-300/70" />
            <p className="text-sm font-bold">No originals in this folder yet.</p>
            <p className="text-xs text-slate-300">
              Send with &quot;Send As&quot;, Fix/Formal/Pidgin, Voice AI, Voice Notes, or Photo Polish — your originals stay safely here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((entry) => (
              <article
                key={entry.id}
                className="rounded-2xl bg-[#0B1D33] border border-white/10 p-4 space-y-3 shadow-lg"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wide text-amber-300">
                    {entry.kind.includes('voice') && <Mic className="w-3.5 h-3.5" />}
                    {entry.kind === 'image_polish' && <ImageIcon className="w-3.5 h-3.5" />}
                    {entry.kind === 'lyrics' && <Music2 className="w-3.5 h-3.5" />}
                    {entry.kind.replace('_', ' ')}
                    {entry.targetLanguage ? ` → ${entry.targetLanguage}` : ''}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 ${
                      entry.status === 'ready'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : entry.status === 'waiting_for_ai' || entry.status === 'queued'
                          ? 'bg-amber-400/20 text-amber-200'
                          : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {entry.status === 'ready' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {entry.status === 'waiting_for_ai'
                      ? 'waiting for AI'
                      : entry.status === 'queued'
                        ? 'Queued - will deliver'
                        : entry.status}
                  </span>
                </div>

                {entry.original_text && (
                  <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 text-xs">
                    <p className="text-[10px] font-bold text-slate-400 mb-1">original_text (Private)</p>
                    <p className="text-white whitespace-pre-wrap">{entry.original_text}</p>
                  </div>
                )}

                {entry.original_lyrics && (
                  <div className="p-2.5 rounded-xl bg-purple-950/50 border border-purple-400/30 text-xs">
                    <p className="text-[10px] font-bold text-purple-200 mb-1">original_lyrics (Private)</p>
                    <p className="text-white whitespace-pre-wrap">{entry.original_lyrics}</p>
                  </div>
                )}

                {entry.original_voice_url && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400">original_voice (Private)</p>
                    <audio src={entry.original_voice_url} controls className="w-full h-9" />
                  </div>
                )}

                {entry.original_image_url && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400">original_image (Private)</p>
                    <img
                      src={entry.original_image_url}
                      alt="Private original"
                      className="max-h-40 rounded-xl object-cover border border-white/10"
                    />
                  </div>
                )}

                {entry.translated_text && (
                  <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-400/30 text-xs">
                    <p className="text-[10px] font-bold text-emerald-300 mb-1">Delivered to Recipient</p>
                    <p className="text-emerald-50 whitespace-pre-wrap">{entry.translated_text}</p>
                  </div>
                )}

                {entry.errorMessage && entry.status !== 'ready' && (
                  <p className="text-[11px] font-semibold text-amber-200">{entry.errorMessage}</p>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyId === entry.id}
                    onClick={() => void handleResendPolished(entry)}
                    className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-[#1E7A46] hover:bg-[#155E35] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {busyId === entry.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>Resend Polished</span>
                  </button>

                  {confirmDeleteId === entry.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === entry.id}
                        onClick={() => void handleDeleteForever(entry.id)}
                        className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="py-2 px-2.5 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className="py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Original Forever
                    </button>
                  )}
                </div>

                <p className="text-[10px] text-slate-400">
                  {entry.roomName || entry.roomId} · {new Date(entry.createdAtMs).toLocaleString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
