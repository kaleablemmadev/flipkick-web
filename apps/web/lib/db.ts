import 'server-only';
import { Pool } from 'pg';

// One pool per server process. Serverless hosts reuse it between warm invocations.
const globalForDb = globalThis as unknown as { __fkPool?: Pool };

export function db(): Pool {
  if (!globalForDb.__fkPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    globalForDb.__fkPool = new Pool({ connectionString: url, max: 5 });
  }
  return globalForDb.__fkPool;
}
