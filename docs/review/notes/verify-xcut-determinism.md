# Verify notes: xcut-determinism (independent skeptic)

Step 1: read the reviewer's report (prose notes, F1-F11 plus extras). Ids I use: F1..F11 as in the notes, plus
X1 (dead `name` field in sector table sim.js:157), X2 (layout.js `centre` key vs doc `center`), X3 (misplaced doc comments scenarios.js:106 / layout.js:33),
X4 (literals 3.3 / PLATEAU duplicated; folded under F4 in the notes), X5 (static dead leads: director C import, gdef fields, isPlatoon, export keywords).
Scratch dir: .../scratchpad/vx. Repo is not touched.
Next: read support.js (F1, F2), sim.js spawn/kill/_buildAux.

## Read so far
- src/sim/support.js 1-221 (all), src/config.js 1-196 (all), src/sim/sim.js 1-380, 580-780, 856-1314, tools/golden.js, tools/headless.js.
- Scratch copies of src+tools: vx/base, vx/f3, vx/safe, vx/f9, vx/f10. vx/run.sh DIR PRESET POLICY SEED MAX prints hash line.
- Baseline in vx/base: first-night none seed 1 -> loss at 546.5 s 0/91 v 2431/4165 (matches golden 1ebc117a), 24 s wall.

## F3 verdict: CONFIRMED (code as quoted; fix moves golden and balance)
- sim.js:1246 and :1254 `(this.rand() * this.map.GATE) | 0`. map.js:123 GATE = N_WALL + GATE_K = 38 + 19 = 57 (node: N_WALL 38, ring.gate 19).
- History: `git log -S"this.rand() * this.map.GATE"` -> written in first commit 3bc5f55 when GATE = N_WALL; 9f2f504 (2nd era, of 154 commits) made GATE = N_WALL + GATE_K. So 1/3 of tries are discarded since then; all tuning since has been with that.
- Tried fix in vx/f3 (both lines -> `(this.rand() * N_WALL) | 0`, N_WALL already imported sim.js:9): first-night none seed 1 = 6270d2d4 loss at 596 s, 0/91 v 2614/4165 (was 1ebc117a loss at 546.5 s, 2431 left). GOLDEN MOVES, and the outcome shifts by 50 s (garrison lasts nearly to dawn at 600). This is a rules/balance change, not a neutral cleanup.
- Fix plan: either (a) keep behavior and note in a comment that only 38 of the 57 indices are wall sections, or (b) change to N_WALL, re-record golden, re-run checks + matrix. Owner decision. changesBattles: yes for (b).

## F7 (dead !crewed branches) partial
- config.js: ladder :139, ram :143, catapult :150, tower :154 all have `crew`. `crewed = d.crew` (sim.js:867) is used for all roles; in cases LADDER/TOWER/RAM/CATAPULT it is always truthy. Dead: sim.js:1138 `(!crewed && ...)`, :1139 whole line's `if (!crewed) for...`, :1124 `: 9`, :1149 `: 2.5`, :1197 `: 1`, and `crewed &&` in :1058 :1108 :1112 :1125 :1148 :1156 :1195 :1208, lashed.js:196 :203 (param always truthy).
- Lines 870, 885, 901, 904 are live (d may be a foot soldier there). Do not touch.
- docs: no mention of crewless engines as an intended option (grep). README:397 mention is a test description.
Next: F8/F9 code (claymores sim.js ~1790), F10 warlord _captain, F11, then F1/F2 scripts.
