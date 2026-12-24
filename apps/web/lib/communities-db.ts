import 'server-only';
import { db } from './db';

export const SEASON_ENTRY_POINTS = 100;
export const SEASON_LABEL = 'Season 2026/27';
export const PENDING_THRESHOLD = 100;

// Starter points shrink for second and third communities (decision #1). Later ones get the minimum.
export const STARTER_POINTS = [1000, 500, 250] as const;
export function starterPointsFor(existingMemberships: number): number {
  return STARTER_POINTS[existingMemberships] ?? 100;
}

export interface CommunityView {
  id: string; // slug, used in URLs
  name: string;
  description: string;
  members: number;
  owner: string;
  myPoints: number;
  myRank: number;
  season: string;
  cap: number;
  pending: boolean;
  entered: boolean;
  joined: boolean;
}

interface Row {
  slug: string; name: string; description: string; member_cap: number; owner_name: string;
  members: string; my_points: number | null; entered: boolean | null; my_rank: string | null; joined: boolean;
}

// One query shape for every view: members, owner, and the viewer's wallet and rank.
async function fetchViews(where: string, params: unknown[], viewerId: string | null): Promise<CommunityView[]> {
  const viewerParam = viewerId ? '$1' : 'NULL::uuid';
  const args = viewerId ? [viewerId, ...params] : params;
  const shift = viewerId ? 1 : 0;
  const { rows } = await db().query<Row>(
    `SELECT c.slug, c.name, c.description, c.member_cap, o.display_name AS owner_name,
            (SELECT count(*) FROM community_members m WHERE m.community_id = c.id)::text AS members,
            me.points AS my_points, me.entered_season AS entered, (me.user_id IS NOT NULL) AS joined,
            CASE WHEN me.user_id IS NULL THEN NULL ELSE (
              SELECT (count(*) + 1)::text FROM community_members x
              WHERE x.community_id = c.id AND x.points > me.points) END AS my_rank
     FROM communities c
     JOIN users o ON o.id = c.owner_id
     LEFT JOIN community_members me ON me.community_id = c.id AND me.user_id = ${viewerParam}
     ${where.replace(/\$(\d+)/g, (_, n) => `$${Number(n) + shift}`)}
     ORDER BY c.created_at DESC`,
    args,
  );
  return rows.map((r) => {
    const members = Number(r.members);
    return {
      id: r.slug,
      name: r.name,
      description: r.description,
      members,
      owner: r.owner_name,
      myPoints: r.my_points ?? 0,
      myRank: r.my_rank ? Number(r.my_rank) : 0,
      season: SEASON_LABEL,
      cap: r.member_cap,
      pending: members < PENDING_THRESHOLD,
      entered: Boolean(r.entered),
      joined: Boolean(r.joined),
    };
  });
}

export async function listMyCommunities(userId: string): Promise<CommunityView[]> {
  return fetchViews('WHERE me.user_id IS NOT NULL', [], userId);
}

export async function getCommunity(slug: string, viewerId: string | null): Promise<CommunityView | null> {
  const [found] = await fetchViews('WHERE c.slug = $1', [slug], viewerId);
  return found ?? null;
}

export class CommunityError extends Error {
  constructor(message: string, public readonly status: number) { super(message); }
}

export async function createCommunity(userId: string, input: { name: string; description: string; cap: number; slug: string }): Promise<string> {
  const client = await db().connect();
  try {
    await client.query('BEGIN');
    const { rows: mine } = await client.query<{ count: string }>('SELECT count(*)::text AS count FROM community_members WHERE user_id = $1', [userId]);
    const points = starterPointsFor(Number(mine[0]?.count ?? 0));
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO communities (slug, name, description, owner_id, member_cap) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [input.slug, input.name, input.description, userId, input.cap],
    );
    await client.query('INSERT INTO community_members (community_id, user_id, points) VALUES ($1, $2, $3)', [rows[0]!.id, userId, points]);
    await client.query('COMMIT');
    return input.slug;
  } catch (err) {
    await client.query('ROLLBACK');
    const code = (err as { code?: string }).code;
    if (code === '23505') throw new CommunityError('A community with that name or address already exists.', 409);
    throw err;
  } finally {
    client.release();
  }
}

export async function joinCommunity(userId: string, slug: string): Promise<void> {
  const { rows: found } = await db().query<{ id: string }>('SELECT id FROM communities WHERE slug = $1', [slug]);
  const community = found[0];
  if (!community) throw new CommunityError('Community not found', 404);
  const { rows: mine } = await db().query<{ count: string }>('SELECT count(*)::text AS count FROM community_members WHERE user_id = $1', [userId]);
  const points = starterPointsFor(Number(mine[0]?.count ?? 0));
  await db().query(
    'INSERT INTO community_members (community_id, user_id, points) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
    [community.id, userId, points],
  );
}

/** Pay the season entry fee from this community's wallet. Atomic, and cannot be paid twice. */
export async function enterSeason(userId: string, slug: string): Promise<void> {
  const client = await db().connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query<{ points: number; entered_season: boolean; members: string; community_id: string }>(
      `SELECT me.points, me.entered_season, me.community_id,
              (SELECT count(*)::text FROM community_members x WHERE x.community_id = c.id) AS members
       FROM communities c JOIN community_members me ON me.community_id = c.id AND me.user_id = $2
       WHERE c.slug = $1 FOR UPDATE OF me`,
      [slug, userId],
    );
    const row = rows[0];
    if (!row) throw new CommunityError('Join this community first', 404);
    if (row.entered_season) throw new CommunityError('You are already in this season', 409);
    if (Number(row.members) < PENDING_THRESHOLD) throw new CommunityError('This community starts at 100 members', 409);
    if (row.points < SEASON_ENTRY_POINTS) throw new CommunityError('Not enough points for the season entry', 409);
    await client.query(
      'UPDATE community_members SET points = points - $1, entered_season = true WHERE community_id = $2 AND user_id = $3',
      [SEASON_ENTRY_POINTS, row.community_id, userId],
    );
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/** Turn a name into a URL slug, e.g. "Harbour Rookies" -> "harbour-rookies". */
export function slugFor(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}
