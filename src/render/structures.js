// Builds the fortress: the Deeping Wall, the Hornburg's ring wall with its bastions and gatehouse, the two inner
// courts stepping up to the cliff with the hall and the horn tower, the causeway, stairs, and the wreckage of
// anything breached. Where things stand is the map's business (src/map.js): nothing is drawn here that the map
// does not know about, so what looks solid is solid and what looks like a stair can be climbed. It is assembled from independent pieces that are cached, so when a section falls only
// that section (and its neighbors' torn ends) is rebuilt.
//
// Stone carries MAT.ASHLAR everywhere: the shader lays coursed blocks on upright faces and
// flagstones on level ones.

import { MeshBuilder } from './mesh.js';
import { dim } from './models/figure.js';
import { MAT } from './materials.js';
import { KEEP, N_WALL, N_RING, WALL_HALF } from '../map.js';
import { WALL_H, PLATEAU_Z, RING_TOP, WAY_STEP, T, PARAPET_H } from '../config.js';

const STONE = [0.56, 0.55, 0.52], STONE_LT = [0.66, 0.65, 0.61], STONE_DK = [0.42, 0.41, 0.39], PAVE = [0.5, 0.48, 0.44];
const CORE = [0.31, 0.29, 0.27]; // rubble core exposed where masonry has been torn away
const WOOD = [0.36, 0.25, 0.15], DARK = [0.05, 0.05, 0.05], SLATE = [0.25, 0.27, 0.31], IRON = [0.2, 0.2, 0.22];
const LAMP = [0.95, 0.62, 0.26];  // a window with a light behind it
const DEG = Math.PI / 180, TAU = Math.PI * 2;

let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** A dark slit (or a lit one) set into a face: drawn in the current frame, looking along +x. */
function slit(m, x, y, z, w, h, lit = false) {
  m.withMat(lit ? MAT.EMIT : MAT.PLAIN, () => m.box(x, y, z, 0.06, w, h, lit ? LAMP : DARK));
}

/**
 * Battlements along the edge from p to q (z = walkway height), facing n. Heavy and plain, as on the Hornburg: a
 * breast wall with a string course under it, and broad merlons with a weathered coping, each with one loop; between
 * them narrow embrasures with a sloped sill. No two merlons are quite alike, and here and there one is broken.
 */
function battlement(m, p, q, z, n, col = STONE_LT) {
  const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
  if (L < 0.2) return;
  // (the merlons' places are counted along the world, not along this stretch, so they keep their rhythm from one
  // stretch of wall to the next instead of starting again at every joint)
  const PITCH = 3.6, s0 = (p[0] * 0.731 + p[1] * 0.683), h01 = (k) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  m.frame([p[0], p[1], z], n, [dx / L, dy / L], () => {
    m.box(0.16, L / 2, -0.62, 0.5, L, 0.34, STONE_DK);                    // string course under the parapet
    m.box(0.02, L / 2, PARAPET_H / 2, 0.78, L, PARAPET_H, col);           // breast wall
    const k0 = Math.floor(s0 / PITCH), off = s0 - k0 * PITCH;
    for (let k = -1; k * PITCH - off < L; k++) {
      const c0 = k * PITCH - off, a = Math.max(0, c0 + 0.5), b = Math.min(L, c0 + PITCH - 0.6);   // a merlon, less the embrasure after it
      if (b - a < 0.5) continue;
      const id = k0 + k, r = h01(id), broken = r > 0.9, h = broken ? 0.5 + h01(id + 0.5) * 0.7 : 1.45 + (r - 0.5) * 0.14, y = (a + b) / 2, w = b - a;
      m.box(0.02, y, PARAPET_H + h / 2, 0.78, w, h, col);
      if (!broken) {
        const e = 0.47, t = 0.2;
        const zc = PARAPET_H + h;
        m.prism([[0.02 - e, a - 0.06, zc], [0.02 + e, a - 0.06, zc], [0.02 + e, b + 0.06, zc], [0.02 - e, b + 0.06, zc]],
          [[0.02 - e + t, a + 0.08, zc + 0.26], [0.02 + e - t, a + 0.08, zc + 0.26], [0.02 + e - t, b - 0.08, zc + 0.26], [0.02 - e + t, b - 0.08, zc + 0.26]], STONE);
        if (w > 1.6) slit(m, 0.42, y, PARAPET_H + h * 0.5, 0.14, h * 0.62);
      } else if (w > 1.2) {
        m.box(0.02, a + w * 0.3, PARAPET_H + h + 0.2, 0.7, w * 0.36, 0.4, STONE_DK, 0, 0.12);   // a stump of it still standing
      }
    }
  });
}

/** Stepped buttress against a face: standing at o, projecting along n, `w` wide, from z0 up to z1. */
function buttress(m, o, n, t, w, z0, z1, d = 2.0, col = STONE_DK) {
  const h = z1 - z0;
  m.frame([o[0], o[1], 0], n, t, () => {
    m.extrudeY([[-0.3, z0], [d, z0], [d * 0.72, z0 + h * 0.42], [d * 0.72 - 0.25, z0 + h * 0.5], [d * 0.4, z0 + h * 0.8], [d * 0.4 - 0.25, z0 + h * 0.86], [-0.3, z1]], -w / 2, w / 2, col);
  });
}

/** Slice of the ring wall between two angles and two heights. */
function arcPrism(m, a0, a1, ri, ro, z0, z1, col, caps = true) {
  const P = (a, r) => [KEEP.cx + Math.cos(a) * r, KEEP.cy + Math.sin(a) * r];
  const am = (a0 + a1) / 2, ox = Math.cos(am), oy = Math.sin(am);
  m.wall(P(a0, ro), P(a1, ro), z0, z1, ox, oy, col);
  m.wall(P(a0, ri), P(a1, ri), z0, z1, -ox, -oy, col);
  m.floor(P(a0, ri), P(a0, ro), P(a1, ro), P(a1, ri), z1, PAVE);
  if (caps) {
    m.wall(P(a0, ri), P(a0, ro), z0, z1, Math.sin(a0), -Math.cos(a0), col);
    m.wall(P(a1, ri), P(a1, ro), z0, z1, -Math.sin(a1), Math.cos(a1), col);
  }
}

/**
 * What is left of a fallen stretch of the Deeping Wall: broken stubs standing where it tore away
 * from the intact masonry, and a low jagged ridge of footings and rubble between them.
 * capA / capB: the neighboring section on that side still stands.
 */
function brokenWall(m, a, b, s, H, BASE, capA, capB) {
  seed = 777 + s.id * 31;
  const n = 7;
  const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  for (let k = 0; k < n; k++) {
    const u0 = k / n, u1 = (k + 1) / n, um = (u0 + u1) / 2;
    // tall ragged stubs at the torn ends, little more than footings in the middle
    let h = 0.8 + rnd() * 1.6;
    if (capA && um < 0.3) h = Math.max(h, H * (0.75 - um * 1.8) + rnd() * 2);
    if (capB && um > 0.7) h = Math.max(h, H * (0.75 - (1 - um) * 1.8) + rnd() * 2);
    const oa = lerp2(a.o, b.o, u0), ob = lerp2(a.o, b.o, u1), ia = lerp2(a.i, b.i, u0), ib = lerp2(a.i, b.i, u1);
    // knock the outer and inner faces back by different amounts so the break looks torn, not sawn
    const io = 0.3 + rnd() * 1.2, ii = 0.3 + rnd() * 1.2;
    const sh = (p, d, sx, sy) => [p[0] - sx * d, p[1] - sy * d];
    const OA = sh(oa, io, s.nx, s.ny), OB = sh(ob, io, s.nx, s.ny), IA = sh(ia, -ii, s.nx, s.ny), IB = sh(ib, -ii, s.nx, s.ny);
    const top = h, tz = top + (rnd() - 0.5) * 0.6;
    m.wall(OA, OB, BASE, top, s.nx, s.ny, STONE);
    m.wall(IA, IB, BASE, tz, -s.nx, -s.ny, STONE);
    m.quad([IA[0], IA[1], tz], [OA[0], OA[1], top], [OB[0], OB[1], top], [IB[0], IB[1], tz], CORE);
    m.quad([IA[0], IA[1], tz], [IB[0], IB[1], tz], [OB[0], OB[1], top], [OA[0], OA[1], top], CORE);
    if (k === 0 || k === n - 1) {
      const P = k === 0 ? [OA, IA] : [OB, IB], t = k === 0 ? -1 : 1;
      m.wall(P[0], P[1], BASE, Math.min(top, tz), s.tx * t, s.ty * t, STONE_DK);
    }
  }
}

