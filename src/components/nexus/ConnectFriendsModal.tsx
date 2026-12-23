import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Lock,
  MessageCircle,
  Search,
  Share2,
  Smartphone,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  collection,
  db,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
} from '../../firebase';
import { efadoNexusApi } from '../../services/efadoNexusApi';
import type { UserProfile } from '../../types';

export type ConnectFriendsTab = 'ADD_FRIEND' | 'CREATE_GROUP' | 'SYNC_CONTACTS' | 'INVITE' | 'GUIDE';

interface ConnectFriendsModalProps {
  open: boolean;
  initialTab: ConnectFriendsTab;
  user: UserProfile;
  darkMode?: boolean;
  onClose: () => void;
  onOpenDirectChat: (roomId: string, friendName: string) => void;
  onOpenGroupChat: (groupId: string, groupName: string) => void;
  onFeedback: (msg: string) => void;
}

interface MemberSummary {
  uid: string;
  displayName: string;
  phoneNumber: string;
  efadoId: string;
  photoURL?: string;
}

export function buildDirectRoomId(uidA: string, uidB: string): string {
  const [a, b] = [String(uidA || '').trim(), String(uidB || '').trim()].sort();
  return `dm-${a.slice(0, 12)}-${b.slice(0, 12)}`;
}

function parseVcfText(text: string): Array<{ name: string; phone: string }> {
  const blocks = String(text || '').split(/BEGIN:VCARD/i);
  const out: Array<{ name: string; phone: string }> = [];
  for (const b of blocks) {
    const fn = b.match(/FN[^:]*:([^\r\n]+)/i)?.[1]?.trim() || 'Contact';
    const tel = b.match(/TEL[^:]*:([^\r\n]+)/i)?.[1]?.trim() || '';
    if (tel) out.push({ name: fn, phone: tel });
  }
  return out;
}

