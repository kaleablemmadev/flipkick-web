import { NextResponse } from 'next/server';
import {
  FORMATION_PRESETS, formationSlots, planSquad, validateLineup, type FormationName, type Lineup,
} from '@flipkick/domain';
import { makePool } from '@/lib/players';
import { readLineup, readSquad, writeLineup } from '@/lib/store';

export const dynamic = 'force-dynamic';



function isStringArray(v: unknown, max: number): v is string[] {
  return Array.isArray(v) && v.length <= max && v.every((x) => typeof x === 'string' && x.length > 0 && x.length <= 64);
}

// The saved lineup, or null if none yet.
export async function GET() {
  const { userId } = await readSquad();
  return NextResponse.json({ lineup: await readLineup(userId) });
}

// Save a lineup. The server checks it against the squad it dealt, so the client cannot invent players.
export async function PUT(request: Request) {
  const { state, userId } = await readSquad();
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

  const stored = { formation: formation as FormationName, ...lineup };
  const res = NextResponse.json({ ok: true, lineup: stored });
  await writeLineup(userId, stored, res);
  return res;
}
