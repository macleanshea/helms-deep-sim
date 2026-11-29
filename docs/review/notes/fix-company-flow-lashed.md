# fix-company-flow-lashed: running notes

Worktree /home/user/hd-wt/sim, branch part6-sim. List: node scratchpad/fixlist.js company-flow-lashed (22 findings; copy in notes/fixlist-company-flow-lashed.txt).

## Step 1: read the list and the earlier commits
HEAD at start: 12707c3 (16 commits after cb4870c by sim-setup-move and sim-orc agents).
Next: read fix-sim-orc.md / fix-sim-setup-move.md tails, golden-last.txt, then the non-battle findings.

## Step 2 (second thread, carrying on)
First thread committed bfe820f (cfl-f1: DOOR_COST exported from sim.js, warlord.js field solve uses it). Then stopped.
Working copy clean. Now doing the remaining non-battle findings.
Already fixed by earlier agents (report as fixed with those commits): cfl-f4 (a006cbe), cfl-s1 (4d29197), cfl-f7 grid part + lashed yy bound (3e1884d), cfl-f6 state part in company.js/lashed.js (3e1884d), cfl-f1 lashed.js WIRE_COST (3e1884d) + bfe820f.
- cfl-f2: 0ee1ae0 (warlord.js exports F_POST/F_POSTG/F_RING; lashed.js imports; sim.js `> F_POST`). Note: importing lashed.js or warlord.js before sim.js already failed before this (TDZ on Object.assign); nobody does.
- cfl-f6: sim.js gForm literals -> F_MARCH/F_LOOSE/F_STAND (commit after 0ee1ae0).
- cfl-x1: DX/DY/LASHED_COST unexported.
Next: f3, f5, f7 MAXG, f10, f11, f12, f13, comments f17/d1/d2; then golden run 1.
Committed (non-battle): cfl-f6 sim.js names; cfl-x1 1ce38d3; cfl-f3+f10 6465220; d1+d2+f17 comments 93ded57 (doc file left to docs team); f11 eeba74d; f5 9fd165a; f12 fcff4e3; f13 1bebc37; f7 MAXG (next commit).
Next: golden run 1 (golden-company-flow-lashed-1.txt), compare with golden-last.txt.
