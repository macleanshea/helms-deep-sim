# ladderpick: _pickLadderSeg draws past the wall sections

Worktree /home/user/hd-wt/ladderpick, branch part6-ladderpick from 5e3f954. Scripts/outputs: scratchpad/three/ladderpick/.

## Read
- src/sim/sim.js `_pickLadderSeg(y, any)` (~l.1284): loop 1, 6 tries, `k = rand()*map.GATE|0`, rejects non-wall, invalid,
  breached, and (unless any) culvert or ladders+claimed>=1; score |s.y-y| + rand*120 (a second rand only for accepted k).
  Fallback (only !any): 8 tries, accepts ladders+claimed<3; returns first hit. Returns best (-1 if none).
- Callers: ladder/tower crews (sim.js ~1136, `_pickLadderSeg(aim)`), sappers (~1215, `_pickLadderSeg(y, true)` once the culvert is breached).
- map.js: segments 0..N_WALL-1 are kind 'wall' (N_WALL = L.wall.sections = 38), then ring sections N_WALL+k; GATE = N_WALL+GATE_K = 57.
  sim.js already imports N_WALL from ../map.js.
- Other `rand() * n | 0` draws in src/sim: `_randOrcInCell` (rand*ocCount, fine), `cand[(rand*found)|0]` (fine). No other draw against GATE/segs.length.

