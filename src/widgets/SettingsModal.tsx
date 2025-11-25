import { useState } from 'react';
import { exportSave, importSave } from '../shared/utils/saveManager';
import type { GameState } from '../shared/hooks/useGameState';

interface SettingsModalProps {
  show: boolean;
  onClose: () => void;
  gameState: GameState;
}

export const SettingsModal = ({ show, onClose, gameState }: SettingsModalProps) => {
  const [importString, setImportString] = useState('');
  const [copyStatus, setCopyStatus] = useState('Copy to Clipboard');
  
  if (!show) return null;

  const currentSave = exportSave();

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSave);
    setCopyStatus('Copied!');
    setTimeout(() => setCopyStatus('Copy to Clipboard'), 2000);
  };

  const handleImport = () => {
    if (!importString.trim()) return;
    if (window.confirm('⚠️ WARNING: This will OVERWRITE your current progress. Are you sure?')) {
      importSave(importString);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in p-4">
      <div className="bg-[#111] border border-gray-800 w-full max-w-lg rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none"></div>
        
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter">System Settings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">✕</button>
        </div>

        <div className="space-y-8">
          {/* Export Section */}
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-3 px-1">Export Save Protocol</label>
            <textarea 
              readOnly 
              value={currentSave} 
              className="w-full h-24 bg-black border border-gray-800 rounded-2xl p-4 text-[10px] font-mono text-gray-400 focus:outline-none resize-none"
            />
            <button 
              onClick={handleCopy}
              className="mt-3 w-full py-3 bg-blue-600/10 border border-blue-600/30 text-blue-400 font-bold text-[10px] rounded-xl uppercase tracking-widest hover:bg-blue-600/20 transition-all"
            >
              {copyStatus}
            </button>
          </div>

          {/* Import Section */}
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-3 px-1">Import External Node</label>
            <textarea 
              value={importString}
              onChange={(e) => setImportString(e.target.value)}
              placeholder="Paste Base64 string here..."
              className="w-full h-24 bg-black border border-gray-800 rounded-2xl p-4 text-[10px] font-mono text-white focus:outline-none focus:border-red-500/50 transition-all resize-none"
            />
            <button 
              onClick={handleImport}
              disabled={!importString.trim()}
              className="mt-3 w-full py-3 bg-red-600/10 border border-red-600/30 text-red-500 font-bold text-[10px] rounded-xl uppercase tracking-widest hover:bg-red-600/20 transition-all disabled:opacity-30"
            >
              🚀 Import & Overwrite Save
            </button>
          </div>

          {/* Oracle Section */}
          <div className="pt-4 border-t border-gray-800">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-3 px-1">📡 Oracle Connection</label>
            <input 
              type="text"
              value={gameState.oracleUrl}
              onChange={(e) => gameState.setOracleUrl(e.target.value)}
              placeholder="http://localhost:1234/v1/chat/completions"
              className="w-full bg-black border border-gray-800 rounded-2xl p-4 text-sm font-mono text-white focus:outline-none focus:border-blue-500/50 transition-all"
            />
            <p className="mt-2 text-[10px] text-gray-500 px-1">
              Enter your Ngrok or local LM Studio endpoint URL.
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-[8px] text-gray-600 uppercase tracking-[0.2em]">
          Data encrypted via Nomad Protocol v1.0
        </p>
      </div>
    </div>
  );
};
