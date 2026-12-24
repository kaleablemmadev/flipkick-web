import { describe, expect, it } from 'vitest';
import { FORMATION_433, validateLineup, type Squadman } from './lineup';

const POS = ['GK', 'DEF', 'MID', 'FWD'] as const;
const squad: Squadman[] = Array.from({ length: 22 }, (_, i) => ({
  id: `p${i}`,
  rating: 60 + i,
  pos: POS[i % 4]!,
}));
const ids = squad.map((p) => p.id);

describe('validateLineup', () => {
  it('accepts a complete lineup from the squad', () => {
    expect(validateLineup(squad, { starters: ids.slice(0, 11), bench: ids.slice(11) }, FORMATION_433)).toEqual({ ok: true });
  });

  it('rejects the wrong number of starters', () => {
    expect(validateLineup(squad, { starters: ids.slice(0, 10), bench: ids.slice(10) }, FORMATION_433).ok).toBe(false);
  });

  it('rejects a player listed twice', () => {
    const starters = [...ids.slice(0, 10), ids[0]!];
    expect(validateLineup(squad, { starters, bench: ids.slice(11) }, FORMATION_433).ok).toBe(false);
  });

  it('rejects players who are not in the squad', () => {
    const starters = [...ids.slice(0, 10), 'forged-id'];
    expect(validateLineup(squad, { starters, bench: ids.slice(11) }, FORMATION_433).ok).toBe(false);
  });

  it('rejects a lineup that leaves squad players out', () => {
    expect(validateLineup(squad, { starters: ids.slice(0, 11), bench: ids.slice(11, 20) }, FORMATION_433).ok).toBe(false);
  });
});