## Probe
- scratchpad/three/ladderpick/probe.mjs: replaces `_pickLadderSeg` on the instance with a counted copy (bound read from the
  tree's source: map.GATE or N_WALL). Checked faithful: first-night none seed 1 on the unfixed tree gives hash d10ab323 both
  with the copy and plain (no wrap). Counts tries, rejections for not-a-wall, loop-1 empty -> fallback, fallback fail (-1),
  raises by how many ladders the section then carries, section-seconds by ladder count, peak.
- batch.sh <tree> <out>: 8 seeds x (escalade auto, flood auto, first-night none) = 24 battles, sequential, nice 5.
- "before" tree = git archive 5e3f954 src tools into scratchpad/three/ladderpick/before (not a worktree).
- Before batch started (before.jsonl).

## Fix (uncommitted at this line)
- both draws `rand()*this.map.GATE` -> `rand()*N_WALL` (N_WALL already imported in sim.js); comment says why. Kind test kept (harmless guard).
- No doc describes the pick (grep docs/*.md README): nothing to bring in step.

## Before (5e3f954), `batch.sh before before.jsonl`, `node sum.mjs before.jsonl`
```
escalade/auto n=8 wins=8 laddersUp=31 picks=240 (+0 sapper)
  loop1 draws 1440: not-wall 494 (34.3%), other reject 449, ok 497
  loop1 empty -> fallback 27/240 (11.3%); fallback draws 39, not-wall 11 (28.2%); fallback fail k=-1 0 (0.0%); sapper fail 0/0
  raises leaving 1/2/3/4+ on section: 31/0/0/0 (2+ share 0.0%); section-seconds 1/2/3/4+: 794/0/0/0 (2+ share 0.0%); battles by peak 0/1/2/3/4+: 2/6/0/0/0
all n=24 wins=14 laddersUp=292 picks=866 (+0 sapper)
  loop1 draws 5196: not-wall 1738 (33.4%), other reject 1935, ok 1523
  loop1 empty -> fallback 194/866 (22.4%); fallback draws 317, not-wall 99 (31.2%); fallback fail k=-1 0 (0.0%); sapper fail 0/0
  raises leaving 1/2/3/4+ on section: 274/20/4/0 (2+ share 8.1%); section-seconds 1/2/3/4+: 19664/1377/544/0 (2+ share 8.9%); battles by peak 0/1/2/3/4+: 2/16/3/3/0
flood/auto n=8 wins=2 laddersUp=170 picks=513 (+0 sapper)
  loop1 draws 3078: not-wall 1043 (33.9%), other reject 1341, ok 694
  loop1 empty -> fallback 164/513 (32.0%); fallback draws 272, not-wall 86 (31.6%); fallback fail k=-1 0 (0.0%); sapper fail 0/0
  raises leaving 1/2/3/4+ on section: 152/20/4/0 (2+ share 13.6%); section-seconds 1/2/3/4+: 12710/1377/544/0 (2+ share 13.1%); battles by peak 0/1/2/3/4+: 0/2/3/3/0
first-night/none n=8 wins=4 laddersUp=91 picks=113 (+0 sapper)
  loop1 draws 678: not-wall 201 (29.6%), other reject 145, ok 332
  loop1 empty -> fallback 3/113 (2.7%); fallback draws 6, not-wall 2 (33.3%); fallback fail k=-1 0 (0.0%); sapper fail 0/0
  raises leaving 1/2/3/4+ on section: 91/0/0/0 (2+ share 0.0%); section-seconds 1/2/3/4+: 6160/0/0/0 (2+ share 0.0%); battles by peak 0/1/2/3/4+: 0/8/0/0/0
```
- sapper calls (any=true) never happened in these 24 battles (sappers go for the culvert first).
- After batch started on the worktree at 64eddda (after.jsonl).

## After (64eddda), after.jsonl
```
escalade/auto n=8 wins=8 laddersUp=8 picks=240 (+0 sapper)
  loop1 draws 1440: not-wall 0 (0.0%), other reject 695, ok 745
  loop1 empty -> fallback 11/240 (4.6%); fallback draws 13, not-wall 0 (0.0%); fallback fail k=-1 0 (0.0%); sapper fail 0/0
  raises leaving 1/2/3/4+ on section: 7/1/0/0 (2+ share 12.5%); section-seconds 1/2/3/4+: 89/5/0/0 (2+ share 5.3%); battles by peak 0/1/2/3/4+: 5/2/1/0/0
all n=24 wins=17 laddersUp=288 picks=860 (+0 sapper)
  loop1 draws 5160: not-wall 0 (0.0%), other reject 2933, ok 2227
  loop1 empty -> fallback 131/860 (15.2%); fallback draws 148, not-wall 0 (0.0%); fallback fail k=-1 0 (0.0%); sapper fail 0/0
  raises leaving 1/2/3/4+ on section: 268/23/4/0 (2+ share 9.2%); section-seconds 1/2/3/4+: 26233/2281/618/0 (2+ share 10.0%); battles by peak 0/1/2/3/4+: 5/11/6/2/0
flood/auto n=8 wins=5 laddersUp=174 picks=505 (+0 sapper)
  loop1 draws 3030: not-wall 0 (0.0%), other reject 2027, ok 1003
  loop1 empty -> fallback 120/505 (23.8%); fallback draws 135, not-wall 0 (0.0%); fallback fail k=-1 0 (0.0%); sapper fail 0/0
  raises leaving 1/2/3/4+ on section: 155/22/4/0 (2+ share 14.4%); section-seconds 1/2/3/4+: 17484/2276/618/0 (2+ share 14.2%); battles by peak 0/1/2/3/4+: 0/1/5/2/0
first-night/none n=8 wins=4 laddersUp=106 picks=115 (+0 sapper)
  loop1 draws 690: not-wall 0 (0.0%), other reject 211, ok 479
  loop1 empty -> fallback 0/115 (0.0%); fallback draws 0, not-wall 0 (—); fallback fail k=-1 0 (0.0%); sapper fail 0/0
  raises leaving 1/2/3/4+ on section: 106/0/0/0 (2+ share 0.0%); section-seconds 1/2/3/4+: 8660/0/0/0 (2+ share 0.0%); battles by peak 0/1/2/3/4+: 0/8/0/0/0
```
- Map: 38 wall sections, 35 valid, 1 culvert -> 34 the first loop can take (valid.mjs).
- Reading: not-wall rejections 33.4% -> 0%. Fallback use 22.4% -> 15.2% of picks (flood 32.0 -> 23.8, escalade 11.3 -> 4.6,
  first-night 2.7 -> 0). Fallback never failed (k=-1) before or after; sappers never called the pick (culvert first).
- Bunching NOT measurably less: raises onto a section already carrying a ladder 8.1% -> 9.2% (flood 13.6 -> 14.4);
  section-seconds with 2+ ladders 8.9% -> 10.0%; battles peaking at 2+ ladders 6 -> 8 of 24. Every battle is reseeded by
  the fix so this is a different set of battles; at this n the difference is noise. Bunching that remains comes from the
  fallback, which by design takes any section under three when six tries find no empty one (in flood most wall draws hit a
  section already claimed or laddered: 2027 of 3030).
- Outcomes moved (reseeding, not compensated): wins 14 -> 17 of 24 (flood 2 -> 5, first-night 4 -> 4, escalade 8 -> 8).
  Escalade ladders raised 31 -> 8 over 8 seeds (same 240 picks); not settled whether this is noise.
- Checks started: `node tools/checks.js throwdown crews deep intel` -> three/ladderpick/checks.txt
- checks throwdown crews deep intel: 5 of 6 passed, keep OPEN (known, marked open; run by deep), exit 0. throw-down 3/90.
- maplint 8 of 8 passed. Golden started -> three/ladderpick/golden.txt
- golden (no --update): 7 of 13 differ; map grids/terrain/lines/functions and both fortress meshes same; all 7 battle lines moved (see golden.txt). Expected: rand stream changes.
## Open
- Bunching not reduced at n=24; escalade raises 31 -> 8 unexplained (maybe picks now sit closer to the aimed stretch, more draws accepted -> tighter |s.y-aim|; not measured).
- Done; no further commits.

## Mend pass (after the skeptic's review), started 2026-11-30
- Found on the branch: c899c97 "Comment on the ladder section pick says what the two loops accept" (from an earlier, cut-off
  run of this mend step; not in these notes before now). It rewrote the comment along the reviewer's lines. Its trailer says
  "Claude Fable 5.2"; left as is (no amending).
- Review item 2 (comment overclaims): checked c899c97's wording against the code. Still loose in two places: "unclaimed"
  (the test is ladders + claimed >= 1, so also no ladder) and the fallback is skipped when `any`. Tightening in a new commit
  (comment only; rand stream untouched).
- Review item 1 (64eddda's message promises measurements on the branch): real. Cannot amend; mend = a follow-up empty
  commit whose message carries the measurements, which is what 64eddda's sentence points to.
- Review item 3 (escalade 31 -> 8 is noise): checked per battle. Seeds 1-8 before 12 0 3 3 4 0 7 2 (31), after 4 0 1 0 3 0 0 0 (8);
  reviewer's seeds 101-108 before 1 10 8 0 20 0 0 0 (39), after 0 10 4 0 0 7 10 0 (31). Pooled 16 seeds 70 -> 39, mean
  diff 1.9 per battle against a per-battle sd of about 5 (se of diff ~1.8): about one standard error. Not shown to be an effect,
  not shown to be none either. Running 16 more escalade seeds per tree (201-216) to settle it better.
- Committed 56d9620 (comment: first loop wants no ladder or claim; fallback skipped for any). Comment only.
- Committed 8461840 (empty commit carrying the measurements 64eddda promised; item 1 mended).
- Running three/ladderpick/esc.sh: escalade/auto seeds 201-216, base then fix -> esc-before.jsonl, esc-ladderpick.jsonl.
  Then golden (no --update) -> golden2.txt.
