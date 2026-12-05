// The garrison's platoons. Mixed into Sim.prototype.
//
// Every formation of foot soldiers the player puts down is a platoon, and formations put down side by side
// on the same level are joined into one (ten riflemen placed one by one along a wall are a section, not
// ten men). A platoon shares its morale, is selected as one, and deploys as one:
//
//   Firing line   On open ground (and in the Hornburg's courts) a platoon stands in a line facing the
//                 enemy, up to three ranks deep (prone, kneeling, standing), each rank offset a third of a
//                 file so that every man has a clear lane past the men in front. 250 riflemen make a line
//                 about 130 m long, not a square in which most cannot fire. On a wall walk the parapet
//                 does the same job: the front rank kneels at it, the second stands behind.
//   Moving        Sent somewhere, a platoon forms the same line at the far end, facing the way it went;
//                 sent onto a wall walk, it lines the parapet nearest the point clicked.
//   Auto          (the sim's default; the game's "Automatic movement" setting, off by default, starts every platoon on
//                 manual instead, and turning it on or off mid-battle sets every platoon at once) A platoon left to itself: turns its line to face attackers who have come
//                 round its flank, shifts along its wall to a stretch under attack when its own has gone
//                 quiet (and back to its post when that stretch has been quiet 30 s), goes up against a
//                 foothold or into the face of a breach if it is in reserve and idle, walks back to the
//                 nearest ammo when its pouches are nearly empty and returns to its post after.
//                 A ladder going up against a stretch of wall nobody is standing on, within 35 m along the walk,
//                 draws three men from the nearest auto platoon not itself firing to heave it off; they go back to their post
//                 once it is down (or after 40 s).
//   Manual        Holds the ground it was given and fires at what it can see; moves only when ordered.
//
// Auto or manual, the remnant of a platoon that has lost three men in four joins the nearest platoon beside it.
// Reinforcements landed by helicopter are one mixed platoon that forms a line on landing.

import { DEF, T, U, UNITS, WORLD_W, WORLD_H, GW, GH } from '../config.js';
import { S_IDLE, S_MOVE, S_ACT, S_DONE, FINE_CELL, FINE_W, FINE_H, DEF_CELL as DCS, DEF_W as DW, DEF_H as DH, LOSS_CELL as OCS, LOSS_W as OW, LOSS_H as OH } from './sim.js';
import { SUPPLY_R } from './support.js';
import { KEEP } from '../map.js';
import { MAXG } from './morale.js';
import { FILE, RANK, platoonable } from '../scenarios.js'; // (between files in a firing line, ranks offset a third of it, and between ranks)

const JOIN = 4;            // formations this close (between the nearest men) on one level are one platoon
const PLATOON_MAX = 80;    // ... unless that would make a platoon bigger than this
const THINK = 20;          // ticks between a platoon's looks round (2 s)
const IDLE = 10;           // seconds without a shot before a platoon counts as idle
const MOVE_GAP = 15;       // seconds between one platoon's moves on its own account
const PRESSED = 12;        // how hard a wall section must be pressed (see _pressed) to draw a platoon along the wall to it
const HOME_T = 30;         // seconds with nothing to shoot before a platoon away from its post goes back to it
const PARTY_R = 35;        // a ladder going up unwatched this close along the wall draws a party from an auto platoon (m)
const PARTY_N = 3;         // men in it: enough to heave a ladder off
const PARTY_T = 40;        // seconds before a party gives it up and goes back to its post