/** Fallen masonry (or splintered timber, at a gate) heaped where a section came down. */
function rubble(m, map, s) {
  seed = 1000 + s.id * 77;
  const gate = s.kind === 'gate' || s.kind === 'postern' || s.kind === 'door';
  const gz = gate ? PLATEAU_Z : map.groundZ(s.x, s.y);
  const n = gate ? 12 : 80;
  for (let k = 0; k < n; k++) {
    const u = (rnd() - 0.5) * (s.len + 4), v = (rnd() + rnd() - 1) * (gate ? 5 : 10);
    const d = Math.abs(v) / 10, sz = 0.35 + rnd() * rnd() * (gate ? 1.2 : 2.4), hgt = gate ? 0.3 : Math.max(0.25, (1 - d) * 2.8 * rnd());
    const x = s.x + s.tx * u + s.nx * v, y = s.y + s.ty * u + s.ny * v, a = rnd() * 6.28, sh = 0.7 + rnd() * 0.5;
    const wood = gate && k % 2 === 1;
    m.mat = wood ? MAT.TIMBER : MAT.ASHLAR;
    m.frameBox([x, y, gz + hgt + sz * 0.3], [Math.cos(a) * sz, Math.sin(a) * sz, (rnd() - 0.5) * sz * 0.6], [-Math.sin(a) * sz * 0.7, Math.cos(a) * sz * 0.7, (rnd() - 0.5) * sz * 0.3], [0, 0, sz * 0.5], dim(wood ? WOOD : STONE, sh));
  }
  m.mat = MAT.ASHLAR;
}

/** Raised roadway along a sampled path, with retaining walls, a coped parapet and piers; it ends on the ground at its foot. */
function ramp(m, map, line, half, zOf) {
  const base = -3;   // the height the retaining walls and their buttresses are carried down to
  const pts = [];
  for (let i = 0; i < line.length; i += 3) pts.push(line[i]);
  if (pts[pts.length - 1] !== line[line.length - 1]) pts.push(line[line.length - 1]);
  const edge = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    // (where the ground under an edge stands higher than the roadway would, the roadway lies on the ground)
    const z = zOf(p.t), L = [p.x + nx * half, p.y + ny * half], R = [p.x - nx * half, p.y - ny * half];
    return { c: [p.x, p.y], l: L, r: R, nx, ny, tx: dx / l, ty: dy / l, z, zl: Math.max(z, map.terrZ(L[0], L[1]) + 0.05), zr: Math.max(z, map.terrZ(R[0], R[1]) + 0.05) };
  });
  const BAT = 0.9;
  for (let i = 0; i < edge.length - 1; i++) {
    const a = edge[i], b = edge[i + 1], cen = [(a.c[0] + b.c[0]) / 2, (a.c[1] + b.c[1]) / 2, (a.z + b.z) / 2 - 2];
    m.quadOut([a.l[0], a.l[1], a.zl], [a.r[0], a.r[1], a.zr], [b.r[0], b.r[1], b.zr], [b.l[0], b.l[1], b.zl], [cen[0], cen[1], cen[2] - 50], PAVE);
    for (const sd of [1, -1]) {
      const p = sd > 0 ? a.l : a.r, q = sd > 0 ? b.l : b.r, za = sd > 0 ? a.zl : a.zr, zb = sd > 0 ? b.zl : b.zr;
      const dk = dim(STONE_DK, 0.62);
      // battered retaining wall, all the way down the roadway: its edge never hangs in the air, however little it stands above the ground
      m.quadC([p[0] + a.nx * sd * BAT, p[1] + a.ny * sd * BAT, base], [q[0] + b.nx * sd * BAT, q[1] + b.ny * sd * BAT, base], [q[0], q[1], zb], [p[0], p[1], za], cen, dk, dk, STONE_DK, STONE_DK);
      // (below WAY_STEP the roadway is stepped onto from the ground: no parapet there)
      if (Math.min(a.z - map.terrZ(p[0], p[1]), b.z - map.terrZ(q[0], q[1])) <= WAY_STEP) continue;
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), ox = (-dy / L), oy = dx / L;
      const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], zm = (a.z + b.z) / 2, dz = (b.z - a.z) / 2;
      m.frameBox([mid[0], mid[1], zm + 0.5], [dx / 2, dy / 2, dz], [ox * 0.32, oy * 0.32, 0], [0, 0, 0.5], STONE_LT);
      m.frameBox([mid[0], mid[1], zm + 1.08], [dx / 2, dy / 2, dz], [ox * 0.42, oy * 0.42, 0], [0, 0, 0.09], STONE);   // coping
      if (i % 3 === 0) {
        // a pier: a short post on the parapet over a buttress down the retaining wall
        m.frameBox([p[0], p[1], a.z + 0.8], [a.tx * 0.55, a.ty * 0.55, 0], [a.nx * 0.55, a.ny * 0.55, 0], [0, 0, 0.8], STONE);
        m.frameBox([p[0], p[1], a.z + 1.72], [a.tx * 0.68, a.ty * 0.68, 0], [a.nx * 0.68, a.ny * 0.68, 0], [0, 0, 0.12], STONE_LT);
        if (a.z > 3) buttress(m, p, [a.nx * sd, a.ny * sd], [a.tx, a.ty], 1.8, base, a.z - 0.3, 1.9);
      }
    }
  }
}

/** One section of the Deeping Wall, or its ruin. */
function wallSection(m, map, segs, k, bound, H, BASE) {
  const s = segs[k], a = bound[k], b = bound[k + 1];
  const prevDown = k > 0 && segs[k - 1].breached, nextDown = k < N_WALL - 1 && segs[k + 1].breached;
  if (s.breached) { brokenWall(m, a, b, s, H, BASE, !segs[k - 1] || !segs[k - 1].breached, !segs[k + 1] || segs[k + 1].kind !== 'wall' || !segs[k + 1].breached); return; }
  const BAT = 1.1, cen = [s.x, s.y, 3], dk = dim(STONE, 0.6);
  // the outer face leans back from a broad foot; neighboring sections share the foot line
  m.quadC([a.o[0] + a.nx * BAT, a.o[1] + a.ny * BAT, BASE], [b.o[0] + b.nx * BAT, b.o[1] + b.ny * BAT, BASE], [b.o[0], b.o[1], H], [a.o[0], a.o[1], H], cen, dk, dk, STONE, STONE);
  m.wall(a.i, b.i, BASE, H, -s.nx, -s.ny, STONE);
  m.floor(a.i, a.o, b.o, b.i, H, PAVE);
  if (k === 0 || prevDown) m.wall(a.i, [a.o[0] + a.nx * BAT * 0.5, a.o[1] + a.ny * BAT * 0.5], BASE, H, -a.tx, -a.ty, k ? CORE : STONE_DK);
  if (k === N_WALL - 1 || nextDown) m.wall(b.i, [b.o[0] + b.nx * BAT * 0.5, b.o[1] + b.ny * BAT * 0.5], BASE, H, b.tx, b.ty, k < N_WALL - 1 ? CORE : STONE_DK);
  battlement(m, a.o, b.o, H, [s.nx, s.ny]);
  // a banner every sixth section, on a pole at the walk's inner edge, clear of the parapet's loops (it falls with its section)
  if (k % 6 === 3 && !s.culvert) banner(m, s.x - s.nx * (WALL_HALF - 0.9), s.y - s.ny * (WALL_HALF - 0.9), H, 8.5, 4.4);
  // low curb on the inner edge
  m.frameBox([(a.i[0] + b.i[0]) / 2 + s.nx * 0.25, (a.i[1] + b.i[1]) / 2 + s.ny * 0.25, H + 0.22], [(b.i[0] - a.i[0]) / 2, (b.i[1] - a.i[1]) / 2, 0], [s.nx * 0.25, s.ny * 0.25, 0], [0, 0, 0.22], STONE_LT);
  if (k % 4 === 2) buttress(m, [s.x + s.nx * (WALL_HALF + 0.5), s.y + s.ny * (WALL_HALF + 0.5)], [s.nx, s.ny], [s.tx, s.ty], 3.0, BASE, H - 2.2, 2.6);
  if (s.culvert) {
    // the culvert: a low barred arch on each face of the wall, where the stream runs in from the Deep and out to the valley
    const mouth = (nx, ny, tx, ty, x0) => {
      const gz = map.groundZ(s.x + nx * (WALL_HALF + 3), s.y + ny * (WALL_HALF + 3)) + 0.2;
      m.frame([s.x, s.y, gz], [nx, ny], [tx, ty], () => {
        m.withMat(MAT.PLAIN, () => { m.box(x0, 0, 1.0, 0.1, 4.0, 2.0, DARK); m.lathe([[2.0, 0], [2.0, 0.1]], 16, DARK, 0, [x0 - 0.05, 0, 2.0], 'x'); });
        for (let i = 0; i < 9; i++) {
          const t0 = (i / 9) * Math.PI, t1 = ((i + 1) / 9) * Math.PI, P = (t, r) => [-Math.cos(t) * r, 2.0 + Math.sin(t) * r];
          m.extrudeX([P(t0, 2.0), P(t1, 2.0), P(t1, 2.75), P(t0, 2.75)], x0 - 0.05, x0 + (i === 4 ? 0.4 : 0.25), i & 1 ? STONE_LT : STONE);
        }
        for (const sd of [-1, 1]) m.box(x0 + 0.1, sd * 2.38, 1.0, 0.3, 0.75, 2.0, STONE_LT);
        m.withMat(MAT.IRON, () => { for (let b2 = -3; b2 <= 3; b2++) m.box(x0 + 0.12, b2 * 0.55, 1.9, 0.09, 0.09, 3.8, IRON); for (const z of [0.9, 2.2]) m.box(x0 + 0.12, 0, z, 0.07, 4.0, 0.09, IRON); });
      });
    };
    mouth(s.nx, s.ny, s.tx, s.ty, WALL_HALF + 0.75);      // the valley face leans back, so its arch stands a little proud
    mouth(-s.nx, -s.ny, -s.tx, -s.ty, WALL_HALF + 0.06);  // the face toward the Deep is upright
  }
}

