# fix-sim-def-fire notes
Worktree /home/user/hd-wt/sim, branch part6-sim. Started at HEAD a87cb89 (81 commits past cb4870c).
Step 1: saved fixlist to notes/fixlist-sim-def-fire.txt; reading findings.
- hash-coverage-doc: reworded hash() doc comment in src/sim/sim.js. Commit 39f0506. Golden run 1 to follow (expect identical to golden-last.txt).
  golden run 1 (notes/golden-sim-def-fire-1.txt): every 'now' line identical to golden-last.txt (7 of 13 differ from baseline, as earlier agents left it). Neutral confirmed.
- Repro scripts copied to scratchpad/fsdf/*.mjs with imports pointed at the worktree. Added fsdf/focusnear.mjs (held infantry + circle on the horde in reach).
- focus-lifts-hold-everywhere: before fix, fsdf/focus.mjs: none 0 shots, focus far away 4001 shots (defect reproduced).
