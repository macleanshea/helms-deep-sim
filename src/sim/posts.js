// Lines of fire for the garrison. Mixed into Sim.prototype.
//
// A soldier cannot shoot through the men in front of him. Standing still, each defender on foot
// has a rank, counted from the friends ahead of him:
//   on flat ground   ranks of friends along his line of fire (FLAT_LANE ahead, FLAT_HALF either side):
//                    none, one or two: can fire     more: no line of fire
//   on a wall walk   friends in a narrow lane: none: kneeling at the parapet   one: standing   more: no line of fire
// So three ranks can fire on the flat and two on a battlement, where the parapet takes the place of
// the prone man. On the flat it is ranks, not men, and the whole way out: men a third of a file aside of
// each other are still in the way, and the twentieth rank of a block cannot fire past the nineteen before it. On the flat his posture goes by the ranks of friends just ahead of him, in a band a
// little wider than his lane (DEPTH_HALF): the front rank lies prone, the next kneels, the rest stand
// and fire over them. (By the lane alone, a firing line whose ranks stand a third of a file aside
// would lie prone to a man, and one who has stepped into a gap behind others would lie down there.) A man with no line of fire looks for a place that has one and walks to it: a free spot at the
// parapet, close to his post; on the flat, out to the side of his formation and up level with its front,
// where he stands no deeper than the third rank and in front of nobody (a block thins itself into a line); when a
// man in front falls, the one behind steps up. On a wall a man covers the ground before him, 75
// degrees either side of straight out: he cannot fire along the wall. Standing men also take up
// room like anybody else, and shuffle out of a spot that is over-full.
//
// Lobbed and indirect weapons (grenade launchers, mortars) go over friends' heads and are exempt.

import { WORLD_W, WORLD_H, DEF, ORC, T, UNITS, C } from '../config.js';
import { S_MOVE, CAP as FULL, FINE_CELL as FINE, FINE_W as FW, FINE_H as FH } from './sim.js'; // (FULL: bodies that fit in one fine cell, as for the attackers)

const LANE = 6;            // on a wall walk: how far ahead a friend still blocks (m)
const LANE_HALF = 0.5;     // ... and half the width of that lane
const FLAT_LANE = 60;      // on the flat: how far along his line of fire a rank of friends blocks (m)
const FLAT_HALF = 1.1;     // ... and half its width: a man that close to it is in the way, however the ranks are staggered
const RANK_GAP = 0.9;      // friends closer together than this in depth stand in one rank
const SPREAD2 = 150 * 150; // on the flat, how far from his post a man will go for a line of fire
const BUF = new Float32Array(64); // (the depths of the friends in a line, sorted to count their ranks)
const COL = new Float32Array(256); // (the depths in a line across read for a man looking for a place: _line)
const DEPTH_HALF = 1.0;    // half the width of the band in which the ranks ahead of a man on the flat set his posture
const REACH2 = 30 * 30;    // on a wall, a man will not go further than this from his post for a firing position
const ARC2 = 0.067;        // cos^2 of 75 degrees

/** The ranks among the first m depths in BUF: depths closer than RANK_GAP together are one rank. */
function ranksIn(m) {
  if (m < 2) return m;
  const a = BUF.subarray(0, m).sort();
  let r = 1;
  for (let k = 1; k < m; k++) if (a[k] - a[k - 1] > RANK_GAP) r++;
  return r;
}

