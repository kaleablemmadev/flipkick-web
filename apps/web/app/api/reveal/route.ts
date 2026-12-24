import { randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';
import { planSquad, REVEAL_BATCH, SQUAD_SIZE } from '@flipkick/domain';
import { makePool } from '@/lib/players';
import { readSquad, writeSquad } from '@/lib/store';
import type { SquadState } from '@/lib/squad-session';

export const dynamic = 'force-dynamic';

// The full, ordered draw for a seed. Same seed always gives the same squad.
const drawFor = (seed: number) => planSquad(makePool(), seed);

// Current squad, so the page can restore it after a refresh.
export async function GET() {
  const { state } = await readSquad();
  if (!state) return NextResponse.json({ dealt: 0, total: SQUAD_SIZE, cards: [] });
  return NextResponse.json({ dealt: state.dealt, total: SQUAD_SIZE, cards: drawFor(state.seed).slice(0, state.dealt) });
}

// Deal the next pack. There is no reset: a squad is fixed once its seed is issued.
export async function POST() {
  const { state: existing, userId } = await readSquad();
  const state: SquadState = existing ?? { seed: randomInt(1, 2 ** 31 - 1), dealt: 0 };
  if (state.dealt >= SQUAD_SIZE) return NextResponse.json({ error: 'Squad is complete' }, { status: 409 });

  const cards = drawFor(state.seed).slice(state.dealt, state.dealt + REVEAL_BATCH);
  const next: SquadState = { seed: state.seed, dealt: state.dealt + cards.length };
  const res = NextResponse.json({ dealt: next.dealt, total: SQUAD_SIZE, cards });
  await writeSquad(userId, next, res);
  return res;
}
