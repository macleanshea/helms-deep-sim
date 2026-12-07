// Does pointing at the picture still find the right place and the right soldiers?
//
//   node tools/uicheck.js [--port 5193]
//
// Loads the game in headless Chromium (Playwright, software rendering) and checks, at a spread of
// zooms, headings and tilts: that a ground point projected to the screen and picked again comes back
// to itself; that the pointer's world position (what orders and placement use) follows; and that a
// box drawn round defenders in battle selects them. Exits 1 on any failure.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve, LAUNCH_ARGS } from './browser.js';
import { LAYOUT } from '../src/layout.js';

const root = fileURLToPath(new URL('..', import.meta.url)), pi = process.argv.indexOf('--port'), port = pi > 0 ? +process.argv[pi + 1] : 5193;
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { console.error('tools/uicheck.js needs Playwright where Node can find it.'); process.exit(2); }
const server = await serve(root, port).catch((e) => { console.error(e.message); process.exit(2); });
let browser, failed = 0;
const verdict = (name, ok, detail) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}\n      ${detail}`); };
try {
  browser = await chromium.launch({ args: LAUNCH_ARGS }); // inside the try: a browser that will not start must not leave the server running
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/?q=low`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__app && window.__ui && window.__renderer, null, { timeout: 120000 });
  // 0. the welcome dialog offers three ways to play, the tutorial first and taking Enter
  {
    const wl = await page.evaluate(() => ({ ids: [...document.querySelectorAll('#modal .wl-mode')].map((b) => b.id), focus: document.activeElement && document.activeElement.id, primary: document.querySelector('#modal .wl-mode.primary-mode')?.id }));
    verdict('the welcome dialog has three cards, Tutorial first and focused', wl.ids.join() === 'wlTutorial,wlChallenge,wlSandbox' && wl.focus === 'wlTutorial' && wl.primary === 'wlTutorial', `cards ${wl.ids.join(', ')}; focus on ${wl.focus}; highlighted ${wl.primary}`);
  }
  await page.evaluate(() => { document.getElementById('wlChallenge').click(); });
  const cam = await import(new URL('../src/render/camera.js', import.meta.url));
  // 1. project, then pick: the same ground point comes back (flat ground in front of the wall, and the court)
  const views = [];
  for (const zoom of [0.9, 6, 36, 80]) for (const yaw of [1.2, 3.4]) for (const tilt of [0, 0.4]) views.push({ zoom, yaw, tilt });
  let worst = 0, worstAt = '', n = 0;
  for (const v of views) {
    for (const [x, y] of [[640, 470], [820, 380], [300, 600]]) {
      const got = await page.evaluate(async ({ v, x, y }) => {
        const app = window.__app, c = app.cam;
        c.x = x + 3; c.y = y - 2; c.zoom = v.zoom; c.yaw = v.yaw; c.tilt = v.tilt;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return { cam: { x: c.x, y: c.y, z: c.z, zoom: c.zoom, yaw: c.yaw, tilt: c.tilt }, vw: innerWidth, vh: innerHeight, gz: app.map.groundZ(x, y) };
      }, { v, x, y });
      // the page's camera, rebuilt here (without the mountain test, which flat ground does not need)
      const s = cam.toScreen(got.cam, got.vw, got.vh, x, y, got.gz, [0, 0, 0]);
      if (!s[2] || s[0] < 330 || s[0] > got.vw - 350 || s[1] < 70 || s[1] > got.vh - 20) continue; // off screen or under a panel
      await page.mouse.move(s[0], s[1]);
      const m = await page.evaluate(() => ({ x: window.__app.mouse.wx, y: window.__app.mouse.wy }));
      const err = Math.hypot(m.x - x, m.y - y); n++;
      if (err > worst) { worst = err; worstAt = `zoom ${v.zoom} yaw ${v.yaw} tilt ${v.tilt} at ${x},${y}`; }
    }
  }
  verdict('a ground point projected to the screen is picked again', n >= 12 && worst < 0.5, `${n} points over ${views.length} views: worst error ${worst.toFixed(3)} m (limit 0.5)${worst >= 0.5 ? ' — ' + worstAt : ''}`);

  // 1b. putting men down: on a wall they follow its curve and face out, however far the drag strays; on a court they stay on it
  {
    const place = async (name, camAt, from, to, overshoot, test) => {
      // `from`/`to`: world points [x, y, z] the drag starts and ends at (to: null for a click); the end is pushed `overshoot` px up the screen
      const got = await page.evaluate(async ({ camAt }) => {
        const app = window.__app; app.loadPreset('empty', true, true); app.selectPlaceTool('rifle'); window.__ui.setBrush(40);
        const c = app.cam; c.x = camAt[0]; c.y = camAt[1]; c.zoom = camAt[2]; c.yaw = camAt[3]; c.tilt = 0;
        for (let k = 0; k < 40; k++) await new Promise((r) => requestAnimationFrame(r)); // (the camera settles on the height of what it looks at)
        return { cam: { x: c.x, y: c.y, z: c.z, zoom: c.zoom, yaw: c.yaw, tilt: c.tilt }, vw: innerWidth, vh: innerHeight };
      }, { camAt });
      const scr = (p) => cam.toScreen(got.cam, got.vw, got.vh, p[0], p[1], p[2], [0, 0, 0]);
      const a = scr(from), b = to ? scr(to) : null;
      await page.mouse.move(a[0], a[1]); await page.mouse.down();
      if (b) await page.mouse.move(b[0], b[1] - overshoot, { steps: 8 });
      await page.mouse.up();
      const res = await page.evaluate(() => {
        const app = window.__app, g = app.setup.groups[app.setup.groups.length - 1];
        if (!g) return null;
        app.rebuildPreview && app.rebuildPreview();
        const sim = app.sim, map = app.map, out = [];
        for (let i = 0; i < sim.n; i++) if (sim.alive[i]) { const c = map.cellOf(sim.x[i], sim.y[i]), sg = map.seg[c]; out.push({ el: sim.el[i], sg, tier: map.tier[c], z: sim.unitZ(i), face: sg >= 0 ? Math.cos(sim.rot[i]) * map.segments[sg].nx + Math.sin(sim.rot[i]) * map.segments[sg].ny : 0, x: sim.x[i], y: sim.y[i], rot: sim.rot[i] }); }
        return { run: !!g.run, count: g.count, units: out };
      });
      verdict(name, !!res && test(res), res ? `${res.units.length} of 40 placed${res.run ? ', along the wall' : ''}: ` + test.say(res) : 'nothing was placed');
    };
    const K = LAYOUT.keep, ring = (deg) => [K.cx + K.r * Math.cos(deg * Math.PI / 180), K.cy + K.r * Math.sin(deg * Math.PI / 180), 21];
    const onWall = (lo) => { const t = (r) => r.units.length >= lo && r.units.every((u) => u.el === 1 && u.sg >= 0 && u.face > 0.8); t.say = (r) => `${r.units.filter((u) => u.el === 1).length} on the walk, ${r.units.filter((u) => u.face > 0.8).length} facing out, spread over ${Math.round(Math.max(...r.units.map((u) => u.x)) - Math.min(...r.units.map((u) => u.x)))} x ${Math.round(Math.max(...r.units.map((u) => u.y)) - Math.min(...r.units.map((u) => u.y)))} m`; return t; };
    const onTier = (tier) => { const t = (r) => r.units.length >= 30 && r.units.every((u) => u.el === 0 && u.tier === tier); t.say = (r) => `tiers ${[0, 1, 2].map((q) => r.units.filter((u) => u.tier === q && !u.el).length).join('/')} (outer/inner/upper), ${r.units.filter((u) => u.el).length} on a wall, heights ${Math.round(Math.min(...r.units.map((u) => u.z)))} to ${Math.round(Math.max(...r.units.map((u) => u.z)))} m`; return t; };
    await place('a drag along the ring wall that strays 70 px past it keeps every man on the walk, facing out', [905, 690, 9, 1.2], ring(215), ring(250), 70, onWall(36));
    await place('a drag along the ring wall that strays 70 px short of it does the same', [905, 690, 9, 1.2], ring(215), ring(250), -70, onWall(36));
    await place('a drag along the Deeping Wall that strays 60 px past it keeps every man on the walk, facing out', [960, 480, 7, 1.2], [958, 520, 12], [951, 440, 12], 60, onWall(36));
    await place('a click on the ring wall mans the parapet there', [905, 690, 9, 1.2], ring(230), null, 0, onWall(36));
    await place('a click on the inner court puts the formation on the inner court', [968, 715, 8, 1.2], [955, 712, 23], null, 0, onTier(1));
    await place('a drag on the upper court stays on the upper court', [984, 745, 9, 1.2], [975, 742, 31], [992, 748, 31], 0, onTier(2));
    // on open ground a drag is the platoon's own line: the men stand on it from end to end, at its angle (the Sim does not draw them up again)
    // (a drag stays on the level it began on, so both ends are aimed at the height of the first)
    const gz = await page.evaluate(() => window.__app.map.groundZ(596, 446));
    const onLine = (a, b, depth) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      const m = (r) => { let lo = 1e9, hi = -1e9, off = 0; for (const u of r.units) { const t = (u.x - a[0]) * ux + (u.y - a[1]) * uy; lo = Math.min(lo, t); hi = Math.max(hi, t); off = Math.max(off, Math.abs(-(u.x - a[0]) * uy + (u.y - a[1]) * ux)); } return { lo, hi, off }; };
      const t = (r) => { const q = m(r); return r.units.length === 40 && Math.abs(q.lo) < 1.5 && Math.abs(q.hi - L) < 1.5 && q.off < depth; };
      t.say = (r) => { const q = m(r); return `the line drawn is ${L.toFixed(1)} m; they stand from ${q.lo.toFixed(1)} to ${q.hi.toFixed(1)} m along it, at most ${q.off.toFixed(1)} m off it (limit ${depth})`; };
      return t;
    };
    await place('a drag on open ground stands the men on the line as drawn', [620, 473, 6, 1.2], [596, 446, gz], [644, 500, gz], 0, onLine([596, 446], [644, 500], 0.6));
    await place('a short drag on open ground stands them deep on that line, not on a longer one', [620, 473, 6, 1.2], [596, 446, gz], [610, 461, gz], 0, onLine([596, 446], [610, 461], 4));
    // a click puts down a block, as it does for vehicles: about the point clicked, its ranks across the valley whichever way the
    // horde lies (40 men: nine abreast, five ranks deep), and every man looking up the valley. The Sim does not draw them up again or turn them.
    const block = (at) => {
      const m = (r) => {
        const xs = [...new Set(r.units.map((u) => u.x.toFixed(2)))], x = r.units.map((u) => u.x), y = r.units.map((u) => u.y);
        const mid = [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2];
        return { ranks: xs.length, away: Math.hypot(mid[0] - at[0], mid[1] - at[1]), west: r.units.filter((u) => Math.cos(u.rot) < -0.999).length };
      };
      const t = (r) => { const q = m(r); return r.units.length === 40 && q.ranks === 5 && q.away < 0.6 && q.west === 40; };
      t.say = (r) => { const q = m(r); return `${q.ranks} ranks across the valley, the block's middle ${q.away.toFixed(2)} m from the click, ${q.west} looking up the valley`; };
      return t;
    };
    await place('a click on open ground stands the men in a block squared to the valley, all facing up it', [620, 473, 6, 1.2], [620, 473, await page.evaluate(() => window.__app.map.groundZ(620, 473))], null, 0, block([620, 473]));
    await page.evaluate(() => { window.__app.selectPlaceTool(null); });
  }

  // 2. in battle, a box drawn on screen selects the defenders inside it and no others
  await page.evaluate(async () => {
    const app = window.__app;
    app.loadPreset('garrison', false, true); app.startBattle();
    app.paused = true;
    const c = app.cam; c.x = 955; c.y = 440; c.zoom = 10; c.yaw = 1.2; c.tilt = 0;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
  });
  await page.waitForTimeout(600);
  const box = [380, 150, 900, 600];
  await page.mouse.move(box[0], box[1]); await page.mouse.down(); await page.mouse.move(box[2], box[3], { steps: 6 }); await page.mouse.up();
  const res = await page.evaluate(async (box) => {
    const app = window.__app, sim = app.sim, mod = await import('./src/render/camera.js');
    const inside = new Set();
    for (let i = 0; i < sim.n; i++) {
      if (!sim.alive[i] || sim.team[i] !== 0) continue;
      const p = mod.toScreen(app.cam, innerWidth, innerHeight, sim.x[i], sim.y[i], sim.unitZ(i) + 1, [0, 0, 0]);
      if (p[2] && p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3]) inside.add(i);
    }
    const got = new Set(app.selection);
    let missed = 0, extra = 0;
    for (const i of inside) if (!got.has(i)) missed++;
    for (const i of got) if (!inside.has(i)) extra++;
    return { want: inside.size, got: got.size, missed, extra };
  }, box);
  // (the game may leave out what cannot be commanded, such as field works: allow a handful either way)
  verdict('a box drawn in battle selects the defenders inside it', res.got >= 3 && res.missed <= Math.max(3, res.want * 0.1) && res.extra <= 3, `${res.got} selected; ${res.want} defenders stand inside the box; ${res.missed} of those not selected, ${res.extra} selected from outside it`);
  // 3. the HUD's refresh leaves the buttons' text in place: Safari drops a click whose press landed on a text node
  //    that is gone by the release, and the HUD refreshes every 0.12 s
  const kept = await page.evaluate(async () => {
    const texts = [], walk = (b, n) => { for (const c of n.childNodes) { if (c.nodeType === 3) texts.push([c, b]); else walk(b, c); } };
    for (const b of document.querySelectorAll('#topbar button, #cmdbar button')) walk(b, b);
    for (let k = 0; k < 3; k++) { window.__ui.updateHud(); await new Promise((r) => requestAnimationFrame(r)); }
    const gone = texts.filter(([t]) => !t.isConnected).map(([t, b]) => `${b.id || b.querySelector('.name')?.textContent || 'button'} "${t.data}"`);
    return { n: texts.length, gone };
  });
  verdict('a HUD refresh replaces no button text under the pointer', kept.n >= 5 && !kept.gone.length, `${kept.n} text nodes in the top bar and command bar buttons; ${kept.gone.length ? 'replaced: ' + kept.gone.slice(0, 4).join(', ') : 'none replaced'}`);
  // 4. the scenario picker lists the right sections and rows in each mode
  const pick = async (sb) => page.evaluate(async (sb) => {
    const app = window.__app; app.enterMode(sb === 'tutorial' ? 'tutorial' : sb ? 'sandbox' : 'challenge');
    const btn = document.getElementById('preset'); btn.click();
    const pop = document.getElementById('pickerList'), r = pop.getBoundingClientRect();
    const secs = [...pop.querySelectorAll('[role=group]')].map((g) => ({ title: g.querySelector('.pk-head').textContent, note: g.querySelector('.pk-note')?.textContent, rows: [...g.querySelectorAll('[role=option]')].map((o) => [o.querySelector('.pk-rname').textContent, [...o.querySelectorAll('.pk-tag')].map((t) => t.textContent).join('/'), o.querySelector('.pk-facts')?.firstChild.textContent]) }));
    const inside = r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, label = btn.textContent, open = btn.getAttribute('aria-expanded') === 'true';
    btn.click(); // closes again
    return { secs, inside, label, open, shut: pop.hidden };
  }, sb);
  const want = (sb) => sb
    ? ['Start empty: Blank Map', 'Start from a scenario: First Night, The Hornburg Garrison, Three Hundred Rifles, The Escalade, The Siege Train, The Flood']
    : ['Garrison issued: First Night, The Hornburg Garrison, Three Hundred Rifles', 'Build the garrison: The Escalade, The Siege Train, The Flood'];
  for (const sb of [false, true]) {
    const r = await pick(sb), got = r.secs.map((s) => `${s.title}: ${s.rows.map((x) => x[0]).join(', ')}`), rows = r.secs.flatMap((s) => s.rows);
    const facts = rows.every(([n, , f]) => (n === 'Blank Map' ? f === 'An empty map' : /^[\d,]+ attackers( · \d+ waves?)?( · [\d,]+ pts)?$/.test(f) && (sb ? !/wave/.test(f) : /wave/.test(f))));
    const tags = rows.filter(([n]) => n !== 'Blank Map').every(([, t]) => /(Easy|Medium|Hard)$/.test(t));
    const heads = sb ? r.secs[1].note === 'Replaces both armies on the map.' : r.secs.every((s) => s.note);
    verdict(`the ${sb ? 'sandbox' : 'challenge'} picker lists its sections and rows`, JSON.stringify(got) === JSON.stringify(want(sb)) && facts && tags && heads && r.inside && r.open && r.shut, `${got.join(' | ')}; first row "${rows[sb ? 1 : 0]}"; button "${r.label}"; list ${r.inside ? 'inside' : 'outside'} the window`);
  }
  {
    // in Tutorial mode the picker is the tutorial's one section, its six lessons
    const r = await pick('tutorial'), got = r.secs.map((s) => `${s.title}: ${s.rows.map((x) => x[0]).join(', ')}`), rows = r.secs.flatMap((s) => s.rows);
    const want6 = ['Lessons: The field, Place the garrison, Read the night ahead, Command the battle, Support and artillery, After the battle'];
    const facts = rows.every(([, , f], i) => new RegExp(`^Lesson ${i + 1} · \\d+ steps$`).test(f));
    verdict('the tutorial picker lists its six lessons', JSON.stringify(got) === JSON.stringify(want6) && facts && r.secs[0].note && r.inside && r.open && r.shut, `${got.join(' | ')}; facts ${rows.map((x) => x[2]).join(', ')}; button "${r.label}"`);
    await page.evaluate(() => window.__app.enterMode('challenge'));
  }
  // 5. a Build challenge's setup offers nothing that fills the garrison for the player
  {
    const r = await page.evaluate(() => {
      const app = window.__app; app.enterMode('challenge'); app.loadPreset('escalade', false, true);
      const fill = [...document.querySelectorAll('button')].filter((b) => /suggest/i.test(b.textContent + ' ' + (b.title || ''))).map((b) => b.textContent.trim());
      return { key: app.presetKey, design: app.setup.design, defenders: app.setup.groups.filter((g) => g.team === 0).length, fill };
    });
    verdict('a Build challenge starts with no garrison and no control that fills it', r.key === 'escalade' && r.design && r.defenders === 0 && !r.fill.length, `${r.key}: ${r.defenders} defender formations; buttons mentioning "suggested": ${r.fill.length ? r.fill.join(', ') : 'none'}`);
  }
  // 6. the tutorial runs from its first step to its last card on each step's Show me, through the battle (the picture is
  //    not drawn meanwhile: it is logic that is checked here, and software rendering would take minutes). Where a step
  //    waits on the battle (an alert, or the clock), the battle is stepped straight on until the step opens: the step's
  //    own trigger opens it, not Show me. Then the last step's two choices, and the battle lessons started from the picker.
  {
    const r = await page.evaluate(async () => {
      const app = window.__app, T = window.__tutorial, rd = window.__renderer, draw = rd.render;
      const frames = (n) => new Promise((ok) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ok()); f(); });
      const runOn = () => { const sim = app.sim; if (app.mode === 'battle' && sim && !sim.result && !app.halted) for (let n = 0; n < 60 && !sim.result; n++) sim.step(); };
      rd.render = () => {};
      const seen = [], stuck = [], notHeld = [], waits = [];
      let heldBegin = null;
      try {
        app.enterMode('tutorial'); app.tutorial.jump('lesson-1');
        for (let k = 0; k < 60; k++) {
          let s = T.step();
          if (!s) break;
          if (s.waiting) {
            // the card is hidden and the battle runs until the step's trigger comes
            const t0 = app.sim ? app.sim.time : 0, t1 = performance.now(); let ran = false;
            while (s && s.waiting && performance.now() - t1 < 120000) { await frames(1); if (app.mode === 'battle' && !app.halted) ran = true; runOn(); await frames(1); s = T.step(); }
            waits.push({ id: seen.length ? s && s.id : '?', from: Math.round(t0), at: app.sim ? Math.round(app.sim.time) : 0, by: s && s.openedBy, ran, end: app.sim && app.sim.result ? app.sim.result.reason : '' });
            if (!s || s.waiting) { stuck.push('waiting'); break; }
          }
          seen.push(s.id);
          await frames(2);
          if (s.hold && !(app.mode === 'battle' && app.halted) && app.mode === 'battle') notHeld.push(s.id);
          if (s.id === 'speed') heldBegin = app.halted;
          if (s.id === 'next') break;
          T.showMe();
          const t0 = performance.now();
          while (performance.now() - t0 < 8000) { await frames(2); const q = T.step(); if (!q || q.id !== s.id || q.n !== s.n) break; }
          const q = T.step();
          if (q && q.id === s.id && q.n === s.n) { stuck.push(s.id); break; }
        }
        const result = app.sim && app.sim.result ? (app.sim.result.win ? 'Victory' : 'Defeat') : 'none';
        const report = !document.getElementById('modal').hidden && !!document.querySelector('#modal [aria-label="Battle report"]');
        const practice = report ? document.querySelector('#modal .scorebox .total')?.textContent : '';
        // the last step's first choice: First Night, in Challenge
        T.next(); await frames(3);
        const first = { play: app.play, key: app.presetKey, mode: app.mode, card: !document.getElementById('tutorial').hidden, step: T.step() };
        const done = T.progress();
        // the last lesson from the picker: over the setup screen, its report step passed over; the second choice: the sandbox
        app.enterMode('tutorial'); app.tutorial.jump('lesson-6'); await frames(3);
        const l6 = [];
        for (let k = 0; k < 8; k++) { const s = T.step(); if (!s) break; l6.push(s.id); if (s.id === 'next') break; T.showMe(); await frames(2); }
        T.alt(); await frames(3);
        const second = { play: app.play, key: app.presetKey, sandbox: app.isSandbox(), mode: app.mode, card: !document.getElementById('tutorial').hidden };
        // the battle lessons from the picker: lesson 4 begins the battle held at its first step, lesson 5 runs it on to the second wave
        app.enterMode('tutorial'); app.tutorial.jump('lesson-4'); await frames(3);
        const j4 = { mode: app.mode, step: T.step() && T.step().id, held: app.halted, t: app.sim.time };
        app.backToSetup(); app.tutorial.jump('lesson-5'); await frames(3);
        const j5 = { mode: app.mode, step: T.step() && T.step().id, held: app.halted, t: Math.round(app.sim.time) };
        app.enterMode('challenge'); await frames(2);
        return { seen, stuck, notHeld, waits, heldBegin, result, report, practice, first, done, l6, second, j4, j5 };
      } finally { rd.render = draw; }
    });
    const want = 'place,camera,home,block,line,size,edit,mortar,cache,forces,waves,begin,speed,night,select,stance,auto,alert,reserve,support,artillery,focus,report,score,modes,kinds,next';
    const w = r.waits.map((q) => `${q.id} opened by ${q.by} at ${q.at} s (from ${q.from} s, battle ${q.ran ? 'running' : 'NOT running'} meanwhile${q.end ? ', ' + q.end : ''})`);
    const waitsOk = r.waits.length >= 3 && r.waits.every((q) => q.by && q.by !== 'showMe' && (q.ran || q.id === 'report'));
    verdict('the tutorial runs from its first step to its last card on Show me', r.seen.join() === want && !r.stuck.length && !r.notHeld.length && r.heldBegin && waitsOk && r.report && /Practice score/.test(r.practice),
      `steps ${r.seen.join(' > ')}${r.stuck.length ? '; did not advance: ' + r.stuck.join(', ') : ''}${r.notHeld.length ? '; NOT held under ' + r.notHeld.join(', ') : ''}; waited: ${w.join('; ')}; result ${r.result}, report ${r.report ? 'open' : 'NOT open'} ("${r.practice}")`);
    verdict('the last step\'s buttons open First Night in Challenge and the sandbox', r.first.play === 'challenge' && r.first.key === 'first-night' && r.first.mode === 'setup' && !r.first.card && !r.first.step
      && ['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5', 'lesson-6'].every((k) => r.done[k]) && r.l6.join() === 'score,modes,kinds,next' && r.second.play === 'sandbox' && r.second.sandbox && r.second.key === 'garrison' && !r.second.card,
      `Play First Night: ${r.first.play} on ${r.first.key} (${r.first.mode}), card ${r.first.card ? 'still up' : 'gone'}; lessons done: ${Object.keys(r.done).join(', ')}; lesson 6 from the picker: ${r.l6.join(' > ')}; Open the sandbox: ${r.second.play} on ${r.second.key}, card ${r.second.card ? 'still up' : 'gone'}`);
    verdict('a battle lesson chosen from the picker starts the tutorial battle at it', r.j4.mode === 'battle' && r.j4.step === 'speed' && r.j4.held && r.j4.t === 0 && r.j5.mode === 'battle' && r.j5.step === 'support' && r.j5.held && r.j5.t >= 150,
      `lesson 4: ${r.j4.mode}, step ${r.j4.step}, ${r.j4.held ? 'held' : 'NOT held'} at ${r.j4.t} s; lesson 5: ${r.j5.mode}, step ${r.j5.step}, ${r.j5.held ? 'held' : 'NOT held'} at ${r.j5.t} s`);
  }
  verdict('no errors on the page',!errors.length, errors.length ? errors.slice(0, 4).join(' | ') : 'none');
} finally {
  if (browser) await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
