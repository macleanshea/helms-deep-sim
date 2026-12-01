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
## Step 7: checks, maplint, timing (rev2reg/)
- checks crews head: PASS 2/2: edge 8 s, 0/488 never crewed, median set down 14%, longest stood 51 s, 0 a minute. Before tree: PASS, 8 s, 0/488, 10%, 44 s, 0. (refix2: A/B 12%, 44 s.) C's message figures reproduce.
- maplint head: 8 of 8 passed.
- benchmark 400 s, alternated x3 (load 4.1-4.9 from other agents, noisy): before avg 4.05/4.22/4.26 ms a step; head 4.17/3.80/3.93. Same hash 25ef0340. No slowdown.
- (walled cells (241,119),(243,138) are STAIR cells z 12/10.9 inside the fortress -> wall cells (240,119),(242,138): men inside the fortress drafted through the wall by a ladder outside: the old fault.)
- chain3 queued: refix2/lv.mjs (carriers within 4.47 m failing B's level test) on tB and tC: garrison 1 auto, flood 1 auto, three-hundred 1 auto -- to see if C's slide puts men off the level more often (possible cause of set-down 12->14%).
- before seed 2 census skipped (marked SKIPPED), A seed 2 skipped: time.
## Step 8: lv probe and message bases
- lv.mjs (refix2) on tB and tC, garrison/flood/three-hundred seed 1 auto: 0 carrier-ticks within 4.47 m that fail B's level test, in both. C's slide does not put men off the level; the set-down 12->14% is not from that path (consistent with chaos).
- C's message mixes bases: "33 in 26 battles -> 0 in 21" and bends "7.79, 7.60, 7.88" are c6134b6's trace set (eps-after/turns-after), not its parent B (eps-B: 22 ram sheds/125 s in 21 battles; turns-B 7.78/7.58/7.89). Also C's trace has 2 ram sheds (32.7 s lastRef none, 3.5 s step engine-on-road man-off-road) in three-hundred s1 near the gate (24-40 m). Small; low.
- chain4 (c6134b6 seed 1 census) and chain5 (flood 22 auto on A, c6, B) queued.
## Step 9: A vs c6134b6, seed 1, 12 battles (cens/A-*, cens/c6-*)
- All 12 hashes and laddersUp identical (e.g. garrison none 1d493163, 300 none 5b81727f, garrison auto e5d375b3). A moves no battle: CONFIRMED. wayOver (>1.6 m) never occurs in these real battles in c6134b6 either: A's cap only bites in constructed cases.
- B vs A seed 1: B moves only garrison 1 none (1d493163 -> 04979c7c) and 300 1 none (5b81727f -> c496046d); the other 10 identical. = B's message.
- Problem 5 in a real battle: A/c6134b6 garrison 1 none: ram e2358, man3449 counted 37 ticks (t1037.4-1041) from c(214,167) z 0.09 ground while the ram is at c(212,168) z 10.46 on the causeway (10.37 m below). Plus 300 1 none: 39 ticks 'elev' (ladder hand in a wall cell, as refix2 found). B's message names only the three-hundred ladder hand ("In real battles it is rare: ... 39 carrier-ticks"), not the garrison ram case, which is the problem-5 case and one of the two golden battles B moves. Message flaw, low.
- chain6 queued: checks crews on tB.
- checks crews tB: PASS, 8 s, 0/488, 12%, 44 s, 0 (= B's message). flood 22 auto: A = c6 = B = 8dda3609, laddersUp 15.
## Step 10: head C seed 2, 12 battles: clean. No cliff/door/block/step/wayOver; wayP up to 1.22 m (300 2 auto); lvl 0; still60 0; NaN 0; no exception; wallInW 2 and 4 (walking branch). 300 2 auto ee3eb5d8 = golden-C line.
## Step 11: ladders raised per battle, 24 battles (6 presets x none/auto x seeds 1,2)
- table (before / c6 / A / B / C), seed 1 sums: 222 / 239 / 239 / 240 / 217; seed 2 (B, C only): 213 / 164. B -> C over 24 battles 453 -> 381 (-16%): 9 battles fewer (garrison 1 none 40->14, garrison 2 auto 41->24, 300 2 auto 32->17, siege 2 none 19->9 ...), 4 more (300 1 auto 27->38, siege 1 none 13->17, esc 2 auto 0->3, siege 2 auto 3->6), 11 equal.
- Against the before tree (seed 1): C 217 vs 222. Not lower than before.
- Mechanism check: share of ladder carrier-ticks NOT counted (in place): B 3.95% / 4.22% (s1/s2), C 3.87% / 4.25%: unchanged; ram 1.78/2.27 -> 1.78/1.63. C does not shed ladder hands more. The drop vs B is in which battles happen (refix2's Flood 30: 22.53 -> 22.93, no drop).
- chain7 started: garrison, three-hundred, siege-train auto, seeds 3-6, B and C (24 battles) to widen the ladders sample off The Flood.
## Step 12: wider ladder sample (chain7: garrison, three-hundred, siege-train auto, seeds 3-6, B vs C)
- laddersUp sum B 222 -> C 290; C more in 7, fewer in 5. With step 11: 36 battles B 675, C 671. The seed 1-2 drop was the battles' chaos. No ladder regression.
- These 12 C battles: census clean (no cliff/door/block/step/wayOver, lvl 0, still60 0, no NaN, no exception; wallInW 1-4 walking branch).
## Verdict
- 9b9360f (A): sound, small message flaw ("1.25 m" is 1.244 m; my count of opened pairs 76 vs "81", the 30 and 1.56 m hold). Moves no battle: 13 battles hash-identical to c6134b6. Constructed cases 0/0.
- 47059d8 (B): sound, small message flaw: names only the three-hundred ladder hand as the real-battle case; garrison 1 none has a ram hand counted 37 ticks from 10.37 m under the causeway in A (the problem-5 case), one of the two golden battles B moves. Census/lvl/checks crews reproduce.
- 2c8afc2 (C): sound, small message flaw: the trace figures (33 ram sheds in 26 battles, bends 7.79/7.60/7.88) are c6134b6's, not B's (22 in 21; 7.78/7.58/7.89); C still has 2 ram sheds near the gate in three-hundred s1 (32.7 s, 3.5 s). "none over 1.07 m" holds for its five named battles; head reaches 1.22 m in garrison 1 none and 300 2 auto (under the 1.6 m cap). In-place comment "he stays beside it" is now a slide.
- Merge up to 2c8afc2.
