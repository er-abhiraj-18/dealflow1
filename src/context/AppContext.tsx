import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import {
  CompanyRecord,
  PrivateContactRecord,
  ConnectionRequestRecord,
  NORMALIZED_DEMO_COMPANIES,
  seedDemoCompaniesIfNeeded,
  subscribeActiveCompanies,
  fetchCompanyById,
  fetchOwnedShop,
  fetchMyPrivateContact,
  subscribeUserConnectionRequests,
  createConnectionRequestInFirestore,
  updateConnectionRequestInFirestore,
  reportCompanyInFirestore,
  syncUserProfileInFirestore,
} from '../lib/firestoreService';
import { ARYAS_DEMO_TEXT } from '../data/companies.js';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

const DEMO_SEED_REQUEST: ConnectionRequestRecord = {
  id: 'req-seed-packwell',
  fromCompanyId: 'aryas-food-store',
  toCompanyId: 'packwell-flexibles',
  fromOwnerUid: 'demo-seed',
  toOwnerUid: 'demo-seed',
  fromCompanyName: "Aarya's Food Store",
  toCompanyName: 'PackWell Flexibles',
  fromCity: 'Bhopal',
  toCity: 'Indore',
  score: 84,
  direction: 'need',
  introduction:
    "Hello PackWell Flexibles team,\n\nWe are Aarya's Food Store in Bhopal. Your FSSAI-compliant pouches, 10,000 minimum order, and Madhya Pradesh delivery match our 20,000/month need.\n\nCould you share sample rates and current dispatch timelines for a 3-SKU snack line?\n\nRegards,\nAarya's Food Store, Bhopal",
  matchReasons: [
    'Supplies Food-grade printed pouches and laminate rolls',
    'Minimum order (10,000) and capacity (90,000) comfortably fit your 20,000/month order',
    'Holds FSSAI certification and delivers across Madhya Pradesh',
  ],
  status: 'requested',
  messages: [],
  createdAt: '12 mins ago',
};

interface AppContextValue {
  language: 'en' | 'hi';
  setLanguage: React.Dispatch<React.SetStateAction<'en' | 'hi'>>;
  authReady: boolean;
  user: User | null;
  ownedShop: CompanyRecord | null;
  myPrivateContact: PrivateContactRecord | null;
  refreshOwnedShop: () => Promise<void>;
  demoSession: { active: boolean; company: CompanyRecord | null };
  enterDemoSession: () => Promise<CompanyRecord>;
  exitDemoSession: () => void;
  companies: CompanyRecord[];
  companiesLoading: boolean;
  companiesError: string | null;
  isSeededInFirestore: boolean;
  isOffline: boolean;
  connectionRequests: ConnectionRequestRecord[];
  requestsLoading: boolean;
  authModalOpen: boolean;
  authModalReason: string;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<User>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  sendConnectionRequest: (params: {
    match: any;
    direction: 'need' | 'offer';
    introduction: string;
    senderProfile: any;
  }) => Promise<ConnectionRequestRecord>;
  updateRequestStatus: (
    requestId: string,
    nextStatus: 'requested' | 'in_discussion' | 'closed' | 'declined'
  ) => Promise<void>;
  addRequestMessage: (requestId: string, sender: string, text: string) => Promise<void>;
  reportTargetCompany: CompanyRecord | null;
  openReportModal: (company: CompanyRecord) => void;
  closeReportModal: () => void;
  submitShopReport: (company: CompanyRecord, reason: string) => Promise<void>;
  toast: ToastMessage | null;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: () => void;
  demoBriefNonce: number;
  demoBriefText: string;
  triggerDemoBriefJump: (text?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<'en' | 'hi'>(() => {
    try {
      const saved = window.localStorage.getItem('dealflow_lang');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [ownedShop, setOwnedShop] = useState<CompanyRecord | null>(null);
  const [myPrivateContact, setMyPrivateContact] = useState<PrivateContactRecord | null>(null);

  const [demoSession, setDemoSession] = useState<{
    active: boolean;
    company: CompanyRecord | null;
  }>(() => {
    try {
      const active = window.sessionStorage.getItem('dealflow_demo_active') === '1';
      const fallbackArya =
        NORMALIZED_DEMO_COMPANIES.find((c) => c.id === 'aryas-food-store') || null;
      return { active, company: active ? fallbackArya : null };
    } catch {
      return { active: false, company: null };
    }
  });

  const [companies, setCompanies] = useState<CompanyRecord[]>(NORMALIZED_DEMO_COMPANIES);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [companiesError, setCompaniesError] = useState<string | null>(null);
  const [isSeededInFirestore, setIsSeededInFirestore] = useState(false);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const [firestoreRequests, setFirestoreRequests] = useState<ConnectionRequestRecord[]>([]);
  const [demoRequests, setDemoRequests] = useState<ConnectionRequestRecord[]>([DEMO_SEED_REQUEST]);
  const [requestsLoading, setRequestsLoading] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState('');
  const [reportTargetCompany, setReportTargetCompany] = useState<CompanyRecord | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [demoBriefNonce, setDemoBriefNonce] = useState(0);
  const [demoBriefText, setDemoBriefText] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem('dealflow_lang', language);
    } catch {
      // Ignore storage failures
    }
  }, [language]);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 5000);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  // Network & Firestore reachability monitor
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    testConnection().then((res) => {
      if (res.offline) setIsOffline(true);
    });

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const refreshOwnedShop = useCallback(async () => {
    if (!auth.currentUser) {
      setOwnedShop(null);
      setMyPrivateContact(null);
      return;
    }
    try {
      const [shop, contact] = await Promise.all([
        fetchOwnedShop(auth.currentUser.uid),
        fetchMyPrivateContact(auth.currentUser.uid),
      ]);
      setOwnedShop(shop);
      setMyPrivateContact(contact);
      syncUserProfileInFirestore(auth.currentUser, shop ? shop.id : '').catch(() => {});
    } catch (err) {
      console.error('Failed loading owned shop:', err);
    }
  }, []);

