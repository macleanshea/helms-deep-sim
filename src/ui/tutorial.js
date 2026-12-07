// The tutorial (Tutorial mode, app.play === 'tutorial'): lessons of steps, shown one card at a time over the live game.
//
// A lesson is { key, name, phase: 'setup' | 'battle', prepare(jumped), steps: [...] }. `prepare` puts the map in the state
// the lesson needs; it runs with jumped = true when the player starts the lesson from the picker (or the tutorial resumes
// there), and with false when the lesson follows on from the one before.
//
// A step is data:
//   id       unique name (tools/uicheck.js reports it)
//   title    the card's heading; body: at most two short sentences (HTML: <kbd>, <b>; or a function returning it, read as
//            the step opens); html(): more under the body (a table); wide: a wider card
//   target   what the card points at: a CSS selector, an element, a list of selectors (spotlit together), a map point
//            { x, y, z? } (world meters; projected each frame with app.project and ringed; `keep: [{ x, y }, ...]` adds map
//            points the card must stay clear of, such as the length of wall a drag is asked for), null (no pointer), or a
//            function returning any of these (read every frame)
//   noSpot   the card goes beside the target without spotlighting it (a dialog the card explains around)
//   enter()  called as the step opens; returns a snapshot of the game's state that `done` and `watch` compare with
//   watch(s) called every frame while the step is open, before `done` (to follow something over time, e.g. the camera)
//   done(s)  a test of the game's state, polled every frame: the step ends when it is true. Without it the step ends on Next.
//            It must not already be true when the step opens: test for a change from the snapshot.
//   checks   [[label, keys, (s) => bool]]: rows ticked off as the player does each part (a step that asks for several things)
//   keys     [[keys, what]]: rows of keys shown under the body (or a function returning them)
//   must: true marks an action step the rest depends on: "Skip step" then does it (showMe) instead of passing over it
//   showMe(s) does the step for the player: offered as "Show me" after SHOW_ME_AFTER seconds on a step with `done`
//   hold     the battle waits while the card is up (main.js reads holds() where it decides whether the battle runs)
//   start    { alert: RegExp, at: seconds, when() }: the step waits, its card hidden, until one of them comes: a toast or
//            alert of this battle whose text matches (also one before the step was reached), the battle clock reaching `at`,
//            or `when()` turning true. For the battle lessons: the clock is the fallback that makes sure the step comes.
//   skip()   tested as the step would show: true passes over it (what it asks for is not there: the reserve is dead, there
//            are no mortars, the battle was ended before its report)
//   next     the label of the Next button (default "Next"); onNext() replaces going on to the next step (the last step's
//            choices); alt: [label, fn], a second button beside Next
//
// Phases: 'setup' lessons run while the garrison is placed, 'battle' lessons in the battle, and the 'after' lesson once it
// is over (its first step waits for the report) or over the setup screen. When the battle begins, the tutorial goes on to
// the first battle lesson; when it ends (dawn, a rout, the garrison lost, or End battle), the battle steps left are passed
// over and the 'after' lesson begins. Progress is kept per lesson in localStorage.

