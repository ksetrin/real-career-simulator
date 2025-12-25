import { useEffect } from 'react';

export interface HelpSection {
  icon: string;
  title: string;
  content: string;
  tips?: string[];
}

interface HelpDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  pageTitle: string;
  sections: HelpSection[];
}

export const HelpDrawer = ({ isOpen, onClose, pageTitle, sections }: HelpDrawerProps) => {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div className="relative w-full max-w-sm bg-white border-l border-slate-200 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div>
            <span className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 block mb-0.5">
              Справка
            </span>
            <h2 className="text-base font-black text-slate-900 tracking-tight">{pageTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-base">{section.icon}</span>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">{section.title}</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-sans">{section.content}</p>

              {section.tips && section.tips.length > 0 && (
                <ul className="space-y-1.5 mt-2">
                  {section.tips.map((tip, tIdx) => (
                    <li key={tIdx} className="flex items-start gap-2 text-[11px] text-slate-500 font-sans">
                      <span className="text-indigo-400 font-black mt-px shrink-0">→</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60">
          <p className="text-[9px] text-slate-400 font-mono uppercase tracking-widest text-center">
            Нажми Esc или область вне панели, чтобы закрыть
          </p>
        </div>
      </div>
    </div>
  );
};