  // Auth listener: triggers one-time demo seed & fetches owner's shop
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          window.sessionStorage.removeItem('dealflow_demo_active');
        } catch {
          // Ignore
        }
        setDemoSession({ active: false, company: null });
        await seedDemoCompaniesIfNeeded(nextUser.uid);
        try {
          const [shop, contact] = await Promise.all([
            fetchOwnedShop(nextUser.uid),
            fetchMyPrivateContact(nextUser.uid),
          ]);
          setOwnedShop(shop);
          setMyPrivateContact(contact);
          await syncUserProfileInFirestore(nextUser, shop ? shop.id : '');
        } catch (err) {
          console.error('Error fetching owner shop:', err);
        }
      } else {
        setOwnedShop(null);
        setMyPrivateContact(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Real-time subscription to active companies (demo + user-registered shops)
  useEffect(() => {
    setCompaniesLoading(true);
    const unsubscribe = subscribeActiveCompanies(
      (list, seeded) => {
        setCompanies(list);
        setIsSeededInFirestore(seeded);
        setCompaniesError(null);
        setCompaniesLoading(false);
      },
      (err) => {
        setCompaniesError(err.message);
        setCompaniesLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time subscription to user's connection requests (gated on authReady + user)
  useEffect(() => {
    if (!authReady || !user?.uid) {
      setFirestoreRequests([]);
      setRequestsLoading(false);
      return undefined;
    }
    setRequestsLoading(true);
    const unsubscribe = subscribeUserConnectionRequests(
      user.uid,
      (list) => {
        setFirestoreRequests(list);
        setRequestsLoading(false);
      },
      (err) => {
        console.error('Connection requests listener error:', err);
        setRequestsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [authReady, user?.uid]);

  const openAuthModal = useCallback((reason = '') => {
    setAuthModalReason(reason);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason('');
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    showToast(`Signed in as ${cred.user.displayName || cred.user.email}`, 'success');
    return cred.user;
  }, [showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      showToast(`Welcome back, ${cred.user.displayName || cred.user.email}`, 'success');
      return cred.user;
    },
    [showToast]
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      showToast('Account created! You can now add your shop.', 'success');
      return cred.user;
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    try {
      window.sessionStorage.removeItem('dealflow_demo_active');
    } catch {
      // Ignore
    }
    setDemoSession({ active: false, company: null });
    setOwnedShop(null);
    setMyPrivateContact(null);
    showToast('Signed out.', 'info');
  }, [showToast]);

  const triggerDemoBriefJump = useCallback((text = ARYAS_DEMO_TEXT) => {
    setDemoBriefText(text);
    setDemoBriefNonce((n) => n + 1);
  }, []);

  const enterDemoSession = useCallback(async () => {
    let arya: CompanyRecord | null = null;
    try {
      arya = await fetchCompanyById('aryas-food-store');
    } catch {
      arya = null;
    }
    if (!arya) {
      arya =
        companies.find((c) => c.id === 'aryas-food-store') ||
        NORMALIZED_DEMO_COMPANIES.find((c) => c.id === 'aryas-food-store')!;
    }
    try {
      window.sessionStorage.setItem('dealflow_demo_active', '1');
    } catch {
      // Ignore
    }
    setDemoSession({ active: true, company: arya });
    triggerDemoBriefJump(ARYAS_DEMO_TEXT);
    showToast("Demo session active as Aarya's Food Store (Bhopal).", 'info');
    return arya;
  }, [companies, showToast, triggerDemoBriefJump]);

  const exitDemoSession = useCallback(() => {
    try {
      window.sessionStorage.removeItem('dealflow_demo_active');
    } catch {
      // Ignore
    }
    setDemoSession({ active: false, company: null });
    showToast('Exited demo session.', 'info');
  }, [showToast]);

  // Unified connection requests: real Firestore requests when signed in with shop, plus demo fallback when exploring demo
  const connectionRequests = useMemo(() => {
    if (user) {
      if (firestoreRequests.length > 0) return firestoreRequests;
      // Show demo sample only if user explicitly entered demo or has no shop yet
      return ownedShop ? [] : demoRequests;
    }
    return demoRequests;
  }, [user, ownedShop, firestoreRequests, demoRequests]);

  const sendConnectionRequest = useCallback(
    async ({
      match,
      direction,
      introduction,
      senderProfile,
    }: {
      match: any;
      direction: 'need' | 'offer';
      introduction: string;
      senderProfile: any;
    }) => {
      const targetCompany: CompanyRecord = match.company;
      const matchReasons = (match.reasons || []).slice(0, 4).map((r: any) => r.detail);

      // Real Firestore path when signed in AND user has registered a shop (required by security rules)
      if (user && ownedShop && targetCompany.id !== ownedShop.id) {
        const created = await createConnectionRequestInFirestore({
          fromCompany: ownedShop,
          toCompany: targetCompany,
          score: match.score || 75,
          direction,
          introduction,
          matchReasons,
        });
        showToast(`Connection request saved and sent to ${targetCompany.name}.`, 'success');
        return created;
      }

      // Demo session / visitor local pipeline path
      const localReq: ConnectionRequestRecord = {
        id: `req-${Date.now()}`,
        fromCompanyId: ownedShop?.id || 'aryas-food-store',
        toCompanyId: targetCompany.id,
        fromOwnerUid: user?.uid || 'demo-seed',
        toOwnerUid: targetCompany.ownerUid || 'demo-seed',
        fromCompanyName: ownedShop?.name || senderProfile?.companyName || "Aarya's Food Store",
        toCompanyName: targetCompany.name,
        fromCity: ownedShop?.city || senderProfile?.city || 'Bhopal',
        toCity: targetCompany.city,
        score: match.score || 75,
        direction,
        introduction,
        matchReasons,
        status: 'requested',
        messages: [],
        createdAt: 'Just now',
      };
      setDemoRequests((prev) => [localReq, ...prev]);
      showToast(
        user && !ownedShop
          ? `Sent in demo preview. Add your shop to send live requests to real owners!`
          : `Demo request sent to ${targetCompany.name}.`,
        'info'
      );
      return localReq;
    },
    [user, ownedShop, showToast]
  );

  const updateRequestStatus = useCallback(
    async (
      requestId: string,
      nextStatus: 'requested' | 'in_discussion' | 'closed' | 'declined'
    ) => {
      const fsTarget = firestoreRequests.find((r) => r.id === requestId);
      if (user && fsTarget) {
        const sharerContact =
          ownedShop && myPrivateContact && (nextStatus === 'in_discussion' || nextStatus === 'closed')
            ? {
                uid: user.uid,
                companyName: ownedShop.name,
                ownerName: myPrivateContact.ownerName || ownedShop.ownerName || ownedShop.name,
                contactPhone: myPrivateContact.contactPhone || '',
                contactEmail: myPrivateContact.contactEmail || '',
              }
            : null;

        await updateConnectionRequestInFirestore({
          requestId,
          status: nextStatus,
          messages: fsTarget.messages || [],
          sharerContact,
        });
        showToast(`Request marked as ${nextStatus.replace('_', ' ')}.`, 'success');
        return;
      }

      setDemoRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: nextStatus } : r))
      );
      showToast(`Demo request marked as ${nextStatus.replace('_', ' ')}.`, 'info');
    },
    [user, firestoreRequests, ownedShop, myPrivateContact, showToast]
  );

  const addRequestMessage = useCallback(
    async (requestId: string, sender: string, text: string) => {
      const cleanText = text.trim();
      if (!cleanText) return;

      const fsTarget = firestoreRequests.find((r) => r.id === requestId);
      if (user && fsTarget) {
        const nextStatus =
          fsTarget.status === 'requested' && fsTarget.toOwnerUid === user.uid
            ? 'in_discussion'
            : fsTarget.status;
        const nextMessages = [...(fsTarget.messages || []), { sender, text: cleanText }];

        const sharerContact =
          ownedShop && myPrivateContact && nextStatus === 'in_discussion'
            ? {
                uid: user.uid,
                companyName: ownedShop.name,
                ownerName: myPrivateContact.ownerName || ownedShop.ownerName || ownedShop.name,
                contactPhone: myPrivateContact.contactPhone || '',
                contactEmail: myPrivateContact.contactEmail || '',
              }
            : null;

        await updateConnectionRequestInFirestore({
          requestId,
          status: nextStatus,
          messages: nextMessages,
          sharerContact,
        });
        showToast('Message sent.', 'success');
        return;
      }

      setDemoRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: r.status === 'requested' ? 'in_discussion' : r.status,
                messages: [...(r.messages || []), { sender, text: cleanText }],
              }
            : r
        )
      );
    },
    [user, firestoreRequests, ownedShop, myPrivateContact, showToast]
  );

  const openReportModal = useCallback(
    (company: CompanyRecord) => {
      if (!user) {
        openAuthModal('Please sign in to report a shop so we can prevent spam reports.');
        return;
      }
      setReportTargetCompany(company);
    },
    [user, openAuthModal]
  );

  const closeReportModal = useCallback(() => setReportTargetCompany(null), []);

  const submitShopReport = useCallback(
    async (company: CompanyRecord, reason: string) => {
      if (!user) {
        openAuthModal('Please sign in to report a shop.');
        return;
      }
      const res = await reportCompanyInFirestore(company, user.uid, reason);
      if (res.status === 'pending') {
        showToast(
          `${company.name} has been flagged for review and hidden from public matches.`,
          'info'
        );
      } else {
        showToast(`Thank you. Your report on ${company.name} has been recorded.`, 'success');
      }
      setReportTargetCompany(null);
    },
    [user, openAuthModal, showToast]
  );

  const value: AppContextValue = {
    language,
    setLanguage,
    authReady,
    user,
    ownedShop,
    myPrivateContact,
    refreshOwnedShop,
    demoSession,
    enterDemoSession,
    exitDemoSession,
    companies,
    companiesLoading,
    companiesError,
    isSeededInFirestore,
    isOffline,
    connectionRequests,
    requestsLoading,
    authModalOpen,
    authModalReason,
    openAuthModal,
    closeAuthModal,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    logout,
    sendConnectionRequest,
    updateRequestStatus,
    addRequestMessage,
    reportTargetCompany,
    openReportModal,
    closeReportModal,
    submitShopReport,
    toast,
    showToast,
    dismissToast,
    demoBriefNonce,
    demoBriefText,
    triggerDemoBriefJump,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>');
  }
  return ctx;
}
