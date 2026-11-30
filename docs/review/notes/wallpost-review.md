# wallpost review notes
## Read
- Diff: platoon.js gArrT, _pressed (shared), _wallHome, _walkLinks; docs README/engine-redesign/header. No config numbers changed; no docs/baseline, worklog, review touched (diff --stat: 3 files).
- elevD === elev, _syncWalls zeroes breached segs -> BFS respects breaches.
- gArrT only set inside _autoThink, which is gated by MOVE_GAP (15 s) and moving<=1/3 -> arrival recorded >= 15 s after set-out (conservative).
- _wallHome checks walk links exist but _goHome->orderMove uses general nav field: path itself not constrained to walk. MEASURE.
- Stay guard _orcMassNear: >=6 in a square box of side 2*range. 1-5 attackers within range -> may leave. MEASURE.
- _pressed own-subtraction: def can go negative in theory -> denominator <=0. Low.
- walkLinks false for any reason (anchor on stair/odd cell) -> post permanently given up.
- golden (my run, no --update): all 13 identical
- rp.mjs (my probe, observes arrays only). special.jsonl: breach case (300 none 1, FN none 1): stays, task 0, home cleared, no move  OK.
  order case flag was global (bug in my probe) -> fixed to per-group retG; rerun three-hundred none 1 order after batch.
  fewin: the kept attackers get shot, so it does not exercise 1-5-in-range; guard is >=6 in a box by code reading.
- special: garrison none 1 (fewin and breach): pocket platoon g51 returns 1 s after arrival (my arrival = all members not S_MOVE), fireToRet 116 s. SUSPECT: ground branch (ids[0] el=0) uses old rule time-gFireT>30 -> immediate turn-round, march not along walk. Debug after real-new batch.
- breach cases otherwise: stays (task 0, home -1, no move). order cases: no return (g-specific flag) in garrison/flood/FN.
- real-new (24 battles): shifts 144, arrivals 50, returns 0. matches agent (142/50/0 with its counting).
- FOUND: garrison none 1 g51 on the Hornburg ring (group 1) 'shifts' to seg 66 kind 'door' (centre on the ground, elevD 0): all 12 men walk off the wall to the ground. 11 of 74 segs have centres off their walk (door 66, ring 42-50, wall 37). Shift filter excludes non-wall kinds only for wg 0. Pre-existing, but then the platoon is in the ground branch with task 1: old ground rule (30 s from last shot) -> turns round 1 s after arrival in the pocket run, and none of _wallHome's guards apply. Violates 'does not turn round on arrival' for this path.
- rp.mjs: added shiftToGround/arrOnGround/retFromGround. run2.sh: base real, new quiet, determinism, order300.
- real-base vs real-new: all 24 fingerprints identical. base: 144 shifts, 50 arrivals, 0 returns; 3 arrivals with the whole platoon on the ground (door 66 / ring segs of group 1). centroid-off-walk metric (29) has false positives on bowed walls.
- quiet-new (24, pocket): 98 shifts, 31 arrivals, 21 returns; arrToRet sorted: -1 1 18.5 then 31.1..131.5. The three under 30 s are all from the ground branch (retFromGround 3): platoons a shift put on the ground (door 66) -> old ground rule. pp 0/0, leave in range 0, ladders 0, offWalk 0, short 31/257 (shift walks 95/506).
- Agent's probe skipped exactly these: `if (was !== 1 || !onWall) return;` in its _goHome wrapper -> its 'min 31.7 s' excludes them.
- determinism: first-night auto 2 twice -> identical. order300: g9 ordered, not returned.
- checks stuck lanes intel yoyo: 8/9, lanes room-for-everyone fails identically on base (my run). maplint below.
- maplint 8/8.
## Verdict
- HIGH: shift to group-1 door/ring seg puts a task-1 platoon on the ground; ground rule's clock includes the march -> turns round on/before arrival (3 of 21 pocket returns <30 s; 3 of 50 real arrivals reach this state). Agent's probe filtered them out. One-line fix: ground rule uses max(gFireT, gArrT) for task 1, or shift skips segs whose centre is off the walk.
- low: doc says 'attackers within range' (code: >=6 in a box); _pressed def can go <0; walkLinks false for non-breach reasons gives post up; 'leave in range 0' is tautological in a pocket.
- OK: numbers, docs/baseline/worklog/review untouched, golden 13/13, determinism, breach, order, ping-pong 0, off-walk 0.
