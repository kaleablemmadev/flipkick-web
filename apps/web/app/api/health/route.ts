import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Operations check: is the database reachable and are the migrations applied?
// Reports counts and states only, never connection strings or errors that could leak them.
export async function GET() {
  const checks: Record<string, 'ok' | 'error'> = {};
  let migrations = 0;
  try {
    await db().query('SELECT 1');
    checks.database = 'ok';
  } catch {
    checks.database = 'error';
  }
  if (checks.database === 'ok') {
    try {
      const { rows } = await db().query<{ count: string }>('SELECT count(*)::text AS count FROM schema_migrations');
      migrations = Number(rows[0]?.count ?? 0);
      checks.migrations = migrations > 0 ? 'ok' : 'error';
    } catch {
      checks.migrations = 'error';
    }
  }
  const healthy = Object.values(checks).every((v) => v === 'ok');
  return NextResponse.json(
    { status: healthy ? 'ok' : 'degraded', checks, migrationsApplied: migrations },
    { status: healthy ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}
