import { useState, useEffect, useRef, useCallback } from 'react';
import { auth, db, collection, onSnapshot, query, where } from '../firebase';
import { getBackendUrl } from '../config/backend';
import { SEMINAR_PASSES_STORAGE_KEY } from '../components/education/JambPaymentPortal';

export interface StudentClassAlert {
  id: string;
  groupId: string;
  topic: string;
  date: string;
  startTime: string;
  endTime: string;
  meetingLink: string;
  createdAt: string;
}

export function useClassGroupNotifications(userId?: string | null, email?: string | null) {
  const [enrolledGroupIds, setEnrolledGroupIds] = useState<string[]>([]);
  const [latestAlert, setLatestAlert] = useState<StudentClassAlert | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const seenIdsRef = useRef<Set<string>>(new Set());
  const initialLoadedRef = useRef(false);

  const firePhoneNotification = useCallback((alert: StudentClassAlert) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      try {
        new Notification(`EFADO Class Schedule (${alert.groupId})`, {
          body: `${alert.topic} — ${alert.date} (${alert.startTime} - ${alert.endTime})`,
          icon: '/efado_logo_192.jpg',
          tag: alert.id,
        });
      } catch {
        // Ignore on browsers that require ServiceWorkerRegistration.showNotification
      }
    }
  }, []);

  const requestPhonePermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'denied' as NotificationPermission;
    try {
      const res = await Notification.requestPermission();
      setPermissionStatus(res);
      return res;
    } catch {
      return permissionStatus;
    }
  }, [permissionStatus]);

  // Collect enrolled groupIds from backend + local passes
  useEffect(() => {
    if (!userId && !email) return;
    let active = true;

    const loadMyGroups = async () => {
      const localGroupIds = new Set<string>();
      try {
        const raw = localStorage.getItem(SEMINAR_PASSES_STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        if (Array.isArray(list)) {
          list.forEach((p: any) => {
            if (p?.paid && p?.groupId && (!userId || !p.userId || p.userId === userId)) {
              localGroupIds.add(String(p.groupId).toUpperCase());
            }
          });
        }
      } catch {}

      try {
        const headers: Record<string, string> = {};
        if (auth.currentUser) {
          const token = await auth.currentUser.getIdToken();
          headers.Authorization = `Bearer ${token}`;
        }
        const qs = new URLSearchParams();
        if (userId) qs.set('userId', userId);
        if (email) qs.set('email', email);
        const res = await fetch(getBackendUrl(`/api/class-groups/my-schedule?${qs.toString()}`), { headers });
        const json = await res.json().catch(() => null);
        if (active && json?.success) {
          (json.groupIds || []).forEach((g: string) => localGroupIds.add(String(g).toUpperCase()));
          (json.schedules || []).forEach((s: any) => {
            if (s?.id) seenIdsRef.current.add(s.id);
          });
        }
      } catch {}

      if (active) {
        initialLoadedRef.current = true;
        setEnrolledGroupIds(Array.from(localGroupIds));
      }
    };

    loadMyGroups();
    return () => {
      active = false;
    };
  }, [userId, email]);

  // Real-time SSE listener scoped strictly to this student's enrolled groupIds
  useEffect(() => {
    if (!userId || enrolledGroupIds.length === 0) return;
    const qs = new URLSearchParams({
      userId,
      groupIds: enrolledGroupIds.join(','),
    });
    const es = new EventSource(getBackendUrl(`/api/class-groups/stream?${qs.toString()}`));

    es.onmessage = (evt) => {
      try {
        const payload = JSON.parse(evt.data);
        if (payload?.type === 'schedule_created' && payload?.schedule) {
          const sch = payload.schedule;
          const targetGroup = String(sch.groupId || '').toUpperCase();
          if (!enrolledGroupIds.includes(targetGroup)) return;
          if (seenIdsRef.current.has(sch.id)) return;
          seenIdsRef.current.add(sch.id);

          const alert: StudentClassAlert = {
            id: sch.id,
            groupId: targetGroup,
            topic: sch.topic,
            date: sch.date,
            startTime: sch.startTime,
            endTime: sch.endTime,
            meetingLink: sch.meetingLink || '',
            createdAt: sch.createdAt || new Date().toISOString(),
          };
          setLatestAlert(alert);
          firePhoneNotification(alert);
        }
      } catch {}
    };

    return () => {
      es.close();
    };
  }, [userId, enrolledGroupIds, firePhoneNotification]);

  // Firestore real-time listener on efado_notifications for class_schedule items
  useEffect(() => {
    if (!auth.currentUser || !userId) return;
    const q = query(
      collection(db, 'efado_notifications'),
      where('userId', '==', userId),
      where('type', '==', 'class_schedule')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!initialLoadedRef.current) {
          snap.docs.forEach((d) => seenIdsRef.current.add(d.data()?.scheduleId || d.id));
          return;
        }
        snap.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const d = change.doc.data() || {};
            const sid = String(d.scheduleId || change.doc.id);
            const gid = String(d.groupId || '').toUpperCase();
            if (enrolledGroupIds.length > 0 && !enrolledGroupIds.includes(gid)) return;
            if (seenIdsRef.current.has(sid)) return;
            seenIdsRef.current.add(sid);
            const alert: StudentClassAlert = {
              id: sid,
              groupId: gid,
              topic: String(d.topic || d.title || 'New Class Schedule'),
              date: String(d.date || ''),
              startTime: String(d.startTime || ''),
              endTime: String(d.endTime || ''),
              meetingLink: String(d.meetingLink || ''),
              createdAt: String(d.createdAt || new Date().toISOString()),
            };
            setLatestAlert(alert);
            firePhoneNotification(alert);
          }
        });
      },
      () => {
        // Non-fatal fallback
      }
    );
    return () => unsub();
  }, [userId, enrolledGroupIds, firePhoneNotification]);

  return {
    enrolledGroupIds,
    latestAlert,
    permissionStatus,
    requestPhonePermission,
    dismissAlert: () => setLatestAlert(null),
  };
}
