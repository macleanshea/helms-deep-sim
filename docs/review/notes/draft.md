# draft reach fix (branch part6-draft, worktree /home/user/hd-wt/draft, from 5e3f954)

## Task
_draft scans only 3x3 cells (16 m) of attacker grid; declared reach 45 m. Make true 45 m circle,
deterministic; measure through-wall drafts and never-arriving drafts before/after; add reach rule
only if worse. No re-tune. golden without --update at end.

## Log
- start: no prior notes. reading code.
- read: engines.js _draft (3x3 OCS=16 cells, DRAFT_R2 45 m, top-2 by score d2 (troll d2*0.15), ties: first seen wins (strict <) so scan order decides),
  _crewStep (walks STRAIGHT to slot with _move, no path field; d2>6400 (80 m) released; idle>20s & pts<min releases all and eNoDraft+30),
  _buildGrids (ocHead per 16 m cell, orcs only, crew engines excluded; cnext lists in reverse index order).
  canEnter(cf,ct,sz,orc,raw) knows walls (elev), rock, roadway sides (way + WAY_STEP). el[j] excluded from draft already.
- probe: three/draft/probe.mjs (wraps _draft/_crewStep on instance, read-only; hash equal to headless 8ccdd055 siege-train s1 auto -> no perturbation).
  metrics: calls, unseen3 (eligible within 45 m outside 3x3), mismatch (drafted != brute-force true-45 m top-2, ties by index), wantFail
  (brute says draft, nothing drafted), cross (straight walk man->engine refused by canEnter raw), inside (COURT/tier differs), arrive / never-arrive
  with hold time, shortNeed/shortMin engine-seconds, rams at gate, cats firing, ladders/towers up.
- base tree snapshot: three/draft/base (git archive 5e3f954).
- siege-train s1 auto base: calls 5672 unseen3 1264 mismatch 825 wantFail 745 drafted 809 cross 5 inside 0 never 54 (died 43) hold max 5.7 s
  ; headless time 28.0 s real.
- running 24-battle base: three/draft/runall.sh base -> base.jsonl
- commit 93ff723: fix (span from DRAFT_R & OCS, tie -> lower index). waiting for base run.
- base runner died after 9 battles (nohup killed?); resumed with skip=9 via run_in_background. probe gained 'long' list (additive only) from battle 10 on.
- base 24 done -> base.jsonl. running fix1 (93ff723 snapshot) -> fix1.jsonl
- BASE 24 battles (node sum.mjs base.jsonl): calls 137852, unseen3 42715, mismatch 25355, wantFail 22448, drafted 29693,
  cross (straight walk refused by canEnter) 190, neverArrived 3705 (died 2687, released 654, engineGone 334, engineDone 30), neverCross 79,
  holdingAtEnd 91 (0 cross), never-hold max 359.7 s (siege-train 6), shortNeed 154123 engine-s, shortMin 111845, ladders up 266/773,
  towers 5/24, rams at gate 12/24, cats firing 65/66. wins 16/24.
  'inside' (COURT/tier) metric is always 0: through-wall cases show as CROSS (e.g. flood 3 man z4.9 vs ladder z1.1; flood 4 man on way=1).
- FIX1 24 battles (93ff723) vs BASE: mismatch 25355->0, wantFail 22448->0 (unseen3 is geometric only, 22812: those are now seen),
  calls 137852->115614, drafted 29693->33403, cross 190->246 (escalade 33->97), neverCross 79->130, holdingAtEndCross 0->8,
  never 3705->5972 (died 2687->4316), shortNeed 154123->139454, shortMin 111845->95739, ladders up 266->276, towers 5->4, rams 12->10/24,
  wins 16->15. => (a)/(b) made WORSE: add the reach rule (separate commit).
- plan: in _draft skip a man whose straight walk to the engine crosses a cell step canEnter(raw) refuses (he walks straight in _crewStep).
- fix2 = fix1 + _walkClear rule in _draft (uncommitted, patch three/draft/fix2.patch, snapshot three/draft/fix2). running 24.
- FIX2 24 battles: cross 17 (probe 1 m steps vs rule 2 m), neverCross 1, holdingAtEndCross 0, shortNeed 131712, ladders up 298, towers 6, rams 8/24, wins 15.
  remaining long unarrived holds (>40 s) are not crossings: flood 1/5 ladders at wall foot, crowd; siege-train 3 tower at x=30 (275 s, also in fix1). Pre-existing kind (base max 359.7 s). left alone.
- commit 5a7a90f: reach rule (_walkClear). next: benchmark (bench.sh), checks, golden.
- bench (bench.txt; headless --json, seed 1 auto, two reps): siege-train tickAvg base 2.86/2.72, fix1 3.25/3.37, fix2 3.27/3.38;
  flood base 4.37/4.47, fix1 4.61/4.97, fix2 4.77/4.99. But time inside _draft itself (dtime.mjs, siege-train s1): base 24 ms total
  (4.2 us/call), fix1 31 ms (7.3 us), fix2 41 ms (9.6 us) of ~24-29 s step time -> the step-time rise is the battle changing
  (more attackers alive, 4108 vs 3853 left), not the scan.
- running checks crews throwdown catapults stuck door -> checks.txt
- checks (5a7a90f; checks.txt): crews PASS (edge wait 8 s, 0/488 never crewed; stranded carriers max 34 s), throw-down PASS (30/154),
  catapults PASS, door PASS, routs PASS, stuck FAIL: 1 man still 140 s (limit 120) in garrison/2. Base tree: stuck PASS (0, longest 50 s).
  Found with a debug copy (three/draft/fix2/tools/checks-dbg.js): berserker i 8006, x 122.6 y 792, group 320, not on a crew, jittering
  in place (vy +-1) from t 600 to 740. Berserkers are never drafted: this is a movement fault the changed battle happens to reach, not the draft. Open.
- maplint 8/8 pass. golden running (one worker: os.cpus patched by --import) -> golden.txt
- golden (no --update): map 6 same; 7 battles DIFFERENT (golden.txt, copied notes/golden-draft-1.txt). running benchmark preset timing.
- benchmark preset (none, seed 1, 400 s), tickAvg ms: base 3.64/3.53, fix2 3.38/3.77 (noise); tick10 base 191.5/184.6, fix2 181.4/183.1.
- DONE. commits 93ff723 (reach), 5a7a90f (walk rule). Open: stuck check FAIL (berserker jitter, garrison/2), towers/rams at gate fewer, long holds by crowding at wall foot (pre-existing kind).
- 23:17 second pass (mending skeptic's findings) started; read diff 5e3f954..HEAD.