import { UNITS, U, DEF, ORC, C } from '../config.js';
import { makeGroup, wallPoint, wallRunLength, forceCost } from '../scenarios.js';
import { LAYOUT } from '../layout.js';
import { MEDALS } from '../score.js';
import { fmt } from './ui.js';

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
  const btnSkip = card.querySelector('.tut-skip'), btnShow = card.querySelector('.tut-show'), btnBack = card.querySelector('.tut-back'), btnNext = card.querySelector('.tut-next'), btnAlt = card.querySelector('.tut-alt');
  const elExtra = document.createElement('div'); elExtra.className = 'tut-extra'; elText.after(elExtra);
  const modal = $('modal');

  // ------------------------------------------------------------------ what the steps watch
  const seen = { home: 0, jump: 0 }; // things that leave no trace in the game's state: counted as they happen
  const homeView = app.homeView;
  app.homeView = () => { seen.home++; homeView(); };
  const jumpTo = app.jumpTo; // (G, and a click on an alert in the feed, go to where it happened)
  app.jumpTo = (x, y) => { seen.jump++; jumpTo(x, y); };
  const toasts = []; // every toast's text, numbered, with the battle clock and the place: for steps started by an alert
  let toastN = 0, battleMark = 0, battleSim = null;
  const toast = ui.toast;
  ui.toast = (text, cls, loc) => { toasts.push({ n: ++toastN, text: String(text), t: app.sim ? app.sim.time : 0, loc }); if (toasts.length > 60) toasts.shift(); return toast(text, cls, loc); };
  /** The latest alert of this battle whose text matches. */
  const lastAlert = (re) => { for (let k = toasts.length - 1; k >= 0 && toasts[k].n > battleMark; k--) if (re.test(toasts[k].text)) return toasts[k]; return null; };

  // the player's orders in the battle under way, counted: the sim's own methods, wrapped for each new battle (they do what
  // they did; the counts are all that is added). The sim's own moves (auto platoons) pass `auto` and are not counted.
  const did = { move: 0, moveIds: [], stance: 0, auto: 0, support: 0, fire: 0, focus: 0 };
  let wrapped = null;
  function watchSim() {
    const sim = app.sim;
    if (!sim || wrapped === sim) return;
    wrapped = sim;
    const wrap = (name, after) => { const f = sim[name]; sim[name] = function (...a) { const r = f.apply(this, a); after(r, a); return r; }; };
    wrap('orderMove', (r, a) => { if (r && !a[5]) { did.move++; did.moveIds = a[0]; } });
    wrap('setStance', () => { did.stance++; });
    wrap('setAuto', () => { did.auto++; });
    wrap('callSupport', (r) => { if (r) did.support++; });
    wrap('setArtyTarget', (r) => { if (r) did.fire++; });
    wrap('setFocus', () => { did.focus++; });
  }
  const counts = () => ({ ...did, jump: seen.jump });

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

  // ------------------------------------------------------------- what the battle steps point at
  const battle = () => app.mode === 'battle' && !!app.sim && !app.sim.result;
  /** The issued reserve platoon below the wall (the rifle formation placed nearest its post), as a platoon of the battle. */
  let reserveSim = null, reserveG = -1;
  function reserveIds() {
    const sim = app.sim;
    if (!sim || app.mode !== 'battle') return [];
    if (reserveSim !== sim) {
      reserveSim = sim; reserveG = -1;
      let best = null, bd = 60;
      for (const g of app.setup.groups) if (g.team === DEF && g.type === 'rifle' && !g.run) { const d = Math.hypot(g.x - PO.reserve[0], g.y - PO.reserve[1]); if (d < bd) { bd = d; best = g; } }
      const men = best && sim.setupMen && sim.setupMen.get(best);
      if (men) { const n = new Map(); for (let i = men[0]; i < men[1]; i++) n.set(sim.grp[i], (n.get(sim.grp[i]) || 0) + 1); let m = 0; for (const [g, c] of n) if (c > m) { m = c; reserveG = g; } }
    }
    const out = [];
    if (reserveG >= 0) for (let i = 0; i < sim.n; i++) if (sim.alive[i] && sim.team[i] === DEF && sim.grp[i] === reserveG) out.push(i);
    return out;
  }
  /** Where a list of men stand, on average (for a ring on the map). */
  const middle = (ids) => { const sim = app.sim; if (!ids.length) return null; let x = 0, y = 0, z = 0; for (const i of ids) { x += sim.x[i]; y += sim.y[i]; z += sim.unitZ(i); } return { x: x / ids.length, y: y / ids.length, z: z / ids.length }; };
  /** A platoon to select for Show me: the reserve, or the largest platoon of riflemen not on a wall. */
  function somePlatoon() {
    const r = reserveIds();
    if (r.length) return r;
    const sim = app.sim, by = new Map();
    for (let i = 0; i < sim.n; i++) if (sim.alive[i] && sim.team[i] === DEF && UNITS[sim.type[i]].cls === C.INF && UNITS[sim.type[i]].speed && !sim.el[i]) (by.get(sim.grp[i]) || by.set(sim.grp[i], []).get(sim.grp[i])).push(i);
    let best = [];
    for (const ids of by.values()) if (ids.length > best.length) best = ids;
    return best;
  }
  const select = (ids) => { app.selection = ids; ui.updateHud(); };
  /** Bring these map points into view, close enough to click a man (never further out than the view already is). */
  function frame(pts) {
    pts = pts.filter(Boolean);
    if (!pts.length) return;
    const x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x)), y0 = Math.min(...pts.map((p) => p.y)), y1 = Math.max(...pts.map((p) => p.y));
    jumpTo((x0 + x1) / 2, (y0 + y1) / 2);
    app.cam.zoom = Math.max(app.cam.zoom, Math.min(5, (0.45 * Math.min(innerWidth, innerHeight)) / Math.max(1, Math.hypot(x1 - x0, y1 - y0))));
  }
  /** The point of the Deeping Wall's walk nearest x,y (where a platoon sent there lines the parapet). */
  function walkNear(x, y) {
    let best = null, bd = 1e18;
    for (let k = 0; k <= 200; k++) { const p = wallPoint(map, 0, k / 200); if (map.seg[map.cellOf(p.x, p.y)] < 0) continue; const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = { x: p.x, y: p.y }; } }
    return best;
  }
  /** Where the ladders went up last (on the walk), or the middle of the wall. */
  const ladderWalk = () => { const a = lastAlert(/^Ladders up/); return a && a.loc ? walkNear(a.loc.x, a.loc.y) : walkNear(wallMid(0.5).x, wallMid(0.5).y); };
  /** The thickest knot of attackers out in front of the wall (`ok` filters the places), for Show me to aim at. */
  function hordeSpot(ok = () => true) {
    const sim = app.sim, pts = [];
    for (let i = 0; i < sim.n; i++) if (sim.alive[i] && sim.team[i] === ORC) { const d = sim._fortDist(sim.x[i], sim.y[i]); if (d > 60 && d < 320) pts.push([sim.x[i], sim.y[i]]); }
    const step = Math.max(1, Math.floor(pts.length / 300));
    let best = null, bn = 0;
    for (let k = 0; k < pts.length; k += step) {
      const p = pts[k]; if (!ok(p[0], p[1])) continue;
      let n = 0; for (let q = 0; q < pts.length; q += step) if ((pts[q][0] - p[0]) ** 2 + (pts[q][1] - p[1]) ** 2 < 900) n++;
      if (n > bn) { bn = n; best = { x: p[0], y: p[1] }; }
    }
    return best;
  }
  const ram = () => { const sim = app.sim; for (let i = 0; i < sim.n; i++) if (sim.alive[i] && sim.team[i] === ORC && sim.type[i] === U.ram) return { x: sim.x[i], y: sim.y[i], z: sim.unitZ(i) }; return null; };
  const gate = () => { const g = app.sim.segs[map.GATE]; return { x: g.x, y: g.y }; };
  const liveArty = () => !!app.sim && app.sim.arty.some((a) => a.n > 0);
  const reportOpen = () => !modal.hidden && !!modal.querySelector('[aria-label="Battle report"]');
  const won = () => !!(app.sim && app.sim.result && app.sim.result.win);
  let endSim = null, endedAt = 0; // (when the battle under way ended: the report's step waits a moment for the report)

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
          body: `Press ${kbd('Home')} to bring the whole field back into view. On a keyboard without it, press ${kbd('Fn')} ${kbd('←')}.`,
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
          body: 'Forces lists the garrison and the horde. Requisition is the maximum a garrison may cost: a challenge cannot begin exceeding that cost.',
        },
        {
          id: 'waves', title: 'The waves', target: '#attackSec',
          body: 'The horde comes in waves: the first is on the field and the rest wait out of sight. Tonight the second brings a ram.',
        },
        {
          id: 'begin', title: 'Begin the battle', target: '#btnBegin',
          must: true, // (the battle lessons need the battle: Skip step begins it)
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
    {
      key: 'lesson-4', name: 'Command the battle', phase: 'battle',
      // (jumped here: the battle of lesson 3, with the garrison lesson 2 would have added)
      prepare: (jumped) => { if (jumped) startTutorialBattle(); },
      steps: [
        {
          id: 'speed', title: 'Pause and speed', target: '#speedCtl', hold: true,
          body: 'The battle waits while a card like this one is up. Pause it, resume it and change its speed yourself.',
          enter: () => ({ sp0: app.speed, p: false, r: false, sp: false }),
          watch: (s) => { if (app.paused) s.p = true; if (s.p && !app.paused) s.r = true; if (app.speed !== s.sp0) s.sp = true; },
          checks: [
            ['Pause', kbd('Space'), (s) => s.p],
            ['Resume', kbd('Space'), (s) => s.r],
            ['Speed', `${kbd('−')} ${kbd('+')} or a button`, (s) => s.sp],
          ],
          done: (s) => s.p && s.r && s.sp,
          showMe: (s) => { app.setSpeed(0); app.setSpeed(0); app.setSpeed(2); s.p = s.r = true; },
        },
        {
          id: 'night', title: 'Hold until dawn', target: ['#topbar .clock', '#orcForce'], hold: true,
          body: 'The bars count each side. Hold until dawn, under the clock, or wear the Attackers bar down to its white mark and the horde routs.',
        },
        {
          id: 'select', title: 'Select and move', hold: true,
          body: () => `Click a soldier to select his platoon, then right-click the ground to send it there.${reserveIds().length ? ' The reserve below the wall is ringed.' : ''}`,
          target: () => middle(reserveIds()),
          enter: () => { frame([middle(reserveIds())]); return counts(); },
          checks: [
            ['Select', kbd('Click'), (s) => app.selection.length > 0 || did.move > s.move],
            ['Move', kbd('Right-click'), (s) => did.move > s.move],
          ],
          done: (s) => did.move > s.move,
          showMe: () => {
            const ids = somePlatoon(), m = middle(ids);
            select(ids);
            if (m) for (const [dx, dy] of [[0, 14], [0, -14], [14, 0], [-14, 0]]) if (app.sim.orderMove(ids, m.x + dx, m.y + dy)) return;
            did.move++; // (nowhere to go: the step still ends)
          },
        },
        {
          id: 'stance', title: 'Fire mode', hold: true,
          body: () => `Press ${kbd('H')} to change the selection’s fire mode: ${app.stances.map((q) => q.toLowerCase()).join(', ')}. Closer shots hit more often and save ammo.`,
          target: () => (app.selection.length ? '#selinfo' : null),
          enter: counts,
          checks: [
            ['Select', kbd('Click'), () => app.selection.length > 0],
            ['Fire mode', kbd('H'), (s) => did.stance > s.stance],
          ],
          done: (s) => did.stance > s.stance,
          showMe: () => { if (!app.selection.length) select(somePlatoon()); app.cycleStance(); if (!app.selection.length) did.stance++; },
        },
        {
          id: 'auto', title: 'Auto or manual', hold: true,
          body: () => (app.settings.autoMove
            ? `Platoons start on auto here: they face a flank, shift along the wall, engage a foothold and fetch ammo. Press ${kbd('M')} to put the selection on manual.`
            : `Platoons start on manual and hold until ordered. Press ${kbd('M')} for auto: they face a flank, shift along the wall, engage a foothold and fetch ammo.`),
          target: () => (app.selection.length ? '#selinfo' : null),
          enter: counts,
          checks: [
            ['Select', kbd('Click'), () => app.selection.length > 0],
            ['Auto', kbd('M'), (s) => did.auto > s.auto],
          ],
          done: (s) => did.auto > s.auto,
          showMe: () => { if (!app.selection.length) select(somePlatoon()); app.toggleAuto(); if (!app.selection.length) did.auto++; },
        },
        {
          // (the battle runs until the ladders go up; with a strong garrison they may not come before the clock's fallback)
          id: 'alert', title: 'Jump to an alert', hold: true, target: '#feed', start: { alert: /^Ladders up/, at: 300 },
          body: () => (lastAlert(/^Ladders up/)
            ? `Ladders are up: the horde is climbing the wall. Press ${kbd('G')} to jump to the latest alert, or click it in the feed.`
            : `Alerts in the feed say what the horde is doing. Press ${kbd('G')} to jump to the latest one, or click it in the feed.`),
          enter: counts,
          done: (s) => seen.jump > s.jump,
          showMe: () => { if (app.alerts.length) app.jumpAlert(); else seen.jump++; },
        },
        {
          id: 'reserve', title: 'Send the reserve', hold: true,
          body: () => (lastAlert(/^Ladders up/)
            ? 'Select the reserve below the wall, ringed, and right-click the wall walk where the ladders are. It lines the parapet there.'
            : 'When ladders go up, send the reserve. Select it, ringed below the wall, and right-click the wall walk: it lines the parapet there.'),
          skip: () => !reserveIds().length,
          target: () => { const m = middle(reserveIds()); return m && { ...m, keep: [ladderWalk()] }; },
          enter: () => { frame([middle(reserveIds()), ladderWalk()]); return counts(); },
          done: (s) => { if (did.move <= s.move) return false; const r = new Set(reserveIds()); return did.moveIds.some((i) => r.has(i)); },
          showMe: () => {
            const ids = reserveIds(), w = ladderWalk(), c = walkNear(wallMid(0.5).x, wallMid(0.5).y);
            select(ids);
            if (!(w && app.sim.orderMove(ids, w.x, w.y)) && !(c && app.sim.orderMove(ids, c.x, c.y))) { did.move++; did.moveIds = ids; }
          },
        },
      ],
    },
    {
      key: 'lesson-5', name: 'Support and artillery', phase: 'battle',
      // (jumped here: the same battle, run on to the second wave)
      prepare: (jumped) => { if (jumped) { startTutorialBattle(); runTo(156); } },
      steps: [
        {
          id: 'support', title: 'Call support', target: '#cmdbar', hold: true, start: { alert: /^Wave 2 /, at: 155 },
          body: `Command points pay for support and build up through the night. Press ${kbd('1')}–${kbd('4')} or click a support button, then click a target.`,
          skip: () => !Object.keys(app.sim.support).some((k) => app.sim.affordSupport(k)),
          enter: () => { frame([hordeSpot(), walkNear(wallMid(0.5).x, wallMid(0.5).y)]); return counts(); },
          done: (s) => did.support > s.support,
          showMe: () => {
            const sim = app.sim, p = hordeSpot();
            if (p && sim.canSupport('air') && sim.callSupport('air', p.x, p.y)) return;
            for (const k of ['supply', 'gunship', 'reinforce']) if (sim.canSupport(k) && sim.callSupport(k, CACHE.x, CACHE.y)) return;
            did.support++; // (nothing could be called: the step still ends)
          },
        },
        {
          id: 'artillery', title: 'Aim the mortars', target: '#cmdbar [data-cmd="fire"]', hold: true,
          body: `Mortars fire on their own at what they can see. Press ${kbd('T')}, then click the map to aim every battery in range there.`,
          skip: () => !liveArty(),
          enter: counts,
          done: (s) => did.fire > s.fire,
          showMe: () => {
            const sim = app.sim, p = hordeSpot((x, y) => sim.arty.some((a) => a.n && sim.artyReach(a, x, y)));
            app.armFireMission(null);
            if (!(p && sim.setArtyTarget(null, p.x, p.y, 24))) did.fire++;
            app.tool = null; ui.hint(null); sim.updateArtillery(); ui.updateHud();
          },
        },
        {
          id: 'focus', title: 'Focus Fire on the ram', hold: true, start: { alert: /^Battering ram on the causeway/, at: 445 },
          body: () => (ram()
            ? `The ram is ringed. Press ${kbd('F')} and drag a circle over it: every weapon in range fires there for 30 s.`
            : `Press ${kbd('F')} and drag a circle over the attackers at the gate: every weapon in range fires there for 30 s.`),
          target: () => ram() || gate(),
          enter: () => { frame([ram() || gate()]); return counts(); },
          done: (s) => did.focus > s.focus,
          showMe: () => { const p = ram() || gate(); putAway(); app.sim.setFocus(p.x, p.y, 30); ui.updateHud(); },
        },
      ],
    },
    {
      key: 'lesson-6', name: 'After the battle', phase: 'after',
      // (jumped here from the picker: the cards show over the setup screen, without a report)
      prepare: (jumped) => { if (jumped && app.presetKey !== 'tutorial') { app.loadPreset('tutorial', false, true); app.homeView(); } },
      steps: [
        {
          id: 'report', title: 'The battle report', start: { when: () => app.mode !== 'battle' || (!!app.sim.result && (reportOpen() || performance.now() - endedAt > 5000)) },
          skip: () => app.mode !== 'battle',
          target: () => (reportOpen() ? '#modal .stats' : '#btnResult'),
          body: () => (won()
            ? 'The report shows how the night went: the score, the kills by weapon and the garrison’s losses.'
            : 'The garrison was lost this time. The report shows how the night went: the score, the kills by weapon and your losses.'),
        },
        {
          id: 'score', title: 'How a challenge is scored',
          target: () => (reportOpen() && modal.querySelector('.scorebox') ? '#modal .scorebox' : null),
          body: 'A win scores for victory, defenders alive, the gate intact, the wall held, requisition unspent and a rout before dawn. A loss scores for time held and attackers killed.',
          keys: () => [...MEDALS.map((m, i) => [m.name, i < MEDALS.length - 1 ? `A win of ${fmt(m.min)} pts or more` : 'Any other win']), ['Best', 'Kept in the scenario list']],
        },
        {
          id: 'modes', title: 'Challenge and sandbox', wide: true, noSpot: true,
          target: () => (reportOpen() ? '#modal .dialog' : null),
          body: 'Both play the same battle, under different rules.',
          html: () => ui.modeTable(),
        },
        {
          id: 'kinds', title: 'Two kinds of challenge', noSpot: true,
          target: () => (reportOpen() ? '#modal .dialog' : null),
          body: 'Some challenges issue the garrison, placed and ready to command. In a Build challenge, choosing and placing the garrison within the requisition is the challenge.',
        },
        {
          id: 'next', title: 'Where next', noSpot: true, wide: true,
          target: () => (reportOpen() ? '#modal .dialog' : null),
          body: () => (app.sim && app.sim.result && !won()
            ? 'First Night is the first challenge: a short night, with the garrison issued. To fight this night again, pick Command the battle in the lesson list.'
            : 'First Night is the first challenge: a short night, with the garrison issued. The sandbox lets you build both armies and set the rules.'),
          next: 'Play First Night', onNext: () => { complete(); app.enterMode('challenge', 'first-night'); },
          alt: ['Open the sandbox', () => { complete(); app.enterMode('sandbox'); }],
        },
      ],
    },
  ];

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
  /** The last step's choice: every lesson counts as done. */
  function complete() { for (const l of LESSONS) progress.done[l.key] = true; save(); }

  /** The tutorial's battle, begun from the picker: the scenario with the garrison lesson 2 would have added. */
  function startTutorialBattle() {
    if (app.mode === 'battle') app.backToSetup();
    app.loadPreset('tutorial', false, true, 'ref'); app.homeView();
    app.startBattle();
  }
  /** Run the battle on to `t` seconds at once (lesson 5 from the picker). What it reported on the way is let go. */
  function runTo(t) {
    const sim = app.sim;
    if (!sim || app.mode !== 'battle') return;
    while (sim.time < t && !sim.result) sim.step();
    sim.events.length = 0; app.fxq.clear();
  }

  // ------------------------------------------------------------------------------ the engine
  let active = false, lesson = null, idx = 0, step = null, snap = null, openedAt = 0, waiting = false, doneSteps = new Set();
  let lastTarget = null, openedBy = null, openedT = 0;

  const lessonIndex = (l) => LESSONS.indexOf(l);
  const globalIndex = () => ALL.findIndex((a) => a.st === step);
  const phaseNow = () => (app.mode === 'battle' && app.sim && !app.sim.result ? 'battle' : app.mode === 'battle' ? 'over' : 'setup');

  function open(l, i) {
    lesson = l; idx = i; step = l.steps[i];
    waiting = !!step.start; openedBy = waiting ? null : 'open';
    lastTarget = null;
    ui.setPreset(lesson.key);
    if (!waiting) show();
    else hide();
  }
  /** The step shows: its snapshot is taken, or it is passed over. */
  function show() {
    openedT = app.sim && app.mode === 'battle' ? app.sim.time : 0;
    if (step.skip && step.skip()) { doneSteps.add(step); advance(); return; }
    snap = step.enter ? step.enter() : {};
    openedAt = performance.now();
    render();
  }
  function enterLesson(l, jumped) {
    putAway();
    if (l.prepare) l.prepare(jumped);
    open(l, 0);
  }
  /** The step is done: on to the next, or the next lesson. */
  function advance() {
    doneSteps.add(step);
    if (idx + 1 < lesson.steps.length) { open(lesson, idx + 1); return; }
    progress.done[lesson.key] = true; save(); ui.refreshPresetList(); ui.setPreset(lesson.key);
    const nx = LESSONS[lessonIndex(lesson) + 1];
    if (!nx) { finish(); return; }
    if (nx.phase === 'battle' && phaseNow() !== 'battle') { if (lesson.phase === 'setup') { finish(); return; } toAfter(); return; }
    enterLesson(nx, false);
  }
  /** The battle has begun during a setup lesson: the first battle lesson. */
  function toBattle() { enterLesson(LESSONS.find((l) => l.phase === 'battle'), false); }
  /** The battle is over (or was ended): the battle steps left are passed over, and the last lesson begins. */
  function toAfter() { enterLesson(LESSONS.find((l) => l.phase === 'after'), false); }
  /** The tutorial has run its course: no card, no hold. The mode stays Tutorial; the picker starts a lesson again. */
  function finish() { active = false; lesson = step = null; waiting = false; hide(); root.classList.remove('over'); modal.classList.remove('tut-beside', 'tut-wide'); }
  function hide() { root.hidden = true; spot.hidden = ring.hidden = true; }

  function back() {
    const g = globalIndex();
    if (g <= 0) return;
    const p = ALL[g - 1], l = LESSONS[p.li];
    if (l.phase !== lesson.phase) return;
    open(l, p.si);
  }

  // ---------------------------------------------------------------------- the card
  const val = (v) => (typeof v === 'function' ? v() : v);
  function render() {
    const st = step, g = globalIndex();
    elLesson.textContent = `Lesson ${lessonIndex(lesson) + 1} · ${lesson.name}`;
    elCount.textContent = g >= 0 ? `Step ${g + 1} of ${TOTAL}` : '';
    elTitle.textContent = st.title;
    elText.innerHTML = val(st.body) || '';
    const keys = val(st.keys);
    elKeys.innerHTML = keys ? keys.map(([k, w]) => `<div>${k}</div><span>${w}</span>`).join('') : '';
    elKeys.hidden = !keys;
    elExtra.innerHTML = st.html ? st.html() : '';
    elExtra.hidden = !st.html;
    renderChecks();
    const prev = g > 0 ? LESSONS[ALL[g - 1].li] : null;
    btnBack.hidden = !prev || prev.phase !== lesson.phase;
    btnSkip.hidden = !!st.alt;
    // a step that waits for an action can always be passed over: a keyboard may lack the key, or a mouse the button
    const acting = !!st.done && !doneSteps.has(st);
    btnNext.textContent = acting ? 'Skip step' : st.next || 'Next';
    btnNext.classList.toggle('primary', !acting);
    btnNext.hidden = false;
    btnAlt.hidden = !st.alt;
    btnAlt.textContent = st.alt ? st.alt[0] : '';
    btnShow.hidden = true;
    card.classList.toggle('acting', !!st.done && !doneSteps.has(st));
    card.classList.toggle('wide', !!st.wide);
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
    if (Array.isArray(t)) {
      // several controls, spotlit together
      let u = null;
      for (const q of t) { const e = document.querySelector(q), b = e && !e.closest('[hidden]') && e.getBoundingClientRect(); if (!b || !b.width) continue; u = u ? { left: Math.min(u.left, b.left), top: Math.min(u.top, b.top), right: Math.max(u.right, b.right), bottom: Math.max(u.bottom, b.bottom) } : { left: b.left, top: b.top, right: b.right, bottom: b.bottom }; }
      if (!u) return null;
      u.width = u.right - u.left; u.height = u.bottom - u.top;
      return { kind: 'el', r: u };
    }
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
      for (const q of t.keep || []) { if (!q) continue; const s = app.project(q.x, q.y, q.z); r.left = Math.min(r.left, s[0] - 12); r.right = Math.max(r.right, s[0] + 12); r.top = Math.min(r.top, s[1] - 12); r.bottom = Math.max(r.bottom, s[1] + 12); }
      r.width = r.right - r.left; r.height = r.bottom - r.top;
      return { kind: 'pt', p, r };
    }
    return null;
  }
  const set = (e, k, v) => { if (e.style[k] !== v) e.style[k] = v; };
  /** Where the card goes: beside its target and clear of it, inside the window; docked below or above when nothing beside fits. */
  function place() {
    // over the battle report (the last lesson), the card is above the dialog and the dialog stands aside for it
    const over = lesson.phase === 'after' && reportOpen();
    root.classList.toggle('over', over); modal.classList.toggle('tut-beside', over); modal.classList.toggle('tut-wide', over && !!step.wide);
    const tg = targetRect(), W = innerWidth, H = innerHeight, cw = card.offsetWidth, ch = card.offsetHeight;
    const top0 = 62; // (below the top bar)
    spot.hidden = !tg || tg.kind !== 'el' || !!step.noSpot;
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
      // (clear of the hint bar too, while a tool is armed: it says what the pointer does; and in a battle clear of the command bar)
      const hintEl = document.querySelector('#hint.show'), hr = hintEl && hintEl.getBoundingClientRect();
      // (above a target low on the screen, the hint bar may stand between: the card can also go above the bar)
      if (hr && hr.top > r.top - P - ch - 4) tries.push(['top', clampX(cx - cw / 2), hr.top - GAP - ch]);
      const avoid = [hr, app.mode === 'battle' && !over ? $('cmdbar').getBoundingClientRect() : null].filter(Boolean);
      const clear = (tx, ty) => avoid.every((hr) => tx + cw < hr.left || tx > hr.right || ty + ch < hr.top || ty > hr.bottom);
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
    // a new battle: its orders are counted, and its alerts are the ones the steps look for
    if (app.sim && app.mode === 'battle' && battleSim !== app.sim) { battleSim = app.sim; battleMark = toastN; }
    if (app.mode === 'battle' && app.sim) watchSim();
    if (app.mode === 'battle' && app.sim && app.sim.result && endSim !== app.sim) { endSim = app.sim; endedAt = performance.now(); }
    if (!active || !step) return;
    // the battle began (Begin battle, Enter) while a setup step was open; or it ended (dawn, a rout, the garrison lost, End
    // battle) during a battle step: the steps left before it are passed over
    const ph = phaseNow();
    if (lesson.phase === 'setup' && ph !== 'setup') { if (step.id === 'begin') advance(); else toBattle(); return; }
    if (lesson.phase === 'battle' && ph !== 'battle') { toAfter(); return; }
    if (waiting) {
      const s = step.start;
      const by = s.alert && lastAlert(s.alert) ? 'alert' : s.at != null && ph === 'battle' && app.sim.time >= s.at ? 'clock' : s.when && s.when() ? 'when' : null;
      if (!by) { hide(); return; }
      waiting = false; openedBy = by;
      show();
      if (!active || !step || waiting) return;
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
  const next = () => {
    if (!step) return;
    if (step.done && !doneSteps.has(step)) { skipStep(); return; }
    if (step.onNext) step.onNext(); else advance();
  };
  /** "Skip step": pass over a step that waits for an action. A step the rest depends on (`must`) is done for the player instead. */
  function skipStep() {
    if (step.must && step.showMe) { step.showMe(snap); return; }
    if (app.tool) { if (app.mode === 'setup') app.selectPlaceTool(null); else { app.tool = null; ui.hint(null); } }
    advance();
  }
  press(btnNext, next);
  press(btnAlt, () => { if (step && step.alt) step.alt[1](); });
  press(btnBack, back);
  press(btnShow, () => showMe());
  press(btnSkip, () => tut.skip());

  function showMe() {
    if (!active || !step) return false;
    if (waiting) { waiting = false; openedBy = 'showMe'; show(); if (!active || !step || waiting) return true; }
    if (step.showMe) step.showMe(snap); else next();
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
    /** What the tutorial's battle report shows of its score: the real lines, marked as practice and not saved. It is never written to the best scores. */
    reportScore: (sc) => ({ ...sc, practice: true, best: null, newBest: false }),
    /** Every lesson has been finished (the welcome dialog marks the Tutorial card). */
    complete: () => LESSONS.every((l) => progress.done[l.key]),
    get active() { return active; },
  };
  // for tools/uicheck.js: the open step, and Show me
  window.__tutorial = {
    step: () => (active && step ? { lesson: lesson.key, id: step.id, n: globalIndex() + 1, N: TOTAL, waiting, action: !!step.done, showMe: !!step.showMe, hold: !!step.hold, openedBy, openedT } : null),
    showMe, next: () => { if (active && step) next(); }, progress: () => ({ ...progress.done }),
    alt: () => { if (active && step && step.alt) step.alt[1](); },
  };
  return tut;
}
