// Placeholder player data. Names and clubs are fictional so the app avoids licensing
// issues until a real data deal exists (see docs/decisions.md).
import type { Candidate } from '@flipkick/domain';

export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Stats { pace: number; shooting: number; passing: number; defending: number; physical: number }

export interface Player extends Candidate {
  name: string;
  nation: { code: string; name: string };
  club: string;
  pos: Position;
  rarity: Rarity;
  stats: Stats;
}

const NATIONS = [
  { code: 'ET', name: 'Ethiopia' }, { code: 'EG', name: 'Egypt' }, { code: 'NG', name: 'Nigeria' },
  { code: 'SN', name: 'Senegal' }, { code: 'GH', name: 'Ghana' }, { code: 'MA', name: 'Morocco' },
  { code: 'BR', name: 'Brazil' }, { code: 'AR', name: 'Argentina' }, { code: 'FR', name: 'France' },
  { code: 'ES', name: 'Spain' }, { code: 'DE', name: 'Germany' }, { code: 'GB', name: 'England' },
];
const CLUBS = ['Northgate FC', 'Riverside United', 'Harbour Town', 'Kingsford Rovers', 'Ashvale City', 'Redmoor Athletic', 'Ironbridge', 'Crestwood', 'Silvermere', 'Oakhaven', 'Bramblefield', 'Stonecross'];
const FIRST = ['Adem', 'Kofi', 'Luca', 'Tomas', 'Samir', 'Diego', 'Yonas', 'Marco', 'Idris', 'Felix', 'Nuno', 'Ravi', 'Ilyas', 'Omar', 'Teo', 'Kenji'];
const LAST = ['Haile', 'Mensah', 'Rossi', 'Varga', 'Nasser', 'Costa', 'Tadesse', 'Brandt', 'Okafor', 'Laurent', 'Silva', 'Demir', 'Berg', 'Adeyemi', 'Lind', 'Sato'];
const POSITIONS: Position[] = ['GK', 'DEF', 'MID', 'FWD'];

function rarityOf(overall: number): Rarity {
  if (overall >= 90) return 'legendary';
  if (overall >= 82) return 'epic';
  if (overall >= 72) return 'rare';
  return 'common';
}

export function makePool(): Player[] {
  return Array.from({ length: 60 }, (_, i) => {
    const overall = 45 + ((i * 37) % 55);
    const pos = POSITIONS[i % 4]!;
    const jitter = (k: number) => Math.max(30, Math.min(99, overall + ((i * (k + 3) * 17) % 21) - 10));
    // Bias stats by position so a striker is quick and a keeper is strong defensively.
    const bias = { GK: [-15, -10, 0, 0, 0], DEF: [0, -15, -5, 10, 5], MID: [0, -5, 10, -5, 0], FWD: [5, 10, -5, -15, 0] }[pos];
    return {
      id: `player-${i + 1}`,
      rating: overall,
      name: `${FIRST[i % FIRST.length]} ${LAST[(i * 5) % LAST.length]}`,
      nation: NATIONS[i % NATIONS.length]!,
      club: CLUBS[(i * 7) % CLUBS.length]!,
      pos,
      rarity: rarityOf(overall),
      stats: {
        pace: Math.min(99, jitter(1) + bias[0]!),
        shooting: Math.min(99, jitter(2) + bias[1]!),
        passing: Math.min(99, jitter(3) + bias[2]!),
        defending: Math.min(99, jitter(4) + bias[3]!),
        physical: Math.min(99, jitter(5) + bias[4]!),
      },
    };
  });
}

export const STAT_LABELS: Record<keyof Stats, string> = {
  pace: 'PAC', shooting: 'SHO', passing: 'PAS', defending: 'DEF', physical: 'PHY',
};

export function flagEmoji(code: string): string {
  return String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)));
}
