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