/** Is this point on one of the platforms that stand out from the ring wall (a bastion, or a flank of the gatehouse)? */
function onPlatform(map, x, y, pad = 0) {
  for (const b of map.bastions) if (Math.hypot(x - b.x, y - b.y) < b.r - 0.3 + pad) return true;
  const g = map.segments[map.GATE], rx = x - g.x, ry = y - g.y, u = rx * g.nx + ry * g.ny, v = Math.abs(rx * g.tx + ry * g.ty), f = map.flanks[0];
  return u > f.u0 - 2 && u < f.u1 + pad && v > f.v0 - pad && v < f.v1 + pad;
}

/**
 * A platform standing out from a wall, level with its walk: `pts` is its outline (closed, either way round), and
 * `open[i]` says the edge from point i to the next stands free (it gets a battered face and battlements) or lies
 * against the wall (nothing is drawn there: the walk runs straight onto the platform).
 */
function platform(m, pts, open, z0, z1) {
  const n = pts.length, c = [0, 0];
  for (const p of pts) { c[0] += p[0] / n; c[1] += p[1] / n; }
  const dk = dim(STONE, 0.6), BAT = 1.0;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    // the top, a fan about the middle (wound to face up)
    const up = (p[0] - c[0]) * (q[1] - c[1]) - (p[1] - c[1]) * (q[0] - c[0]) > 0;
    m.tri([c[0], c[1], z1], up ? [p[0], p[1], z1] : [q[0], q[1], z1], up ? [q[0], q[1], z1] : [p[0], p[1], z1], PAVE);
    if (!open[i]) continue;
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    let nx = dy / l, ny = -dx / l;
    if (nx * ((p[0] + q[0]) / 2 - c[0]) + ny * ((p[1] + q[1]) / 2 - c[1]) < 0) { nx = -nx; ny = -ny; }
    m.quadC([p[0] + nx * BAT, p[1] + ny * BAT, z0], [q[0] + nx * BAT, q[1] + ny * BAT, z0], [q[0], q[1], z1], [p[0], p[1], z1], [c[0], c[1], (z0 + z1) / 2], dk, dk, STONE, STONE);
    battlement(m, p, q, z1, [nx, ny]);
  }
}

/** The platforms of the ring wall: its bastions, and the two that flank the gate. Their places are the map's. */
function platforms(m, map) {
  const R = KEEP.r, ro = R + KEEP.half, RB = 2;
  for (const b of map.bastions) {
    // the part of the bastion's round that stands outside the wall's face, closed along that face
    const arc = [];
    for (let k = -28; k <= 28; k++) {
      const a = b.a + (k / 28) * Math.PI * 0.98, p = [b.x + Math.cos(a) * b.r, b.y + Math.sin(a) * b.r];
      if (Math.hypot(p[0] - KEEP.cx, p[1] - KEEP.cy) > ro) arc.push(p);
    }
    if (arc.length < 3) continue;
    const ang = (p) => Math.atan2(p[1] - KEEP.cy, p[0] - KEEP.cx), a0 = ang(arc[arc.length - 1]);
    let da = ang(arc[0]) - a0; da -= Math.round(da / TAU) * TAU;
    const back = [];
    for (let k = 1; k < 6; k++) back.push([KEEP.cx + Math.cos(a0 + (da * k) / 6) * ro, KEEP.cy + Math.sin(a0 + (da * k) / 6) * ro]);
    platform(m, [...arc, ...back], [...arc.map((_, i) => i < arc.length - 1), ...back.map(() => false)], RB, RING_TOP);
  }
  const g = map.segments[map.GATE];
  for (const f of map.flanks) {
    const P = (u, v) => [g.x + g.nx * u + g.tx * v * f.sd, g.y + g.ny * u + g.ty * v * f.sd], face = (v) => Math.sqrt(ro * ro - v * v) - R;
    const pts = [P(face(f.v0), f.v0), P(f.u1, f.v0), P(f.u1, f.v1), P(face(f.v1), f.v1)], open = [true, true, true];
    for (let k = 1; k < 4; k++) { const v = f.v1 + ((f.v0 - f.v1) * k) / 4; pts.push(P(face(v), v)); }
    platform(m, pts, [...open, false, false, false, false], RB, RING_TOP);
  }
}

/** One 10-degree section of the Hornburg's curtain wall: plain wall, or a gate with its arch and leaves. */
function ringSection(m, map, segs, k) {
  const ringSeg = (j) => segs[N_WALL + ((j + N_RING) % N_RING)];
  const s = ringSeg(k);
  const R = KEEP.r, ri = R - KEEP.half, ro = R + KEEP.half, step = TAU / N_RING, RB = 2, top = RING_TOP;
  const P = (a, r) => [KEEP.cx + Math.cos(a) * r, KEEP.cy + Math.sin(a) * r];
  const a0 = k * step, a1 = (k + 1) * step, SUB = 4, BAT = 1.0;
  const isGate = s.kind !== 'ring';
  if (!s.valid && !isGate) return;
  if (!isGate) {
    const dk = dim(STONE, 0.6);
    for (let q = 0; q < SUB; q++) {
      const b0 = a0 + (step * q) / SUB, b1 = a0 + (step * (q + 1)) / SUB, am = (b0 + b1) / 2;
      const o0 = P(b0, ro), o1 = P(b1, ro), f0 = P(b0, ro + BAT), f1 = P(b1, ro + BAT), i0 = P(b0, ri), i1 = P(b1, ri);
      m.quadC([f0[0], f0[1], RB], [f1[0], f1[1], RB], [o1[0], o1[1], top], [o0[0], o0[1], top], [KEEP.cx, KEEP.cy, 10], dk, dk, STONE, STONE);
      m.wall(i0, i1, RB, top, -Math.cos(am), -Math.sin(am), STONE);
      m.floor(i0, o0, o1, i1, top, PAVE);
      if (!onPlatform(map, KEEP.cx + Math.cos(am) * (ro + 1), KEEP.cy + Math.sin(am) * (ro + 1))) battlement(m, o0, o1, top, [Math.cos(am), Math.sin(am)]);
      m.frameBox([(i0[0] + i1[0]) / 2 + Math.cos(am) * 0.25, (i0[1] + i1[1]) / 2 + Math.sin(am) * 0.25, top + 0.22], [(i1[0] - i0[0]) / 2, (i1[1] - i0[1]) / 2, 0], [Math.cos(am) * 0.25, Math.sin(am) * 0.25, 0], [0, 0, 0.22], STONE_LT);
    }
    if (!ringSeg(k - 1).valid) m.wall(P(a0, ri), P(a0, ro), RB, top, Math.sin(a0), -Math.cos(a0), STONE);
    if (!ringSeg(k + 1).valid) m.wall(P(a1, ri), P(a1, ro), RB, top, -Math.sin(a1), Math.cos(a1), STONE);
  } else {
    // an opening: jambs either side, masonry above, an arch through the thickness, and the leaves while they hold
    const j = s.kind === 'postern' ? 0.3 : s.kind === 'gate' ? 0.07 : 0.2, lz = s.kind === 'door' ? PLATEAU_Z + 4.6 : PLATEAU_Z + 6.6;
    arcPrism(m, a0, a0 + step * j, ri - 0.6, ro + 0.6, RB, top, STONE_DK);
    arcPrism(m, a1 - step * j, a1, ri - 0.6, ro + 0.6, RB, top, STONE_DK);
    arcPrism(m, a0 + step * j, a1 - step * j, ri, ro, lz, top, STONE, false);
    m.floor(P(a0 + step * j, ri), P(a0 + step * j, ro), P(a1 - step * j, ro), P(a1 - step * j, ri), PLATEAU_Z + 0.05, PAVE);
    const hw = s.len * (0.5 - j), th = KEEP.half + 0.62, Z = PLATEAU_Z;
    const rise = Math.min(2.4, hw * 0.5), Rr = (hw * hw + rise * rise) / (2 * rise), zc = lz - Rr;      // arch circle center height
    m.frame([s.x, s.y, 0], [s.nx, s.ny], [s.tx, s.ty], () => {
      // the arch soffit, cut through the whole thickness of the wall
      const NS = 12, zArc = (y) => zc + Math.sqrt(Math.max(0, Rr * Rr - y * y));
      for (let i = 0; i < NS; i++) {
        const y0 = -hw + (2 * hw * i) / NS, y1 = -hw + (2 * hw * (i + 1)) / NS;
        if (lz + 0.1 - Math.min(zArc(y0), zArc(y1)) < 0.03) continue;
        m.prism([[-th, y0, zArc(y0)], [-th, y1, zArc(y1)], [-th, y1, lz + 0.1], [-th, y0, lz + 0.1]], [[th, y0, zArc(y0)], [th, y1, zArc(y1)], [th, y1, lz + 0.1], [th, y0, lz + 0.1]], STONE_DK);
      }
      // voussoirs and quoins framing the opening on both faces
      const A = Math.asin(Math.min(1, hw / Rr)), NV = s.kind === 'gate' ? 13 : 7;
      for (const fc of [1, -1]) {
        for (let i = 0; i < NV; i++) {
          const t0 = -A + (2 * A * i) / NV, t1 = -A + (2 * A * (i + 1)) / NV, key = i === (NV - 1) / 2, d = key ? 1.25 : 0.85;
          const Q = (t, r) => [Math.sin(t) * r, zc + Math.cos(t) * r];
          m.extrudeX([Q(t0, Rr), Q(t1, Rr), Q(t1, Rr + d), Q(t0, Rr + d)], fc * (th - 0.05), fc * (th + (key ? 0.5 : 0.3)), key || i % 2 ? STONE_LT : STONE);
        }
        const nq = Math.floor((lz - rise - Z) / 0.8);
        for (let q = 0; q < nq; q++) for (const sd of [-1, 1]) m.box(fc * (th + 0.12), sd * (hw + (q % 2 ? 0.35 : 0.55)), Z + 0.4 + q * 0.8, 0.3, q % 2 ? 0.7 : 1.1, 0.74, q % 2 ? STONE : STONE_LT);
      }
      if (s.kind === 'door' && !s.leaves) return; // (an open arch, unless the battle has hung leaves in it)
      if (s.breached) { brokenGate(m, hw, lz); return; }
      // two leaves of upright planks, strapped and studded with iron
      const x = 3.2, H2 = lz - Z;
      m.withMat(MAT.TIMBER_V, () => { for (const sd of [-1, 1]) m.box(x, sd * hw / 2, Z + H2 / 2, 0.36, hw - 0.06, H2, WOOD); });
      m.withMat(MAT.IRON, () => {
        for (const zz of [0.16, 0.5, 0.84]) for (const sd of [-1, 1]) {
          m.box(x + 0.2, sd * hw / 2, Z + H2 * zz, 0.06, hw - 0.3, 0.22, IRON);
          const ns = Math.max(3, Math.round(hw / 0.7));
          for (let q = 0; q < ns; q++) m.box(x + 0.25, sd * ((q + 0.5) / ns) * (hw - 0.3), Z + H2 * zz, 0.08, 0.12, 0.12, dim(IRON, 1.5));
        }
        m.box(x + 0.21, 0, Z + H2 / 2, 0.05, 0.14, H2, dim(IRON, 0.7));
        for (const sd of [-1, 1]) m.lathe([[0.26, -0.05], [0.26, 0.05]], 10, dim(IRON, 1.4), 0, [x + 0.28, sd * 0.55, Z + H2 * 0.42], 'x');   // ring pulls
      });
    });
  }
}

