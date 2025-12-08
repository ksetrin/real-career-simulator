import type { TelemetryState } from '../../../shared/types';

export const calcEffectiveTokens = (rawTokens: number, score: number): number =>
  Math.floor(rawTokens * (score / 100));

export const calcUpdatedTelemetry = (
  current: TelemetryState,
  providerId: string,
  providerName: string,
  effectiveTokens: number,
): TelemetryState => {
  const newTotal = current.totalEffectiveTokens + effectiveTokens;
  const newProviderTokens = {
    ...current.providerTokens,
    [providerId]: (current.providerTokens[providerId] || 0) + effectiveTokens,
  };

  const newMilestones = [...current.milestones];
  if (newTotal >= 10000 && !newMilestones.includes('Neophyte Node')) newMilestones.push('Neophyte Node');
  if (newTotal >= 50000 && !newMilestones.includes('Data Weaver')) newMilestones.push('Data Weaver');
  if (newTotal >= 250000 && !newMilestones.includes('Oracle Incarnate')) newMilestones.push('Oracle Incarnate');

  const newAffinities = [...current.affinities];
  const affinityStr = `${providerName} Whisperer`;
  if (newProviderTokens[providerId] >= 20000 && !newAffinities.includes(affinityStr)) {
    newAffinities.push(affinityStr);
  }

  return {
    totalEffectiveTokens: newTotal,
    providerTokens: newProviderTokens,
    milestones: newMilestones,
    affinities: newAffinities,
  };
};
