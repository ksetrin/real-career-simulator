/**
 * Base64 Save/Load Utility (Nomad Protocol)
 * Ensures Unicode compatibility for non-Latin text and emojis.
 * Serializes and deserializes the Zustand store state.
 */
import { useGameStore } from '../store/useGameStore';

export const exportSave = (): string => {
  const state = useGameStore.getState();
  const saveData: Record<string, unknown> = {};
  
  // Filter out actions (functions) and nested actions object
  Object.entries(state).forEach(([key, value]) => {
    if (typeof value !== 'function' && key !== 'actions') {
      saveData[key] = value;
    }
  });
  
  const wrappedData = {
    state: saveData,
    version: 1
  };
  
  const jsonString = JSON.stringify(wrappedData);
  const bytes = new TextEncoder().encode(jsonString);
  let binary = '';
  bytes.forEach(b => { binary += String.fromCharCode(b); });
  return btoa(binary);
};

export const importSave = (base64String: string): boolean => {
  try {
    const binary = atob(base64String);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const jsonString = new TextDecoder().decode(bytes);
    const parsedData: unknown = JSON.parse(jsonString);
    
    if (parsedData && typeof parsedData === 'object') {
      const record = parsedData as Record<string, unknown>;
      
      // Check if it is the new Zustand store export or old legacy export
      if (record.state && typeof record.state === 'object' && !('iid_exp' in record)) {
        // New format
        // Overwrite the Zustand store
        useGameStore.setState(record.state as Partial<import('../store/types').GameState>);
        
        // Force reload to apply and persist
        window.location.reload();
        return true;
      } else {
        // Legacy format or discrete keys
        const requiredKeys = ['iid_exp', 'iid_level', 'iid_skills'];
        const hasRequired = requiredKeys.every(key => key in record);
        
        if (!hasRequired) {
          alert('Invalid save file: Missing core game data.');
          return false;
        }
        
        // Clear old Zustand state to force takeover from discrete keys on next load
        localStorage.removeItem('iid_gamestate');
        
        // Apply to localStorage
        Object.entries(record).forEach(([key, value]) => {
          localStorage.setItem(key, String(value));
        });
        
        // Force reload to re-initialize state
        window.location.reload();
        return true;
      }
    }
    return false;
  } catch (err) {
    console.error('Import failed:', err);
    alert('Corrupted save string. Please check the content and try again.');
    return false;
  }
};
