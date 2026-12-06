// The tutorial (Tutorial mode, app.play === 'tutorial'): lessons of steps, shown one card at a time over the live game.
//
// A lesson is { key, name, phase: 'setup' | 'battle', prepare(jumped), steps: [...] }. `prepare` puts the map in the state
// the lesson needs; it runs with jumped = true when the player starts the lesson from the picker (or the tutorial resumes
// there), and with false when the lesson follows on from the one before.
//
// A step is data:
//   id       unique name (tools/uicheck.js reports it)
//   title    the card's heading; body: at most two short sentences (HTML: <kbd>, <b>)
//   target   what the card points at: a CSS selector, an element, a map point { x, y } (world meters; projected each frame
//            with app.project and ringed; `keep: [{ x, y }, ...]` adds map points the card must stay clear of, such as the
//            length of wall a drag is asked for), null (no pointer), or a function returning any of these (read every frame)
//   enter()  called as the step opens; returns a snapshot of the game's state that `done` and `watch` compare with
//   watch(s) called every frame while the step is open, before `done` (to follow something over time, e.g. the camera)
//   done(s)  a test of the game's state, polled every frame: the step ends when it is true. Without it the step ends on Next.
//            It must not already be true when the step opens: test for a change from the snapshot.
//   checks   [[label, keys, (s) => bool]]: rows ticked off as the player does each part (a step that asks for several things)
//   keys     [[keys, what]]: rows of keys shown under the body
//   showMe(s) does the step for the player: offered as "Show me" after SHOW_ME_AFTER seconds on a step with `done`
//   hold     the battle waits while the card is up (main.js reads holds() where it decides whether the battle runs)
//   start    { alert: RegExp, at: seconds }: the step waits, its card hidden, until a toast or alert whose text matches (or
//            the battle clock reaching `at`, whichever comes first) opens it. For battle lessons.
//   next     the label of the Next button (default "Next")
//
// The battle lessons hook in at BATTLE: when the battle begins, the tutorial goes on to the first lesson whose phase is
// 'battle'; with none built yet it shows the closing card below. Progress is kept per lesson in localStorage.

import { UNITS, U, DEF, C } from '../config.js';
import { makeGroup, wallPoint, wallRunLength, forceCost } from '../scenarios.js';
import { LAYOUT } from '../layout.js';

const STORE = 'hd-tutorial-v1';
const SHOW_ME_AFTER = 20; // seconds on an action step before "Show me" is offered
const PO = LAYOUT.posts;
const $ = (id) => document.getElementById(id);
const kbd = (...k) => k.map((q) => `<kbd>${q}</kbd>`).join(' ');

