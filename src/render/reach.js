// The ground the range overlays cover, worked out once in a while rather than drawn as hundreds of circles every frame.
//
// A layer is one weapon (Weapon Range) or one battery (Artillery Range): the places its shooters stand, each with his
// reach and minimum range. The ground it covers is sampled on a grid of nodes STEP apart: a node is covered when some
// shooter has it within reach and outside his minimum and, for direct fire, sees it (the Sim's own line of sight,
// Sim._los, and the wall's arc: a man on a wall cannot fire along it, nor far down inside it; see sim/posts.js, _arc).
// The edge of the covered ground is then traced (marching squares) into closed outlines, which the overlay projects
// and fills each frame: a few hundred points, where the circles were tens of thousands.
//
// Lines of sight are not cheap, so the work is done a slice at a time (`work`), a few milliseconds a frame, and the
// last finished picture stays up while the next is worked out.

import { WORLD_W, WORLD_H } from '../config.js';

export const STEP = 8;          // between nodes (m)
const EDGE = STEP;              // how far past the edge a node's value still counts (keeps the edge where it is)
const MIN_AREA = 600;          // outlines smaller than this (m²) are left out
const ARC2 = 0.067;             // cos^2 of 75 degrees, as in sim/posts.js
const GX = Math.ceil(WORLD_W / STEP), GY = Math.ceil(WORLD_H / STEP);

/**
 * Shooters for a layer: one man for every `cell` m square (and level) in which some stand, with his reach. Lines of
 * sight from men a few meters apart are all but the same, and this keeps a garrison of thousands to a few hundred.
 */
export function shootersOf(sim, ids, w, cell = 12) {
  for (let size = cell; ; size *= 1.5) {
    const seen = new Set(), out = [];
    for (const i of ids) {
      const x = sim.x[i], y = sim.y[i], el = sim.el[i], k = ((((y / size) | 0) * 4096 + ((x / size) | 0)) * 4) + el;
      if (seen.has(k)) continue;
      seen.add(k);
      const c = sim.map.cellOf(x, y), s = el ? sim.segs[sim.mseg[c]] : null;
      out.push({ x, y, r: w.range * sim.reachAt(x, y), min: w.min || 0, wall: !!s, nx: s ? s.nx : 0, ny: s ? s.ny : 0 });
    }
    if (out.length <= 300 || size > 200) return out;
  }
}

export class ReachMap {
  constructor() {
    this.job = null;       // the layers being worked out
    this.shown = new Map(); // key -> outlines of the last finished picture: [Float32Array x, y, z, x, y, z, ...]
    this.sig = '';          // what the shown picture is of
    this.doneT = -1e9;      // when it was finished
  }

  /**
   * Start working out `layers` ([{ key, pts: [{ x, y, r, min, wall, nx, ny }], los }]) for `sim`. `sig` says what they
   * are of: while the work is under way the old picture stays up if it was of the same thing, else the new one is
   * shown layer by layer as each is done.
   */
  begin(sim, layers, sig, now) {
    this.job = { sim, layers, sig, at: 0, cur: null, out: new Map(), t: now };
    if (sig !== this.sig) { this.shown = this.job.out; this.sig = sig; }
  }

  get busy() { return !!this.job; }

  /** Work for about `ms` milliseconds. Returns true once the picture is finished. */
  work(ms) {
    const job = this.job;
    if (!job) return true;
    const t0 = performance.now();
    while (job.at < job.layers.length) {
      if (!job.cur) job.cur = this._prep(job.sim, job.layers[job.at]);
      const L = job.cur;
      if (!this._nodes(job.sim, L, t0, ms)) return false;
      job.out.set(L.key, this._trace(job.sim, L));
      job.cur = null; job.at++;
      if (performance.now() - t0 > ms) return job.at >= job.layers.length && this._finish();
    }
    return this._finish();
  }

  _finish() {
    const job = this.job;
    if (!job) return true;
    this.shown = job.out; this.sig = job.sig; this.doneT = job.t; this.job = null;
    return true;
  }

