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
