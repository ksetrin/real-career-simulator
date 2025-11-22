/**
 * Base64 Save/Load Utility
 * Ensures Unicode compatibility for non-Latin text and emojis.
 */

export const exportSave = (): string => {
  const saveData: Record<string, string> = {};
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('iid_')) {
      saveData[key] = localStorage.getItem(key) || '';
    }
  }
  
  const jsonString = JSON.stringify(saveData);
  // Using encodeURIComponent + unescape to handle Unicode safely with btoa
  const utf8String = unescape(encodeURIComponent(jsonString));
  return btoa(utf8String);
};

export const importSave = (base64String: string): boolean => {
  try {
    const utf8String = atob(base64String);
    const jsonString = decodeURIComponent(escape(utf8String));
    const saveData = JSON.parse(jsonString);
    
    // Validation: Check for core keys
    const requiredKeys = ['iid_exp', 'iid_level', 'iid_skills'];
    const hasRequired = requiredKeys.every(key => key in saveData);
    
    if (!hasRequired) {
      alert('Invalid save file: Missing core game data.');
      return false;
    }
    
    // Apply to localStorage
    Object.entries(saveData).forEach(([key, value]) => {
      localStorage.setItem(key, value as string);
    });
    
    // Force reload to re-initialize state
    window.location.reload();
    return true;
  } catch (err) {
    console.error('Import failed:', err);
    alert('Corrupted save string. Please check the content and try again.');
    return false;
  }
};
