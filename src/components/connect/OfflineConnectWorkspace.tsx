import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bluetooth,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCheck,
  Clock,
  Copy,
  Download,
  FileText,
  Forward,
  Globe,
  HardDriveDownload,
  Image as ImageIcon,
  KeyRound,
  MapPin,
  Megaphone,
  Mic,
  MicOff,
  MonitorUp,
  NotebookPen,
  Paperclip,
  Phone,
  PhoneOff,
  Plus,
  Radio,
  RefreshCw,
  Reply,
  Satellite,
  Search,
  Send,
  Smartphone,
  Smile,
  Sparkles,
  StickyNote,
  Users,
  Video,
  Vote,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  type OfflineActivationLicense,
  type OfflineConnectMessage,
  type OfflineGroupRoom,
  type OfflinePeerPresence,
  type OfflineTransportChannel,
} from '../../constants/offlineConnectConfig';
import {
  broadcastOverLocalMesh,
  cacheGroupsLocally,
  cachePeersLocally,
  cacheStatusesLocally,
  chooseBestTransportChannel,
  downloadMediaOnceForOffline,
  encodeUltraCompactSatellitePacket,
  enqueueOfflineMessage,
  flushOfflineMessageQueue,
  getCachedGroups,
  getCachedOfflineMedia,
  getCachedPeers,
  getCachedStatuses,
  getLocalMessagesForRoom,
  getOrCreateOfflineDeviceId,
  getQueuedOfflineMessages,
  getSavedOfflineMessages,
  listCachedOfflineMediaIds,
  saveMessageLocally,
  scanNearbyBluetoothPeers,
  searchAllLocalMessages,
  subscribeLocalMesh,
  toggleBookmarkOfflineMessage,
  type CachedOfflineMedia,
  type OfflineStatusItem,
} from '../../services/offlineConnectEngine';
import type { UserProfile } from '../../types';

interface OfflineConnectWorkspaceProps {
  user: UserProfile;
  license: OfflineActivationLicense;
  daysLeft: number;
  isOnline: boolean;
  onOpenPinModal: (tab?: 'BUY' | 'ACTIVATE') => void;
  onSwitchToNormalMode: () => void;
}

const CHANNEL_LABELS: Record<OfflineTransportChannel | 'AUTO', string> = {
  AUTO: 'Auto Best Channel',
  BLUETOOTH_MESH: 'Bluetooth Mesh (Nearby)',
  WIFI_DIRECT: 'Wi-Fi Direct / P2P',
  LOCAL_MESH: 'Local Compound Mesh',
  LOW_DATA_API: 'Low-Data API (Global)',
  MESH_RELAY: 'Mesh Relay Queue',
  SMS_FALLBACK: 'SMS Fallback API',
  GPS_ROUTING: 'GPS / Location Route',
  SATELLITE_READY: 'Satellite-Ready Packet',
};

const QUICK_STICKERS = [
  'No Data, No Wahala!',
  'Lagos -> Abuja -> Abroad',
  'Active in EFADO HUB',
  'Voice Note Sent',
  'Saved Offline Forever',
  'Connected Nearby!',
];

const QUICK_EMOJIS = ['❤️', '🔥', '😂', '🙏', '✅', '🚀', '📡', '💬'];

