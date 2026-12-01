# verify-sim-def-fire: skeptic pass over 7 findings in src/sim/sim.js 1373-2111
Read-only on the repo. Scratch scripts: .../scratchpad/vsdf/
Findings to check: keep-sectors-stale, focus-lifts-hold-everywhere, arty-refused-mission-overwrites,
arty-reissue-reload-cut, ordermove-blockmove-keeps-task, counterbattery-unfired-catapults, hash-coverage-doc.
Step 1 (starting): read sim.js 1373-2111, then each finding's callers.

## Thread 2 (resumed)
Earlier thread was stopped after reading sim.js 1425-1485, 1680-1730, 1850-2111 and grepping focus/keepSect; no verdicts written.
Line numbers have shifted ~+10 vs findings (e.g. focus hold is now sim.js:1456-1457). Re-reading now.

### Code read (thread 2)
- sim.js 1451-1510 (_fire), 1602-1720 (_acquireDirect/_acquireIndirect), 1823-1827 (setFocus), 1857-2108 (orderMove.._blockMove, _toKeep, _keepSectors, orderRetreat, artillery, _checkEnd, hash). main.js 424-433 (fireTool).
- Line numbers in findings match the current file except focus (now 1456-1457) and counter-battery (1702, matches).
- arty-refused: code as quoted (2059-2063 set o + reset cd before artyReach). main.js:427-428 treats 0 as refused. README:156 "put every battery that can reach on the point". Comment 1464 says out-of-range sections keep choosing their own targets => a Hold battery given a mission it cannot reach starts free-firing. Leaning CONFIRMED; measuring next.
- arty-reissue: code as quoted, no guard. Reachable: T then click repeatedly (fireTool clears app.tool each time, so re-arm per click). Note the reviewer's fix (fresh = mode/point changed) can still be gamed by alternating two points >24 m apart; a time guard (once per reload) is more robust.
- focus: hold = focus ? 0 : holdR, applies to every defender incl. ones that cannot reach the circle; _acquireDirect falls through to normal targeting at full `reach`. Comment 1455 says focus overrides fire discipline (intended for weapons that engage the circle); README:157 / ui.js:322 "Every weapon in range". Leaning CONFIRMED.

### Measured artillery (script scratchpad/vsdf/arty.mjs, garrison seed 1, battery "Mortars · Hornburg" g78 n5 reload 5 s, window t=60-120)
- free, no order: 57 rounds. setArtyMode hold: 0. hold then setArtyTarget at (5,5) (unreachable; returns 0, mode becomes 'target'): 60 rounds.  => arty-refused-mission-overwrites CONFIRMED.
- mission once at reachable point: 59 rounds. same mission re-issued every 1.5 s: 161 rounds (2.7x). => arty-reissue-reload-cut CONFIRMED.
Next: focus test (scratchpad/vsdf/focus.mjs).
### Measured focus (scratchpad/vsdf/focus.mjs, garrison seed 1, 477 direct-fire infantry set Hold fire at t=100, window 100-160)
- no focus: 0 shots. focus at (5,5) r40, renewed every 25 s, >=547 m beyond every held unit's range*1.2+r: 3987 shots. => focus-lifts-hold-everywhere CONFIRMED.
Next: keep-sectors-stale (solver + navDef), then ordermove-blockmove, counterbattery, hash.
### keep-sectors-stale: reading
- navDef = {elev: this.elevD,...}; elevD === elev (sim.js:104). _syncWalls (357-371) sets elev[c]=0 for cells of breached segs, called by breachSeg (1362). So a field solved before a breach encodes walk-level moves that no longer exist. _keepSectors only rebuilt never (grep: _keepSect only at 1955/1975). Callers: _toKeep from orderRetreat (main.js:351/357) and morale.js:140. Code as quoted. Measuring next (scratchpad/vsdf/keep.mjs).
### Measured keep-sectors (scratchpad/vsdf/keep.mjs, garrison seed 1; 'early' builds _keepSectors at t=1; breach 3 wall sections nearest wallAt(0.5) at t=5; orderRetreat the 241 infantry on the Deeping Wall)
- early (stale): t=60 wall 111/keep 128; t=120 wall 111/keep 129; t=240 wall 94/keep 143.
- fresh: t=60 wall 84/keep 128; t=120 wall 0/keep 241.  => keep-sectors-stale CONFIRMED. structVersion only bumps in breachSeg (sim.js:1362), so keying the cache on it is exact.
### ordermove-blockmove-keeps-task
- sim.js 1885-1889: only the slot branch clears gTask/gHomeX (and sets gFace). platoon.js:380 (task 3, ammo>0.8) and :450 (any task, 30 s no fire) send the platoon back to gHomeX.
- Measured (scratchpad/vsdf/block2.mjs, garrison seed 1 t=1, 79-man platoon, 192 accepted manual orders over keep slots and a 40 m grid): 1 took _blockMove (940,740) and left gTask 3, gHomeX 1000. Rare but real. CONFIRMED.
- The slot branch also sets gFaceX/Y; the block branch does not (minor, not in finding).
### counterbattery-unfired-catapults
- sim.js:1702 condition `time - fireT[e] > 25`; fireT init -10 (sim.js:236). Measured (scratchpad/vsdf/cb.mjs garrison seed 1): howitzer picked catapult 3068 with fireT=-10 at t=0.9 (d 1007 m) and t=10.6. CONFIRMED. Fix: add `this.fireT[e] < 0 ||` (do NOT change the -10 sentinel: posts.js:99 and sim.js:1561 read fireT too). Moves golden for garrison/three-hundred (catapults + howitzers at start).
### hash-coverage-doc
- hash() 2102-2108 mixes tick, count[0], count[1], defCombat, and i/x*16/y*16/hp of living units. golden.js:62 records hash + win + time + defEnd/orcEnd. Comment "whole battle state" is inaccurate. CONFIRMED as doc-only; reword comment. Mixing more in would force re-recording docs/baseline/golden.json; low value since divergence cascades into positions.
### Final verdicts (thread 2) -- all 7 CONFIRMED
1 keep-sectors-stale: confirmed (measured). Fix: cache keyed on structVersion (_keepSectV). orders[] looked up per tick (sim.js:1391), so men en route pick up the rebuilt field. May move golden (morale.js:140 routs after a breach) and checks retreat case (checks.js:369 orders retreat at t=1, before breaches).
   Side note: _orderField (1830) fields for ordinary moves are also solved once on navDef and not refreshed after a breach; short-lived, not reported. Also sim.js:1840 use[this.ord[i]] with ord 40..51 indexes past the 32-slot Int32Array (silently ignored, harmless).
2 focus-lifts-hold-everywhere: confirmed (measured 0 vs 3987). Fix: gate by reach (fNear). Fuller fix: when the hold is lifted only by focus, restrict acquisition to the circle. Golden unchanged (autopilot never sets focus); checks.js:236 captains check uses setFocus -> rerun checks.
3 arty-refused: confirmed (0 vs 60 rounds). Fix: artyReach first, skip unreachable batteries.
4 arty-reissue: confirmed (59 vs 161 rounds). Corrected fix: time guard (reset at most once per reload, o.t), since the reviewer's point-moved guard can be gamed by alternating two points >24 m apart. Player-only; golden unchanged.
5 ordermove-blockmove: confirmed (1/192). Player-only (auto moves pass auto=true); golden unchanged.
6 counterbattery: confirmed (t=0.9, 10.6). Moves golden for garrison/three-hundred.
7 hash-coverage-doc: confirmed, doc-only reword.
