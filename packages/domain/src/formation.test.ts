import { describe, expect, it } from 'vitest';
import { formationCoords, formationSlots, FORMATION_PRESETS } from './formation';

describe('formationSlots', () => {
  it('builds 11 slots for every preset', () => {
    for (const f of FORMATION_PRESETS) expect(formationSlots(f)).toHaveLength(11);
  });
  it('lays out 4-2-3-1 with two lines of midfield', () => {
    const s = formationSlots('4-2-3-1');
    expect(s.filter((x) => x === 'DEF')).toHaveLength(4);
    expect(s.filter((x) => x === 'MID')).toHaveLength(5);
    expect(s.filter((x) => x === 'FWD')).toHaveLength(1);
  });
  it('rejects formations that do not total 10 outfield players', () => {
    expect(() => formationSlots('4-4-4')).toThrow();
  });
});

describe('formationCoords', () => {
  it('returns one coordinate per slot, with the keeper at the bottom', () => {
    const c = formationCoords('4-3-3');
    expect(c).toHaveLength(11);
    expect(c[0]!.y).toBeGreaterThan(80);
  });
});
