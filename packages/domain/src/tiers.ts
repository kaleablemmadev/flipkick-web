// Community tier thresholds, from docs/tiers.md.
export const TIERS = [
  { name: 'Rookie', minMembers: 0, maxCap: 100 },
  { name: 'Bronze', minMembers: 100, maxCap: 250 },
  { name: 'Silver', minMembers: 250, maxCap: 500 },
  { name: 'Gold', minMembers: 500, maxCap: 1000 },
  { name: 'Platinum', minMembers: 1000, maxCap: 2500 },
  { name: 'Diamond', minMembers: 2500, maxCap: 5000 },
  { name: 'Legend', minMembers: 5000, maxCap: Infinity },
] as const;

export type TierName = (typeof TIERS)[number]['name'];

/** Highest tier whose member minimum is met. Tier movement rules (2-week up, 4-week down) are applied elsewhere. */
export function tierForMembers(members: number): TierName {
  let current: TierName = 'Rookie';
  for (const t of TIERS) if (members >= t.minMembers) current = t.name;
  return current;
}

/** Tier score = 50% active members + 25% average weekly activity + 25% average score of last two seasons. */
export function tierScore(p: { activeRatio: number; weeklyActivityRatio: number; avgRecentSeasonScore: number; normalisedScoreCap?: number }): number {
  const cap = p.normalisedScoreCap ?? 1;
  const scoreRatio = Math.min(p.avgRecentSeasonScore / cap, 1);
  return 0.5 * p.activeRatio + 0.25 * p.weeklyActivityRatio + 0.25 * scoreRatio;
}