  /** The nodes a layer can touch, and its shooters. */
  _prep(sim, layer) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of layer.pts) { x0 = Math.min(x0, p.x - p.r - EDGE); y0 = Math.min(y0, p.y - p.r - EDGE); x1 = Math.max(x1, p.x + p.r + EDGE); y1 = Math.max(y1, p.y + p.r + EDGE); }
    // (a node beyond the grid on every side stays outside, so that every outline closes)
    const gx0 = Math.max(-1, Math.floor(x0 / STEP)), gy0 = Math.max(-1, Math.floor(y0 / STEP));
    const gx1 = Math.min(GX + 1, Math.ceil(x1 / STEP)), gy1 = Math.min(GY + 1, Math.ceil(y1 / STEP));
    const W = gx1 - gx0 + 1, H = gy1 - gy0 + 1;
    return { key: layer.key, pts: layer.pts, los: layer.los, gx0, gy0, W, H, v: new Float32Array(W * H).fill(-EDGE), k: 0 };
  }

  /** Value the layer's nodes: how far inside the covered ground each is (in meters, -EDGE to EDGE). */
  _nodes(sim, L, t0, ms) {
    const { pts, los, gx0, gy0, W, H, v } = L, n = W * H, m = pts.length, map = sim.map;
    for (; L.k < n; L.k++) {
      if ((L.k & 63) === 0 && performance.now() - t0 > ms) return false;
      const gx = gx0 + (L.k % W), gy = gy0 + ((L.k / W) | 0);
      if (gx < 0 || gy < 0 || gx > GX || gy > GY || gx === gx0 || gy === gy0 || gx === gx0 + W - 1 || gy === gy0 + H - 1) continue;
      const x = Math.min(WORLD_W - 0.5, gx * STEP), y = Math.min(WORLD_H - 0.5, gy * STEP);
      const top = los && sim.elev[map.cellOf(x, y)]; // (a node on a wall walk: men on the walls fire at it whatever their arc)
      let best = -EDGE;
      for (let q = 0; q < m && best < EDGE; q++) {
        const p = pts[q], ex = x - p.x, ey = y - p.y, e2 = ex * ex + ey * ey;
        if (e2 > (p.r + EDGE) * (p.r + EDGE)) continue;
        const d = Math.sqrt(e2);
        let val = Math.min(p.r - d, p.min > 0 ? d - p.min : EDGE, EDGE);
        if (val <= best) continue;
        // inside the reach, it must also be seen (just outside it, the value alone places the edge)
        if (val > 0 && los) {
          if (p.wall && !top) { const o = ex * p.nx + ey * p.ny; if (o * o < ARC2 * e2 || (o <= 0 && e2 >= 3600)) continue; }
          if (!sim._los(p.x, p.y, x, y)) continue;
        }
        best = val;
      }
      v[L.k] = best;
    }
    return true;
  }

  /** Trace the edge of the covered ground (value 0) into closed outlines. */
  _trace(sim, L) {
    const { gx0, gy0, W, H, v } = L;
    const at = (gx, gy) => v[gy * W + gx];
    // edges: horizontal (gx, gy)-(gx+1, gy) is 2k, vertical (gx, gy)-(gx, gy+1) is 2k+1, with k = gy * W + gx
    const hE = (gx, gy) => (gy * W + gx) * 2, vE = (gx, gy) => (gy * W + gx) * 2 + 1;
    const segA = [], segB = [];
    for (let gy = 0; gy < H - 1; gy++) for (let gx = 0; gx < W - 1; gx++) {
      const a = at(gx, gy), b = at(gx + 1, gy), c = at(gx + 1, gy + 1), d = at(gx, gy + 1);
      const cs = (a > 0 ? 1 : 0) | (b > 0 ? 2 : 0) | (c > 0 ? 4 : 0) | (d > 0 ? 8 : 0);
      if (cs === 0 || cs === 15) continue;
      const e0 = hE(gx, gy), e1 = vE(gx + 1, gy), e2 = hE(gx, gy + 1), e3 = vE(gx, gy);
      const seg = (p, q) => { segA.push(p); segB.push(q); };
      const mid = (a + b + c + d) / 4 > 0;
      switch (cs) {
        case 1: case 14: seg(e3, e0); break;
        case 2: case 13: seg(e0, e1); break;
        case 3: case 12: seg(e3, e1); break;
        case 4: case 11: seg(e1, e2); break;
        case 6: case 9: seg(e0, e2); break;
        case 7: case 8: seg(e3, e2); break;
        case 5: if (mid) { seg(e0, e1); seg(e2, e3); } else { seg(e3, e0); seg(e1, e2); } break;
        case 10: if (mid) { seg(e3, e0); seg(e1, e2); } else { seg(e0, e1); seg(e2, e3); } break;
      }
    }
    // each crossed edge is shared by exactly two segments: walk from one to the next round each outline
    const ns = segA.length, first = new Map(), used = new Uint8Array(ns);
    for (let s = 0; s < ns; s++) for (const e of [segA[s], segB[s]]) { const f = first.get(e); if (f === undefined) first.set(e, [s]); else f.push(s); }
    const point = (e, out) => {
      const k = e >> 1, gx = k % W, gy = (k / W) | 0, vert = e & 1, va = at(gx, gy), vb = vert ? at(gx, gy + 1) : at(gx + 1, gy);
      const t = va / (va - vb), x = (gx0 + gx + (vert ? 0 : t)) * STEP, y = (gy0 + gy + (vert ? t : 0)) * STEP;
      const cx = Math.max(0, Math.min(WORLD_W - 0.01, x)), cy = Math.max(0, Math.min(WORLD_H - 0.01, y));
      out.push(cx, cy, sim.surfZ(cx, cy) + 0.3);
    };
    const loops = [];
    for (let s0 = 0; s0 < ns; s0++) {
      if (used[s0]) continue;
      const out = [];
      let s = s0, e = segA[s0];
      point(e, out);
      for (let guard = 0; guard < ns + 1; guard++) {
        used[s] = 1;
        e = segA[s] === e ? segB[s] : segA[s];
        const pair = first.get(e), nx = pair[0] === s ? pair[1] : pair[0];
        if (nx === undefined || used[nx]) break;
        point(e, out);
        s = nx;
      }
      // (specks, a stretch of hillside seen through a gap, or a hole as small, say nothing the player can use: left out)
      let area = 0;
      for (let k = 0, m = out.length; k < m; k += 3) { const j = (k + 3) % m; area += out[k] * out[j + 1] - out[j] * out[k + 1]; }
      if (out.length >= 9 && Math.abs(area) / 2 >= MIN_AREA) loops.push(Float32Array.from(out));
    }
    return loops;
  }
}
