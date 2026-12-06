// Scoring for challenge battles. Pure: used by the end-of-battle report and the headless harness.

import { ORC, NIGHT } from './config.js';

/** The medals, best first: a win scoring at least `min` earns it (bronze: any win). A loss earns none. */
export const MEDALS = [
  { key: 'gold', name: 'Gold', min: 850 },
  { key: 'silver', name: 'Silver', min: 650 },
  { key: 'bronze', name: 'Bronze', min: 0 },
];
/**
 * The most each line of a score is worth (the tutorial's last lesson and Help read them from here). A win: victory,
 * defenders alive, gate intact, wall held, requisition unspent (in full at UNSPENT_FULL of the budget left) and the
 * horde routed before dawn. A loss: time held and attackers killed.
 */
export const POINTS = { victory: 400, alive: 300, gate: 100, wall: 100, unspent: 100, routed: 50, held: 200, killed: 100 };
export const UNSPENT_FULL = 0.25;

/**
 * Score a finished battle.  `req`: { budget, spent } in requisition points (optional).
 * Any win outscores any loss. Returns { total, medal, lines: [[label, points, detail]] }.
 */
export function scoreBattle(sim, req) {
  const r = sim.result, st = sim.stats;
  if (!r) return null;
  const lines = [];
  const add = (label, pts, detail) => { lines.push([label, Math.round(pts), detail]); };
  const dawn = sim.opt.dawn > 0 ? sim.opt.dawn : NIGHT;
  if (r.win) {
    const all = sim.defTotal;
    const surv = all > 0 ? Math.min(1, sim.defCombat / all) : 0;
    add('Victory', POINTS.victory, '');
    add('Defenders alive', POINTS.alive * surv, `${Math.round(surv * 100)}% of the garrison`);
    const gate = !sim.segs[sim.map.GATE].breached;
    add('Gate intact', gate ? POINTS.gate : 0, gate ? '' : 'breached');
    // the Deeping Wall: held all night and never breached, or held for part of the night before it was given up
    const wallBr = sim.segs.filter((s) => s.kind === 'wall' && s.breached).length, wall = !wallBr, gaveT = st.wallGivenT ?? -1;
    const held = gaveT < 0 ? 1 : Math.min(1, gaveT / Math.max(1, Math.min(dawn, r.time)));
    const mmss = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    add('Wall held', wall ? POINTS.wall * held : 0, !wall ? `${wallBr} section${wallBr === 1 ? '' : 's'} breached` : gaveT >= 0 ? `given up at ${mmss(gaveT)}` : '');
    if (req && req.budget > 0) {
      const un = Math.max(0, 1 - req.spent / req.budget);
      add('Requisition unspent', POINTS.unspent * Math.min(1, un / UNSPENT_FULL), `${Math.round(un * 100)}% of the budget`);
    }
    const broke = sim.opt.dawn > 0 && r.time < sim.opt.dawn - 1;
    add('Horde routed before dawn', broke ? POINTS.routed : 0, broke ? '' : 'dawn came first');
  } else {
    add('Time held', POINTS.held * Math.min(1, r.time / dawn), `${Math.round(Math.min(1, r.time / dawn) * 100)}% of the night`);
    const killed = sim.initial[ORC] > 0 ? Math.max(0, 1 - (sim.count[ORC] + st.fled) / sim.initial[ORC]) : 0;
    add('Attackers killed', POINTS.killed * killed, `${Math.round(killed * 100)}% of the horde`);
  }
  const total = lines.reduce((a, l) => a + l[1], 0);
  const medal = r.win ? MEDALS.find((m) => total >= m.min) : null;
  return { total, medal, lines };
}
