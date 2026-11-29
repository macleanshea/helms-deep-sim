# find-xcut-sim-contract notes
Step 1: started. Area: sim<->consumer contract (main.js, ui/ui.js, render/renderer.js, render/fx.js, audio.js, tools/*.js). Read-only.

## Read so far: src/audio.js (all), src/main.js (all 1506), src/ui/ui.js (all 726)
Crude name check (sim.X used by consumers vs this.X/method in src/sim): no missing names. Deeper per-field checks still to do.
Lint leads confirmed dead in main.js: :813 `const z = app.cam.zoom` (drawMissionMarks, unused), :820 `z` (drawMissionMark, unused), :907 `b = groupBounds(g)` unused (wasted call per group per frame in setup), :1349/1361 `simDt` written never read.
Suspicions to settle (need sim read):
 S1 ui.js:363 refreshArty caches artyRows keyed by a.g list; `artyKey` never reset between battles -> rows hold previous Sim's arty objects if next battle has same group ids. Check sim.arty object lifetime (updateArtillery).
 S2 main.js:1422 selection pruned by alive/team only, not gen -> slot reuse by reinforcements could swap a selected dead man for a new one. Check slot reuse in sim.
 S3 ui.js:493 Morale shown as round(mo/sel.length)% -> gMorale scale?
 S4 ui.js:691 wname(k) falls back to raw key for kills keys not in WEAPONS -> check stats.kills keys.
 S5 ui.js:317 tooltip uses SUPPORT[k].cost, HUD uses sim.support[k].cost: can they differ?
 S6 magic numbers: main.js:725/779 wall reach 1.2/1.12; help text "60 m" (SUPPLY_R), "30 s" focus, gunship 150/85, air strip 230/170/27, reinforce 14, fire mission r 24.
 S7 main.js:1031 "Attackers killed" = initial[1]-count[ORC]-stats.fled; with waves does count include reserve?
Next: renderer.js, fx.js, then sim.js public surface, then tools.

## Read: renderer.js (all 1230), fx.js (all 413), fxqueue.js, config.js, sim.js 1-630 + 1996-2111
FINDING F1 (bug, high confidence, no battle change): src/ui/ui.js:363 `if (key !== artyKey || !artyRows) { artyKey = key; buildArty(list); }`.
  artyRows keep `a` = arty objects of the Sim they were built from (ui.js:354). sim.arty objects are created once per Sim (sim.js:2017) and mutated in place by updateArtillery.
  artyKey/artyRows never reset between battles; same scenario => same group ids => same key => on "Fight again"/second battle the rows show the
  previous battle's final n/ammo/mode ("Destroyed", buttons disabled via b.disabled = dead) and mode highlight never follows clicks.
  Fix: remember the sim too: `if (sim !== artySim || key !== artyKey || !artyRows) { artySim = sim; artyKey = key; buildArty(list); }`.
FINDING F2 (bug, medium-high confidence, visual only, sim file but no hash change): mines' props never die. sim.js:400 pushes prop {kind:'mine',alive:1};
  sim.js:523-526 detonation does `this.mines[c1]--` only; no prop.alive=0 / propVersion++ (claymore does at :1817, wire/av at :416).
  renderer._updateProps (renderer.js:573) draws every alive prop => spent mines stay on the map all battle. hash() (sim.js:2102) mixes only tick/counts/x/y/hp, so fix doesn't move golden.
  Fix: per-cell list of mine prop indices; on detonation pop one, alive=0, propVersion++.
FINDING F3 (dead, low): fx.js:310 `d.role === R.TROLL || d.key === 'warg'`: warg has no big/heavy => sz 0 => caught by the foot branch at fx.js:290; the warg half is unreachable.
FINDING F4 (dead, low): audio.js:27 `incoming` sound def never played (grep: only its definition).
FINDING F5 (low bug): main.js:1422 selection pruned by alive/team only; slots are reused LIFO (sim.js:224 free.pop, gen++), control groups check gen (main.js:380) but selection doesn't.
  A selected man who dies in the same frame a Reinforce platoon lands (spawn into his slot) leaves the newcomer selected.
Verified OK: fx sound names from sim all exist in audio DEFS (ladder, horn, thud, ram, fuse, catapult, jet, helo, cargo, autocannon, rocket + w.snd: rifle mg sniper thump rocket mortar cannon autocannon; xbow has no snd -> play(undefined) returns early).
  FX_CALLS == fx methods called by sim; death passes 8 args (queue carries 8). NaN bx preserved in queue (plain array).
  props kinds wire/av/mine/claymore == renderer PROP_MESH keys. MESH_OF covers every non-OBST unit key.
  stats fields: startDef and pinnedDef written, never read anywhere (src or tools). routsDef/reformed/reinforced/autoMoves/ladderParties created lazily outside the init object.
Next: sim.js public API (orders, waveInfo, ammoLevel, callSupport), events/alerts classes vs css, support.js, director.js waveInfo, score.js, tools/*.js.

## Read: sim.js 630-775, 1316-1370, 1446-1515, 1820-2111; support.js, director.js, morale.js, score.js (all)
FINDING F6 (bug, high confidence, no battle change): main.js:1032 Losses overlay
  `fmt(sim.initial[0] - sim.defCombat < 0 ? 0 : Object.values(sim.stats.lostDef).reduce((a, b) => a + b, 0))`
  => when defCombat > initial[0] (Reinforce landed more men than have died; spawn() bumps defCombat, sim.js:246) the overlay prints "Defenders lost 0"
  though lostDef has entries and rings are drawn. Fix: drop the condition, print the lostDef sum.
FINDING F7 (bug/mismatch, medium): stats.breaches counts every breachSeg (sim.js:1362): gate, postern, wall door, and each of the 3 wall sections one sapper charge takes (sim.js:1328).
  ui.js:710 shows it as "Wall breaches"; score.js:33 as "N sections breached" under "Wall held". Gate+postern breached, wall intact => report says "Wall breaches 2".
  Fix (consumer side, no sim change): count `sim.segs.filter(s => s.kind === 'wall' && s.breached).length` in both places (or relabel "Breaches").
FINDING F8 (dead, low): director.js waveInfo returns eta, lullS, next.name, next.note, phase 'last': no consumer reads them (HUD uses W,k,name,phase lull/engaged/approach,reserve,sector,next.forming/in/sector; headless reads sim.dir.lullS directly). Doc comment (director.js:184) omits sector/lullS.
FINDING F9 (dead, low): main.js:408 `if (e.cls === 'bad' || e.cls === 'warn')` always true (only caller main.js:1377 filters the same); main.js:1279 'good'/default colors unreachable (app.alerts only holds bad/warn).
Verified OK: event types log/banner/cp/end all handled; alert cls values '', good, warn, bad all styled (css/style.css:280,285). gMorale 0..100 (ui % ok). setFocus 30 s matches tooltip. Wall reach 1.2/1.12 in main.js:725,779 mirrors sim.js:1484 (magic numbers duplicated, 3 places).
 SUPPLY_R=60 matches "60 m" literals in ui.js:561 help and config.js:175 SUPPORT.supply.desc (hard-coded text, debt). Gunship: orbit 85, reach 150, 40 s == main.js:1195 rings, config desc.
 Air strike footprint main.js:1199-1203 (L=230 default, min 170, <20 => north) mirrors support.js:95.
Next: tools/*.js.
