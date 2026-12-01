# find-data-tables notes (reviewer for src/config.js, src/scenarios.js, src/layout.js, src/map.js)
Step 1: started. Plan: read config.js, scenarios.js, layout.js, map.js in full; cross-check keys with scripts; check README scenario table.

## Step 2: read in full config.js (1-196), layout.js (1-120), scenarios.js (1-532), map.js (1-447)
Suspicions to settle (none confirmed yet):
- S1 scenarios.js:311 sapper lane offsets `AP.sapper + (k&1?-1:1)*46*ceil(k/2)`: with >=16-20 sappers in ONE wave y leaves the valley / the map (k=19 -> y=-17). Sandbox builds use waves:1, garrison preset has 20 sappers (18000/900), benchmark 33. Check whether units get silently dropped (groupPositions/canPlace false).
- S2 scenarios.js:309 chiefs with k>=18 at lanes[5]+95=915: may be in cliff. Same check.
- S3 layout.js:92 doc says `center`, key is `centre` (line 97); `alertX` undocumented. Check readers.
- S4 magic numbers: scenarios.js:35,46 (`/4`, `3.3`) and map.js:390 (`3.3`) duplicate CELL/STEP; layout.js:15 PLATEAU=12 must match config PLATEAU_Z (no check?).
- S5 blurbs vs data (attackers counts, waves, "500 defenders", "300 riflemen", "30 ladders"), README scenario table.
- S6 config descs vs code: gunship "Three ... 40 s", supply "two crates ... 60 m", air "Two jets", cmd aura 110, tower carry 50, comment at config.js:26-27 (cut rates 1/14/40, 30/6).
- S7 fields never read: WEAPONS (pref, prefOnly, multi, fxk, trail, ff, sdmg, flash, snd...), UNITS (supply, hvt, pri, turret, size, crew.hp, crew.roof, crew.box...), SUPPORT.def vs DEFAULT_OPTIONS.support, map return fields (layout, rampZ, causeZ, rearZ, tierAt, flanks, posternHead, wallTop, wallJoin, terrZ...), LAYOUT fields.
- S8 groupBounds (scenarios.js:181) ignores g.spread and g.run.
- S9 wallAt(t) outside 0..1 extrapolates (bow flips sign): check callers outside wallPoint (which clamps).
- S10 weapons with no `sup` (sniper, bayonet, melee, xbow, rock, blast): check morale code handles undefined.
Next: grep readers of every field; script to compare preset counts with placed positions; read README table.

## Step 3: placement script (scratchpad/dt/place.mjs) over every preset x sandbox
- S5 settled: blurbs/README agree with data closely enough: first-night orc=4181 ("4,200"), 3 waves, dawn 600; garrison 497 defenders ("500"), 18234, 4 waves, 1200; three-hundred 264 riflemen / 309 infantry ("300 riflemen"), 3 waves, 900; escalade 30 ladders, 2700, 720; siege-train 3800, 900; flood 60 ladders, 4 waves, 4200, 900. README table (README.md:50-55) matches. NOT a finding.
- S1 CONFIRMED (bug, low-medium, high confidence). scenarios.js:311 `singles('sapper', (k) => [AP.sapper + (k & 1 ? -1 : 1) * 46 * Math.ceil(k / 2), ...])` fans sappers out 46 m apart without bound. The 18th and 20th sapper of one wave get y=29 and y=-17 (cliff / off the map); groupPositions finds no place, Sim._spawnGroup returns 0 and they never exist. Reached in play: sandbox builds every preset with `waves: 1` (scenarios.js:414 `waves: sb ? 1 : 4`), "garrison" has 20 sappers (round(18000/900)), and the sandbox opens on that preset (README.md:73). Script output: `garrison sb=true: SHORT {"sapper":["1/1@(76,29)ph0","1/1@(76,-17)ph0"]}`. Benchmark sandbox (not reachable in UI) loses 15 sappers and 3 chiefs (scenarios.js:309 same pattern: 4th row of chiefs at lanes[5]+95=915). tools/checks.js 'layout' and maplint tolerate 0.5% left out so do not catch it.
  Fix: wrap the fan: `const j = k % 13; [AP.sapper + (j & 1 ? -1 : 1) * 46 * Math.ceil(j / 2), 6 + (k % 2) * 12 + ((k / 13) | 0) * 24]` (k<13 unchanged, so challenge presets, max 8 sappers a wave, and golden do not move; sandbox garrison gains its 2 sappers). Golden runs only challenge mode (tools/headless.js:25 buildPreset(map, preset, false, ...)).
- Dead: `layout: true` passed to horde() by tools/checks.js:327,430 and tools/maplint.js:48; horde (scenarios.js:248-322) never reads mix.layout; the bare block at scenarios.js:297 `{ // By task force.` is the remains of the removed alternative. Fix: drop the option at the three call sites and unwrap the block (no behavior change).
Next: field readers (config tables, LAYOUT, map return).