/** The gate after it has been forced (drawn in the gate's own frame: x out through the gate, y along the wall). */
function brokenGate(m, hw, lz) {
  seed = 333;
  const Z = PLATEAU_Z, H2 = lz - Z;
  m.withMat(MAT.TIMBER_V, () => {
    // one leaf torn down and flung inward, lying splintered across the passage
    m.push().translate(-5.5, 0.8, Z + 0.3).rotZ(0.35).rotY(0.08); m.box(0, 0, 0, H2 * 0.9, hw * 0.9, 0.3, dim(WOOD, 0.7)); m.pop();
    // the other still hangs from its top hinge, swung inward and twisted
    m.push().translate(1.4, hw - 0.3, Z + H2 / 2 + 0.5).rotZ(-2.25).rotX(0.12); m.box(hw * 0.5, 0, 0, hw - 0.2, 0.34, H2 - 0.8, dim(WOOD, 0.85)); m.pop();
  });
  // splinters and bent iron bands
  for (let k = 0; k < 14; k++) {
    const u = (rnd() - 0.5) * hw * 1.8, v = -1 - rnd() * 8, ang = rnd() * 6.28, L = 0.6 + rnd() * 1.8, iron = k % 3 === 0;
    m.mat = iron ? MAT.IRON : MAT.TIMBER;
    m.frameBox([v, u, Z + 0.15], [Math.cos(ang) * L, Math.sin(ang) * L, rnd() * 0.4], [-Math.sin(ang) * 0.14, Math.cos(ang) * 0.14, 0], [0, 0, 0.1], iron ? IRON : dim(WOOD, 0.9));
  }
  // scorched stone around the empty arch
  m.mat = MAT.PLAIN;
  for (const sd of [-1, 1]) m.box(5.16, sd * hw, Z + H2 / 2, 0.06, 1.0, H2, [0.12, 0.1, 0.09]);
  m.mat = MAT.ASHLAR;
}

/**
 * Wall-walk stairs: a flight of solid steps laid against the inner face of a wall, with one sloping parapet on
 * its open side. (Which side is the wall's is read off the map, so a flight can be laid along any wall.)
 */
function stairs(m, map) {
  for (const st of map.stairs) {
    if (st.arc) {
      // a flight curving round the drum of one of the inner courts: wedge-shaped steps, the drum on its inner side,
      // a parapet on the outer, and a landing at the head level with the court
      const run = st.len - 2, steps = Math.max(8, Math.round(run / 1.15)), da = st.a1 - st.a0, ri = st.r - st.half, ro = st.r + st.half, rise = st.z1 - st.z0;
      const P = (a, r, z) => [st.cx + Math.cos(a) * r, st.cy + Math.sin(a) * r, z], ang = (d) => st.a0 + (da * d) / st.len;
      for (let i = 0; i <= steps; i++) {
        const a0 = ang(i < steps ? (i * run) / steps : run), a1 = ang(i < steps ? ((i + 1) * run) / steps : st.len), zt = i < steps ? st.z0 + (rise * (i + 1)) / steps : st.z1, zb = st.z0 - 2;
        m.prism([P(a0, ri, zb), P(a1, ri, zb), P(a1, ro, zb), P(a0, ro, zb)], [P(a0, ri, zt), P(a1, ri, zt), P(a1, ro, zt), P(a0, ro, zt)], i === steps ? PAVE : dim(STONE, 0.94 + (i % 3) * 0.04)); // (treads of one stone, a shade apart: not stripes)
        // the parapet on the open side, stepping up with the flight
        m.prism([P(a0, ro - 0.5, zt), P(a1, ro - 0.5, zt), P(a1, ro, zt), P(a0, ro, zt)], [P(a0, ro - 0.5, zt + 1.15), P(a1, ro - 0.5, zt + 1.15), P(a1, ro, zt + 1.15), P(a0, ro, zt + 1.15)], STONE_LT);
      }
      // the landing's far end is closed from the parapet across to the drum: the head opens only onto the court
      const ae = ang(st.len), ab = ang(st.len - 0.5);
      m.prism([P(ab, ri, st.z1), P(ae, ri, st.z1), P(ae, ro, st.z1), P(ab, ro, st.z1)], [P(ab, ri, st.z1 + 1.15), P(ae, ri, st.z1 + 1.15), P(ae, ro, st.z1 + 1.15), P(ab, ro, st.z1 + 1.15)], STONE_LT);
      continue;
    }
    const steps = 16, px = -st.dy, py = st.dx, run = (st.len - 2) / steps, rise = st.z1 - st.z0;
    const probe = (sd) => map.seg[map.cellOf(st.x + st.dx * st.len * 0.6 + px * (st.half + 2.5) * sd, st.y + st.dy * st.len * 0.6 + py * (st.half + 2.5) * sd)] >= 0;
    const open = probe(1) ? -1 : 1;
    for (let i = 0; i < steps; i++) {
      const a0 = i * run, zt = st.z0 + (rise * (i + 1)) / steps;
      const cx = st.x + st.dx * (a0 + run / 2), cy = st.y + st.dy * (a0 + run / 2);
      m.frameBox([cx, cy, (zt + st.z0 - 4) / 2], [st.dx * run / 2, st.dy * run / 2, 0], [px * st.half, py * st.half, 0], [0, 0, (zt - st.z0 + 4) / 2], dim(STONE, 0.94 + (i % 3) * 0.04));
    }
    // the landing at the head, level with the walk
    const hx = st.x + st.dx * (st.len - 1), hy = st.y + st.dy * (st.len - 1);
    m.frameBox([hx, hy, (st.z1 + st.z0 - 4) / 2], [st.dx, st.dy, 0], [px * st.half, py * st.half, 0], [0, 0, (rise + 4) / 2], PAVE);
    // the parapet: a low wall climbing with the steps, a coping on it, and a block to end it at the head
    const L = st.len - 2, ox = px * (st.half - 0.26) * open, oy = py * (st.half - 0.26) * open, mx = st.x + st.dx * L / 2 + ox, my = st.y + st.dy * L / 2 + oy;
    m.frameBox([mx, my, st.z0 + rise / 2 + 0.75], [st.dx * L / 2, st.dy * L / 2, rise / 2], [px * 0.26, py * 0.26, 0], [0, 0, 0.6], STONE_LT);
    m.frameBox([mx, my, st.z0 + rise / 2 + 1.42], [st.dx * L / 2, st.dy * L / 2, rise / 2], [px * 0.36, py * 0.36, 0], [0, 0, 0.09], STONE);
    m.frameBox([hx + ox, hy + oy, st.z1 + 0.7], [st.dx, st.dy, 0], [px * 0.26, py * 0.26, 0], [0, 0, 0.7], STONE_LT);
    // and across the far end of the landing, from that parapet to the wall, so the head is open only onto the walk
    const ex = st.x + st.dx * (st.len - 0.26), ey = st.y + st.dy * (st.len - 0.26);
    m.frameBox([ex, ey, st.z1 + 0.6], [st.dx * 0.26, st.dy * 0.26, 0], [px * st.half, py * st.half, 0], [0, 0, 0.6], STONE_LT);
    m.frameBox([ex, ey, st.z1 + 1.29], [st.dx * 0.36, st.dy * 0.36, 0], [px * (st.half + 0.1), py * (st.half + 0.1), 0], [0, 0, 0.09], STONE);
  }
}

