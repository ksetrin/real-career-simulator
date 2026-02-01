import { useState, useEffect } from 'react';
import { useGameStore } from '../../shared/store/useGameStore';
import { isFeatureUnlocked } from '../../entities/player/lib/onboarding';
import type { ViewType, ArchiveEntry } from '../../shared/types';

interface NavItem {
  num: string;
  label: string;
  view: ViewType;
}

const NAV_ITEMS: NavItem[] = [
  { num: '01', label: 'Dashboard',  view: 'dashboard' },
  { num: '02', label: 'Arena',      view: 'arena' },
  { num: '03', label: 'Sim Lab',     view: 'studio' },
  { num: '04', label: 'Matrix',     view: 'matrix' },
  { num: '05', label: 'Career',     view: 'career' },
  { num: '06', label: 'Archive',    view: 'archive' },
  { num: '07', label: 'Paths',      view: 'learning-paths' },
  { num: '08', label: 'Mentor',     view: 'mentor' },
  { num: '09', label: 'Factions',   view: 'factions' },
  { num: '10', label: 'Mainframe',  view: 'mainframe' },
];

// Views that map to a specific nav tab (sub-views stay highlighted on their parent)
const VIEW_TO_NAV: Partial<Record<ViewType, ViewType>> = {
  talents:              'matrix',
  training:             'arena',
  'daily-challenge':    'arena',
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
        return (
          <button
            key={item.view}
            className={`nav${activeNav === item.view ? ' on' : ''}`}
            onClick={() => unlocked && setCurrentView(item.view)}
            style={unlocked ? undefined : { opacity: 0.3, cursor: 'not-allowed', filter: 'grayscale(0.6)' }}
            title={unlocked ? undefined : 'Locked — complete onboarding to unlock'}
          >
            <span className="num">{item.num}</span>
            {item.label}
            {!unlocked && <span style={{ marginLeft: 4, fontSize: 9, opacity: 0.7, color: 'var(--rust)', fontFamily: 'var(--font-mono)' }}>⊘</span>}
            {item.view === 'archive' && techDebt > 0 && unlocked && (
              <span className="badge">{techDebt > 9 ? '9+' : techDebt}</span>
            )}
          </button>
        );
      })}

      <div className="nav-meta" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {oracleState.status === 'idle' && (
          <>
            <span className="dot teal live" style={{ width: 6, height: 6 }} />
            <span style={{ color: 'var(--ink-04)', letterSpacing: '0.12em' }}>ORACLE · IDLE</span>
          </>
        )}
        {oracleState.status === 'loading' && (
          <>
            <span className="dot amber live" style={{ width: 6, height: 6 }} />
            <span className="blink-amber" style={{ color: 'var(--amber)', letterSpacing: '0.12em' }}>EVAL · {oracleState.provider?.toUpperCase()}</span>
          </>
        )}
        {oracleState.status === 'fallback' && (
          <>
            <span className="dot rust live" style={{ width: 6, height: 6 }} />
            <span className="blink-rust" style={{ color: 'var(--rust)', letterSpacing: '0.12em', animation: 'blink 1.4s steps(2) infinite' }}>FALLBACK · {oracleState.nextProvider?.toUpperCase()}</span>
          </>
        )}
        <span className="dot-sep" style={{ margin: '0 4px' }}>·</span>
        <span>IID · OS</span>
      </div>
    </nav>
  );
};
