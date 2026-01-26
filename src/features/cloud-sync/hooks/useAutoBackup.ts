import { useEffect, useCallback, useRef } from 'react';
import { pushAutoBackup, fetchAutoBackup } from '../api/syncApi';
import { importSave } from '../../../shared/utils/saveManager';

const DEVICE_ID_KEY = 'iid_device_id';
const BACKUP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

export const getOrCreateDeviceId = (): string => {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    id = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
};

export const useAutoBackup = () => {
  const deviceIdRef = useRef<string>(getOrCreateDeviceId());

  const doBackup = useCallback(() => {
    pushAutoBackup(deviceIdRef.current);
  }, []);

  // Periodic backup
  useEffect(() => {
    const interval = setInterval(doBackup, BACKUP_INTERVAL_MS);
    doBackup();
    return () => clearInterval(interval);
  }, [doBackup]);

  // Backup when tab goes to background (user might close browser)
  useEffect(() => {
    const handleVisibility = () => { if (document.hidden) doBackup(); };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [doBackup]);

  const restoreFromCode = useCallback(async (code: string): Promise<boolean> => {
    const data = await fetchAutoBackup(code.trim().toUpperCase());
    if (!data) return false;
    importSave(data);
    return true;
  }, []);

  return { restoreFromCode };
};
