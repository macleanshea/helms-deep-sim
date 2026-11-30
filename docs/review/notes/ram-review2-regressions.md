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
