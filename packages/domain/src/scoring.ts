// Per-match player scoring, from docs/scoring.md. Integers only.
export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface PlayerMatchStats {
  position: Position;
  minutesPlayed: number;
  goals: number;
  assists: number;
  cleanSheet: boolean;
  saves: number;
  penaltySaves: number;
  goalsConceded: number;
  yellowCards: number;
  redCards: number;
  ownGoals: number;
  penaltiesMissed: number;
}

export function playerMatchScore(s: PlayerMatchStats): number {
  let points = 0;
  if (s.minutesPlayed >= 60) points += 2;
  else if (s.minutesPlayed >= 1) points += 1;

  const goalPoints: Record<Position, number> = { GK: 6, DEF: 6, MID: 5, FWD: 4 };
  points += s.goals * goalPoints[s.position];
  points += s.assists * 3;

  if (s.cleanSheet) {
    if (s.position === 'GK' || s.position === 'DEF') points += 4;
    else if (s.position === 'MID') points += 1;
  }

  if (s.position === 'GK') {
    points += Math.floor(s.saves / 3);
    points += s.penaltySaves * 5;
  }

  if (s.position === 'GK' || s.position === 'DEF') {
    points -= Math.floor(s.goalsConceded / 2);
  }

  points -= s.yellowCards;
  points -= s.redCards * 3;
  points -= s.ownGoals * 2;
  points -= s.penaltiesMissed * 2;
  return points;
}

export type ClubResult = 'win' | 'draw' | 'loss';

export const CLUB_BONUS: Record<ClubResult, number> = { win: 3, draw: 1, loss: 0 };
export const CLUB_BONUS_WEEKLY_CAP = 3;

/** Favourite-club bonus for a week, capped. Pass each match result in that week. */
export function clubWeeklyBonus(results: ClubResult[]): number {
  const total = results.reduce((sum, r) => sum + CLUB_BONUS[r], 0);
  return Math.min(total, CLUB_BONUS_WEEKLY_CAP);
}

/** Fixed conversion: 10 scores = 1 point (docs/economy.md). Floors partial points. */
export const SCORES_PER_POINT = 10;

export function scoresToPoints(scores: number): number {
  return Math.floor(Math.max(0, scores) / SCORES_PER_POINT);
}
