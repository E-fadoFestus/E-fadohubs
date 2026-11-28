import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  Users,
  MessageSquare,
  PhoneOff,
  Clock,
  ChevronLeft,
  ChevronRight,
  X,
  Link as LinkIcon,
  Trash2,
  Check
} from 'lucide-react';
import {
  auth,
  db,
  doc,
  setDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot
} from '../firebase';
import { UserProfile } from '../types';
import { getBackendUrl } from '../config/backend';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn('Firestore Error: ', JSON.stringify(errInfo));
}

interface ParticipantTile {
  participantId: string;
  studentName: string;
  seminarCode?: string;
  micOn: boolean;
  videoOn: boolean;
  present: boolean;
}

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  role?: 'student' | 'teacher';
  createdAtMs?: number;
  isSelf?: boolean;
}

interface EfadoZoomProps {
  sessionName: string;
  category: string;
  hostName: string;
  onClose: () => void;
  mode?: 'STAGE' | 'GRID';
  youtubeLink?: string;
  seminarCode?: string;
  seminarId?: string;
  durationMinutes?: number;
  user?: UserProfile | null;
  studentName?: string;
}

const TEACHER_ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

const TILE_COLORS = [
  'bg-sky-600',
  'bg-amber-600',
  'bg-emerald-600',
  'bg-purple-600',
  'bg-indigo-600',
  'bg-rose-600',
];

const WHITEBOARD_LESSONS: Record<string, { title: string; steps: string[]; tip: string }[]> = {
  default: [
    {
      title: 'Maths Speed Tactics',
      steps: [
        '• Quick Multiply: 15 × 15 = 225',
        '• Trick: 14 × 16 = 224  (15² - 1)',
        '• Step 1: 15² = (15 × 15) = 225',
      ],
      tip: 'Always check squares near round numbers!',
    },
    {
      title: 'Percentage Shortcut',
      steps: [
        '• 25% of 480 = 480 ÷ 4 = 120',
        '• 15% of 200 = 10% (20) + 5% (10) = 30',
        '• Split hard percentages into 10% and 5%!',
      ],
      tip: 'Saves 20+ seconds on every Maths problem.',
    },
    {
      title: 'English Comprehension',
      steps: [
        '• Step 1: Read the 4 questions first',
        '• Step 2: Scan passage for key words',
        '• Step 3: Remove 2 clearly wrong options',
      ],
      tip: 'Read carefully and stay calm.',
    },
  ],
};

