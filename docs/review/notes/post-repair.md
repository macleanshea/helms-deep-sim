# post-repair: the readers' audit problems, repaired on the merged tree

Worktree /home/user/hd-wt/post, branch part6-post. HEAD a0c8bff at start (nine commits of the leftovers agent on 16ae7c5, tree clean).
Baseline golden: notes/golden-post.txt. My runs: notes/golden-post-repair-<n>.txt.
21 problems. Order: sim comments/small (lashed-mate-comment, transport-tries-first-use, assets-done-count-zero, tools-enum-literals-g-rout), focus-reach (changesBattles), support-refused (done by 6a1c76c: verify), UI (command bar, attackers killed, docs-2, text-1), docs (docs-1, 3..10, claude-md), mg pack, worklog (not mine to edit: report).

## lashed-mate-comment: fixed, 174cc73
- lashed.js _lashed..., the comment above `if (m >= 0 && !near && this.time - this.lashT[i] > MATE_WAIT)` reworded to what the test measures. Comment only.
## transport-tries-first-use: fixed, 5157bf1
- support.js callSupport: `tries: 0` in the transport literal; _aircraft: `const n = ++a.tries;`. `.tries` has no other reader (grep src tools index.html). Same values as before (n = 1 on the first attempt).
## assets-done-count-zero: fixed, 7708737
- assets.js loadUnitPacks: `done++; if (progress) progress(done, names.length);`. Signature unchanged.
## tools-enum-literals-g-rout: fixed, 46c9f52
- tools/checks.js imports G_ROUT from src/sim/morale.js (after the warlord.js import), play(): `gState[g] >= G_ROUT`, `gState[g] < G_ROUT`. gPin/gOrder left (no exported names). `node tools/checks.js --list` loads. `checks.js stuck` running in background -> scratchpad/post-repair-checks-stuck.txt.
Next: focus-reach-literal-not-wallreach (sim.js _fire).
