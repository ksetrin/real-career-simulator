import { useGameStore } from '../../shared/store/useGameStore';
import { selectCurrentFocus } from '../../entities/economy/model/economySlice';
import { selectTechDebt } from '../../entities/archive/model/archiveSlice';
import { MAX_FOCUS_CAPACITY, TECH_DEBT_THRESHOLD } from '../../shared/constants/economy';

const GearIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
    <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const getLevelTitle = (level: number) => {
  if (level < 5)  return 'INTERN';
  if (level < 10) return 'JUNIOR';
  if (level < 15) return 'MIDDLE';
  if (level < 20) return 'SENIOR';
  if (level < 25) return 'LEAD';
  return 'ARCHITECT';
};

interface TitleBarProps {
  onHelpClick: () => void;
}

export const TitleBar = ({ onHelpClick }: TitleBarProps) => {
  const level           = useGameStore(s => s.level);
  const exp             = useGameStore(s => s.exp);
  const gold            = useGameStore(s => s.gold);
  const crypto          = useGameStore(s => s.crypto);
  const currentFocus    = useGameStore(selectCurrentFocus);
  const techDebt        = useGameStore(selectTechDebt);
  const setCurrentView  = useGameStore(s => s.actions.setCurrentView);
  const providers       = useGameStore(s => s.providers);
  const activeProviders = useGameStore(s => s.activeProviders);

  const primaryProvider = providers.find(p => p.id === activeProviders[0]);
  const providerName    = primaryProvider ? primaryProvider.name : 'Oracle';

  const debtCritical = techDebt >= TECH_DEBT_THRESHOLD * 0.8;
  const initial      = String(level).slice(-1);

  return (
    <header className="titlebar">

      {/* Brand */}
      <div className="brand">
        <div className="brand-dial">
          <span className="glyph">⌬</span>
        </div>
        <div className="wordmark">
          <div className="wordmark-top">VAULT · OS</div>
          <div className="wordmark-sub">interview defense terminal</div>
        </div>
      </div>

      {/* Stat cells */}
      <div className="tb-stats">
        <div className="tb-cell">
          <div className="key"><span className="dotmini" />Focus</div>
          <div className="val amber">
            {currentFocus}<span className="u">/ {MAX_FOCUS_CAPACITY} ep</span>
          </div>
        </div>
        <div className="tb-cell">
          <div className="key"><span className="dotmini teal" />L {level}</div>
          <div className="val teal">
            {exp.toLocaleString()}<span className="u"> xp</span>
          </div>
        </div>
        <div className="tb-cell">
          <div className="key">
            <span className="dotmini" style={{ background: 'var(--amber)', boxShadow: '0 0 4px var(--amber-glow)' }} />
            Crypto ₿
          </div>
          <div className="val amber">{crypto.toLocaleString()}</div>
        </div>
        <div className="tb-cell">
          <div className="key"><span className="dotmini teal" />Gold ◈</div>
          <div className="val">{gold.toLocaleString()}</div>
        </div>
        <div className="tb-cell">
          <div className="key"><span className="dotmini rust" />Debt</div>
          <div className={`val${debtCritical ? ' rust' : ''}`}>
            {techDebt}<span className="u">/ {TECH_DEBT_THRESHOLD}</span>
          </div>
        </div>
      </div>

      {/* Right side */}
      <div className="tb-right">
        <div className="linkstate">
          <span className="live" />
          Oracle · {providerName}
        </div>
        
        <button
          onClick={onHelpClick}
          title="Help & Encyclopedia"
          style={{
            width: 30, height: 30, borderRadius: 'var(--r-sm)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--bg-03)', border: '1px solid var(--line)',
            color: 'var(--ink-04)', cursor: 'pointer', transition: '100ms ease',
            appearance: 'none',
            fontSize: '14px',
            fontWeight: 'bold',
            marginRight: '-4px'
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--ink-01)'; (e.currentTarget as HTMLElement).style.background = 'var(--bg-04)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--ink-04)'; (e.currentTarget as HTMLElement).style.background = 'var(--bg-03)'; }}
        >
          ?
        </button>

        <button
          onClick={() => setCurrentView('settings')}
          title="Settings"
          style={{
            width: 30, height: 30, borderRadius: 'var(--r-sm)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--bg-03)', border: '1px solid var(--line)',
            color: 'var(--ink-04)', cursor: 'pointer', transition: '100ms ease',
            appearance: 'none',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--ink-01)'; (e.currentTarget as HTMLElement).style.background = 'var(--bg-04)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--ink-04)'; (e.currentTarget as HTMLElement).style.background = 'var(--bg-03)'; }}
        >
          <GearIcon />
        </button>
        <div className="tb-op">
          <div className="tag">
            <span className="name">Operator</span>
            <span className="rank">L {level} · {getLevelTitle(level)}</span>
          </div>
          <div className="badge-id">{initial}</div>
        </div>
      </div>

    </header>
  );
};
