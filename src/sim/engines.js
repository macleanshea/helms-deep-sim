// Crewed siege engines. Mixed into Sim.prototype.
//
// A ladder, ram, siege tower or catapult is timber: small arms cannot
// hurt it and it cannot move itself. Uruk-hai (and trolls, for the heavy engines) nearby are
// drafted into its crew, take a place beside it and walk it forward. Its pace follows how much
// of a crew it has; with too few it is set down where it stands until more hands arrive, which
// may be a later wave. Carriers are ordinary soldiers: they can be shot, pinned and routed, and
// marksmen pick them out.
//
// Also here: defenders throwing a raised ladder back off the wall.

import { CELL, GW, DT, STEP, ORC, UNITS, U, R, C, T, SHIELD_PACE } from '../config.js';
import { S_MOVE, S_WAIT, S_DONE, S_FLEE, LADDER_TIME, LASHED_TIME, LOSS_CELL as OCS, LOSS_W as OW, LOSS_H as OH, DEF_CELL as DCS, DEF_W as DW, DEF_H as DH, FINE_CELL as FINE, FINE_W as FW, FINE_H as FH } from './sim.js';

import { LASHED_GAP } from './lashed.js';
import { G_ROUT } from './morale.js';

// Hands are drawn from within 45 m of the engine, all round. The scan covers every attacker cell the circle touches (worked out from the
// radius and the cell size, so it stays right if either changes) and then keeps only the men inside the circle who can walk straight to it.
const DRAFT_R = 45, DRAFT_R2 = DRAFT_R * DRAFT_R;

