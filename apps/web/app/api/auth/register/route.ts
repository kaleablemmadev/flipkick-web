import { NextResponse } from 'next/server';
import { createSession, hashPassword, SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { readSquad, writeSquad } from '@/lib/store';

export const dynamic = 'force-dynamic';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown; displayName?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';

  if (!EMAIL.test(email) || email.length > 254) return NextResponse.json({ error: 'Enter a valid email' }, { status: 400 });
  if (password.length < 8 || password.length > 200) return NextResponse.json({ error: 'Password needs 8 or more characters' }, { status: 400 });
  if (displayName.length < 2 || displayName.length > 24) return NextResponse.json({ error: 'Name needs 2 to 24 characters' }, { status: 400 });

  const hash = await hashPassword(password);
  let userId: string;
  try {
    const { rows } = await db().query<{ id: string }>(
      'INSERT INTO users (email, display_name, password_hash) VALUES ($1, $2, $3) RETURNING id',
      [email, displayName, hash],
    );
    userId = rows[0]!.id;
  } catch (err) {
    if ((err as { code?: string }).code === '23505') return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 });
    throw err;
  }

  // A guest squad built before signing up moves into the new account.
  const guest = await readSquad();
  const res = NextResponse.json({ user: { email, displayName } }, { status: 201 });
  if (guest.state && guest.userId === null) await writeSquad(userId, guest.state, res);
  const { token } = await createSession(userId);
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return res;
}
