# verify-data-tables: skeptic notes (read-only step)
Area: src/config.js, src/scenarios.js, src/layout.js, src/map.js. 13 findings to verify.
Scratch scripts: scratchpad/vdt/
Step 1: reading scenarios.js fully, then config.js, layout.js, map.js relevant ranges.

## 1 horde-singles-fan-off-map: CONFIRMED (scenarios.js:309,311)
Read scenarios.js whole, sim.js:184-219 (_spawnGroup returns 0 when no positions), main.js:172 raiseHorde, ui.js:160 (max 40000).
Ran vdt/f1.mjs: one-wave horde lost (strict groupPositions): 16000 sapper 1/18; 20000 chief 1/25 sapper 4/22; 30000 chief 3/38 sapper 15/33; 40000 chief 6/50 sapper 26/44.
Presets: only garrison sandbox (sapper 2/20: y=29 and y=-17) and benchmark sandbox (hidden preset) lose figures; all challenge builds lose none.
Applied reviewer's two replacement lines to a scratch copy (vdt/copy) and compared JSON of groups (ids stripped): all 8 presets challenge-mode identical; first-night/three-hundred/escalade/siege-train/flood sandbox identical; changed: garrison:sb, benchmark:sb, horde(n,{waves:1}) for n>=16000, AND horde(40000) with default 6 waves (a siege wave gets 14 sappers; 14th moves from y=121 to y=466) - reviewer did not mention this last one; reachable only via tools (headless --horde 40000 / lab), not golden.
After fix: nothing left out 8000..40000, no two singles on one spot. Depth returned by singles() unchanged (max back same), so other groups do not shift.
Golden battles are all challenge mode (tools/golden.js BATTLES: first-night, garrison, three-hundred, benchmark none 400s) -> hashes do not move. changesBattles: golden no; sandbox one-wave battles with >=14 sappers or >=19 captains yes (gain figures).
Next: finding 2 (main.js:234,588,961 strict flag).

## 2 setup-placement-not-strict: CONFIRMED (main.js:234, 588, 961) - DUPLICATE of main-1 area's "orc-place-nonstrict"
Code is as quoted. vdt/f2.mjs: uruk x40 at (1130,520): loose 40, strict 0; Sim with that group + one valley group has 40 attackers of 80. Strict flag is a no-op for defenders (scenarios.js:151 `open = strict && def.team === ORC`).
docs/review/notes/verify-main-1.md section 3 and fix-main-1.md show the same defect already confirmed and being fixed in another worktree (branch part6-app) through a fitCount helper. Fix here must be merged with that, not applied twice.
Fix: third argument `g.team === ORC` (or `true`) at main.js:234, 588, 961. No battle change (Sim already strict; golden/checks do not go through main.js).
Next: dead findings 3-7 (grep).

## 3 units-spr-turret-dead: CONFIRMED (config.js:87-153)
grep `\bspr\b` over src, tools, index.html, py, md, json: only config.js and fx.js's own particle array (this.spr / p(spr,..)). `turret`: renderer.js:171 builds its own `turret:` from d.key, 1081/1131/1169 read model clip/um_i; tools/assets/rigid.js reads recipe opts.turret. No reader of UNITS[].spr or UNITS[].turret. No code iterates/serializes UNITS wholesale. Fix: delete `spr: N` from all 27 entries, `turret: 8`/`turret: 10` from ifv, tank. No battle change.

## 4 crewed-armor-and-wood-column-dead: CONFIRMED (config.js:138,142,149,153; 36-45)
Only reader of d.armor: sim.js:290 `ARMOR_MULT[w.kind][d.crew ? A.ENGINE : d.armor]`. ladder/ram/catapult/tower all have `crew` -> ENGINE column. Other attackers FLESH or HEAVY (troll); defenders overwritten INF/VEH/GUN at config.js:165. So A.WOOD (column 2) never indexed. README:217-220 describes the ENGINE behavior (small arms nothing, explosives destroy) = intended. Fix: remove `armor:` from 4 crewed entries; either comment WOOD unused or drop WOOD (A re-indexed FLESH0 HEAVY1 INF2 VEH3 GUN4 ENGINE5 and third number removed from each of the 8 rows). No battle change; run golden after if the column is dropped.

