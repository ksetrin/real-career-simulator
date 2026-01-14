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
  problems:             'arena',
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
            {!unlocked && <span style={{ marginLeft: 4, fontSize: 9, opacity: 0.7 }}>🔒</span>}
            {item.view === 'archive' && techDebt > 0 && unlocked && (
              <span className="badge">{techDebt > 9 ? '9+' : techDebt}</span>
            )}
          </button>
        );
      })}

      <div className="nav-meta">
        <span className="blink-amber">●</span>
        <span className="blink-amber" style={{ marginLeft: -8 }}>REC</span>
        <span className="dot-sep">·</span>
        <span>VAULT · OS</span>
      </div>
    </nav>
  );
};