/**
 * The Hornburg's inner courts: the great drum of the inner court, the upper court against the cliff with the hall
 * cut into the rock behind it, and the horn tower. Their heights and the heads of their stairs are the map's.
 */
function innerWard(m, map, props) {
  const buried = (x, y, z) => map.terrZ(x, y) > z + 1.5; // set into the mountain: no need for parapets
  const court = (t, tier, z0, n = 72) => {
    // battered retaining wall with a string course under the parapet
    m.lathe([[t.r + 1.5, z0], [t.r + 0.1, t.z - 2.1], [t.r + 0.1, t.z - 2.1], [t.r + 0.45, t.z - 1.95], [t.r + 0.45, t.z - 1.7], [t.r + 0.1, t.z - 1.55], [t.r + 0.1, t.z - 1.55], [t.r, t.z], [t.r, t.z], [0, t.z, PAVE]], n, STONE_DK, 0, [t.x, t.y, 0], 'z', { capA: false });
    // the parapet is left open where a flight arrives, and where another court's drum or the tower stands against it
    const heads = map.stairs.filter((st) => st.arc && st.tier === tier).map((st) => st.a1 - (Math.sign(st.a1 - st.a0) * 1.3) / st.r);
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * TAU, a1 = ((k + 1) / n) * TAU, am = (a0 + a1) / 2;
      const p = [t.x + Math.cos(a0) * t.r, t.y + Math.sin(a0) * t.r], q = [t.x + Math.cos(a1) * t.r, t.y + Math.sin(a1) * t.r], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      const head = heads.some((h) => { let d = am - h; d -= Math.round(d / TAU) * TAU; return Math.abs(d) * t.r < 2.6; });
      const inner = tier === 1 && Math.hypot(mx - KEEP.t2.x, my - KEEP.t2.y) < KEEP.t2.r + 1;
      const tower = Math.hypot(mx - KEEP.tower.x, my - KEEP.tower.y) < KEEP.tower.r + 2.2;
      if (!head && !inner && !tower && !buried(mx, my, t.z)) battlement(m, p, q, t.z, [Math.cos(am), Math.sin(am)]);
      if (k % 6 === 1 && !buried(t.x + Math.cos(am) * (t.r + 2), t.y + Math.sin(am) * (t.r + 2), z0) && !map.stairs.some((st) => map.alongStair(st, t.x + Math.cos(am) * (t.r + 3), t.y + Math.sin(am) * (t.r + 3)) >= 0)) {
        buttress(m, [t.x + Math.cos(am) * (t.r + 0.3), t.y + Math.sin(am) * (t.r + 0.3)], [Math.cos(am), Math.sin(am)], [-Math.sin(am), Math.cos(am)], 2.4, z0, t.z - 2.3, 2.6);
      }
    }
  };
  const t1 = KEEP.t1, t2 = KEEP.t2, tw = KEEP.tower;
  court(t1, 1, PLATEAU_Z - 1);
  court(t2, 2, PLATEAU_Z - 1, 48);
  if (props && props.horn) sculpted(m, props.horn, tw.x, tw.y, PLATEAU_Z - 1, tw.top - (PLATEAU_Z - 1), tw.r + tw.foot);
  else hornTower(m, tw.x, tw.y, tw.r, PLATEAU_Z - 1, tw.top);
  hallArcade(m, map, t2, props && props.hallfront);
}

/**
 * A sculpted piece (see tools/assets/prop.js) set on its axis at (x, y), standing on z0, `height` tall, its foot
 * reaching `foot` meters out. Only its shape comes from the file: it is laid in the same stone as the walls, each
 * place a little lighter or darker as the sculptor shaded it (windows, joints, hollows).
 */
function sculpted(m, prop, x, y, z0, height, foot) {
  const k = prop.xy * (foot / prop.foot);
  sculptedAt(m, prop, [x, y, z0], [1, 0], [0, 1], k, k, height);
}

/**
 * The same, set by a frame: `o` the point its axis stands on, `X` and `Y` the directions on the ground its own depth
 * and breadth run in, `sx`, `sy` meters to one of its stored units along them, `sz` its height in meters. `glow`, if
 * given, is asked of every triangle (its middle in the piece's own meters [depth, breadth, height], and how dark the
 * sculptor painted it, 1 = average): a color back makes that triangle a lit opening instead of stone.
 */
function sculptedAt(m, prop, o, X, Y, sx, sy, sz, glow = null) {
  const { pos, nrm, shade, index } = prop, kz = sz / 32767, flip = X[0] * Y[1] - X[1] * Y[0] < 0;
  const L = (p) => [pos[p * 3] * sx, pos[p * 3 + 1] * sy, pos[p * 3 + 2] * kz];
  const P = (q) => [o[0] + X[0] * q[0] + Y[0] * q[1], o[1] + X[1] * q[0] + Y[1] * q[1], o[2] + q[2]];
  const N = (p) => { const a = (nrm[p * 3] * prop.xy) / sx, b = (nrm[p * 3 + 1] * prop.xy) / sy, c = nrm[p * 3 + 2] / sz, nx = X[0] * a + Y[0] * b, ny = X[1] * a + Y[1] * b, l = Math.hypot(nx, ny, c) || 1; return [nx / l, ny / l, c / l]; };
  const C = (p) => { const k = Math.max(0.42, Math.min(1.22, 0.35 + 0.65 * (shade[p] / 128))); return [STONE[0] * k, STONE[1] * k, STONE[2] * k]; };
  for (let t = 0; t < index.length; t += 3) {
    const ia = index[t], ib = flip ? index[t + 2] : index[t + 1], ic = flip ? index[t + 1] : index[t + 2], la = L(ia), lb = L(ib), lc = L(ic), a = P(la), b = P(lb), c = P(lc);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx; const l = Math.hypot(fx, fy, fz);
    if (l < 1e-9) continue;
    fx /= l; fy /= l; fz /= l;
    if (glow) {
      const g = glow([(la[0] + lb[0] + lc[0]) / 3, (la[1] + lb[1] + lc[1]) / 3, (la[2] + lb[2] + lc[2]) / 3], (shade[ia] + shade[ib] + shade[ic]) / 384);
      if (g) { m.withMat(MAT.EMIT, () => m._tri(a, b, c, null, null, null, g, g, g, 0)); continue; }
    }
    // rounded where the sculpt is round, a hard edge where it turns sharply: a corner takes the face's own normal past about 35 degrees
    const f = [fx, fy, fz], pick = (n) => (n[0] * fx + n[1] * fy + n[2] * fz > 0.82 ? n : f);
    m._tri(a, b, c, pick(N(ia)), pick(N(ib)), pick(N(ic)), C(ia), C(ib), C(ic), 0);
  }
}

