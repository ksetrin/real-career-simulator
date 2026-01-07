import { useGameStore } from '../../../store/useGameStore';
import { selectCurrentFocus } from '../../../../entities/economy/model/economySlice';
import { selectTechDebt } from '../../../../entities/archive/model/archiveSlice';
import { MAX_FOCUS_CAPACITY, TECH_DEBT_THRESHOLD } from '../../../constants/economy';
import { getCurrentEvent } from '../../../../entities/player/lib/weeklyEvent';
import { FACTION_INITIAL, FACTION_COLOR } from '../../../constants/factions';
import type { FactionId } from '../../../types';
import { NetworkMonitor } from '../../../../widgets/NetworkMonitor';

export const StatusBar = () => {
  const currentFocus = useGameStore(selectCurrentFocus);
  const techDebt     = useGameStore(selectTechDebt);
  const streak       = useGameStore(s => s.streak);
  const faction      = useGameStore(s => s.faction) as FactionId | null;
  const level        = useGameStore(s => s.level);

  const event = getCurrentEvent();
  const debtCritical = techDebt >= TECH_DEBT_THRESHOLD * 0.8;

  return (
    <div className="statusbar">
      <span className="amber">●</span>
      <span>L {level} · OPERATOR</span>

      {faction && (
        <>
          <span className="sep" />
          <span style={{ color: FACTION_COLOR[faction] ?? 'var(--amber)' }}>{FACTION_INITIAL[faction] ?? faction.toUpperCase()}</span>
        </>
      )}

      <span className="sep" />
      <span>FOCUS · <span className="amber">{currentFocus} / {MAX_FOCUS_CAPACITY}</span></span>

      <span className="sep" />
      <span>
        DEBT ·{' '}
        <span className={debtCritical ? 'rust' : ''}>
          {techDebt} / {TECH_DEBT_THRESHOLD}
        </span>
      </span>

      <span className="sep" />
      <span>STREAK · <span style={{ color: 'oklch(0.78 0.16 50)' }}>{streak} d</span></span>

      <div className="grow" />

      {event && (
        <>
          <span>EVENT · <span className="hazard">{event.name.toUpperCase()}</span> · {event.effect}</span>
          <span className="sep" />
        </>
      )}

      <span className="kbd" style={{ padding: 0, background: 'transparent', border: 'none' }}>
        <NetworkMonitor />
      </span>
    </div>
  );
};
