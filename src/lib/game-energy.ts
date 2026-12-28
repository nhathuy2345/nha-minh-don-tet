import type { PlayerStats } from '@/types/game';

export const COOK_ENERGY_COST = 10;
export const ENERGY_REGEN_INTERVAL_MS = 60_000;

export function regenerateEnergy(
  stats: PlayerStats,
  updatedAt: number,
  now = Date.now()
) {
  const maxEnergy = Math.max(0, Math.floor(stats.maxEnergy));
  const energy = Math.min(maxEnergy, Math.max(0, Math.floor(stats.energy)));
  const normalizedStats =
    energy === stats.energy ? stats : { ...stats, energy };

  if (energy >= maxEnergy) {
    return { stats: normalizedStats, updatedAt: now };
  }

  const elapsedIntervals = Math.max(
    0,
    Math.floor((now - updatedAt) / ENERGY_REGEN_INTERVAL_MS)
  );
  if (elapsedIntervals === 0) {
    return { stats: normalizedStats, updatedAt };
  }

  const regeneratedEnergy = Math.min(maxEnergy, energy + elapsedIntervals);
  return {
    stats: { ...normalizedStats, energy: regeneratedEnergy },
    updatedAt:
      regeneratedEnergy >= maxEnergy
        ? now
        : updatedAt + elapsedIntervals * ENERGY_REGEN_INTERVAL_MS,
  };
}
