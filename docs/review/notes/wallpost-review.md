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