export function createTutorial(app, ui) {
  const map = app.map;
  const root = $('tutorial'), spot = root.querySelector('.spot'), ring = root.querySelector('.tut-ring'), card = root.querySelector('.tut-card');
  const arrow = card.querySelector('.arrow'), elLesson = card.querySelector('.tut-lesson'), elCount = card.querySelector('.tut-count');
  const elTitle = card.querySelector('.tut-title'), elText = card.querySelector('.tut-text'), elChecks = card.querySelector('.tut-checks'), elKeys = card.querySelector('.tut-keys');
  const btnSkip = card.querySelector('.tut-skip'), btnShow = card.querySelector('.tut-show'), btnBack = card.querySelector('.tut-back'), btnNext = card.querySelector('.tut-next');

  // ------------------------------------------------------------------ what the steps watch
  const seen = { home: 0 }; // things that leave no trace in the game's state: counted as they happen
  const homeView = app.homeView;
  app.homeView = () => { seen.home++; homeView(); };
  const toasts = []; // every toast's text, with the battle clock: for steps started by an alert
  const toast = ui.toast;
  ui.toast = (text, cls, loc) => { toasts.push({ text: String(text), t: app.sim ? app.sim.time : 0, loc }); if (toasts.length > 40) toasts.shift(); return toast(text, cls, loc); };

  const defGroups = () => app.setup.groups.filter((g) => g.team === DEF);
  const snapGroups = () => ({ groups: new Set(app.setup.groups), pose: new Map(app.setup.groups.map((g) => [g, pose(g)])) });
  const pose = (g) => `${g.x.toFixed(2)},${g.y.toFixed(2)},${g.ang.toFixed(3)},${g.run ? g.run.a.toFixed(4) + '/' + g.run.b.toFixed(4) : ''}`;
  const addedWhere = (s, test) => defGroups().some((g) => !s.groups.has(g) && test(g, UNITS[U[g.type]]));
  const armed = (type) => !!app.tool && app.tool.kind === 'place' && app.tool.type === type;
  /** A unit's card in the palette; the Defenders tab when the palette shows the attackers. */
  const cardOf = (type) => document.querySelector(`#palette .card[data-unit="${type}"]`) || document.querySelector('#teamTabs .tab.def');
  const wallMid = (u) => { const p = wallPoint(map, 0, u); return { x: p.x, y: p.y }; }; // (projected at the height of what stands there: the walk)
  const WALL = Array.from({ length: 11 }, (_, k) => wallMid(0.02 + k * 0.096)); // the Deeping Wall end to end: a card asking for it stays off it
  // where Show me puts things, and where the steps ring the map once the unit is picked: open ground in the Deep, behind the wall
  const DEEP = { x: PO.deepRifles[0] + 30, y: PO.deepRifles[1] + 40 }, GUNS = { x: PO.mortarsEasy[0] + 20, y: PO.mortarsEasy[1] - 50 };
  const CACHE = (() => { const p = wallPoint(map, 0, 0.3); return { x: p.x + 30, y: p.y }; })();

  /** Put a formation down as a click or drag of the placing tool would (for Show me). */
  function put(type, n, x, y, extra) {
    const d = UNITS[U[type]], c = map.cellOf(x, y);
    const g = makeGroup(type, n, x, y, Math.PI / 2, 0, extra || (d.team === DEF && d.cls === C.INF ? { lv: { wall: false, tier: map.tier[c] }, block: true } : {}));
    app.setup.groups.push(g);
    if (!app.oobOpen) app.oobOpen = true; // (as placing by hand does in a challenge)
    app.editGroup(g, { count: n }); // (fits the count to the room there, and refreshes the panels)
    ui.refreshRoster(); ui.refreshPalette();
    return g;
  }
  const putOnWall = (type, n, a, b) => {
    const mid = wallPoint(map, 0, (a + b) / 2);
    return put(type, n, mid.x, mid.y, { run: { wall: 0, a, b } });
  };
  const defendersTab = () => { const t = document.querySelector('#teamTabs .tab.def'); if (t && !t.classList.contains('active')) t.click(); };
  const putAway = () => { if (app.tool && app.mode === 'setup') app.selectPlaceTool(null); else if (app.tool) { app.tool = null; ui.hint(null); } };

  // ------------------------------------------------------------------------------ lessons
  const LESSONS = [
    {
      key: 'lesson-1', name: 'The field', phase: 'setup',
      prepare: (jumped) => { if (jumped || app.presetKey !== 'tutorial') app.loadPreset('tutorial', false, true); putAway(); app.homeView(); },
      steps: [
        {
          id: 'place', title: 'Helm’s Deep', target: { ...wallMid(0.5), keep: [...WALL, { x: LAYOUT.keep.cx, y: LAYOUT.keep.cy }] },
          body: 'The horde comes up the valley to the Deeping Wall, ringed here. Your garrison holds the wall and the Hornburg behind it.',
        },
        {
          id: 'camera', title: 'Look around',
          body: 'Move the view each of these three ways.',
          enter: () => { const c = app.cam; return { z0: c.zoom, yaw0: c.yaw, px: c.x, py: c.y, pz: c.zoom, pyaw: c.yaw, pan: 0, did: {}, anim: null }; },
          watch: (s) => {
            const c = app.cam;
            if (s.anim) animate(s);
            if (Math.abs(Math.log(c.zoom / s.z0)) > 0.25) s.did.zoom = true;
            if (Math.abs(c.yaw - s.yaw0) > 0.35) s.did.rotate = true;
            // (a zoom at the pointer slides the view as well: only a frame that neither zoomed nor turned counts as a pan)
            if (c.zoom === s.pz && c.yaw === s.pyaw) s.pan += Math.hypot(c.x - s.px, c.y - s.py) * c.zoom;
            if (s.pan > 90) s.did.pan = true;
            s.px = c.x; s.py = c.y; s.pz = c.zoom; s.pyaw = c.yaw;
          },
          checks: [
            ['Zoom', kbd('Scroll'), (s) => s.did.zoom],
            ['Pan', `${kbd('Right-drag')} or ${kbd('W A S D')}`, (s) => s.did.pan],
            ['Rotate', `${kbd('Middle-drag')} or ${kbd('Q')} ${kbd('E')}`, (s) => s.did.rotate],
          ],
          done: (s) => s.did.zoom && s.did.pan && s.did.rotate,
          showMe: (s) => { s.anim = { k: 0, t: 0 }; },
        },
        {
          id: 'home', title: 'Reset the view', target: null,
          body: `Press ${kbd('Home')} to bring the whole field back into view.`,
          enter: () => ({ home: seen.home }),
          done: (s) => seen.home > s.home,
          showMe: () => app.homeView(),
        },
      ],
    },
    {
      key: 'lesson-2', name: 'Place the garrison', phase: 'setup',
      prepare: (jumped) => { if (jumped || app.presetKey !== 'tutorial') { app.loadPreset('tutorial', false, true); app.homeView(); } defendersTab(); },
      steps: [
        {
          id: 'block', title: 'Place a block',
          body: 'Pick Rifleman, then click open ground behind the wall. A block of riflemen stands where you click.',
          target: () => (armed('rifle') ? DEEP : cardOf('rifle')),
          enter: snapGroups,
          done: (s) => addedWhere(s, (g) => g.type === 'rifle'),
          showMe: () => { defendersTab(); app.selectPlaceTool('rifle'); put('rifle', Math.min(app.brushCount, 50), DEEP.x, DEEP.y); },
        },
        {
          id: 'line', title: 'Line the wall',
          body: 'With Rifleman picked, drag along the wall. The riflemen line its parapet from one end of the drag to the other.',
          target: () => (armed('rifle') ? { ...wallMid(0.7), keep: WALL } : cardOf('rifle')), // (ringed clear of the culvert, where men cannot stand)
          enter: snapGroups,
          // (any infantry put on a wall walk: the Deeping Wall or the Hornburg's)
          done: (s) => addedWhere(s, (g, d) => !!g.run && d.cls === C.INF),
          showMe: () => { defendersTab(); app.selectPlaceTool('rifle'); putOnWall('rifle', Math.min(app.brushCount, 30), 0.12, 0.26); },
        },
        {
          id: 'size', title: 'Formation size', target: '#left .brush',
          body: 'Each click places this many. Pick a size, or type one.',
          enter: () => ({ n: app.brushCount }),
          done: (s) => app.brushCount !== s.n,
          showMe: () => ui.setBrush(app.brushCount === 10 ? 20 : 10),
        },
        {
          id: 'edit', title: 'Move a formation',
          body: `Click a formation to select it, then drag it. ${kbd('[')} ${kbd(']')} turn it and ${kbd('Del')} deletes it.`,
          target: () => (app.selGroup ? '#inspector' : null),
          enter: () => { putAway(); return snapGroups(); },
          done: (s) => defGroups().length < [...s.groups].filter((g) => g.team === DEF).length || defGroups().some((g) => s.pose.has(g) && s.pose.get(g) !== pose(g)),
          showMe: () => {
            putAway();
            const g = [...defGroups()].reverse().find((q) => !q.run && UNITS[U[q.type]].cls === C.INF) || defGroups()[defGroups().length - 1];
            if (!g) return;
            app.selGroup = g; ui.refreshInspector();
            app.editGroup(g, g.run ? { ang: g.ang + Math.PI / 12 } : { x: g.x - 6, y: g.y + 4 });
          },
        },
        {
          id: 'mortar', title: 'Add a mortar battery',
          body: 'Pick Mortar Gunner and click open ground behind the wall. Before you click, the dashed ring shows how far the battery reaches.',
          target: () => (armed('mortar') ? GUNS : cardOf('mortar')),
          enter: () => { if (app.brushCount > 8) ui.setBrush(4); return snapGroups(); }, // (a battery is a few guns: fifty would spend the whole requisition)
          done: (s) => addedWhere(s, (g) => g.type === 'mortar'),
          showMe: () => { defendersTab(); app.selectPlaceTool('mortar'); put('mortar', Math.min(app.brushCount, 4), GUNS.x, GUNS.y); },
        },
        {
          id: 'cache', title: 'Add an ammo cache',
          body: 'Pick Ammo Cache and click the ground behind the wall. Troops near it re-arm when their ammo runs low.',
          target: () => (armed('cache') ? CACHE : cardOf('cache')),
          enter: snapGroups,
          done: (s) => addedWhere(s, (g) => g.type === 'cache'),
          showMe: () => { defendersTab(); app.selectPlaceTool('cache'); put('cache', 1, CACHE.x, CACHE.y); app.selectPlaceTool(null); },
        },
      ],
    },
    {
      key: 'lesson-3', name: 'Read the night ahead', phase: 'setup',
      prepare: (jumped) => {
        // (jumped here, the garrison a player would have added in lesson 2 is laid out for them)
        if (jumped || app.presetKey !== 'tutorial') { app.loadPreset('tutorial', false, true, 'ref'); app.homeView(); }
        putAway();
        if (!app.oobOpen) { app.oobOpen = true; ui.refreshRoster(); ui.refreshPalette(); ui.refreshInspector(); }
      },
      steps: [
        {
          id: 'forces', title: 'Forces and requisition', target: '#roster',
          body: 'Forces lists the garrison and the horde. Requisition is what the garrison may cost: a challenge cannot begin over it.',
        },
        {
          id: 'waves', title: 'The waves', target: '#attackSec',
          body: 'The horde comes in waves: the first is on the field and the rest wait out of sight. Tonight the second brings a ram.',
        },
        {
          id: 'begin', title: 'Begin the battle', target: '#btnBegin',
          body: 'Press Begin battle when the garrison is ready. Hold the wall until dawn to win.',
          done: () => app.mode === 'battle',
          showMe: () => {
            // (over the requisition, the battle cannot begin: what was added last goes first)
            for (let k = app.setup.groups.length - 1; k >= 0 && forceCost(app.setup.groups) > app.setup.budget; k--) if (app.setup.groups[k].team === DEF) app.removeGroup(app.setup.groups[k]);
            app.startBattle();
          },
        },
      ],
    },
    // Piece 4 adds the battle lessons here, with phase: 'battle' (see the head of this file and docs/worklog.md).
  ];
  // Shown when the battle begins and no battle lesson follows: the battle lessons are still to be written.
  const BATTLE = {
    key: 'battle', name: 'The battle', phase: 'battle', closing: true,
    steps: [{
      id: 'closing', title: 'Hold until dawn', hold: true, next: 'Finish',
      body: 'Lessons on commanding the battle are coming soon. Until then, these are the basics.',
      keys: [[kbd('Space'), 'Pause or resume'], [kbd('Click'), 'Select a platoon'], [kbd('Right-click'), 'Move the selected platoon'], [kbd('?'), 'All the controls']],
    }],
  };

  // the camera's demonstration for Show me: zoom in, pan across, turn
  function animate(s) {
    const c = app.cam, a = s.anim, now = performance.now(), dt = Math.min(0.1, (now - (a.last || now)) / 1000);
    a.last = now; a.t += dt;
    if (a.k === 0) { c.zoom *= Math.pow(1.6, dt / 0.6); if (a.t > 0.6) { a.k = 1; a.t = 0; } }
    else if (a.k === 1) { const v = (220 / c.zoom) * dt / 0.6; c.x += Math.cos(c.yaw) * v; c.y += Math.sin(c.yaw) * v; if (a.t > 0.6) { a.k = 2; a.t = 0; } }
    else if (a.k === 2) { c.yaw += 0.6 * dt / 0.6; if (a.t > 0.6) s.anim = null; }
  }

  // ------------------------------------------------------------------------------ progress
  let progress = { done: {} };
  try { const r = JSON.parse(localStorage.getItem(STORE)); if (r && r.done && typeof r.done === 'object') progress = { done: { ...r.done } }; } catch { /* private mode, or not yet saved */ }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(progress)); } catch { /* private mode */ } };
  const ALL = LESSONS.flatMap((l, li) => l.steps.map((st, si) => ({ li, si, st })));
  const TOTAL = ALL.length;

  // ------------------------------------------------------------------------------ the engine
  let active = false, lesson = null, idx = 0, step = null, snap = null, openedAt = 0, waiting = false, doneSteps = new Set();
  let toastMark = 0, lastTarget = null;

  const lessonIndex = (l) => LESSONS.indexOf(l);
  const globalIndex = () => ALL.findIndex((a) => a.st === step);

  function open(l, i) {
    lesson = l; idx = i; step = l.steps[i];
    waiting = !!step.start;
    toastMark = toasts.length;
    snap = step.enter ? step.enter() : {};
    openedAt = performance.now(); lastTarget = null;
    render();
    if (!lesson.closing) ui.setPreset(lesson.key);
  }
  function enterLesson(l, jumped) {
    putAway();
    if (l.prepare) l.prepare(jumped);
    open(l, 0);
  }
  /** The step is done: on to the next, the next lesson, or the battle. */
  function advance() {
    doneSteps.add(step);
    if (idx + 1 < lesson.steps.length) { open(lesson, idx + 1); return; }
    if (lesson.closing) { finish(); return; }
    progress.done[lesson.key] = true; save(); ui.refreshPresetList(); ui.setPreset(lesson.key);
    const nx = LESSONS[lessonIndex(lesson) + 1];
    if (nx && (nx.phase === 'battle') === (app.mode === 'battle')) { enterLesson(nx, false); return; }
    if (app.mode === 'battle' && lesson.phase === 'setup') { toBattle(); return; }
    finish();
  }
  /** The battle has begun: the first battle lesson, or the closing card while there is none. */
  function toBattle() {
    const b = LESSONS.find((l) => l.phase === 'battle');
    if (b) enterLesson(b, false); else open(BATTLE, 0);
  }
  /** The tutorial has run its course: no card, no hold. The mode stays Tutorial; the picker starts a lesson again. */
  function finish() { active = false; lesson = step = null; hide(); }
  function hide() { root.hidden = true; spot.hidden = ring.hidden = true; }

  function back() {
    const g = globalIndex();
    if (g <= 0) return;
    const p = ALL[g - 1], l = LESSONS[p.li];
    if (l.phase !== (app.mode === 'battle' ? 'battle' : 'setup')) return;
    open(l, p.si);
  }

  // ---------------------------------------------------------------------- the card
  function render() {
    const st = step, g = globalIndex();
    elLesson.textContent = lesson.closing ? 'Tutorial' : `Lesson ${lessonIndex(lesson) + 1} · ${lesson.name}`;
    elCount.textContent = g >= 0 ? `Step ${g + 1} of ${TOTAL}` : '';
    elTitle.textContent = st.title;
    elText.innerHTML = st.body || '';
    elKeys.innerHTML = st.keys ? st.keys.map(([k, w]) => `<div>${k}</div><span>${w}</span>`).join('') : '';
    elKeys.hidden = !st.keys;
    renderChecks();
    const prev = g > 0 ? LESSONS[ALL[g - 1].li] : null;
    btnBack.hidden = !prev || prev.phase !== lesson.phase;
    btnSkip.hidden = !!lesson.closing;
    btnNext.textContent = st.next || 'Next';
    btnNext.hidden = !!st.done && !doneSteps.has(st);
    btnShow.hidden = true;
    card.classList.toggle('acting', !!st.done && !doneSteps.has(st));
    card.style.animation = 'none'; void card.offsetWidth; card.style.animation = ''; // (each step comes in afresh)
  }
  let checksKey = '';
  function renderChecks() {
    const st = step;
    if (!st.checks) { elChecks.hidden = true; checksKey = ''; return; }
    const got = st.checks.map((c) => !!c[2](snap)), key = got.join();
    if (key === checksKey && !elChecks.hidden) return;
    checksKey = key; elChecks.hidden = false;
    elChecks.innerHTML = st.checks.map(([label, keys], k) => `<div class="${got[k] ? 'done' : ''}"><i>${got[k] ? '✓' : ''}</i><b>${label}</b><span>${keys}</span></div>`).join('');
  }

  const TARGET_PAD = 6, GAP = 14, MARGIN = 10;
  /** What the step points at, as a screen rectangle: { r, kind: 'el' | 'pt' } or null. */
  function targetRect() {
    let t = typeof step.target === 'function' ? step.target() : step.target;
    if (t == null) return null;
    if (typeof t === 'string') t = document.querySelector(t);
    if (t instanceof Element) {
      if (t !== lastTarget) { lastTarget = t; if (t.closest('#left, #right')) t.scrollIntoView({ block: 'nearest' }); }
      const r = t.getBoundingClientRect();
      if (!r.width || !r.height || t.closest('[hidden]')) return null;
      // (a control scrolled out of its panel is clipped to what shows of the panel)
      const box = t.closest('#left, #right, #palette');
      const b = box ? box.getBoundingClientRect() : null;
      const top = b ? Math.max(r.top, b.top) : r.top, bottom = b ? Math.min(r.bottom, b.bottom) : r.bottom;
      if (bottom - top < 4) return null;
      return { kind: 'el', r: { left: r.left, top, right: r.right, bottom, width: r.width, height: bottom - top } };
    }
    if (typeof t.x === 'number') {
      const p = app.project(t.x, t.y, t.z), R = 30;
      if (!(p[0] > 0 && p[1] > 54 && p[0] < innerWidth && p[1] < innerHeight)) return null;
      const r = { left: p[0] - R, top: p[1] - R, right: p[0] + R, bottom: p[1] + R };
      for (const q of t.keep || []) { const s = app.project(q.x, q.y, q.z); r.left = Math.min(r.left, s[0] - 12); r.right = Math.max(r.right, s[0] + 12); r.top = Math.min(r.top, s[1] - 12); r.bottom = Math.max(r.bottom, s[1] + 12); }
      r.width = r.right - r.left; r.height = r.bottom - r.top;
      return { kind: 'pt', p, r };
    }
    return null;
  }
  const set = (e, k, v) => { if (e.style[k] !== v) e.style[k] = v; };
  /** Where the card goes: beside its target and clear of it, inside the window; docked below or above when nothing beside fits. */
  function place() {
    const tg = targetRect(), W = innerWidth, H = innerHeight, cw = card.offsetWidth, ch = card.offsetHeight;
    const top0 = 62; // (below the top bar)
    spot.hidden = !tg || tg.kind !== 'el';
    ring.hidden = !tg || tg.kind !== 'pt';
    if (tg && tg.kind === 'el') { const r = tg.r; set(spot, 'left', r.left - TARGET_PAD + 'px'); set(spot, 'top', r.top - TARGET_PAD + 'px'); set(spot, 'width', r.width + 2 * TARGET_PAD + 'px'); set(spot, 'height', r.height + 2 * TARGET_PAD + 'px'); }
    if (tg && tg.kind === 'pt') { set(ring, 'left', tg.p[0] + 'px'); set(ring, 'top', tg.p[1] + 'px'); }
    let x, y, side = null;
    if (tg) {
      const r = tg.r, P = TARGET_PAD + GAP, cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      const clampX = (v) => Math.max(MARGIN, Math.min(W - cw - MARGIN, v)), clampY = (v) => Math.max(top0, Math.min(H - ch - MARGIN, v));
      const tries = [
        ['right', r.right + P, clampY(cy - ch / 2)], ['bottom', clampX(cx - cw / 2), r.bottom + P],
        ['left', r.left - P - cw, clampY(cy - ch / 2)], ['top', clampX(cx - cw / 2), r.top - P - ch],
      ];
      // (a target on the left goes right of it first, one on the right left of it first, one in the top bar below it first)
      if (cx > W / 2) tries.unshift(tries.splice(2, 1)[0]);
      if (r.bottom < 70) tries.unshift(tries.splice(tries.findIndex((q) => q[0] === 'bottom'), 1)[0]);
      // (clear of the hint bar too, while a tool is armed: it says what the pointer does)
      const hint = document.querySelector('#hint.show'), hr = hint && hint.getBoundingClientRect();
      const clear = (tx, ty) => !hr || tx + cw < hr.left || tx > hr.right || ty + ch < hr.top || ty > hr.bottom;
      for (const pass of [0, 1]) {
        for (const [s, tx, ty] of tries) {
          if (tx >= MARGIN && ty >= top0 && tx + cw <= W - MARGIN && ty + ch <= H - MARGIN && (pass || clear(tx, ty))) { x = tx; y = ty; side = s; break; }
        }
        if (side != null) break;
      }
      if (side == null) {
        // docked: across the bottom, or the top if the target is down there
        x = (W - cw) / 2; y = H - ch - MARGIN;
        if (y < r.bottom + TARGET_PAD) y = top0;
      }
    } else {
      // nothing to point at: low in the middle of the map, clear of the hint bar (and of the command bar in a battle)
      const setup = app.mode === 'setup', l = setup && W > 1040 ? 316 : 0, rr = setup && W > 1040 ? 336 : 0;
      x = Math.max(MARGIN, Math.min(W - cw - MARGIN, l + (W - l - rr - cw) / 2));
      y = step.hold ? (H - ch) / 2 : H - ch - (setup ? 64 : 150);
      y = Math.max(top0, y);
    }
    set(card, 'left', Math.round(x) + 'px'); set(card, 'top', Math.round(y) + 'px');
    arrow.hidden = !side;
    if (side) {
      const r = tg.r, cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      arrow.className = 'arrow ' + side;
      if (side === 'bottom' || side === 'top') { set(arrow, 'left', Math.max(14, Math.min(cw - 28, cx - x - 9)) + 'px'); set(arrow, 'top', ''); }
      else { set(arrow, 'top', Math.max(14, Math.min(ch - 28, cy - y - 9)) + 'px'); set(arrow, 'left', ''); }
    }
  }

  function tick() {
    requestAnimationFrame(tick);
    if (!active || !step) return;
    // the battle began (Begin battle, Enter) while a setup step was open, or ended back in setup during a battle step
    const phase = app.mode === 'battle' ? 'battle' : 'setup';
    if (lesson.phase !== phase) {
      if (phase === 'battle') { if (step.id === 'begin') { advance(); return; } toBattle(); } else finish();
      return;
    }
    if (waiting) {
      const s = step.start, hit = (s.alert && toasts.slice(toastMark).some((q) => s.alert.test(q.text))) || (s.at != null && app.sim && app.sim.time >= s.at);
      if (!hit) { root.hidden = true; return; }
      waiting = false; snap = step.enter ? step.enter() : {}; openedAt = performance.now(); render();
    }
    root.hidden = false;
    if (step.watch) step.watch(snap);
    if (step.checks) renderChecks();
    if (step.done && !doneSteps.has(step) && step.done(snap)) { advance(); return; }
    if (step.showMe && step.done && !doneSteps.has(step)) btnShow.hidden = performance.now() - openedAt < SHOW_ME_AFTER * 1000;
    place();
  }
  requestAnimationFrame(tick);

  // ---------------------------------------------------------------------- buttons
  const press = (b, f) => b.addEventListener('click', () => { b.blur(); f(); }); // (blurred: Enter is a hotkey, and on a focused button it would also click it)
  press(btnNext, () => { if (step) advance(); });
  press(btnBack, back);
  press(btnShow, () => showMe());
  press(btnSkip, () => tut.skip());

  function showMe() {
    if (!active || !step) return false;
    if (waiting) { waiting = false; snap = step.enter ? step.enter() : {}; render(); }
    if (step.showMe) step.showMe(snap); else advance();
    return true;
  }

  const tut = {
    /** Tutorial mode was entered: resume at the first lesson not finished (all finished: from the start). */
    start() {
      active = true; doneSteps = new Set();
      const l = LESSONS.find((q) => !progress.done[q.key]) || LESSONS[0];
      enterLesson(l, true);
    },
    /** Start a lesson from the picker. */
    jump(key) {
      const l = LESSONS.find((q) => q.key === key);
      if (!l) return;
      active = true;
      enterLesson(l, true);
    },
    /** Tutorial mode was left (the mode switch): no card, spotlight, hold or armed tool stays behind. */
    stop() { if (active) putAway(); finish(); },
    /** "Skip tutorial": the first challenge. */
    skip() { tut.stop(); app.enterMode('challenge', 'first-night'); },
    /** Whether the battle waits for the card. */
    holds: () => active && !!step && !waiting && !!step.hold && !root.hidden,
    /** The lessons, as the picker's one section. */
    sections: () => [{ title: 'Lessons', note: 'Each lesson starts the tutorial from its first step.', rows: LESSONS.map((l, i) => ({ key: l.key, name: l.name, tags: [], facts: `Lesson ${i + 1} · ${l.steps.length} steps`, done: !!progress.done[l.key] })) }],
    /** What the tutorial's battle report shows of its score: nothing yet (piece 4 decides). It is never written to the best scores. */
    reportScore: () => null,
    get active() { return active; },
  };
  // for tools/uicheck.js: the open step, and Show me
  window.__tutorial = {
    step: () => (active && step ? { lesson: lesson.key, id: step.id, n: globalIndex() + 1, N: TOTAL, waiting, action: !!step.done, showMe: !!step.showMe } : null),
    showMe, next: () => { if (active && step) advance(); }, progress: () => ({ ...progress.done }),
  };
  return tut;
}
