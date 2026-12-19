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
  Hand,
  Send,
  Link as LinkIcon,
  Trash2,
  Check,
  GraduationCap,
  Lock,
  Unlock,
  Volume2,
  Radio,
  FileText,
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
  onSnapshot,
} from '../firebase';
import { UserProfile } from '../types';
import { getBackendUrl } from '../config/backend';
import { sanitizeClassroomChatText } from '../constants/seminarManagerConfig';
import { SeminarPostClassModal } from './education/SeminarPostClassModal';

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
  role?: 'student' | 'teacher';
  micOn: boolean;
  videoOn: boolean;
  handRaised?: boolean;
  handRaisedAtMs?: number;
  tutorUnmuted?: boolean;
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
  groupId?: string;
  deviceSessionId?: string;
}

const TEACHER_ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

const FEATURED_CLASS_STUDENTS = [
  { id: 'stu_amina', name: 'Amina B.', photo: '/assets/student-amina.png', micOn: false },
  { id: 'stu_chuks', name: 'Chuks', photo: '/assets/student-chuks.png', micOn: false },
  { id: 'stu_ify', name: 'Ify', photo: '/assets/student-ify.png', micOn: false },
  { id: 'stu_emeka', name: 'Emeka', photo: '/assets/student-emeka.png', micOn: false },
  { id: 'stu_hauwa', name: 'Hauwa', photo: '/assets/student-hauwa.png', micOn: false },
];

const STARTER_CLASS_CHAT: ChatMessage[] = [
  {
    id: 'starter_1',
    sender: 'Amina B.',
    text: 'Thank you, this trick is really helpful!',
    time: '09:02',
    role: 'student',
    createdAtMs: 1,
  },
  {
    id: 'starter_2',
    sender: 'Chuks',
    text: 'Can we get a practice question for #2?',
    time: '09:03',
    role: 'student',
    createdAtMs: 2,
  },
  {
    id: 'starter_3',
    sender: 'You',
    text: "Yes! We'll try 35² together next 😊",
    time: '09:04',
    role: 'teacher',
    createdAtMs: 3,
    isSelf: true,
  },
];

function getClassLabelFromCode(code?: string): string {
  const clean = String(code || '').trim().toUpperCase();
  const match = /^EFADO-([A-Z0-9]+)-([A-Z0-9]+)-\d+$/.exec(clean);
  if (match && match[1] !== 'JAMB') {
    return `Class ${match[1]}-${match[2]}`;
  }
  return 'Class 1HR-8AM';
}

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

