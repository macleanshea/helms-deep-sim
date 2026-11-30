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