/** Which way a sculpted piece's top leans along one of its ground axes (0 its depth, 1 its breadth): +1 or -1. */
function topLeans(prop, axis) {
  let s = 0, n = 0, lo = 1e9, hi = -1e9;
  for (let p = 0; p < prop.places; p++) { const v = prop.pos[p * 3 + axis]; if (v < lo) lo = v; if (v > hi) hi = v; if (prop.pos[p * 3 + 2] > 32767 * 0.86) { s += v; n++; } }
  return n && s / n < (lo + hi) / 2 ? -1 : 1;
}

/**
 * The horn tower: a slender eight-sided shaft on a spreading foot, held by tall buttresses, tapering to an open
 * belfry of arches under a flat crown. The great horn is slung in the belfry, its mouth to the valley.
 */
function hornTower(m, x, y, r, z0, zt) {
  const n = 8, zb = zt - 11, rt = r * 0.74; // zb: the belfry floor
  // (the eight sides are turned half a side, corners at 22.5 degrees and every 45 after: a face, not a corner, looks down each axis and diagonal, where the loops and buttresses stand)
  const TURN = { capA: false, a0: Math.PI / 8, a1: TAU + Math.PI / 8 };
  m.lathe([[r + 3.2, z0 - 3], [r + 0.5, z0 + 9], [r + 0.5, z0 + 9], [r + 0.9, z0 + 9.3], [r + 0.9, z0 + 9.9], [r + 0.4, z0 + 10.2], [r + 0.4, z0 + 10.2],
    [rt, zb - 2.4], [rt, zb - 2.4], [rt + 0.9, zb - 1.2], [rt + 0.9, zb], [rt + 0.9, zb], [0, zb, PAVE]], n, STONE, 0, [x, y, 0], 'z', TURN);
  // four buttresses on the diagonals, climbing most of the way to the belfry
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    buttress(m, [x + c * (r * 0.9), y + s * (r * 0.9)], [c, s], [-s, c], 2.4, z0 - 3, zb - 14, 4.2);
  }
  // loops up each face in turn
  for (let lv = 0; lv < 9; lv++) {
    const zz = z0 + 14 + lv * ((zb - z0 - 24) / 8), u = (zz - z0 - 10.2) / (zb - 2.4 - z0 - 10.2), rr = (r + 0.4) + (rt - r - 0.4) * Math.max(0, Math.min(1, u));
    const a = (lv * 3 % 8) * (TAU / 8), c = Math.cos(a), s = Math.sin(a), ap = rr * Math.cos(Math.PI / 8);
    m.frame([x + c * (ap + 0.12), y + s * (ap + 0.12), zz], [c, s], [-s, c], () => { m.box(0, 0, 0, 0.22, 1.0, 3.2, STONE_LT); slit(m, 0.11, 0, 0, 0.42, 2.5, lv % 3 === 1); });
  }
  // the belfry: eight piers, arches between them, a ring beam and a crown of small merlons
  const rp = rt + 0.3;
  for (let k = 0; k < 8; k++) {
    const a = k * (TAU / 8) + Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
    m.box(x + c * rp, y + s * rp, zb + 3.6, 1.5, 1.5, 7.2, STONE_LT, 0, a);
    // the arch's haunches: two blocks leaning in from each pier
    const am = a + TAU / 16, cm = Math.cos(am), sm = Math.sin(am), ra = rp * Math.cos(Math.PI / 8);
    m.frame([x + cm * ra, y + sm * ra, zb + 6.3], [cm, sm], [-sm, cm], () => { m.box(0, 0, 0.55, 1.2, rp * 0.78, 0.9, STONE); m.box(0, -rp * 0.26, -0.2, 1.1, 0.8, 0.9, STONE); m.box(0, rp * 0.26, -0.2, 1.1, 0.8, 0.9, STONE); });
  }
  m.lathe([[rp + 0.9, zb + 7.2], [rp + 1.3, zb + 7.6], [rp + 1.3, zb + 8.4], [rp + 1.3, zb + 8.4], [0, zb + 8.6, PAVE]], n, STONE, 0, [x, y, 0], 'z', TURN);
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; m.box(x + Math.cos(a) * (rp + 0.95), y + Math.sin(a) * (rp + 0.95), zb + 9.2, 0.7, 1.1, 1.3, STONE_LT, 0, a); }
  m.withMat(MAT.SLATE, () => m.lathe([[rp * 0.7, zb + 8.6], [rp * 0.35, zb + 10.4], [0, zb + 11]], 8, SLATE, 0, [x, y, 0], 'z', TURN));
  // the horn: a long dark trumpet, its mouth toward the valley (west)
  m.withMat(MAT.IRON, () => { m.tube([x + rt * 0.5, y, zb + 2.6], [x - rt * 0.2, y, zb + 2.9], 0.22, 0.4, 8, [0.3, 0.22, 0.1]); m.tube([x - rt * 0.2, y, zb + 2.9], [x - rt - 1.4, y, zb + 3.5], 0.4, 1.25, 10, [0.34, 0.25, 0.11]); });
  m.withMat(MAT.EMIT, () => m.sphere([x, y, zb + 4.6], 0.5, dim(LAMP, 0.9), 0, 8, 5));
}

/**
 * The great hall: its front is an arcade of tall arches standing against the cliff at the back of the middle ward,
 * the hall itself cut into the rock behind. Laid along the stretch of the ward's rim that the mountain covers.
 */
