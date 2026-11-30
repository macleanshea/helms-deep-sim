# Review of the sim worktree for regressions (/home/user/hd-wt/sim, branch part6-sim, cb4870c..HEAD = 88 commits, HEAD f31bf77)

Task: review only, change nothing. Lens: regressions in each commit.

## Step 1 (started)
- Listed the 88 commits. Plan: run golden --quick and the determinism check in the background, read every diff in order (oldest first), note doubts, settle each with a script.

## Step 2: runs at HEAD f31bf77
- `node tools/golden.js --quick`: all 6 map/mesh lines identical to docs/baseline/golden.json (map.js was touched by 48cd76e, 7822934, e6b50f7: no hash moved).
- `node tools/headless.js --preset garrison --max 300 --policy auto --verify --quiet`: "deterministic: hash 5e753be5 reproduced".
- Full golden at HEAD (output kept in notes/golden-review-sim-regressions.txt): the 7 battle lines differ from golden.json (expected, battle-changing fixes) and are IDENTICAL to notes/golden-last.txt. So golden-last.txt is the state of HEAD.
  first-night none: loss 546.5 0/91 v 2431 -> win 600 19/91 v 2268 (FLIP); first-night auto: win 64/91 v 1537 -> win 80/91 v 1415;
  garrison none: loss 1073.5 -> loss 1056.5 (7585 -> 7944 orcs left); garrison auto: win 220/497 v 5427 -> win 211/497 v 3885;
  three-hundred none: loss 774 -> loss 840; three-hundred auto s2: loss 764 -> loss 824.5; benchmark 400 s: 23663 -> 23317.
- Diffs of all 88 commits dumped to scratchpad/revsim/cNN-<hash>.diff (oldest first). Reading in order.

## Step 3: reading, commits 1-16 (sim-setup-move, sim-orc)
- 1581522, cb86dbd, 0fc71d1, 9b374db, 3e1884d: read; no regression seen yet (to settle: propAt readers outside sim.js; mineProps vs clearing mines by blast).
- c042db4 (_move): read whole function. No defect established.
- ca0c33f (carrier not snapped into wall): to settle: does a ram/tower crew still keep up on the causeway.
- 3a859a8 (_wallHead): callers updated in lashed.js, platoon.js, sim.js; no other "half - 1.6" left in src/tools.
- 4604b6b (freed list): _buildAux callers: step (tick%5==1, followed by _buildGrids) and _startMorale. OK.
- a006cbe: to settle: is a ladder's group always exempt (gShield test dropped).
