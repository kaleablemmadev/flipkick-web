import { NextResponse } from 'next/server';
import { createSession, SESSION_COOKIE, sessionCookieOptions, verifyPassword } from '@/lib/auth';
import { db } from '@/lib/db';
import { readSquad, writeSquad } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  const { rows } = await db().query<{ id: string; display_name: string; password_hash: string }>(
    'SELECT id, display_name, password_hash FROM users WHERE email = $1', [email],
  );
  const user = rows[0];
  // Same message for unknown email and wrong password, so accounts cannot be discovered.
  const ok = user ? await verifyPassword(password, user.password_hash) : false;
  if (!user || !ok) return NextResponse.json({ error: 'Email or password is wrong' }, { status: 401 });

  const res = NextResponse.json({ user: { email, displayName: user.display_name } });
  const guest = await readSquad();
  // Adopt a guest squad only if the account has none, so signing in never overwrites progress.
  if (guest.state && guest.userId === null) {
    const { rows: existing } = await db().query('SELECT 1 FROM squads WHERE user_id = $1', [user.id]);
    if (existing.length === 0) await writeSquad(user.id, guest.state, res);
  }
  const { token } = await createSession(user.id);
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return res;
}
