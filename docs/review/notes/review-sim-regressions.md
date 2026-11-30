# Review of the sim worktree for regressions (/home/user/hd-wt/sim, branch part6-sim, cb4870c..HEAD = 88 commits, HEAD f31bf77)

Task: review only, change nothing. Lens: regressions in each commit.

## Step 1 (started)
- Listed the 88 commits. Plan: run golden --quick and the determinism check in the background, read every diff in order (oldest first), note doubts, settle each with a script.

## Step 2: runs at HEAD f31bf77
- `node tools/golden.js --quick`: all 6 map/mesh lines identical to docs/baseline/golden.json (map.js was touched by 48cd76e, 7822934, e6b50f7: no hash moved).
- `node tools/headless.js --preset garrison --max 300 --policy auto --verify --quiet`: "deterministic: hash 5e753be5 reproduced".
- Full golden at HEAD (output kept in notes/golden-review-sim-regressions.txt): the 7 battle lines differ from golden.json (expected, battle-changing fixes) and are IDENTICAL to notes/golden-last.txt. So golden-last.txt is the state of HEAD.
  first-night none: loss 546.5 0/91 v 2431 -> win 600 19/91 v 2268 (FLIP); first-night auto: win 64/91 v 1537 -> win 80/91 v 1415;
  garrison none: loss 1073.5 -> loss 1056.5 (7585 -> 7944 orcs left); garrison auto: win 220/497 v 5427 -> win 211/497 v 3885;
  three-hundred none: loss 774 -> loss 840; three-hundred auto s2: loss 764 -> loss 824.5; benchmark 400 s: 23663 -> 23317.
- Diffs of all 88 commits dumped to scratchpad/revsim/cNN-<hash>.diff (oldest first). Reading in order.

## Step 3: reading, commits 1-16 (sim-setup-move, sim-orc)
- 1581522, cb86dbd, 0fc71d1, 9b374db, 3e1884d: read; no regression seen yet (to settle: propAt readers outside sim.js; mineProps vs clearing mines by blast).
- c042db4 (_move): read whole function. No defect established.
- ca0c33f (carrier not snapped into wall): to settle: does a ram/tower crew still keep up on the causeway.
- 3a859a8 (_wallHead): callers updated in lashed.js, platoon.js, sim.js; no other "half - 1.6" left in src/tools.
- 4604b6b (freed list): _buildAux callers: step (tick%5==1, followed by _buildGrids) and _startMorale. OK.
- a006cbe: to settle: is a ladder's group always exempt (gShield test dropped).

