'use client';

import { motion, type PanInfo } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  coverCount, formationCoords, formationSlots, FORMATION_PRESETS, pickBestXI, swapLocations,
  type FormationName, type Lineup, type Location,
} from '@flipkick/domain';
import type { Player } from '../lib/players';

const KEY = 'flipkick.lineup';

interface Saved { formation: FormationName; starters: string[]; bench: string[] }

export default function LineupPitch({ squad }: { squad: Player[] }) {
  const [formation, setFormation] = useState<FormationName>('4-3-3');
  const slots = useMemo(() => formationSlots(formation), [formation]);
  const coords = useMemo(() => formationCoords(formation), [formation]);
  const byId = useMemo(() => new Map(squad.map((p) => [p.id, p])), [squad]);
  const [lineup, setLineup] = useState<Lineup>(() => pickBestXI(squad, slots));
  const [selected, setSelected] = useState<Location | null>(null);
  const [saved, setSaved] = useState<'idle' | 'saved'>('idle');
  const pitchRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const focusAfterMove = useRef<string | null>(null);

  // Keep keyboard focus on the moved player after an arrow-key move.
  useEffect(() => {
    const id = focusAfterMove.current;
    if (!id) return;
    focusAfterMove.current = null;
    pitchRef.current?.querySelector<HTMLButtonElement>(`[data-pid="${id}"]`)?.focus();
  }, [lineup]);

  // Arrow keys move the picked-up starter toward the nearest slot in that direction.
  const moveWithKeys = (i: number, key: string) => {
    const dirs: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const dir = dirs[key];
    if (!dir) return;
    const from = coords[i];
    if (!from) return;
    let best = -1;
    let bestDist = Infinity;
    coords.forEach((c, j) => {
      if (j === i) return;
      const dx = c.x - from.x;
      const dy = c.y - from.y;
      const along = dx * dir[0] + dy * dir[1];
      if (along <= 0) return;
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist) { bestDist = dist; best = j; }
    });
    if (best < 0) return;
    const target: Location = { kind: 'start', index: best };
    const pid = lineup.starters[i];
    swap({ kind: 'start', index: i }, target);
    setSelected(target);
    if (pid) focusAfterMove.current = pid;
  };

  // Restore a saved lineup when this squad first appears.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as Saved;
      const ids = new Set(squad.map((p) => p.id));
      const valid = data.starters.length === 11 && data.starters.every((id) => ids.has(id));
      if (valid && FORMATION_PRESETS.includes(data.formation)) {
        setFormation(data.formation);
        setLineup({ starters: data.starters, bench: squad.map((p) => p.id).filter((id) => !data.starters.includes(id)) });
      }
    } catch {
      // ignore a corrupt saved lineup
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeFormation = (f: FormationName) => {
    setFormation(f);
    setLineup(pickBestXI(squad, formationSlots(f)));
    setSelected(null);
    setSaved('idle');
  };

  const bestXI = () => { setLineup(pickBestXI(squad, slots)); setSelected(null); setSaved('idle'); };

  const swap = (a: Location, b: Location) => {
    setLineup((l) => swapLocations(l, a, b));
    setSaved('idle');
  };

  const tap = (loc: Location) => {
    if (dragging.current) return;
    if (!selected) return setSelected(loc);
    if (selected.kind === loc.kind && selected.index === loc.index) return setSelected(null);
    swap(selected, loc);
    setSelected(null);
  };

  // Drop a dragged starter onto the nearest slot on the pitch.
  const drop = (index: number, info: PanInfo) => {
    const rect = pitchRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((info.point.x - rect.left) / rect.width) * 100;
    const py = ((info.point.y - rect.top) / rect.height) * 100;
    let best = -1;
    let bestDist = Infinity;
    coords.forEach((c, i) => {
      const d = (c.x - px) ** 2 + (c.y - py) ** 2;
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (best >= 0 && best !== index && bestDist < 900) swap({ kind: 'start', index }, { kind: 'start', index: best });
  };

  const covers = coverCount(lineup, squad, slots);
  const rating = Math.round(lineup.starters.reduce((s, id) => s + (byId.get(id)?.rating ?? 0), 0) / 11);
  const isSel = (loc: Location) => selected?.kind === loc.kind && selected.index === loc.index;

  const save = () => {
    try {
      const data: Saved = { formation, starters: lineup.starters, bench: lineup.bench };
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // storage unavailable: the lineup still works for this visit
    }
    setSaved('saved');
  };

  return (
    <section className="lineup">
      <div className="lineup-head">
        <h2>Your lineup</h2>
        <div className="team-rating" aria-label={`Team rating ${rating}`}><span>Team</span><b>{rating}</b></div>
      </div>

      <div className="formations" role="radiogroup" aria-label="Formation">
        {FORMATION_PRESETS.map((f) => (
          <button key={f} role="radio" aria-checked={formation === f} className={`fchip ${formation === f ? 'on' : ''}`} onClick={() => changeFormation(f)}>
            {f}
          </button>
        ))}
      </div>

      <p className="hint">Drag a player onto another spot, or tap two players to swap.</p>

      <div className="pitch" ref={pitchRef} aria-label={`Starting lineup, formation ${formation}`}>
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
          const off = p.pos !== slots[i];
          const loc: Location = { kind: 'start', index: i };
          return (
            <motion.button
              key={`${formation}-${id}`}
              layout
              drag
              dragMomentum={false}
              dragSnapToOrigin
              whileDrag={{ scale: 1.12, zIndex: 5 }}
              onDragStart={() => { dragging.current = true; }}
              onDragEnd={(_, info) => { drop(i, info); setTimeout(() => { dragging.current = false; }, 0); }}
              className={`pmark rarity-${p.rarity} ${isSel(loc) ? 'sel' : ''} ${off ? 'off' : ''}`}
              style={{ left: `${coords[i]!.x}%`, top: `${coords[i]!.y}%` }}
              onClick={() => tap(loc)}
              onKeyDown={(e) => {
                if (isSel(loc) && e.key.startsWith('Arrow')) { e.preventDefault(); moveWithKeys(i, e.key); }
              }}
              data-pid={id}
              aria-pressed={isSel(loc)}
              aria-label={`${p.name}, ${p.pos} ${p.rating}${off ? ', out of position' : ''}${isSel(loc) ? '. Picked up: use arrow keys to move, Enter to drop' : ''}`}
            >
              <span className="pm-ovr">{p.rating}</span>
              <span className="pm-name">{p.name.split(' ').slice(-1)[0]}</span>
              <span className="pm-pos">{p.pos}{off ? ' ⚠' : ''}</span>
            </motion.button>
          );
        })}
      </div>

      <div className="lineup-actions">
        <p className="pitch-hint muted">Tap or press Enter on a player to pick them up, then tap or use arrow keys to move them.</p>
        <button className="skip" onClick={bestXI}>Best XI for {formation}</button>
        <button className="btn primary small" onClick={save}>{saved === 'saved' ? 'Saved ✓' : 'Save lineup'}</button>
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
