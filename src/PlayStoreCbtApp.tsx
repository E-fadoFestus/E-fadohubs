import React, { useEffect, useState } from 'react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { Lock, LogIn, Mail, User as UserIcon, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from './firebase';
import type { UserProfile } from './types';
import {
  resolveOrCreateUserProfile,
  saveCompletedUserProfile,
  profileNeedsCompletion,
} from './utils/userProfileSync';
import { CompleteProfileModal } from './components/CompleteProfileModal';
import { EfadoEducationHub } from './components/EfadoEducationHub';
import { BuyPinPage } from './components/education/BuyPinPage';
import { MyPinsPage } from './components/education/MyPinsPage';
import { EnterPinModal } from './components/education/JambPinModals';
import { WaecBuyPinPage } from './components/education/waec/WaecBuyPinPage';
import { WaecMyPinsPage } from './components/education/waec/WaecMyPinsPage';
import { WaecEnterPinModal } from './components/education/waec/WaecPinModals';
import { NecoBuyPinPage } from './components/education/neco/NecoBuyPinPage';
import { NecoMyPinsPage } from './components/education/neco/NecoMyPinsPage';
import { NecoEnterPinModal } from './components/education/neco/NecoPinModals';
import { PostUtmeBuyPinPage } from './components/education/post-utme/PostUtmeBuyPinPage';
import { PostUtmeMyPinsPage } from './components/education/post-utme/PostUtmeMyPinsPage';
import { PostUtmeEnterPinModal } from './components/education/post-utme/PostUtmePinModals';
import type { PostUtmeSubSector } from './constants/postUtmePinConfig';
import { JobBuyPinPage } from './components/education/job-cbt/JobBuyPinPage';
import { JobMyPinsPage } from './components/education/job-cbt/JobMyPinsPage';
import { JobEnterPinModal } from './components/education/job-cbt/JobPinModals';
import { useAutoRetryPendingPayments } from './hooks/useAutoRetryPendingPayments';

type CbtSubView =
  | 'HUB'
  | 'JAMB_BUY_PIN'
  | 'JAMB_MY_PINS'
  | 'POST_UTME_BUY_PIN'
  | 'POST_UTME_MY_PINS'
  | 'JOB_BUY_PIN'
  | 'JOB_MY_PINS'
  | 'WAEC_BUY_PIN'
  | 'WAEC_MY_PINS'
  | 'NECO_BUY_PIN'
  | 'NECO_MY_PINS';

const GUEST_CBT_USER: UserProfile = {
  uid: 'offline_jamb_student',
  email: '',
  displayName: 'CBT Student',
  playerWallet: 0,
  depositWallet: 0,
  cashOutWallet: 0,
  miningWallet: 0,
  miningProgress: { stage: 'E', collectedInStage: 0 },
  role: 'player',
  createdAt: new Date().toISOString(),
  hasReceivedSignupBonus: false,
};

function openExternalUrl(url: string): void {
  if (typeof window === 'undefined') return;
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  if (!opened) {
    window.location.href = url;
  }
}

function resolveInitialSubView(): CbtSubView {
  try {
    const clean = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    if (clean === '/buy-pin') return 'JAMB_BUY_PIN';
    if (clean === '/my-pins') return 'JAMB_MY_PINS';
    if (clean === '/post-utme/buy-pin') return 'POST_UTME_BUY_PIN';
    if (clean === '/post-utme/my-pins') return 'POST_UTME_MY_PINS';
    if (clean === '/job-cbt/buy-pin') return 'JOB_BUY_PIN';
    if (clean === '/job-cbt/my-pins') return 'JOB_MY_PINS';
    if (clean === '/waec/buy-pin') return 'WAEC_BUY_PIN';
    if (clean === '/waec/my-pins') return 'WAEC_MY_PINS';
    if (clean === '/neco/buy-pin') return 'NECO_BUY_PIN';
    if (clean === '/neco/my-pins') return 'NECO_MY_PINS';
  } catch {
    // ignore URL errors
  }
  return 'HUB';
}

