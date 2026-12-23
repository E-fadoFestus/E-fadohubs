import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Eye,
  FileText,
  Hand,
  Megaphone,
  MessageCircle,
  Mic,
  MicOff,
  Paperclip,
  Pin,
  Plus,
  Radio,
  Send,
  Shield,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { db, collection, limit, onSnapshot, query, where } from '../../firebase';
import { UserProfile } from '../../types';
import { efadoNexusApi, startEfadoWebRtcSession } from '../../services/efadoNexusApi';
import {
  NEXUS_BTN_DARK,
  NEXUS_BTN_GREEN,
  NEXUS_BTN_PRIMARY,
  NEXUS_BTN_SHADOW,
  NEXUS_HEADING_CLASS,
  fileToSafeDataUrl,
  formatRelativeTime,
} from './nexusTypes';

interface EfadoAssemblyPageProps {
  user: UserProfile;
  onBack: () => void;
}

const TOPICS = ['All', 'General', 'Business', 'Tech', 'Faith & Family', 'Local'];

export const EfadoAssemblyPage: React.FC<EfadoAssemblyPageProps> = ({ user, onBack }) => {
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [messages, setMessages] = useState<any[]>([]);
  const [topicFilter, setTopicFilter] = useState('All');

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newKind, setNewKind] = useState<'channel' | 'group' | 'broadcast'>('channel');
  const [newCap, setNewCap] = useState(1000000);
  const [newBroadcastOnly, setNewBroadcastOnly] = useState(true);
  const [newTopic, setNewTopic] = useState('General');
  const [showCreateBox, setShowCreateBox] = useState(false);

  // Broadcast to ALL Channels modal
  const [showBroadcastAll, setShowBroadcastAll] = useState(false);
  const [broadcastAllText, setBroadcastAllText] = useState('');

  // Composer state
  const [msgText, setMsgText] = useState('');
  const [msgKind, setMsgKind] = useState<'announcement' | 'message' | 'poll'>('announcement');
  const [msgTopic, setMsgTopic] = useState('General');
  const [silentPost, setSilentPost] = useState(false);
  const [scheduledFor, setScheduledFor] = useState('');
  const [pollOpt1, setPollOpt1] = useState('');
  const [pollOpt2, setPollOpt2] = useState('');
  const [slowMode, setSlowMode] = useState(0);
  const [autoReplyText, setAutoReplyText] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  // Audio Streaming / Podcast Live Room
  const [podcastTitle, setPodcastTitle] = useState('');
  const [activePodcastId, setActivePodcastId] = useState<string | null>(null);
  const [podcastRole, setPodcastRole] = useState<'host' | 'viewer'>('host');
  const [podcastStatus, setPodcastStatus] = useState('idle');
  const [podcastMuted, setPodcastMuted] = useState(false);
  const [recordPodcastConsent, setRecordPodcastConsent] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [endedPodcast, setEndedPodcast] = useState<{ liveId: string; title: string; blob: Blob | null } | null>(null);
  const rtcRef = useRef<Awaited<ReturnType<typeof startEfadoWebRtcSession>> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(query(collection(db, 'gist_communities'), limit(60)), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setChannels(list);
      if (!selectedChannelId && list.length > 0) {
        setSelectedChannelId(list[0].id);
      }
    });
    return () => {
      unsub();
      rtcRef.current?.stop().catch(() => {});
    };
  }, [selectedChannelId]);

  useEffect(() => {
    if (!selectedChannelId) return;
    const unsub = onSnapshot(
      query(
        collection(db, 'nexus_assembly_messages'),
        where('channelId', '==', selectedChannelId),
        limit(100)
      ),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a: any, b: any) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
        setMessages(list);
      }
    );
    return () => unsub();
  }, [selectedChannelId]);

  const currentChannel = useMemo(
    () => channels.find((c) => c.id === selectedChannelId) || null,
    [channels, selectedChannelId]
  );

  const visibleMessages = useMemo(() => {
    if (topicFilter === 'All') return messages;
    return messages.filter((m) => (m.topic || 'General') === topicFilter);
  }, [messages, topicFilter]);

  useEffect(() => {
    if (currentChannel) {
      setSlowMode(Number(currentChannel.slowModeSeconds || 0));
      setAutoReplyText(String(currentChannel.autoResponder || ''));
    }
  }, [currentChannel?.id]);

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const id = await efadoNexusApi.assembly.createChannel(user, {
        name: newName,
        description: newDesc,
        kind: newKind,
        maxMembers: newCap,
        broadcastOnly: newBroadcastOnly,
        topic: newTopic,
      });
      setSelectedChannelId(id);
      setNewName('');
      setNewDesc('');
      setShowCreateBox(false);
      setFeedback('Channel created in EFADO Assembly!');
    } catch (err: any) {
      setFeedback(err?.message || 'Not sent, please try again.');
    }
  };

  const handleSendToChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChannelId) {
      setFeedback('Create or select a channel first.');
      return;
    }
    setFeedback(null);
    try {
      const pollPayload =
        msgKind === 'poll' && msgText.trim() && pollOpt1.trim() && pollOpt2.trim()
          ? {
              question: msgText.trim(),
              options: [
                { label: pollOpt1.trim(), votes: [] },
                { label: pollOpt2.trim(), votes: [] },
              ],
            }
          : undefined;

      await efadoNexusApi.assembly.postChannelMessage(user, {
        channelId: selectedChannelId,
        content: msgText,
        msgKind,
        topic: msgTopic,
        silent: silentPost,
        scheduledFor: scheduledFor || undefined,
        poll: pollPayload,
      });
      setMsgText('');
      setPollOpt1('');
      setPollOpt2('');
      setScheduledFor('');
      setSilentPost(false);
    } catch (err: any) {
      setFeedback(err?.message || 'Not sent, please try again.');
    }
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f || !selectedChannelId) return;
    try {
      const url = await fileToSafeDataUrl(f);
      await efadoNexusApi.assembly.postChannelMessage(user, {
        channelId: selectedChannelId,
        content: `Shared file: ${f.name}`,
        msgKind: 'file',
        fileName: f.name,
        fileUrl: url,
        topic: msgTopic,
      });
    } catch (err: any) {
      setFeedback(err?.message || 'Not sent, please try again.');
    }
  };

  const handleStartAudioPodcast = async () => {
    try {
      const title = podcastTitle.trim() || `${currentChannel?.name || 'Assembly'} Live Audio Podcast`;
      const liveId = await efadoNexusApi.live.startLive(user, {
        hub: 'assembly',
        mode: 'AUDIO_PODCAST',
        title,
      });
      setActivePodcastId(liveId);
      setPodcastRole('host');
      setEndedPodcast(null);
      const session = await startEfadoWebRtcSession(
        {
          collectionName: 'lives',
          sessionId: liveId,
          role: 'host',
          video: false,
          recordReplay: recordPodcastConsent,
        },
        {
          onRemoteStream: (s) => {
            if (audioRef.current) audioRef.current.srcObject = s;
          },
          onStatus: (st) => setPodcastStatus(st),
        }
      );
      rtcRef.current = session;
      setFeedback('Live Audio Podcast Room is active!');
    } catch (err: any) {
      setFeedback(err?.message || 'Could not start microphone for Audio Room.');
    }
  };

  const handleEndAudioPodcast = async () => {
    if (!activePodcastId) return;
    try {
      const title = podcastTitle.trim() || 'Assembly Audio Podcast';
      const blob = await rtcRef.current?.stop();
      rtcRef.current = null;
      if (podcastRole === 'host') {
        await efadoNexusApi.live.endLive(user, activePodcastId);
        setEndedPodcast({ liveId: activePodcastId, title, blob: blob || null });
      }
      setActivePodcastId(null);
      setPodcastStatus('ended');
      setFeedback('Audio Podcast Room ended.');
    } catch (err: any) {
      setFeedback(err?.message || 'Only host can end audio room.');
    }
  };

  const AMBER_BTN = `bg-[#B45309] hover:bg-[#92400E] text-white ${NEXUS_BTN_SHADOW}`;

  return (
    <div className="nexus-root min-h-screen bg-[#F8F9FB] text-[#111111] pb-24">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-amber-100 px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm flex items-center gap-2 ${AMBER_BTN}`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Hub</span>
            </button>
            <div>
              <h1 className={`text-lg sm:text-xl ${NEXUS_HEADING_CLASS}`}>EFADO Assembly</h1>
              <p className="text-xs text-slate-600">Big channels (up to 1,000,000 subscribers), broadcasts, audio podcast & tools</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowBroadcastAll((s) => !s)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm flex items-center gap-1.5 ${NEXUS_BTN_PRIMARY}`}
            >
              <Megaphone className="w-4 h-4" />
              <span>Broadcast to All</span>
            </button>
            <button
              onClick={() => setShowCreateBox((s) => !s)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm flex items-center gap-1.5 ${AMBER_BTN}`}
            >
              <Plus className="w-4 h-4" />
              <span>New Channel or Group</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {feedback && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-semibold flex items-center justify-between">
            <span>{feedback}</span>
            <button onClick={() => setFeedback(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {showBroadcastAll && (
          <div className="p-5 rounded-3xl bg-sky-50 border border-sky-200 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Broadcast Announcement to All Channels ({channels.length})</h2>
              <button onClick={() => setShowBroadcastAll(false)}><X className="w-4 h-4" /></button>
            </div>
            <textarea
              rows={2}
              value={broadcastAllText}
              onChange={(e) => setBroadcastAllText(e.target.value)}
              placeholder="Write one announcement to send across all active Assembly channels..."
              className="w-full p-3 rounded-xl bg-white border border-sky-200 text-sm"
            />
            <button
              onClick={async () => {
                try {
                  await efadoNexusApi.assembly.broadcastToAllChannels(
                    user,
                    channels.map((c) => c.id),
                    broadcastAllText
                  );
                  setBroadcastAllText('');
                  setShowBroadcastAll(false);
                  setFeedback('Broadcast sent to all Assembly channels!');
                } catch (err: any) {
                  setFeedback(err?.message || 'Broadcast failed.');
                }
              }}
              className={`min-h-[44px] px-5 py-2 rounded-xl text-sm ${NEXUS_BTN_PRIMARY}`}
            >
              Send to All Channels
            </button>
          </div>
        )}

        {showCreateBox && (
          <form onSubmit={handleCreateChannel} className="p-5 rounded-3xl bg-amber-50 border border-amber-200 space-y-3">
            <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Create Big Channel (1M) or Group (100k)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Channel or community name"
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-sm"
              />
              <select
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as any)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-sm"
              >
                <option value="channel">Big Public Channel (1M)</option>
                <option value="broadcast">Official Broadcasts</option>
                <option value="group">Large Community Group (100k)</option>
              </select>
              <input
                type="number"
                value={newCap}
                onChange={(e) => setNewCap(Number(e.target.value))}
                placeholder="Limit (up to 1000000)"
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="What announcements or discussions happen here?"
                className="sm:col-span-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-sm"
              />
              <label className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-xs font-bold flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newBroadcastOnly}
                  onChange={(e) => setNewBroadcastOnly(e.target.checked)}
                />
                <span>Broadcast-Only Channel</span>
              </label>
            </div>
            <button
              type="submit"
              className={`min-h-[44px] px-5 py-2 rounded-xl text-sm ${AMBER_BTN}`}
            >
              Launch in EFADO Assembly
            </button>
          </form>
        )}

        {/* Audio Streaming / Podcast Live Room Card */}
        <div className="p-5 rounded-3xl bg-purple-50 border border-purple-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className={`text-base ${NEXUS_HEADING_CLASS}`}>Assembly Live Audio & Podcast Room</h2>
              <p className="text-xs text-slate-600">Host live town-hall voice rooms, Q&A podcasts, raise hand, and save audio replay.</p>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-white px-3 py-1.5 rounded-xl border border-purple-200">
              <input
                type="checkbox"
                checked={recordPodcastConsent}
                onChange={(e) => setRecordPodcastConsent(e.target.checked)}
              />
              <span>I consent to record Podcast Replay</span>
            </label>
          </div>
          <audio ref={audioRef} autoPlay className="hidden" />
          {!activePodcastId ? (
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={podcastTitle}
                onChange={(e) => setPodcastTitle(e.target.value)}
                placeholder="Audio Podcast / Town Hall title..."
                className="flex-1 min-w-[200px] min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-sm"
              />
              <button
                onClick={handleStartAudioPodcast}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 bg-[#6D28D9] text-white ${NEXUS_BTN_SHADOW}`}
              >
                <Radio className="w-4 h-4" />
                <span>Start Live Audio Room</span>
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-white border border-purple-200 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#6D28D9]">
                🎙️ AUDIO LIVE ({podcastStatus}) — {podcastTitle || 'Assembly Podcast'}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    const next = !podcastMuted;
                    setPodcastMuted(next);
                    rtcRef.current?.setMuted(next);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_DARK}`}
                >
                  {podcastMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{podcastMuted ? 'Unmute Mic' : 'Mute Mic'}</span>
                </button>
                <button
                  onClick={() => {
                    const next = !handRaised;
                    setHandRaised(next);
                    efadoNexusApi.live.raiseHand(user, activePodcastId, next);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ${NEXUS_BTN_PRIMARY}`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{handRaised ? 'Lower Hand' : 'Raise Hand'}</span>
                </button>
                <button
                  onClick={handleEndAudioPodcast}
                  className={`px-3.5 py-1.5 rounded-xl text-xs bg-[#BE123C] text-white ${NEXUS_BTN_SHADOW}`}
                >
                  End Audio Room
                </button>
              </div>
            </div>
          )}

          {endedPodcast && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">Audio Session Ended: {endedPodcast.title}</span>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    let url = '';
                    if (endedPodcast.blob) {
                      const f = new File([endedPodcast.blob], `${endedPodcast.liveId}.webm`, { type: 'audio/webm' });
                      url = await efadoNexusApi.upload.uploadMedia(user, f, 'assembly');
                    }
                    await efadoNexusApi.live.saveReplay(user, {
                      liveId: endedPodcast.liveId,
                      hub: 'assembly',
                      title: endedPodcast.title,
                      videoUrl: url,
                    });
                    setEndedPodcast(null);
                    setFeedback('Audio Podcast Replay saved!');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_GREEN}`}
                >
                  Save Replay
                </button>
                <button
                  onClick={async () => {
                    await efadoNexusApi.live.deleteReplay(endedPodcast.liveId);
                    setEndedPodcast(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs ${NEXUS_BTN_DARK}`}
                >
                  Delete Replay
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Channels Sidebar */}
          <aside className="lg:col-span-4 p-4 rounded-3xl bg-slate-50 border border-slate-200 space-y-2">
            <h2 className={`text-sm px-1 ${NEXUS_HEADING_CLASS}`}>Active Channels & Communities</h2>
            {channels.map((ch) => {
              const active = ch.id === selectedChannelId;
              return (
                <button
                  key={ch.id}
                  onClick={() => setSelectedChannelId(ch.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                    active
                      ? 'bg-amber-50 border-[#B45309] shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-amber-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm truncate ${NEXUS_HEADING_CLASS}`}>{ch.name}</p>
                    <span className="text-[11px] font-bold bg-amber-100 text-[#B45309] px-2 py-0.5 rounded-lg">
                      Up to {Number(ch.maxMembers || 1000000).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">{ch.description}</p>
                </button>
              );
            })}
            {channels.length === 0 && (
              <p className="text-sm text-slate-500 p-2">No channels yet. Tap &quot;New Channel or Group&quot; above!</p>
            )}
          </aside>

          {/* Main Broadcast & Tools Area */}
          <section className="lg:col-span-8 space-y-4">
            {currentChannel ? (
              <>
                <div className="p-5 rounded-3xl bg-amber-50/80 border border-amber-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className={`text-lg ${NEXUS_HEADING_CLASS}`}>{currentChannel.name}</h2>
                      <p className="text-xs text-slate-600">{currentChannel.description}</p>
                    </div>
                    <span className="text-xs font-bold bg-white border border-amber-200 text-[#B45309] px-3 py-1 rounded-xl">
                      {currentChannel.broadcastOnly ? 'Broadcast-Only · ' : ''}{currentChannel.kind || 'Public Channel'}
                    </span>
                  </div>

                  {/* Topic Filter Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {TOPICS.map((t) => (
                      <button
                        key={t}
                        onClick={() => setTopicFilter(t)}
                        className={`px-2.5 py-1 rounded-lg text-xs border ${
                          topicFilter === t ? AMBER_BTN : 'bg-white border-amber-200 text-slate-800 font-bold'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {currentChannel.pinnedMessage && (
                    <div className="p-3 rounded-2xl bg-white border border-amber-200 flex items-center gap-2 text-xs text-slate-800">
                      <Pin className="w-4 h-4 text-[#B45309] shrink-0" />
                      <span>
                        <strong>Pinned:</strong> {currentChannel.pinnedMessage}
                      </span>
                    </div>
                  )}
                </div>

                {/* Messages & Polls Stream with Views, Reactions & Comments */}
                <div className="p-4 rounded-3xl bg-white border border-slate-200 space-y-3 max-h-[460px] overflow-y-auto">
                  {visibleMessages.map((m) => (
                    <div key={m.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {m.ownerName || m.authorName} ·{' '}
                          <span className="text-[#B45309] uppercase">{m.msgKind || 'update'}</span>
                          {m.topic ? ` · ${m.topic}` : ''}
                          {m.silent ? ' · 🔕 Silent' : ''}
                          {m.scheduledFor ? ` · 🕒 ${m.scheduledFor}` : ''}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" /> {Number(m.views || 1)}
                          </span>
                          <span className="text-xs text-slate-500">{formatRelativeTime(m.createdAt)}</span>
                          <button
                            onClick={() => efadoNexusApi.assembly.pinMessage(currentChannel.id, m.id, m.content)}
                            className="text-xs font-bold text-[#B45309] hover:underline flex items-center gap-1"
                          >
                            <Pin className="w-3.5 h-3.5" />
                            <span>Pin</span>
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-slate-800 whitespace-pre-wrap">{m.content}</p>

                      {m.fileUrl && (
                        <a
                          href={m.fileUrl}
                          download={m.fileName || 'assembly-file'}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800"
                        >
                          <FileText className="w-4 h-4 text-[#B45309]" />
                          <span>Download {m.fileName || 'Attachment'}</span>
                        </a>
                      )}

                      {m.poll && Array.isArray(m.poll.options) && (
                        <div className="space-y-1.5 pt-1">
                          {m.poll.options.map((opt: any, idx: number) => {
                            const votes = Array.isArray(opt.votes) ? opt.votes : [];
                            const voted = votes.includes(user.uid);
                            return (
                              <button
                                key={idx}
                                onClick={() =>
                                  efadoNexusApi.assembly
                                    .voteChannelPoll(user, m.id, m.poll, idx)
                                    .catch((e) => setFeedback(e.message))
                                }
                                className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-xs flex items-center justify-between ${
                                  voted ? AMBER_BTN : 'bg-white text-slate-800 border-slate-200 font-semibold'
                                }`}
                              >
                                <span>{opt.label}</span>
                                <span>{votes.length} votes</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Reactions & Comments */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {['👍', '❤️', '🔥', '🙏'].map((em) => {
                          const cnt = Array.isArray(m.reactions?.[em]) ? m.reactions[em].length : 0;
                          return (
                            <button
                              key={em}
                              onClick={() => efadoNexusApi.assembly.reactChannelMessage(user, m.id, em, m.reactions || {})}
                              className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
                            >
                              {em} {cnt > 0 ? cnt : ''}
                            </button>
                          );
                        })}
                        <span className="text-[11px] text-slate-500 ml-auto flex items-center gap-1">
                          <MessageCircle className="w-3.5 h-3.5" /> {Array.isArray(m.comments) ? m.comments.length : 0} comments
                        </span>
                      </div>

                      {Array.isArray(m.comments) && m.comments.length > 0 && (
                        <div className="space-y-1 pl-2 border-l-2 border-amber-200">
                          {m.comments.slice(-3).map((c: any) => (
                            <p key={c.id} className="text-xs text-slate-700">
                              <strong className="text-slate-900">{c.authorName}:</strong> {c.text}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={commentDrafts[m.id] || ''}
                          onChange={(e) => setCommentDrafts((p) => ({ ...p, [m.id]: e.target.value }))}
                          placeholder="Add channel comment..."
                          className="flex-1 min-h-[34px] px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-xs"
                        />
                        <button
                          onClick={async () => {
                            const txt = (commentDrafts[m.id] || '').trim();
                            if (!txt) return;
                            await efadoNexusApi.assembly.addChannelComment(user, m.id, txt);
                            setCommentDrafts((p) => ({ ...p, [m.id]: '' }));
                          }}
                          className={`px-3 py-1 rounded-xl text-xs ${AMBER_BTN}`}
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  ))}
                  {visibleMessages.length === 0 && (
                    <p className="text-center py-8 text-sm text-slate-500">
                      No announcements or polls yet in this view. Post one below!
                    </p>
                  )}
                </div>

                {/* Broadcast / Poll Composer with Silent, Topic, Scheduled */}
                <form onSubmit={handleSendToChannel} className="p-4 rounded-3xl bg-sky-50 border border-sky-200 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'announcement', label: 'Announcement', icon: Megaphone },
                      { id: 'message', label: 'Discussion', icon: Users },
                      { id: 'poll', label: 'Poll', icon: Vote },
                    ].map((k) => {
                      const Icon = k.icon;
                      return (
                        <button
                          key={k.id}
                          type="button"
                          onClick={() => setMsgKind(k.id as any)}
                          className={`min-h-[38px] px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 border ${
                            msgKind === k.id ? NEXUS_BTN_PRIMARY : 'bg-white text-[#0F4C8C] border-sky-200 font-bold'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{k.label}</span>
                        </button>
                      );
                    })}

                    <select
                      value={msgTopic}
                      onChange={(e) => setMsgTopic(e.target.value)}
                      className="min-h-[38px] px-2.5 py-1 rounded-xl bg-white border border-sky-200 text-xs font-bold"
                    >
                      {TOPICS.filter((t) => t !== 'All').map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>

                    <label className="min-h-[38px] px-2.5 py-1 rounded-xl bg-white border border-sky-200 text-xs font-bold flex items-center gap-1">
                      <input type="checkbox" checked={silentPost} onChange={(e) => setSilentPost(e.target.checked)} />
                      <span>Silent</span>
                    </label>

                    <label className={`min-h-[38px] px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer ml-auto ${NEXUS_BTN_DARK}`}>
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>Share File</span>
                      <input type="file" className="hidden" onChange={handleFileAttach} />
                    </label>
                  </div>

                  {msgKind === 'poll' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={pollOpt1}
                        onChange={(e) => setPollOpt1(e.target.value)}
                        placeholder="Poll choice 1"
                        className="min-h-[40px] px-3 py-2 rounded-xl bg-white border border-sky-200 text-sm"
                      />
                      <input
                        type="text"
                        value={pollOpt2}
                        onChange={(e) => setPollOpt2(e.target.value)}
                        placeholder="Poll choice 2"
                        className="min-h-[40px] px-3 py-2 rounded-xl bg-white border border-sky-200 text-sm"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      placeholder={msgKind === 'poll' ? 'Write your poll question...' : 'Write an announcement or update...'}
                      className="flex-1 min-w-[200px] min-h-[44px] px-4 py-2 rounded-xl bg-white border border-sky-200 text-sm"
                    />
                    <input
                      type="text"
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      placeholder="Schedule time (optional)"
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs"
                    />
                    <button
                      type="submit"
                      className={`min-h-[44px] px-5 py-2 rounded-xl text-sm flex items-center gap-1.5 ${NEXUS_BTN_PRIMARY}`}
                    >
                      <Send className="w-4 h-4" />
                      <span>Post</span>
                    </button>
                  </div>
                </form>

                {/* Admin Tools & Automated Channel Assistant */}
                <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Shield className="w-4 h-4 text-[#1E7A46]" />
                    <span className={NEXUS_HEADING_CLASS}>Channel Admin Tools & Automated Welcome Assistant</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Slow Mode (seconds)</label>
                      <select
                        value={slowMode}
                        onChange={(e) => setSlowMode(Number(e.target.value))}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                      >
                        <option value={0}>Off (0s)</option>
                        <option value={10}>10 seconds</option>
                        <option value={30}>30 seconds</option>
                        <option value={60}>1 minute</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1 mb-1">
                        <Bot className="w-3.5 h-3.5 text-[#1E7A46]" /> Channel Assistant Welcome Note
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={autoReplyText}
                          onChange={(e) => setAutoReplyText(e.target.value)}
                          placeholder="Automatic welcome note for members..."
                          className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-white border border-emerald-200 text-sm"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await efadoNexusApi.assembly.updateChannelSettings(currentChannel.id, {
                                slowModeSeconds: slowMode,
                                autoResponder: autoReplyText,
                              });
                              setFeedback('Channel settings saved!');
                            } catch (err: any) {
                              setFeedback(err?.message || 'Not sent, please try again.');
                            }
                          }}
                          className={`min-h-[42px] px-4 py-2 rounded-xl text-sm ${NEXUS_BTN_GREEN}`}
                        >
                          Save Tools
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                Select or create a channel on the left to start broadcasting.
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
