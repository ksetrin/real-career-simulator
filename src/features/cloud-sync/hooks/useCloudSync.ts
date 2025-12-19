import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { pushState, listenState } from '../api/syncApi';
import { importSave } from '../../../shared/utils/saveManager';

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

export const useCloudSync = () => {
  const [syncCode, setSyncCodeState] = useState<string | null>(() => {
    return localStorage.getItem('iid_sync_code');
  });

  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Debounced push state function to prevent hitting rate limits
  const debouncedPush = useMemo(() => {
    return debounce(async (code: string) => {
      await pushState(code);
    }, 30000); // 30 seconds debounce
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
    pushState(code);

    // Listen for cloud changes
    unsubscribeRef.current = listenState(code, (cloudData) => {
      importSave(cloudData);
    });
  }, []);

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
      importSave(cloudData);
    });

    return true;
  }, []);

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
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    startSync(code);
    return code;
  }, [startSync]);

  // Subscribe to Zustand store changes when sync is active
  useEffect(() => {
    if (!syncCode) return;

    // Start listening on mount/syncCode active if not already listening
    if (!unsubscribeRef.current) {
      unsubscribeRef.current = listenState(syncCode, (cloudData) => {
        importSave(cloudData);
      });
    }

    // Subscribe to all state changes in Zustand
    const unsubscribeZustand = useGameStore.subscribe(() => {
      debouncedPush(syncCode);
    });

    return () => {
      unsubscribeZustand();
    };
  }, [syncCode, debouncedPush]);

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
      if (syncCode) {
        await pushState(syncCode);
      }
    }
  };
};
