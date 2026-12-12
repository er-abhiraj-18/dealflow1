import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
  setDoc,
  updateDoc,
  or,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from './firebase';
import { COMPANIES } from '../data/companies.js';

export interface CompanyCapability {
  item: string;
  minOrderQty: number;
  maxMonthlyCapacity: number;
  certifications: string[];
  regionsServed: string[];
  unitBudgetBand?: string;
  leadTimeWeeks?: number;
}

export interface CompanyNeed {
  item: string;
  qtyPerMonth: number;
  regionRequired: string;
  certificationsRequired: string[];
  budgetRange: string;
}

export interface CompanyRecord {
  id: string;
  ownerUid: string;
  name: string;
  ownerName?: string;
  city: string;
  state: string;
  industry: string;
  size: 'micro' | 'small' | 'medium';
  description: string;
  capabilities: CompanyCapability[];
  needs: CompanyNeed[];
  roles: string[];
  minOrderQty: number;
  regionsServed: string[];
  certifications: string[];
  yearsActive: number;
  registrationNumber: string;
  verified: boolean;
  registrationVerified: boolean;
  demo: boolean;
  profileCompleteness: number;
  responseRate: number;
  reportCount: number;
  status: 'active' | 'pending' | 'hidden';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateContactRecord {
  ownerUid: string;
  ownerName: string;
  contactPhone: string;
  contactEmail: string;
  updatedAt?: unknown;
}

export interface SharedContactRecord {
  uid: string;
  companyName: string;
  ownerName: string;
  contactPhone: string;
  contactEmail: string;
}

export interface ConnectionRequestRecord {
  id: string;
  fromCompanyId: string;
  toCompanyId: string;
  fromOwnerUid: string;
  toOwnerUid: string;
  fromCompanyName: string;
  toCompanyName: string;
  fromCity: string;
  toCity: string;
  score: number;
  direction: 'need' | 'offer';
  introduction: string;
  matchReasons: string[];
  status: 'requested' | 'in_discussion' | 'closed' | 'declined';
  messages: { sender: string; text: string }[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmailAddress(email: string): boolean {
  const clean = email.trim();
  return clean.length >= 5 && clean.length <= 120 && EMAIL_REGEX.test(clean);
}

export function normalizeCompany(raw: any): CompanyRecord {
  const verified = Boolean(raw.verified ?? raw.registrationVerified ?? false);
  const capabilities: CompanyCapability[] = Array.isArray(raw.capabilities)
    ? raw.capabilities.slice(0, 10)
    : [];
  const needs: CompanyNeed[] = Array.isArray(raw.needs) ? raw.needs.slice(0, 10) : [];
  const firstCap = capabilities[0];

  return {
    id: String(raw.id || ''),
    ownerUid: String(raw.ownerUid || 'demo-seed'),
    name: String(raw.name || ''),
    ownerName: raw.ownerName ? String(raw.ownerName) : '',
    city: String(raw.city || ''),
    state: String(raw.state || ''),
    industry: String(raw.industry || 'Packaging & Printing'),
    size: (['micro', 'small', 'medium'].includes(raw.size) ? raw.size : 'small') as
      | 'micro'
      | 'small'
      | 'medium',
    description: String(raw.description || ''),
    capabilities,
    needs,
    roles: Array.isArray(raw.roles) && raw.roles.length > 0 ? raw.roles : ['seller'],
    minOrderQty: Number(raw.minOrderQty ?? firstCap?.minOrderQty ?? 0),
    regionsServed: Array.isArray(raw.regionsServed)
      ? raw.regionsServed
      : firstCap?.regionsServed || [String(raw.state || 'Madhya Pradesh')],
    certifications: Array.isArray(raw.certifications)
      ? raw.certifications
      : firstCap?.certifications || [],
    yearsActive: Number(raw.yearsActive ?? 1),
    registrationNumber: String(raw.registrationNumber || ''),
    verified,
    registrationVerified: verified,
    demo: Boolean(raw.demo ?? false),
    profileCompleteness: Number(raw.profileCompleteness ?? 70),
    responseRate: Number(raw.responseRate ?? 0),
    reportCount: Number(raw.reportCount ?? 0),
    status: (['active', 'pending', 'hidden'].includes(raw.status)
      ? raw.status
      : 'active') as 'active' | 'pending' | 'hidden',
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export const NORMALIZED_DEMO_COMPANIES: CompanyRecord[] = COMPANIES.map((c) =>
  normalizeCompany({
    ...c,
    demo: true,
    verified: Boolean(c.registrationVerified),
    ownerUid: 'demo-seed',
    status: 'active',
    reportCount: 0,
    description: `${c.industry} business based in ${c.city}, ${c.state}.`,
  })
);

/**
 * Computes profile completeness (0-100) and plain-language improvement tips.
 */
export function computeProfileCompleteness(input: {
  name?: string;
  ownerName?: string;
  city?: string;
  state?: string;
  industry?: string;
  size?: string;
  description?: string;
  offerItem?: string;
  minOrderQty?: number;
  maxMonthlyCapacity?: number;
  regionsServed?: string[];
  certifications?: string[];
  needItem?: string;
  needQty?: number;
  needRegion?: string;
  contactPhone?: string;
  contactEmail?: string;
  registrationNumber?: string;
}): { score: number; tips: string[] } {
  let score = 0;
  const tips: string[] = [];

  if (input.name && input.city && input.state && input.industry && input.size) {
    score += 18;
  } else {
    tips.push('Complete all shop basic fields (name, city, state, industry, size).');
  }

  if (input.description && input.description.trim().length >= 20) {
    score += 7;
  } else {
    tips.push('Add a short description (20+ characters) so buyers understand your shop quickly.');
  }

  if (input.offerItem && input.offerItem.trim().length >= 3) {
    score += 15;
    if ((input.minOrderQty || 0) > 0 && (input.maxMonthlyCapacity || 0) > 0) {
      score += 8;
    } else {
      tips.push('Add minimum order quantity and monthly capacity to qualify for strict buyer filters.');
    }
    if ((input.regionsServed || []).length > 0) {
      score += 7;
    } else {
      tips.push('Select the delivery regions you serve.');
    }
  } else {
    tips.push('Add what your shop offers or manufactures to appear in buyer matches.');
  }

  if ((input.certifications || []).length > 0) {
    score += 8;
  } else {
    tips.push('Add certifications like GST, FSSAI, or ISO 9001 to pass mandatory rules.');
  }

  if (input.needItem && input.needItem.trim().length >= 3) {
    score += 12;
  } else {
    tips.push('Add what raw materials or packaging your shop buys to unlock two-sided matches.');
  }

  if ((input.contactPhone && input.contactPhone.trim()) || (input.contactEmail && input.contactEmail.trim())) {
    score += 15;
  } else {
    tips.push('Add a private phone number or email so accepted partners can reach you.');
  }

  if (input.registrationNumber && input.registrationNumber.trim().length >= 6) {
    score += 10;
  } else {
    tips.push('Add your GST or Udyam registration number (+10% completeness).');
  }

  return { score: Math.min(100, score), tips };
}

/**
 * Seeds the 120 fictional demo companies into Firestore once when meta/demoSeed does not exist.
 */
export async function seedDemoCompaniesIfNeeded(userUid: string): Promise<boolean> {
  if (!userUid) return false;
  const sentinelRef = doc(db, 'meta', 'demoSeed');
  try {
    const sentinelSnap = await getDoc(sentinelRef);
    if (sentinelSnap.exists()) return false;

    const batch = writeBatch(db);
    for (const demo of NORMALIZED_DEMO_COMPANIES) {
      const ref = doc(db, 'companies', demo.id);
      batch.set(ref, {
        id: demo.id,
        ownerUid: userUid,
        name: demo.name.slice(0, 120),
        city: demo.city.slice(0, 80),
        state: demo.state.slice(0, 80),
        industry: demo.industry.slice(0, 80),
        size: demo.size,
        description: demo.description.slice(0, 1000),
        capabilities: demo.capabilities.slice(0, 10),
        needs: demo.needs.slice(0, 10),
        roles: demo.roles.slice(0, 3),
        minOrderQty: demo.minOrderQty,
        regionsServed: demo.regionsServed.slice(0, 20),
        certifications: demo.certifications.slice(0, 15),
        yearsActive: demo.yearsActive,
        registrationNumber: demo.registrationNumber.slice(0, 40),
        verified: demo.verified,
        demo: true,
        profileCompleteness: demo.profileCompleteness,
        responseRate: demo.responseRate,
        reportCount: 0,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(sentinelRef, {
      seededBy: userUid,
      count: NORMALIZED_DEMO_COMPANIES.length,
      seededAt: serverTimestamp(),
    });

    await batch.commit();
    return true;
  } catch (error) {
    // Non-fatal if another client raced to seed at the exact same moment
    console.warn('Demo seed skipped or already completed:', error);
    return false;
  }
}

/**
 * Subscribes to active companies in Firestore. Merges local demo catalog until demoSeed exists
 * so unauthenticated first-time visitors immediately see all 120 demo companies + any real shops.
 */
export function subscribeActiveCompanies(
  onData: (companies: CompanyRecord[], isSeededInFirestore: boolean) => void,
  onError: (err: Error) => void
) {
  const path = 'companies';
  const q = query(
    collection(db, path),
    where('status', '==', 'active'),
    limit(200)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const firestoreDocs = snapshot.docs.map((d) =>
        normalizeCompany({ id: d.id, ...d.data() })
      );
      const hasDemoDocs = firestoreDocs.some((c) => c.demo);

      if (hasDemoDocs) {
        onData(firestoreDocs, true);
      } else {
        const existingIds = new Set(firestoreDocs.map((c) => c.id));
        const merged = [
          ...firestoreDocs,
          ...NORMALIZED_DEMO_COMPANIES.filter((c) => !existingIds.has(c.id)),
        ];
        onData(merged, false);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function fetchCompanyById(companyId: string): Promise<CompanyRecord | null> {
  const path = `companies/${companyId}`;
  try {
    const snap = await getDoc(doc(db, 'companies', companyId));
    if (snap.exists()) {
      return normalizeCompany({ id: snap.id, ...snap.data() });
    }
    const demoFallback = NORMALIZED_DEMO_COMPANIES.find((c) => c.id === companyId);
    return demoFallback || null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchOwnedShop(uid: string): Promise<CompanyRecord | null> {
  if (!uid) return null;
  const path = `companies/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'companies', uid));
    if (!snap.exists()) return null;
    const comp = normalizeCompany({ id: snap.id, ...snap.data() });
    return comp.demo ? null : comp;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchMyPrivateContact(uid: string): Promise<PrivateContactRecord | null> {
  if (!uid) return null;
  const path = `companies/${uid}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'companies', uid, 'private', 'contact'));
    if (!snap.exists()) return null;
    return snap.data() as PrivateContactRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface SaveShopPayload {
  name: string;
  ownerName: string;
  city: string;
  state: string;
  industry: string;
  size: 'micro' | 'small' | 'medium';
  yearsActive: number;
  description: string;
  roles: string[];
  capabilities: CompanyCapability[];
  needs: CompanyNeed[];
  minOrderQty: number;
  regionsServed: string[];
  certifications: string[];
  registrationNumber: string;
  contactPhone: string;
  contactEmail: string;
  profileCompleteness: number;
}

export async function saveUserShop(
  uid: string,
  payload: SaveShopPayload,
  isUpdate: boolean,
  existingCompany?: CompanyRecord | null
): Promise<CompanyRecord> {
  const path = `companies/${uid}`;
  try {
    const batch = writeBatch(db);
    const companyRef = doc(db, 'companies', uid);
    const privateRef = doc(db, 'companies', uid, 'private', 'contact');

    const safeRoles = payload.roles.filter((r) =>
      ['buyer', 'seller', 'collaborator'].includes(r)
    );
    const finalRoles = safeRoles.length > 0 ? safeRoles.slice(0, 3) : ['seller'];

    const publicDoc = {
      id: uid,
      ownerUid: uid,
      name: payload.name.trim().slice(0, 120),
      ownerName: payload.ownerName.trim().slice(0, 80),
      city: payload.city.trim().slice(0, 80),
      state: payload.state.trim().slice(0, 80),
      industry: payload.industry.trim().slice(0, 80),
      size: payload.size,
      description: payload.description.trim().slice(0, 1000),
      capabilities: payload.capabilities.slice(0, 10),
      needs: payload.needs.slice(0, 10),
      roles: finalRoles,
      minOrderQty: Math.max(0, Number(payload.minOrderQty) || 0),
      regionsServed: payload.regionsServed.slice(0, 20),
      certifications: payload.certifications.slice(0, 15),
      yearsActive: Math.max(0, Math.min(200, Number(payload.yearsActive) || 1)),
      registrationNumber: payload.registrationNumber.trim().slice(0, 40),
      verified: isUpdate && existingCompany ? existingCompany.verified : false,
      demo: false,
      profileCompleteness: Math.max(0, Math.min(100, Math.round(payload.profileCompleteness))),
      responseRate: isUpdate && existingCompany ? existingCompany.responseRate : 0,
      reportCount: isUpdate && existingCompany ? existingCompany.reportCount : 0,
      status:
        isUpdate && existingCompany && existingCompany.status !== 'hidden'
          ? existingCompany.status
          : 'active',
      createdAt:
        isUpdate && existingCompany?.createdAt ? existingCompany.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (isUpdate && existingCompany) {
      batch.update(companyRef, {
        name: publicDoc.name,
        ownerName: publicDoc.ownerName,
        city: publicDoc.city,
        state: publicDoc.state,
        industry: publicDoc.industry,
        size: publicDoc.size,
        description: publicDoc.description,
        capabilities: publicDoc.capabilities,
        needs: publicDoc.needs,
        roles: publicDoc.roles,
        minOrderQty: publicDoc.minOrderQty,
        regionsServed: publicDoc.regionsServed,
        certifications: publicDoc.certifications,
        yearsActive: publicDoc.yearsActive,
        registrationNumber: publicDoc.registrationNumber,
        profileCompleteness: publicDoc.profileCompleteness,
        status: publicDoc.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(companyRef, publicDoc);
    }

    batch.set(privateRef, {
      ownerUid: uid,
      ownerName: payload.ownerName.trim().slice(0, 80),
      contactPhone: payload.contactPhone.trim().slice(0, 25),
      contactEmail: payload.contactEmail.trim().slice(0, 120),
      updatedAt: serverTimestamp(),
    });

    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      batch.update(userRef, { companyId: uid });
    }

    await batch.commit();
    return normalizeCompany(publicDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserShop(uid: string): Promise<void> {
  const path = `companies/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    const batch = writeBatch(db);
    batch.delete(doc(db, 'companies', uid, 'private', 'contact'));
    batch.delete(doc(db, 'companies', uid));
    if (userSnap.exists()) {
      batch.update(userRef, { companyId: '' });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncUserProfileInFirestore(
  user: { uid: string; displayName?: string | null; email?: string | null },
  companyId: string
): Promise<void> {
  if (!user?.uid) return;
  const path = `users/${user.uid}`;
  const displayName = (user.displayName || '').trim().slice(0, 100);
  const email = (user.email || '').trim().slice(0, 120);
  const cleanCompanyId = (companyId || '').trim().slice(0, 128);

  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        companyId: cleanCompanyId,
        createdAt: serverTimestamp(),
      });
      return;
    }

    const existing = snap.data();
    if (
      existing.displayName !== displayName ||
      existing.email !== email ||
      existing.companyId !== cleanCompanyId
    ) {
      await updateDoc(userRef, {
        displayName,
        email,
        companyId: cleanCompanyId,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function reportCompanyInFirestore(
  company: CompanyRecord,
  reporterUid: string,
  reason: string
): Promise<{ reportCount: number; status: string }> {
  const reportId = `${company.id}__${reporterUid}`;
  const path = `reports/${reportId}`;
  try {
    const reportRef = doc(db, 'reports', reportId);
    const existingReport = await getDoc(reportRef);
    if (existingReport.exists()) {
      throw new Error('You have already reported this shop.');
    }

    const nextCount = (company.reportCount || 0) + 1;
    const nextStatus = nextCount >= 3 ? 'pending' : company.status;

    const batch = writeBatch(db);
    batch.set(reportRef, {
      companyId: company.id,
      reporterUid,
      reason: reason.trim().slice(0, 300),
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'companies', company.id), {
      reportCount: nextCount,
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return { reportCount: nextCount, status: nextStatus };
  } catch (error) {
    if (error instanceof Error && error.message.includes('already reported')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createConnectionRequestInFirestore(params: {
  fromCompany: CompanyRecord;
  toCompany: CompanyRecord;
  score: number;
  direction: 'need' | 'offer';
  introduction: string;
  matchReasons: string[];
}): Promise<ConnectionRequestRecord> {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `connectionRequests/${requestId}`;
  try {
    const payload = {
      id: requestId,
      fromCompanyId: params.fromCompany.id,
      toCompanyId: params.toCompany.id,
      fromOwnerUid: params.fromCompany.ownerUid,
      toOwnerUid: params.toCompany.ownerUid,
      fromCompanyName: params.fromCompany.name.slice(0, 120),
      toCompanyName: params.toCompany.name.slice(0, 120),
      fromCity: params.fromCompany.city.slice(0, 80),
      toCity: params.toCompany.city.slice(0, 80),
      score: Math.max(0, Math.min(100, Math.round(params.score))),
      direction: params.direction,
      introduction: params.introduction.trim().slice(0, 2000),
      matchReasons: params.matchReasons.slice(0, 8),
      status: 'requested' as const,
      messages: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'connectionRequests', requestId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserConnectionRequests(
  uid: string,
  onData: (requests: ConnectionRequestRecord[]) => void,
  onError: (err: Error) => void
) {
  const path = 'connectionRequests';
  const q = query(
    collection(db, path),
    or(where('fromOwnerUid', '==', uid), where('toOwnerUid', '==', uid)),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as ConnectionRequestRecord),
        id: d.id,
      }));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateConnectionRequestInFirestore(params: {
  requestId: string;
  status: 'requested' | 'in_discussion' | 'closed' | 'declined';
  messages: { sender: string; text: string }[];
  sharerContact?: {
    uid: string;
    companyName: string;
    ownerName: string;
    contactPhone: string;
    contactEmail: string;
  } | null;
}) {
  const path = `connectionRequests/${params.requestId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'connectionRequests', params.requestId), {
      status: params.status,
      messages: params.messages.slice(0, 30),
      updatedAt: serverTimestamp(),
    });

    if (
      params.sharerContact &&
      (params.status === 'in_discussion' || params.status === 'closed')
    ) {
      batch.set(
        doc(db, 'connectionRequests', params.requestId, 'sharedContacts', params.sharerContact.uid),
        {
          uid: params.sharerContact.uid,
          companyName: params.sharerContact.companyName.slice(0, 120),
          ownerName: params.sharerContact.ownerName.slice(0, 80),
          contactPhone: params.sharerContact.contactPhone.slice(0, 25),
          contactEmail: params.sharerContact.contactEmail.slice(0, 120),
          updatedAt: serverTimestamp(),
        }
      );
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function shareMyContactOnAcceptedRequest(
  requestId: string,
  contact: SharedContactRecord
): Promise<void> {
  const path = `connectionRequests/${requestId}/sharedContacts/${contact.uid}`;
  try {
    await setDoc(doc(db, 'connectionRequests', requestId, 'sharedContacts', contact.uid), {
      uid: contact.uid,
      companyName: contact.companyName.slice(0, 120),
      ownerName: contact.ownerName.slice(0, 80),
      contactPhone: contact.contactPhone.slice(0, 25),
      contactEmail: contact.contactEmail.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchSharedContactsForRequest(
  requestId: string
): Promise<SharedContactRecord[]> {
  const path = `connectionRequests/${requestId}/sharedContacts`;
  try {
    const snap = await getDocs(collection(db, 'connectionRequests', requestId, 'sharedContacts'));
    return snap.docs.map((d) => d.data() as SharedContactRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function hashEmailForDocId(normalizedEmail: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const encoded = new TextEncoder().encode(normalizedEmail);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .slice(0, 32);
      return `sub_${hex}`;
    } catch {
      // Fallback below
    }
  }
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < normalizedEmail.length; i += 1) {
    const ch = normalizedEmail.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ ch, 0x85ebca6b) >>> 0;
  }
  return `sub_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

const NEWSLETTER_LIST_KEY = 'dealflow_nl_hashes';
const NEWSLETTER_RATE_KEY = 'dealflow_nl_last_at';
const CONTACT_RATE_KEY = 'dealflow_contact_last_at';

export async function subscribeNewsletterInFirestore(
  rawEmail: string
): Promise<'subscribed' | 'duplicate'> {
  const cleanEmail = rawEmail.trim().toLowerCase();
  if (!isValidEmailAddress(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  try {
    const lastAt = Number(window.localStorage.getItem(NEWSLETTER_RATE_KEY) || 0);
    if (Date.now() - lastAt < 8000) {
      throw new Error('Please wait a few seconds before submitting again.');
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Please wait')) {
      throw err;
    }
  }

  const subscriberId = await hashEmailForDocId(cleanEmail);

  try {
    const savedRaw = window.localStorage.getItem(NEWSLETTER_LIST_KEY);
    const saved: string[] = savedRaw ? JSON.parse(savedRaw) : [];
    if (Array.isArray(saved) && saved.includes(subscriberId)) {
      return 'duplicate';
    }
  } catch {
    // Ignore storage read errors
  }

  const path = `newsletterSubscribers/${subscriberId}`;
  try {
    await setDoc(doc(db, 'newsletterSubscribers', subscriberId), {
      email: cleanEmail.slice(0, 120),
      createdAt: serverTimestamp(),
    });
    try {
      const savedRaw = window.localStorage.getItem(NEWSLETTER_LIST_KEY);
      const saved: string[] = savedRaw ? JSON.parse(savedRaw) : [];
      window.localStorage.setItem(
        NEWSLETTER_LIST_KEY,
        JSON.stringify([...new Set([...saved, subscriberId])].slice(-25))
      );
      window.localStorage.setItem(NEWSLETTER_RATE_KEY, String(Date.now()));
    } catch {
      // Ignore storage write errors
    }
    return 'subscribed';
  } catch (error: any) {
    // Deterministic hash doc already exists -> update denied by rule -> treat as already subscribed
    const code = error?.code || '';
    const msg = error?.message || '';
    if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
      try {
        const savedRaw = window.localStorage.getItem(NEWSLETTER_LIST_KEY);
        const saved: string[] = savedRaw ? JSON.parse(savedRaw) : [];
        window.localStorage.setItem(
          NEWSLETTER_LIST_KEY,
          JSON.stringify([...new Set([...saved, subscriberId])].slice(-25))
        );
      } catch {
        // Ignore
      }
      return 'duplicate';
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessageToFirestore(data: {
  name: string;
  email: string;
  company: string;
  message: string;
}): Promise<void> {
  if (!isValidEmailAddress(data.email)) {
    throw new Error('Please enter a valid email address.');
  }
  try {
    const lastAt = Number(window.localStorage.getItem(CONTACT_RATE_KEY) || 0);
    if (Date.now() - lastAt < 12000) {
      throw new Error('Please wait a moment before sending another message.');
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Please wait')) {
      throw err;
    }
  }

  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `contactMessages/${id}`;
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: data.name.trim().slice(0, 100),
      email: data.email.trim().slice(0, 120),
      company: (data.company || '').trim().slice(0, 120),
      message: data.message.trim().slice(0, 2000),
      createdAt: serverTimestamp(),
    });
    try {
      window.localStorage.setItem(CONTACT_RATE_KEY, String(Date.now()));
    } catch {
      // Ignore
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