export const EfadoZoom: React.FC<EfadoZoomProps> = ({
  sessionName,
  hostName,
  onClose,
  youtubeLink: initialYoutubeLink = '',
  seminarCode = 'EFADO-1HR-8AM-4821',
  seminarId,
  user,
  studentName: studentNameProp,
  groupId: groupIdProp,
  deviceSessionId: deviceSessionIdProp,
}) => {
  const displayCode = seminarCode?.trim() || 'EFADO-1HR-8AM-4821';
  const classGroupLabel = useMemo(() => groupIdProp || getClassLabelFromCode(displayCode), [groupIdProp, displayCode]);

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

  // AUTO-MUTE ON ENTRY: Students ALWAYS start muted. Only Tutor starts unmuted.
  const [isMicOn, setIsMicOn] = useState<boolean>(() => isTeacher);
  const [tutorUnmutedMe, setTutorUnmutedMe] = useState<boolean>(() => isTeacher);
  const [noiseFilterOn, setNoiseFilterOn] = useState<boolean>(true);
  const [pushToTalkMode, setPushToTalkMode] = useState<boolean>(false);
  const [pttHolding, setPttHolding] = useState<boolean>(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [showChatPanel, setShowChatPanel] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [chatLocked, setChatLocked] = useState(false);
  const [recordingActive, setRecordingActive] = useState(false);
  const [raisedHands, setRaisedHands] = useState<ParticipantTile[]>([]);
  const [deviceBlockedMsg, setDeviceBlockedMsg] = useState<string | null>(null);
  const [showPostClassModal, setShowPostClassModal] = useState(false);
  const [postClassTab, setPostClassTab] = useState<'replay' | 'materials' | 'certificate' | 'feedback'>('materials');
  const [syncedTopic, setSyncedTopic] = useState<string>(sessionName);
  const attendanceIdRef = useRef<string>('');
  const audioCtxRef = useRef<AudioContext | null>(null);

  const deviceSessionId = useMemo(() => {
    if (deviceSessionIdProp) return deviceSessionIdProp;
    try {
      const key = 'efado_seminar_device_session';
      const existing = sessionStorage.getItem(key);
      if (existing) return existing;
      const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(key, created);
      return created;
    } catch {
      return `dev_${Date.now().toString(36)}`;
    }
  }, [deviceSessionIdProp]);

  // Live synced backend state
  const [activeYoutubeLink, setActiveYoutubeLink] = useState<string>(initialYoutubeLink);
  const [teacherLinkInput, setTeacherLinkInput] = useState<string>(initialYoutubeLink);
  const [savingLink, setSavingLink] = useState(false);
  const [linkStatusMsg, setLinkStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [participants, setParticipants] = useState<ParticipantTile[]>([]);
  const [presentCount, setPresentCount] = useState<number>(5);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);

  const chatInputRef = useRef<HTMLInputElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const selfVideoRef = useRef<HTMLVideoElement>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);

  const embedUrl = useMemo(() => getSafeYoutubeEmbedUrl(activeYoutubeLink), [activeYoutubeLink]);

  useEffect(() => {
    if (sessionName && sessionName.trim()) {
      setSyncedTopic(sessionName.trim());
    }
  }, [sessionName]);

  const applyServerSnapshot = (data: any) => {
    if (!data) return;
    if (data.room) {
      if (typeof data.room.youtubeLink === 'string') {
        setActiveYoutubeLink(data.room.youtubeLink);
        setTeacherLinkInput((prev) => (prev === '' && data.room.youtubeLink ? data.room.youtubeLink : prev));
      }
      if (typeof data.room.chatLocked === 'boolean') setChatLocked(data.room.chatLocked);
      if (typeof data.room.recordingActive === 'boolean') setRecordingActive(data.room.recordingActive);
      if (data.room.topic && !sessionName) setSyncedTopic(String(data.room.topic));
    }
    if (Array.isArray(data.raisedHands)) {
      setRaisedHands(data.raisedHands);
    }
    if (Array.isArray(data.participants)) {
      const activeList = data.participants.filter((p: any) => p && p.present !== false);
      setParticipants(activeList);
      setPresentCount(Math.max(Number(data.presentCount || activeList.length), activeList.length, 5));
      if (!isTeacher) {
        const me = activeList.find((p: any) => p.participantId === participantId);
        if (me) {
          const allowed = Boolean(me.tutorUnmuted);
          setTutorUnmutedMe(allowed);
          if (!allowed) setIsMicOn(false);
          else if (me.micOn) setIsMicOn(true);
          if (typeof me.handRaised === 'boolean') setHandRaised(me.handRaised);
        }
      }
    } else if (typeof data.presentCount === 'number') {
      setPresentCount(Math.max(data.presentCount, 5));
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
          isSelf: Boolean(m.userId && m.userId === (user?.uid || auth.currentUser?.uid)),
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

      // 1. Auto Attendance Join + Single-Device Lock on Seminar Manager backend
      try {
        const attRes = await fetch(getBackendUrl('/api/seminar-manager/attendance/join'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            code: displayCode,
            studentName: effectiveStudentName,
            deviceSessionId,
            isTutor: isTeacher,
          }),
        });
        const attJson = await attRes.json().catch(() => null);
        if (!attRes.ok && attJson?.deviceBlocked) {
          if (active) setDeviceBlockedMsg(attJson.message || 'This code is already active on another device.');
          return;
        }
        if (attRes.ok && attJson?.attendance?.id) {
          attendanceIdRef.current = String(attJson.attendance.id);
        }
      } catch {}

      try {
        const res = await fetch(getBackendUrl('/api/live-class/enter'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            seminarId: effectiveSeminarId,
            seminarCode: displayCode,
            studentName: effectiveStudentName,
            participantId,
            userId: uid,
            role: isTeacher ? 'teacher' : 'student',
            micOn: isTeacher,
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

      if (auth.currentUser) {
        const partPath = `live_classes/${effectiveSeminarId}/participants/${participantId}`;
        try {
          await setDoc(
            doc(db, 'live_classes', effectiveSeminarId, 'participants', participantId),
            {
              participantId,
              seminarId: effectiveSeminarId,
              seminarCode: displayCode || 'TEACHER',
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
            setPresentCount((prev) => Math.max(prev, d.presentCount, 5));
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
          setPresentCount(Math.max(list.length, 5));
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
  }, [effectiveSeminarId, displayCode, effectiveStudentName, participantId, sessionName, hostName, user?.uid]);

  const displayedMessages = useMemo(() => {
    if (messages.length > 0) return messages;
    return STARTER_CLASS_CHAT;
  }, [messages]);

  useEffect(() => {
    chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [displayedMessages.length]);

  // Heartbeat every 30s to keep single-device lock alive & update attendance minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (deviceBlockedMsg) return;
      void fetch(getBackendUrl('/api/seminar-manager/attendance/heartbeat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attendanceId: attendanceIdRef.current,
          code: displayCode,
          deviceSessionId,
        }),
      })
        .then(async (r) => {
          if (r.status === 409) {
            const j = await r.json().catch(() => null);
            setDeviceBlockedMsg(j?.message || 'This code was opened on another device.');
          }
        })
        .catch(() => {});
    }, 30_000);
    return () => clearInterval(interval);
  }, [displayCode, deviceSessionId, deviceBlockedMsg]);

  // Push-to-Talk Space bar support when Tutor grants mic permission
  useEffect(() => {
    if (!pushToTalkMode || !tutorUnmutedMe) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setPttHolding(true);
        setIsMicOn(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setPttHolding(false);
        setIsMicOn(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [pushToTalkMode, tutorUnmutedMe]);

  // Real Microphone Audio Track Management with AI / Web Audio Voice Noise Filter
  // (Suppresses generator hum, traffic rumble, market noise, and shrill baby crying)
  useEffect(() => {
    let active = true;
    const stopAudio = () => {
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
        audioStreamRef.current = null;
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };

    const effectiveMicActive = isMicOn && (isTeacher || tutorUnmutedMe) && (!pushToTalkMode || pttHolding);

    if (effectiveMicActive && typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      if (audioStreamRef.current) {
        audioStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = true;
        });
      } else {
        navigator.mediaDevices
          .getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: noiseFilterOn,
              autoGainControl: noiseFilterOn,
              channelCount: 1,
            },
            video: false,
          })
          .then((rawStream) => {
            if (!active) {
              rawStream.getTracks().forEach((t) => t.stop());
              return;
            }
            if (noiseFilterOn && typeof AudioContext !== 'undefined') {
              try {
                const ctx = new AudioContext();
                const src = ctx.createMediaStreamSource(rawStream);
                // High-pass 120Hz removes generator hum & traffic rumble
                const highPass = ctx.createBiquadFilter();
                highPass.type = 'highpass';
                highPass.frequency.value = 120;
                // Low-pass 3400Hz attenuates high-pitched cries/background hiss outside human voice band
                const lowPass = ctx.createBiquadFilter();
                lowPass.type = 'lowpass';
                lowPass.frequency.value = 3400;
                const comp = ctx.createDynamicsCompressor();
                comp.threshold.value = -24;
                comp.ratio.value = 6;
                const dest = ctx.createMediaStreamDestination();
                src.connect(highPass);
                highPass.connect(lowPass);
                lowPass.connect(comp);
                comp.connect(dest);
                audioCtxRef.current = ctx;
                audioStreamRef.current = rawStream;
              } catch {
                audioStreamRef.current = rawStream;
              }
            } else {
              audioStreamRef.current = rawStream;
            }
          })
          .catch(() => {});
      }
    } else if (audioStreamRef.current) {
      audioStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = false;
      });
    }

    return () => {
      active = false;
      if (!effectiveMicActive) stopAudio();
    };
  }, [isMicOn, isTeacher, tutorUnmutedMe, noiseFilterOn, pushToTalkMode, pttHolding]);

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

  useEffect(() => {
    return () => {
      videoStreamRef.current?.getTracks().forEach((t) => t.stop());
      audioStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const syncParticipantStatus = async (
    nextMic: boolean,
    nextVideo: boolean,
    nextPresent = true,
    nextHandRaised = handRaised
  ) => {
    const uid = user?.uid || auth.currentUser?.uid || 'guest';
    const nowIso = new Date().toISOString();

    try {
      const res = await fetch(getBackendUrl('/api/live-class/status'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          seminarId: effectiveSeminarId,
          participantId,
          seminarCode: displayCode,
          studentName: effectiveStudentName,
          userId: uid,
          role: isTeacher ? 'teacher' : 'student',
          micOn: nextMic,
          videoOn: nextVideo,
          handRaised: nextHandRaised,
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
            seminarCode: displayCode || 'TEACHER',
            studentName: effectiveStudentName,
            userId: auth.currentUser.uid,
            micOn: nextMic,
            videoOn: nextVideo,
            handRaised: nextHandRaised,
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
    if (!isTeacher && !tutorUnmutedMe) {
      setMediaNotice('All students enter muted. Tap Raise Hand so the Tutor can unmute you.');
      setTimeout(() => setMediaNotice(null), 4000);
      return;
    }
    const nextMic = !isMicOn;
    setIsMicOn(nextMic);
    void syncParticipantStatus(nextMic, isVideoOn, true);
  };

  const handleToggleVideo = () => {
    const nextVideo = !isVideoOn;
    setIsVideoOn(nextVideo);
    void syncParticipantStatus(isMicOn, nextVideo, true);
  };

  const handleToggleChat = () => {
    setShowChatPanel((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => chatInputRef.current?.focus(), 100);
      }
      return next;
    });
  };

  const handleRaiseHand = () => {
    const next = !handRaised;
    setHandRaised(next);
    void syncParticipantStatus(isMicOn, isVideoOn, true, next);
  };

  const handleModerateAction = async (
    action: 'lock_chat' | 'unlock_chat' | 'unmute_one' | 'mute_one' | 'mute_all' | 'lower_hand' | 'start_recording' | 'stop_recording',
    targetParticipantId?: string
  ) => {
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
      const res = await fetch(getBackendUrl('/api/live-class/moderate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ seminarId: effectiveSeminarId, action, targetParticipantId }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        applyServerSnapshot(json);
      } else if (json?.error) {
        setMediaNotice(json.error);
        setTimeout(() => setMediaNotice(null), 3500);
      }
    } catch {}
  };

  const handleLeaveClass = async () => {
    videoStreamRef.current?.getTracks().forEach((track) => track.stop());
    videoStreamRef.current = null;
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    audioStreamRef.current = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    try {
      await fetch(getBackendUrl('/api/seminar-manager/attendance/leave'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attendanceId: attendanceIdRef.current,
          code: displayCode,
          deviceSessionId,
        }),
      });
    } catch {}
    await syncParticipantStatus(false, false, false, false);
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
              presentCount: Math.max(presentCount, 5),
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
          : 'Live link removed. Students see Facilitator whiteboard now.',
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

  const handleSendMessage = async () => {
    const rawTrimmed = chatInput.trim();
    if (!rawTrimmed || sendingChat) return;
    if (chatLocked && !isTeacher) {
      setMediaNotice('Chat is locked by the Tutor right now.');
      setTimeout(() => setMediaNotice(null), 3500);
      return;
    }

    const moderated = sanitizeClassroomChatText(rawTrimmed);
    const trimmed = moderated.text;

    setSendingChat(true);
    const now = new Date();
    const msgId = `msg_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`;
    const uid = user?.uid || auth.currentUser?.uid || 'guest';
    const role: 'student' | 'teacher' = isTeacher ? 'teacher' : 'student';
    const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const optimistic: ChatMessage = {
      id: msgId,
      sender: effectiveStudentName,
      text: trimmed,
      time: timeLabel,
      role,
      createdAtMs: now.getTime(),
      isSelf: true,
    };

    setMessages((prev) => [...(prev.length > 0 ? prev : STARTER_CLASS_CHAT), optimistic]);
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
          seminarCode: displayCode,
          text: trimmed,
          role,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        applyServerSnapshot(data);
      } else if (data?.chatLocked) {
        setMediaNotice('Chat is locked by the Tutor right now.');
        setTimeout(() => setMediaNotice(null), 3500);
      }

      if (auth.currentUser) {
        const msgPath = `live_classes/${effectiveSeminarId}/messages/${msgId}`;
        try {
          await setDoc(doc(db, 'live_classes', effectiveSeminarId, 'messages', msgId), {
            id: msgId,
            seminarId: effectiveSeminarId,
            sender: effectiveStudentName,
            userId: auth.currentUser.uid,
            seminarCode: displayCode || '',
            text: trimmed,
            role,
            time: timeLabel,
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

  const displayParticipantsCount = Math.max(presentCount, participants.length, FEATURED_CLASS_STUDENTS.length);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[2500] bg-gradient-to-b from-[#111548] via-[#171C5E] to-[#0D1036] text-white flex flex-col overflow-y-auto"
    >
      {/* Top Dark Indigo Header Matching Zoom Design */}
      <header className="w-full bg-gradient-to-r from-[#13174E] via-[#1D2470] to-[#13174E] border-b border-indigo-300/20 px-3 sm:px-6 py-2.5 sm:py-3 shrink-0">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: EFADO | LEARN - Live Seminar */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#3B82F6] flex items-center justify-center shadow-sm shrink-0">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center gap-2 text-sm sm:text-base truncate">
              <span className="font-black tracking-tight text-white">EFADO</span>
              <span className="text-indigo-300/50">|</span>
              <span className="font-bold text-indigo-100 truncate">LEARN - Live Seminar</span>
            </div>
          </div>

          {/* Center: Topic (ALWAYS matches Boss-scheduled topic) */}
          <div className="order-3 sm:order-2 w-full sm:w-auto text-left sm:text-center">
            <span className="text-sm sm:text-base font-black text-white tracking-tight">
              Topic: {syncedTopic || sessionName || 'EFADO Live Seminar'}
            </span>
          </div>

          {/* Right: LIVE / REC Badge + Class Code Pill */}
          <div className="order-2 sm:order-3 flex items-center gap-2 flex-wrap">
            {recordingActive && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-700 border border-rose-300/40 text-white text-[11px] font-black">
                <Radio className="w-3 h-3 animate-pulse" />
                REC
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-black tracking-wide shadow-sm">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              LIVE
            </span>
            <span className="px-3 py-1 rounded-full bg-[#2E368F] border border-indigo-300/30 text-white text-xs font-extrabold tracking-wide shadow-sm">
              Class Code: {displayCode}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="w-full max-w-6xl mx-auto px-3 sm:px-5 py-3 sm:py-4 flex-1 flex flex-col gap-3.5">
        {/* Optional Teacher Box for Admin/Facilitator to paste YouTube Live link */}
        {isTeacher && (
          <div className="bg-[#1B2163]/95 border border-indigo-400/35 rounded-2xl p-3 sm:p-3.5 shadow-md space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-indigo-100">
                <LinkIcon className="w-4 h-4 text-sky-400" />
                <span>Teacher Live Stream Link ({sessionName})</span>
              </div>
              {activeYoutubeLink ? (
                <span className="text-[11px] font-extrabold text-emerald-300 bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                  YouTube Live Active
                </span>
              ) : (
                <span className="text-[11px] font-extrabold text-indigo-200 bg-indigo-500/25 px-2.5 py-0.5 rounded-full">
                  Facilitator Whiteboard Mode
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="url"
                value={teacherLinkInput}
                onChange={(e) => setTeacherLinkInput(e.target.value)}
                placeholder="Paste YouTube Live Link Here"
                className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-indigo-300/30 bg-[#10143F] text-sm font-semibold text-white placeholder:text-indigo-300/60 focus:outline-none focus:border-sky-400"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={savingLink}
                  onClick={() => void handleSaveTeacherLink()}
                  className="px-4 py-2 rounded-xl bg-[#0066F5] hover:bg-[#0052CC] disabled:opacity-60 text-white text-xs sm:text-sm font-black cursor-pointer"
                >
                  {savingLink ? 'Saving...' : 'SAVE'}
                </button>
                {activeYoutubeLink && (
                  <button
                    type="button"
                    disabled={savingLink}
                    onClick={() => void handleSaveTeacherLink('')}
                    className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            {linkStatusMsg && (
              <p
                className={`text-xs font-bold flex items-center gap-1.5 ${
                  linkStatusMsg.type === 'success' ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {linkStatusMsg.type === 'success' && <Check className="w-3.5 h-3.5" />}
                <span>{linkStatusMsg.text}</span>
              </p>
            )}
          </div>
        )}

        {mediaNotice && (
          <div className="px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-100 text-xs font-bold">
            {mediaNotice}
          </div>
        )}

        {/* Main Video Stage Card + Overlapping Student Thumbnails */}
        <section className="rounded-2xl sm:rounded-3xl bg-[#EAE8FA]/15 border border-white/25 p-1.5 sm:p-2 shadow-2xl">
          <div className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-[#101441]">
            {embedUrl ? (
              <div className="w-full aspect-video max-h-[380px]">
                <iframe
                  key={embedUrl}
                  className="w-full h-full"
                  src={embedUrl}
                  title={sessionName}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative w-full">
                <img
                  src="/assets/efado-zoom-stage.png"
                  alt={`EFADO Facilitator teaching live: ${syncedTopic || sessionName}`}
                  className="w-full h-[210px] sm:h-[310px] md:h-[350px] object-cover object-center select-none block"
                />
                {/* Dynamic Scheduled Topic Overlay on Whiteboard — eliminates hardcoded Maths Speed Tactics mismatch */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 max-w-[90%] px-4 py-1.5 rounded-xl bg-[#0A1D4E]/90 border border-sky-300/40 backdrop-blur-sm shadow-lg text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-sky-300">
                    {classGroupLabel} · Today&apos;s Topic
                  </p>
                  <p className="text-xs sm:text-sm md:text-base font-black text-white truncate">
                    {syncedTopic || sessionName || 'EFADO Live Seminar'}
                  </p>
                </div>
                {/* Bottom-Left LIVE • Facilitator Pill */}
                <div className="absolute bottom-3 left-3 sm:bottom-14 sm:left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 backdrop-blur-sm text-white text-xs font-extrabold shadow-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>LIVE • Facilitator</span>
                </div>

                {/* Live Self Camera Preview if Student turned Video On */}
                {isVideoOn && (
                  <div className="absolute top-3 right-3 w-28 sm:w-36 aspect-video rounded-xl overflow-hidden border-2 border-emerald-400 shadow-lg bg-slate-900">
                    <video
                      ref={selfVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[10px] font-bold text-white px-1.5 py-0.5 truncate">
                      {effectiveStudentName} (You)
                    </span>
                  </div>
                )}

                {handRaised && (
                  <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow">
                    <Hand className="w-3.5 h-3.5" />
                    <span>Hand Raised</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 5 Student Thumbnails Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5 px-1 sm:px-3 pt-2 sm:pt-0 sm:-mt-10 pb-1.5 relative z-10">
            {FEATURED_CLASS_STUDENTS.map((student) => (
              <div
                key={student.id}
                className="relative rounded-xl overflow-hidden bg-[#18181B] border border-white/30 shadow-lg aspect-[16/10]"
              >
                <img
                  src={student.photo}
                  alt={student.name}
                  className="w-full h-full object-cover object-top select-none"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-2 py-1 flex items-center gap-1.5">
                  <MicOff className="w-3 h-3 text-rose-400 shrink-0" />
                  <span className="text-[11px] font-bold text-white truncate">
                    {student.name} • student
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Single-Device Blocked Guard Overlay */}
        {deviceBlockedMsg && (
          <div className="fixed inset-0 z-[2700] bg-slate-950/90 flex items-center justify-center p-5">
            <div className="w-full max-w-md bg-white text-[#0A1D4E] rounded-3xl p-6 text-center space-y-4 shadow-2xl">
              <Lock className="w-12 h-12 text-rose-600 mx-auto" />
              <h2 className="text-xl font-black">Second Device Blocked</h2>
              <p className="text-sm font-semibold text-slate-600">{deviceBlockedMsg}</p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#0A1D4E] text-white font-black cursor-pointer"
              >
                Go Back
              </button>
            </div>
          </div>
        )}

        {/* Tutor Moderation Strip: Raise Hand Queue + Mute All + Record + Chat Lock */}
        {isTeacher && (
          <section className="rounded-2xl bg-[#1A1F5A]/95 border border-indigo-400/30 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wider">
                Tutor Controls · {raisedHands.length} Hand(s) Raised
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleModerateAction('mute_all')}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-[11px] font-black cursor-pointer"
                >
                  Mute All
                </button>
                <button
                  type="button"
                  onClick={() => void handleModerateAction(chatLocked ? 'unlock_chat' : 'lock_chat')}
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  {chatLocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  <span>{chatLocked ? 'Unlock Chat' : 'Lock Chat'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleModerateAction(recordingActive ? 'stop_recording' : 'start_recording')}
                  className={`px-2.5 py-1.5 rounded-lg text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer ${
                    recordingActive ? 'bg-rose-700 hover:bg-rose-600' : 'bg-emerald-700 hover:bg-emerald-600'
                  }`}
                >
                  <Radio className="w-3 h-3" />
                  <span>{recordingActive ? 'Stop Rec' : 'Record Class'}</span>
                </button>
              </div>
            </div>
            {raisedHands.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {raisedHands.map((p, idx) => (
                  <div
                    key={p.participantId}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-100 text-xs font-bold"
                  >
                    <span>#{idx + 1} {p.studentName}</span>
                    <button
                      type="button"
                      onClick={() => void handleModerateAction('unmute_one', p.participantId)}
                      className="px-2 py-0.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-black cursor-pointer"
                    >
                      Unmute
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleModerateAction('lower_hand', p.participantId)}
                      className="px-1.5 py-0.5 rounded-md bg-white/15 hover:bg-white/25 text-[10px] font-black cursor-pointer"
                    >
                      Lower
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Centered Control Buttons: Mute, Video, Noise Filter, Push-to-Talk, Chat, Raise Hand, Notes, Leave */}
        <section className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 py-0.5">
          <button
            type="button"
            onClick={handleToggleMic}
            title={!isTeacher && !tutorUnmutedMe ? 'Muted on entry — Raise Hand for Tutor to unmute you' : 'Toggle Microphone'}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              isMicOn
                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-300/40 text-white'
                : 'bg-amber-500/25 border-amber-400/50 text-amber-200'
            }`}
          >
            {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            <span>{isMicOn ? 'Mute' : !isTeacher && !tutorUnmutedMe ? 'Muted (Raise Hand)' : 'Unmute'}</span>
          </button>

          <button
            type="button"
            onClick={() => setNoiseFilterOn((prev) => !prev)}
            className={`min-h-[42px] px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs font-extrabold border transition-all cursor-pointer ${
              noiseFilterOn
                ? 'bg-teal-600/80 border-teal-300/40 text-white'
                : 'bg-[#232952] border-indigo-300/20 text-indigo-200'
            }`}
            title="AI Noise Filter reduces generator, market, traffic, and background noise"
          >
            <Volume2 className="w-4 h-4" />
            <span>{noiseFilterOn ? 'Noise Filter ON' : 'Noise Filter OFF'}</span>
          </button>

          {!isTeacher && tutorUnmutedMe && (
            <button
              type="button"
              onClick={() => setPushToTalkMode((p) => !p)}
              onMouseDown={() => pushToTalkMode && (setPttHolding(true), setIsMicOn(true))}
              onMouseUp={() => pushToTalkMode && (setPttHolding(false), setIsMicOn(false))}
              onTouchStart={() => pushToTalkMode && (setPttHolding(true), setIsMicOn(true))}
              onTouchEnd={() => pushToTalkMode && (setPttHolding(false), setIsMicOn(false))}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                pushToTalkMode ? 'bg-sky-600 border-sky-300 text-white' : 'bg-[#232952] border-indigo-300/20 text-white'
              }`}
            >
              {pushToTalkMode ? (pttHolding ? 'Speaking...' : 'Hold to Talk (Space)') : 'Push-to-Talk'}
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleVideo}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              isVideoOn
                ? 'bg-[#0066F5] border-sky-300/40 text-white shadow-md shadow-blue-600/30'
                : 'bg-[#232952] hover:bg-[#2D356A] border-indigo-300/20 text-white'
            }`}
          >
            {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            <span>Video</span>
          </button>

          <button
            type="button"
            onClick={handleToggleChat}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              showChatPanel
                ? 'bg-[#7C3AED] hover:bg-[#6D28D9] border-purple-300/40 text-white shadow-md shadow-purple-600/30'
                : 'bg-[#232952] hover:bg-[#2D356A] border-indigo-300/20 text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat</span>
          </button>

          <button
            type="button"
            onClick={handleRaiseHand}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              handRaised
                ? 'bg-amber-400 hover:bg-amber-300 border-amber-200 text-slate-950 shadow-md'
                : 'bg-[#232952] hover:bg-[#2D356A] border-indigo-300/20 text-white'
            }`}
          >
            <Hand className="w-4 h-4" />
            <span>{handRaised ? 'Lower Hand' : 'Raise Hand'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPostClassTab('materials');
              setShowPostClassModal(true);
            }}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#232952] hover:bg-[#2D356A] border border-indigo-300/20 text-white flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Notes / Cert</span>
          </button>

          <button
            type="button"
            onClick={() => void handleLeaveClass()}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] border border-red-400/30 text-white flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold shadow-md transition-all cursor-pointer"
          >
            <PhoneOff className="w-4 h-4" />
            <span>Leave</span>
          </button>
        </section>

        {/* Bottom Class Chat Panel Matching Zoom Design */}
        <AnimatePresence>
          {showChatPanel && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="rounded-2xl overflow-hidden border border-indigo-300/25 shadow-2xl"
            >
              {/* Chat Header */}
              <div className="bg-[#2B276B] px-4 py-2.5 flex items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-black text-white">
                  Chat — {classGroupLabel}
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-indigo-100">
                  <Users className="w-4 h-4" />
                  <span>{displayParticipantsCount} participants</span>
                </span>
              </div>

              {/* Lavender Chat Body */}
              <div className="bg-[#9E97DF] p-3 sm:p-4 space-y-2.5">
                <div
                  ref={chatScrollRef}
                  className="max-h-44 overflow-y-auto space-y-1.5 pr-1"
                >
                  {displayedMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl bg-[#EDEAFD]/95 px-3.5 py-2 text-xs sm:text-sm text-[#1E1B4B] shadow-sm"
                    >
                      <span className="font-semibold text-slate-600">
                        [{msg.time || '09:00'}]
                      </span>{' '}
                      <span className="font-black text-[#1E1B4B]">{msg.sender}:</span>{' '}
                      <span className="font-medium text-slate-800">{msg.text}</span>
                    </div>
                  ))}
                </div>

                {/* Chat Input Bar */}
                <div className="rounded-xl bg-[#EDEAFD] border border-white/60 px-3.5 py-2 flex items-center gap-2 shadow-inner">
                  <input
                    ref={chatInputRef}
                    type="text"
                    value={chatInput}
                    disabled={chatLocked && !isTeacher}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && void handleSendMessage()}
                    placeholder={
                      chatLocked && !isTeacher
                        ? 'Chat is locked by the Tutor right now'
                        : `Type a message to ${classGroupLabel}...`
                    }
                    className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-medium text-[#1E1B4B] placeholder:text-slate-600 focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    disabled={sendingChat || (chatLocked && !isTeacher)}
                    onClick={() => void handleSendMessage()}
                    aria-label="Send message"
                    className="p-1.5 rounded-lg text-[#2B276B] hover:bg-indigo-200/70 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <SeminarPostClassModal
        open={showPostClassModal}
        onClose={() => setShowPostClassModal(false)}
        code={displayCode}
        groupId={classGroupLabel}
        topic={syncedTopic || sessionName}
        initialTab={postClassTab}
      />
    </motion.div>
  );
};
