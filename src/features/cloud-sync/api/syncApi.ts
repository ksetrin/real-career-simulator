import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, onSnapshot, serverTimestamp, Firestore } from 'firebase/firestore';
import { exportSave } from '../../../shared/utils/saveManager';

const isLocalhost = typeof window !== 'undefined' && (
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1'
);

const firebaseConfig = {
  apiKey: "AIzaSyC7UPeJ2rt6BkXuCN34dx2CoEN5KS7lJMQ",
  authDomain: "idle-interview-defense.firebaseapp.com",
  projectId: "idle-interview-defense",
  storageBucket: "idle-interview-defense.firebasestorage.app",
  messagingSenderId: "563765078437",
  appId: "1:563765078437:web:88bf7d5eb12dd83751204c"
};

let db: Firestore | null = null;

export const initializeFirebase = (): Firestore => {
  if (db) return db;

  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  db = getFirestore(app);
  return db;
};

/**
 * Pushes the current local Base64 state to saves/BACKUP_{deviceId} for auto-backup recovery.
 */
export const pushAutoBackup = async (deviceId: string): Promise<void> => {
  if (isLocalhost) return;
  try {
    const firestoreDb = initializeFirebase();
    const data = exportSave();
    await setDoc(doc(firestoreDb, 'saves', `BACKUP_${deviceId}`), {
      data,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    console.error('[AutoBackup] Failed to push backup:', error);
  }
};

/**
 * Fetches a backup from saves/BACKUP_{deviceId}. Returns the Base64 save string or null.
 */
export const fetchAutoBackup = async (deviceId: string): Promise<string | null> => {
  if (isLocalhost) return null;
  try {
    const firestoreDb = initializeFirebase();
    const snapshot = await getDoc(doc(firestoreDb, 'saves', `BACKUP_${deviceId}`));
    if (!snapshot.exists()) return null;
    const data = (snapshot.data() as Record<string, unknown>).data;
    return typeof data === 'string' ? data : null;
  } catch (error) {
    console.error('[AutoBackup] Failed to fetch backup:', error);
    return null;
  }
};

/**
 * Pushes the current state to saves/SNAPSHOT_{deviceId}. Only called when the existing
 * snapshot is older than 48h — so this collection holds a stable "two-day-old" save.
 */
export const pushDailySnapshot = async (deviceId: string): Promise<void> => {
  if (isLocalhost) return;
  try {
    const firestoreDb = initializeFirebase();
    const data = exportSave();
    await setDoc(doc(firestoreDb, 'saves', `SNAPSHOT_${deviceId}`), {
      data,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    console.error('[Snapshot] Failed to push snapshot:', error);
  }
};

/**
 * Fetches a rolling snapshot from saves/SNAPSHOT_{deviceId}. Returns the Base64 save string or null.
 */
export const fetchDailySnapshot = async (deviceId: string): Promise<string | null> => {
  if (isLocalhost) return null;
  try {
    const firestoreDb = initializeFirebase();
    const snapshot = await getDoc(doc(firestoreDb, 'saves', `SNAPSHOT_${deviceId}`));
    if (!snapshot.exists()) return null;
    const data = (snapshot.data() as Record<string, unknown>).data;
    return typeof data === 'string' ? data : null;
  } catch (error) {
    console.error('[Snapshot] Failed to fetch snapshot:', error);
    return null;
  }
};

/**
 * Pushes the current local Base64 state to the Firestore document saves/{syncCode}.
 */
export const pushState = async (syncCode: string): Promise<void> => {
  if (isLocalhost) return;
  try {
    const firestoreDb = initializeFirebase();
    const data = exportSave();
    const saveDocRef = doc(firestoreDb, 'saves', syncCode);
    
    await setDoc(saveDocRef, {
      data,
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    console.log(`[CloudSync] Pushed state to Firestore saves/${syncCode}`);
  } catch (error) {
    console.error('[CloudSync] Failed to push state to Firestore:', error);
  }
};

/**
 * Subscribes to the saves/{syncCode} Firestore document.
 * Calls onUpdate with the retrieved cloud Base64 string if it differs from the current local state.
 */
export const listenState = (
  syncCode: string,
  onUpdate: (cloudData: string) => void
): (() => void) => {
  if (isLocalhost) return () => {};
  try {
    const firestoreDb = initializeFirebase();
    const saveDocRef = doc(firestoreDb, 'saves', syncCode);

    const unsubscribe = onSnapshot(saveDocRef, (snapshot) => {
      if (!snapshot.exists()) {
        console.warn(`[CloudSync] Document saves/${syncCode} does not exist yet.`);
        return;
      }
      
      const docData = snapshot.data() as Record<string, unknown> | undefined;
      const cloudData = docData?.data;
      
      if (typeof cloudData !== 'string') {
        console.warn('[CloudSync] Received non-string data from cloud:', docData);
        return;
      }

      // Check if remote state differs from local state
      const localData = exportSave();
      if (cloudData !== localData) {
        console.log('[CloudSync] Remote save differs from local. Triggering update.');
        onUpdate(cloudData);
      } else {
        console.log('[CloudSync] Remote and local save are identical. Skipping update.');
      }
    }, (error) => {
      console.error(`[CloudSync] Error listening to state saves/${syncCode}:`, error);
    });

    return unsubscribe;
  } catch (error) {
    console.error('[CloudSync] Failed to initialize state listener:', error);
    return () => {};
  }
};