function hallArcade(m, map, t, front = null) {
  // find the buried arc of the rim, and stand the front across its middle
  let best = [0, 0], run = null;
  for (let k = 0; k <= 720; k++) {
    const a = (k / 360) * Math.PI, bur = map.terrZ(t.x + Math.cos(a) * (t.r + 6), t.y + Math.sin(a) * (t.r + 6)) > t.z + 9;
    if (bur && run == null) run = k; else if (!bur && run != null) { if (k - run > best[1] - best[0]) best = [run, k]; run = null; }
  }
  if (best[1] - best[0] < 30) return;
  const am = ((best[0] + best[1]) / 720) * Math.PI, span = Math.min(1.25, ((best[1] - best[0]) / 360) * Math.PI * 0.62);
  const L = 2 * (t.r - 2) * Math.sin(span / 2), H = 13, bays = Math.max(3, Math.round(L / 6.4)), bw = L / bays;
  // the front stands as far forward on the court as it must for the rock to be behind it and none of it before its
  // arches: step out from the rim until the ground along the whole front, and a few meters before it, is the court's
  let d = (t.r - 2) * Math.cos(span / 2) - 1.5;
  const rockBefore = (dd) => { for (let y = -L / 2 - 1; y <= L / 2 + 1; y += 2) for (const x of [0.5, 2.5, 4.5]) { const px = t.x + Math.cos(am) * (dd - x) - Math.sin(am) * -y, py = t.y + Math.sin(am) * (dd - x) + Math.cos(am) * -y; if (map.terrZ(px, py) > t.z - 0.3) return true; } return false; };
  while (d > 4 && rockBefore(d)) d -= 1;
  // a frame standing on the ward at the middle of the front: +x out of the cliff (toward the ward), +y along the front
  m.frame([t.x + Math.cos(am) * d, t.y + Math.sin(am) * d, t.z], [-Math.cos(am), -Math.sin(am)], [Math.sin(am), -Math.cos(am)], () => {
    const H2 = 7.5, HR0 = H + H2, D = 1.6;
    if (front) {
      // The sculpted front (tools/assets/prop.js): set across the same width, its face a little proud of where the built
      // one stood, its rooms and roof running back into the rock. Whatever of it lies well behind the face and was painted
      // dark is an opening: those glow from the fires inside, brightest low down.
      // (which of its two long sides is the front: the one with the arches and windows, where the sculptor put most of the work)
      let fore = 0; for (let p = 0; p < front.places; p++) fore += front.pos[p * 3] > 0 ? 1 : -1;
      const s = fore >= 0 ? 1 : -1, kxy = (L + 3) / (front.box[3] - front.box[2]), sxy = kxy * front.xy, tall = HR0 + 1.5;
      const face = (s > 0 ? front.box[1] : -front.box[0]) * kxy, deep = (front.box[1] - front.box[0]) * kxy;
      m.box(0.4 - deep - 17, 0, HR0 / 2, 34, L + 3, HR0, STONE_DK); // (the body behind it, into the mountain)
      sculptedAt(m, front, [0.6 - face, 0, 0], [s, 0], [0, 1], sxy, sxy, tall);
      // it is a shell with open arches: the firelit room seen through them is a glowing wall a little way inside, brightest
      // along the floor where the fires are and dying away to the roof
      const W2 = (L + 3) / 2 - 1.2, xi = 0.6 - Math.min(2.2, deep * 0.3), warm = [0.98, 0.56, 0.2];
      m.withMat(MAT.EMIT, () => {
        for (const [z0, z1, k0, k1] of [[0.2, tall * 0.2, 1, 0.55], [tall * 0.2, tall * 0.42, 0.55, 0.16], [tall * 0.42, tall * 0.7, 0.5, 0.2]])
          m.quadC([xi, -W2, z0], [xi, W2, z0], [xi, W2, z1], [xi, -W2, z1], [xi - 5, 0, (z0 + z1) / 2], dim(warm, k0), dim(warm, k0), dim(warm, k1), dim(warm, k1));
      });
    } else {
    // the hall's body lies behind the front and runs back into the mountain: nothing of it stands free
    m.box(-D - 17, 0, HR0 / 2, 34, L + 3, HR0, STONE_DK);
    m.box(0.25, 0, 0.5, 0.9, L + 3.4, 1.0, STONE_DK);                        // plinth
    /**
     * One arched opening in a bay `bw` wide: the piers either side of it, the masonry over its round head, and behind
     * them the room, glowing from a fire on its floor if it is lit and no more than a dim hollow if it is not.
     */
    const opening = (y, w, bw, z0, hs, zTop, lit) => {
      const r = w / 2, zs = z0 + hs;
      for (const sd of [-1, 1]) m.box(-D / 2, y + sd * (r + bw / 2) / 2, (z0 + zTop) / 2, D, bw / 2 - r + 0.02, zTop - z0, STONE);
      for (let q = 0; q < 8; q++) {
        const a0 = (q / 8) * Math.PI, a1 = ((q + 1) / 8) * Math.PI, ya = y + Math.cos(a0) * r, yb = y + Math.cos(a1) * r;
        m.extrudeX([[ya, zs + Math.sin(a0) * r], [yb, zs + Math.sin(a1) * r], [yb, zTop], [ya, zTop]], -D, 0, STONE);
        // the arch ring, standing a little proud
        m.extrudeX([[y + Math.cos(a0) * r, zs + Math.sin(a0) * r], [y + Math.cos(a1) * r, zs + Math.sin(a1) * r], [y + Math.cos(a1) * (r + 0.36), zs + Math.sin(a1) * (r + 0.36)], [y + Math.cos(a0) * (r + 0.36), zs + Math.sin(a0) * (r + 0.36)]], -0.05, 0.2, q & 1 ? STONE_LT : STONE);
      }
      const warm = lit ? [0.98, 0.56, 0.2] : [0.07, 0.055, 0.045], dimTop = lit ? [0.2, 0.09, 0.03] : [0.012, 0.011, 0.012], zt = zs + r;
      m.withMat(MAT.EMIT, () => {
        // the back of the room: brightest low down in the middle, where the fire is, dying away to the vault
        for (const sd of [-1, 1]) m.quadC([-D + 0.02, y, z0], [-D + 0.02, y + sd * r, z0], [-D + 0.02, y + sd * r, zt], [-D + 0.02, y, zt], [-D - 5, y, z0], warm, dim(warm, 0.55), dimTop, dim(dimTop, 1.6));
        m.quadC([-D + 0.02, y - r, z0 + 0.02], [0, y - r, z0 + 0.02], [0, y + r, z0 + 0.02], [-D + 0.02, y + r, z0 + 0.02], [-D / 2, y, z0 - 5], dim(warm, 0.5), dim(warm, 0.18), dim(warm, 0.18), dim(warm, 0.5));   // light on the threshold
      });
    };
    for (let k = 0; k < bays; k++) opening((k + 0.5 - bays / 2) * bw, bw * 0.62, bw, 1.0, H - 6.6, H, k % 3 !== 2);
    m.box(0.12, 0, H - 0.3, 0.5, L + 3.2, 0.5, STONE_LT);                    // string course between the stories
    // the upper story: a gallery of smaller arches under the eaves
    const nb2 = bays * 2, bw2 = L / nb2;
    for (let k = 0; k < nb2; k++) opening((k + 0.5 - nb2 / 2) * bw2, bw2 * 0.52, bw2, H + 0.6, 3.0, HR0, true);
    m.box(0.3, 0, HR0 + 0.25, 1.3, L + 3.6, 0.5, STONE_LT);                  // cornice
    for (const sd of [-1, 1]) m.box(0.2, sd * (L / 2 + 0.75), HR0 / 2, 1.6, 1.5, HR0 + 1.5, STONE_LT);     // end piers
    }
    // the mountain closes round it: shoulders of rock either side of the front and over its roof, so only the face shows
    m.withMat(MAT.ROCK, () => {
      const ROCKC = [0.4, 0.39, 0.36];
      seed = 9091;
      // (each a rough lump: a few-sided ball pulled out of shape and turned, no two the same)
      const lump = (cx, cy, cz, sz) => {
        m.push().translate(cx, cy, cz).rotZ(rnd() * 6.28).rotY((rnd() - 0.5) * 0.9).scale(sz * (0.8 + rnd() * 0.5), sz * (0.65 + rnd() * 0.4), sz * (0.9 + rnd() * 0.7));
        m.sphere([0, 0, 0], 1, dim(ROCKC, 0.78 + rnd() * 0.36), 0, 6 + ((rnd() * 3) | 0), 4 + ((rnd() * 2) | 0));
        m.pop();
      };
      for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) lump(-1 - rnd() * 8 - k * 0.3, sd * (L / 2 + 3.5 + rnd() * 7 + (k % 3) * 2), (k * (HR0 + 8)) / 9 + rnd() * 3, 5 + rnd() * 4);
      for (let k = 0; k < 8; k++) lump(-5 - rnd() * 9, (k / 7 - 0.5) * (L + 12), HR0 + 5 + rnd() * 6, 5.5 + rnd() * 4.5);
    });
    // the roof: a slate pent climbing back until the mountain takes it (the sculpted front has its own)
    if (!front) m.withMat(MAT.SLATE, () => m.prism([[0.9, -L / 2 - 1.7, HR0 + 0.5], [0.9, L / 2 + 1.7, HR0 + 0.5], [-34, L / 2 + 1.7, HR0 + 14], [-34, -L / 2 - 1.7, HR0 + 14]], [[0.9, -L / 2 - 1.7, HR0 + 0.8], [0.9, L / 2 + 1.7, HR0 + 0.8], [-34, L / 2 + 1.7, HR0 + 14.3], [-34, -L / 2 - 1.7, HR0 + 14.3]], SLATE));
  });
}

/**
 * Where the watch fires burn: braziers along the wall walks, on the bastions and gatehouse, round the rims of the
 * inner courts, and at the feet of the stairs. [{ x, y, z }] with z the height of the floor each stands on, and `seg`
 * on those of the Deeping Wall's walk: the wall section each stands on and falls with. The renderer lights the stone,
 * the ground and the men round them from the same list.
 */
export function torchSites(map) {
  const out = [], R = KEEP.r, segs = map.segments;
  for (let k = 0; k < N_RING; k++) {
    const sg = segs[N_WALL + k];
    if (k % 3 !== 1 || !sg.valid || sg.kind !== 'ring') continue;
    out.push({ x: KEEP.cx + sg.nx * (R - KEEP.half + 0.9), y: KEEP.cy + sg.ny * (R - KEEP.half + 0.9), z: RING_TOP });
  }
  for (const b of map.bastions) out.push({ x: b.x + Math.cos(b.a) * 1.5, y: b.y + Math.sin(b.a) * 1.5, z: RING_TOP });
  const g = segs[map.GATE];
  for (const f of map.flanks) { const u = (f.u0 + f.u1) / 2 + 1, v = ((f.v0 + f.v1) / 2) * f.sd; out.push({ x: g.x + g.nx * u + g.tx * v, y: g.y + g.ny * u + g.ty * v, z: RING_TOP }); }
  for (const sd of [-1, 1]) out.push({ x: g.x - g.nx * 9 + g.tx * 6 * sd, y: g.y - g.ny * 9 + g.ty * 6 * sd, z: PLATEAU_Z });   // inside the gate
  for (let k = 1; k < N_WALL; k += 4) { const sg = segs[k]; if (sg.valid) out.push({ x: sg.x - sg.nx * (WALL_HALF - 0.9), y: sg.y - sg.ny * (WALL_HALF - 0.9), z: WALL_H, seg: k }); }
  for (const [t, step, tier] of [[KEEP.t1, 36, 1], [KEEP.t2, 60, 2]]) {
    for (let a = 10; a < 360; a += step) {
      const x = t.x + Math.cos(a * DEG) * (t.r - 1.6), y = t.y + Math.sin(a * DEG) * (t.r - 1.6);
      if (map.tierAt(x, y) === tier) out.push({ x, y, z: t.z });
    }
  }
  for (const st of map.stairs) { const px = -st.dy, py = st.dx; out.push({ x: st.x - st.dx * 1.5 + px * (st.half + 1), y: st.y - st.dy * 1.5 + py * (st.half + 1), z: st.z0 }); }
  return out.filter((t) => map.type[map.cellOf(t.x, t.y)] !== T.CLIFF);   // (none stands in the rock)
}

