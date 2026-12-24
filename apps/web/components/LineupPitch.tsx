'use client';

import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { coverCount, FORMATION_433, pickBestXI, swapLocations, type Lineup, type Location } from '@flipkick/domain';
import type { Player } from '../lib/players';

// Pitch coordinates (percent) for each of the 11 starting slots in a 4-3-3.
const COORDS: { x: number; y: number }[] = [
  { x: 50, y: 88 },
  { x: 14, y: 68 }, { x: 38, y: 72 }, { x: 62, y: 72 }, { x: 86, y: 68 },
  { x: 24, y: 46 }, { x: 50, y: 50 }, { x: 76, y: 46 },
  { x: 18, y: 20 }, { x: 50, y: 14 }, { x: 82, y: 20 },
];

export default function LineupPitch({ squad }: { squad: Player[] }) {
  const initial = useMemo(() => pickBestXI(squad), [squad]);
  const [lineup, setLineup] = useState<Lineup>(initial);
  const [selected, setSelected] = useState<Location | null>(null);
  const byId = useMemo(() => new Map(squad.map((p) => [p.id, p])), [squad]);
  const covers = coverCount(lineup, squad);

  const tap = (loc: Location) => {
    if (!selected) return setSelected(loc);
    if (selected.kind === loc.kind && selected.index === loc.index) return setSelected(null);
    setLineup((l) => swapLocations(l, selected, loc));
    setSelected(null);
  };

  const reset = () => { setLineup(initial); setSelected(null); };

  const isSel = (loc: Location) => selected?.kind === loc.kind && selected.index === loc.index;

  return (
    <section className="lineup">
      <div className="lineup-head">
        <h2>Your lineup</h2>
        <span className="formation">4-3-3</span>
        <button className="skip" onClick={reset}>Reset best XI</button>
      </div>
      <p className="hint">{selected ? 'Tap another player to swap' : 'Tap a player, then another to swap them'}</p>

      <div className="pitch" aria-label="Starting lineup pitch">
        <svg className="pitch-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <rect x="2" y="2" width="96" height="96" rx="2" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth=".4" />
          <line x1="2" y1="50" x2="98" y2="50" stroke="rgba(255,255,255,.35)" strokeWidth=".4" />
          <circle cx="50" cy="50" r="9" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth=".4" />
          <rect x="30" y="2" width="40" height="14" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth=".4" />
          <rect x="30" y="84" width="40" height="14" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth=".4" />
        </svg>
        {lineup.starters.map((id, i) => {
          const p = byId.get(id);
          if (!p) return null;
          const off = p.pos !== FORMATION_433[i];
          const loc: Location = { kind: 'start', index: i };
          return (
            <motion.button
              key={`s-${i}`}
              layout
              className={`pmark rarity-${p.rarity} ${isSel(loc) ? 'sel' : ''} ${off ? 'off' : ''}`}
              style={{ left: `${COORDS[i]!.x}%`, top: `${COORDS[i]!.y}%` }}
              onClick={() => tap(loc)}
              aria-label={`${p.name}, ${p.pos} ${p.rating}${off ? ', out of position' : ''}`}
            >
              <span className="pm-ovr">{p.rating}</span>
              <span className="pm-name">{p.name.split(' ').slice(-1)[0]}</span>
              <span className="pm-pos">{p.pos}{off ? ' ⚠' : ''}</span>
            </motion.button>
          );
        })}
      </div>

      <div className="bench">
        <h3>Bench</h3>
        <div className="bench-row">
          {lineup.bench.map((id, i) => {
            const p = byId.get(id);
            if (!p) return null;
            const loc: Location = { kind: 'bench', index: i };
            return (
              <button key={`b-${id}`} className={`chip rarity-${p.rarity} ${isSel(loc) ? 'sel' : ''}`} onClick={() => tap(loc)}>
                <b>{p.rating}</b> {p.name.split(' ').slice(-1)[0]} <small>{p.pos}</small>
              </button>
            );
          })}
        </div>
      </div>

      <p className="cover-note">
        {covers === 0 ? 'Everyone is playing their natural position.' : `${covers} out of position: each costs -2 points.`}
      </p>
    </section>
  );
}