function parseManualContacts(text: string): Array<{ name: string; phone: string }> {
  const lines = String(text || '')
    .split(/[\r\n]+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const out: Array<{ name: string; phone: string }> = [];
  for (const line of lines) {
    const parts = line.split(/[,\t|;]+/).map((p) => p.trim());
    if (parts.length >= 2) {
      out.push({ name: parts[0], phone: parts[1] });
    } else {
      const phoneMatch = line.match(/(\+?\d[\d\s-]{8,})/);
      if (phoneMatch) {
        const phone = phoneMatch[1].trim();
        const name = line.replace(phoneMatch[1], '').trim() || 'Contact';
        out.push({ name, phone });
      }
    }
  }
  return out;
}

export const ConnectFriendsModal: React.FC<ConnectFriendsModalProps> = ({
  open,
  initialTab,
  user,
  darkMode = false,
  onClose,
  onOpenDirectChat,
  onOpenGroupChat,
  onFeedback,
}) => {
  const [tab, setTab] = useState<ConnectFriendsTab>(initialTab);
  const [allMembers, setAllMembers] = useState<MemberSummary[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [incomingIds, setIncomingIds] = useState<string[]>([]);
  const [outgoingIds, setOutgoingIds] = useState<string[]>([]);

  // Tab 1: Add Friend
  const [searchTerm, setSearchTerm] = useState('');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  // Tab 2: Create Group
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupPrivacy, setGroupPrivacy] = useState<'PRIVATE' | 'PUBLIC'>('PRIVATE');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);

  // Tab 3: Sync Contacts
  const [syncConsent, setSyncConsent] = useState(false);
  const [manualPaste, setManualPaste] = useState('');
  const [syncingContacts, setSyncingContacts] = useState(false);
  const [matchedContacts, setMatchedContacts] = useState<
    Array<{ id: string; name: string; normalizedPhone: string; matchedUid: string; matchedName: string; matchedPhoto?: string }>
  >([]);
  const [uninvitedContacts, setUninvitedContacts] = useState<
    Array<{ id: string; name: string; rawPhone: string; normalizedPhone: string }>
  >([]);

  // Tab 4: Invite
  const [invitePhone, setInvitePhone] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open || !user?.uid) return;
    let active = true;
    setLoadingMembers(true);
    (async () => {
      try {
        const [meSnap, usersSnap] = await Promise.all([
          getDoc(doc(db, 'users', user.uid)),
          getDocs(query(collection(db, 'users'), limit(120))),
        ]);
        if (!active) return;
        const me = meSnap.data() || {};
        setFriendIds(Array.isArray(me.friends) ? me.friends.map(String) : []);
        setIncomingIds(Array.isArray(me.friendRequestsIn) ? me.friendRequestsIn.map(String) : []);
        setOutgoingIds(Array.isArray(me.friendRequestsOut) ? me.friendRequestsOut.map(String) : []);
        const list: MemberSummary[] = usersSnap.docs
          .filter((d) => d.id !== user.uid)
          .map((d) => {
            const data = d.data() || {};
            return {
              uid: d.id,
              displayName: String(data.displayName || data.fullName || data.name || 'EFADO Member'),
              phoneNumber: String(data.phoneNumber || data.phone || ''),
              efadoId: String(data.efadoId || data.referralCode || d.id.slice(0, 8).toUpperCase()),
              photoURL: data.photoURL ? String(data.photoURL) : undefined,
            };
          });
        setAllMembers(list);
      } catch {
        // Leave existing list
      } finally {
        if (active) setLoadingMembers(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [open, user?.uid]);

  const referralCode = useMemo(() => {
    return (user as any)?.efadoId || (user as any)?.referralCode || user.uid?.slice(0, 8).toUpperCase() || 'EFADO';
  }, [user]);

  const inviteLink = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.e-fado.com';
    return `${origin}/?ref=${encodeURIComponent(referralCode)}`;
  }, [referralCode]);

  const inviteText = `Join me on EFADO - ${inviteLink}`;

  const filteredMembers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return allMembers.slice(0, 20);
    return allMembers
      .filter(
        (m) =>
          m.displayName.toLowerCase().includes(q) ||
          m.phoneNumber.toLowerCase().includes(q) ||
          m.efadoId.toLowerCase().includes(q) ||
          m.uid.toLowerCase().includes(q)
      )
      .slice(0, 30);
  }, [allMembers, searchTerm]);

  const incomingMembers = useMemo(
    () =>
      incomingIds.map((id) => {
        const hit = allMembers.find((m) => m.uid === id);
        return hit || { uid: id, displayName: 'EFADO Member', phoneNumber: '', efadoId: id.slice(0, 8).toUpperCase() };
      }),
    [incomingIds, allMembers]
  );

  const friendsList = useMemo(
    () =>
      friendIds.map((id) => {
        const hit = allMembers.find((m) => m.uid === id);
        return hit || { uid: id, displayName: 'EFADO Friend', phoneNumber: '', efadoId: id.slice(0, 8).toUpperCase() };
      }),
    [friendIds, allMembers]
  );

  if (!open) return null;

  const surfaceCls = darkMode
    ? 'bg-[#1F2937] text-[#FFFFFF] border-slate-600'
    : 'bg-[#FFFFFF] text-[#111111] border-[#E5E7EB]';
  const cardCls = darkMode
    ? 'bg-[#111827] text-[#FFFFFF] border-slate-600'
    : 'bg-[#F8F9FB] text-[#111111] border-[#E5E7EB]';
  const subtitleCls = darkMode ? 'text-[#E5E7EB]' : 'text-[#444444]';
  const bodyCls = darkMode ? 'text-[#F3F4F6]' : 'text-[#222222]';
  const inputCls = darkMode
    ? 'bg-[#111827] text-[#FFFFFF] border-slate-500 placeholder:text-[#D1D5DB]'
    : 'bg-[#FFFFFF] text-[#111111] border-[#CBD5E1] placeholder:text-[#444444]';

  const handleFriendAction = async (
    target: MemberSummary,
    action: 'SEND_REQUEST' | 'ACCEPT' | 'DECLINE'
  ) => {
    setBusyUid(target.uid);
    try {
      await efadoNexusApi.social.friendAction(user, target.uid, target.displayName, action);
      if (action === 'SEND_REQUEST') {
        setOutgoingIds((p) => (p.includes(target.uid) ? p : [...p, target.uid]));
        onFeedback(`Friend request sent to ${target.displayName}.`);
      } else if (action === 'ACCEPT') {
        setIncomingIds((p) => p.filter((x) => x !== target.uid));
        setFriendIds((p) => (p.includes(target.uid) ? p : [...p, target.uid]));
        onFeedback(`${target.displayName} is now your friend!`);
        const dmId = buildDirectRoomId(user.uid, target.uid);
        onOpenDirectChat(dmId, target.displayName);
        onClose();
      } else if (action === 'DECLINE') {
        setIncomingIds((p) => p.filter((x) => x !== target.uid));
        onFeedback('Friend request declined.');
      }
    } catch (err: any) {
      onFeedback(err?.message || 'Could not update friend request. Please try again.');
    } finally {
      setBusyUid(null);
    }
  };

  const handleOpenPrivateChat = (member: { uid: string; displayName: string }) => {
    const dmId = buildDirectRoomId(user.uid, member.uid);
    onOpenDirectChat(dmId, member.displayName);
    onClose();
  };

  const handleCreateGroup = async () => {
    if (groupName.trim().length < 3) {
      onFeedback('Group name must be at least 3 characters.');
      return;
    }
    setCreatingGroup(true);
    try {
      const slug = await efadoNexusApi.feed.createGroup(
        user,
        groupName.trim(),
        groupDesc.trim() || `${groupPrivacy === 'PRIVATE' ? 'Private invite-only' : 'Public'} group on EFADO Connect`,
        groupPrivacy === 'PRIVATE' ? 'Private Group' : 'Community',
        { privacy: groupPrivacy }
      );
      if (selectedMemberIds.length > 0) {
        const mergedMembers = Array.from(new Set([user.uid, ...selectedMemberIds]));
        await setDoc(
          doc(db, 'gist_groups', slug),
          { members: mergedMembers, memberCount: mergedMembers.length, privacy: groupPrivacy },
          { merge: true }
        ).catch(() => {});
      }
      onFeedback(`${groupPrivacy === 'PRIVATE' ? 'Private' : 'Public'} group "${groupName.trim()}" created!`);
      onOpenGroupChat(slug, groupName.trim());
      setGroupName('');
      setGroupDesc('');
      setSelectedMemberIds([]);
      onClose();
    } catch (err: any) {
      onFeedback(err?.message || 'Could not create group.');
    } finally {
      setCreatingGroup(false);
    }
  };

  const runContactSync = async (contacts: Array<{ name: string; phone: string }>) => {
    if (!syncConsent) {
      onFeedback('Please tick the permission checkbox first.');
      return;
    }
    if (contacts.length === 0) {
      onFeedback('No phone numbers found to check.');
      return;
    }
    setSyncingContacts(true);
    try {
      const result = await efadoNexusApi.contacts.syncContacts(user, contacts);
      setMatchedContacts(result.matched);
      setUninvitedContacts(result.uninvited);
      onFeedback(`Found ${result.matched.length} contact(s) already on EFADO.`);
    } catch (err: any) {
      onFeedback(err?.message || 'Could not sync contacts.');
    } finally {
      setSyncingContacts(false);
    }
  };

  const handleNativeContactPicker = async () => {
    if (!syncConsent) {
      onFeedback('Please tick the permission checkbox first.');
      return;
    }
    const navAny = navigator as any;
    if (!navAny?.contacts?.select) {
      onFeedback('Your browser does not open phone contacts directly. Upload a .vcf file or paste numbers below.');
      return;
    }
    try {
      const picked = await navAny.contacts.select(['name', 'tel'], { multiple: true });
      const parsed = (Array.isArray(picked) ? picked : [])
        .map((p: any) => ({
          name: Array.isArray(p.name) ? String(p.name[0] || 'Contact') : 'Contact',
          phone: Array.isArray(p.tel) ? String(p.tel[0] || '') : '',
        }))
        .filter((x: any) => x.phone);
      await runContactSync(parsed);
    } catch {
      onFeedback('Contact picker cancelled.');
    }
  };

  const handleVcfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseVcfText(text);
    await runContactSync(parsed);
    e.target.value = '';
  };

  const handleCopyInviteLink = () => {
    navigator.clipboard?.writeText(inviteText).catch(() => {});
    setCopiedLink(true);
    onFeedback('Invite link copied!');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const cleanInviteDigits = invitePhone.replace(/[^\d]/g, '');
  const smsHref = cleanInviteDigits
    ? `sms:${cleanInviteDigits}?body=${encodeURIComponent(inviteText)}`
    : `sms:?body=${encodeURIComponent(inviteText)}`;
  const waHref = cleanInviteDigits
    ? `https://wa.me/${cleanInviteDigits}?text=${encodeURIComponent(inviteText)}`
    : `https://wa.me/?text=${encodeURIComponent(inviteText)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}&quote=${encodeURIComponent(inviteText)}`;

  const tabs: Array<{ id: ConnectFriendsTab; label: string; icon: React.ReactNode }> = [
    { id: 'ADD_FRIEND', label: 'Add Friend', icon: <UserPlus className="w-4 h-4" /> },
    { id: 'CREATE_GROUP', label: 'Create Group', icon: <Users className="w-4 h-4" /> },
    { id: 'SYNC_CONTACTS', label: 'Sync Contacts', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'INVITE', label: 'Invite Friends', icon: <Share2 className="w-4 h-4" /> },
    { id: 'GUIDE', label: 'How To Add?', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div
        className={`w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${surfaceCls}`}
        role="dialog"
        aria-modal="true"
        aria-label="Friends, Groups and Invite Guide"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#0A4D2E] text-white">
          <div className="min-w-0">
            <h2 className="text-[20px] font-extrabold text-white leading-tight">
              Friends, Groups &amp; Invites
            </h2>
            <p className="text-[13px] font-semibold text-[#FEF08A]">
              Private 1-to-1 chats, groups, contact sync and invites
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] min-w-[48px] rounded-xl bg-white text-[#111111] font-extrabold flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto px-4 py-3 border-b border-[#E5E7EB]">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[48px] px-4 rounded-xl text-[15px] font-bold whitespace-nowrap inline-flex items-center gap-2 cursor-pointer border ${
                tab === t.id
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : darkMode
                    ? 'bg-[#111827] text-white border-slate-600'
                    : 'bg-[#FFFFFF] text-[#111111] border-[#CBD5E1]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === 'ADD_FRIEND' && (
            <div className="space-y-4">
              {incomingMembers.length > 0 && (
                <div className="p-3.5 rounded-xl border-l-4 border-l-[#4F46E5] bg-[#EEF2FF] text-[#111111] space-y-2.5">
                  <p className="text-[16px] font-extrabold text-[#111111]">
                    Friend Requests ({incomingMembers.length})
                  </p>
                  {incomingMembers.map((req) => (
                    <div
                      key={req.uid}
                      className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white border border-[#E5E7EB]"
                    >
                      <div className="min-w-0">
                        <p className="text-[16px] font-extrabold text-[#111111] truncate">{req.displayName}</p>
                        <p className="text-[13px] font-semibold text-[#444444]">ID: {req.efadoId}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busyUid === req.uid}
                          onClick={() => void handleFriendAction(req, 'ACCEPT')}
                          className="min-h-[48px] px-4 rounded-xl bg-[#0A4D2E] text-white text-[16px] font-bold cursor-pointer"
                        >
                          Accept &amp; Chat
                        </button>
                        <button
                          type="button"
                          disabled={busyUid === req.uid}
                          onClick={() => void handleFriendAction(req, 'DECLINE')}
                          className="min-h-[48px] px-4 rounded-xl bg-[#991B1B] text-white text-[16px] font-bold cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-[16px] font-extrabold">
                  Search by Name, Phone, or EFADO ID
                </label>
                <div className="relative">
                  <Search className="w-5 h-5 text-[#444444] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Type name, phone number, or EFADO ID..."
                    className={`w-full min-h-[48px] pl-11 pr-4 rounded-xl border text-[16px] font-medium ${inputCls}`}
                  />
                </div>
              </div>

              {loadingMembers ? (
                <p className={`text-[15px] font-semibold ${subtitleCls}`}>Loading EFADO members...</p>
              ) : filteredMembers.length === 0 ? (
                <div className={`p-4 rounded-xl border text-[15px] font-semibold ${cardCls}`}>
                  No member matched your search. Try Invite Friends to bring them to EFADO.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredMembers.map((m) => {
                    const isFriend = friendIds.includes(m.uid);
                    const isOut = outgoingIds.includes(m.uid);
                    const isIn = incomingIds.includes(m.uid);
                    return (
                      <div
                        key={m.uid}
                        className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${cardCls}`}
                      >
                        <div className="min-w-0">
                          <p className="text-[16px] font-extrabold truncate">{m.displayName}</p>
                          <p className={`text-[13px] font-semibold ${subtitleCls}`}>
                            ID: {m.efadoId}{m.phoneNumber ? ` · ${m.phoneNumber}` : ''}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {isFriend ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPrivateChat(m)}
                              className="min-h-[48px] px-4 rounded-xl bg-[#0A4D2E] text-white text-[16px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <MessageCircle className="w-4 h-4" /> Chat
                            </button>
                          ) : isIn ? (
                            <button
                              type="button"
                              disabled={busyUid === m.uid}
                              onClick={() => void handleFriendAction(m, 'ACCEPT')}
                              className="min-h-[48px] px-4 rounded-xl bg-[#0A4D2E] text-white text-[16px] font-bold cursor-pointer"
                            >
                              Accept
                            </button>
                          ) : isOut ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPrivateChat(m)}
                              className="min-h-[48px] px-4 rounded-xl bg-[#4F46E5] text-white text-[16px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <UserCheck className="w-4 h-4" /> Requested
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busyUid === m.uid}
                              onClick={() => void handleFriendAction(m, 'SEND_REQUEST')}
                              className="min-h-[48px] px-4 rounded-xl bg-[#0F4C8C] text-white text-[16px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <UserPlus className="w-4 h-4" /> Add Friend
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {friendsList.length > 0 && (
                <div className="pt-2 space-y-2">
                  <p className="text-[16px] font-extrabold">Your Friends ({friendsList.length})</p>
                  <div className="space-y-2">
                    {friendsList.map((f) => (
                      <div key={f.uid} className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${cardCls}`}>
                        <span className="text-[16px] font-bold truncate">{f.displayName}</span>
                        <button
                          type="button"
                          onClick={() => handleOpenPrivateChat(f)}
                          className="min-h-[48px] px-4 rounded-xl bg-[#0A4D2E] text-white text-[16px] font-bold cursor-pointer"
                        >
                          Open 1-to-1 Chat
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'CREATE_GROUP' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-[16px] font-extrabold">Group Name</label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. Family Circle, Business Team, Study Group"
                  className={`w-full min-h-[48px] px-4 rounded-xl border text-[16px] font-medium ${inputCls}`}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[16px] font-extrabold">Description (optional)</label>
                <input
                  type="text"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="What is this group about?"
                  className={`w-full min-h-[48px] px-4 rounded-xl border text-[16px] font-medium ${inputCls}`}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[16px] font-extrabold">Group Privacy</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGroupPrivacy('PRIVATE')}
                    className={`min-h-[48px] px-4 rounded-xl text-[16px] font-bold inline-flex items-center justify-center gap-2 border cursor-pointer ${
                      groupPrivacy === 'PRIVATE'
                        ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                        : darkMode
                          ? 'bg-[#111827] text-white border-slate-600'
                          : 'bg-white text-[#111111] border-[#CBD5E1]'
                    }`}
                  >
                    <Lock className="w-4 h-4" /> Private (Invite Only)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroupPrivacy('PUBLIC')}
                    className={`min-h-[48px] px-4 rounded-xl text-[16px] font-bold inline-flex items-center justify-center gap-2 border cursor-pointer ${
                      groupPrivacy === 'PUBLIC'
                        ? 'bg-[#0A4D2E] text-white border-[#0A4D2E]'
                        : darkMode
                          ? 'bg-[#111827] text-white border-slate-600'
                          : 'bg-white text-[#111111] border-[#CBD5E1]'
                    }`}
                  >
                    <Users className="w-4 h-4" /> Public
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[16px] font-extrabold">
                  Add Friends ({selectedMemberIds.length} selected)
                </p>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {(friendsList.length > 0 ? friendsList : allMembers.slice(0, 15)).map((m) => {
                    const picked = selectedMemberIds.includes(m.uid);
                    return (
                      <button
                        key={m.uid}
                        type="button"
                        onClick={() =>
                          setSelectedMemberIds((p) =>
                            p.includes(m.uid) ? p.filter((x) => x !== m.uid) : [...p, m.uid]
                          )
                        }
                        className={`w-full min-h-[48px] px-4 rounded-xl border flex items-center justify-between text-left cursor-pointer ${
                          picked
                            ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#111111]'
                            : cardCls
                        }`}
                      >
                        <span className="text-[15px] font-bold truncate">{m.displayName}</span>
                        <span className="text-[13px] font-extrabold">
                          {picked ? 'Added ✓' : '+ Add'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={creatingGroup}
                onClick={() => void handleCreateGroup()}
                className="w-full min-h-[48px] px-5 rounded-xl bg-[#0A4D2E] text-white text-[16px] font-extrabold cursor-pointer disabled:opacity-60"
              >
                {creatingGroup ? 'Creating Group...' : 'Create Group Now'}
              </button>
            </div>
          )}

          {tab === 'SYNC_CONTACTS' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#DBEAFE] text-[#1E40AF] border border-[#93C5FD]">
                <p className="text-[15px] font-bold leading-[1.5]">
                  With your permission, we check which phone contacts are already on EFADO so you can add them in one tap.
                </p>
              </div>

              <label className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${cardCls}`}>
                <input
                  type="checkbox"
                  checked={syncConsent}
                  onChange={(e) => setSyncConsent(e.target.checked)}
                  className="w-5 h-5 mt-0.5 accent-[#0A4D2E]"
                />
                <span className={`text-[15px] font-semibold ${bodyCls}`}>
                  I give permission to check the contacts I select to find friends already on EFADO.
                </span>
              </label>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={syncingContacts}
                  onClick={() => void handleNativeContactPicker()}
                  className="min-h-[48px] px-4 rounded-xl bg-[#0A4D2E] text-white text-[16px] font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" /> Pick Phone Contacts
                </button>
                <label className="min-h-[48px] px-4 rounded-xl bg-[#0F4C8C] text-white text-[16px] font-bold inline-flex items-center gap-2 cursor-pointer">
                  <span>Upload .vcf File</span>
                  <input type="file" accept=".vcf,text/vcard" className="hidden" onChange={(e) => void handleVcfUpload(e)} />
                </label>
              </div>

              <div className="space-y-2">
                <label className="block text-[15px] font-extrabold">
                  Or paste contacts (Name, Phone — one per line)
                </label>
                <textarea
                  rows={3}
                  value={manualPaste}
                  onChange={(e) => setManualPaste(e.target.value)}
                  placeholder={'Chidi, 08031234567\nAmina, 08091234567'}
                  className={`w-full p-3 rounded-xl border text-[15px] font-medium ${inputCls}`}
                />
                <button
                  type="button"
                  disabled={syncingContacts}
                  onClick={() => void runContactSync(parseManualContacts(manualPaste))}
                  className="min-h-[48px] px-5 rounded-xl bg-[#4F46E5] text-white text-[16px] font-bold cursor-pointer"
                >
                  {syncingContacts ? 'Checking...' : 'Check Contacts on EFADO'}
                </button>
              </div>

              {matchedContacts.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[16px] font-extrabold text-[#14532D]">
                    Contacts on EFADO ({matchedContacts.length})
                  </p>
                  {matchedContacts.map((c) => {
                    const isFriend = friendIds.includes(c.matchedUid);
                    return (
                      <div key={c.id} className="p-3 rounded-xl bg-[#E6F9EC] text-[#14532D] border border-[#86EFAC] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[16px] font-extrabold truncate">{c.matchedName}</p>
                          <p className="text-[13px] font-semibold">{c.normalizedPhone}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            isFriend
                              ? handleOpenPrivateChat({ uid: c.matchedUid, displayName: c.matchedName })
                              : void handleFriendAction(
                                  { uid: c.matchedUid, displayName: c.matchedName, phoneNumber: c.normalizedPhone, efadoId: c.matchedUid.slice(0, 8) },
                                  'SEND_REQUEST'
                                )
                          }
                          className="min-h-[48px] px-4 rounded-xl bg-[#0A4D2E] text-white text-[16px] font-bold cursor-pointer"
                        >
                          {isFriend ? 'Chat' : 'Add'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {uninvitedContacts.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[16px] font-extrabold">Not on EFADO Yet ({uninvitedContacts.length})</p>
                  {uninvitedContacts.slice(0, 10).map((u) => (
                    <div key={u.id} className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${cardCls}`}>
                      <div className="min-w-0">
                        <p className="text-[15px] font-extrabold truncate">{u.name}</p>
                        <p className={`text-[13px] font-semibold ${subtitleCls}`}>{u.rawPhone}</p>
                      </div>
                      <a
                        href={`https://wa.me/${u.rawPhone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(inviteText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] px-4 rounded-xl bg-[#15803D] text-white text-[15px] font-bold inline-flex items-center"
                      >
                        Invite
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'INVITE' && (
            <div className="space-y-4">
              <div className={`p-4 rounded-xl border space-y-2 ${cardCls}`}>
                <p className="text-[16px] font-extrabold">Your Invite Message</p>
                <p className={`text-[15px] font-semibold break-all ${bodyCls}`}>{inviteText}</p>
              </div>

              <div className="space-y-2">
                <label className="block text-[15px] font-extrabold">Optional Phone Number (for SMS / WhatsApp)</label>
                <input
                  type="tel"
                  value={invitePhone}
                  onChange={(e) => setInvitePhone(e.target.value)}
                  placeholder="e.g. 2348031234567"
                  className={`w-full min-h-[48px] px-4 rounded-xl border text-[16px] font-medium ${inputCls}`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-4 rounded-xl bg-[#15803D] text-white text-[16px] font-bold inline-flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" /> Share on WhatsApp
                </a>
                <a
                  href={fbHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-4 rounded-xl bg-[#1D4ED8] text-white text-[16px] font-bold inline-flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" /> Share on Facebook
                </a>
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="min-h-[48px] px-4 rounded-xl bg-[#4F46E5] text-white text-[16px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedLink ? 'Link Copied!' : 'Copy Invite Link'}</span>
                </button>
                <a
                  href={smsHref}
                  className="min-h-[48px] px-4 rounded-xl bg-[#111111] text-white text-[16px] font-bold inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" /> Send via SMS
                </a>
              </div>
            </div>
          )}

          {tab === 'GUIDE' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#E6F9EC] text-[#14532D] border border-[#86EFAC]">
                <h3 className="text-[18px] font-extrabold text-[#14532D]">How To Add Friends on EFADO Connect</h3>
                <p className="text-[15px] font-semibold mt-1">Follow these 4 easy steps to start private chats, groups, and sharing:</p>
              </div>
              {[
                {
                  step: '1',
                  title: 'Private 1-to-1 Chat',
                  desc: 'Tap "Add Friend", search by Name, Phone Number, or EFADO ID, and send a request. Once accepted, your private 1-to-1 chat opens automatically.',
                  color: 'bg-[#4F46E5] text-white',
                },
                {
                  step: '2',
                  title: 'Create a Group',
                  desc: 'Tap "Create Group", choose Private (Invite Only) or Public, pick multiple friends from your list, and start chatting together.',
                  color: 'bg-[#0A4D2E] text-white',
                },
                {
                  step: '3',
                  title: 'Sync Your Contacts',
                  desc: 'Tap "Sync Contacts", approve permission, and pick phone contacts or upload a .vcf file. Anyone already on EFADO appears with an "Add" button.',
                  color: 'bg-[#0F4C8C] text-white',
                },
                {
                  step: '4',
                  title: 'Invite & External Share',
                  desc: 'Tap "Invite Friends" to send your link via WhatsApp, Facebook, Copy Link, or SMS. You can also share any Post, Song, Photo, or Product outside EFADO.',
                  color: 'bg-[#92400E] text-white',
                },
              ].map((item) => (
                <div key={item.step} className={`p-4 rounded-xl border flex items-start gap-3 ${cardCls}`}>
                  <span className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-[18px] font-extrabold ${item.color}`}>
                    {item.step}
                  </span>
                  <div className="space-y-1">
                    <p className="text-[17px] font-extrabold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0A4D2E]" />
                      {item.title}
                    </p>
                    <p className={`text-[15px] font-medium leading-[1.5] ${bodyCls}`}>{item.desc}</p>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setTab('ADD_FRIEND')}
                className="w-full min-h-[48px] px-5 rounded-xl bg-[#0A4D2E] text-white text-[16px] font-extrabold cursor-pointer"
              >
                Start Adding Friends Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
