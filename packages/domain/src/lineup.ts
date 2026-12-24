// Lineup rules, from docs/decisions.md (#13, #16). 11 starters on a fixed 4-3-3 shape, 11 on the bench.
export type Slot = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Squadman {
  id: string;
  rating: number;
  pos: Slot;
}

/** The 11 starting slots, in order. Positions are fixed by the formation. */
export const FORMATION_433: readonly Slot[] = ['GK', 'DEF', 'DEF', 'DEF', 'DEF', 'MID', 'MID', 'MID', 'FWD', 'FWD', 'FWD'];

export interface Lineup {
  starters: string[]; // 11 player ids, index = slot index in FORMATION_433
  bench: string[];
}

/**
 * Best XI for the formation: the highest-rated player for each slot's position,
 * then the best remaining players fill any gaps (out-of-position cover, -2 points each).
 */
export function pickBestXI(squad: Squadman[], formation: readonly Slot[] = FORMATION_433): Lineup {
  const byRating = [...squad].sort((a, b) => b.rating - a.rating);
  const used = new Set<string>();
  const starters: (string | null)[] = formation.map(() => null);

  formation.forEach((slot, i) => {
    const pick = byRating.find((p) => !used.has(p.id) && p.pos === slot);
    if (pick) {
      starters[i] = pick.id;
      used.add(pick.id);
    }
  });
  formation.forEach((_, i) => {
    if (starters[i] === null) {
      const cover = byRating.find((p) => !used.has(p.id));
      if (cover) {
        starters[i] = cover.id;
        used.add(cover.id);
      }
    }
  });

  return {
    starters: starters.filter((id): id is string => id !== null),
    bench: byRating.filter((p) => !used.has(p.id)).map((p) => p.id),
  };
}

export type Location = { kind: 'start'; index: number } | { kind: 'bench'; index: number };

/** Swap two positions. Starters can swap with starters or bench players. Returns a new lineup. */
export function swapLocations(lineup: Lineup, a: Location, b: Location): Lineup {
  const next: Lineup = { starters: [...lineup.starters], bench: [...lineup.bench] };
  const get = (l: Location) => (l.kind === 'start' ? next.starters : next.bench)[l.index];
  const set = (l: Location, id: string) => {
    (l.kind === 'start' ? next.starters : next.bench)[l.index] = id;
  };
  const ida = get(a);
  const idb = get(b);
  if (ida === undefined || idb === undefined) return lineup;
  set(a, idb);
  set(b, ida);
  return next;
}

/** Starters who play outside their natural position (cover). */
export function coverCount(lineup: Lineup, squad: Squadman[], formation: readonly Slot[] = FORMATION_433): number {
  const byId = new Map(squad.map((p) => [p.id, p]));
  return lineup.starters.reduce((n, id, i) => (byId.get(id)?.pos !== formation[i] ? n + 1 : n), 0);
}