## Step 4: field-reader greps (config tables, LAYOUT, map return)
- S6 settled: SUPPORT descs match support.js (2 jets :102, 3 helos :115, 40 s :157, 2 crates :122, SUPPLY_R=60 :9); cmd aura 110, tower carry 50, crew need/slots counts agree (6/6, 8/8, 6/6, 12/12). NOT findings.
- DOC (low, high conf): config.js:26-27 comment "A man held up at the wire cuts 1 a tick (ten ticks a second)" vs sim.js:562 `_cut(i, sz) { return sz === 2 ? 40 : sz ? 14 : this.gPin[...] === 2 || (this.tick + i) % 5 > 1 ? 0 : 1; }`: a man cuts 1 on two ticks in five (0.4/tick) and nothing while pinned. Troll 14, crew 40, AV 30 / 6 agree (sim.js:479, 506). Fix: reword the comment. No battle change.
- DEAD (low, high conf): UNITS `spr:` on all 27 entries (config.js:87-153) and `turret: 8` / `turret: 10` (config.js:101,103): sprite-atlas indexes, no reader anywhere (`grep '\bspr\b'` outside config.js and fx.js's own particle array: none; renderer's `.turret` is a model clip `A.clip.turret` / `um_i.turret`). Fix: delete the fields. No battle change.
- DEAD (low, high conf): SUPPORT.air `drag: true` (config.js:173) never read; main.js:308 uses `k === 'air'`. Fix: delete, or read it at main.js:308.
- DEAD (low, high conf): buildMap() returns `posternHead: rear[2]` and `rampZ` (map.js:429-430): no reader in src or tools (golden.js hashes neither). Fix: drop both from the returned object.
- DOC (low, high conf): layout.js:92 documents key `center`; the key is `centre` (layout.js:97; read as AP.centre in director.js, warlord.js x7). `alertX` (line 97) is not in the key list. Fix: rename the key to `center` at the 8 places, or correct the comment; add alertX to the list.
- LAYOUT.approach / posts: every other key has a reader. map return: every other field read. WEAPONS fields all read (xbow `tracer` is not read: sim.js:941 hardcodes TR.ARROW; trivial).
- SUPPORT.def (4) duplicates DEFAULT_OPTIONS.support (4 each); sim.js:143 uses def only as fallback. Hotkey: main.js:672 `Object.keys(SUPPORT)[+k - 1]` goes by position, SUPPORT[k].key is display only (ui.js:318). Minor debt, maybe not worth reporting.
Next: S9 wallAt callers, S8 groupBounds, S10 sup undefined, S4 magic numbers, buildPreset details, DEFAULT_OPTIONS comments, UI text vocabulary in config/scenarios strings.