## Step 4: all 88 diffs read once (notes per commit; "ok" = re-derived in the code, no regression found)
- 1581522 ok (comment). cb86dbd ok (3 callers of _nearDef updated, incl. tools/checks.js). 0fc71d1 ok (propAt only read in _addWork/_clearOb). 9b374db ok (mines[] decremented at one place only).
- 3e1884d ok: only src/sim/support.js is imported from outside sim.js (main.js, ui.js); company.js/director.js now import sim.js but use it inside functions only; config.js imports nothing, so layout.js -> config.js (e6b50f7) is no cycle.
- c042db4, ca0c33f, 3a859a8, d0ea24a, c5a300e, 4604b6b: read with the code round them; no defect established by reading. To probe: engines still arrive (ram at the gate, towers docked, ladders raised) after ca0c33f.
- a006cbe ok: every engine's group is exempt (_spawnGroup: d.sz > 0), the warlord never locks an exempt group's shields; linkT of a ram is read nowhere else.
- 4d29197, b56d269, 430e885, 12707c3 ok.
- bfe820f..1ce38d3 ok. 6465220 ok (_gapSeek: offset 0,0 is blk, which has wire, so the dropped test was always true; _trailAt's b<=0 arm set hx,hy that the b<=s0 arm overwrites; max is 110 or 45).
- 1bebc37 ok: cost 0 is CLIFF only in _nav (doors cost DOOR_COST), _orderField refuses a point on cost 0, warlord filters its sources.
- 811c363, cf87d87, 2530000, eb3f361, abc0e87, 20d7bff ok.
- 153ca0d ok (morale.js _break sets a DEF group to G_SHAKEN only). 39e88c0, 958d347 ok. 61493a6: ok by reading; cache test `fed` is on this.caches, which holds crates too (cls CACHE). 60edeaa, b5a51d8, 88e4172, b693eae, bc38b50, be6ac0a, 7144cf4 ok.
- 706c0a7, 6505482 ok: waveGo[w] is defined only for waves with groups on the field (w <= dir.cur), so dir.waves[w] exists after 462db8d's truncation. 3fb1db8, f568054, 462db8d ok (tools/headless.js reads dir.lullS, which is kept).
- b62eecc ok (gWaitT of a group not in a company is read by no code path). 47321df: TO PROBE: ladder aim lost its `dir.aimY` fallback (taken when _forceAimY < 0): is it ever reached?
- 7d7dab0, ffa5592, 3a7d59a, 8d59d33, e50f01f, 762accc ok. e67efe8, 6015001, 270b55b, 21a4647, 3f4bb77, 754eadb, 36deac9 ok (no reader of scoreBattle().win, cpStats.calls, MEDALS, FX_CALLS left in src/tools).
- 8554a9f, 3bd2679 ok: ARMOR_MULT's columns checked row by row against the old table minus column 2; one reader (sim.js damage: d.crew ? A.ENGINE : d.armor); every unit without crew has armor.
- 88e9a7a ok (formulas equal the old ones for k < 18 captains, k < 13 sappers). 080877c, 3e7d750, e6b50f7, e998a46, 7822934, 48cd76e, 2ef827f, 72658d7, a2e8191, a97d2a6 ok.
- a4fd217, a87cb89, 39f0506, 828dcc2, 4c8916f, 876c84e, c3127dc, 3c20d5b, f31bf77 ok by reading.

Next: probes (scripts in scratchpad/revsim): (1) ladder-aim fallback reachability; (2) engines arriving: baseline tree vs worktree stats over presets and seeds; (3) other determinism checks (first-night, three-hundred); (4) tools/checks.js and maplint; (5) browser smoke on port 5430.

## Step 5: probes (scripts in scratchpad/revsim: batch.sh, fuzz.mjs, fuzzbatch.sh, rearm.mjs; base tree extracted to revsim/base from cb4870c)
- 47321df ladder aim: the dropped `dir.aimY` fallback was unreachable: _wlAdd aims a force as soon as its wave has a plan (made at FORMING, before any group arrives; wave 0 in _wlStart, in the constructor), so _forceAimY < 0 only for a group with no force. No probe needed. OK.
- tools/checks.js catapults at HEAD (run by the other reviewer, notes/rc-checks-catapults.txt): PASS 0%, 38%, 36%, 0%, 25%, 4%, 25% (limit 50%). It FAILED at 03:13 (53%) before f31bf77; base result in revsim/checks-catapults-base.txt.
- rearm.mjs (61493a6, trips for ammo per platoon): three-hundred none s1: base 1 trip, 493 s in task 3; HEAD 1 trip, 34 s, 1 return. flood none: 0 trips. siege-train none: 0. garrison auto: 4 platoons, 1 trip each. No ping-pong between post and cache seen.
- Queued behind /tmp/hd-cpu.lock: batch.sh (12 battles x 2 trees, --json) -> revsim/batch-base.jsonl, batch-head.jsonl; fuzzbatch.sh (random orders and support calls, invariants, 16 runs x 2 trees) -> revsim/fuzz-out.jsonl.

## Step 6: results so far
- fuzz batch 1 (revsim/fuzz-out.jsonl; random orderMove/orderRetreat/setAuto/setStance/setFocus/callSupport (incl. off-map points)/setArtyTarget/setArtyMode/stop every 3.7 s, invariants every 5 s):
  HEAD: no exception in garrison s1,s2, three-hundred s1,s2, first-night s1,s2, benchmark 300 s, garrison sandbox + hand-placed attackers (3 captains in one formation, wargs, towers, ladders with a delay, ram, catapults, sappers, trolls). Violations at HEAD: none (no attacker in a rock cell, no crate off the world, no negative ladders/claimed, morale in 0..100, free list clean, ladderAt never stale).
  BASE for comparison: attackers in rock cells 1 to 303 samples per battle, crates outside the world 12 to 443 samples: both gone at HEAD (c042db4/cf87d87, 6015001).
  (escalade/siege-train/flood/empty ran without a garrison in batch 1, my harness's mistake: rerun as fuzz-out2.jsonl with garrison 'ref'.)
- Determinism at HEAD: garrison auto 300 s reproduced (5e753be5); three-hundred auto seed 2, 500 s reproduced (4b6c86f1); siege-train none 500 s reproduced (fbd08e11).
- node tools/maplint.js: 8 of 8 passed.
- Other worktrees (app, render, tools) searched for users of names this branch removed or changed (_nearDef's first argument, propAt, FX_CALLS, MEDALS, isPlatoon, LASHED_COST, posternHead, rampZ, spr/turret, A.WOOD, orderSeq, cpStats.calls, waveInfo eta/lullS/note, dir.aimY, wl.gdef, g.spread): only the same base lines that this branch already edits (tools/checks.js:130 `_nearDef(i, ...)`, main.js g.spread). A 3-way merge takes this branch's side; after the merge grep for `_nearDef(i,` (a stale 4-argument call would not throw: it would read x as i).
- Still running: batch-head.jsonl, fuzz-out2.jsonl, full tools/checks.js at HEAD (revsim/checks-head.txt).

## Step 7: more results
- batch (revsim/batch-base.jsonl v batch-head.jsonl, 12 battles each, no orders; summary by `node revsim/sum.mjs`): engines still arrive at HEAD. Ladders raised 10-48 (base 1-49), towers docked the same in 10 of 12 (three-hundred s3 2/3 v 1/3), gate broken in 6 of 12 (base 3 of 12: rams reach it), lashed ladders up in 5 (base 4), engines dropped/picked up alike. One flip: siege-train s1 loss at 829.5 -> win at 900 with 11/157. No mechanic gone.
- hitch.mjs (three-hundred none s1, timed alone): HEAD avg 4.28 ms/step, 2 steps over 60 ms, worst 65 ms (a rout: _toKeep 53 ms of which _keepSectors 27 ms); base avg 4.08 ms, 3 steps over 60 ms, worst 79 ms. No slowdown; the 1.1-1.6 s worst steps in batch-head.jsonl were CPU contention (four battles and a checks run at once).
- fuzz batch 2 (fuzz-out2.jsonl, every preset with its 'ref' garrison + sandbox extras): HEAD no exception; one battle had 2 samples of an attacker in a rock cell (empty/extra seed 1, a lashed ladder up: a fall off it lands within 1.5 m of the foot, not through _move); base 4 to 344 samples.
- Import of each module as the entry point: at HEAD src/sim/director.js and src/sim/company.js now fail alone ("Cannot access 'directorMethods'/'companyMethods' before initialization"); at base they loaded (warlord/platoon/lashed/engines/posts failed at base too). Cause: 3e1884d (both import sim.js), ffa5592 (company.js imports warlord.js). No file in any of the four worktrees imports either from outside src/sim, so nothing is broken today. LOW.
- FULL tools/checks.js at HEAD (revsim/checks-head.txt): FAIL "lanes: room for everyone: most standing defenders in one 2 m cell: 6 (limit 5)". Every other verdict so far PASS (crews, throw-down, rifles, pinned, catapults, captains, wargs, yo-yo, alerts, silence, intel, stuck, routs, forward armor, lanes x4); deep/door/layout/keep still running.
  Traced with revsim/cell.mjs: it is garrison seed 2 with the stand-in commander, t=1018: six riflemen of ring platoons g51/g53 standing S_IDLE in the cell at (952, 632) on the ring walk (section 64, 77 m from the keep's center), sent to places on the Deeping Wall 165 m away and stopped short. At 3c20d5b (HEAD~1) the same battle has 4 at most (234 defenders left; HEAD 121): f31bf77 re-rolled it (the RNG is drawn differently from the first seconds, as its message says).
  Not a new mechanism: base garrison auto seeds 2-8 give 5,5,5,6,4,5,5 (seed 5: six of g8 on ring section 5), HEAD seeds 1-8 give 4,6,4,6,4,4,4,4. The check sat on its limit at base (garrison s2: 5) and one re-roll put it over. LOW: record it; the heap itself (men of a move that cannot get through stop where they are; only a platoon's own moves are re-formed) is older than this branch.
- 3c20d5b checked for harm after a breach of the RING (revsim/keepring.mjs, attackers removed, fields built at t=1, gate and/or three ring sections breached at t=5, 331 men ordered back): the rebuilt sector lists gain the breached sections' cells (sources 47 -> 53/61/67), but the walk home is the same man for man at t=60/120/240/400 as at c3127dc. No harm. (Older than this branch: after a gate breach 33 men stop more than 10 m short, 8 in one cell: slots on the breached section are still handed out.)

## Step 8: the golden lines against the commit messages
- `golden --quick`: 0 of 6 differ. Full golden: the 7 battle lines differ from golden.json, each exactly as the chain of "before -> after" in the commit messages says (checked link by link from the base value to HEAD for all 7):
  first-night none: c042db4, ca0c33f, 3a859a8, 4604b6b, 811c363, 2530000, b5a51d8, 88e4172, b693eae -> win at 600 s, 19/91 v 2268.
  first-night auto: c042db4, ca0c33f, 3a859a8, 4604b6b, 811c363, 2530000, abc0e87, 88e4172 -> 80/91 v 1415.
  garrison none: c042db4, ca0c33f, 3a859a8, 4604b6b, 430e885, 811c363, 2530000, eb3f361 (hash only), abc0e87, 20d7bff, b693eae, be6ac0a, e50f01f, f31bf77 -> loss at 1056.5 s v 7944.
  garrison auto: c042db4, ca0c33f, 3a859a8, d0ea24a, 4604b6b, 430e885, 811c363, 2530000, abc0e87, 61493a6, b693eae, f31bf77 -> win, 211/497 v 3885.
  three-hundred none: c042db4, ca0c33f, 3a859a8, 4604b6b, 811c363, 2530000, abc0e87, 61493a6, b693eae, be6ac0a, e50f01f, 762accc -> loss at 840 s v 6391.
  three-hundred auto s2: c042db4, ca0c33f, 3a859a8, 4604b6b, 811c363, 2530000, abc0e87, 61493a6, 60edeaa, b693eae, be6ac0a -> loss at 824.5 s v 5605.
  benchmark 400 s: c042db4, 4604b6b, 430e885, 811c363, 2530000, 88e4172, e50f01f -> 23317.
  No line moved without a commit that names it; no unexplained difference.
- Player-facing strings: none changed by the 88 commits (diff searched for _alert/text/name/desc/note/counter lines: only the unit table's spr/turret/armor columns and waveInfo's fields). American English in the added comments (only the key `centre`, kept on purpose).
Next: wait for tools/checks.js to end (deep, door, layout, keep), then the structured report.

## Step 9: last checks and the result
- tools/checks.js at HEAD, complete (revsim/checks-head.txt): 23 of 25 passed; FAILED "lanes: room for everyone" (6, limit 5); known and open: keep; exit 1. On the base code the check's seven battles give 4,4,4,4,4,4,5 (revsim/cellb-*.json, cell-base-garrison-2.json): it passed there.
- Is f31bf77's re-roll a lean against the garrison? No. Stand-in commander, garrison, 3c20d5b (HEAD~1, tree revsim/prev) -> HEAD, defenders left of 497:
  seeds 1-8: 236,234,87,239,255,0,194,304 -> 211,121,23,21,0,87,194,196 (mean 194 -> 107);
  seeds 9-20: 115,199,0,254,0,292,218,166,297,220,0,104 -> 177,268,201,219,229,233,145,310,187,220,126,167 (mean 155 -> 207).
  All 20: mean 171 -> 167; wins 16/20 -> 19/20. A re-roll with no lean. (three-hundred s1, escalade s1 and flood s1 are the same battle before and after: no gun answered an unfired catapult in them.)
  The six-in-a-cell heap is in both: 3c20d5b seed 13 has 6, seeds 3 and 16 have 5; HEAD seeds 2 and 4 have 6.
- Browser smoke at HEAD (port 5430, revsim/smoke): {"started":true,"t":120.3,"def":501,"orc":16871}, no page errors; 3-battle.png looked at: HUD, map, shield walls and shell bursts all drawn.

## Findings (nothing changed in the worktree)
1. LOW, f31bf77: `npm run checks` now exits 1 on "lanes: room for everyone" (garrison seed 2 re-rolled into a battle with a heap of six on the ring walk). Re-roll, not a lean (20 seeds); the heap is older than the branch. Fix: none in the commit; record it in the worklog, and either let the check stand as a known item or fix the heap (platoon.js _platoons re-forms a heap only after a platoon's own move, `gMoveT > 0`).
2. LOW, 3e1884d (+ ffa5592): src/sim/director.js and src/sim/company.js can no longer be the first module loaded (TDZ on directorMethods/companyMethods). No importer outside src/sim in any worktree. Fix: none needed now; keep importing them only through sim.js (the comments on the import lines say so).
No other regression established in the 88 commits.