export const postMethods = {
  /**
   * Friends in the way of a shot from x,y along the unit vector ux,uy on level `lv`: on a wall, the
   * standing defenders on foot in the lane; on the flat, the ranks of them along the line of fire. A
   * vehicle or gun in the way blocks outright (returns 9).
   */
  _lane(i, x, y, ux, uy, lv) {
    const len = lv ? LANE : FLAT_LANE, x1 = x + ux * len, y1 = y + uy * len;
    const cx0 = Math.max(0, ((Math.min(x, x1) - 3) / FINE) | 0), cx1 = Math.min(FW - 1, ((Math.max(x, x1) + 3) / FINE) | 0);
    const cy0 = Math.max(0, ((Math.min(y, y1) - 3) / FINE) | 0), cy1 = Math.min(FH - 1, ((Math.max(y, y1) + 3) / FINE) | 0);
    const { head, next, team, alive, el, type, state, rad } = this, X = this.x, Y = this.y, tr = this.tier[this.map.cellOf(x, y)];
    let n = 0, m = 0, a0 = 1e9, a1 = -1e9;
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      for (let j = head[cy * FW + cx]; j >= 0; j = next[j]) {
        if (j === i || team[j] !== DEF || !alive[j] || el[j] !== lv) continue;
        const dx = X[j] - x, dy = Y[j] - y, along = dx * ux + dy * uy;
        if (along < 0.45) continue;
        if (!lv && tr !== this.tier[this.map.cellOf(X[j], Y[j])]) continue; // (men in another court stand above or below the shot)
        const cls = UNITS[type[j]].cls;
        let lat = dx * uy - dy * ux; if (lat < 0) lat = -lat;
        if (cls === C.VEH || cls === C.GUN) { if (along < LANE + 2 && lat < rad[j] + 0.3) return 9; continue; }
        if (cls !== C.INF || along > len || state[j] === S_MOVE) continue;
        if (along <= LANE && lat < DEPTH_HALF) { if (along < a0) a0 = along; if (along > a1) a1 = along; }
        if (lv) { if (lat < LANE_HALF) n++; } else if (lat < FLAT_HALF && m < 64) BUF[m++] = along;
      }
    }
    // (the ranks just ahead: none, one, or two and more, told apart by how far apart in depth the nearest and furthest stand)
    this._ranksAhead = a1 < a0 ? 0 : a1 - a0 < 0.9 ? 1 : 2;
    return lv ? n : ranksIn(m);
  },

  /**
   * On the flat: the depths (along ux,uy, from lo to hi) of the friends in the line through px,py, and of the men
   * on their way to a place in it, into COL. Returns how many. See _ranksAt.
   */
  _line(i, px, py, ux, uy, lo, hi) {
    const ax = px + ux * lo, ay = py + uy * lo, bx = px + ux * hi, by = py + uy * hi;
    const cx0 = Math.max(0, ((Math.min(ax, bx) - 2) / FINE) | 0), cx1 = Math.min(FW - 1, ((Math.max(ax, bx) + 2) / FINE) | 0);
    const cy0 = Math.max(0, ((Math.min(ay, by) - 2) / FINE) | 0), cy1 = Math.min(FH - 1, ((Math.max(ay, by) + 2) / FINE) | 0);
    const { head, next, team, alive, el, type, state, resT, resU } = this, X = this.x, Y = this.y, tr = this.tier[this.map.cellOf(px, py)];
    let m = 0;
    const add = (dx, dy) => {
      const along = dx * ux + dy * uy;
      let lat = dx * uy - dy * ux; if (lat < 0) lat = -lat;
      if (lat < FLAT_HALF && along >= lo && along <= hi && m < COL.length) COL[m++] = along;
    };
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      // a man on his way to a place in this line stands in it already
      const f = cy * FW + cx, o = resU[f];
      if (resT[f] > this.time && o >= 0 && o !== i && alive[o] && state[o] === S_MOVE && ((this.ty[o] / FINE) | 0) * FW + ((this.tx[o] / FINE) | 0) === f) add(this.tx[o] - px, this.ty[o] - py);
      for (let j = head[cy * FW + cx]; j >= 0; j = next[j]) {
        if (j === i || team[j] !== DEF || !alive[j] || el[j] || state[j] === S_MOVE || UNITS[type[j]].cls !== C.INF || tr !== this.tier[this.map.cellOf(X[j], Y[j])]) continue;
        add(X[j] - px, Y[j] - py);
      }
    }
    return m;
  },

  /**
   * The ranks, before and behind, in a line _line has read (m depths), for a man standing at depth dp in it, not
   * counting his own rank. He may stand there if it is no more than two: he is then at most third, and in front of
   * no one's third.
   */
  _ranksAt(m, dp) {
    let n = 0;
    for (let k = 0; k < m && n < BUF.length; k++) { const v = COL[k] - dp; if (v >= -FLAT_LANE && v <= FLAT_LANE && (v <= -RANK_GAP || v >= RANK_GAP)) BUF[n++] = v; }
    return ranksIn(n);
  },

  /** How far ahead of x,y (along ux,uy) the foremost man of group g standing still is: looked up at most every 2 s a group. */
  _frontOf(g, x, y, ux, uy) {
    const F = (this._fronts ||= new Map());
    let f = F.get(g);
    if (!f || this.time - f.t > 2) {
      let best = -1e9, bx = x, by = y;
      for (let j = 0; j < this.n; j++) if (this.alive[j] && this.grp[j] === g && !this.el[j] && this.state[j] !== S_MOVE) { const a = this.x[j] * ux + this.y[j] * uy; if (a > best) { best = a; bx = this.x[j]; by = this.y[j]; } }
      f = { t: this.time, x: bx, y: by }; F.set(g, f);
    }
    return Math.max(0, (f.x - x) * ux + (f.y - y) * uy);
  },

  /** Is an attacker within a few meters on the same level? */
  _orcClose(x, y, lv) {
    const fx = (x / FINE) | 0, fy = (y / FINE) | 0;
    for (let cy = Math.max(0, fy - 2); cy <= Math.min(FH - 1, fy + 2); cy++) for (let cx = Math.max(0, fx - 2); cx <= Math.min(FW - 1, fx + 2); cx++) {
      for (let j = this.head[cy * FW + cx]; j >= 0; j = this.next[j]) {
        if (this.team[j] !== ORC || !this.alive[j] || this.el[j] !== lv) continue;
        const dx = this.x[j] - x, dy = this.y[j] - y;
        if (dx * dx + dy * dy < 25) return true;
      }
    }
    return false;
  },

  /** Is the spot px,py clear of other standing defenders on level `lv`? */
  _spotFree(px, py, lv, i) {
    const fx = (px / FINE) | 0, fy = (py / FINE) | 0;
    for (let cy = Math.max(0, fy - 1); cy <= Math.min(FH - 1, fy + 1); cy++) for (let cx = Math.max(0, fx - 1); cx <= Math.min(FW - 1, fx + 1); cx++) {
      for (let j = this.head[cy * FW + cx]; j >= 0; j = this.next[j]) {
        if (j === i || this.team[j] !== DEF || !this.alive[j] || this.el[j] !== lv) continue;
        const dx = this.x[j] - px, dy = this.y[j] - py;
        if (dx * dx + dy * dy < 0.7) return false;
      }
    }
    return true;
  },

  /**
   * Twice a second for a defender on foot who is standing still: his rank (0-2 may fire, 3 has
   * no line of fire) and his posture (0 standing, 1 kneeling, 2 prone).
   */
  _post(i, d, x, y, eg, c) {
    const lv = eg ? 1 : 0, w = d.wdef;
    if (!w || w.arc) { this.rank[i] = 0; this.pose[i] = 0; return; }
    let ux, uy, parapet = false;
    if (eg) {
      // on a wall he faces out over the parapet, unless what he is shooting at is inside the walls
      const s = this.segs[this.mseg[c]];
      ux = s.nx; uy = s.ny;
      const t = this.target[i];
      if (t >= 0 && this.alive[t] && (this.x[t] - x) * ux + (this.y[t] - y) * uy < 0) { ux = -ux; uy = -uy; }
      else parapet = (x - s.x) * s.nx + (y - s.y) * s.ny > s.half - 2.3;
    } else {
      // on the flat the ranks are the formation's: counted along the way it faces, not the way he aims (a man in a
      // line three deep who fires half left is not blocked by the next file of his own line)
      const g = this.grp[i], fl = Math.hypot(this.gFaceX[g], this.gFaceY[g]);
      if (fl > 0.5) { ux = this.gFaceX[g] / fl; uy = this.gFaceY[g] / fl; } else { ux = Math.cos(this.rot[i]); uy = Math.sin(this.rot[i]); }
    }
    const n = this._lane(i, x, y, ux, uy, lv);
    let rank, pose;
    if (eg) { rank = n === 0 ? 0 : n === 1 ? 1 : 3; pose = n === 0 && parapet ? 1 : 0; }
    else { rank = n > 2 ? 3 : n; const k = Math.max(n, this._ranksAhead); pose = k === 0 ? 2 : k === 1 ? 1 : 0; }
    // he stands easy until there is something to shoot at, and gets to his feet with an enemy at arm's length
    if (rank === 3 || d.cmd || (this.target[i] < 0 && this.time - this.fireT[i] > 12) || this._orcClose(x, y, lv)) pose = 0;
    this.rank[i] = rank; this.pose[i] = pose;
    // too many bodies in one spot: shuffle out of it
    if (this.time >= this.seekT[i] && this.occ[(((y / FINE) | 0) * FW + ((x / FINE) | 0)) * 2 + lv] > FULL) this._settle(i, d, x, y, eg);
  },

  /** May a man on a wall (outward normal this._anx,_any) fire at something offset ex,ey from him? */
  _arc(j, ex, ey, e2) {
    if (!this._arcOn || this.el[j]) return true;           // along the wall top itself: no parapet in the way
    const o = ex * this._anx + ey * this._any;
    if (o * o < ARC2 * e2) return false;                   // along the wall
    return o > 0 || e2 < 3600;                             // out over the parapet, or down inside the walls close by
  },

  /** Send defender i to px,py on his own account (not an order: his post stays where it was). */
  _goPost(i, d, x, y, px, py) {
    this.tx[i] = px; this.ty[i] = py; this.state[i] = S_MOVE; this.ord[i] = -1; this.target[i] = -1; this.target2[i] = -1;
    const walk = Math.hypot(px - x, py - y) / (d.speed || 1), f = ((py / FINE) | 0) * FW + ((px / FINE) | 0);
    this.aux[i] = this.time + 6 + walk * 3;
    // (the place is his while he walks there: nobody else takes it, and the line through it counts him: see _line)
    this.resT[f] = this.time + Math.max(8, 4 + walk * 1.5); this.resU[f] = i;
    this.stats.reposts++;
  },

  /** A man with no line of fire looks for a place that has one. Returns true if he sets off for it. */
  _seek(i, d, x, y, eg, c) {
    this.seekT[i] = this.time + 3 + (i % 7) * 0.2;
    const ax = this.ax[i], ay = this.ay[i], lv = eg ? 1 : 0, tr0 = this.tier[this.map.cellOf(x, y)];
    let bx = 0, by = 0, bd = 1e9;
    const tryAt = (px, py, extra) => {
      if (px < 3 || py < 3 || px > WORLD_W - 3 || py > WORLD_H - 3) return;
      if ((px - ax) * (px - ax) + (py - ay) * (py - ay) > (eg ? REACH2 : SPREAD2)) return;
      const dd = (px - x) * (px - x) + (py - y) * (py - y) + extra;
      if (dd >= bd) return;
      const pc = this.map.cellOf(px, py);
      if (this.elevD[pc] !== eg || this.mtype[pc] === T.CLIFF || (!eg && (this.mtype[pc] === T.STAIR || this.tier[pc] !== tr0))) return;
      if (this.resT[((py / FINE) | 0) * FW + ((px / FINE) | 0)] > this.time || !this._spotFree(px, py, lv, i)) return;
      bd = dd; bx = px; by = py;
    };
    if (eg) {
      // free places at the parapet of his own stretch of wall and the next few: front rank first, then the second
      const k0 = this.mseg[c], g0 = this.segs[k0].group;
      for (let dk = -3; dk <= 3; dk++) {
        const s = this.segs[k0 + dk];
        if (!s || s.group !== g0 || s.breached) continue;
        const m = Math.floor(s.len / 1.2);
        for (let r = 0; r < 2; r++) {
          const off = s.half - (r ? 2.6 : 1.0);
          for (let q = 0; q < m; q++) { const u = (q + 0.5) * 1.2 - (m * 1.2) / 2; tryAt(s.x + s.tx * u + s.nx * off, s.y + s.ty * u + s.ny * off, r ? 40 : 0); }
        }
      }
    } else {
      // on the flat: forward into a gap in the ranks ahead, else out to the side, as near as there is a place, and up
      // level with the front of his formation (its first three ranks), or at his own depth if that is all there is.
      // A place must leave the line through it no more than three ranks deep, so he stands in front of nobody.
      // (the formation's facing, not where he is aiming: sideways is across the formation)
      const g = this.grp[i], fl = Math.hypot(this.gFaceX[g], this.gFaceY[g]);
      const ux = fl > 0.5 ? this.gFaceX[g] / fl : Math.cos(this.rot[i]), uy = fl > 0.5 ? this.gFaceY[g] / fl : Math.sin(this.rot[i]), lx = -uy, ly = ux;
      // (each line across is read once, for every depth tried in it)
      const f = this._frontOf(g, x, y, ux, uy), hi = FLAT_LANE + Math.max(f, 4.8);
      const inLine = (px, py, depths) => {
        let m = -1;
        for (const dp of depths) {
          if (dp < 0) continue;
          bd = 1e9; tryAt(px + ux * dp, py + uy * dp, 0);
          if (bd > 1e8) continue;
          if (m < 0) m = this._line(i, px, py, ux, uy, -FLAT_LANE, hi);
          if (this._ranksAt(m, dp) <= 2) { this._goPost(i, d, x, y, bx, by); return true; }
        }
        return false;
      };
      if (inLine(x, y, [1.6, 3.2, 4.8].filter((dp) => dp <= f + 0.3))) return true; // (a gap: never past the front)
      const depths = f > 1 ? [f, f - 1.8, f - 3.6, 0] : [0];
      for (let k = 1; k * 1.6 <= 150; k++) for (let sg = -1; sg <= 1; sg += 2) if (inLine(x + lx * 1.6 * k * sg, y + ly * 1.6 * k * sg, depths)) return true;
      this.seekT[i] = this.time + 8 + (i % 5) * 0.4; // (nowhere: a long look, and not again soon)
      return false;
    }
    if (bd > 1e8) { this.seekT[i] = this.time + 5 + (i % 5) * 0.3; return false; }
    this._goPost(i, d, x, y, bx, by);
    return true;
  },

  /** A man standing in an over-full spot moves to the nearest ground on his level with room. */
  _settle(i, d, x, y, eg) {
    this.seekT[i] = this.time + 2 + (i % 5) * 0.3;
    const fx = (x / FINE) | 0, fy = (y / FINE) | 0, lv = eg ? 1 : 0, ax = this.ax[i], ay = this.ay[i], tr0 = this.tier[this.map.cellOf(x, y)];
    const home = (x - ax) * (x - ax) + (y - ay) * (y - ay);
    for (let r = 1; r <= 4; r++) {
      let bx = -1, by = 0, bd = 1e9;
      for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (Math.max(ox < 0 ? -ox : ox, oy < 0 ? -oy : oy) !== r) continue;
        const cx = fx + ox, cy = fy + oy;
        if (cx < 1 || cy < 1 || cx >= FW - 1 || cy >= FH - 1) continue;
        const f = cy * FW + cx;
        if (this.occ[f * 2 + lv] > 1 || this.resT[f] > this.time) continue;
        const px = cx * FINE + 1, py = cy * FINE + 1, pc = this.map.cellOf(px, py);
        if (this.elevD[pc] !== eg || this.mtype[pc] === T.CLIFF || (!eg && (this.mtype[pc] === T.STAIR || this.tier[pc] !== tr0))) continue;
        const da = (px - ax) * (px - ax) + (py - ay) * (py - ay);
        if (da > REACH2 && da > home) continue; // (a man who never reached his post may still shuffle, but not further from it)
        const dd = ox * ox + oy * oy + ((i + cx * 3 + cy) % 3) * 0.1;
        if (dd < bd) { bd = dd; bx = px; by = py; }
      }
      if (bx >= 0) { this._goPost(i, d, x, y, bx, by); return true; }
    }
    return false;
  },
};
