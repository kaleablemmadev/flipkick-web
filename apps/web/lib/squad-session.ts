// Server-only: the squad seed lives in a signed, HTTP-only cookie.
// The browser can read what it is dealt but cannot choose or reroll it.
import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'fk_squad';

export interface SquadState {
  seed: number; // drives the whole 22-player draw
  dealt: number; // how many cards have been dealt so far
}

const DEV_FALLBACK = 'dev-only-insecure-secret-change-me';

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set (32+ characters) in production');
  }
  return DEV_FALLBACK;
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

/** Sign any JSON value. Used for the squad and lineup cookies. */
export function encodeSigned(value: unknown): string {
  const payload = Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function decodeSigned<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export function encodeState(state: SquadState): string {
  return encodeSigned(state);
}

export function decodeState(token: string | undefined): SquadState | null {
  const data = decodeSigned<SquadState>(token);
  if (!data || !Number.isInteger(data.seed) || !Number.isInteger(data.dealt)) return null;
  if (data.dealt < 0 || data.dealt > 22) return null;
  return data;
}

export const LINEUP_COOKIE = 'fk_lineup';
