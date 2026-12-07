import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { PelajarProfileState } from '../types/pelajar';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const SAVE_DOC_ID = 'pelajar_profile';

export enum OperationType {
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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection on boot per Firebase integration guidelines
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function registerWithEmail(email: string, password: string): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function signOutPelajar(): Promise<void> {
  await signOut(auth);
}

function stripUndefinedDeep<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function sanitizeMutableFields(state: PelajarProfileState) {
  const safeEmail = (state.email || '').trim();
  const normalizedEmail = safeEmail.length >= 3 ? safeEmail.slice(0, 100) : 'pelajar@pelajar.sch.id';
  return {
    fullName: (state.fullName || '').trim().slice(0, 60) || 'Pelajar Nusantara',
    email: normalizedEmail,
    role: state.role === 'teacher' ? 'teacher' : 'student',
    educationTrack: state.educationTrack === 'SMA' ? 'SMA' : 'SMK',
    province: (state.province || '').trim().slice(0, 80),
    regency: (state.regency || '').trim().slice(0, 80),
    smkMajorId: (state.smkMajorId || '').trim().slice(0, 40),
    smkMajorName: (state.smkMajorName || '').trim().slice(0, 120),
    smkBidang: (state.smkBidang || '').trim().slice(0, 80),
    schoolName: (state.schoolName || '').trim().slice(0, 80) || 'SMK Negeri Nusantara Pintar',
    className: (state.className || '').trim().slice(0, 40) || 'Kelas XI Kejuruan',
    dreamGoal: (state.dreamGoal || '').trim().slice(0, 80) || 'Insinyur Kecerdasan Buatan (AI)',
    xp: Math.max(0, Math.min(10000000, Math.round(Number(state.xp) || 0))),
    level: Math.max(0, Math.min(100, Math.round(Number(state.level) || 0))),
    streak: Math.max(0, Math.min(3650, Math.round(Number(state.streak) || 0))),
    weeklyTargetMinutes: Math.max(
      30,
      Math.min(3000, Math.round(Number(state.weeklyTargetMinutes) || 300))
    ),
    completedMinutesThisWeek: Math.max(
      0,
      Math.min(5000, Math.round(Number(state.completedMinutesThisWeek) || 0))
    ),
    tutorialCompleted: Boolean(state.tutorialCompleted),
    voiceEnabled: Boolean(state.voiceEnabled),
    programs: stripUndefinedDeep((state.programs || []).slice(0, 20)),
    completedMaterialIds: (state.completedMaterialIds || [])
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
      .slice(0, 100),
    examResults: stripUndefinedDeep((state.examResults || []).slice(0, 50)),
    unlockedBadgeIds: (state.unlockedBadgeIds || [])
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
      .slice(0, 40),
    virtualRewards: (state.virtualRewards || [])
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
      .slice(0, 40),
    weeklyXpSeries: stripUndefinedDeep((state.weeklyXpSeries || []).slice(0, 14)),
    monthlyXpSeries: stripUndefinedDeep((state.monthlyXpSeries || []).slice(0, 12)),
  };
}

export async function loadPelajarCloudSave(uid: string): Promise<PelajarProfileState | null> {
  const path = `users/${uid}/save/${SAVE_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'save', SAVE_DOC_ID));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<PelajarProfileState>;
    if (!data || !Array.isArray(data.programs) || !data.role) {
      return null;
    }
    return {
      educationTrack: 'SMK',
      province: '',
      regency: '',
      smkMajorId: '',
      smkMajorName: '',
      smkBidang: '',
      ...data,
    } as PelajarProfileState;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePelajarToCloud(
  uid: string,
  state: PelajarProfileState
): Promise<void> {
  const path = `users/${uid}/save/${SAVE_DOC_ID}`;
  const mutable = sanitizeMutableFields(state);
  const docRef = doc(db, 'users', uid, 'save', SAVE_DOC_ID);
  let exists = false;
  try {
    const existing = await getDoc(docRef);
    exists = existing.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!exists) {
    try {
      await setDoc(docRef, {
        uid,
        ...mutable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(docRef, {
        ...mutable,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}