## 5 dead-group-options: CONFIRMED, one addition
(1) `layout: true` at checks.js:327, 430, maplint.js:48; horde() never reads mix.layout. Bare block scenarios.js:297-313 can be unwrapped (mid, order do not clash with loop-body names).
(2) g.spread read at scenarios.js:87,139 AND main.js:221 (runBand - reviewer missed this one) and in key main.js:231; never written (grep "spread" all src/tools; setups are not loaded from storage). 
(3) alongRing r: 9 call sites, all 4 args. `twoDeep && r === KEEP.r` -> `twoDeep`; r -> KEEP.r at lines 212, 214.
No battle change.

## 6 map-return-dead-fields: CONFIRMED (map.js:429-430)
grep posternHead|rampZ over src, tools, index.html, docs: only map.js:153,155 (local use) and the return object. golden.js mapHashes lists fields by name; neither included. Fix: drop `posternHead: rear[2]` and `rampZ` from the return. No change.

## 7 support-drag-dead: CONFIRMED (config.js:173)
grep `\.drag\b` minus app.drag: only fx.js particle drag. sim.js:143 copies left/max/ready/cd/cost only. 'air' hard-coded at main.js:308, 440, 1198, support.js:93. Fix: delete `drag: true` (simplest; using it in only one of four hard-coded places would not make the table the single source).

## 8 magic-numbers-duplicated: CONFIRMED (low)
scenarios.js:35 `WORLD_W / 4, WORLD_H / 4`; :46 `dz > 3.3` next to WAY_STEP; map.js:390 `cz[c] > 3.3` with STEP imported (line 10, used at 368); layout.js:15 PLATEAU = 12 with comment "must agree". config.js and layout.js import nothing -> no cycle. map.js:390 is "foot is up on the shelf", a height above the floor that equals STEP: using STEP is a judgment call, fine.
Also obstacleRow (scenarios.js:116-128) uses literal 4 and 2 for cell and half cell (CELL) - optional.

## 9 court-flood-seed-fragile: CONFIRMED as described, hypothetical (map.js:363)
vdt/f9.mjs: first tier-0 court cell (235,161); court cells 736 total, 365 tier 0; posts.court cell (234,169) type COURT tier 0. Applied the seed change on scratch copy and ran golden --quick there: all 6 map/fortress hashes identical. No present misbehavior; a mis-seeded flood would turn the court to rock, which maplint's "every preset stands all its groups" would report loudly. Optional robustness fix.
Next: 10-13 docs.

## 10 orphaned-grouppositions-doc: CONFIRMED (scenarios.js:106-109)
Read: block at 106-109 is followed by obstacleRow's own block 110-114 and function 115; groupPositions at 135 has no comment. Fix: move 106-109 to above line 135.

## 11 wire-cut-comment: CONFIRMED (config.js:26-27)
sim.js:562 `_cut`: sz 2 -> 40, sz 1 -> 14, foot -> 1 only when (tick+i)%5 <= 1 and gPin !== 2. sim.js:558-561 own comment says "1 two ticks in five (a section takes one man four minutes), nothing while pinned flat"; docs/engine-redesign.md:209 says the same. config.js comment is the stale one. 30 (sim.js:479) and 6 (sim.js:506) match.

## 12 layout-centre-key-doc: CONFIRMED (layout.js:92 vs 97)
Doc lists `center`; key is `centre`; readers director.js:96,108; warlord.js:292,304,320,597,637 (7). No AP.center reader. alertX read at director.js:96,108, warlord.js:292, undocumented. Also undocumented in the block: open, captainY, wallLine, testRifles/testChiefs/testRank. `centre` in tools/assets (prop.js:46, two recipe JSONs) is a different key: leave.
Fix: rename key to `center` at layout.js:97 and the 7 readers (house rule: American English), add alertX line. Same value: no battle change.

## 13 readme-omits-layout: CONFIRMED (README.md:319-322)
grep layout.js README.md: none. Only docs/roadmap.md names it. README:386 mentions maplint already.

ALL 13 settled. Memory notes consulted: none needed (index only lists UI-text / research / autonomy feedback; none bears on these verdicts).