export const engineMethods = {
  /** Start of a tick: last tick's roll-call becomes each engine's crew strength. */
  _crewTick() {
    const { crewAcc, crewPts, haveAcc, crewHave, slotAcc, slotMask } = this;
    for (const e of this.engines) { crewPts[e] = crewAcc[e]; crewAcc[e] = 0; crewHave[e] = haveAcc[e]; haveAcc[e] = 0; slotMask[e] = slotAcc[e]; slotAcc[e] = 0; }
  },

  /**
   * How fast engine i can move this tick (0: set down). Also keeps its crew topped up.
   * eEver bits: 1 has had a working crew, 2 counted as dropped, 4 has had a full crew.
   */
  _engineSpeed(i, d, speed) {
    const st = this.state[i];
    if (st === S_DONE || st === S_FLEE) return 0;
    const cr = d.crew, pts = this.crewPts[i];
    if ((this.tick + i) % 10 === 0 && this.crewHave[i] < cr.need) this._draft(i, d);
    if (pts < cr.min) {
      if (this.eIdle[i] === 0) this.eIdle[i] = this.time;
      else if ((this.eEver[i] & 3) === 1 && this.time - this.eIdle[i] > 5) { this.eEver[i] |= 2; this.stats.dropped++; }
      return 0;
    }
    if (this.eEver[i] & 2) { this.eEver[i] &= ~2; this.stats.recovered++; }
    this.eEver[i] |= pts >= cr.need ? 5 : 1; this.eIdle[i] = 0;
    if (this.time < this.eHalt[i]) return 0;
    let v = speed * Math.min(1, pts / cr.need);
    // carried among locked shields, it keeps to their pace; the ladders make a run for it over the last stretch
    const rush = d.role === R.LADDER && this._fortDist(this.x[i], this.y[i]) < 250;
    if (this.stuck[i]) { this.stuck[i]--; const pace = UNITS[U.uruk].speed * SHIELD_PACE; if (v > pace && !rush) v = pace; }
    return v;
  },

  /**
   * Find hands for engine e among the troops standing or marching within DRAFT_R of it. At most two are called over each time: the nearest,
   * a troll counting as nearer than he stands. Ties go to the lower unit index, so the choice is the same whatever order the cells
   * and their lists are read in.
   */
  _draft(e, d) {
    if (this.time < this.eNoDraft[e]) return;
    const cr = d.crew, x = this.x[e], y = this.y[e];
    const x0 = Math.max(0, ((x - DRAFT_R) / OCS) | 0), x1 = Math.min(OW - 1, ((x + DRAFT_R) / OCS) | 0);
    const y0 = Math.max(0, ((y - DRAFT_R) / OCS) | 0), y1 = Math.min(OH - 1, ((y + DRAFT_R) / OCS) | 0);
    const uruk = U.uruk, troll = U.troll;
    let b1 = -1, s1 = 1e12, b2 = -1, s2 = 1e12, avail = 0;
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
      for (let j = this.ocHead[yy * OW + xx]; j >= 0; j = this.cnext[j]) {
        const ty = this.type[j];
        if (ty !== uruk && !(cr.troll && ty === troll)) continue;
        if (this.crewOf[j] >= 0 || this.el[j] || !this.alive[j]) continue;
        const sj = this.state[j];
        if (sj !== S_MOVE && sj !== S_WAIT) continue;
        const gj = this.grp[j];
        if (this.gState[gj] >= G_ROUT || this.gOrder[gj] === 2) continue;
        const dx = this.x[j] - x, dy = this.y[j] - y, d2 = dx * dx + dy * dy;
        if (d2 > DRAFT_R2) continue;
        // a man is called over only if he can walk straight to it, as he will (_crewStep): not through the wall from the far side of it,
        // nor up the causeway's walled side from under it
        if (!this._walkClear(this.x[j], this.y[j], x, y, UNITS[ty].sz)) continue;
        const sc = ty === troll ? d2 * 0.15 : d2; // a troll is worth several pairs of hands
        avail += ty === troll ? cr.troll : 1;
        if (sc < s1 || (sc === s1 && j < b1)) { b2 = b1; s2 = s1; b1 = j; s1 = sc; } else if (sc < s2 || (sc === s2 && j < b2)) { b2 = j; s2 = sc; }
      }
    }
    // nobody is called over unless there are hands enough in reach to shift it
    if (this.crewHave[e] + avail < cr.min) return;
    let need = cr.need - this.crewHave[e];
    const ns = cr.slots.length;
    for (const j of [b1, b2]) {
      if (j < 0 || need <= 0) break;
      const taken = this.slotMask[e] | this.slotAcc[e];
      let k = 0;
      while (k < ns && (taken >> k) & 1) k++;
      if (k >= ns) k = (this.tick + j) % ns;
      const pts = this.type[j] === troll ? cr.troll : 1;
      this.crewOf[j] = e; this.crewGen[j] = this.gen[e]; this.slot[j] = k;
      this.slotAcc[e] |= 1 << k; this.haveAcc[e] += pts; this.crewHave[e] += pts; need -= pts;
      if (this.eIdle[e] > 0) this.eIdle[e] = this.time; // a fresh party gets its chance to take hold
      if (this.state[j] === S_WAIT) { this.state[j] = S_MOVE; this.linkT[j] = this.time; }
      // a replacement has to run in and take hold: the engine waits for him
      if (this.eEver[e] & 4) this.eHalt[e] = Math.max(this.eHalt[e], this.time + (d.role === R.LADDER && this._fortDist(x, y) < 250 ? 1.2 : 2.5));
    }
  },

  /**
   * Can an attacker of size sz walk the straight line from (x0, y0) to (x1, y1)? What stands in the way counts (walls, rock, closed doors,
   * a roadway's sides), not wire. The draft uses it because a drafted man walks straight (_crewStep has no path), so it is stricter than
   * "can get there": a man with a way round is passed over too (of such men about seven in ten used to arrive, shoved round by the press).
   */
  _walkClear(x0, y0, x1, y1, sz) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.sqrt(dx * dx + dy * dy) / (CELL / 2)); // (sampled every half cell; a corner clipped between two samples is not seen)
    let c0 = ((y0 / CELL) | 0) * GW + ((x0 / CELL) | 0);
    for (let k = 1; k <= n; k++) {
      const c1 = (((y0 + dy * k / n) / CELL) | 0) * GW + (((x0 + dx * k / n) / CELL) | 0);
      if (c1 === c0) continue;
      if (!this.canEnter(c0, c1, sz, true, true)) return false;
      c0 = c1;
    }
    return true;
  },

  /** A soldier on an engine's crew. Returns false once he has left it (and should act for himself again). */
  _crewStep(i, d) {
    const e = this.crewOf[i], g = this.grp[i];
    if (!this.alive[e] || this.gen[e] !== this.crewGen[i] || this.state[e] === S_DONE || this.state[e] === S_FLEE || this.state[i] === S_FLEE || this.gState[g] >= G_ROUT || this.gOrder[g] === 2 || this.eNoDraft[e] === Infinity) {
      this.crewOf[i] = -1;
      return false;
    }
    const cr = UNITS[this.type[e]].crew;
    // too few hands for too long: he gives it up and goes back to the fight
    if (this.eIdle[e] > 0 && this.time - this.eIdle[e] > 20 && this.crewPts[e] < cr.min) { this.crewOf[i] = -1; this.eNoDraft[e] = this.time + 30; return false; } // and it is left alone for a while
    const pts = d.role === R.TROLL ? cr.troll : 1;
    const k = this.slot[i];
    this.haveAcc[e] += pts; this.slotAcc[e] |= 1 << k;
    const sl = cr.slots[k % cr.slots.length];
    const r = this.rot[e], c = Math.cos(r), s = Math.sin(r);
    const sx = this.x[e] + c * sl[0] - s * sl[1], sy = this.y[e] + s * sl[0] + c * sl[1];
    const x = this.x[i], y = this.y[i], dx = sx - x, dy = sy - y, d2 = dx * dx + dy * dy;
    const c0 = ((y / CELL) | 0) * GW + ((x / CELL) | 0), ce = ((this.y[e] / CELL) | 0) * GW + ((this.x[e] / CELL) | 0), ez = this.cz[c0] - this.cz[ce];
    this.el[i] = 0;
    if (this.cd[i] > 0) this.cd[i] -= DT;
    // (near his place in plan is not enough: he must stand on the engine's level, not on the causeway above it or under its side, or he would be counted from there)
    if (d2 < 20 && this.elev[c0] === this.elev[ce] && Math.abs(ez) <= (this.way[c0] === this.way[ce] ? STEP : 1.6)) {
      // in his place (or as near as the wall lets him get): he goes where the engine goes
      this.crewAcc[e] += pts;
      if (this.gShield[g]) this.stuck[e] = 3;
      const f = d2 > 0.04 ? 0.35 : 1;
      // (a place inside a wall face, or over a rock edge, is not taken: he keeps beside it, sliding along it as below, and still counts as in place. A roadway's walled side no
      // higher than 1.6 m is waived when he steps to a cell of the engine's kind, road or ground (raw 2): the engine is tested at its middle alone, and
      // where that goes onto the causeway by the last level cell of its mouth, the file 0.85 m to one side meets the first walled one. Refused there,
      // four of a ram's eight dropped off and stayed off, and ladders carried along the causeway's foot shed men the same way. A higher side is still refused)
      const qx = Math.fround(x + dx * f), qy = Math.fround(y + dy * f), c1 = ((qy / CELL) | 0) * GW + ((qx / CELL) | 0), we = this.way[ce];
      const cx = ((y / CELL) | 0) * GW + ((qx / CELL) | 0), cy = ((qy / CELL) | 0) * GW + ((x / CELL) | 0);
      if (c1 === c0 || this.canEnter(c0, c1, d.sz, true, this.way[c1] === we ? 2 : 1)) { this.x[i] = qx; this.y[i] = qy; }
      // refused, he takes the part of the step the ground allows, as _move slides: he keeps abreast along the edge instead of standing while the engine goes on
      else if (cx === c0 || this.canEnter(c0, cx, d.sz, true, this.way[cx] === we ? 2 : 1)) this.x[i] = qx;
      else if (cy === c0 || this.canEnter(c0, cy, d.sz, true, this.way[cy] === we ? 2 : 1)) this.y[i] = qy;
      this.vx[i] = this.vx[e]; this.vy[i] = this.vy[e]; this.rot[i] = r;
      return true;
    }
    if (d2 > 6400) { this.crewOf[i] = -1; return false; } // left far behind
    const l = Math.sqrt(d2);
    this._move(i, dx / l, dy / l, d.speed * 1.25, d.sz, 0, 1);
    return true;
  },

  /** The company inside a siege tower climbs down where it stands; the empty tower stays. */
  _towerSpill(i) {
    const aboard = this.ammo[i] | 0;
    if (!aboard) return;
    this.ammo[i] = 0; this.count[ORC] -= aboard; // spawn() counts each of them again
    if (this.target[i] < 0) { this.target[i] = this.newGroup(ORC); this.gType[this.target[i]] = U.uruk; }
    const x = this.x[i], y = this.y[i];
    for (let k = 0; k < aboard; k++) {
      const a = this.rand() * 6.28, rr = 4 + this.rand() * 6;
      let sx = x + Math.cos(a) * rr, sy = y + Math.sin(a) * rr;
      const sc = this.map.cellOf(sx, sy);
      if (this.mtype[sc] === T.CLIFF || this.elev[sc]) { sx = x; sy = y; }
      const j = this.spawn(U.uruk, sx, sy, a, this.target[i]);
      if (j >= 0) this.state[j] = S_MOVE;
    }
  },

  /**
   * A siege tower that has had hands enough but has not got forward for 40 s is given up where it stands, empty: its
   * company climbs down (as from one abandoned), its crew lets go, nobody takes it up again (pushed on, it would only
   * stick again), and the stretch of wall it was bound for is free for the ladders. It stays on the field as timber.
   */
  _towerGiveUp(i) {
    this._towerSpill(i);
    this.eNoDraft[i] = Infinity; this.eEver[i] |= 2; // (the crew go back to the fight in _crewStep; not counted as an engine dropped on its way)
    const k = this.aux2[i];
    if (k >= 0) { this.segs[k].claimed--; this.aux2[i] = -1; }
    this.vx[i] = this.vy[i] = 0;
  },

  /** Distance from a point to the foot of the nearest stretch of wall, standing or not. */
  _fortDist(x, y) {
    let bd = 1e12;
    for (const s of this.segs) { const dx = s.ox - x, dy = s.oy - y, d2 = dx * dx + dy * dy; if (d2 < bd) bd = d2; }
    return Math.sqrt(bd);
  },

  /**
   * A raised ladder L: defenders standing at its head, with no attacker yet on the wall beside
   * them, heave it back off. A ladder with men on it is harder to shift. It falls to the foot of
   * the wall and can be raised again.
   */
  _throwCheck(L) {
    if ((this.tick + L) % 5) return;
    const hx = this.tx[L], hy = this.ty[L];
    const cx = (hx / DCS) | 0, cy = (hy / DCS) | 0;
    let def = 0;
    for (let yy = cy - 1; yy <= cy + 1; yy++) for (let xx = cx - 1; xx <= cx + 1; xx++) {
      if (xx < 0 || yy < 0 || xx >= DW || yy >= DH) continue;
      for (let j = this.dcHead[yy * DW + xx]; j >= 0; j = this.cnext[j]) {
        if (!this.alive[j] || !this.el[j] || UNITS[this.type[j]].cls !== C.INF || this.gPin[this.grp[j]] === 2) continue;
        const dx = this.x[j] - hx, dy = this.y[j] - hy;
        if (dx * dx + dy * dy < 14) def++;
      }
    }
    if (!def) { if (this.cd2[L] > 0) this.cd2[L] = Math.max(0, this.cd2[L] - 0.25); return; }
    const fx = (hx / FINE) | 0, fy = (hy / FINE) | 0;
    let att = 0;
    for (let yy = Math.max(0, fy - 3); yy <= Math.min(FH - 1, fy + 3); yy++) for (let xx = Math.max(0, fx - 3); xx <= Math.min(FW - 1, fx + 3); xx++) {
      for (let j = this.head[yy * FW + xx]; j >= 0; j = this.next[j]) {
        if (this.team[j] !== ORC || !this.el[j] || !this.alive[j]) continue;
        const dx = this.x[j] - hx, dy = this.y[j] - hy;
        if (dx * dx + dy * dy < 36) att++;
      }
    }
    // the head is held by the horde unless the garrison has twice as many men at it: then the ladder can still be heaved
    // off, with the men at the top cut down or carried with it, though more slowly
    if (att && def < att * 2) { this.cd2[L] = 0; return; }
    const lashed = this.isLashed[L];
    // (someone is on it: the last man started up less than a climb ago)
    const loaded = this.time < this.linkT[L] - (lashed ? LASHED_GAP : 0.75) + (lashed ? LASHED_TIME : LADDER_TIME);
    // three men, six seconds; far longer with climbers' weight on it. A lashed ladder, 24 m of timber leaning at 60 degrees
    // with its hooks over the parapet, cannot be pushed out past upright: it has to be levered off them sideways, slowly
    this.cd2[L] += 0.085 * Math.min(def, 3) * (loaded ? (lashed ? 0.6 : 0.35) : 1) * (att ? 0.5 : 1) * (lashed ? 0.5 : 1);
    if (this.cd2[L] < 3) return;
    const k = this.aux2[L], s = this.segs[k], x = this.x[L], y = this.y[L];
    if (lashed) {
      // it comes down the rock and breaks apart: there is no raising it again
      this.stats.lashThrown++; // (counted apart from the ladders against the Deeping Wall)
      this.fx.dust(x, y, this.map.groundZ(x, y), 4); this.fx.sound('ladder', x, y, 0.8);
      this._alert('lashDown', 20, 'Lashed ladder thrown down · Hornburg', 'good', x, y);
      s.ladders--; this.aux2[L] = -1; this._unlink(L); this.kill(L, null, true);
      return;
    }
    this.stats.thrown++;
    this.fx.dust(x, y, this.map.groundZ(x, y), 3); this.fx.sound('ladder', x, y, 0.7);
    this._alert('ladDown' + this.segSector(k), 20, `Ladder thrown down · ${this.sectors[this.segSector(k)].short}`, 'good', x, y);
    s.ladders--; s.claimed++; this._unlink(L);
    this.state[L] = S_MOVE; this.eHalt[L] = this.time + 6; this.cd2[L] = 0; this.eEver[L] = 0; this.eIdle[L] = this.time;
    this.x[L] = this.px[L] = s.ox; this.y[L] = this.py[L] = s.oy;
  },
};
