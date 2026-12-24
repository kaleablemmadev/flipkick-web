import { describe, expect, it } from 'vitest';
import { clubWeeklyBonus, playerMatchScore, scoresToPoints } from './scoring.js';

const base = {
  position: 'MID' as const, minutesPlayed: 0, goals: 0, assists: 0, cleanSheet: false,
  saves: 0, penaltySaves: 0, goalsConceded: 0, yellowCards: 0, redCards: 0, ownGoals: 0, penaltiesMissed: 0,
};

describe('playerMatchScore', () => {
  it('scores a full-game forward goal and assist', () => {
    expect(playerMatchScore({ ...base, position: 'FWD', minutesPlayed: 90, goals: 1, assists: 1 })).toBe(2 + 4 + 3);
  });
  it('gives defenders clean sheet and penalises every two goals conceded', () => {
    expect(playerMatchScore({ ...base, position: 'DEF', minutesPlayed: 90, cleanSheet: true })).toBe(2 + 4);
    expect(playerMatchScore({ ...base, position: 'DEF', minutesPlayed: 90, goalsConceded: 3 })).toBe(2 - 1);
  });
  it('rewards goalkeeper saves in blocks of three', () => {
    expect(playerMatchScore({ ...base, position: 'GK', minutesPlayed: 90, saves: 7, penaltySaves: 1 })).toBe(2 + 2 + 5);
  });
  it('applies card and own-goal penalties', () => {
    expect(playerMatchScore({ ...base, minutesPlayed: 60, yellowCards: 1, redCards: 1, ownGoals: 1, penaltiesMissed: 1 })).toBe(2 - 1 - 3 - 2 - 2);
  });
});

describe('clubWeeklyBonus', () => {
  it('caps the weekly club bonus at 3', () => {
    expect(clubWeeklyBonus(['win', 'win'])).toBe(3);
    expect(clubWeeklyBonus(['draw', 'loss'])).toBe(1);
  });
});

describe('scoresToPoints', () => {
  it('converts 10 scores to 1 point and floors partials', () => {
    expect(scoresToPoints(10)).toBe(1);
    expect(scoresToPoints(29)).toBe(2);
    expect(scoresToPoints(-5)).toBe(0);
  });
});