export const platoonMethods = {
  _initPlatoons() {
    this.gAuto = new Uint8Array(MAXG).fill(this.opt.autoMove === false ? 0 : 1); this.gFaceX = new Float32Array(MAXG).fill(-1); this.gFaceY = new Float32Array(MAXG);
    this.gMoveT = new Float32Array(MAXG).fill(-100); this.gHomeX = new Float32Array(MAXG).fill(-1); this.gHomeY = new Float32Array(MAXG);
    this.gTask = new Uint8Array(MAXG); // 0 at its post, 1 shifted along a wall, 2 counter-attacking, 3 re-arming
    this.gArrT = new Float32Array(MAXG).fill(-1); // when a platoon shifted along a wall got there (-1 while on the way)
    this.gHoldA = new Float32Array(MAXG); // fire discipline an auto platoon keeps by itself as its ammo runs down (m; 0 none)
    this._autoSolves = 0; this._autoSolveT = 0;
    this.gLine = new Map(); // formation put down by hand on the ground (scenarios.js, placed) -> its line's direction and whether it is a block [ux, uy, block]
    this.parties = new Map(); // ladder -> the party sent to heave it off: { gen, k (wall section), lx, ly (the ladder's head), ids: [unit, gen], hx, hy (the post to go back to), t }
  },

  /** Is this unit a soldier of a platoon (direct-fire foot)? Mortars stay in their batteries, commanders alone. */
  _platoonable(d) { return platoonable(d); },

  /** Members of every live defender group, as lists keyed by group. */
  _members() {
    const m = new Map();
    for (let i = 0; i < this.n; i++) {
      if (!this.alive[i] || this.team[i] !== DEF) continue;
      const g = this.grp[i];
      (m.get(g) || m.set(g, []).get(g)).push(i);
    }
    return m;
  },

  /**
   * The battle opens: join formations that stand side by side, and draw each platoon on open ground up in its line.
   * Men the player put down by hand stay where they were put. On a line drawn with a drag they face the side of it
   * the horde is on; in a block put down with a click they all face the way the block does (up the valley, unless turned).
   */
  _platoonsStart() {
    const mem = this._members(), list = [], drawn = new Map(); // (drawn: man -> his formation's facing)
    for (const [g, ids] of mem) {
      if (g === this.miscGroup[DEF] || !ids.length || !this._platoonable(UNITS[this.type[ids[0]]])) continue;
      const lv = this.el[ids[0]], tr = this.tier[this.map.cellOf(this.x[ids[0]], this.y[ids[0]])];
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const i of ids) { const x = this.x[i], y = this.y[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      list.push({ g, ids, lv, tr, box: [x0, y0, x1, y1], root: g });
      const ln = this.gLine.get(g);
      if (ln && !lv) {
        let s = 1;
        if (!ln[2]) { const f = this._threatDir(ids); if (-ln[1] * f[0] + ln[0] * f[1] < 0) s = -1; }
        const face = [-ln[1] * s, ln[0] * s];
        for (const i of ids) drawn.set(i, face);
      }
    }
    // union by nearness: the bounding boxes, grown by JOIN, overlap, and two men of the two are within JOIN of each other
    const find = (a) => { while (a.root !== a.g) a = list.find((q) => q.g === a.root); return a; };
    const near = (a, b) => {
      if (a.lv !== b.lv || a.tr !== b.tr) return false;
      if (a.box[0] - JOIN > b.box[2] || b.box[0] - JOIN > a.box[2] || a.box[1] - JOIN > b.box[3] || b.box[1] - JOIN > a.box[3]) return false;
      for (const i of a.ids) for (const j of b.ids) { const dx = this.x[i] - this.x[j], dy = this.y[i] - this.y[j]; if (dx * dx + dy * dy < JOIN * JOIN) return true; }
      return false;
    };
    const size = new Map(list.map((a) => [a.g, a.ids.length]));
    for (let p = 0; p < list.length; p++) for (let q = p + 1; q < list.length; q++) {
      const A = find(list[p]), B = find(list[q]);
      if (A === B || size.get(A.g) + size.get(B.g) > PLATOON_MAX || !near(list[p], list[q])) continue;
      B.root = A.g; size.set(A.g, size.get(A.g) + size.get(B.g));
    }
    for (const a of list) {
      const r = find(a);
      if (r === a) continue;
      for (const i of a.ids) { this.grp[i] = r.g; this.gAlive[a.g]--; this.gN0[a.g]--; this.gAlive[r.g]++; this.gN0[r.g]++; }
      r.ids.push(...a.ids); a.ids = [];
    }
    // a platoon is judged by its size once joined, as a formation is when placed: ten riflemen put down one by one are not ten
    // lone specialists (without morale, pinning or moves of their own), and a small party beside a big one does not make it so
    for (const a of list) if (a.ids.length) this.gExempt[a.g] = a.ids.length < 5 ? 1 : 0;
    // the line faces the horde as it stands on the field (or up the valley, toward its mouth, if none is in sight yet);
    // the ground taken by everyone who is not drawn up in a line (on the walls, the guns) is taken already
    const lined = new Set();
    for (const a of list) if (a.ids.length && !a.lv) for (const i of a.ids) if (!drawn.has(i)) lined.add(i);
    this._claimAll(lined);
    for (const a of list) {
      if (!a.ids.length || a.lv) continue;
      const free = drawn.size ? a.ids.filter((i) => !drawn.has(i)) : a.ids;
      if (free.length) { const f = this._threatDir(free); this._deploy(a.g, free, f[0], f[1], null, null, true); }
      if (free.length === a.ids.length) continue;
      // the men put down by hand: where they were put, looking out from their line; a platoon wholly of them faces as they do
      let fx = 0, fy = 0;
      for (const i of a.ids) { const f = drawn.get(i); if (!f) continue; this.rot[i] = this.trot[i] = Math.atan2(f[1], f[0]); fx += f[0]; fy += f[1]; }
      if (free.length) continue;
      const l = Math.hypot(fx, fy), f = l > 1e-6 ? [fx / l, fy / l] : this._threatDir(a.ids);
      this.gFaceX[a.g] = f[0]; this.gFaceY[a.g] = f[1];
    }
  },

  /** Which way a platoon should face: toward the nearest mass of attackers within 600 m, else down the valley. */
  _threatDir(ids) {
    let cx = 0, cy = 0;
    for (const i of ids) { cx += this.x[i]; cy += this.y[i]; }
    cx /= ids.length; cy /= ids.length;
    let bx = 0, by = 0, bw = 0;
    const x0 = Math.max(0, ((cx - 600) / OCS) | 0), x1 = Math.min(OW - 1, ((cx + 600) / OCS) | 0), y0 = Math.max(0, ((cy - 600) / OCS) | 0), y1 = Math.min(OH - 1, ((cy + 600) / OCS) | 0);
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
      const n = this.ocCount[yy * OW + xx];
      if (!n) continue;
      const px = xx * OCS + 8, py = yy * OCS + 8, d2 = (px - cx) * (px - cx) + (py - cy) * (py - cy);
      if (d2 > 360000) continue;
      const w = n / (1 + d2 / 10000);
      bx += px * w; by += py * w; bw += w;
    }
    if (bw > 0) { const dx = bx / bw - cx, dy = by / bw - cy, l = Math.sqrt(dx * dx + dy * dy); if (l > 5) return [dx / l, dy / l, cx, cy]; }
    return [-1, 0, cx, cy];
  },

  /** Mark the ground every standing defender takes, except those in `skip` (who are about to move). */
  _claimAll(skip) {
    const c = this._claims || (this._claims = new Map());
    c.clear();
    for (let i = 0; i < this.n; i++) {
      if (!this.alive[i] || this.team[i] !== DEF || skip.has(i)) continue;
      // (a man on his way somewhere has the place he is going to: two platoons moved at once do not share places)
      const mv = this.state[i] === S_MOVE, x = mv ? this.tx[i] : this.x[i], y = mv ? this.ty[i] : this.y[i];
      const lv = mv ? (this.elevD[this.map.cellOf(x, y)] ? 1 : 0) : this.el[i];
      const k = ((((y / 2) | 0) * (WORLD_W / 2) + ((x / 2) | 0)) * 2) + lv;
      c.set(k, (c.get(k) || 0) + (this.rad[i] > 1 ? 2 : 1));
    }
  },
  /** Is there room at x,y on level lv for one more (no more than two to a 2 m square)? Takes it if so. */
  _claim(x, y, lv) {
    const c = this._claims;
    if (!c) return true;
    const k = ((((y / 2) | 0) * (WORLD_W / 2) + ((x / 2) | 0)) * 2) + lv, v = c.get(k) || 0;
    if (v >= 2) return false;
    c.set(k, v + 1);
    return true;
  },

  /** Can a defender stand at x,y on ground level `tier` (open ground, or one of the Hornburg's courts)? */
  _groundOk(x, y, tier) {
    if (x < 4 || y < 4 || x > WORLD_W - 4 || y > WORLD_H - 4) return false;
    const c = this.map.cellOf(x, y), t = this.mtype[c];
    return !this.elevD[c] && t !== T.CLIFF && t !== T.STAIR && t !== T.DOOR && this.tier[c] === tier && this.mseg[c] < 0;
  },

  /**
   * Places for n men in a firing line centered at (cx, cy) facing (fx, fy) on ground level `tier`: up to three ranks,
   * each offset a third of a file, filled from the middle outward. Places that cannot be stood on are skipped and the
   * line runs on past them.
   */
  _lineSlots(cx, cy, fx, fy, n, tier) {
    const rx = -fy, ry = fx, ranks = n <= 3 ? 1 : n <= 10 ? 2 : 3, out = [];
    for (let k = 0, tries = 0; out.length < n * 2 && tries < n * 4 + 40; k++) {
      const file = k === 0 ? 0 : (k & 1 ? (k + 1) >> 1 : -(k >> 1));
      for (let r = 0; r < ranks && out.length < n * 2; r++) {
        tries++;
        const lat = file * FILE + (r * FILE) / 3 - FILE / 3, back = r * RANK;
        const x = cx + rx * lat - fx * back, y = cy + ry * lat - fy * back;
        if (this._groundOk(x, y, tier) && this._claim(x, y, 0)) out.push(x, y);
      }
    }
    return out;
  },

  /** Places along the parapet of the wall walk nearest (px, py), on wall group `wg`: the front rank first, then the second. */
  _parapetSlots(px, py, wg, n) {
    const cand = [];
    for (let k = 0; k < this.segs.length; k++) {
      const s = this.segs[k];
      if (s.group !== wg || s.breached || s.kind === 'gate' || s.kind === 'postern' || s.kind === 'door') continue;
      const d0 = Math.hypot(s.x - px, s.y - py);
      if (d0 > 30 + n * 0.8) continue;
      const m = Math.max(1, Math.floor(s.len / 1.2));
      for (let r = 0; r < 2; r++) {
        const off = s.half - (r ? 2.6 : 1.0);
        for (let q = 0; q < m; q++) {
          const u = (q + 0.5) * 1.2 - (m * 1.2) / 2, x = s.x + s.tx * u + s.nx * off, y = s.y + s.ty * u + s.ny * off, c = this.map.cellOf(x, y);
          if (this.elevD[c] !== wg + 1) continue;
          if (this._claims && (this._claims.get(((((y / 2) | 0) * (WORLD_W / 2) + ((x / 2) | 0)) * 2) + 1) || 0) >= 2) continue;
          cand.push([Math.hypot(x - px, y - py) + (r ? 25 : 0), x, y]);
        }
      }
    }
    cand.sort((a, b) => a[0] - b[0]);
    const out = [];
    for (let k = 0; k < cand.length && out.length < n * 2; k++) if (this._claim(cand[k][1], cand[k][2], 1)) out.push(cand[k][1], cand[k][2]);
    return out;
  },

  /**
   * Draw platoon g (members `ids`) up in a firing line at (cx, cy) facing (fx, fy); with no point, where it stands.
   * `now`: place them there at once (the battle has not begun); otherwise they walk, as under an order.
   */
  _deploy(g, ids, fx, fy, cx, cy, now) {
    const live = ids.filter((i) => this.alive[i] && UNITS[this.type[i]].speed);
    if (!live.length) return false;
    if (cx === null) { cx = 0; cy = 0; for (const i of live) { cx += this.x[i]; cy += this.y[i]; } cx /= live.length; cy /= live.length; }
    const tier = this.tier[this.map.cellOf(cx, cy)];
    if (!this._groundOk(cx, cy, tier)) return false;
    if (!now) this._claimAll(new Set(live)); // (before the battle the whole garrison's ground is claimed at once: see _platoonsStart)
    const pos = this._lineSlots(cx, cy, fx, fy, live.length, tier), k = pos.length / 2;
    if (k < live.length) return false;
    this._assignSlots(live, pos, -fy, fx, now, null);
    this.gFaceX[g] = fx; this.gFaceY[g] = fy;
    return true;
  },

  /**
   * Send `live` men to the places `pos`, matched in order along the line (so nobody crosses his neighbors to get to his
   * place). `fi` is the path field for walking there, if any.
   */
  _assignSlots(live, pos, rx, ry, now, fi) {
    const n = live.length, slots = [];
    for (let k = 0; k < n; k++) slots.push(k);
    const lat = (x, y) => x * rx + y * ry;
    slots.sort((a, b) => lat(pos[a * 2], pos[a * 2 + 1]) - lat(pos[b * 2], pos[b * 2 + 1]) || a - b);
    const men = live.slice().sort((a, b) => lat(this.x[a], this.y[a]) - lat(this.x[b], this.y[b]) || a - b);
    const face = Math.atan2(-rx, ry); // (r is the line's right hand, (-fy, fx): the front is (ry, -rx))
    for (let k = 0; k < n; k++) {
      const i = men[k], x = pos[slots[k] * 2], y = pos[slots[k] * 2 + 1];
      this.ax[i] = x; this.ay[i] = y;
      if (now) {
        this.x[i] = this.px[i] = this.bx[i] = x; this.y[i] = this.py[i] = this.by[i] = y;
        this.rot[i] = this.trot[i] = face;
      } else {
        this.tx[i] = x; this.ty[i] = y; this.state[i] = S_MOVE; this.ord[i] = fi === null ? -1 : fi; this.target[i] = -1;
        this.aux[i] = this.time + 30 + Math.hypot(x - this.x[i], y - this.y[i]) / (UNITS[this.type[i]].speed || 1) * 4;
      }
    }
  },

  /** Auto or manual, for the given defenders' platoons. */
  setAuto(ids, on) { for (const i of ids) if (this.alive[i] && this.team[i] === DEF) { const g = this.grp[i]; this.gAuto[g] = on ? 1 : 0; if (!on) { this.gTask[g] = 0; this.gHomeX[g] = -1; this.gHoldA[g] = 0; } } },
  /** Auto or manual for every platoon, and for those formed later (the game's "Automatic movement" setting, changed mid-battle). */
  setAutoAll(on) {
    this.opt.autoMove = !!on; this.gAuto.fill(on ? 1 : 0);
    if (!on) { this.gTask.fill(0); this.gHomeX.fill(-1); this.gHoldA.fill(0); }
  },

  /** Every 2 s each platoon looks round (auto platoons act on what they see). */
  _platoons() {
    if (this.tick % THINK !== 11) return;
    if (this.time - this._autoSolveT > 1) { this._autoSolveT = this.time; this._autoSolves = 0; }
    const mem = this._members();
    this._ladderParties(mem);
    for (const [g, ids] of mem) {
      if (g === this.miscGroup[DEF] || this.gExempt[g] || !ids.length) continue;
      const d = UNITS[this.type[ids[0]]];
      if (!this._platoonable(d)) continue;
      this._remnant(g, ids, mem);
      if (!this.gAuto[g]) { this.gHoldA[g] = 0; continue; }
      // fire discipline: with pouches getting light, an auto platoon lets them come closer, where shots tell
      { let am = 0, mx = 0; for (const i of ids) { am += Math.min(this.ammo[i], this.maxAmmo(i)); mx += this.maxAmmo(i); } const fr = mx ? am / mx : 1; this.gHoldA[g] = fr < 0.3 ? 75 : fr < 0.6 ? 150 : 0; }
      if (!this.gAlive[g]) continue; // (the remnant just joined another platoon)
      // a move that could not get through (a door held, a jam on a stair) leaves its men standing where they stopped,
      // in a heap: after a move of its own, five or more of a platoon stopped short in one 2 m square re-form round it
      if (this.gMoveT[g] > 0 && this._autoSolves < 2) {
        const cells = new Map();
        for (const i of ids) if (this.state[i] === S_IDLE && (this.tx[i] - this.x[i]) ** 2 + (this.ty[i] - this.y[i]) ** 2 > 100) {
          const k = ((this.y[i] / 2) | 0) * 4096 + ((this.x[i] / 2) | 0);
          (cells.get(k) || cells.set(k, []).get(k)).push(i);
        }
        let heap = null;
        for (const l of cells.values()) if (l.length >= 5 && (!heap || l.length > heap.length)) heap = l;
        if (heap) {
          // (with the men stopped short close round it)
          const hx = this.x[heap[0]], hy = this.y[heap[0]], grp = ids.filter((i) => this.state[i] === S_IDLE && (this.x[i] - hx) ** 2 + (this.y[i] - hy) ** 2 < 100);
          this._autoSolves++;
          if (this.orderMove(grp, hx, hy, this.gFaceX[g], this.gFaceY[g], true)) { this.gMoveT[g] = this.time; this.stats.reformed++; }
          continue;
        }
      }
      let moving = 0;
      for (const i of ids) if (this.state[i] === S_MOVE) moving++;
      if (moving > ids.length / 3) continue;
      if (this.time - this.gMoveT[g] < MOVE_GAP) continue;
      this._autoThink(g, ids);
    }
  },

  /**
   * Ladders up, or going up, against a stretch of wall that nobody is standing on: the nearest auto platoon on that wall not
   * itself firing, within 35 m along it, sends its three nearest men to heave each off, and has them back once it is down (or after 40 s).
   */
  _ladderParties(mem) {
    const P = this.parties;
    for (const [L, p] of P) {
      const on = this.alive[L] && this.gen[L] === p.gen && this.aux2[L] === p.k;
      // the head taken before the party got there: three men do not throw themselves on a ladder its climbers hold
      let lost = false;
      if (on && this._attAt(p.lx, p.ly) >= 2) { lost = true; for (const [i, gn] of p.ids) if (this.alive[i] && this.gen[i] === gn && (this.x[i] - p.lx) ** 2 + (this.y[i] - p.ly) ** 2 < 64) { lost = false; break; } }
      if (on && !lost && this.time - p.t < PARTY_T) continue;
      // (only the men still posted at that ladder go back: one ordered elsewhere since, by the player, a fall-back or a rout, has a new place)
      const live = p.ids.filter(([i, gn]) => this.alive[i] && this.gen[i] === gn && this.team[i] === DEF && (this.ax[i] - p.lx) ** 2 + (this.ay[i] - p.ly) ** 2 < 400).map(([i]) => i);
      if (live.length && this._autoSolves >= 2) continue; // (no path to spare this second: next look)
      if (live.length) { this._autoSolves++; this.orderMove(live, p.hx, p.hy, null, null, true); }
      P.delete(L);
    }
    if (this._autoSolves >= 2) return;
    for (const L of this.engines) {
      if (this._autoSolves >= 2) return;
      if (!this.alive[L] || this.type[L] !== U.ladder || P.has(L)) continue;
      const k = this.aux2[L]; if (k < 0) continue;
      // one being raised or standing (a ladder still being carried may yet go elsewhere)
      if (this.state[L] !== S_DONE && this.state[L] !== S_ACT) continue;
      const sg = this.segs[k], ring = sg.group === 1, f = ring ? this.ringFoot[k] : null;
      if (ring && !f) continue;
      const h = ring ? null : this._wallHead(k), hx = ring ? f.hx : h.x, hy = ring ? f.hy : h.y, wg = sg.group;
      if (this._defNear(hx, hy, 6, 1) || this._attAt(hx, hy) >= 2) continue; // (someone is at its head already: his own men, or its climbers)
      // the nearest man of an auto platoon on that wall, standing at his post
      let bi = -1, bd = PARTY_R * PARTY_R;
      for (let j = 0; j < this.n; j++) {
        if (!this.alive[j] || this.team[j] !== DEF || !this.el[j] || this.state[j] === S_MOVE || !this._platoonable(UNITS[this.type[j]])) continue; // (a mortar battery sends no party)
        const g = this.grp[j];
        if (!this.gAuto[g] || this.gExempt[g] || g === this.miscGroup[DEF] || this.gTask[g] === 3 || this.gAlive[g] < PARTY_N * 2) continue;
        if (this.time - this.gFireT[g] < IDLE) continue; // (men busy holding their own stretch are not sent away from it)
        const d2 = (this.x[j] - hx) ** 2 + (this.y[j] - hy) ** 2;
        if (d2 >= bd) continue;
        const sj = this.mseg[this.map.cellOf(this.x[j], this.y[j])];
        if (sj < 0 || this.segs[sj].group !== wg) continue;
        bd = d2; bi = j;
      }
      if (bi < 0) continue;
      const ids = (mem.get(this.grp[bi]) || []).filter((j) => this.el[j] && this.state[j] !== S_MOVE && this._platoonable(UNITS[this.type[j]]));
      ids.sort((a, b) => ((this.x[a] - hx) ** 2 + (this.y[a] - hy) ** 2) - ((this.x[b] - hx) ** 2 + (this.y[b] - hy) ** 2));
      const party = ids.slice(0, PARTY_N);
      if (party.length < 2) continue;
      let cx = 0, cy = 0; for (const j of party) { cx += this.x[j]; cy += this.y[j]; }
      this._autoSolves++;
      if (!this.orderMove(party, hx, hy, null, null, true)) continue;
      P.set(L, { gen: this.gen[L], k, lx: hx, ly: hy, ids: party.map((j) => [j, this.gen[j]]), hx: cx / party.length, hy: cy / party.length, t: this.time });
      this.stats.ladderParties++;
    }
  },

  /** Attackers on a wall walk within 8 m of a point. */
  _attAt(x, y) {
    const fx = (x / FINE_CELL) | 0, fy = (y / FINE_CELL) | 0;
    let n = 0;
    for (let yy = Math.max(0, fy - 3); yy <= Math.min(FINE_H - 1, fy + 3); yy++) for (let xx = Math.max(0, fx - 3); xx <= Math.min(FINE_W - 1, fx + 3); xx++) {
      for (let j = this.head[yy * FINE_W + xx]; j >= 0; j = this.next[j]) if (this.team[j] !== DEF && this.el[j] && this.alive[j] && (this.x[j] - x) ** 2 + (this.y[j] - y) ** 2 < 64) n++;
    }
    return n;
  },

  /** A platoon reduced to a remnant joins the nearest platoon on its level, and in its court of the Hornburg, within 30 m. */
  _remnant(g, ids, mem) {
    if (this.gAlive[g] >= Math.max(4, this.gN0[g] * 0.25) || this.gN0[g] < 8) return;
    const i0 = ids[0], lv = this.el[i0], tr = this.tier[this.map.cellOf(this.x[i0], this.y[i0])], cx = this.gCx[g], cy = this.gCy[g];
    let best = -1, bd = 900;
    for (const [h, hs] of mem) {
      if (h === g || h === this.miscGroup[DEF] || this.gExempt[h] || !hs.length || this.el[hs[0]] !== lv || this.tier[this.map.cellOf(this.x[hs[0]], this.y[hs[0]])] !== tr || !this._platoonable(UNITS[this.type[hs[0]]])) continue; // (as at the opening join)
      const d2 = (this.gCx[h] - cx) ** 2 + (this.gCy[h] - cy) ** 2;
      if (d2 < bd) { bd = d2; best = h; }
    }
    if (best < 0) return;
    for (const i of ids) { this.grp[i] = best; this.gAlive[g]--; this.gAlive[best]++; this.gN0[best]++; }
    mem.set(best, mem.get(best).concat(ids)); mem.set(g, []);
  },

  /** What an idle platoon in auto mode does. */
  _autoThink(g, ids) {
    const cx = this.gCx[g], cy = this.gCy[g], i0 = ids[0], lv = this.el[i0], idle = this.time - this.gFireT[g] > IDLE;
    // a shift along the wall ends when none of the platoon is still on the way: only then can its new stretch go quiet
    if (this.gTask[g] === 1 && this.gArrT[g] < 0 && !ids.some((i) => this.state[i] === S_MOVE)) this.gArrT[g] = this.time;
    // --- ammo: nearly out, and a cache within reach
    let am = 0, mx = 0;
    for (const i of ids) { am += Math.min(this.ammo[i], this.maxAmmo(i)); mx += this.maxAmmo(i); }
    const frac = mx ? am / mx : 1;
    if (this.gTask[g] === 3) {
      // re-arming ends when the pouches are full or there is nothing left to draw: the cache has run dry or been lost, or
      // nobody is low enough to be handed more (a cache re-arms a man at or below 40% of his load)
      let fed = false, low = false;
      for (const c of this.caches) if (this.alive[c] && this.ammo[c] > 0 && (this.x[c] - cx) ** 2 + (this.y[c] - cy) ** 2 < SUPPLY_R * SUPPLY_R) { fed = true; break; }
      for (const i of ids) { const m = this.maxAmmo(i); if (m && this.ammo[i] <= m * 0.4) { low = true; break; } }
      if (frac > 0.8 || !fed || !low) { if (this.gHomeX[g] >= 0) this._goHome(g, ids); else this.gTask[g] = 0; }
      return;
    }
    if (frac < 0.15) {
      let best = -1, bd = 300 * 300;
      for (const c of this.caches) { if (!this.alive[c] || this.ammo[c] < 5) continue; const d2 = (this.x[c] - cx) ** 2 + (this.y[c] - cy) ** 2; if (d2 < bd) { bd = d2; best = c; } }
      if (best >= 0 && bd > (SUPPLY_R - 10) ** 2) {
        const dx = cx - this.x[best], dy = cy - this.y[best], l = Math.sqrt(dx * dx + dy * dy) || 1;
        this._markPost(g, ids);
        if (this._autoMove(g, ids, this.x[best] + (dx / l) * 18, this.y[best] + (dy / l) * 18, 3)) this._alert('rearm' + g, 60, 'Platoon going back for ammo', '', cx, cy);
        return;
      }
    }
    if (!idle) return;
    if (lv) {
      // --- on a wall: shift along it to a stretch under attack nearby
      const a0 = this._anchor(g, ids), c0 = this.map.cellOf(this.x[a0], this.y[a0]), k0 = this.mseg[c0];
      if (k0 < 0) return;
      const wg = this.segs[k0].group;
      let best = -1, bs = PRESSED;
      for (let k = 0; k < this.segs.length; k++) {
        const s = this.segs[k];
        if (s.group !== wg || s.breached || s.kind !== 'wall' && wg === 0) continue;
        const d = Math.hypot(s.x - cx, s.y - cy);
        if (d < 25 || d > 110) continue;
        const sc = this._pressed(k, cx, cy, null);
        if (sc > bs) { bs = sc; best = k; }
      }
      if (best >= 0) { const s = this.segs[best]; this._markPost(g, ids); this._autoMove(g, ids, s.x, s.y, 1); return; }
      // --- shifted along it, and the stretch it went to has gone quiet: back along the walk to its post
      if (this.gTask[g] === 1 && this.gHomeX[g] >= 0) this._wallHome(g, ids, wg, a0);
      return;
    }
    // --- on the ground: attackers inside the works (on a wall walk, or come through into the Deep or a court) within 250 m
    let bx = 0, by = 0, bn = 0;
    const x0 = Math.max(0, ((cx - 250) / OCS) | 0), x1 = Math.min(OW - 1, ((cx + 250) / OCS) | 0), y0 = Math.max(0, ((cy - 250) / OCS) | 0), y1 = Math.min(OH - 1, ((cy + 250) / OCS) | 0);
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
      for (let j = this.ocHead[yy * OW + xx]; j >= 0; j = this.cnext[j]) {
        const inside = this.el[j] || this.x[j] > this.map.wallAt(Math.max(0, Math.min(1, (this.y[j] - this.map.wallJoin.y) / (this.map.wallTop.y - this.map.wallJoin.y)))).x + 6;
        if (!inside) continue;
        bx += this.x[j]; by += this.y[j]; bn++;
      }
    }
    if (bn >= 6) {
      bx /= bn; by /= bn;
      const dx = cx - bx, dy = cy - by, l = Math.sqrt(dx * dx + dy * dy) || 1;
      if (l > 70) {
        // a firing position 50 m short of them, on this platoon's side
        let tx = bx + (dx / l) * 50, ty = by + (dy / l) * 50;
        const tier = this.tier[this.map.cellOf(cx, cy)];
        if (!this._groundOk(tx, ty, tier)) { tx = bx + (dx / l) * 80; ty = by + (dy / l) * 80; }
        // (a reserve inside the Hornburg holds it: it does not sally out by stair and door to fight in the Deep, nor the
        // reverse; the way there jams on the stairs)
        const inK = (px, py) => (px - KEEP.cx) ** 2 + (py - KEEP.cy) ** 2 < (KEEP.r + 10) ** 2;
        if (inK(cx, cy) !== inK(tx, ty)) return;
        if (this._groundOk(tx, ty, tier)) { this._markPost(g, ids); if (this._autoMove(g, ids, tx, ty, 2, -dx / l, -dy / l)) this._alert('counter' + g, 60, 'Reserve moving to engage', '', tx, ty); }
        return;
      }
    }
    // --- the line faces the wrong way: attackers within reach have come round its flank
    const w = UNITS[this.type[ids[0]]].wdef;
    if (w) {
      const f = this._threatDir(ids);
      const near = this._orcMassNear(cx, cy, w.range);
      if (near && f[0] * this.gFaceX[g] + f[1] * this.gFaceY[g] < 0.5) { this._deploy(g, ids, f[0], f[1], null, null, false); this.gMoveT[g] = this.time; }
    }
    // --- nothing doing, and away from its post: go back to it
    // (a shift along the Hornburg's ring can end at a door or a stretch whose middle is on the ground: the platoon then stands here, not on
    // the walk, and its 30 s count from its arrival as they do there, or the march would use them up and turn it round as it got in)
    const t1 = this.gTask[g] === 1;
    if (this.gTask[g] && this.gHomeX[g] >= 0 && (!t1 || this.gArrT[g] >= 0) && this.time - Math.max(this.gFireT[g], t1 ? this.gArrT[g] : -1) > HOME_T) this._goHome(g, ids);
  },

  /**
   * How hard wall section k is pressed, as the shift along a wall weighs it from (x, y): attackers at its outer foot and
   * ladders up against it, over the defenders already on it, less a little for the walk there. The men listed in `own`
   * are not counted among its defenders (the platoon asking whether it may leave).
   */
  _pressed(k, x, y, own) {
    const s = this.segs[k], ox = (s.ox / OCS) | 0, oy = (s.oy / OCS) | 0;
    let n = 0;
    for (let yy = Math.max(0, oy - 1); yy <= Math.min(OH - 1, oy + 1); yy++) for (let xx = Math.max(0, ox - 2); xx <= Math.min(OW - 1, ox + 1); xx++) n += this.ocCount[yy * OW + xx];
    n += s.ladders * 20;
    let def = this._defNear(s.x, s.y, 12, 1);
    if (own) for (const i of own) if (this.alive[i] && this.el[i] && (this.x[i] - s.x) ** 2 + (this.y[i] - s.y) ** 2 < 144) def--;
    if (def < 0) def = 0; // (the grid _defNear counts from is rebuilt at intervals; the men's places are of this moment)
    return n / (1 + def * 0.5) - Math.hypot(s.x - x, s.y - y) * 0.05;
  },

  /**
   * A platoon shifted along wall group wg goes back to its post after 30 s with nothing to shoot, counted from when it got
   * to its new stretch, not from when it set out (the march would use the 30 s up and turn it round as it arrived). It
   * stays while six or more attackers are within its reach, while ladders are up against its stretch, or while the shift
   * would send it straight back from its post (its stretch weighed from there without its own men on it), so that the two
   * rules cannot send it to and fro. It goes back along the walk only: with no unbroken walk between it and its post (a
   * breach, or either end off the walk), where it stands is its post now.
   */
  _wallHome(g, ids, wg, a0) {
    if (this.gArrT[g] < 0 || this.time - Math.max(this.gFireT[g], this.gArrT[g]) <= HOME_T) return;
    const cx = this.gCx[g], cy = this.gCy[g], hx = this.gHomeX[g], hy = this.gHomeY[g];
    const w = UNITS[this.type[ids[0]]].wdef;
    if (w && this._orcMassNear(cx, cy, w.range)) return; // (as the turn to face a flank judges it)
    for (let k = 0; k < this.segs.length; k++) {
      const s = this.segs[k];
      if (s.group !== wg || s.breached || (s.x - cx) ** 2 + (s.y - cy) ** 2 >= 625) continue;
      if (s.ladders || this._pressed(k, hx, hy, ids) > PRESSED) return;
    }
    if (!this._walkLinks(this.map.cellOf(this.x[a0], this.y[a0]), this.map.cellOf(hx, hy), wg + 1)) { this.gTask[g] = 0; this.gHomeX[g] = -1; return; }
    this._goHome(g, ids);
  },

  /** Is there a way from cell a to cell b along the wall walk at elevation e, standing and unbroken? */
  _walkLinks(a, b, e) {
    const el = this.elevD;
    if (el[a] !== e || el[b] !== e) return false;
    const seen = this._walkSeen || (this._walkSeen = new Uint8Array(GW * GH));
    seen.fill(0); seen[a] = 1;
    const q = [a];
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      if (c === b) return true;
      const x = c % GW, y = (c / GW) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * GW + nx;
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || seen[n] || el[n] !== e) continue;
        seen[n] = 1; q.push(n);
      }
    }
    return false;
  },

  /** The man who stands for his platoon's place: the one nearest its centroid, which for a platoon along a bowed wall is off the walk. */
  _anchor(g, ids) {
    const cx = this.gCx[g], cy = this.gCy[g];
    let b = ids[0], bd = 1e12;
    for (const i of ids) { const d2 = (this.x[i] - cx) ** 2 + (this.y[i] - cy) ** 2; if (d2 < bd) { bd = d2; b = i; } }
    return b;
  },
  /** Remember where the platoon stands as its post, unless it is away from one already. */
  _markPost(g, ids) { if (this.gHomeX[g] >= 0) return; const a = this._anchor(g, ids); this.gHomeX[g] = this.x[a]; this.gHomeY[g] = this.y[a]; },

  /** Back to the post it left. With no path to spare this look it tries at the next; with no way there, where it stands is its post. */
  _goHome(g, ids) {
    if (this._autoSolves >= 2) return;
    if (!this._autoMove(g, ids, this.gHomeX[g], this.gHomeY[g], 0)) this.gTask[g] = 0;
    this.gHomeX[g] = -1;
  },

  /** Are there attackers within r of a point (a quick look at the coarse grid)? */
  _orcMassNear(x, y, r) {
    const x0 = Math.max(0, ((x - r) / OCS) | 0), x1 = Math.min(OW - 1, ((x + r) / OCS) | 0), y0 = Math.max(0, ((y - r) / OCS) | 0), y1 = Math.min(OH - 1, ((y + r) / OCS) | 0);
    let n = 0;
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) n += this.ocCount[yy * OW + xx];
    return n >= 6;
  },

  /** Defenders on level lv within r of a point (the living: a man killed this tick is still in its grid). */
  _defNear(x, y, r, lv) {
    const cx = (x / DCS) | 0, cy = (y / DCS) | 0, m = Math.ceil(r / DCS);
    let n = 0;
    for (let yy = Math.max(0, cy - m); yy <= Math.min(DH - 1, cy + m); yy++) for (let xx = Math.max(0, cx - m); xx <= Math.min(DW - 1, cx + m); xx++) {
      for (let j = this.dcHead[yy * DW + xx]; j >= 0; j = this.cnext[j]) if (this.alive[j] && this.el[j] === lv && (this.x[j] - x) ** 2 + (this.y[j] - y) ** 2 < r * r) n++;
    }
    return n;
  },

  /** A move a platoon makes on its own account. Path fields cost a few milliseconds: no more than two a look (2 s) for the whole garrison. */
  _autoMove(g, ids, x, y, task, fx, fy) {
    if (this._autoSolves >= 2) return false;
    this._autoSolves++;
    const ok = this.orderMove(ids, x, y, fx, fy, true);
    if (ok) { this.gMoveT[g] = this.time; this.gTask[g] = task; this.gArrT[g] = -1; this.stats.autoMoves++; }
    return ok;
  },
};