const GREEN = [0.13, 0.27, 0.16], CREAM = [0.72, 0.68, 0.56];
/** A banner on a tall pole: a long green cloth with a pale band, hanging a little off the vertical as if in a wind from the west. */
function banner(m, x, y, z, h = 9, len = 4.6) {
  m.withMat(MAT.TIMBER, () => m.box(x, y, z + h / 2, 0.16, 0.16, h, WOOD));
  m.withMat(MAT.IRON, () => m.box(x + 0.75, y, z + h - 0.25, 1.5, 0.07, 0.07, IRON));
  m.withMat(MAT.CLOTH, () => {
    m.push().translate(x + 0.8, y, z + h - 0.3).rotY(-0.1);
    m.box(0, 0, -len / 2, 1.3, 0.05, len, GREEN); m.box(0, 0.03, -len * 0.3, 0.9, 0.03, 0.5, CREAM); m.box(0, -0.03, -len * 0.3, 0.9, 0.03, 0.5, CREAM);
    m.pop();
  });
}

/**
 * What makes the place look lived in and fought from: a timber fighting gallery roofed in slate over the gate, and
 * banners on the gatehouse, the bastions, the horn tower's foot and before the hall. None of it is in anyone's way:
 * posts and poles are thinner than a man, and the gallery's roof is above the heads of those who stand under it.
 */
function dressing(m, map, props = null) {
  const g = map.segments[map.GATE], f = map.flanks[0], top = RING_TOP;
  const P = (u, v, z) => [g.x + g.nx * u + g.tx * v, g.y + g.ny * u + g.ty * v, z];
  // a gallery over each way in (the gate, the postern, the door from the Deeping Wall): posts at the corners of the
  // walk above the arch, a plank breast toward the field, beams it oversails on, a slate roof
  const gallery = (sg, hw) => {
    const u0 = -KEEP.half + 0.6, u1 = KEEP.half + 1.4, zr = top + 3.3, yaw = Math.atan2(sg.ny, sg.nx);
    m.withMat(MAT.TIMBER, () => {
      for (const u of [u0, u1]) for (const v of [-hw, hw]) m.box(sg.x + sg.nx * u + sg.tx * v, sg.y + sg.ny * u + sg.ty * v, (top + zr) / 2, 0.32, 0.32, zr - top, WOOD, 0, yaw);
      m.frame([sg.x, sg.y, 0], [sg.nx, sg.ny], [sg.tx, sg.ty], () => {
        m.box(u1 + 0.1, 0, top + 1.0, 0.14, hw * 2, 0.9, dim(WOOD, 0.9));
        m.box((u0 + u1) / 2, 0, zr - 0.12, u1 - u0 + 0.5, hw * 2 + 0.5, 0.2, dim(WOOD, 0.8));
        for (let k = -2; k <= 2; k++) m.box(u1 + 0.75, k * hw * 0.42, top - 0.5, 1.5, 0.24, 0.24, dim(WOOD, 0.75));
      });
    });
    m.withMat(MAT.SLATE, () => m.frame([sg.x, sg.y, 0], [sg.nx, sg.ny], [sg.tx, sg.ty], () => {
      const um = (u0 + u1) / 2, e = 0.7;
      m.prism([[u0 - e, -hw - e, zr], [u1 + e, -hw - e, zr], [u1 + e, hw + e, zr], [u0 - e, hw + e, zr]], [[um - 0.4, -hw * 0.55, zr + 2.6], [um + 0.4, -hw * 0.55, zr + 2.6], [um + 0.4, hw * 0.55, zr + 2.6], [um - 0.4, hw * 0.55, zr + 2.6]], SLATE);
    }));
  };
  gallery(g, f.v0 + 0.4);
  const ps = map.segments[map.POSTERN], ds = map.segments[map.DOOR];
  gallery(ps, ps.len * 0.2 + 1.5);
  gallery(ds, ds.len * 0.3 + 1.2);
  for (const fl of map.flanks) { const p = P(fl.u1 - 1.0, (fl.v1 - 1.0) * fl.sd, top); banner(m, p[0], p[1], p[2], 10, 5.2); }
  // a great carved horse's head springs from each of the gatehouse's flanks, over the causeway (a sculpted piece: prop.js)
  if (props && props.gatehorse) {
    const h = props.gatehorse, s2 = topLeans(h, 0), tall = 3.3, k = tall * h.xy, rear = (s2 > 0 ? -h.box[0] : h.box[1]) * tall;
    for (const fl of map.flanks) { const p = P(fl.u1 - 0.45 + rear, ((fl.v0 + fl.v1) / 2) * fl.sd, top - 6.2); sculptedAt(m, h, p, [g.nx * s2, g.ny * s2], [g.tx, g.ty], k, k, tall); }
  }
  for (const b of map.bastions) banner(m, b.x + Math.cos(b.a) * (b.r - 1.6), b.y + Math.sin(b.a) * (b.r - 1.6), top, 8, 4);
  const t2 = KEEP.t2;
  for (const sd of [-1, 1]) { const a = Math.atan2(t2.y - KEEP.t1.y, t2.x - KEEP.t1.x) + Math.PI + sd * 0.5; const x = t2.x + Math.cos(a) * (t2.r - 2), y = t2.y + Math.sin(a) * (t2.r - 2); if (map.tierAt(x, y) === 2) banner(m, x, y, t2.z, 9, 4.6); }
}

/** A brazier: an iron basket of coals on a post, burning. */
function brazier(m, t) {
  m.withMat(MAT.IRON, () => {
    m.box(t.x, t.y, t.z + 0.65, 0.12, 0.12, 1.3, IRON);
    m.lathe([[0.1, 1.25], [0.34, 1.55], [0.36, 1.72], [0.3, 1.72]], 8, IRON, 0, [t.x, t.y, t.z], 'z', { capA: false });
  });
  m.withMat(MAT.EMIT, () => m.lathe([[0.28, 1.68], [0.2, 1.95], [0.07, 2.3], [0, 2.5]], 6, [1.0, 0.56, 0.16], 0, [t.x, t.y, t.z], 'z', { capA: false }));
}

/**
 * Build (or refresh) the fortress mesh. `cache` carries the built pieces between calls.
 * Returns { data, count } in the 20-byte vertex layout, unindexed.
 */
export function buildStructures(map, segs, cache = new Map(), props = null) {
  const H = WALL_H, BASE = -4, pieces = [];
  const piece = (id, key, fn) => {
    let c = cache.get(id);
    if (!c || c.key !== key) { const m = new MeshBuilder(); m.mat = MAT.ASHLAR; seed = 4242; fn(m); c = { key, mesh: m.build(false) }; cache.set(id, c); }
    pieces.push(c.mesh);
  };
  const bound = [];
  for (let k = 0; k <= N_WALL; k++) {
    const p = map.wallAt(k / N_WALL);
    let nx = p.ty, ny = -p.tx; if (nx > 0) { nx = -nx; ny = -ny; }
    bound.push({ o: [p.x + nx * WALL_HALF, p.y + ny * WALL_HALF], i: [p.x - nx * WALL_HALF, p.y - ny * WALL_HALF], nx, ny, tx: p.tx, ty: p.ty });
  }
  const down = (k) => (k >= 0 && k < N_WALL && segs[k].breached ? 1 : 0);
  for (let k = 0; k < N_WALL; k++) piece('w' + k, `${down(k)}${down(k - 1)}${down(k + 1)}`, (m) => wallSection(m, map, segs, k, bound, H, BASE));
  for (let k = 0; k < N_RING; k++) piece('r' + k, (segs[N_WALL + k].breached ? '1' : '0') + (segs[N_WALL + k].leaves ? 'L' : ''), (m) => ringSection(m, map, segs, k));
  piece('platforms', '', (m) => platforms(m, map));
  piece('dressing', props && props.gatehorse ? 'horses' : '', (m) => dressing(m, map, props));
  // (a brazier on the Deeping Wall goes with its section: the key lists the sections that have taken theirs down)
  const sites = torchSites(map), fallen = (t) => t.seg != null && segs[t.seg].breached;
  piece('fires', sites.filter(fallen).map((t) => t.seg).join(), (m) => { for (const t of sites) if (!fallen(t)) brazier(m, t); });
  piece('stairs', '', (m) => stairs(m, map));
  piece('ward', (props && props.horn ? 'tower' : '') + (props && props.hallfront ? 'hall' : ''), (m) => innerWard(m, map, props));
  piece('ramps', '', (m) => { ramp(m, map, map.causeway, map.causeHalf, map.causeZ); ramp(m, map, map.rear, map.rearHalf, map.rearZ); });
  for (const s of segs) if (s.breached) piece('x' + s.id, '', (m) => rubble(m, map, s));
  let bytes = 0;
  for (const p of pieces) bytes += p.data.byteLength;
  const out = new Uint8Array(bytes);
  let o = 0;
  for (const p of pieces) { out.set(new Uint8Array(p.data), o); o += p.data.byteLength; }
  return { data: out.buffer, count: bytes / 20 };
}
