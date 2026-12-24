// Formations as strings like "4-3-3" or "4-2-3-1". Each formation has 11 slots:
// one GK, then defender count, then one or more midfield lines, then forwards.
import type { Slot } from './lineup';

export const FORMATION_PRESETS = ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '3-4-3', '5-3-2', '4-5-1'] as const;
export type FormationName = (typeof FORMATION_PRESETS)[number];

export function parseFormation(name: string): number[] {
  const parts = name.split('-').map((n) => Number(n));
  if (parts.length < 3 || parts.some((n) => !Number.isInteger(n) || n < 1)) {
    throw new Error(`Invalid formation: ${name}`);
  }
  if (parts.reduce((a, b) => a + b, 0) !== 10) throw new Error(`Formation must total 10 outfield players: ${name}`);
  return parts;
}

/** Slot positions in starting order: GK, defenders, midfield lines (back to front), forwards. */
export function formationSlots(name: string): Slot[] {
  const parts = parseFormation(name);
  const defs = parts[0]!;
  const fwds = parts[parts.length - 1]!;
  const mids = parts.slice(1, -1);
  return [
    'GK',
    ...Array<Slot>(defs).fill('DEF'),
    ...mids.flatMap((n) => Array<Slot>(n).fill('MID')),
    ...Array<Slot>(fwds).fill('FWD'),
  ];
}

/** Pitch coordinates (percent, top-left origin) for each slot, in the same order as formationSlots. */
export function formationCoords(name: string): { x: number; y: number }[] {
  const lines = [1, ...parseFormation(name)];
  const top = 14;
  const bottom = 88;
  const coords: { x: number; y: number }[] = [];
  lines.forEach((count, line) => {
    const y = bottom - (line * (bottom - top)) / (lines.length - 1);
    for (let j = 0; j < count; j++) coords.push({ x: (100 * (j + 1)) / (count + 1), y });
  });
  return coords;
}
