import { ARTIFACTS } from '../shared/constants';
import { JUNIOR_BASE_PRODUCTION_RATE } from '../shared/constants/economy';
import { useTavernTransaction } from '../features/tavern-transaction/model/useTavernTransaction';
import { useGameStore } from '../shared/store/useGameStore';

const ShopRow = ({
  label, desc, cost, currency = '◈', canAfford, owned, onClick,
}: {
  label:     string;
  desc:      string;
  cost:      number;
  currency?: string;
  canAfford: boolean;
  owned?:    boolean;
  onClick:   () => void;
}) => (
  <div style={{
    display: 'grid', gridTemplateColumns: '1fr auto',
    gap: 12, alignItems: 'center',
    padding: '11px 14px',
    background: 'var(--bg-00)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--r-sm)',
    marginBottom: 6,
  }}>
    <div>
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.04em' }}>{desc}</div>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
      {owned && <span className="pill-tag teal">Owned</span>}
      <button
        className={`btn btn-sm ${canAfford && !owned ? 'btn-amber' : 'btn-ghost'}`}
        onClick={onClick}
        disabled={!canAfford || owned}
      >
        {cost} {currency}
      </button>
    </div>
  </div>
);

const PR_TO_CRYPTO_RATE = 4;

export const TavernPage = () => {
  const { gold, crypto, inventory, juniorLevel, focusResetCost, forgivenessCost, juniorUpgradeCost, purchaseItem } = useTavernTransaction();
  const raidTickets       = useGameStore(s => s.raidTickets);
  const prPoints          = useGameStore(s => s.prPoints);
  const convertPrToCrypto = useGameStore(s => s.actions.convertPrToCrypto);
  const setCurrentView    = useGameStore(s => s.actions.setCurrentView);
  const raidTicketCost = 5;
  const passiveRate   = (juniorLevel * JUNIOR_BASE_PRODUCTION_RATE).toFixed(2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>

      {/* Header */}
      <div style={{
        padding: '16px 22px', borderBottom: '1px solid var(--bg-00)',
        boxShadow: 'inset 0 -1px 0 var(--line-soft)',
        background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))',
        display: 'grid', gridTemplateColumns: '1fr auto auto', alignItems: 'center', gap: 16, flexShrink: 0,
      }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 4, fontWeight: 700 }}>
            08 · TAVERN
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em' }}>
            Oracle's Shop
          </div>
        </div>
        <div style={{ textAlign: 'right' as const, display: 'flex', gap: 16 }}>
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 4 }}>Crypto ₿</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', fontVariantNumeric: 'tabular-nums' }}>
              {crypto.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 4 }}>Gold ◈</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', fontVariantNumeric: 'tabular-nums' }}>
              {gold.toLocaleString()}
            </div>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('dashboard')}>
          ← Back
        </button>
      </div>

      {/* Scrollable shop */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '22px' }}>
        <div className="instruction" style={{ marginBottom: 16 }}>
          <div className="lbl">▸ How the Tavern Works</div>
          <div className="body">
            Трать <em>Gold ◈</em> на расходники, апгрейды команды и артефакты. <em>Focus Reset</em> восстанавливает EP, <em>Debt Forgiveness</em> списывает долг. <em>Artifacts</em> дают перманентный EXP-множитель.
          </div>
        </div>

        {/* PR Points Exchange */}
        {prPoints > 0 && (
          <div className="rail-card" style={{ marginBottom: 20, borderLeft: '3px solid var(--orchid)' }}>
            <div className="rt">
              <span style={{ color: 'var(--orchid)' }}>◐ PR POINTS · EXCHANGE</span>
              <span className="grow" />
              <span className="pill-tag" style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)', fontWeight: 700 }}>
                {prPoints} PR
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.06em', marginBottom: 10 }}>
              Earned in Studio tracks · 1 PR = {PR_TO_CRYPTO_RATE} ₿ Crypto
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' as const }}>
              {[10, 50, 100].filter(v => v <= prPoints).map(amount => (
                <button
                  key={amount}
                  className="btn btn-sm"
                  style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)' }}
                  onClick={() => convertPrToCrypto(amount)}
                >
                  {amount} PR → {amount * PR_TO_CRYPTO_RATE} ₿
                </button>
              ))}
              <button
                className="btn btn-sm"
                style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}
                onClick={() => convertPrToCrypto(prPoints)}
              >
                All {prPoints} PR → {prPoints * PR_TO_CRYPTO_RATE} ₿
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignContent: 'start' }}>

          {/* Consumables */}
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
              Consumables
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            </div>

            <ShopRow
              label="Focus Reset"
              desc="+10 EP сразу · убирает 10 старых записей фокуса"
              cost={focusResetCost}
              currency="₿"
              canAfford={crypto >= focusResetCost}
              onClick={() => purchaseItem('focus_reset')}
            />
            <ShopRow
              label="Debt Forgiveness"
              desc="Списать 10 записей техдолга · быстрая очистка"
              cost={forgivenessCost}
              currency="₿"
              canAfford={crypto >= forgivenessCost}
              onClick={() => purchaseItem('forgiveness')}
            />
            <ShopRow
              label="Raid Ticket"
              desc="1 билет для Boss Raid · Senior-вопросы + оффер при успехе"
              cost={raidTicketCost}
              currency="◈"
              canAfford={gold >= raidTicketCost}
              onClick={() => purchaseItem('raid_ticket')}
            />
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.08em', marginTop: 4 }}>
              Tickets in wallet: {raidTickets}
            </div>
          </div>

          {/* Team upgrade */}
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
              Team Upgrade
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            </div>

            <div className="rail-card" style={{ marginBottom: 8 }}>
              <div className="rt"><span>JUNIOR TEAM · LVL {juniorLevel}</span></div>
              <div className="kv-grid" style={{ marginBottom: 10 }}>
                <span className="k">Current rate</span>   <span className="v amber">{passiveRate} ◈/hr</span>
                <span className="k">After upgrade</span>  <span className="v teal">{((juniorLevel + 1) * JUNIOR_BASE_PRODUCTION_RATE).toFixed(2)} ◈/hr</span>
                <span className="k">Upgrade cost</span>   <span className="v">{juniorUpgradeCost} ◈</span>
              </div>
              <div className="track teal" style={{ marginBottom: 8 }}>
                <div className="fill" style={{ width: `${Math.min(100, (juniorLevel / 10) * 100)}%` }} />
              </div>
              <button
                className={`btn btn-sm ${gold >= juniorUpgradeCost ? 'btn-teal' : 'btn-ghost'}`}
                onClick={() => purchaseItem('junior_upgrade')}
                disabled={gold < juniorUpgradeCost}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Upgrade Team · {juniorUpgradeCost} ◈
              </button>
            </div>
          </div>

          {/* Artifacts */}
          <div style={{ gridColumn: '1 / -1' }}>
            <div className="t-eyebrow" style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
              Artifacts · EXP Multipliers
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              <span className="pill-tag">Owned: {inventory.length}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
              {ARTIFACTS.map(artifact => {
                const owned = inventory.includes(artifact.id);
                return (
                  <div key={artifact.id} style={{
                    padding: '12px 14px',
                    background: owned ? 'var(--amber-bed)' : 'var(--bg-00)',
                    border: `1px solid ${owned ? 'var(--amber-faint)' : 'var(--line)'}`,
                    borderRadius: 'var(--r-sm)',
                    display: 'flex', gap: 10, alignItems: 'flex-start',
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 'var(--r-sm)',
                      background: owned ? 'var(--amber-bed)' : 'var(--bg-03)',
                      border: `1px solid ${owned ? 'var(--amber-dim)' : 'var(--line)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, fontFamily: 'var(--font-display)', fontSize: 12,
                      color: owned ? 'var(--amber)' : 'var(--ink-04)',
                    }}>
                      {artifact.type === 'global' ? '◈' : artifact.targetCategory?.[0].toUpperCase() ?? '?'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600, color: owned ? 'var(--amber)' : 'var(--ink-00)', marginBottom: 2 }}>
                        {artifact.name}
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', marginBottom: 6 }}>
                        {artifact.description}
                      </div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span className={`pill-tag ${owned ? 'teal' : ''}`}>×{artifact.multiplier.toFixed(1)} EXP</span>
                        {!owned && (
                          <button
                            className={`btn btn-sm ${gold >= artifact.cost ? 'btn-amber' : 'btn-ghost'}`}
                            onClick={() => purchaseItem(artifact.id)}
                            disabled={gold < artifact.cost}
                          >
                            {artifact.cost} ◈
                          </button>
                        )}
                        {owned && <span className="pill-tag teal">Equipped</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
