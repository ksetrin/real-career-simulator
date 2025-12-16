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
  // Using encodeURIComponent + unescape to handle Unicode safely with btoa
  const utf8String = unescape(encodeURIComponent(jsonString));
  return btoa(utf8String);
};

export const importSave = (base64String: string): boolean => {
  try {
    const utf8String = atob(base64String);
    const jsonString = decodeURIComponent(escape(utf8String));
    const parsedData = JSON.parse(jsonString);
    
    // Check if it is the new Zustand store export or old legacy export
    if (parsedData && parsedData.state && typeof parsedData.state === 'object' && !('iid_exp' in parsedData)) {
      // New format
      const importedState = parsedData.state;
      // Overwrite the Zustand store
      useGameStore.setState(importedState);
      
      // Force reload to apply and persist
      window.location.reload();
      return true;
    } else {
      // Legacy format or discrete keys
      const requiredKeys = ['iid_exp', 'iid_level', 'iid_skills'];
      const hasRequired = requiredKeys.every(key => key in parsedData);
      
      if (!hasRequired) {
        alert('Invalid save file: Missing core game data.');
        return false;
      }
      
      // Clear old Zustand state to force takeover from discrete keys on next load
      localStorage.removeItem('iid_gamestate');
      
      // Apply to localStorage
      Object.entries(parsedData).forEach(([key, value]) => {
        localStorage.setItem(key, value as string);
      });
      
      // Force reload to re-initialize state
      window.location.reload();
      return true;
    }
  } catch (err) {
    console.error('Import failed:', err);
    alert('Corrupted save string. Please check the content and try again.');
    return false;
  }
};