## Step 5: S1 quantified and fix validated (scratchpad/dt/horde.mjs, horde3.mjs on a copy of src in scratchpad/dt/copy)
- Also reachable by the sandbox "Raise a horde" control (ui.js:160 max 40000 -> main.js:172 `horde(n, { waves: 1 })`): n=16000 loses 1 sapper; 20000: 4 sappers + 1 chief; 30000: 15 of 33 sappers + 3 of 38 chiefs; 40000: 26 of 44 sappers + 6 of 50 chiefs. Sandbox garrison preset: 2 of 20 sappers.
- Fix that works (tested on the copy: nothing left out at 8000..40000, no two singles on one spot, all 8 presets' challenge groups byte-identical so golden does not move; every sandbox preset places everything):
  scenarios.js:309 `singles('chief', (k) => { const r = (k / 6) | 0; return [lanes[order[k % 6]] + [0, 19, 57, -19, -38, 38][r % 6], 6 + ((k + ((r / 6) | 0)) % 3) * 16]; })`
  scenarios.js:311 `singles('sapper', (k) => { const j = k % 13, lap = (k / 13) | 0; return [AP.sapper + (j & 1 ? -1 : 1) * 46 * Math.ceil(j / 2) + (lap & 1) * 23, 6 + ((k + (lap >> 1)) % 2) * 12]; })`
  Do NOT add depth per lap: a first attempt (+24 m back per lap) pushed the rear of a 40,000 horde off the west edge (1,007 warg riders and 31 sappers left out).
  Battles that change: only one-wave (sandbox) hordes with 14+ sappers or 19+ chiefs in the wave. Golden (challenge mode) unchanged.
- S9 dismissed: every wallAt caller outside map.js clamps t or passes constants in 0..1 (platoon.js:421, lashed.js:58, sim.js:2013, structures.js:700, scenarios.js).
- S10 dismissed: `w.sup` read as `if (w.sup)`, `w.sup >= 1`, `w.sup || 0` (sim.js:1535, 1681, 1758).
- DEAD (low, high conf): `g.spread` read at scenarios.js:87, 139 and main.js:231, never written anywhere in src or tools (grep "spread"): always 1.
Next: buildPreset/nextId reuse (main.js:208), S4, canPlace edge, groupPositions, remaining map.js edge cases, text conventions in config/scenarios strings.

## Step 6: strict placement mismatch (scratchpad/dt/deep.mjs, deepsim.mjs)
- BUG (medium-low, high conf on the mismatch, medium on which side is intended). scenarios.js:135 `groupPositions(map, g, strict = false)`; with strict an attacker is only stood on cells reachable on foot from AP.open (walkable(), scenarios.js:33-51), which stops at the Deeping Wall, so the whole Deep and the valley-side shelves fail. Sim._spawnGroup always passes strict (sim.js:186 `groupPositions(this.map, ..., true)`); setup does not: main.js:588 `const n = groupPositions(map, g).length / 2;` (accept/refuse a placement), main.js:234 and :961 (preview). Result: in the sandbox an attacker formation put down behind the wall is accepted, drawn and counted in the roster, and at Begin battle none of it exists. Script: uruk x40 at (1130,520): loose 40, strict 0; `new Sim(...)` with that group + one in the valley: 40 of 80 attackers alive. tools/maplint.js:35 already calls it the sim's way (`groupPositions(map, g, g.team === ORC)`).
  Fix (no battle change): pass `g.team === ORC` as the third argument at main.js:234, :588, :961 so setup shows and accepts exactly what the battle will spawn (toast "can't be placed there" / "Room for only n"). Alternative if attackers in the Deep are wanted: seed walkable() from the Deep as well (changes sandbox battles only).
- No zero-count groups in any preset (challenge or sandbox).
- nextId reset in buildPreset + main.js:208 useSuggested: ids can repeat after a suggested-garrison load, but the id is only the jitter seed (scenarios.js:149); harmless. Dismissed.
- DEAD param: alongRing's `r = KEEP.r` (scenarios.js:206): all 9 callers pass 4 args; `twoDeep && r === KEEP.r` is always `twoDeep`.
- DEBT: orphaned JSDoc at scenarios.js:106-109 (describes groupPositions and `strict`) sits above obstacleRow's doc; groupPositions at :135 has none.
- DEBT (S4): scenarios.js:35 `WORLD_W / 4, WORLD_H / 4` (= GW, GH), :46 `dz > 3.3` (= STEP; WAY_STEP is imported, STEP is not), map.js:390 `cz[c] > 3.3` (STEP imported at map.js:10), layout.js:15 `const PLATEAU = 12; // (config.js PLATEAU_Z must agree)` with nothing checking it (layout.js imports nothing; config.js imports nothing, so layout can import PLATEAU_Z).
Next: README file descriptions for my area, engine-redesign/worklog claims about config numbers, remaining map.js details (keepSlots range), wave names vs CLAUDE.md, then final answer.

## Step 7: last checks, final list
- DEAD (low, high conf): `armor:` on the four crewed units (config.js:138 ladder A.FLESH, :142 ram, :149 catapult, :153 tower A.WOOD) is never used: sim.js:290 `ARMOR_MULT[w.kind][d.crew ? A.ENGINE : d.armor]` is the only reader of `.armor` and every one of them has `crew`. So nothing has armor WOOD and column 2 of ARMOR_MULT (config.js:36-45) is never indexed. Fix: drop the four `armor:` fields and say so beside A.WOOD / the table (or remove the class and re-index). No battle change.
- DEBT (low, medium conf): map.js:363 seeds the "reachable court" flood from the first outer-court cell in scan order (currently cell 235,161; 365 outer-court cells); if a layout change ever boxes that cell in, the whole court becomes CLIFF. Seeding from LAYOUT.posts.court (type COURT, tier 0 today: same result) is sturdier.
- DOC (low): README.md:319-322 lists config.js, scenarios.js, map.js, score.js as the tables and "the battlefield geometry"; src/layout.js (where every position on the map now lives, per its own header and docs/roadmap.md:107) is not mentioned anywhere in the README.
- Dismissed: keepSlots `a / DEG > 272` half of the test can never be true (range is 130..260), harmless tuning remnant; xbow `tracer` unread; SUPPORT.def duplicates DEFAULT_OPTIONS.support; hotkeys by position (main.js:672) vs SUPPORT.key display; README/briefs/data all agree; UI text in config/scenarios follows CLAUDE.md conventions (hidden benchmark's name says "the Host", never shown).
FINAL findings to return: sapper/chief fan (bug), strict placement mismatch (bug), dead: spr/turret, drag, armor on crewed + WOOD column, posternHead/rampZ, g.spread, layout option + bare block + alongRing r; debt: magic numbers, orphaned JSDoc, flood seed; doc: wire comment, centre/center, README layout.js.
DONE: returning structured output.
