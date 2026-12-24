import { describe, expect, it } from 'vitest';
import { coverCount, pickBestXI, swapLocations, type Squadman } from './lineup';

const squad: Squadman[] = [
  { id: 'gk1', rating: 80, pos: 'GK' }, { id: 'gk2', rating: 60, pos: 'GK' },
  { id: 'd1', rating: 85, pos: 'DEF' }, { id: 'd2', rating: 78, pos: 'DEF' }, { id: 'd3', rating: 74, pos: 'DEF' },
  { id: 'd4', rating: 70, pos: 'DEF' }, { id: 'd5', rating: 66, pos: 'DEF' },
  { id: 'm1', rating: 88, pos: 'MID' }, { id: 'm2', rating: 79, pos: 'MID' }, { id: 'm3', rating: 73, pos: 'MID' }, { id: 'm4', rating: 65, pos: 'MID' },
  { id: 'f1', rating: 90, pos: 'FWD' }, { id: 'f2', rating: 82, pos: 'FWD' }, { id: 'f3', rating: 71, pos: 'FWD' }, { id: 'f4', rating: 62, pos: 'FWD' },
  { id: 'f5', rating: 55, pos: 'FWD' }, { id: 'x1', rating: 50, pos: 'MID' }, { id: 'x2', rating: 48, pos: 'DEF' }, { id: 'x3', rating: 45, pos: 'GK' },
  { id: 'x4', rating: 44, pos: 'FWD' }, { id: 'x5', rating: 43, pos: 'MID' }, { id: 'x6', rating: 42, pos: 'DEF' },
];

describe('pickBestXI', () => {
  it('picks the best player per slot and splits 11 starters and 11 bench', () => {
    const l = pickBestXI(squad);
    expect(l.starters).toHaveLength(11);
    expect(l.bench).toHaveLength(11);
    expect(l.starters[0]).toBe('gk1');
    expect(l.starters[5]).toBe('m1');
    expect(l.starters[8]).toBe('f1');
    expect(new Set([...l.starters, ...l.bench]).size).toBe(22);
  });
  it('covers missing positions with the best remaining player', () => {
    const noFwd = squad.filter((p) => p.pos !== 'FWD');
    const l = pickBestXI(noFwd.concat({ id: 'c', rating: 40, pos: 'MID' }));
    expect(l.starters).toHaveLength(11);
  });
});

describe('swapLocations', () => {
  it('swaps a starter with a bench player', () => {
    const l = pickBestXI(squad);
    const next = swapLocations(l, { kind: 'start', index: 0 }, { kind: 'bench', index: 0 });
    expect(next.starters[0]).toBe(l.bench[0]);
    expect(next.bench[0]).toBe('gk1');
  });
});

describe('coverCount', () => {
  it('counts out-of-position starters', () => {
    const l = { starters: ['gk1', 'd1', 'd2', 'd3', 'd4', 'm1', 'm2', 'm3', 'f1', 'f2', 'x5'], bench: [] };
    expect(coverCount(l, squad)).toBe(1);
  });
});