function getSafeYoutubeEmbedUrl(rawUrl: string): string {
  const input = String(rawUrl || '').trim();
  if (!input) return '';
  let videoId = '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    videoId = input;
  } else {
    try {
      const parsed = new URL(input);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
      if (host === 'youtu.be') {
        const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
        if (/^[a-zA-Z0-9_-]{6,32}$/.test(seg)) videoId = seg;
      } else if (
        host === 'youtube.com' ||
        host === 'm.youtube.com' ||
        host === 'music.youtube.com' ||
        host === 'youtube-nocookie.com'
      ) {
        const vParam = parsed.searchParams.get('v');
        if (vParam && /^[a-zA-Z0-9_-]{6,32}$/.test(vParam)) {
          videoId = vParam;
        } else {
          const parts = parsed.pathname.split('/').filter(Boolean);
          if (
            parts.length >= 2 &&
            (parts[0] === 'live' || parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'v') &&
            /^[a-zA-Z0-9_-]{6,32}$/.test(parts[1])
          ) {
            videoId = parts[1];
          }
        }
      }
    } catch {
      return '';
    }
  }
  if (!videoId) return '';
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&playsinline=1`;
}

const TeacherBoardPortrait: React.FC<{ name: string }> = ({ name }) => (
  <div className="flex flex-col items-end shrink-0 select-none">
    <svg viewBox="0 0 130 140" className="w-24 h-24 sm:w-32 sm:h-36" aria-hidden="true">
      <ellipse cx="68" cy="48" rx="28" ry="28" fill="#4A2E20" />
      <circle cx="68" cy="22" r="11" fill="#4A2E20" />
      <path d="M32 138 C32 104 46 90 68 90 C90 90 104 104 104 138 Z" fill="#5D92B1" />
      <path d="M56 90 L68 104 L80 90" fill="none" stroke="#3B6B88" strokeWidth="3" strokeLinecap="round" />
      <rect x="61" y="74" width="14" height="18" rx="6" fill="#F0B796" />
      <ellipse cx="68" cy="52" rx="20" ry="22" fill="#F4C2A5" />
      <path d="M48 45 C54 30 82 30 88 45 C80 37 64 36 48 45 Z" fill="#4A2E20" />
      <rect x="52" y="45" width="14" height="10" rx="3" fill="#FFFFFF" fillOpacity="0.25" stroke="#1E293B" strokeWidth="2" />
      <rect x="70" y="45" width="14" height="10" rx="3" fill="#FFFFFF" fillOpacity="0.25" stroke="#1E293B" strokeWidth="2" />
      <line x1="66" y1="50" x2="70" y2="50" stroke="#1E293B" strokeWidth="2" />
      <circle cx="59" cy="50" r="2" fill="#1E293B" />
      <circle cx="77" cy="50" r="2" fill="#1E293B" />
      <path d="M61 62 Q68 68 75 62" fill="none" stroke="#8A3E2B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M42 110 L18 90" stroke="#F4C2A5" strokeWidth="9" strokeLinecap="round" />
      <line x1="18" y1="90" x2="6" y2="80" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
      <circle cx="5" cy="79" r="2" fill="#0B57D0" />
    </svg>
    <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#DCEBFF] text-[#0A1D4E] text-[10px] font-extrabold">
      {name}
    </span>
  </div>
);

export const EfadoZoom: React.FC<EfadoZoomProps> = ({
  sessionName,
  hostName,
  onClose,
  youtubeLink: initialYoutubeLink = '',
  seminarCode = 'EFADO-JAMB-0045',
  seminarId,
  durationMinutes = 30,
  user,
  studentName: studentNameProp,
}) => {
  const effectiveSeminarId = useMemo(() => {
    if (seminarId && seminarId.trim()) {
      return seminarId.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
    }
    const lower = sessionName.toLowerCase();
    if (lower.includes('physics')) return 'sem_physics';
    if (lower.includes('english')) return 'sem_english';
    return 'sem_maths';
  }, [seminarId, sessionName]);

  const effectiveStudentName = useMemo(() => {
    return (
      studentNameProp?.trim() ||
      user?.displayName?.trim() ||
      auth.currentUser?.displayName?.trim() ||
      user?.email?.split('@')[0] ||
      auth.currentUser?.email?.split('@')[0] ||
      'Student'
    );
  }, [studentNameProp, user]);

  const isTeacher = useMemo(() => {
    const email = (user?.email || auth.currentUser?.email || '').trim().toLowerCase();
    return Boolean(user?.role === 'admin' || TEACHER_ADMIN_EMAILS.has(email));
  }, [user]);

  const participantId = useMemo(() => {
    const storageKey = `efado_live_participant_${effectiveSeminarId}`;
    try {
      const existing = sessionStorage.getItem(storageKey);
      if (existing) return existing;
      const uid = user?.uid || auth.currentUser?.uid || 'guest';
      const generated = `p_${uid.replace(/[^a-zA-Z0-9_-]/g, '')}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(storageKey, generated);
      return generated;
    } catch {
      return `p_${Date.now().toString(36)}`;
    }
  }, [effectiveSeminarId, user]);

  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [timeLeftSec, setTimeLeftSec] = useState<number>(Math.max(60, Math.round(durationMinutes * 60)));
  const [slideIndex, setSlideIndex] = useState(0);

  // Live synced backend state
  const [activeYoutubeLink, setActiveYoutubeLink] = useState<string>(initialYoutubeLink);
  const [teacherLinkInput, setTeacherLinkInput] = useState<string>(initialYoutubeLink);
  const [savingLink, setSavingLink] = useState(false);
  const [linkStatusMsg, setLinkStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [participants, setParticipants] = useState<ParticipantTile[]>([]);
  const [presentCount, setPresentCount] = useState<number>(1);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);

  const chatInputRef = useRef<HTMLInputElement>(null);
  const mobileChatInputRef = useRef<HTMLInputElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const selfVideoRef = useRef<HTMLVideoElement>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);

  const slides = WHITEBOARD_LESSONS.default;
  const embedUrl = useMemo(() => getSafeYoutubeEmbedUrl(activeYoutubeLink), [activeYoutubeLink]);

  const applyServerSnapshot = (data: any) => {
    if (!data) return;
    if (data.room && typeof data.room.youtubeLink === 'string') {
      setActiveYoutubeLink(data.room.youtubeLink);
      setTeacherLinkInput((prev) => (prev === '' && data.room.youtubeLink ? data.room.youtubeLink : prev));
    }
    if (Array.isArray(data.participants)) {
      const activeList = data.participants.filter((p: any) => p && p.present !== false);
      setParticipants(activeList);
      setPresentCount(Math.max(Number(data.presentCount || activeList.length), activeList.length, 1));
    } else if (typeof data.presentCount === 'number') {
      setPresentCount(Math.max(data.presentCount, 1));
    }
    if (Array.isArray(data.messages)) {
      setMessages(
        data.messages.map((m: any) => ({
          id: String(m.id),
          sender: String(m.sender || 'Student'),
          text: String(m.text || ''),
          time: String(m.time || ''),
          role: m.role,
          createdAtMs: Number(m.createdAtMs || 0),
          isSelf: m.userId && (m.userId === (user?.uid || auth.currentUser?.uid)),
        }))
      );
    }
  };

  // Enter class in backend + Firestore + subscribe to real-time SSE & Firestore listeners
  useEffect(() => {
    let active = true;
    let eventSource: EventSource | null = null;
    const unsubs: Array<() => void> = [];

    const enterLiveClass = async () => {
      const uid = user?.uid || auth.currentUser?.uid || 'guest';
      const nowIso = new Date().toISOString();

      // 1. Register entry on backend REST API (increments Present Count & saves student name)
      try {
        const res = await fetch(getBackendUrl('/api/live-class/enter'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            seminarId: effectiveSeminarId,
            seminarCode,
            studentName: effectiveStudentName,
            participantId,
            userId: uid,
            micOn: true,
            videoOn: false,
            topic: sessionName,
            teacherName: hostName,
          }),
        });
        const data = await res.json().catch(() => null);
        if (active && res.ok && data?.success) {
          applyServerSnapshot(data);
        }
      } catch {}

      // 2. Persist participant directly in Firestore if signed in
      if (auth.currentUser) {
        const partPath = `live_classes/${effectiveSeminarId}/participants/${participantId}`;
        try {
          await setDoc(
            doc(db, 'live_classes', effectiveSeminarId, 'participants', participantId),
            {
              participantId,
              seminarId: effectiveSeminarId,
              seminarCode: seminarCode || 'TEACHER',
              studentName: effectiveStudentName,
              userId: auth.currentUser.uid,
              micOn: true,
              videoOn: false,
              present: true,
              joinedAt: nowIso,
              updatedAt: nowIso,
            },
            { merge: true }
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, partPath);
        }
      }
    };

    void enterLiveClass();

    // 3. Real-time Server-Sent Events stream from Express backend
    try {
      const streamUrl = getBackendUrl(
        `/api/live-class/stream?seminarId=${encodeURIComponent(effectiveSeminarId)}&topic=${encodeURIComponent(sessionName)}&teacherName=${encodeURIComponent(hostName)}`
      );
      eventSource = new EventSource(streamUrl);
      eventSource.onmessage = (event) => {
        if (!active) return;
        try {
          const parsed = JSON.parse(event.data);
          applyServerSnapshot(parsed);
        } catch {}
      };
    } catch {}

    // 4. Real-time Firestore listeners (cross-instance / Vercel sync)
    try {
      const roomPath = `live_classes/${effectiveSeminarId}`;
      const unsubRoom = onSnapshot(
        doc(db, 'live_classes', effectiveSeminarId),
        (snap) => {
          if (!active || !snap.exists()) return;
          const d = snap.data() || {};
          if (typeof d.youtubeLink === 'string') {
            setActiveYoutubeLink(d.youtubeLink);
          }
          if (typeof d.presentCount === 'number' && d.presentCount > 0) {
            setPresentCount((prev) => Math.max(prev, d.presentCount));
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, roomPath);
        }
      );
      unsubs.push(unsubRoom);

      const partColPath = `live_classes/${effectiveSeminarId}/participants`;
      const unsubParts = onSnapshot(
        query(collection(db, 'live_classes', effectiveSeminarId, 'participants'), where('present', '==', true)),
        (snapshot) => {
          if (!active || snapshot.empty) return;
          const list: ParticipantTile[] = snapshot.docs.map((d) => {
            const p = d.data() || {};
            return {
              participantId: String(p.participantId || d.id),
              studentName: String(p.studentName || 'Student'),
              seminarCode: String(p.seminarCode || ''),
              micOn: Boolean(p.micOn),
              videoOn: Boolean(p.videoOn),
              present: Boolean(p.present),
            };
          });
          setParticipants(list);
          setPresentCount(Math.max(list.length, 1));
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, partColPath);
        }
      );
      unsubs.push(unsubParts);

      const msgColPath = `live_classes/${effectiveSeminarId}/messages`;
      const unsubMsgs = onSnapshot(
        query(collection(db, 'live_classes', effectiveSeminarId, 'messages'), orderBy('createdAtMs', 'asc'), limit(100)),
        (snapshot) => {
          if (!active || snapshot.empty) return;
          const loaded: ChatMessage[] = snapshot.docs.map((d) => {
            const m = d.data() || {};
            return {
              id: String(m.id || d.id),
              sender: String(m.sender || 'Student'),
              text: String(m.text || ''),
              time: String(m.time || ''),
              role: m.role === 'teacher' ? 'teacher' : 'student',
              createdAtMs: Number(m.createdAtMs || 0),
              isSelf: Boolean(m.userId && m.userId === (user?.uid || auth.currentUser?.uid)),
            };
          });
          setMessages((prev) => {
            const mergedMap = new Map<string, ChatMessage>();
            prev.forEach((m) => mergedMap.set(m.id, m));
            loaded.forEach((m) => mergedMap.set(m.id, m));
            return Array.from(mergedMap.values()).sort((a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0));
          });
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, msgColPath);
        }
      );
      unsubs.push(unsubMsgs);
    } catch {}

    return () => {
      active = false;
      if (eventSource) eventSource.close();
      unsubs.forEach((u) => {
        try {
          u();
        } catch {}
      });
    };
  }, [effectiveSeminarId, seminarCode, effectiveStudentName, participantId, sessionName, hostName, user?.uid]);

  // Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-scroll chat when new message arrives
  useEffect(() => {
    chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length]);

  // Real Microphone Audio Track Management
  useEffect(() => {
    let active = true;
    const stopAudio = () => {
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
        audioStreamRef.current = null;
      }
    };

    if (isMicOn && typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      if (audioStreamRef.current) {
        audioStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = true;
        });
      } else {
        navigator.mediaDevices
          .getUserMedia({ audio: true, video: false })
          .then((stream) => {
            if (!active) {
              stream.getTracks().forEach((t) => t.stop());
              return;
            }
            audioStreamRef.current = stream;
          })
          .catch(() => {
            // Mic hardware permission declined — status still toggles cleanly
          });
      }
    } else if (audioStreamRef.current) {
      audioStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = false;
      });
    }

    return () => {
      active = false;
      if (!isMicOn) stopAudio();
    };
  }, [isMicOn]);

  // Real Camera Video Stream Management
  useEffect(() => {
    let active = true;
    const stopVideo = () => {
      if (videoStreamRef.current) {
        videoStreamRef.current.getTracks().forEach((track) => track.stop());
        videoStreamRef.current = null;
      }
      if (selfVideoRef.current) {
        selfVideoRef.current.srcObject = null;
      }
    };

    if (isVideoOn && typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      setMediaNotice(null);
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((stream) => {
          if (!active) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          videoStreamRef.current = stream;
          if (selfVideoRef.current) {
            selfVideoRef.current.srcObject = stream;
          }
        })
        .catch(() => {
          setMediaNotice('Camera access blocked or unavailable. Allow camera permission in browser.');
        });
    } else {
      stopVideo();
    }

    return () => {
      active = false;
      stopVideo();
    };
  }, [isVideoOn]);

  // Cleanup all hardware tracks on unmount
  useEffect(() => {
    return () => {
      videoStreamRef.current?.getTracks().forEach((t) => t.stop());
      audioStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const syncParticipantStatus = async (nextMic: boolean, nextVideo: boolean, nextPresent = true) => {
    const uid = user?.uid || auth.currentUser?.uid || 'guest';
    const nowIso = new Date().toISOString();

    try {
      const res = await fetch(getBackendUrl('/api/live-class/status'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          seminarId: effectiveSeminarId,
          participantId,
          seminarCode,
          studentName: effectiveStudentName,
          userId: uid,
          micOn: nextMic,
          videoOn: nextVideo,
          present: nextPresent,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        applyServerSnapshot(data);
      }
    } catch {}

    if (auth.currentUser) {
      const partPath = `live_classes/${effectiveSeminarId}/participants/${participantId}`;
      try {
        await setDoc(
          doc(db, 'live_classes', effectiveSeminarId, 'participants', participantId),
          {
            participantId,
            seminarId: effectiveSeminarId,
            seminarCode: seminarCode || 'TEACHER',
            studentName: effectiveStudentName,
            userId: auth.currentUser.uid,
            micOn: nextMic,
            videoOn: nextVideo,
            present: nextPresent,
            updatedAt: nowIso,
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, partPath);
      }
    }
  };

  const handleToggleMic = () => {
    const nextMic = !isMicOn;
    setIsMicOn(nextMic);
    void syncParticipantStatus(nextMic, isVideoOn, true);
  };

  const handleToggleVideo = () => {
    const nextVideo = !isVideoOn;
    setIsVideoOn(nextVideo);
    void syncParticipantStatus(isMicOn, nextVideo, true);
  };

  const handleLeaveClass = async () => {
    videoStreamRef.current?.getTracks().forEach((track) => track.stop());
    videoStreamRef.current = null;
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    audioStreamRef.current = null;
    await syncParticipantStatus(false, false, false);
    onClose();
  };

  const handleSaveTeacherLink = async (overrideLink?: string) => {
    setLinkStatusMsg(null);
    const linkToSave = overrideLink !== undefined ? overrideLink : teacherLinkInput.trim();
    if (linkToSave && !getSafeYoutubeEmbedUrl(linkToSave)) {
      setLinkStatusMsg({
        type: 'error',
        text: 'Please paste a valid YouTube Live link (youtube.com or youtu.be).',
      });
      return;
    }

    setSavingLink(true);
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken() : '';
      const res = await fetch(getBackendUrl('/api/live-class/link'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          seminarId: effectiveSeminarId,
          topic: sessionName,
          teacherName: hostName,
          youtubeLink: linkToSave,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Could not save YouTube Live link.');
      }

      const savedLink = String(data.room?.youtubeLink || '');
      setActiveYoutubeLink(savedLink);
      setTeacherLinkInput(savedLink);

      if (auth.currentUser) {
        const roomPath = `live_classes/${effectiveSeminarId}`;
        try {
          await setDoc(
            doc(db, 'live_classes', effectiveSeminarId),
            {
              seminarId: effectiveSeminarId,
              topic: sessionName,
              teacherName: hostName,
              youtubeLink: savedLink,
              presentCount: Math.max(presentCount, 0),
              updatedBy: auth.currentUser.email || auth.currentUser.uid,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, roomPath);
        }
      }

      setLinkStatusMsg({
        type: 'success',
        text: savedLink
          ? 'Live YouTube link saved! Students see video now.'
          : 'Live link removed. Students see Whiteboard now.',
      });
      setTimeout(() => setLinkStatusMsg(null), 4000);
    } catch (err: any) {
      setLinkStatusMsg({
        type: 'error',
        text: err?.message || 'Failed to save YouTube Live link.',
      });
    } finally {
      setSavingLink(false);
    }
  };

  const formatClock = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSendMessage = async () => {
    const trimmed = chatInput.trim();
    if (!trimmed || sendingChat) return;

    setSendingChat(true);
    const now = new Date();
    const msgId = `msg_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`;
    const uid = user?.uid || auth.currentUser?.uid || 'guest';
    const role: 'student' | 'teacher' = isTeacher ? 'teacher' : 'student';
    const optimistic: ChatMessage = {
      id: msgId,
      sender: effectiveStudentName,
      text: trimmed,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      role,
      createdAtMs: now.getTime(),
      isSelf: true,
    };

    setMessages((prev) => [...prev, optimistic]);
    setChatInput('');

    try {
      const res = await fetch(getBackendUrl('/api/live-class/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          id: msgId,
          seminarId: effectiveSeminarId,
          sender: effectiveStudentName,
          userId: uid,
          seminarCode,
          text: trimmed,
          role,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        applyServerSnapshot(data);
      }

      if (auth.currentUser) {
        const msgPath = `live_classes/${effectiveSeminarId}/messages/${msgId}`;
        try {
          await setDoc(doc(db, 'live_classes', effectiveSeminarId, 'messages', msgId), {
            id: msgId,
            seminarId: effectiveSeminarId,
            sender: effectiveStudentName,
            userId: auth.currentUser.uid,
            seminarCode: seminarCode || '',
            text: trimmed,
            role,
            time: optimistic.time,
            createdAtMs: optimistic.createdAtMs,
            createdAt: now.toISOString(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, msgPath);
        }
      }
    } finally {
      setSendingChat(false);
    }
  };

  const handleAskQuestionClick = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setShowMobileChat(true);
      setTimeout(() => {
        mobileChatInputRef.current?.focus();
      }, 140);
      return;
    }
    setTimeout(() => {
      chatInputRef.current?.focus();
    }, 80);
  };

  const activeSlide = slides[slideIndex];
  const displayParticipants: ParticipantTile[] =
    participants.length > 0
      ? participants
      : [
          {
            participantId,
            studentName: effectiveStudentName,
            seminarCode,
            micOn: isMicOn,
            videoOn: isVideoOn,
            present: true,
          },
        ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[2500] bg-[#EEF4FB] text-[#0A1D4E] flex flex-col overflow-hidden"
    >
      {/* Mobile Header */}
      <header className="lg:hidden bg-[#D8EAFF] border-b border-sky-200 px-4 py-3 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-[#0A1D4E] leading-none">Live Seminar</h1>
              <span className="px-2 py-0.5 rounded bg-[#E53935] text-white text-[10px] font-black tracking-wide inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                LIVE
              </span>
            </div>
          </div>
          <div className="text-right leading-tight">
            <p className="text-[11px] font-extrabold text-[#1E3A8A]">Topic:</p>
            <p className="text-xs font-black text-[#0A1D4E]">{sessionName}</p>
          </div>
        </div>
        <p className="mt-1.5 text-xs font-bold text-[#1E3A8A]">
          Teacher: {hostName} • {presentCount} present • Time Left: {formatClock(timeLeftSec)}
        </p>
      </header>

      {/* Desktop / Tablet Header */}
      <header className="hidden lg:flex bg-[#0B3C8C] text-white px-6 py-3.5 items-center justify-between gap-4 shadow-md shrink-0">
        <div className="flex items-baseline gap-4">
          <h1 className="text-2xl font-black tracking-tight">EFADO • Live Seminar</h1>
          <span className="text-base font-bold text-sky-100">Topic: {sessionName}</span>
        </div>

        <div className="text-right space-y-0.5">
          <p className="text-sm font-bold text-white">Teacher: {hostName}</p>
          <div className="flex items-center justify-end gap-4 text-xs font-bold text-sky-100">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Time Left: {formatClock(timeLeftSec)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {presentCount} present
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area: Left Classroom Stage + Right Chat */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left: Teacher Box (for Teacher/Admin) + Real Student Tiles + YouTube Live / Whiteboard */}
        <div className="flex-1 flex flex-col overflow-y-auto p-3 sm:p-4 lg:p-5 space-y-3 bg-[#E9F0F8]">
          {/* Teacher Box: Visible ONLY for Teacher / Admin */}
          {isTeacher && (
            <div className="bg-white border-2 border-[#0066F5] rounded-2xl p-3 sm:p-4 shadow-sm space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-[#0B3C8C]">
                  <LinkIcon className="w-4 h-4 text-[#0066F5]" />
                  <span>Teacher Box ({sessionName})</span>
                </div>
                {activeYoutubeLink ? (
                  <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    YouTube Live Active
                  </span>
                ) : (
                  <span className="text-[11px] font-extrabold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                    Whiteboard Mode
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="url"
                  value={teacherLinkInput}
                  onChange={(e) => setTeacherLinkInput(e.target.value)}
                  placeholder="Paste YouTube Live Link Here"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-[#0A1D4E] focus:outline-none focus:border-[#0066F5]"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={savingLink}
                    onClick={() => void handleSaveTeacherLink()}
                    className="px-5 py-2.5 rounded-xl bg-[#0066F5] hover:bg-[#0052CC] disabled:opacity-60 text-white text-sm font-black cursor-pointer"
                  >
                    {savingLink ? 'Saving...' : 'SAVE'}
                  </button>
                  {activeYoutubeLink && (
                    <button
                      type="button"
                      disabled={savingLink}
                      onClick={() => void handleSaveTeacherLink('')}
                      title="Remove YouTube Link and switch back to Whiteboard"
                      className="px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              {linkStatusMsg && (
                <p
                  className={`text-xs font-bold flex items-center gap-1.5 ${
                    linkStatusMsg.type === 'success' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {linkStatusMsg.type === 'success' && <Check className="w-3.5 h-3.5" />}
                  <span>{linkStatusMsg.text}</span>
                </p>
              )}
            </div>
          )}

          {mediaNotice && (
            <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
              {mediaNotice}
            </div>
          )}

          {/* Real Connected Students Strip */}
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-2">
            {displayParticipants.slice(0, 6).map((student, idx) => {
              const isSelfTile = student.participantId === participantId;
              const tileColor = TILE_COLORS[idx % TILE_COLORS.length];
              const showLiveSelfCam = isSelfTile && isVideoOn;

              return (
                <div
                  key={student.participantId}
                  className="relative rounded-xl overflow-hidden bg-slate-800 aspect-[4/3] flex items-center justify-center border border-white/70 shadow-sm"
                >
                  {showLiveSelfCam ? (
                    <video
                      ref={selfVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full ${tileColor} text-white font-black text-sm sm:text-base flex items-center justify-center`}
                    >
                      {student.studentName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center">
                    {student.micOn ? (
                      <Mic className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <MicOff className="w-3 h-3 text-rose-400" />
                    )}
                  </span>

                  <span className="absolute bottom-0 inset-x-0 bg-black/65 text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 truncate">
                    {isSelfTile ? `${student.studentName} (You)` : student.studentName}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Big YouTube Live Video OR Whiteboard Backup */}
          <div className="flex-1 min-h-[260px] flex flex-col justify-center">
            {embedUrl ? (
              <div className="w-full aspect-video min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border-2 border-slate-300 bg-slate-900 shadow-lg">
                <iframe
                  key={embedUrl}
                  className="w-full h-full min-h-[280px] sm:min-h-[360px]"
                  src={embedUrl}
                  title={sessionName}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="w-full bg-white border-4 border-slate-300 rounded-2xl shadow-lg p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden min-h-[280px] sm:min-h-[360px]">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-4 flex-1">
                    <h2 className="text-2xl sm:text-4xl font-black text-[#0B3C8C] leading-tight">
                      {slideIndex === 0 ? sessionName : activeSlide.title}
                    </h2>

                    <div className="space-y-2.5 text-base sm:text-xl font-bold text-[#0A1D4E]">
                      {activeSlide.steps.map((line, i) => (
                        <p key={i} className="leading-snug">
                          {line}
                        </p>
                      ))}
                    </div>

                    <p className="inline-block px-3.5 py-1.5 rounded-xl bg-[#EEF5FF] border border-sky-200 text-xs sm:text-sm font-extrabold text-[#0B3C8C]">
                      {activeSlide.tip}
                    </p>
                  </div>
                </div>

                {/* Bottom Row Inside Whiteboard: Slide Stepper & Teacher */}
                <div className="flex items-end justify-between gap-4 mt-4 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 pb-1">
                    <button
                      type="button"
                      onClick={() => setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] cursor-pointer"
                      aria-label="Previous board"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-extrabold text-slate-500">
                      Board {slideIndex + 1} / {slides.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0A1D4E] cursor-pointer"
                      aria-label="Next board"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <TeacherBoardPortrait name={hostName} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side Chat Panel (Desktop) */}
        <aside className="hidden lg:flex w-[340px] shrink-0 bg-white border-l border-slate-200 flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2.5">
            <h3 className="text-2xl font-black text-[#0A1D4E]">Chat</h3>
            <MessageSquare className="w-5 h-5 text-slate-600" />
          </div>

          <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.length === 0 ? (
              <p className="text-sm font-medium text-slate-500 text-center py-8">
                Ask a question below. Your chat saves live for the teacher and class.
              </p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#DCEBFF] text-[#0B3C8C] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {msg.sender.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 leading-snug">
                      <span className="font-black text-[#0B3C8C]">{msg.sender}:</span>{' '}
                      <span className="font-medium">{msg.text}</span>
                    </p>
                    {msg.time && (
                      <p className="text-[10px] font-semibold text-slate-400 mt-0.5">{msg.time}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-3.5 border-t border-slate-200 bg-slate-50 flex items-center gap-2">
            <input
              ref={chatInputRef}
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleSendMessage()}
              placeholder="Type your question here..."
              className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#0A1D4E] placeholder:text-slate-400 focus:outline-none focus:border-[#0B57D0]"
            />
            <button
              type="button"
              disabled={sendingChat}
              onClick={() => void handleSendMessage()}
              className="px-4 py-2.5 rounded-lg bg-[#0B57D0] hover:bg-[#0842A0] disabled:opacity-60 text-white text-sm font-black transition-colors cursor-pointer shrink-0"
            >
              Send
            </button>
          </div>
        </aside>

        {/* Mobile Chat Sheet Overlay */}
        <AnimatePresence>
          {showMobileChat && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="lg:hidden fixed inset-x-0 bottom-[76px] top-20 z-40 bg-white border-t border-slate-200 rounded-t-3xl shadow-2xl flex flex-col"
            >
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black text-[#0A1D4E]">Chat</h3>
                  <MessageSquare className="w-5 h-5 text-slate-600" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowMobileChat(false)}
                  className="p-2 rounded-xl bg-slate-100 text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-sm font-medium text-slate-500 text-center py-8">
                    Ask a question below. Your chat saves live for the teacher and class.
                  </p>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#DCEBFF] text-[#0B3C8C] font-black text-xs flex items-center justify-center shrink-0">
                        {msg.sender.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-800 leading-snug">
                          <span className="font-black text-[#0B3C8C]">{msg.sender}:</span>{' '}
                          <span className="font-medium">{msg.text}</span>
                        </p>
                        {msg.time && (
                          <p className="text-[10px] font-semibold text-slate-400 mt-0.5">{msg.time}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center gap-2">
                <input
                  ref={mobileChatInputRef}
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && void handleSendMessage()}
                  placeholder="Type your question here..."
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#0A1D4E] focus:outline-none focus:border-[#0B57D0]"
                />
                <button
                  type="button"
                  disabled={sendingChat}
                  onClick={() => void handleSendMessage()}
                  className="px-4 py-2.5 rounded-lg bg-[#0B57D0] disabled:opacity-60 text-white text-sm font-black cursor-pointer shrink-0"
                >
                  Send
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls: ONLY 4 BUTTONS (Mic, Video, Ask Question, Leave Class) */}
      <footer className="bg-white border-t border-slate-200 px-3 py-2.5 sm:py-3 shrink-0">
        <div className="max-w-3xl mx-auto grid grid-cols-4 gap-2 sm:gap-4">
          <button
            type="button"
            onClick={handleToggleMic}
            className={`min-h-[54px] py-2 px-2 rounded-2xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-black text-xs sm:text-sm transition-all cursor-pointer ${
              isMicOn
                ? 'bg-[#E6EAF0] hover:bg-slate-300 text-[#0A1D4E]'
                : 'bg-[#4B5563] text-white'
            }`}
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            <span>Mic</span>
          </button>

          <button
            type="button"
            onClick={handleToggleVideo}
            className={`min-h-[54px] py-2 px-2 rounded-2xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-black text-xs sm:text-sm transition-all cursor-pointer ${
              isVideoOn
                ? 'bg-[#0066F5] text-white'
                : 'bg-[#E6EAF0] hover:bg-slate-300 text-[#0A1D4E]'
            }`}
          >
            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            <span>Video</span>
          </button>

          <button
            type="button"
            onClick={handleAskQuestionClick}
            className="min-h-[54px] py-2 px-2 rounded-2xl bg-[#5E97E8] hover:bg-[#4682D9] text-white flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-black text-xs sm:text-sm transition-all cursor-pointer"
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-center leading-tight">Ask Question</span>
          </button>

          <button
            type="button"
            onClick={() => void handleLeaveClass()}
            className="min-h-[54px] py-2 px-2 rounded-2xl bg-[#D92D20] hover:bg-[#B42318] text-white flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-black text-xs sm:text-sm transition-all cursor-pointer"
          >
            <PhoneOff className="w-5 h-5" />
            <span className="text-center leading-tight">Leave Class</span>
          </button>
        </div>
      </footer>
    </motion.div>
  );
};
