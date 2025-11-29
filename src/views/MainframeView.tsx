import React from 'react';
import type { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';

interface MainframeViewProps {
  state: GameState;
}

export function MainframeView({ state }: MainframeViewProps) {
  const { telemetry, skills } = state;

  const getMilestoneProgress = () => {
    if (telemetry.totalEffectiveTokens < 10000) return { next: 10000, label: 'Neophyte Node', progress: telemetry.totalEffectiveTokens / 10000 };
    if (telemetry.totalEffectiveTokens < 50000) return { next: 50000, label: 'Data Weaver', progress: telemetry.totalEffectiveTokens / 50000 };
    if (telemetry.totalEffectiveTokens < 250000) return { next: 250000, label: 'Oracle Incarnate', progress: telemetry.totalEffectiveTokens / 250000 };
    return { next: 250000, label: 'MAX', progress: 1 };
  };

  const currentProg = getMilestoneProgress();

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', color: '#00FF41' }}>
      <ViewHeader title="📊 The Neural Matrix" onBack={() => state.setCurrentView('dashboard')} />

      <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Section 1: Neural Heat */}
        <div style={{ background: '#111', padding: '20px', borderRadius: '8px', border: '1px solid #00FF41' }}>
          <h2 style={{ borderBottom: '1px solid #333', paddingBottom: '10px', marginTop: 0 }}>Neural Heat (Global Milestones)</h2>
          <div style={{ margin: '20px 0' }}>
            <p style={{ margin: 0 }}>Total Quality-Adjusted Tokens: <strong>{telemetry.totalEffectiveTokens.toLocaleString()}</strong></p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginTop: '10px' }}>
              <span>Progress to {currentProg.label}</span>
              <span>{Math.round(currentProg.progress * 100)}%</span>
            </div>
            <div style={{ width: '100%', background: '#333', height: '10px', borderRadius: '5px', marginTop: '5px', overflow: 'hidden' }}>
              <div style={{ width: `${currentProg.progress * 100}%`, background: '#00FF41', height: '100%', transition: 'width 0.5s' }} />
            </div>
          </div>
          <div>
            <h3 style={{ margin: '10px 0' }}>Unlocked Badges:</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {telemetry.milestones.length === 0 && <span style={{ opacity: 0.5 }}>No milestones unlocked yet.</span>}
              {telemetry.milestones.map(m => (
                <span key={m} style={{ background: '#003300', padding: '5px 10px', borderRadius: '4px', border: '1px solid #00FF41' }}>
                  🏅 {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Section 2: Provider Affinities */}
        <div style={{ background: '#111', padding: '20px', borderRadius: '8px', border: '1px solid #00FF41' }}>
          <h2 style={{ borderBottom: '1px solid #333', paddingBottom: '10px', marginTop: 0 }}>Provider Affinities</h2>
          <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <h3 style={{ marginTop: 0 }}>Data Usage</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {Object.keys(telemetry.providerTokens).length === 0 && <span style={{ opacity: 0.5 }}>No connections routed yet.</span>}
                {Object.entries(telemetry.providerTokens).map(([pid, tokens]) => {
                  const name = state.providers.find(p => p.id === pid)?.name || pid;
                  return (
                    <li key={pid} style={{ padding: '8px 0', borderBottom: '1px solid #222' }}>
                      <strong>{name}</strong>: {tokens.toLocaleString()} ET
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h3 style={{ marginTop: 0 }}>Corporate Loyalties</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {telemetry.affinities.length === 0 && <span style={{ opacity: 0.5 }}>No affinities forged.</span>}
                {telemetry.affinities.map(a => (
                  <span key={a} style={{ background: '#330033', padding: '5px 10px', borderRadius: '4px', border: '1px solid #FF00FF', color: '#FF00FF' }}>
                    🔗 {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Competency Matrix */}
        <div style={{ background: '#111', padding: '20px', borderRadius: '8px', border: '1px solid #00FF41' }}>
          <h2 style={{ borderBottom: '1px solid #333', paddingBottom: '10px', marginTop: 0 }}>Competency Matrix</h2>
          <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {Object.keys(skills).length === 0 && <span style={{ opacity: 0.5 }}>No skills trained yet.</span>}
            {Object.entries(skills).map(([category, data]) => {
              const maxLvl = 10;
              const progress = Math.min(data.level / maxLvl, 1);
              return (
                <div key={category} style={{ background: '#222', padding: '15px', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', textTransform: 'capitalize', marginBottom: '8px' }}>
                    <strong>{category}</strong>
                    <span>Lvl {data.level}</span>
                  </div>
                  <div style={{ width: '100%', background: '#000', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${progress * 100}%`, background: '#00FF41', height: '100%' }} />
                  </div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '5px', textAlign: 'right' }}>
                    {data.exp}/100 EXP
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
