# ram-refix2: notes (agent: carry out the plan steady-wobbling-sifakis: commits A, B, C on part6-ram)
Label: scratchpad/ram/refix2/. Worktree /home/user/hd-wt/ram, start HEAD c6134b6, clean.
## Step 1: read the plan, the four notes, c6134b6.
Next: read _crewStep (engines.js ~100-131), canEnter (sim.js ~386-404), the scripts synth.mjs, cens.mjs, guard.mjs, run.mjs, summary.mjs; then edit A.
## Step 2: commit A edits (not yet committed)
- src/sim/sim.js canEnter roadway line: `&& raw !== 2` -> `&& (raw !== 2 || dz > 1.6 || dz < -1.6)`; the `raw` comment reworded (2 = also a walled side no higher than 1.6 m, either way, for a carrier in his place stepping to a cell of the engine's kind; on this map only the first cells of the two mouths).
- src/sim/engines.js _crewStep comment reworded: waiver is no higher than 1.6 m, cell of the engine's kind, names the ladders along the causeway's foot; a higher side still refused.
- node --check both: ok.
- synth (reg/synth.mjs, ladder 798 618 794.5 618 6 8 / ram 784 618 778.5 618 8 8) -> ram/refix2/synth-A.txt: (a) 0 crossings, (b) 0 crossings (c6134b6: 4 down 3.13 m, 7 up 2.04-2.64 m).
- chainA.sh running: cens flood 22 auto, three-hundred 1 none, garrison 1 none (expect 8dda3609, 5b81727f, 1d493163), then golden -> ram/golden-A.txt.
## Step 3: A verified and committed
- censA: flood 22 auto 8dda3609, garrison 1 none 1d493163, three-hundred 1 none 5b81727f = c6134b6's.
- golden-A.txt: map/mesh same; 6 of 13 differ from baseline, battle lines IDENTICAL to ram/golden-1.txt (fixer's c6134b6 run). A moves no battle.
- COMMIT A = 9b9360f.
Next: B (in-place test on the engine's level) in _crewStep.
## Step 4: B written (uncommitted in the worktree), tested in scratch copies
- B: src/sim/engines.js _crewStep: c0, ce (engine's cell), ez computed before the branch; in-place test = d2 < 20 && elev[c0] === elev[ce] && |ez| <= (way[c0] === way[ce] ? STEP : 1.6); STEP imported from config. c1's raw test reuses ce.
- Scratch trees: ram/refix2/tree-A (git archive 9b9360f), tree-B (tree-A + the B engines.js). Script ram/refix2/chk.sh <label> <tree> [flood]: synth, cens + guard on 5 battles (300 1 none, siege-train 1 none, escalade 1 none, garrison 1 auto, flood 22 auto), under.mjs (flood auto 22, first-night none 1, flood auto 6), then The Flood 1-30 with run.mjs -> out-<label>-s*.json.
- Running: chk A (no flood), then chk B with flood.
## Step 5: C written in the worktree on top of B (both uncommitted), copied to ram/refix2/tree-C
- C: _crewStep in-place branch: if canEnter refuses c1, try cx (x part alone: cell of (qx, y)), then cy (y part alone: (x, qy)), each with the same raw (2 when the cell is of the engine's way kind, else 1). Comment says why (as _move slides; keeps abreast along the edge).
- Queue: chk A -> chk B flood -> chk C flood -> tr.sh B, tr.sh C (skeptic-cure/trace.mjs on 16 Flood seeds + first-night none 1, three-hundred none 1, siege-train auto 1, escalade auto 1, garrison auto 1; outputs ram/refix2/tr/, compare with skeptic-cure *-after-* = c6134b6).
- chk.sh bug: `set -- $a` overwrote $3, so its Flood stage never runs. Added fl.sh <label> <tree> (Flood 1-30 -> out-<label>-s*.json), queued after the traces: fl C, then fl B.
## Step 6: B's census (ram/refix2/cens-B-*, guard-B-*, under-B-*, synth-B.txt; node cmp.mjs A B)
- synth B: (a) ladder under the causeway, hands on it: 0 crossings, crewPts 0 (A: 2, counted from 3.13 m above); (b) ram on the causeway, hands below: 0 crossings, crewPts 0 (A: 3 counted from below). Problem 5 closed in both.
- 5 census battles: B = A bit for bit in siege-train 1 none (f9fd02fb), escalade 1 none (b85a1086), garrison 1 auto (e5d375b3), flood 22 auto (8dda3609). three-hundred 1 none moves: 5b81727f loss 829.5 -> c496046d loss 821.5; laddersUp 41 -> 42.
  All battles: bad = wayP only (<= 1.07 m), wall/cliff/block/step 0, shove {}, intoWall 0, cliffTicks 0, overEdge 0; stand.wall 63 / endWalk 1 (300) and 247 / 2 (flood 22) as A.
- Why three-hundred moves: lv.mjs (read-only probe on tree-A; lv-A-three-hundred-1-none.txt, hash 5b81727f reproduced): 39 carrier-ticks in the whole battle within 4.47 m but failing B's test, all "ladder elev 1/0": one ladder hand (man1558, ladder e703, 633.1 s) standing inside a wall cell (239,121) by a ladder at the wall's foot, counted in place from inside the wall. B makes him walk.
- under.mjs: 0 in A and B (flood 22, 6, first-night 1).
- checks crews on tree-B: PASS, edge 8 s, 0 of 488 never crewed, median set down 12%, stranded 44 s, 0 waited a minute: same as c6134b6.
- B passes the census so far; Flood 30 for B queued after C (fl.sh).
## Step 7: C's census (cens-C-*, guard-C-*, under-C-*, synth-C.txt; node cmp.mjs A B C)
- synth C: 0/0 crossings, crewPts 0/0 (as B).
- C moves all 5 census battles (slides happen at every refusal, wall faces included, not only at the roadway): 300 1 none d655ff41 loss 840.5; siege-train 1 none 56605cd6 loss 832 (A f9fd02fb loss 864); escalade 1 none d4ceacc0 loss 595.5; garrison 1 auto e86ffa14 win 1200; flood 22 auto 3a1ac578 win 900.
- bad = wayP only (<= 1.07 m) in all; wall/cliff/block/step 0; shove {}; intoWall 0, cliff 0, overEdge 0. stand.wall (carrier-ticks in elev cells, old stair route): 300 63 -> 210, garrison 0 -> 9 (endWalk 1), flood 22 247 -> 82.
- laddersUp A -> C: 300 41 -> 41 (B 42), siege-train 13 -> 17, escalade 13 -> 13, garrison 27 -> 22, flood 22 15 -> 14. Two battles fewer: a fail on face value; one sample each of a chaotic battle, so judge with The Flood's 30 (result.laddersUp in run.mjs outputs) before deciding.
- under C: 0 in all three.
- Experiment C2 (ram/refix2/tree-C2, never in the worktree): C's slide only when the refused step crosses between road and ground (way[c1] !== way[c0]); a refusal at a wall face or rock edge stays as in B. Aim: the hug cure without moving every ladder at the wall. chk C2 running; fl C2 queued after fl B.
## Step 8: C2's census (cens-C2-*, guard-C2-*; node cmp.mjs A B C2)
- synth C2: 0/0 crossings, crewPts 0/0.
- escalade 1 none unchanged (b85a1086); the other four move: 300 81ea377c laddersUp 41 -> 40; siege-train 7f448633 13 -> 17; garrison 1 auto 12b0cb19 27 -> 20; flood 22 385fc67c 15 -> 13.
- bad = wayP only (<= 1.07); wall/cliff/block/step 0; intoWall 0, overEdge 0. flood 22: ladder carrier-ticks in wall cells 247 -> 2547, released on the walk 2 -> 10 (the old stair/drafting route, chaotic; not a move the guard allows into a wall: intoWall 0).
- ram in flood 22: C and C2 identical (inPlace 28030, walk 83; A 27612 / 223, refused 592 -> 6): the roadway slide alone does the ram's cure.
- Both C and C2 give fewer ladders raised in garrison 1 auto and flood 22 auto on single battles; decide on The Flood 30 (laddersUp per battle), still running.
## Step 9: traces (skeptic-cure/trace.mjs; 16 Flood seeds + first-night none 1, 300 none 1, siege-train auto 1, escalade auto 1, garrison auto 1; ram/refix2/tr/; eps-*.txt, turns-*.txt; "after" = skeptic's c6134b6 set, 26 battles, A gives the same hashes)
- eps (episodes over 3 s): ram shed on the causeway (lastRef step, engine and man on road): after 33 eps / 201 s in 15 battles (+1 way 10 s); B 22 / 125 s in 13 (+1 3.6 s); C none of that kind; C's ram sheds: 1 of 32.7 s and 1 of 3.5 s, both three-hundred s1 near the gate (40 m, 24 m). Ladder sheds: after 11 eps (26 battles), B 5, C 4 (35, 30, 29 s, all three-hundred s1).
- ram approach blocked:step (drafted man who cannot reach his place, old): after 2 eps 25 s; B 1 / 26 s; C 2 / 107 s (longest 59.8 s, Flood s29, under the causeway at (785,628)).
- turns of rams on the causeway's bends (mean in place 1-8 s after; worst sample): after (780,620) 7.79/6, (800,620) 7.60/6, (860,680) 7.88/7; C 8.00/8 at every bend.
## Step 10: The Flood 1-30 on C (out-C-s*.json; node ../w1/summary.mjs . C; lad.mjs)
- C: wins 15/30; ram at the gate 25/30; gate breached 11/30; carriers at their places before / 1-8 s / 10-25 s after the turn 8.00 / 8.00 / 7.89; 29/30 with 7 or more; mean time at the gate 648.88 s (base 648.7, A 651.0).
  A (= c6134b6 out-after): 15, 27, 13, 8.00 / 8.00 / 7.46, 651.02 s. 27 of the 30 C battles are 8.00 exactly at 10-25 s; the other three (s6 7.60, s11 5.40, s29 7.60) are crews shot down on the causeway (escort counts in ramNear fall 447 -> 0 at 600-628 s in s11; ramLog empty), as A's s6, s12, s20 (A had none at 8.00 exactly).
- laddersUp, The Flood 30: before 21.93 (least 13), A 22.53 (least 10), C 22.93 (least 11). Per battle C vs A is chaotic both ways; the mean is not lower. Single-battle drops in garrison 1 auto (27 -> 22) and flood 22 (15 -> 14) read as chaos (same seeds' Flood: s22 15 -> 14 in the 30 too).
- C2 dropped as unneeded (its Flood 30 cancelled): C does the job and is the plan's change.
Next: checks crews on tree-C; then commit B (engines.js from tree-B), golden; commit C, golden; final checks.
## Step 11: checks crews (from the scratch trees)
- C: PASS; edge 8 s, 0 of 488 never crewed, median set down 14% (A/B 12%); longest a carrier stood by an engine that could not move 51 s (A/B 44 s); waited a minute or more 0.
- C2: PASS; 8 s, 0/488, 15%, 51 s, 0. C2 shifts these the same way though it slides only at the roadway, so read as the battles' chaos, not a wall-face effect. Keep C.
- Worktree: engines.js with B+C saved to ram/refix2/engines-C.js; tree-B's engines.js put back for commit B.
- COMMIT B = 47059d8 (golden-B.txt: moves garrison none 1 -> 04979c7c loss 1124 s, three-hundred none 1 -> c496046d loss 821.5 s; map/mesh same). engines-C.js back in the worktree for C.
- COMMIT C = 2c8afc2 (golden-C.txt = head; 6 of 13 differ from baseline; vs B moves first-night none, garrison none/auto, three-hundred none 1 and auto 2 (win -> loss at 833 s; baseline was a loss at 824.5 s)).
## Step 12: head 2c8afc2 checks
- headless --preset garrison --max 300 --policy auto --verify --quiet: deterministic, hash 5e753be5 reproduced (head-verify.txt).
- maplint 8 of 8 passed. checks crews 2 of 2 (8 s, 0/488, 14%, 51 s, 0 a minute) = tree-C's.
- smoke (scratchpad/smoke.js, port 5480) -> ram/smoke2/: no page errors; 3-battle.png looked at: battle at 02:00, wave 1 ladder assault, HUD, minimap, command bar drawn normally.
- Running now: Flood 1-30 on tree-B (the before for C's message, which used A's numbers), then seeds 1, 11, 22 at the head path to confirm = out-C.
## Step 13: B's Flood 30 and the head
- out-B (tree-B, Flood 1-30): totals = A's exactly (wins 15, ram at gate 27, breached 13, 8.00/8.00/7.46, 651.02 s, ladders 22.53); only seed 14 differs in hash (87cbc5fb -> 59203558). So C's message "before" numbers (taken from A) hold for B.
- Head path run.mjs seeds 1, 11, 22 = out-C hashes (e5e219b4, 10b58310, 3a1ac578): the Flood 30 of tree-C is the head's.
- DONE: head 2c8afc2 = c6134b6 + A 9b9360f + B 47059d8 + C 2c8afc2. Worktree clean. Nothing left running.
