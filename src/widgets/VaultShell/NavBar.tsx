import { useState, useEffect } from 'react';
import { useGameStore } from '../../shared/store/useGameStore';
import { isFeatureUnlocked, getUnlockRequirementText } from '../../entities/player/lib/onboarding';
import type { ViewType, ArchiveEntry } from '../../shared/types';

interface NavItem {
  num: string;
  label: string;
  view: ViewType;
}

const NAV_ITEMS: NavItem[] = [
  { num: '01', label: 'Dashboard',  view: 'dashboard' },
  { num: '02', label: 'Arena',      view: 'arena' },
  { num: '03', label: 'Daily',      view: 'daily-challenge' },
  { num: '04', label: 'Training',   view: 'training' },
  { num: '05', label: 'Paths',      view: 'learning-paths' },
  { num: '06', label: 'Archive',    view: 'archive' },
  { num: '07', label: 'Sim Lab',    view: 'studio' },
  { num: '08', label: 'Matrix',     view: 'matrix' },
  { num: '09', label: 'Career',     view: 'career' },
  { num: '10', label: 'Mentor',     view: 'mentor' },
  { num: '11', label: 'Factions',   view: 'factions' },
  { num: '12', label: 'Mainframe',  view: 'mainframe' },
];

// Views that map to a specific nav tab (sub-views stay highlighted on their parent)
const VIEW_TO_NAV: Partial<Record<ViewType, ViewType>> = {
  talents:              'matrix',
  problems:             'studio',
  lab:                  'studio',
  'mock-interview':     'studio',
  'system-design':      'studio',
  'code-review':        'studio',
  behavioral:           'studio',
  'salary-negotiation': 'studio',
  review:               'archive',
};

export const NavBar = () => {
  const currentView    = useGameStore(s => s.currentView);
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const onboardingStep = useGameStore(s => s.onboardingStep);
  const level          = useGameStore(s => s.level);
  const exp            = useGameStore(s => s.exp);
  const totalExp       = (level - 1) * 100 + exp;
  const now = new Date();
  const techDebt = useGameStore(s =>
    s.archiveLogs.filter((e: ArchiveEntry) => !!e.nextReviewDate && new Date(e.nextReviewDate) <= now).length,
  );

  const [oracleState, setOracleState] = useState<{
    status: 'idle' | 'loading' | 'fallback';
    provider?: string;
    nextProvider?: string;
  }>({ status: 'idle' });

  useEffect(() => {
    const handleStatus = (e: Event) => {
      const customEvent = e as CustomEvent<{
        status: 'idle' | 'loading' | 'fallback';
        provider?: string;
        nextProvider?: string;
      }>;
      setOracleState(customEvent.detail);
    };

    window.addEventListener('oracle-status', handleStatus);
    return () => window.removeEventListener('oracle-status', handleStatus);
  }, []);

  const activeNav = VIEW_TO_NAV[currentView] ?? currentView;

  return (
    <nav className="navbar">
      {NAV_ITEMS.map(item => {
        const unlocked = isFeatureUnlocked(item.view, onboardingStep, totalExp);
        const reqText = getUnlockRequirementText(item.view);
        return (
          <button
            key={item.view}
            className={`nav${activeNav === item.view ? ' on' : ''}`}
            onClick={() => unlocked && setCurrentView(item.view)}
            style={unlocked ? undefined : { opacity: 0.35, cursor: 'not-allowed', filter: 'grayscale(1)' }}
            title={unlocked ? undefined : reqText}
          >
            {item.label}
            {!unlocked && (
              <span style={{ marginLeft: 6, display: 'inline-flex', alignItems: 'center', color: 'var(--rust)' }} title={reqText}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block' }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
            )}
            {item.view === 'archive' && techDebt > 0 && unlocked && (
              <span className="badge">{techDebt > 9 ? '9+' : techDebt}</span>
            )}
          </button>
        );
      })}

      <div className="nav-meta">
        {oracleState.status === 'idle' && (
          <>
            <span className="live" style={{ width: 6, height: 6, background: 'var(--teal)', borderRadius: '50%', boxShadow: '0 0 4px var(--teal)' }} />
            <span style={{ color: 'var(--ink-04)' }}>ORACLE · IDLE</span>
          </>
        )}
        {oracleState.status === 'loading' && (
          <>
            <span className="live" style={{ width: 6, height: 6, background: 'var(--amber)', borderRadius: '50%', boxShadow: '0 0 4px var(--amber)' }} />
            <span className="blink-amber">EVAL · {oracleState.provider?.toUpperCase()}</span>
          </>
        )}
        {oracleState.status === 'fallback' && (
          <>
            <span className="live" style={{ width: 6, height: 6, background: 'var(--rust)', borderRadius: '50%', boxShadow: '0 0 4px var(--rust)' }} />
            <span style={{ color: 'var(--rust)', animation: 'blink 1.4s steps(2) infinite' }}>FALLBACK · {oracleState.nextProvider?.toUpperCase()}</span>
            {oracleState.nextProvider === 'None' && (
              <span
                title="Все AI-провайдеры недоступны: они отключены или для них не указан рабочий API-ключ. Проверьте Настройки → Провайдеры."
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 12, height: 12, marginLeft: 4, borderRadius: '50%',
                  border: '1px solid var(--rust)', color: 'var(--rust)',
                  fontSize: 9, fontWeight: 700, lineHeight: 1, cursor: 'help',
                }}
              >
                ?
              </span>
            )}
          </>
        )}
        <span className="dot-sep">·</span>
        <span>RCS</span>
      </div>
    </nav>
  );
};
