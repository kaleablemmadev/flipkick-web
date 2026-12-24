// 3-at-a-time player reveal until a squad reaches 22 (docs/decisions.md #11).
// Each reveal guarantees one strong player plus two random picks.
export interface Candidate {
  id: string;
  rating: number; // 0-100, higher is stronger
}

export const SQUAD_SIZE = 22;
export const REVEAL_BATCH = 3;

/** Deterministic PRNG (mulberry32) so reveals can be replayed and tested. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Draw one batch of up to 3 players from the pool: the strongest remaining
 * candidate, plus two picked at random from the rest. Returns the batch and
 * the remaining pool.
 */
export function drawBatch(pool: Candidate[], rand: () => number): { batch: Candidate[]; rest: Candidate[] } {
  if (pool.length === 0) return { batch: [], rest: [] };
  const sorted = [...pool].sort((a, b) => b.rating - a.rating);
  const strong = sorted[0]!;
  const others = sorted.slice(1);
  const picks: Candidate[] = [strong];
  for (let i = 0; i < REVEAL_BATCH - 1 && others.length > 0; i++) {
    const idx = Math.floor(rand() * others.length);
    picks.push(others.splice(idx, 1)[0]!);
  }
  return { batch: picks, rest: others };
}

/** Reveal a full squad of up to 22 players in batches. */
export function revealSquad(pool: Candidate[], seed: number): Candidate[][] {
  const rand = seededRandom(seed);
  let remaining = [...pool];
  const batches: Candidate[][] = [];
  let drawn = 0;
  while (remaining.length > 0 && drawn < SQUAD_SIZE) {
    const { batch: full, rest } = drawBatch(remaining, rand);
    const batch = full.slice(0, SQUAD_SIZE - drawn);
    batches.push(batch);
    drawn += batch.length;
    remaining = rest;
  }
  return batches;
}
