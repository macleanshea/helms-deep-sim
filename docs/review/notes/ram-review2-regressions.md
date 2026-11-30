# ram-review2-regressions: skeptic, lens = regressions per commit (part6-ram: c6134b6, 9b9360f A, 47059d8 B, 2c8afc2 C)
Label/dir: scratchpad/ram/rev2reg/. Nothing edited under /home/user.
## Step 1: read plan, refix2 notes, the three commits' diffs and _crewStep/canEnter.
- Before tree /home/user/helms-deep-sim (61498bf): src/sim identical to f966b34; tools/golden.js adds escalade/siege-train/flood auto; checks.js room limit 5->6. Not part of the ram branch.
- Exported scratch trees rev2reg/t0 (c6134b6), tA, tB, tC (2c8afc2 = head src, diff -r clean).
- CELL 4 m; in-place step <= 0.35*4.47 = 1.56 m, so c1, cx, cy are neighbors of c0 (canEnter's KDIR door branch valid).
- Reading B: level test uses elev (orc grid) like canEnter(orc=true); only uruk/troll carry (draft), so elev is the right grid.
- Reading C: slide order x then y; if c1 differs only in y, cx===c0 so x part taken (y refused) - correct; if only in x, cy===c0, y part taken. Each partial step through canEnter with same raw rule.
Next: write mycens.mjs (census: into wall/cliff/door/over STEP/way side over cap; level-counted; stand-still 60 s while engine moves; laddersUp; NaN).
## Step 2: mycens.mjs written (rev2reg/mycens.mjs); chain1.sh running in background (rev2reg/cens/<tree>-<preset>-<seed>-<pol>.txt; lock rev2reg/battle.lock):
  trees C(head), before, B, A for 6 presets (first-night, garrison, three-hundred, escalade, siege-train, flood) x none/auto x seeds 1,2; then c6134b6 seed 1.
## Step 3: constructed cases (reg/synth.mjs; rev2reg/synth-all.txt)
- c6134b6: ladder 4 crossings 3.13 m (crewPts 4), ram 7 crossings to 2.64 m (crewPts 7).  REPRODUCED problem 1.
- A: 0 / 0 crossings; crewPts 2 (ladder, from 3.13 m above) and 3 (ram, from below). Identical to before tree (/home/user/helms-deep-sim) output line for line.
- B, C: 0 / 0 crossings; crewPts 0 / 0, engine does not move. Matches B's message ("counted 2 -> 0", "3 -> 0").
## Step 4: message checks (reading)
- golden-A/B/C.txt (ram/) battle lines match the "Golden battles that move" lines in B's and C's messages. A: battle lines = golden-1 (c6134b6).
- cellz.mjs: (196,149) z 0.7487 road, (197,149) z -0.4954 ground: dz 1.244 m. A's message says "1.25 m"; it is 1.24 m (reviewer's note said 1.24). Nit.
- survey.mjs (rev2reg): 8-neighbor road/ground pairs, both elev 0, 0.9<|dz|<=3.3: 76 (A's message: 81); <=1.6: 30 (msg 30); max 1.559 (msg 1.56); the 30 all at road cells (193-196,148-151) and (267-268,154-156): the two mouths. Claim holds; the 81 differs from my count (counting rule), immaterial.
- chain2.sh started: fuzz C and before (12 battles each, reg/fuzzc.mjs), headless --verify (flood 22 auto, siege-train 1 none 700, three-hundred 2 auto) at head, checks crews head/before, maplint head, benchmark timing 3x alternated.
## Step 5: census seed 1, head (C) and before (rev2reg/cens/, node sum.mjs)
- Head C, 12 battles (6 presets x none/auto): cliff/door/block/step/wayOver (>1.6 m) moves in _crewStep: 0 everywhere. In-place roadway crossings 0.9-1.6 m (wayP): 2-21 a battle, wayMax 1.22 m (garrison 1 none ladder), else <= 1.07. lvl (counted while off the engine's level): 0 everywhere. still60 (stood >= 60 s while engine moved > 4 m): 0. NaN 0, exceptions 0. wallInW 1 (garrison 1 auto, walking branch = _move, old path).
- Hashes = golden-C lines and refix2 (garrison 1 auto e86ffa14, garrison 1 none c4adee9e, 300 1 none d655ff41, first-night none f99ba827/auto 9b53f207, siege-train 1 none 56605cd6, escalade 1 none d4ceacc0, flood 1 auto e5e219b4). Reproducible.
- Ladders raised (laddersUp) C for 300/siege/escalade none, garrison auto = 41, 17, 13, 22: = C's message.
- Before tree (61498bf = f966b34 src): lvl violations exist: ram counted from up to 11.77 m (first-night none 96 ticks, garrison auto 252, siege auto 174, 300 auto 129) and ladders (300 none 254 ticks to 7.9 m; escalade auto 156 elev). B removes an existing fault. wallInW (walking) before 4, 0, 1, 1, 8 battles; head 1.
- laddersUp before -> head (seed 1; esc a/n, fn a/n, flood a/n, garr a/n, siege a/n, 300 a/n): 12/12, 6/16, 20/11, 27/15, 13/16, 26/48 -> 0/13, 4/14, 24/20, 22/14, 10/17, 38/41. Sum 222 -> 217. Mixed both ways (escalade auto 12 -> 0 was already in c6134b6, judged a moved battle by ram-review-cure Step 9).
- fuzz C (12 battles, rev2reg/fuzz-C.txt): no exception, no NaN/viol other than orcGroundLevelInWallCell (old invariant, also in fuzz-after of c6134b6); crew bad only way <= 1.07; stand.wall 5525 in three-hundred 2 (c6134b6 fuzz-after: 2530) and 420 flood 6. Compare with fuzz-before when done.
## Step 6: B seed 1 census, fuzz before, verify
- B seed 1 (5 so far): lvl 0, no cliff/door/step/wayOver; hashes = golden-B (garrison 1 none 04979c7c loss 1124, 300 1 none c496046d loss 821.5; first-night none d69ec310 = c6134b6's), laddersUp 300 none 42, garrison auto 27 (= B's message). garrison 1 none laddersUp 40 (C 14, before 15): single-battle chaos.
- headless --verify at head: flood 22 auto 3a1ac578 reproduced; siege-train 1 none 700 s 476cf424 reproduced; three-hundred 2 auto ee3eb5d8 reproduced (loss at 833 s = C's message line).
- fuzz before (12 battles): no exceptions. orcGroundLevelInWallCell sum before 73, C 95 (c6134b6 fuzz-after 106). crew stand.wall: three-hundred 2: before 1157, c6134b6 2530, C 5525.
- wallstand.mjs (patches prototype, runs fuzzc): three-hundred 2 420 s random orders. C (hash 1d580498 = fuzz-C): entries into wall cells 23, ALL in the walking branch (_move), 0 in place, 0 by shove; 5525 ticks in, 0 counted. Before: 8 entries, all walking, same cells (241,119)->(240,119) and (243,138)->(242,138); 1157 ticks, 33 counted. Same old path (drafted/walking carriers taken through the wall by _move), more often in this battle; not a move B or C makes.
