import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { pushState, listenState } from '../api/syncApi';
import { exportSave, importSave } from '../../../shared/utils/saveManager';

// Custom debounce implementation to prevent hammering Firestore
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function debounce<T extends (...args: any[]) => void>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

interface GameSaveState {
  state?: {
    level?: number;
    exp?: number;
    gold?: number;
    lastPlayedAt?: number;
  };
}

const parseSaveString = (base64String: string): GameSaveState | null => {
  try {
    const binary = atob(base64String);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const jsonString = new TextDecoder().decode(bytes);
    return JSON.parse(jsonString) as GameSaveState;
  } catch (err) {
    console.error('[CloudSync] Error parsing save string:', err);
    return null;
  }
};

export const useCloudSync = () => {
  const [syncCode, setSyncCodeState] = useState<string | null>(() => {
    return localStorage.getItem('iid_sync_code');
  });

  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Debounced push state function to prevent hitting rate limits
  const debouncedPush = useMemo(() => {
    return debounce(async (code: string) => {
      if (document.hasFocus()) {
        await pushState(code);
      }
    }, 30000); // 30 seconds debounce
  }, []);

  // Strict anti-downgrade handler for cloud snapshots
  const handleCloudUpdate = useCallback((cloudData: string, code: string) => {
    const localData = exportSave();

    // Direct comparison shortcut
    if (cloudData === localData) {
      return;
    }

    const cloudState = parseSaveString(cloudData);
    const localState = parseSaveString(localData);

    if (!cloudState || !cloudState.state) {
      console.warn('[CloudSync] Invalid or unparseable cloud state received.');
      return;
    }

    if (!localState || !localState.state) {
      // Emergency fallback if local state is somehow completely corrupted
      importSave(cloudData);
      return;
    }

    const cloudLevel = cloudState.state.level ?? 1;
    const cloudExp = cloudState.state.exp ?? 0;
    const cloudGold = cloudState.state.gold ?? 0;
    const cloudPlayedAt = cloudState.state.lastPlayedAt ?? 0;

    const localLevel = localState.state.level ?? 1;
    const localExp = localState.state.exp ?? 0;
    const localGold = localState.state.gold ?? 0;
    const localPlayedAt = localState.state.lastPlayedAt ?? 0;

    // If timestamps differ by more than 60s, the more recent session wins unconditionally
    const timeDiff = Math.abs(cloudPlayedAt - localPlayedAt);
    if (timeDiff > 60_000) {
      if (cloudPlayedAt > localPlayedAt) {
        console.log(`[CloudSync] Cloud session is more recent (${new Date(cloudPlayedAt).toISOString()}). Importing.`);
        importSave(cloudData);
      } else {
        console.log(`[CloudSync] Local session is more recent (${new Date(localPlayedAt).toISOString()}). Pushing.`);
        if (document.hasFocus()) pushState(code);
      }
      return;
    }

    // Timestamps are close — fall back to level/exp/gold comparison
    const isCloudAhead =
      cloudLevel > localLevel ||
      (cloudLevel === localLevel && cloudExp > localExp) ||
      (cloudLevel === localLevel && cloudExp === localExp && cloudGold > localGold);

    const isLocalAhead =
      localLevel > cloudLevel ||
      (localLevel === cloudLevel && localExp > cloudExp) ||
      (localLevel === cloudLevel && localExp === cloudExp && localGold > cloudGold);

    if (isCloudAhead) {
      console.log(`[CloudSync] Cloud state is ahead (Lvl ${cloudLevel}/${cloudExp}exp) vs local (Lvl ${localLevel}/${localExp}exp). Importing cloud progress.`);
      importSave(cloudData);
    } else if (isLocalAhead) {
      console.log(`[CloudSync] Local progress is ahead (Lvl ${localLevel}/${localExp}exp) vs cloud (Lvl ${cloudLevel}/${cloudExp}exp). Pushing local state to overwrite cloud.`);
      if (document.hasFocus()) {
        pushState(code);
      }
    } else {
      console.log('[CloudSync] Local and cloud state are logically identical. Skipping update.');
    }
  }, []);

  // Initialize/start synchronization
  const startSync = useCallback((code: string) => {
    // Unsubscribe from previous listener if any
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    localStorage.setItem('iid_sync_code', code);
    setSyncCodeState(code);

    // Initial push to cloud when code is first generated/established
    if (document.hasFocus()) {
      pushState(code);
    }

    // Listen for cloud changes
    unsubscribeRef.current = listenState(code, (cloudData) => {
      handleCloudUpdate(cloudData, code);
    });
  }, [handleCloudUpdate]);

  // Connect to an existing sync code (starts subscription)
  const connectSync = useCallback(async (code: string): Promise<boolean> => {
    if (!code || code.trim().length < 4) return false;
    
    const formattedCode = code.trim().toUpperCase();
    localStorage.setItem('iid_sync_code', formattedCode);
    setSyncCodeState(formattedCode);

    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    unsubscribeRef.current = listenState(formattedCode, (cloudData) => {
      handleCloudUpdate(cloudData, formattedCode);
    });

    return true;
  }, [handleCloudUpdate]);

  // Disconnect from synchronization
  const disconnectSync = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
    localStorage.removeItem('iid_sync_code');
    setSyncCodeState(null);
    console.log('[CloudSync] Disconnected.');
  }, []);

  // Generate a random alphanumeric code of a given length
  const generateCode = useCallback(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const randomBytes = new Uint8Array(10);
    crypto.getRandomValues(randomBytes);
    const code = Array.from(randomBytes).map(b => chars[b % chars.length]).join('');
    startSync(code);
    return code;
  }, [startSync]);

  // Subscribe to Zustand store changes when sync is active
  useEffect(() => {
    if (!syncCode) return;

    // Start listening on mount/syncCode active if not already listening
    if (!unsubscribeRef.current) {
      unsubscribeRef.current = listenState(syncCode, (cloudData) => {
        handleCloudUpdate(cloudData, syncCode);
      });
    }

    // Subscribe to all state changes in Zustand
    const unsubscribeZustand = useGameStore.subscribe(() => {
      if (document.hasFocus()) {
        debouncedPush(syncCode);
      }
    });

    return () => {
      unsubscribeZustand();
    };
  }, [syncCode, debouncedPush, handleCloudUpdate]);

  // Cleanup Firestore listener on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, []);

  return {
    syncCode,
    isConnected: !!syncCode,
    generateCode,
    connectSync,
    disconnectSync,
    pushImmediately: async () => {
      if (syncCode && document.hasFocus()) {
        await pushState(syncCode);
      }
    }
  };
};
