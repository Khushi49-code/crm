import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// Next.js re-renders modules in dev (Fast Refresh), so guard against
// re-initializing the app more than once.
export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true });

/**
 * Second Firebase app instance used ONLY to create new employee logins.
 * createUserWithEmailAndPassword signs in the new user, so doing it on the
 * main auth instance would log the admin out.
 */
export const getSecondaryAuth = () => {
  const existing = getApps().find((a) => a.name === 'secondary');
  return getAuth(existing ?? initializeApp(firebaseConfig, 'secondary'));
};
