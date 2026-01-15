import { useEffect, type ReactNode } from 'react';

export interface HelpSection {
  icon: ReactNode;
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
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', justifyContent: 'flex-end',
    }}>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0,
          background: 'color-mix(in srgb, var(--bg-deepwell) 80%, transparent)',
          backdropFilter: 'blur(4px)',
          cursor: 'pointer',
        }}
      />

      {/* Drawer panel */}
      <div style={{
        position: 'relative',
        width: '100%', maxWidth: 440,
        height: '100%',
        background: 'var(--bg-deepwell)',
        borderLeft: '1px solid var(--line-strong)',
        boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.6)',
        display: 'flex', flexDirection: 'column',
        animation: 'slideInRight 200ms ease-out forwards',
      }}>
        {/* Header */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid var(--line-soft)',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
          background: 'linear-gradient(180deg, var(--bg-01), var(--bg-deepwell))'
        }}>
          <div>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.2em',
              color: 'var(--ink-04)', display: 'block', marginBottom: 4
            }}>
              SYSTEM · HELP
            </span>
            <h2 style={{
              fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800,
              color: 'var(--ink-00)', letterSpacing: '0.02em', margin: 0, lineHeight: 1.1
            }}>
              {pageTitle}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-sm"
            style={{ width: 32, height: 32, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="scroll" style={{ flex: 1, padding: '24px' }}>
          {sections.map((section, idx) => (
            <div key={idx} style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 16 }}>{section.icon}</span>
                <h3 style={{
                  fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
                  color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0
                }}>
                  {section.title}
                </h3>
              </div>
              <p style={{
                fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-02)',
                lineHeight: 1.6, margin: '0 0 16px 0'
              }}>
                {section.content}
              </p>

              {section.tips && section.tips.length > 0 && (
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {section.tips.map((tip, tIdx) => (
                    <li key={tIdx} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 8,
                      fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-03)'
                    }}>
                      <span style={{ color: 'var(--teal)', fontWeight: 800, marginTop: 1 }}>→</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px', borderTop: '1px solid var(--line-soft)',
          background: 'var(--bg-02)', textAlign: 'center'
        }}>
          <p style={{
            fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)',
            textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0
          }}>
            Нажми Esc или кликни вне панели, чтобы закрыть
          </p>
        </div>
        
        {/* Slide In Animation Styles */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes slideInRight {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        `}} />
      </div>
    </div>
  );
};