export const OfflineConnectWorkspace: React.FC<OfflineConnectWorkspaceProps> = ({
  user,
  license,
  isOnline,
  onOpenPinModal,
  onSwitchToNormalMode,
}) => {
  const deviceId = useMemo(() => getOrCreateOfflineDeviceId(), []);
  const myName = useMemo(
    () => user?.displayName || license.userName || 'EFADO HUB Member',
    [user?.displayName, license.userName]
  );
  const myUid = useMemo(() => user?.uid || deviceId, [user?.uid, deviceId]);

  const [myCity, setMyCity] = useState('Lagos');
  const [myCountry, setMyCountry] = useState('Nigeria');
  const [myHubSpot, setMyHubSpot] = useState('Same School / Campus Hall');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [preferredChannel, setPreferredChannel] = useState<OfflineTransportChannel | 'AUTO'>('AUTO');
  const [subTab, setSubTab] = useState<'CHAT' | 'STATUS' | 'SAVED' | 'SMS_SAT'>('CHAT');

  // Groups, Peers, Statuses & Messages
  const [groups, setGroups] = useState<OfflineGroupRoom[]>([
    {
      id: 'efado_hub_global_lounge',
      name: 'EFADO HUB Global Lounge',
      description: 'Connect Near & Far — Lagos to Abuja to Abroad',
      joinCode: 'EFD-EFADO1',
      category: 'COMMUNITY',
      ownerId: 'efado_hub_system',
      ownerName: 'EFADO HUB',
      memberCount: 1,
      createdAtIso: new Date().toISOString(),
    },
  ]);
  const [activeRoomId, setActiveRoomId] = useState<string>('efado_hub_global_lounge');
  const [activeRoomTitle, setActiveRoomTitle] = useState<string>('EFADO HUB Global Lounge');

  const [nearYouPeers, setNearYouPeers] = useState<OfflinePeerPresence[]>([]);
  const [anywherePeers, setAnywherePeers] = useState<OfflinePeerPresence[]>([]);
  const [messages, setMessages] = useState<OfflineConnectMessage[]>([]);
  const [queuedCount, setQueuedCount] = useState(0);
  const [savedMessages, setSavedMessages] = useState<OfflineConnectMessage[]>([]);
  const [statuses, setStatuses] = useState<OfflineStatusItem[]>([]);
  const [cachedMediaIds, setCachedMediaIds] = useState<Set<string>>(new Set());
  const [offlineMediaPreviews, setOfflineMediaPreviews] = useState<Record<string, CachedOfflineMedia>>({});

  // Composer & Actions
  const [msgText, setMsgText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [globalSearchResults, setGlobalSearchResults] = useState<OfflineConnectMessage[] | null>(null);
  const [replyTo, setReplyTo] = useState<{ id: string; senderName: string; snippet: string } | null>(null);
  const [forwardMsg, setForwardMsg] = useState<OfflineConnectMessage | null>(null);
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptA, setPollOptA] = useState('');
  const [pollOptB, setPollOptB] = useState('');
  const [showNoteComposer, setShowNoteComposer] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  // Group Create & Join Modals
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupCat, setNewGroupCat] = useState<'GROUP' | 'COMMUNITY' | 'BROADCAST'>('GROUP');
  const [joinCodeInput, setJoinCodeInput] = useState('');

  // Status Composer
  const [statusCaption, setStatusCaption] = useState('');

  // SMS Fallback & Satellite Packet
  const [smsPhone, setSmsPhone] = useState('');
  const [smsPacketText, setSmsPacketText] = useState('');
  const [smsPreviewUri, setSmsPreviewUri] = useState<string | null>(null);

  // Voice Note Recording
  const [isRecording, setIsRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Live Call + Screen Share (WebRTC Local & Remote Simulation / P2P Ready)
  const [callState, setCallState] = useState<{
    active: boolean;
    kind: 'VOICE' | 'VIDEO' | 'SCREEN_SHARE' | 'GROUP_CALL';
    muted: boolean;
  } | null>(null);
  const localMediaRef = useRef<HTMLVideoElement | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);

  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (msg: string) => {
    setBannerMsg(msg);
  };

  // Refresh queued & cached media indicators
  const refreshLocalMeta = useCallback(async () => {
    const [q, saved, mediaIds] = await Promise.all([
      getQueuedOfflineMessages(),
      getSavedOfflineMessages(),
      listCachedOfflineMediaIds(),
    ]);
    setQueuedCount(q.length);
    setSavedMessages(saved);
    setCachedMediaIds(mediaIds);
  }, []);

  // Load room messages (IndexedDB + Backend sync when online)
  const loadRoomMessages = useCallback(
    async (roomId: string) => {
      const localList = await getLocalMessagesForRoom(roomId);
      setMessages(localList);

      if (isOnline) {
        try {
          const resp = await fetch(`/api/offline-connect/messages?roomId=${encodeURIComponent(roomId)}`);
          if (resp.ok) {
            const json = await resp.json();
            const remoteList: OfflineConnectMessage[] = Array.isArray(json?.messages) ? json.messages : [];
            for (const m of remoteList) {
              await saveMessageLocally(m);
            }
            const merged = await getLocalMessagesForRoom(roomId);
            setMessages(merged);
          }
        } catch {
          // Offline-resilient: keep IndexedDB list
        }
      }
    },
    [isOnline]
  );

  // Discovery + Groups + Statuses hydration
  const loadHubDirectory = useCallback(async () => {
    if (!isOnline) {
      const [cg, cp, cs] = await Promise.all([getCachedGroups(), getCachedPeers(), getCachedStatuses()]);
      if (cg.length > 0) setGroups(cg);
      if (cp.length > 0) {
        setNearYouPeers(cp.filter((p) => p.channels?.includes('BLUETOOTH_MESH') || p.city === myCity));
        setAnywherePeers(cp);
      }
      if (cs.length > 0) setStatuses(cs);
      return;
    }

    try {
      await fetch('/api/offline-connect/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          peerId: deviceId,
          uid: myUid,
          displayName: myName,
          city: myCity,
          country: myCountry,
          hubSpot: myHubSpot,
          lat: coords?.lat ?? null,
          lng: coords?.lng ?? null,
          mode: 'OFFLINE',
          pinActivated: true,
          channels: ['BLUETOOTH_MESH', 'WIFI_DIRECT', 'LOCAL_MESH', 'LOW_DATA_API', 'MESH_RELAY', 'GPS_ROUTING', 'SATELLITE_READY'],
        }),
      });

      const params = new URLSearchParams({
        peerId: deviceId,
        city: myCity,
        hubSpot: myHubSpot,
      });
      if (coords) {
        params.set('lat', String(coords.lat));
        params.set('lng', String(coords.lng));
      }

      const [discRes, grpRes, stRes] = await Promise.all([
        fetch(`/api/offline-connect/discovery?${params.toString()}`),
        fetch('/api/offline-connect/groups'),
        fetch('/api/offline-connect/statuses'),
      ]);

      if (discRes.ok) {
        const d = await discRes.json();
        const ny: OfflinePeerPresence[] = d.nearYou || [];
        const aw: OfflinePeerPresence[] = d.friendsAnywhere || [];
        setNearYouPeers(ny);
        setAnywherePeers(aw);
        await cachePeersLocally([...ny, ...aw]);
      }
      if (grpRes.ok) {
        const g = await grpRes.json();
        if (Array.isArray(g.groups) && g.groups.length > 0) {
          setGroups(g.groups);
          await cacheGroupsLocally(g.groups);
        }
      }
      if (stRes.ok) {
        const s = await stRes.json();
        if (Array.isArray(s.statuses)) {
          setStatuses(s.statuses);
          await cacheStatusesLocally(s.statuses);
        }
      }
    } catch {
      // Fallback to local cache cleanly
    }
  }, [isOnline, deviceId, myUid, myName, myCity, myCountry, myHubSpot, coords]);

  useEffect(() => {
    refreshLocalMeta();
    loadRoomMessages(activeRoomId);
    loadHubDirectory();
  }, [activeRoomId, refreshLocalMeta, loadRoomMessages, loadHubDirectory]);

  // Listen to Local BroadcastChannel Mesh (Zero-data instant same-device/local mesh)
  useEffect(() => {
    broadcastOverLocalMesh({
      type: 'PEER_PING',
      payload: {
        peerId: deviceId,
        uid: myUid,
        displayName: myName,
        city: myCity,
        country: myCountry,
        hubSpot: myHubSpot,
        mode: 'OFFLINE',
        pinActivated: true,
        channels: ['LOCAL_MESH', 'WIFI_DIRECT'],
        lastSeenIso: new Date().toISOString(),
        online: true,
      },
    });

    const unsubMesh = subscribeLocalMesh(async (ev) => {
      if (ev.type === 'MESSAGE' && ev.payload?.clientMsgId) {
        const incoming = ev.payload as OfflineConnectMessage;
        await saveMessageLocally(incoming);
        if (incoming.roomId === activeRoomId) {
          setMessages((prev) =>
            prev.some((m) => m.clientMsgId === incoming.clientMsgId)
              ? prev
              : [...prev, incoming].sort((a, b) => a.createdAtMs - b.createdAtMs)
          );
        }
        refreshLocalMeta();
      } else if (ev.type === 'PEER_PING' && ev.payload?.peerId && ev.payload.peerId !== deviceId) {
        const p = ev.payload as OfflinePeerPresence;
        setNearYouPeers((prev) => [p, ...prev.filter((x) => x.peerId !== p.peerId)]);
      }
    });

    return () => unsubMesh();
  }, [activeRoomId, deviceId, myUid, myName, myCity, myCountry, myHubSpot, refreshLocalMeta]);

  // Live SSE Stream when online
  useEffect(() => {
    if (!isOnline) return;
    const es = new EventSource(`/api/offline-connect/stream?roomId=${encodeURIComponent(activeRoomId)}`);
    es.addEventListener('message', async (ev: MessageEvent) => {
      try {
        const incoming = JSON.parse(ev.data) as OfflineConnectMessage;
        await saveMessageLocally(incoming);
        if (incoming.roomId === activeRoomId) {
          setMessages((prev) => {
            const idx = prev.findIndex((m) => m.clientMsgId === incoming.clientMsgId);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = incoming;
              return copy;
            }
            return [...prev, incoming].sort((a, b) => a.createdAtMs - b.createdAtMs);
          });
        }
      } catch {
        // Ignore
      }
    });
    es.addEventListener('message_update', async (ev: MessageEvent) => {
      try {
        const updated = JSON.parse(ev.data) as OfflineConnectMessage;
        await saveMessageLocally(updated);
        setMessages((prev) =>
          prev.map((m) => (m.clientMsgId === updated.clientMsgId ? updated : m))
        );
      } catch {
        // Ignore
      }
    });
    return () => es.close();
  }, [isOnline, activeRoomId]);

  // Automatic Offline Queue Sync when connectivity returns
  const handleFlushQueue = useCallback(async () => {
    const res = await flushOfflineMessageQueue();
    if (res.syncedCount > 0) {
      notify(`Auto-Synced ${res.syncedCount} offline message${res.syncedCount === 1 ? '' : 's'} with zero loss!`);
      await loadRoomMessages(activeRoomId);
    }
    await refreshLocalMeta();
  }, [activeRoomId, loadRoomMessages, refreshLocalMeta]);

  useEffect(() => {
    if (isOnline) {
      void handleFlushQueue();
    }
    const timer = setInterval(() => {
      if (navigator.onLine) void handleFlushQueue();
    }, 15_000);
    return () => clearInterval(timer);
  }, [isOnline, handleFlushQueue]);

  // GPS Coordinates detection for GPS / Location Routing
  const handleDetectGpsLocation = () => {
    if (!navigator.geolocation) {
      notify('Geolocation unavailable on this device. Manual City routing stays active.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        notify(
          `GPS Routing calibrated (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}) — Near & Far discovery updated!`
        );
      },
      () => notify('GPS permission declined — routing continues via Mesh & Low-Data API.')
    );
  };

  // Core Limitless Send Function (Zero-loss Queue + Multi-Channel + Mesh Broadcast)
  const dispatchMessage = async (payload: {
    content: string;
    msgType: OfflineConnectMessage['msgType'];
    mediaUrl?: string | null;
    fileName?: string | null;
    fileSizeBytes?: number | null;
    mimeType?: string | null;
    voiceDuration?: number;
    poll?: OfflineConnectMessage['poll'];
    forwardedFrom?: string | null;
    targetRoomId?: string;
    targetRoomName?: string;
  }) => {
    const targetRoom = payload.targetRoomId || activeRoomId;
    const clientMsgId = `cm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const nowMs = Date.now();
    const channel = chooseBestTransportChannel({
      mode: 'OFFLINE',
      online: isOnline,
      preferred: preferredChannel,
      hasNearbyMeshPeer: nearYouPeers.some((p) => p.channels?.includes('WIFI_DIRECT')),
      hasBluetoothPeer: nearYouPeers.some((p) => p.channels?.includes('BLUETOOTH_MESH')),
      hasCoords: Boolean(coords),
    });

    const msg: OfflineConnectMessage = {
      id: `msg_${clientMsgId}`,
      clientMsgId,
      roomId: targetRoom,
      roomName: payload.targetRoomName || activeRoomTitle,
      senderId: myUid,
      senderName: myName,
      content: payload.content,
      msgType: payload.msgType,
      mediaUrl: payload.mediaUrl || null,
      fileName: payload.fileName || null,
      fileSizeBytes: payload.fileSizeBytes ?? null,
      mimeType: payload.mimeType || null,
      voiceDuration: payload.voiceDuration,
      poll: payload.poll || null,
      replyTo: replyTo ? { ...replyTo } : null,
      forwardedFrom: payload.forwardedFrom || null,
      reactions: {},
      savedOffline: false,
      downloadedOffline: Boolean(payload.mediaUrl?.startsWith('data:')),
      transportChannel: channel,
      queueStatus: isOnline ? 'SYNCED' : 'QUEUED',
      mode: 'OFFLINE',
      createdAtMs: nowMs,
      createdAtIso: new Date(nowMs).toISOString(),
    };

    // 1. Always save locally first & broadcast over local zero-data mesh immediately
    await enqueueOfflineMessage(msg);
    broadcastOverLocalMesh({ type: 'MESSAGE', payload: { ...msg, queueStatus: 'DELIVERED_NEARBY' } });

    if (targetRoom === activeRoomId) {
      setMessages((prev) => [...prev, msg]);
    }
    setReplyTo(null);
    await refreshLocalMeta();

    // 2. If network is reachable, sync to backend immediately (or leave in IndexedDB queue until signal returns)
    if (isOnline && channel !== 'SMS_FALLBACK') {
      try {
        const resp = await fetch('/api/offline-connect/messages/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(msg),
        });
        if (resp.ok) {
          const j = await resp.json();
          const syncedMsg = (j?.message || { ...msg, queueStatus: 'SYNCED' }) as OfflineConnectMessage;
          await saveMessageLocally(syncedMsg);
          await flushOfflineMessageQueue();
          if (targetRoom === activeRoomId) {
            setMessages((prev) =>
              prev.map((m) => (m.clientMsgId === syncedMsg.clientMsgId ? syncedMsg : m))
            );
          }
          await refreshLocalMeta();
        }
      } catch {
        // Stays cleanly queued in IndexedDB for automatic retry
      }
    } else if (channel === 'SMS_FALLBACK') {
      const packet = encodeUltraCompactSatellitePacket({
        roomId: targetRoom,
        senderName: myName,
        content: payload.content,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      setSmsPacketText(packet);
      setSmsPreviewUri(`sms:?body=${encodeURIComponent(packet)}`);
      notify('Queued in Offline Mesh + packaged SMS Fallback relay ready!');
    }
  };

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = msgText.trim();
    if (!clean) return;
    setMsgText('');
    await dispatchMessage({
      content: clean,
      msgType: activeRoomId.includes('broadcast') ? 'broadcast' : 'text',
    });
  };

  // File / Video / Image / PDF / Document upload + automatic Download-Once caching
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => reject(new Error('Could not read file'));
      r.readAsDataURL(file);
    });

    const mime = file.type || 'application/octet-stream';
    let msgType: OfflineConnectMessage['msgType'] = 'file';
    if (mime.startsWith('image/')) msgType = 'image';
    else if (mime.startsWith('video/')) msgType = 'video';
    else if (mime.startsWith('audio/')) msgType = 'voice';
    else if (mime === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) msgType = 'pdf';
    else if (file.name.toLowerCase().endsWith('.doc') || file.name.toLowerCase().endsWith('.docx') || file.name.toLowerCase().endsWith('.txt')) msgType = 'document';

    let finalMediaUrl = dataUrl;
    if (isOnline) {
      try {
        const upRes = await fetch('/api/offline-connect/media/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl, fileName: file.name }),
        });
        if (upRes.ok) {
          const upJson = await upRes.json();
          if (upJson?.mediaUrl) finalMediaUrl = upJson.mediaUrl;
        }
      } catch {
        // Fallback keeps dataUrl inside offline local vault
      }
    }

    // Download Once automatically into IndexedDB so sender & peers can watch offline!
    await downloadMediaOnceForOffline({
      mediaUrl: dataUrl,
      fileName: file.name,
      mimeType: mime,
    });
    if (finalMediaUrl !== dataUrl) {
      const mediaKey = finalMediaUrl.split('/').pop() || finalMediaUrl;
      await downloadMediaOnceForOffline({
        mediaUrl: dataUrl,
        fileName: file.name,
        mimeType: mime,
      });
      setOfflineMediaPreviews((prev) => ({
        ...prev,
        [mediaKey]: {
          mediaId: mediaKey,
          dataUrl,
          mimeType: mime,
          fileName: file.name,
          sizeBytes: file.size,
          cachedAtIso: new Date().toISOString(),
        },
      }));
    }

    await dispatchMessage({
      content: `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`,
      msgType,
      mediaUrl: finalMediaUrl,
      fileName: file.name,
      fileSizeBytes: file.size,
      mimeType: mime,
    });
  };

  // Voice Note Recorder
  const handleToggleVoiceRecord = async () => {
    if (isRecording) {
      recorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      let sec = 0;
      setRecSec(0);
      const timer = setInterval(() => {
        sec += 1;
        setRecSec(sec);
      }, 1000);

      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const dataUrl = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ''));
          r.readAsDataURL(blob);
        });
        let mediaUrl = dataUrl;
        if (isOnline) {
          try {
            const up = await fetch('/api/offline-connect/media/upload', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ dataUrl, fileName: `voice_${Date.now()}.webm` }),
            });
            if (up.ok) {
              const j = await up.json();
              if (j?.mediaUrl) mediaUrl = j.mediaUrl;
            }
          } catch {
            // Keep inline dataUrl
          }
        }
        await dispatchMessage({
          content: `Voice Note (${Math.max(1, sec)}s)`,
          msgType: 'voice',
          mediaUrl,
          fileName: `voice_${Date.now()}.webm`,
          mimeType: 'audio/webm',
          voiceDuration: Math.max(1, sec),
        });
      };
      mr.start();
      recorderRef.current = mr;
      setIsRecording(true);
    } catch {
      notify('Microphone permission is needed to record a Voice Note.');
    }
  };

  // Voice Call / Video Call / Screen Share / Group Call
  const handleStartSession = async (kind: 'VOICE' | 'VIDEO' | 'SCREEN_SHARE' | 'GROUP_CALL') => {
    try {
      let stream: MediaStream;
      if (kind === 'SCREEN_SHARE') {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      } else {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: kind === 'VIDEO' || kind === 'GROUP_CALL',
        });
      }
      activeStreamRef.current = stream;
      setCallState({ active: true, kind, muted: false });
      setTimeout(() => {
        if (localMediaRef.current) {
          localMediaRef.current.srcObject = stream;
        }
      }, 100);
      await dispatchMessage({
        content: `Started ${kind.replace('_', ' ')} session in ${activeRoomTitle}`,
        msgType: kind === 'SCREEN_SHARE' ? 'screen_share' : 'call_signal',
      });
    } catch {
      notify(`Could not access ${kind === 'SCREEN_SHARE' ? 'screen share' : 'camera/microphone'}.`);
    }
  };

  const handleEndSession = () => {
    activeStreamRef.current?.getTracks().forEach((t) => t.stop());
    activeStreamRef.current = null;
    setCallState(null);
  };

  // Open 1-to-1 Chat with any peer (Nearby or Anywhere)
  const openPeerDirectChat = (peer: OfflinePeerPresence) => {
    const dmRoomId = `dm_${[myUid, peer.uid].sort().join('_').slice(0, 64)}`;
    setActiveRoomId(dmRoomId);
    setActiveRoomTitle(`1-to-1: ${peer.displayName} (${peer.city || 'EFADO HUB'})`);
    setSubTab('CHAT');
    notify(`Connected 1-to-1 with ${peer.displayName} — send text, voice, video or files anytime!`);
  };

  const handleDownloadMediaOffline = async (msg: OfflineConnectMessage) => {
    if (!msg.mediaUrl) return;
    const cached = await downloadMediaOnceForOffline({
      mediaUrl: msg.mediaUrl,
      fileName: msg.fileName || undefined,
      mimeType: msg.mimeType || undefined,
      clientMsgId: msg.clientMsgId,
    });
    if (cached) {
      setOfflineMediaPreviews((prev) => ({ ...prev, [cached.mediaId]: cached }));
      await refreshLocalMeta();
      notify(`Saved "${cached.fileName}" offline — watch anytime with zero data!`);
    }
  };

  const handleResolveOfflineMedia = async (msg: OfflineConnectMessage) => {
    if (!msg.mediaUrl) return;
    const key = msg.mediaUrl.split('/').pop() || msg.mediaUrl;
    if (offlineMediaPreviews[key]) return;
    const hit = await getCachedOfflineMedia(key);
    if (hit) {
      setOfflineMediaPreviews((prev) => ({ ...prev, [key]: hit }));
    }
  };

  const displayedMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.content?.toLowerCase().includes(q) ||
        m.senderName?.toLowerCase().includes(q) ||
        m.fileName?.toLowerCase().includes(q)
    );
  }, [messages, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Top Limitless Mode B Telemetry & Controls Strip */}
      <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#0A4D2E] p-4 shadow-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0A4D2E] text-[#FDE047] flex items-center justify-center shrink-0">
              <WifiOff className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-[#0A1D4E]">
                  MODE B: OFFLINE CONNECT MODE — LIMITLESS
                </h2>
                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-md bg-[#0A4D2E] text-[#FDE047]">
                  No Data, No Wahala
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-700">
                Near (Bluetooth + Wi-Fi Direct + Local Mesh) &amp; Far Away (Low-Data API + Mesh Relay + SMS + GPS + Satellite-Ready)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleFlushQueue}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0A1D4E] text-white text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#FDE047]" />
              <span>{queuedCount > 0 ? `Sync Queue (${queuedCount})` : 'Queue Synced (0)'}</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                const res = await scanNearbyBluetoothPeers();
                notify(res.note);
                if (res.foundPeer) {
                  setNearYouPeers((prev) => [res.foundPeer!, ...prev.filter((p) => p.peerId !== res.foundPeer!.peerId)]);
                }
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-[#0A1D4E] border border-[#0A1D4E]/20 text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Bluetooth className="w-4 h-4 text-[#0F4C8C]" />
              <span>Bluetooth Scan</span>
            </button>

            <button
              type="button"
              onClick={handleDetectGpsLocation}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-[#0A4D2E] border border-[#0A4D2E]/20 text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <MapPin className="w-4 h-4" />
              <span>GPS Route</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenPinModal('BUY')}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#FAF7F0] text-[#0A1D4E] border border-[#0A1D4E]/25 text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#0A4D2E]" />
              <span>Renew / View PIN</span>
            </button>
          </div>
        </div>

        {/* Location & Transport Channel Auto-Router Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 pt-2 border-t border-amber-200/70">
          <input
            value={myHubSpot}
            onChange={(e) => setMyHubSpot(e.target.value)}
            placeholder="Your School / Church / Hall"
            className="min-h-[38px] px-3 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs font-bold text-[#0A1D4E]"
          />
          <input
            value={myCity}
            onChange={(e) => setMyCity(e.target.value)}
            placeholder="Your City (e.g. Lagos, Abuja, London)"
            className="min-h-[38px] px-3 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs font-bold text-[#0A1D4E]"
          />
          <input
            value={myCountry}
            onChange={(e) => setMyCountry(e.target.value)}
            placeholder="Country"
            className="min-h-[38px] px-3 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs font-bold text-[#0A1D4E]"
          />
          <select
            value={preferredChannel}
            onChange={(e) => setPreferredChannel(e.target.value as any)}
            className="min-h-[38px] px-3 rounded-xl bg-[#0A4D2E] text-white text-xs font-black"
          >
            {(Object.keys(CHANNEL_LABELS) as Array<keyof typeof CHANNEL_LABELS>).map((ch) => (
              <option key={ch} value={ch}>
                Channel: {CHANNEL_LABELS[ch]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {bannerMsg && (
        <div className="p-3 rounded-2xl bg-[#0A1D4E] text-white text-xs sm:text-sm font-bold flex items-center justify-between gap-2 shadow">
          <span>{bannerMsg}</span>
          <button type="button" onClick={() => setBannerMsg(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Strip for Mode B Sections */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'CHAT' as const, label: 'Chats, Groups & Calls', icon: Users },
            { id: 'STATUS' as const, label: `Status & Stories (${statuses.length})`, icon: Sparkles },
            { id: 'SAVED' as const, label: `Saved Offline (${savedMessages.length})`, icon: BookmarkCheck },
            { id: 'SMS_SAT' as const, label: 'SMS & Satellite Relay', icon: Satellite },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  subTab === item.id
                    ? 'bg-[#0A4D2E] text-white shadow'
                    : 'bg-[#FFFDF7] text-[#0A1D4E] border border-[#0A1D4E]/20 hover:bg-emerald-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onSwitchToNormalMode}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0A1D4E] text-[#FDE047] text-xs font-black whitespace-nowrap"
        >
          SWITCH MODE -&gt; Normal Mode
        </button>
      </div>

      {/* Active Call / Screen Share Viewport */}
      {callState?.active && (
        <div className="p-4 rounded-3xl bg-[#0A1D4E] text-white space-y-3 border-2 border-[#FDE047] shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#FDE047] animate-pulse" />
              <span className="font-black text-sm">
                LIVE {callState.kind.replace('_', ' ')} — {activeRoomTitle}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !callState.muted;
                  activeStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = !next));
                  setCallState({ ...callState, muted: next });
                }}
                className="px-3 py-1.5 rounded-xl bg-white/15 text-xs font-bold inline-flex items-center gap-1"
              >
                {callState.muted ? <MicOff className="w-4 h-4 text-rose-300" /> : <Mic className="w-4 h-4 text-emerald-300" />}
                <span>{callState.muted ? 'Muted' : 'Mic On'}</span>
              </button>
              <button
                type="button"
                onClick={handleEndSession}
                className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black inline-flex items-center gap-1"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End</span>
              </button>
            </div>
          </div>
          {(callState.kind === 'VIDEO' || callState.kind === 'SCREEN_SHARE' || callState.kind === 'GROUP_CALL') && (
            <video
              ref={localMediaRef}
              autoPlay
              muted
              playsInline
              className="w-full max-h-64 rounded-2xl bg-black object-contain"
            />
          )}
        </div>
      )}

      {/* SUBTAB: STATUS & STORIES */}
      {subTab === 'STATUS' && (
        <section className="rounded-3xl bg-[#FFFDF7] border border-emerald-200 p-5 space-y-4 shadow">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-[#0A1D4E]">24h Status & Stories (Cached Offline)</h3>
            <div className="flex flex-1 max-w-md gap-2">
              <input
                value={statusCaption}
                onChange={(e) => setStatusCaption(e.target.value)}
                placeholder="Post a 24h update to EFADO HUB..."
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!statusCaption.trim()) return;
                  const newStatus: OfflineStatusItem = {
                    id: `st_${Date.now()}`,
                    userId: myUid,
                    ownerName: myName,
                    caption: statusCaption.trim(),
                    kind: 'text',
                    createdAtMs: Date.now(),
                    createdAtIso: new Date().toISOString(),
                    expiresAtMs: Date.now() + 86_400_000,
                  };
                  setStatusCaption('');
                  setStatuses((prev) => [newStatus, ...prev]);
                  await cacheStatusesLocally([newStatus]);
                  if (isOnline) {
                    await fetch('/api/offline-connect/statuses', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(newStatus),
                    }).catch(() => {});
                  }
                  notify('Status posted & saved for offline viewing!');
                }}
                className="min-h-[40px] px-4 rounded-xl bg-[#0A4D2E] text-white text-xs font-black whitespace-nowrap"
              >
                Post Story
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {statuses.map((st) => (
              <div key={st.id} className="p-4 rounded-2xl bg-[#FAF7F0] border border-[#0A4D2E]/20 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#0A1D4E]">{st.ownerName}</span>
                  <span className="text-[10px] font-bold text-[#0A4D2E]">
                    {new Date(st.createdAtIso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-800">{st.caption}</p>
              </div>
            ))}
            {statuses.length === 0 && (
              <p className="text-xs text-slate-500 col-span-full">No active 24h stories yet. Post the first update!</p>
            )}
          </div>
        </section>
      )}

      {/* SUBTAB: SAVED MESSAGES OFFLINE */}
      {subTab === 'SAVED' && (
        <section className="rounded-3xl bg-[#FFFDF7] border border-emerald-200 p-5 space-y-3 shadow">
          <h3 className="text-base font-black text-[#0A1D4E]">Saved Messages Offline Vault ({savedMessages.length})</h3>
          {savedMessages.map((m) => (
            <div key={m.clientMsgId} className="p-3.5 rounded-2xl bg-[#FAF7F0] border border-amber-200 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black text-[#0A4D2E]">
                  {m.senderName} · {m.roomName || m.roomId}
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{m.content}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await toggleBookmarkOfflineMessage(m.clientMsgId);
                  await refreshLocalMeta();
                }}
                className="text-xs font-black text-rose-700"
              >
                Remove
              </button>
            </div>
          ))}
          {savedMessages.length === 0 && (
            <p className="text-xs text-slate-500">Tap the bookmark icon on any chat message to save it permanently offline.</p>
          )}
        </section>
      )}

      {/* SUBTAB: SMS FALLBACK & SATELLITE-READY PACKET RELAY */}
      {subTab === 'SMS_SAT' && (
        <section className="rounded-3xl bg-[#FFFDF7] border border-[#0A1D4E]/30 p-5 space-y-4 shadow">
          <div>
            <h3 className="text-base font-black text-[#0A1D4E]">
              SMS Fallback API &amp; Satellite-Ready Compact Packet Relay
            </h3>
            <p className="text-xs font-semibold text-slate-600">
              Send messages anywhere (Lagos, Abuja, Abroad) with zero normal mobile data using compact EFADO SMS packets or Satellite-ready string relay.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              value={smsPhone}
              onChange={(e) => setSmsPhone(e.target.value)}
              placeholder="Recipient Phone (+234...)"
              className="min-h-[42px] px-3 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
            <input
              value={smsPacketText}
              onChange={(e) => setSmsPacketText(e.target.value)}
              placeholder="Short message to relay..."
              className="sm:col-span-2 min-h-[42px] px-3 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                if (!smsPacketText.trim()) return;
                const pkt = encodeUltraCompactSatellitePacket({
                  roomId: activeRoomId,
                  senderName: myName,
                  content: smsPacketText.trim(),
                  lat: coords?.lat,
                  lng: coords?.lng,
                });
                const cleanTel = smsPhone.replace(/[^\d+]/g, '');
                const uri = cleanTel
                  ? `sms:${cleanTel}?body=${encodeURIComponent(pkt)}`
                  : `sms:?body=${encodeURIComponent(pkt)}`;
                setSmsPreviewUri(uri);
                if (isOnline) {
                  await fetch('/api/offline-connect/sms-fallback/dispatch', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      phone: smsPhone,
                      roomId: activeRoomId,
                      senderName: myName,
                      text: smsPacketText.trim(),
                    }),
                  }).catch(() => {});
                }
                notify('Compact SMS / Satellite packet generated cleanly!');
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#0A4D2E] text-white text-xs font-black inline-flex items-center gap-1.5"
            >
              <Smartphone className="w-4 h-4" />
              <span>Dispatch via SMS / Satellite Packet</span>
            </button>
            {smsPreviewUri && (
              <a
                href={smsPreviewUri}
                className="min-h-[42px] px-4 rounded-xl bg-[#0A1D4E] text-[#FDE047] text-xs font-black inline-flex items-center gap-1.5"
              >
                Open Phone SMS App Now
              </a>
            )}
          </div>
        </section>
      )}

      {/* MAIN DUAL-SIDEBAR + CHAT WORKSPACE */}
      {subTab === 'CHAT' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT SIDEBAR: Users Near You + Friends Anywhere + Groups / Join Code */}
          <aside className="lg:col-span-4 space-y-4">
            {/* A) USERS NEAR YOU */}
            <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#0A4D2E]/40 p-4 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#0A4D2E] flex items-center gap-1.5">
                  <Wifi className="w-4 h-4" />
                  <span>Users Near You ({nearYouPeers.length})</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-600">School / Church / Hall</span>
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {nearYouPeers.map((peer) => (
                  <button
                    key={peer.peerId}
                    type="button"
                    onClick={() => openPeerDirectChat(peer)}
                    className="w-full p-2.5 rounded-2xl bg-[#FAF7F0] hover:bg-emerald-50 border border-emerald-200 text-left flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-black text-[#0A1D4E] truncate">{peer.displayName}</p>
                      <p className="text-[10px] font-semibold text-slate-600 truncate">
                        {peer.hubSpot || peer.city}
                        {typeof peer.distanceKm === 'number' ? ` · ${peer.distanceKm} km` : ' · Nearby Mesh'}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-[#0A4D2E] text-white text-[10px] font-black shrink-0">
                      Chat
                    </span>
                  </button>
                ))}
                {nearYouPeers.length === 0 && (
                  <p className="text-[11px] font-medium text-slate-500 py-2">
                    Tap &ldquo;Bluetooth Scan&rdquo; or stay active on campus/compound Wi-Fi Direct to auto-discover peers nearby.
                  </p>
                )}
              </div>
            </div>

            {/* B) YOUR EFADO HUB FRIENDS - ANYWHERE */}
            <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#0A1D4E]/30 p-4 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#0A1D4E] flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#0F4C8C]" />
                  <span>Your EFADO HUB Friends - Anywhere ({anywherePeers.length})</span>
                </h3>
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {anywherePeers.map((peer) => (
                  <button
                    key={peer.peerId}
                    type="button"
                    onClick={() => openPeerDirectChat(peer)}
                    className="w-full p-2.5 rounded-2xl bg-sky-50/70 hover:bg-sky-100 border border-sky-200 text-left flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-black text-[#0A1D4E] truncate">{peer.displayName}</p>
                      <p className="text-[10px] font-semibold text-slate-600 truncate">
                        {peer.city}, {peer.country} · {peer.pinActivated ? 'PIN Active' : 'EFADO HUB'}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-[#0A1D4E] text-[#FDE047] text-[10px] font-black shrink-0">
                      1-to-1
                    </span>
                  </button>
                ))}
                {anywherePeers.length === 0 && (
                  <p className="text-[11px] font-medium text-slate-500 py-2">
                    Activated friends across Lagos, Abuja &amp; Abroad appear automatically here. Never too far!
                  </p>
                )}
              </div>
            </div>

            {/* C) GROUPS, CHANNELS & JOIN BY CODE */}
            <div className="rounded-3xl bg-[#FFFDF7] border border-slate-300 p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#0A1D4E]">
                  Groups, Channels &amp; Broadcast
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGroupModal(true)}
                  className="px-2.5 py-1 rounded-lg bg-[#0A4D2E] text-white text-[11px] font-black inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create</span>
                </button>
              </div>

              <div className="flex gap-1.5">
                <input
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="Enter Group Code (EFD-...)"
                  className="flex-1 min-h-[36px] px-2.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-bold uppercase"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!joinCodeInput.trim()) return;
                    const res = await fetch('/api/offline-connect/groups/join', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ joinCode: joinCodeInput.trim() }),
                    });
                    const data = await res.json();
                    if (!res.ok || !data?.group) {
                      notify(data?.message || 'Group code not found.');
                      return;
                    }
                    setGroups((prev) => [data.group, ...prev.filter((g) => g.id !== data.group.id)]);
                    setActiveRoomId(data.group.id);
                    setActiveRoomTitle(data.group.name);
                    setJoinCodeInput('');
                    notify(`Joined group "${data.group.name}"!`);
                  }}
                  className="px-3 rounded-xl bg-[#0A1D4E] text-white text-xs font-black whitespace-nowrap"
                >
                  Join Code
                </button>
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {groups.map((grp) => {
                  const selected = grp.id === activeRoomId;
                  return (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => {
                        setActiveRoomId(grp.id);
                        setActiveRoomTitle(grp.name);
                      }}
                      className={`w-full p-2.5 rounded-2xl text-left border transition-all flex items-center justify-between gap-2 ${
                        selected
                          ? 'bg-[#0A4D2E] text-white border-[#0A4D2E]'
                          : 'bg-[#FAF7F0] text-[#0A1D4E] border-slate-200 hover:bg-emerald-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-black truncate">{grp.name}</p>
                        <p className={`text-[10px] font-bold ${selected ? 'text-emerald-200' : 'text-slate-500'}`}>
                          {grp.category} · Code: <span className="font-mono">{grp.joinCode}</span>
                        </p>
                      </div>
                      <Copy
                        className="w-3.5 h-3.5 shrink-0 opacity-80"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          navigator.clipboard?.writeText(grp.joinCode).catch(() => {});
                          notify(`Copied group code ${grp.joinCode}`);
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* RIGHT MAIN STREAM: Limitless Chat, Voice/Video/Screen Share, Media Vault & Composer */}
          <section className="lg:col-span-8 rounded-3xl bg-[#FFFDF7] border-2 border-[#0A1D4E]/20 flex flex-col min-h-[640px] shadow-md overflow-hidden">
            {/* Room Header + Call / Screen Share / Search */}
            <div className="bg-[#FAF7F0] border-b border-amber-200/80 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-[#0A1D4E]">{activeRoomTitle}</h3>
                <p className="text-[11px] font-bold text-[#0A4D2E]">
                  Channel: {CHANNEL_LABELS[preferredChannel]} · 1-to-1, Group, Calls, Screen Share, Media Offline
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStartSession('VOICE')}
                  className="px-2.5 py-1.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-black inline-flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Voice Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStartSession('VIDEO')}
                  className="px-2.5 py-1.5 rounded-xl bg-[#0A1D4E] text-white text-xs font-black inline-flex items-center gap-1"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Video Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStartSession('SCREEN_SHARE')}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-100 text-[#0A1D4E] border border-amber-300 text-xs font-black inline-flex items-center gap-1"
                >
                  <MonitorUp className="w-3.5 h-3.5" />
                  <span>Screen Share</span>
                </button>
              </div>
            </div>

            {/* Search in Chat + Global Local Vault Search */}
            <div className="px-4 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={async (e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  if (val.trim().length >= 3) {
                    const hits = await searchAllLocalMessages(val);
                    setGlobalSearchResults(hits.slice(0, 6));
                  } else {
                    setGlobalSearchResults(null);
                  }
                }}
                placeholder="Search in chat or offline vault..."
                className="flex-1 text-xs font-semibold text-slate-800 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setGlobalSearchResults(null);
                  }}
                  className="text-xs font-bold text-slate-500"
                >
                  Clear
                </button>
              )}
            </div>

            {globalSearchResults && globalSearchResults.length > 0 && (
              <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-xs space-y-1">
                <p className="font-black text-[#0A1D4E]">Vault Matches ({globalSearchResults.length}):</p>
                {globalSearchResults.map((hit) => (
                  <button
                    key={hit.clientMsgId}
                    type="button"
                    onClick={() => {
                      setActiveRoomId(hit.roomId);
                      setActiveRoomTitle(hit.roomName || hit.roomId);
                      setGlobalSearchResults(null);
                    }}
                    className="block text-left text-slate-800 hover:underline truncate w-full"
                  >
                    [{hit.roomName || hit.roomId}] {hit.senderName}: {hit.content}
                  </button>
                ))}
              </div>
            )}

            {/* Message Feed */}
            <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[430px] bg-[#FAF7F0]/60">
              {displayedMessages.map((msg) => {
                const mine = msg.senderId === myUid;
                const mediaKey = msg.mediaUrl ? msg.mediaUrl.split('/').pop() || msg.mediaUrl : '';
                const cachedMedia = mediaKey ? offlineMediaPreviews[mediaKey] : undefined;
                const isCachedLocally = Boolean(
                  (mediaKey && cachedMediaIds.has(mediaKey)) || msg.mediaUrl?.startsWith('data:')
                );
                const resolvedSrc = cachedMedia?.dataUrl || msg.mediaUrl || '';

                return (
                  <div
                    key={msg.clientMsgId}
                    onMouseEnter={() => {
                      if (msg.mediaUrl && isCachedLocally && !cachedMedia) {
                        void handleResolveOfflineMedia(msg);
                      }
                    }}
                    className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[78%] rounded-2xl p-3.5 shadow-sm border ${
                        mine
                          ? 'bg-[#0A4D2E] text-white border-[#0A4D2E]'
                          : 'bg-white text-[#0A1D4E] border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1 text-[10px] font-bold opacity-85">
                        <span>{msg.senderName}</span>
                        <span className="px-1.5 py-0.5 rounded bg-black/15">
                          {msg.transportChannel} · {msg.queueStatus === 'QUEUED' ? 'QUEUED' : 'DELIVERED'}
                        </span>
                      </div>

                      {msg.replyTo && (
                        <div className="mb-1.5 p-2 rounded-xl bg-black/10 border-l-2 border-[#FDE047] text-[11px]">
                          <p className="font-black">Reply to {msg.replyTo.senderName}</p>
                          <p className="truncate opacity-80">{msg.replyTo.snippet}</p>
                        </div>
                      )}

                      {msg.forwardedFrom && (
                        <p className="text-[10px] italic opacity-80 mb-1">
                          Forwarded from {msg.forwardedFrom}
                        </p>
                      )}

                      {msg.msgType === 'announcement' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase bg-[#FDE047] text-[#0A1D4E] px-2 py-0.5 rounded mb-1">
                          <Megaphone className="w-3 h-3" /> Announcement
                        </span>
                      )}

                      <p className="text-sm font-medium whitespace-pre-wrap break-words">{msg.content}</p>

                      {/* Inline Rich Media + Download Once Offline Watch */}
                      {msg.mediaUrl && (
                        <div className="mt-2 space-y-1.5">
                          {msg.msgType === 'image' && (
                            <img
                              src={resolvedSrc}
                              alt={msg.fileName || 'Shared'}
                              className="max-h-56 rounded-xl object-cover border border-white/20"
                            />
                          )}
                          {msg.msgType === 'video' && (
                            <video
                              src={resolvedSrc}
                              controls
                              className="w-full max-h-56 rounded-xl bg-black"
                            />
                          )}
                          {msg.msgType === 'voice' && (
                            <audio src={resolvedSrc} controls className="w-full max-w-xs" />
                          )}
                          {(msg.msgType === 'pdf' || msg.msgType === 'file' || msg.msgType === 'document') && (
                            <a
                              href={resolvedSrc}
                              download={msg.fileName || 'efado_file'}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/15 text-xs font-black underline"
                            >
                              <FileText className="w-4 h-4" />
                              <span>Open {msg.fileName || 'Document'}</span>
                            </a>
                          )}

                          <div>
                            <button
                              type="button"
                              onClick={() => handleDownloadMediaOffline(msg)}
                              className={`text-[11px] font-black px-2.5 py-1 rounded-lg inline-flex items-center gap-1 ${
                                isCachedLocally
                                  ? 'bg-[#FDE047] text-[#0A1D4E]'
                                  : 'bg-black/20 text-white hover:bg-black/30'
                              }`}
                            >
                              <HardDriveDownload className="w-3.5 h-3.5" />
                              <span>
                                {isCachedLocally
                                  ? 'Saved Offline (Watch Zero-Data)'
                                  : 'Download Once for Offline Viewing'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Live Poll */}
                      {msg.poll && (
                        <div className="mt-2 p-2.5 rounded-xl bg-black/10 space-y-1.5">
                          <p className="text-xs font-black">{msg.poll.question}</p>
                          {msg.poll.options.map((opt, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={async () => {
                                const updatedOpts = msg.poll!.options.map((o, oIdx) => {
                                  const cleaned = (o.votes || []).filter((u) => u !== myUid);
                                  return oIdx === idx ? { ...o, votes: [...cleaned, myUid] } : { ...o, votes: cleaned };
                                });
                                const nextMsg = { ...msg, poll: { ...msg.poll!, options: updatedOpts } };
                                await saveMessageLocally(nextMsg);
                                setMessages((prev) =>
                                  prev.map((m) => (m.clientMsgId === msg.clientMsgId ? nextMsg : m))
                                );
                                if (isOnline) {
                                  await fetch('/api/offline-connect/messages/react', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ messageId: msg.id, userId: myUid, pollOptionIdx: idx }),
                                  }).catch(() => {});
                                }
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white/90 text-[#0A1D4E] text-xs font-bold flex items-center justify-between"
                            >
                              <span>{opt.label}</span>
                              <span>{opt.votes?.length || 0} votes</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Reactions + Message Action Row */}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1">
                          {Object.entries(msg.reactions || {}).map(([emoji, users]) =>
                            users.length > 0 ? (
                              <span key={emoji} className="px-1.5 py-0.5 rounded bg-black/15 font-bold">
                                {emoji} {users.length}
                              </span>
                            ) : null
                          )}
                          {['❤️', '🔥', '✅'].map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={async () => {
                                const reactions = { ...(msg.reactions || {}) };
                                const cur = reactions[emoji] || [];
                                reactions[emoji] = cur.includes(myUid)
                                  ? cur.filter((u) => u !== myUid)
                                  : [...cur, myUid];
                                const nextMsg = { ...msg, reactions };
                                await saveMessageLocally(nextMsg);
                                setMessages((prev) =>
                                  prev.map((m) => (m.clientMsgId === msg.clientMsgId ? nextMsg : m))
                                );
                                if (isOnline) {
                                  await fetch('/api/offline-connect/messages/react', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ messageId: msg.id, emoji, userId: myUid }),
                                  }).catch(() => {});
                                }
                              }}
                              className="opacity-75 hover:opacity-100"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            title="Reply"
                            onClick={() =>
                              setReplyTo({
                                id: msg.clientMsgId,
                                senderName: msg.senderName,
                                snippet: msg.content.slice(0, 60),
                              })
                            }
                            className="opacity-85 hover:opacity-100 inline-flex items-center gap-0.5"
                          >
                            <Reply className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Forward"
                            onClick={() => setForwardMsg(msg)}
                            className="opacity-85 hover:opacity-100 inline-flex items-center gap-0.5"
                          >
                            <Forward className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Save Offline"
                            onClick={async () => {
                              const nextSaved = await toggleBookmarkOfflineMessage(msg.clientMsgId);
                              setMessages((prev) =>
                                prev.map((m) =>
                                  m.clientMsgId === msg.clientMsgId ? { ...m, savedOffline: nextSaved } : m
                                )
                              );
                              await refreshLocalMeta();
                            }}
                            className="opacity-85 hover:opacity-100 inline-flex items-center gap-0.5"
                          >
                            {msg.savedOffline ? (
                              <BookmarkCheck className="w-3.5 h-3.5 text-[#FDE047]" />
                            ) : (
                              <Bookmark className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <span className="text-[10px] opacity-80 inline-flex items-center gap-0.5">
                            {msg.queueStatus === 'QUEUED' ? (
                              <Clock className="w-3 h-3 text-[#FDE047]" />
                            ) : (
                              <CheckCheck className="w-3 h-3 text-[#FDE047]" />
                            )}
                            {new Date(msg.createdAtMs).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {displayedMessages.length === 0 && (
                <div className="text-center py-12 space-y-2">
                  <p className="text-sm font-black text-[#0A1D4E]">
                    Start chatting in {activeRoomTitle}
                  </p>
                  <p className="text-xs text-slate-600">
                    Works even without internet! Offline messages queue locally and auto-sync immediately when any signal returns.
                  </p>
                </div>
              )}
            </div>

            {/* Reply / Forward / Poll / Note / Emoji Auxiliary Panels */}
            {replyTo && (
              <div className="px-4 py-2 bg-sky-50 border-t border-sky-200 flex items-center justify-between text-xs">
                <span className="font-bold text-[#0A1D4E] truncate">
                  Replying to {replyTo.senderName}: &ldquo;{replyTo.snippet}&rdquo;
                </span>
                <button type="button" onClick={() => setReplyTo(null)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {showEmojiBar && (
              <div className="px-4 py-2 bg-[#FAF7F0] border-t border-amber-200 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setMsgText((prev) => `${prev}${em}`)}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-sm"
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_STICKERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => dispatchMessage({ content: st, msgType: 'sticker' })}
                      className="px-2.5 py-1 rounded-lg bg-[#0A1D4E] text-[#FDE047] text-[11px] font-black"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showPollCreator && (
              <div className="px-4 py-3 bg-emerald-50 border-t border-emerald-200 grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="Poll question..."
                  className="sm:col-span-2 min-h-[36px] px-3 rounded-xl bg-white border text-xs font-semibold"
                />
                <input
                  value={pollOptA}
                  onChange={(e) => setPollOptA(e.target.value)}
                  placeholder="Option 1"
                  className="min-h-[36px] px-3 rounded-xl bg-white border text-xs font-semibold"
                />
                <div className="flex gap-1.5">
                  <input
                    value={pollOptB}
                    onChange={(e) => setPollOptB(e.target.value)}
                    placeholder="Option 2"
                    className="flex-1 min-h-[36px] px-3 rounded-xl bg-white border text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!pollQuestion.trim() || !pollOptA.trim() || !pollOptB.trim()) return;
                      await dispatchMessage({
                        content: `Poll: ${pollQuestion.trim()}`,
                        msgType: 'poll',
                        poll: {
                          question: pollQuestion.trim(),
                          options: [
                            { label: pollOptA.trim(), votes: [] },
                            { label: pollOptB.trim(), votes: [] },
                          ],
                        },
                      });
                      setPollQuestion('');
                      setPollOptA('');
                      setPollOptB('');
                      setShowPollCreator(false);
                    }}
                    className="px-3 rounded-xl bg-[#0A4D2E] text-white text-xs font-black"
                  >
                    Post
                  </button>
                </div>
              </div>
            )}

            {showNoteComposer && (
              <div className="px-4 py-3 bg-amber-50 border-t border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#0A1D4E]">Share Study Note / Announcement</span>
                  <button type="button" onClick={() => setShowNoteComposer(false)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title or Announcement headline..."
                  className="w-full min-h-[36px] px-3 rounded-xl bg-white border text-xs font-bold"
                />
                <div className="flex gap-2">
                  <input
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="Full text note content..."
                    className="flex-1 min-h-[36px] px-3 rounded-xl bg-white border text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!noteBody.trim()) return;
                      await dispatchMessage({
                        content: noteTitle.trim() ? `${noteTitle.trim()}\n${noteBody.trim()}` : noteBody.trim(),
                        msgType: 'announcement',
                      });
                      setNoteTitle('');
                      setNoteBody('');
                      setShowNoteComposer(false);
                    }}
                    className="px-3.5 rounded-xl bg-[#0A1D4E] text-[#FDE047] text-xs font-black"
                  >
                    Send Note
                  </button>
                </div>
              </div>
            )}

            {/* Composer Toolbar + Input */}
            <form onSubmit={handleSendText} className="p-3 bg-white border-t border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FAF7F0] hover:bg-emerald-50 border border-slate-300 text-xs font-black text-[#0A1D4E] inline-flex items-center gap-1"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Photo/Video/PDF/File</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleVoiceRecord}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1 ${
                    isRecording
                      ? 'bg-rose-600 text-white'
                      : 'bg-[#FAF7F0] text-[#0A4D2E] border border-slate-300'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{isRecording ? `Stop Voice (${recSec}s)` : 'Voice Note'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmojiBar((v) => !v)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs font-black text-[#0A1D4E] inline-flex items-center gap-1"
                >
                  <Smile className="w-3.5 h-3.5" />
                  <span>Emoji/Stickers</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPollCreator((v) => !v)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs font-black text-[#0A1D4E] inline-flex items-center gap-1"
                >
                  <Vote className="w-3.5 h-3.5" />
                  <span>Poll</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowNoteComposer((v) => !v)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FAF7F0] border border-slate-300 text-xs font-black text-[#0A1D4E] inline-flex items-center gap-1"
                >
                  <NotebookPen className="w-3.5 h-3.5" />
                  <span>Note / Announce</span>
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder={
                    isOnline
                      ? 'Message near or far (auto-best channel)...'
                      : 'No data? Keep typing — delivers nearby or queues for auto-sync...'
                  }
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#FAF7F0] border border-slate-300 text-sm font-medium text-[#0A1D4E]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] text-white text-sm font-black inline-flex items-center gap-1.5 whitespace-nowrap shadow"
                >
                  <Send className="w-4 h-4 text-[#FDE047]" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Create Group Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF7] border-2 border-[#0A4D2E] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#0A1D4E]">Create Offline &amp; Normal Group</h3>
              <button type="button" onClick={() => setShowGroupModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group / Community Name"
              className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-slate-300 text-sm font-bold"
            />
            <input
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              placeholder="Description (e.g. Church Youth, Campus Study)"
              className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-slate-300 text-sm"
            />
            <select
              value={newGroupCat}
              onChange={(e) => setNewGroupCat(e.target.value as any)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-slate-300 text-sm font-bold"
            >
              <option value="GROUP">Group Chat</option>
              <option value="COMMUNITY">Community Channel</option>
              <option value="BROADCAST">Broadcast Announcements</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                if (!newGroupName.trim()) return;
                if (isOnline) {
                  const res = await fetch('/api/offline-connect/groups/create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name: newGroupName.trim(),
                      description: newGroupDesc.trim(),
                      category: newGroupCat,
                      ownerId: myUid,
                      ownerName: myName,
                    }),
                  });
                  const data = await res.json();
                  if (res.ok && data?.group) {
                    setGroups((prev) => [data.group, ...prev]);
                    setActiveRoomId(data.group.id);
                    setActiveRoomTitle(data.group.name);
                    await cacheGroupsLocally([data.group]);
                    notify(`Created group! Join Code: ${data.group.joinCode}`);
                  }
                } else {
                  const localGrp: OfflineGroupRoom = {
                    id: `grp_${Date.now()}`,
                    name: newGroupName.trim(),
                    description: newGroupDesc.trim() || 'Offline Local Group',
                    joinCode: `EFD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
                    category: newGroupCat,
                    ownerId: myUid,
                    ownerName: myName,
                    memberCount: 1,
                    createdAtIso: new Date().toISOString(),
                  };
                  setGroups((prev) => [localGrp, ...prev]);
                  setActiveRoomId(localGrp.id);
                  setActiveRoomTitle(localGrp.name);
                  await cacheGroupsLocally([localGrp]);
                  notify(`Local Offline Group created! Code: ${localGrp.joinCode}`);
                }
                setNewGroupName('');
                setNewGroupDesc('');
                setShowGroupModal(false);
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#0A4D2E] text-white text-sm font-black"
            >
              Create &amp; Get Join Code
            </button>
          </div>
        </div>
      )}

      {/* Forward Message Modal */}
      {forwardMsg && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF7] border-2 border-[#0A1D4E] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#0A1D4E]">Forward Message</h3>
              <button type="button" onClick={() => setForwardMsg(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs bg-[#FAF7F0] p-2.5 rounded-xl border border-slate-200 truncate">
              {forwardMsg.content}
            </p>
            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {groups.map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={async () => {
                    await dispatchMessage({
                      content: forwardMsg.content,
                      msgType: forwardMsg.msgType,
                      mediaUrl: forwardMsg.mediaUrl,
                      fileName: forwardMsg.fileName,
                      fileSizeBytes: forwardMsg.fileSizeBytes,
                      mimeType: forwardMsg.mimeType,
                      forwardedFrom: forwardMsg.senderName,
                      targetRoomId: grp.id,
                      targetRoomName: grp.name,
                    });
                    setForwardMsg(null);
                    notify(`Forwarded to ${grp.name}`);
                  }}
                  className="w-full p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-left text-xs font-black text-[#0A1D4E]"
                >
                  Send to {grp.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
