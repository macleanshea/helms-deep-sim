// Procedural sprite atlas: the particles and the marks stamped on the ground (units, engines and aircraft are
// models). Each is drawn into a 128 px cell, and keeps the cell number it has always had.

const ATLAS_SIZE = 2048;
const CELLPX = 128;
export const COLS = ATLAS_SIZE / CELLPX;

export const SPR = {
  glow: 48, smoke: 49, streak: 50, ring: 51, spark: 52, flash: 54, corpseOrc: 55, corpseMan: 56, scorch: 57, blood: 58, crater: 59, corpseTroll: 60, dot: 63, splinter: 65,
};

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function cell(ctx, idx, fn) {
  const cx = (idx % COLS) * CELLPX + CELLPX / 2, cy = Math.floor(idx / COLS) * CELLPX + CELLPX / 2;
  ctx.save();
  ctx.beginPath(); ctx.rect(cx - 62, cy - 62, 124, 124); ctx.clip();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  fn(ctx);
  ctx.restore();
}
const ell = (c, x, y, rx, ry, fill, stroke, lw = 2) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
const rect = (c, x, y, w, h, fill, stroke, lw = 2, r = 0) => { c.beginPath(); if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
const line = (c, x1, y1, x2, y2, col, lw) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
const poly = (c, pts, fill, stroke, lw = 2) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
function blob(c, r, col, n = 9, jag = 0.35) {
  c.beginPath();
  for (let k = 0; k <= n; k++) { const a = (k / n) * 6.2832, rr = r * (1 - jag + rnd() * jag * 2); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (k === 0) c.moveTo(x, y); else c.lineTo(x, y); }
  c.closePath(); c.fillStyle = col; c.fill();
}

export function drawAtlas() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = ATLAS_SIZE;
  const ctx = cv.getContext('2d');
  seed = 1987576641;   // (where the stream stood on reaching the smoke cell while the unit sprites were still drawn before it: smoke, scorch, blood and crater keep their shapes)
  const S = SPR;

  // ------------------------------------------------------------- effects
  cell(ctx, S.glow, (c) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-62, -62, 124, 124); });
  cell(ctx, S.smoke, (c) => {
    for (let k = 0; k < 22; k++) { const a = rnd() * 6.28, r = rnd() * 28, rr = 16 + rnd() * 18; const x = Math.cos(a) * r, y = Math.sin(a) * r; const g = c.createRadialGradient(x, y, 0, x, y, rr); const v = 200 + (rnd() * 55) | 0; g.addColorStop(0, `rgba(${v},${v},${v},0.3)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(-62, -62, 124, 124); }
  });
  cell(ctx, S.streak, (c) => { const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.beginPath(); c.moveTo(-60, 0); c.lineTo(48, -22); c.quadraticCurveTo(62, 0, 48, 22); c.closePath(); c.fill(); });
  cell(ctx, S.ring, (c) => { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 5; c.shadowColor = '#fff'; c.shadowBlur = 8; c.beginPath(); c.arc(0, 0, 50, 0, 6.2832); c.stroke(); });
  cell(ctx, S.spark, (c) => { c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 10; poly(c, [0, -44, 7, -7, 44, 0, 7, 7, 0, 44, -7, 7, -44, 0, -7, -7], '#fff'); });
  cell(ctx, S.flash, (c) => { const g = c.createRadialGradient(-30, 0, 0, -10, 0, 70); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,240,200,0.85)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; poly(c, [-50, 0, -30, -16, 0, -30, -6, -10, 58, 0, -6, 10, 0, 30, -30, 16], g); });
  cell(ctx, S.corpseOrc, (c) => { ell(c, 0, 0, 22, 12, '#1a191b'); line(c, -10, -6, -30, -18, '#1a191b', 7); line(c, 8, 6, 30, 16, '#1a191b', 7); line(c, 8, -8, 26, -20, '#201f22', 6); ell(c, -22, 6, 9, 9, '#2a2a2e'); line(c, 16, 14, 40, 6, '#6a6d70', 3); ell(c, -22, 6, 3, 4, 'rgba(220,216,200,0.6)'); });
  cell(ctx, S.corpseMan, (c) => { ell(c, 0, 0, 22, 11, '#6f6f4c'); line(c, -10, -6, -30, -14, '#6f6f4c', 7); line(c, 8, 6, 28, 18, '#6f6f4c', 7); line(c, 10, -6, 28, -14, '#66664a', 6); ell(c, -20, 4, 9, 9, '#585b3d'); ell(c, 2, 0, 12, 8, '#454833'); line(c, -4, 16, 26, 22, '#1e1f1b', 3.5); });
  cell(ctx, S.scorch, (c) => { for (let k = 0; k < 14; k++) { const a = rnd() * 6.28, r = rnd() * 22, rr = 18 + rnd() * 22; const x = Math.cos(a) * r, y = Math.sin(a) * r; const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(12,10,8,0.5)'); g.addColorStop(1, 'rgba(12,10,8,0)'); c.fillStyle = g; c.fillRect(-62, -62, 124, 124); } });
  cell(ctx, S.blood, (c) => { c.fillStyle = '#fff'; blob(c, 20, '#fff', 11, 0.45); for (let k = 0; k < 9; k++) { const a = rnd() * 6.28, r = 20 + rnd() * 28; ell(c, Math.cos(a) * r, Math.sin(a) * r, 2 + rnd() * 5, 2 + rnd() * 4, '#fff'); } });
  cell(ctx, S.crater, (c) => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 58); g.addColorStop(0, 'rgba(22,17,12,0.8)'); g.addColorStop(0.4, 'rgba(40,31,22,0.62)'); g.addColorStop(0.6, 'rgba(98,82,60,0.5)'); g.addColorStop(0.8, 'rgba(70,58,42,0.22)'); g.addColorStop(1, 'rgba(50,42,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 60, 0, 6.2832); c.fill(); for (let k = 0; k < 16; k++) { const a = rnd() * 6.28, r = 34 + rnd() * 22; ell(c, Math.cos(a) * r, Math.sin(a) * r, 2 + rnd() * 3, 2 + rnd() * 3, 'rgba(70,58,44,0.7)'); } });
  cell(ctx, S.corpseTroll, (c) => { ell(c, 0, 0, 44, 28, '#3d4037'); line(c, -20, -16, -52, -30, '#3d4037', 16); line(c, 20, 14, 52, 28, '#3d4037', 16); ell(c, -40, 14, 14, 14, '#4a4d43'); rect(c, -22, -18, 44, 36, 'rgba(28,26,25,0.7)', null, 0, 8); });
  cell(ctx, S.dot, (c) => ell(c, 0, 0, 52, 52, '#fff'));
  cell(ctx, S.splinter, (c) => { poly(c, [-50, -6, 40, -10, 54, 0, 38, 9, -48, 7], '#6b5035', '#1a120a', 4); });
  return cv;
}
