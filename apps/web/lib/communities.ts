// Community data. Mock for now; created communities are kept in localStorage so the flow feels real.
import { tierForMembers, TIERS, type TierName } from '@flipkick/domain';

export interface Community {
  id: string;
  name: string;
  description: string;
  members: number;
  owner: string;
  myPoints: number;
  myRank: number;
  season: string;
  cap: number;
  pending: boolean;
  entered?: boolean;
  joined?: boolean;
}

export const SEED: Community[] = [
  { id: 'northgate-kings', name: 'Northgate Kings', description: 'Weekly banter, sharp lineups, no mercy.', members: 612, owner: 'Adem', myPoints: 214, myRank: 37, season: 'Matchweek 18', cap: 1000, pending: false },
  { id: 'riverside-ballers', name: 'Riverside Ballers', description: 'Friends league from Addis. Everyone trades.', members: 148, owner: 'Kofi', myPoints: 98, myRank: 12, season: 'Matchweek 18', cap: 250, pending: false },
  { id: 'harbour-rookies', name: 'Harbour Rookies', description: 'New to the game? Start here.', members: 43, owner: 'Luca', myPoints: 0, myRank: 0, season: 'Starts at 100 members', cap: 100, pending: true },
];

export const STORAGE_KEY = 'flipkick.communities';

export function loadCommunities(): Community[] {
  if (typeof window === 'undefined') return SEED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Community[]) : SEED;
  } catch {
    return SEED;
  }
}

export function saveCommunities(list: Community[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // storage unavailable (private mode): the community still works for this visit
  }
}

export function tierOf(c: Community): TierName {
  return tierForMembers(c.members);
}

/** Next tier and how many members away it is. Null at the top tier. */
export function nextTier(members: number): { name: TierName; needed: number } | null {
  const next = TIERS.find((t) => t.minMembers > members);
  return next ? { name: next.name, needed: next.minMembers - members } : null;
}

export function slugify(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'community';
}
