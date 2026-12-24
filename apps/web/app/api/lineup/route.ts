import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  FORMATION_PRESETS, formationSlots, planSquad, validateLineup, type FormationName, type Lineup,
} from '@flipkick/domain';
import { makePool } from '@/lib/players';
import { COOKIE, decodeSigned, decodeState, encodeSigned, LINEUP_COOKIE, type SquadState } from '@/lib/squad-session';

export const dynamic = 'force-dynamic';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 90,
};

interface StoredLineup extends Lineup { formation: FormationName }

function isStringArray(v: unknown, max: number): v is string[] {
  return Array.isArray(v) && v.length <= max && v.every((x) => typeof x === 'string' && x.length > 0 && x.length <= 64);
}

// The saved lineup, or null if none yet.
export async function GET() {
  const jar = await cookies();
  const saved = decodeSigned<StoredLineup>(jar.get(LINEUP_COOKIE)?.value);
  return NextResponse.json({ lineup: saved ?? null });
}

// Save a lineup. The server checks it against the squad it dealt, so the client cannot invent players.
export async function PUT(request: Request) {
  const jar = await cookies();
  const state: SquadState | null = decodeState(jar.get(COOKIE)?.value);
  if (!state || state.dealt < 22) {
    return NextResponse.json({ error: 'Complete your squad first' }, { status: 409 });
  }

  let body: { formation?: unknown; starters?: unknown; bench?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const formation = body.formation;
  if (typeof formation !== 'string' || !(FORMATION_PRESETS as readonly string[]).includes(formation)) {
    return NextResponse.json({ error: 'Unknown formation' }, { status: 400 });
  }
  if (!isStringArray(body.starters, 11) || !isStringArray(body.bench, 22)) {
    return NextResponse.json({ error: 'Invalid lineup' }, { status: 400 });
  }

  // Rebuild the squad from the signed seed; the client's copy is never trusted.
  const squad = planSquad(makePool(), state.seed);
  const lineup: Lineup = { starters: body.starters, bench: body.bench };
  const check = validateLineup(squad, lineup, formationSlots(formation));
  if (!check.ok) return NextResponse.json({ error: check.reason }, { status: 400 });

  const stored: StoredLineup = { formation: formation as FormationName, ...lineup };
  const res = NextResponse.json({ ok: true, lineup: stored });
  res.cookies.set(LINEUP_COOKIE, encodeSigned(stored), cookieOptions);
  return res;
}
