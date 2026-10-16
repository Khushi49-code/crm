import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, doc, type DocumentReference } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';

export type FirebaseWebConfig = {
  apiKey: string;
  authDomain?: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
  measurementId?: string;
};

// All CRM data is stored in ONE Firestore document:
// Collection "dcodesCrm" -> Document "appData"
export const CRM_COLLECTION = 'dcodesCrm';
export const CRM_DOC_ID = 'appData';

const STORAGE_KEY = 'dcodes-crm-firebase-config';

const isValid = (c: any): c is FirebaseWebConfig =>
  Boolean(c && c.apiKey && c.projectId && c.appId);

// Optional: config can come from .env.local (NEXT_PUBLIC_* vars must be
// referenced literally so Next.js can inline them at build time).
const envConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

export const hasEnvConfig = (): boolean => isValid(envConfig);

// Priority: .env.local first, otherwise the config pasted into the in-app setup screen.
export function loadFirebaseConfig(): FirebaseWebConfig | null {
  if (isValid(envConfig)) return envConfig as FirebaseWebConfig;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValid(parsed)) return parsed;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function saveFirebaseConfig(cfg: FirebaseWebConfig) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

export function clearFirebaseConfig() {
  window.localStorage.removeItem(STORAGE_KEY);
}

// Accepts the snippet copied from Firebase Console (JS object) or JSON.
export function parseFirebaseConfig(text: string): FirebaseWebConfig | null {
  const result: any = {};
  const re =
    /["']?(apiKey|authDomain|projectId|storageBucket|messagingSenderId|appId|measurementId)["']?\s*:\s*["']([^"']+)["']/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) result[m[1]] = m[2];
  return isValid(result) ? result : null;
}

// Default app (never touches the "secondary" app used for creating staff logins)
export function getFirebaseApp(cfg: FirebaseWebConfig): FirebaseApp {
  return getApps().some((a) => a.name === '[DEFAULT]') ? getApp() : initializeApp(cfg);
}

export function getCrmDocRef(cfg: FirebaseWebConfig): DocumentReference {
  return doc(getFirestore(getFirebaseApp(cfg)), CRM_COLLECTION, CRM_DOC_ID);
}

export function getAuthInstance(cfg: FirebaseWebConfig): Auth {
  return getAuth(getFirebaseApp(cfg));
}

// A second app instance lets an admin create a login for a new employee
// without being signed out themselves.
export function getSecondaryAuth(cfg: FirebaseWebConfig): Auth {
  const existing = getApps().find((a) => a.name === 'secondary');
  return getAuth(existing || initializeApp(cfg, 'secondary'));
}
