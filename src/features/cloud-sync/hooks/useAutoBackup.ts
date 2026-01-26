import { useEffect, useCallback, useRef } from 'react';
import { pushAutoBackup, fetchAutoBackup, pushDailySnapshot, fetchDailySnapshot } from '../api/syncApi';
import { importSave } from '../../../shared/utils/saveManager';

const DEVICE_ID_KEY = 'iid_device_id';
const SNAPSHOT_TS_KEY = 'iid_snapshot_at';
const BACKUP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const SNAPSHOT_AGE_MS = 48 * 60 * 60 * 1000; // 48 hours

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

const maybeRefreshSnapshot = async (deviceId: string) => {
  const last = parseInt(localStorage.getItem(SNAPSHOT_TS_KEY) ?? '0', 10);
  if (Date.now() - last > SNAPSHOT_AGE_MS) {
    await pushDailySnapshot(deviceId);
    localStorage.setItem(SNAPSHOT_TS_KEY, String(Date.now()));
  }
};

export const useAutoBackup = () => {
  const deviceIdRef = useRef<string>(getOrCreateDeviceId());

  const doBackup = useCallback(() => {
    pushAutoBackup(deviceIdRef.current);
    maybeRefreshSnapshot(deviceIdRef.current);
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

  const restoreSnapshot = useCallback(async (): Promise<boolean> => {
    const data = await fetchDailySnapshot(deviceIdRef.current);
    if (!data) return false;
    importSave(data);
    return true;
  }, []);

  return { restoreFromCode, restoreSnapshot };
};
