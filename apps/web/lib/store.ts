import 'server-only';
import { cookies } from 'next/headers';
import { db } from './db';
import { currentUser } from './auth';
import { COOKIE, decodeState, encodeState, LINEUP_COOKIE, type SquadState } from './squad-session';
import { decodeSigned, encodeSigned } from './squad-session';

export interface StoredLineup { formation: string; starters: string[]; bench: string[] }

export const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 90,
};

/** Squad state for this request: the account if signed in, otherwise the guest cookie. */
export async function readSquad(): Promise<{ state: SquadState | null; userId: string | null }> {
  const user = await currentUser();
  if (user) {
    const { rows } = await db().query<{ seed: number; dealt: number }>('SELECT seed, dealt FROM squads WHERE user_id = $1', [user.id]);
    return { state: rows[0] ?? null, userId: user.id };
  }
  const jar = await cookies();
  return { state: decodeState(jar.get(COOKIE)?.value), userId: null };
}

/** Store squad state. Accounts write to the database; guests get a signed cookie on the response. */
export async function writeSquad(userId: string | null, state: SquadState, res: { cookies: { set: (n: string, v: string, o: object) => void } }) {
  if (userId) {
    await db().query(
      `INSERT INTO squads (user_id, seed, dealt) VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE SET dealt = EXCLUDED.dealt, updated_at = now()`,
      [userId, state.seed, state.dealt],
    );
  } else {
    res.cookies.set(COOKIE, encodeState(state), cookieOpts);
  }
}

export async function readLineup(userId: string | null): Promise<StoredLineup | null> {
  if (userId) {
    const { rows } = await db().query<{ formation: string; starters: string[]; bench: string[] }>(
      'SELECT formation, starters, bench FROM lineups WHERE user_id = $1', [userId],
    );
    return rows[0] ?? null;
  }
  const jar = await cookies();
  return decodeSigned<StoredLineup>(jar.get(LINEUP_COOKIE)?.value);
}

export async function writeLineup(userId: string | null, lineup: StoredLineup, res: { cookies: { set: (n: string, v: string, o: object) => void } }) {
  if (userId) {
    await db().query(
      `INSERT INTO lineups (user_id, formation, starters, bench) VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id) DO UPDATE SET formation = EXCLUDED.formation, starters = EXCLUDED.starters, bench = EXCLUDED.bench, updated_at = now()`,
      [userId, lineup.formation, JSON.stringify(lineup.starters), JSON.stringify(lineup.bench)],
    );
  } else {
    res.cookies.set(LINEUP_COOKIE, encodeSigned(lineup), cookieOpts);
  }
}