function PlayStoreCbtRouterApp() {
  const navigate = useNavigate();
  useAutoRetryPendingPayments();

  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('efado_cached_user');
      return saved ? (JSON.parse(saved) as UserProfile) : null;
    } catch {
      return null;
    }
  });
  const [subView, setSubView] = useState<CbtSubView>(() => resolveInitialSubView());
  const [showCompleteProfileModal, setShowCompleteProfileModal] = useState(false);

  // Focused CBT Account Login Modal (shares the exact same EFADO account as e-fado.com)
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authDisplayName, setAuthDisplayName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // JAMB PIN state
  const [myPinsPrefillPhone, setMyPinsPrefillPhone] = useState('');
  const [jambActivateModal, setJambActivateModal] = useState({
    isOpen: false,
    pin: '',
    name: '',
    phone: '',
  });

  // Post-UTME PIN state
  const [postUtmePkgId, setPostUtmePkgId] = useState<string | undefined>(undefined);
  const [postUtmeSchool, setPostUtmeSchool] = useState<{
    id: string;
    shortName: string;
    fullName: string;
  } | null>(null);
  const [postUtmeSubSector, setPostUtmeSubSector] = useState<PostUtmeSubSector>(() => {
    try {
      return sessionStorage.getItem('efado_post_utme_buy_sub_sector') === 'POSTUTME_POLY'
        ? 'POSTUTME_POLY'
        : 'POSTUTME_UNI';
    } catch {
      return 'POSTUTME_UNI';
    }
  });
  const [postUtmeMyPinsPhone, setPostUtmeMyPinsPhone] = useState('');
  const [postUtmeActivateModal, setPostUtmeActivateModal] = useState<{
    isOpen: boolean;
    pin: string;
    name: string;
    phone: string;
    schoolScope: { id: string; shortName: string; fullName: string } | null;
    subSector: PostUtmeSubSector;
  }>({
    isOpen: false,
    pin: '',
    name: '',
    phone: '',
    schoolScope: null,
    subSector: 'POSTUTME_UNI',
  });

  // Job CBT PIN state
  const [jobMyPinsPhone, setJobMyPinsPhone] = useState('');
  const [jobActivateModal, setJobActivateModal] = useState({
    isOpen: false,
    pin: '',
    name: '',
    phone: '',
  });

  // WAEC & NECO PIN state
  const [waecMyPinsPhone, setWaecMyPinsPhone] = useState('');
  const [waecActivateModal, setWaecActivateModal] = useState({
    isOpen: false,
    pin: '',
    name: '',
    phone: '',
  });
  const [necoMyPinsPhone, setNecoMyPinsPhone] = useState('');
  const [necoActivateModal, setNecoActivateModal] = useState({
    isOpen: false,
    pin: '',
    name: '',
    phone: '',
  });

  useEffect(() => {
    const syncFromPath = () => setSubView(resolveInitialSubView());
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, []);

  useEffect(() => {
    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          const resolved = await resolveOrCreateUserProfile(result.user);
          setUser(resolved.profile);
          localStorage.setItem('efado_cached_user', JSON.stringify(resolved.profile));
          localStorage.setItem('efado_user_session_exists', 'true');
          setShowLoginModal(false);
          if (profileNeedsCompletion(resolved.profile)) {
            setShowCompleteProfileModal(true);
          }
        }
      })
      .catch(() => {
        // ignore background redirect errors
      });

    const unsub = auth.onAuthStateChanged(async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        localStorage.removeItem('efado_cached_user');
        localStorage.removeItem('efado_user_session_exists');
        return;
      }
      try {
        const resolved = await resolveOrCreateUserProfile(firebaseUser);
        setUser(resolved.profile);
        localStorage.setItem('efado_cached_user', JSON.stringify(resolved.profile));
        localStorage.setItem('efado_user_session_exists', 'true');
      } catch {
        // preserve offline cached user if network unavailable
      }
    });

    return () => unsub();
  }, []);

  const returnToEducationHub = () => {
    setSubView('HUB');
    navigate('/', { replace: true });
  };

  const handleOpenSuperApp = () => {
    openExternalUrl('https://e-fado.com');
  };

  const handleOpenNexusHub = () => {
    openExternalUrl('https://e-fado.com/hub/nexus-hub');
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthSuccess(null);
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setAuthError('You are offline. Connect to internet to sign in.');
      return;
    }
    setAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred?.user) {
        const resolved = await resolveOrCreateUserProfile(cred.user);
        setUser(resolved.profile);
        localStorage.setItem('efado_cached_user', JSON.stringify(resolved.profile));
        localStorage.setItem('efado_user_session_exists', 'true');
        setShowLoginModal(false);
        if (profileNeedsCompletion(resolved.profile)) {
          setShowCompleteProfileModal(true);
        }
      }
    } catch (err: any) {
      if (err?.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      if (err?.code !== 'auth/popup-closed-by-user' && err?.code !== 'auth/cancelled-popup-request') {
        setAuthError(err?.message || 'Google sign-in failed. Please try email login.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setAuthError('You are offline. Connect to internet to sign in.');
      return;
    }
    const cleanEmail = authEmail.trim();
    if (!cleanEmail || !authPassword) {
      setAuthError('Please enter your email and password.');
      return;
    }
    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const cleanName = authDisplayName.trim() || cleanEmail.split('@')[0];
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, authPassword);
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
        const resolved = await resolveOrCreateUserProfile(cred.user, cleanName);
        setUser(resolved.profile);
        localStorage.setItem('efado_cached_user', JSON.stringify(resolved.profile));
        localStorage.setItem('efado_user_session_exists', 'true');
        setAuthSuccess('EFADO account created and signed in!');
        setShowLoginModal(false);
        if (profileNeedsCompletion(resolved.profile)) {
          setShowCompleteProfileModal(true);
        }
      } else {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, authPassword);
        const resolved = await resolveOrCreateUserProfile(cred.user);
        setUser(resolved.profile);
        localStorage.setItem('efado_cached_user', JSON.stringify(resolved.profile));
        localStorage.setItem('efado_user_session_exists', 'true');
        setShowLoginModal(false);
        if (profileNeedsCompletion(resolved.profile)) {
          setShowCompleteProfileModal(true);
        }
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed. Check your email and password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const effectiveUser = user || GUEST_CBT_USER;

  if (subView === 'JAMB_BUY_PIN') {
    return (
      <>
        <BuyPinPage
          onBack={returnToEducationHub}
          onOpenMyPins={(prefillPhone) => {
            if (prefillPhone) setMyPinsPrefillPhone(prefillPhone);
            setSubView('JAMB_MY_PINS');
            navigate('/my-pins');
          }}
          onActivatePinNow={(pin, name, phone) =>
            setJambActivateModal({ isOpen: true, pin, name: name || '', phone: phone || '' })
          }
          onOpenNexusConnect={handleOpenNexusHub}
          defaultName={user?.fullName || user?.displayName || ''}
        />
        <EnterPinModal
          isOpen={jambActivateModal.isOpen}
          onClose={() => setJambActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setJambActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => setJambActivateModal((p) => ({ ...p, isOpen: false }))}
          initialPin={jambActivateModal.pin}
          initialName={jambActivateModal.name}
          initialPhone={jambActivateModal.phone}
        />
      </>
    );
  }

  if (subView === 'JAMB_MY_PINS') {
    return (
      <>
        <MyPinsPage
          onBack={returnToEducationHub}
          onOpenBuyPin={() => {
            setSubView('JAMB_BUY_PIN');
            navigate('/buy-pin');
          }}
          onActivatePinNow={(pin, name, phone) =>
            setJambActivateModal({ isOpen: true, pin, name: name || '', phone: phone || '' })
          }
          initialPhone={myPinsPrefillPhone}
        />
        <EnterPinModal
          isOpen={jambActivateModal.isOpen}
          onClose={() => setJambActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setJambActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => {
            setJambActivateModal((p) => ({ ...p, isOpen: false }));
            setSubView('JAMB_BUY_PIN');
            navigate('/buy-pin');
          }}
          initialPin={jambActivateModal.pin}
          initialName={jambActivateModal.name}
          initialPhone={jambActivateModal.phone}
        />
      </>
    );
  }

  if (subView === 'POST_UTME_BUY_PIN') {
    return (
      <>
        <PostUtmeBuyPinPage
          initialPackageId={postUtmePkgId}
          schoolScope={postUtmeSchool}
          subSector={postUtmeSubSector}
          onBack={returnToEducationHub}
          onOpenMyPins={(prefillPhone) => {
            if (prefillPhone) setPostUtmeMyPinsPhone(prefillPhone);
            setSubView('POST_UTME_MY_PINS');
            navigate('/post-utme/my-pins');
          }}
          onActivatePinNow={(pin, name, phone, schoolScopeArg) => {
            const resolvedSub: PostUtmeSubSector =
              String(pin || '').toUpperCase().startsWith('EFADO-PUTME-POLY-')
                ? 'POSTUTME_POLY'
                : String(pin || '').toUpperCase().startsWith('EFADO-PUTME-UNI-')
                  ? 'POSTUTME_UNI'
                  : postUtmeSubSector;
            setPostUtmeActivateModal({
              isOpen: true,
              pin,
              name: name || '',
              phone: phone || '',
              schoolScope: schoolScopeArg ?? postUtmeSchool,
              subSector: resolvedSub,
            });
          }}
          onOpenNexusConnect={handleOpenNexusHub}
          defaultName={user?.fullName || user?.displayName || ''}
        />
        <PostUtmeEnterPinModal
          isOpen={postUtmeActivateModal.isOpen}
          onClose={() => setPostUtmeActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setPostUtmeActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => setPostUtmeActivateModal((p) => ({ ...p, isOpen: false }))}
          initialPin={postUtmeActivateModal.pin}
          initialName={postUtmeActivateModal.name}
          initialPhone={postUtmeActivateModal.phone}
          schoolScope={postUtmeActivateModal.schoolScope ?? postUtmeSchool}
          subSector={postUtmeActivateModal.subSector || postUtmeSubSector}
        />
      </>
    );
  }

  if (subView === 'POST_UTME_MY_PINS') {
    return (
      <>
        <PostUtmeMyPinsPage
          onBack={returnToEducationHub}
          onOpenBuyPin={() => {
            setSubView('POST_UTME_BUY_PIN');
            navigate('/post-utme/buy-pin');
          }}
          onActivatePinNow={(pin, name, phone) => {
            const resolvedSub: PostUtmeSubSector =
              String(pin || '').toUpperCase().startsWith('EFADO-PUTME-POLY-')
                ? 'POSTUTME_POLY'
                : String(pin || '').toUpperCase().startsWith('EFADO-PUTME-UNI-')
                  ? 'POSTUTME_UNI'
                  : postUtmeSubSector;
            setPostUtmeActivateModal({
              isOpen: true,
              pin,
              name: name || '',
              phone: phone || '',
              schoolScope: null,
              subSector: resolvedSub,
            });
          }}
          initialPhone={postUtmeMyPinsPhone}
        />
        <PostUtmeEnterPinModal
          isOpen={postUtmeActivateModal.isOpen}
          onClose={() => setPostUtmeActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setPostUtmeActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => {
            setPostUtmeActivateModal((p) => ({ ...p, isOpen: false }));
            setSubView('POST_UTME_BUY_PIN');
            navigate('/post-utme/buy-pin');
          }}
          initialPin={postUtmeActivateModal.pin}
          initialName={postUtmeActivateModal.name}
          initialPhone={postUtmeActivateModal.phone}
          subSector={postUtmeActivateModal.subSector || postUtmeSubSector}
        />
      </>
    );
  }

  if (subView === 'JOB_BUY_PIN') {
    return (
      <>
        <JobBuyPinPage
          onBack={returnToEducationHub}
          onOpenMyPins={(prefillPhone) => {
            if (prefillPhone) setJobMyPinsPhone(prefillPhone);
            setSubView('JOB_MY_PINS');
            navigate('/job-cbt/my-pins');
          }}
          onActivatePinNow={(pin, name, phone) =>
            setJobActivateModal({ isOpen: true, pin, name: name || '', phone: phone || '' })
          }
          onOpenNexusConnect={handleOpenNexusHub}
          defaultName={user?.fullName || user?.displayName || ''}
        />
        <JobEnterPinModal
          isOpen={jobActivateModal.isOpen}
          onClose={() => setJobActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setJobActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => setJobActivateModal((p) => ({ ...p, isOpen: false }))}
          initialPin={jobActivateModal.pin}
          initialName={jobActivateModal.name}
          initialPhone={jobActivateModal.phone}
        />
      </>
    );
  }

  if (subView === 'JOB_MY_PINS') {
    return (
      <>
        <JobMyPinsPage
          onBack={returnToEducationHub}
          onOpenBuyPin={() => {
            setSubView('JOB_BUY_PIN');
            navigate('/job-cbt/buy-pin');
          }}
          onActivatePinNow={(pin, name, phone) =>
            setJobActivateModal({ isOpen: true, pin, name: name || '', phone: phone || '' })
          }
          initialPhone={jobMyPinsPhone}
        />
        <JobEnterPinModal
          isOpen={jobActivateModal.isOpen}
          onClose={() => setJobActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setJobActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => {
            setJobActivateModal((p) => ({ ...p, isOpen: false }));
            setSubView('JOB_BUY_PIN');
            navigate('/job-cbt/buy-pin');
          }}
          initialPin={jobActivateModal.pin}
          initialName={jobActivateModal.name}
          initialPhone={jobActivateModal.phone}
        />
      </>
    );
  }

  if (subView === 'WAEC_BUY_PIN') {
    return (
      <>
        <WaecBuyPinPage
          onBack={returnToEducationHub}
          onOpenMyPins={(prefillPhone) => {
            if (prefillPhone) setWaecMyPinsPhone(prefillPhone);
            setSubView('WAEC_MY_PINS');
            navigate('/waec/my-pins');
          }}
          onActivatePinNow={(pin, name, phone) =>
            setWaecActivateModal({ isOpen: true, pin, name: name || '', phone: phone || '' })
          }
          onOpenNexusConnect={handleOpenNexusHub}
          defaultName={user?.fullName || user?.displayName || ''}
        />
        <WaecEnterPinModal
          isOpen={waecActivateModal.isOpen}
          onClose={() => setWaecActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setWaecActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => setWaecActivateModal((p) => ({ ...p, isOpen: false }))}
          initialPin={waecActivateModal.pin}
          initialName={waecActivateModal.name}
          initialPhone={waecActivateModal.phone}
        />
      </>
    );
  }

  if (subView === 'WAEC_MY_PINS') {
    return (
      <>
        <WaecMyPinsPage
          onBack={returnToEducationHub}
          onOpenBuyPin={() => {
            setSubView('WAEC_BUY_PIN');
            navigate('/waec/buy-pin');
          }}
          onActivatePinNow={(pin, name, phone) =>
            setWaecActivateModal({ isOpen: true, pin, name: name || '', phone: phone || '' })
          }
          initialPhone={waecMyPinsPhone}
        />
        <WaecEnterPinModal
          isOpen={waecActivateModal.isOpen}
          onClose={() => setWaecActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setWaecActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => {
            setWaecActivateModal((p) => ({ ...p, isOpen: false }));
            setSubView('WAEC_BUY_PIN');
            navigate('/waec/buy-pin');
          }}
          initialPin={waecActivateModal.pin}
          initialName={waecActivateModal.name}
          initialPhone={waecActivateModal.phone}
        />
      </>
    );
  }

  if (subView === 'NECO_BUY_PIN') {
    return (
      <>
        <NecoBuyPinPage
          onBack={returnToEducationHub}
          onOpenMyPins={(prefillPhone) => {
            if (prefillPhone) setNecoMyPinsPhone(prefillPhone);
            setSubView('NECO_MY_PINS');
            navigate('/neco/my-pins');
          }}
          onActivatePinNow={(pin, name, phone) =>
            setNecoActivateModal({ isOpen: true, pin, name: name || '', phone: phone || '' })
          }
          onOpenNexusConnect={handleOpenNexusHub}
          defaultName={user?.fullName || user?.displayName || ''}
        />
        <NecoEnterPinModal
          isOpen={necoActivateModal.isOpen}
          onClose={() => setNecoActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setNecoActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => setNecoActivateModal((p) => ({ ...p, isOpen: false }))}
          initialPin={necoActivateModal.pin}
          initialName={necoActivateModal.name}
          initialPhone={necoActivateModal.phone}
        />
      </>
    );
  }

  if (subView === 'NECO_MY_PINS') {
    return (
      <>
        <NecoMyPinsPage
          onBack={returnToEducationHub}
          onOpenBuyPin={() => {
            setSubView('NECO_BUY_PIN');
            navigate('/neco/buy-pin');
          }}
          onActivatePinNow={(pin, name, phone) =>
            setNecoActivateModal({ isOpen: true, pin, name: name || '', phone: phone || '' })
          }
          initialPhone={necoMyPinsPhone}
        />
        <NecoEnterPinModal
          isOpen={necoActivateModal.isOpen}
          onClose={() => setNecoActivateModal((p) => ({ ...p, isOpen: false }))}
          onActivated={() => {
            setNecoActivateModal((p) => ({ ...p, isOpen: false }));
            returnToEducationHub();
          }}
          onOpenBuyPin={() => {
            setNecoActivateModal((p) => ({ ...p, isOpen: false }));
            setSubView('NECO_BUY_PIN');
            navigate('/neco/buy-pin');
          }}
          initialPin={necoActivateModal.pin}
          initialName={necoActivateModal.name}
          initialPhone={necoActivateModal.phone}
        />
      </>
    );
  }

  return (
    <>
      <EfadoEducationHub
        onClose={returnToEducationHub}
        user={effectiveUser}
        isStandaloneCbtMode
        onNavigate={(hub) => {
          const target = String(hub || '').toLowerCase();
          if (target === 'nexus-hub' || target === 'nexus' || target === 'gist') {
            handleOpenNexusHub();
            return;
          }
          handleOpenSuperApp();
        }}
        onOpenLogin={() => {
          setAuthError(null);
          setAuthSuccess(null);
          setShowLoginModal(true);
        }}
        onOpenSuperApp={handleOpenSuperApp}
        onOpenNexusHub={handleOpenNexusHub}
        onOpenBuyPinPage={() => {
          setSubView('JAMB_BUY_PIN');
          navigate('/buy-pin');
        }}
        onOpenMyPinsPage={() => {
          setSubView('JAMB_MY_PINS');
          navigate('/my-pins');
        }}
        onOpenWaecBuyPinPage={() => {
          setSubView('WAEC_BUY_PIN');
          navigate('/waec/buy-pin');
        }}
        onOpenWaecMyPinsPage={() => {
          setSubView('WAEC_MY_PINS');
          navigate('/waec/my-pins');
        }}
        onOpenNecoBuyPinPage={() => {
          setSubView('NECO_BUY_PIN');
          navigate('/neco/buy-pin');
        }}
        onOpenNecoMyPinsPage={() => {
          setSubView('NECO_MY_PINS');
          navigate('/neco/my-pins');
        }}
        onOpenPostUtmeBuyPinPage={(pkgId, schoolScope, subSectorArg) => {
          const nextSub: PostUtmeSubSector =
            subSectorArg === 'POSTUTME_POLY'
              ? 'POSTUTME_POLY'
              : subSectorArg === 'POSTUTME_UNI'
                ? 'POSTUTME_UNI'
                : (() => {
                    try {
                      return sessionStorage.getItem('efado_post_utme_buy_sub_sector') ===
                        'POSTUTME_POLY'
                        ? 'POSTUTME_POLY'
                        : 'POSTUTME_UNI';
                    } catch {
                      return 'POSTUTME_UNI';
                    }
                  })();
          setPostUtmePkgId(pkgId);
          setPostUtmeSchool(schoolScope ?? null);
          setPostUtmeSubSector(nextSub);
          try {
            sessionStorage.setItem('efado_post_utme_buy_sub_sector', nextSub);
          } catch {
            // ignore storage limits
          }
          setSubView('POST_UTME_BUY_PIN');
          navigate('/post-utme/buy-pin');
        }}
        onOpenPostUtmeMyPinsPage={() => {
          setSubView('POST_UTME_MY_PINS');
          navigate('/post-utme/my-pins');
        }}
        onOpenJobBuyPinPage={() => {
          setSubView('JOB_BUY_PIN');
          navigate('/job-cbt/buy-pin');
        }}
        onOpenJobMyPinsPage={() => {
          setSubView('JOB_MY_PINS');
          navigate('/job-cbt/my-pins');
        }}
      />

      {/* Focused CBT-Only EFADO Account Login / Registration Modal */}
      {showLoginModal && (
        <div
          className="fixed inset-0 z-[180] bg-slate-950/85 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="EFADO CBT Account Login"
          onClick={() => setShowLoginModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white text-slate-900 border-2 border-[#065F46] shadow-2xl p-5 sm:p-6 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/efado_jamb_cbt_192.png"
                  alt="EFADO CBT"
                  className="w-11 h-11 rounded-2xl border border-[#F59E0B] object-cover"
                />
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#022C22]">
                    {user ? 'EFADO Account' : authMode === 'login' ? 'Login to EFADO CBT' : 'Create EFADO Account'}
                  </h2>
                  <p className="text-xs font-bold text-[#059669]">
                    Same login works on EFADO Super App (e-fado.com)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close login modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {user ? (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                  <p className="text-sm font-black text-[#022C22]">
                    {user.fullName || user.displayName || 'EFADO Student'}
                  </p>
                  <p className="text-xs font-semibold text-slate-700">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await signOut(auth).catch(() => {});
                    setShowLoginModal(false);
                  }}
                  className="w-full min-h-[44px] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={authLoading}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#065F46] hover:bg-[#064E3B] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4 text-[#FDE68A]" />
                  <span>{authLoading ? 'Connecting...' : 'Continue with Google'}</span>
                </button>

                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase">
                  <span className="flex-1 h-px bg-slate-200" />
                  <span>or email</span>
                  <span className="flex-1 h-px bg-slate-200" />
                </div>

                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError(null);
                    }}
                    className={`py-2 rounded-lg text-xs font-black cursor-pointer ${
                      authMode === 'login' ? 'bg-white text-[#022C22] shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError(null);
                    }}
                    className={`py-2 rounded-lg text-xs font-black cursor-pointer ${
                      authMode === 'register' ? 'bg-white text-[#022C22] shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleEmailAuthSubmit} className="space-y-2.5">
                  {authMode === 'register' && (
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={authDisplayName}
                        onChange={(e) => setAuthDisplayName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#065F46]"
                      />
                    </div>
                  )}

                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#065F46]"
                    />
                  </div>

                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#065F46]"
                    />
                  </div>

                  {authError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{authError}</span>
                    </div>
                  )}

                  {authSuccess && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{authSuccess}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full min-h-[46px] py-3 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-[#022C22] text-sm font-black shadow cursor-pointer disabled:opacity-60"
                  >
                    {authLoading
                      ? 'Please wait...'
                      : authMode === 'login'
                        ? 'Sign In'
                        : 'Create EFADO Account'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {user && (
        <CompleteProfileModal
          isOpen={showCompleteProfileModal}
          user={user}
          pendingDestinationLabel="EFADO CBT - JAMB, Post-UTME"
          onSave={async (profileData) => {
            const patch = await saveCompletedUserProfile(user.uid, profileData);
            const updated: UserProfile = { ...user, ...patch };
            setUser(updated);
            localStorage.setItem('efado_cached_user', JSON.stringify(updated));
            setShowCompleteProfileModal(false);
          }}
        />
      )}
    </>
  );
}

export default function PlayStoreCbtApp() {
  return (
    <BrowserRouter>
      <PlayStoreCbtRouterApp />
    </BrowserRouter>
  );
}
