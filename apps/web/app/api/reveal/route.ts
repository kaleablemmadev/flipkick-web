import { randomInt } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { planSquad, REVEAL_BATCH, SQUAD_SIZE } from '@flipkick/domain';
import { makePool } from '@/lib/players';
import { COOKIE, decodeState, encodeState, type SquadState } from '@/lib/squad-session';

export const dynamic = 'force-dynamic';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 90,
};

// The full, ordered draw for a seed. Same seed always gives the same squad.
function drawFor(seed: number) {
  return planSquad(makePool(), seed);
}

async function currentState(): Promise<SquadState | null> {
  const jar = await cookies();
  return decodeState(jar.get(COOKIE)?.value);
}

// Current squad so the page can restore it after a refresh.
export async function GET() {
  const state = await currentState();
  if (!state) return NextResponse.json({ dealt: 0, total: SQUAD_SIZE, cards: [] });
  return NextResponse.json({
    dealt: state.dealt,
    total: SQUAD_SIZE,
    cards: drawFor(state.seed).slice(0, state.dealt),
  });
}

// Deal the next pack. There is no reset: a squad is fixed once its seed is issued.
export async function POST() {
  const existing = await currentState();
  const state: SquadState = existing ?? { seed: randomInt(1, 2 ** 31 - 1), dealt: 0 };
  if (state.dealt >= SQUAD_SIZE) {
    return NextResponse.json({ error: 'Squad is complete' }, { status: 409 });
  }

  const plan = drawFor(state.seed);
  const cards = plan.slice(state.dealt, state.dealt + REVEAL_BATCH);
  const next: SquadState = { seed: state.seed, dealt: state.dealt + cards.length };

  const res = NextResponse.json({ dealt: next.dealt, total: SQUAD_SIZE, cards });
  res.cookies.set(COOKIE, encodeState(next), cookieOptions);
  return res;
}
