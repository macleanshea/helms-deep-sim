# refix-sim: second pass over the reviewers' problems with part6-sim's commits

Worktree /home/user/hd-wt/sim, branch part6-sim, HEAD f31bf77 at start. Last golden run: notes/golden-last.txt (7 of 13 differ from the recorded golden.json, all from earlier battle-changing fixes).
Ten problems on the list. Step 1: read each in the code, and see what part6-app / part6-tools changed on the same lines (git diff cb4870c..part6-app).

## State of the other branches (read-only), 30 Nov
- part6-app 47682eb, part6-tools 37bdfd7, part6-render aa13f55; refix-app.md and refix-tools.md both end with DONE, so those heads should stand.
- `git merge-tree --write-tree --name-only part6-sim <b>` is clean for all three at f31bf77. The app agent's REG-APP-2 was "the merge with part6-sim conflicts", repaired on its side: a clean merge is something this pass must keep. Rule for me: try every change with `git merge-tree --write-tree --name-only $(git stash create) <branch>` before committing; a change that makes a conflict is not committed here but written as a patch against the merged tree for the coordinator.
- Lines part6-app changed that my list touches: config.js SUPPORT air row (desc), sim.js `this.support[k] = {...}` (it removed max:), warlord.js 'Whole horde attacking' alert (holds AP.centre). So support-dead-fields rest, support-drag-dead and X2 cannot be made here without a conflict (same finding as fix-data-tables.md:24,61).
Next: cfl-f17 doc line; tools/checks.js:95; hud strength (ui.js); then the three after-merge items as a tested patch; lanes note in docs/worklog.md; F11 facts; full checks at HEAD (keep).
