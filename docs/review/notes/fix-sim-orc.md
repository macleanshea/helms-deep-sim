# fix-sim-orc: running notes (worktree /home/user/hd-wt/sim, branch part6-sim)

## Start
HEAD 4604b6b (11 commits by the sim-setup-move agent after cb4870c). Fix list saved: notes/fixlist-sim-orc.txt (9 findings). Scratch dir: scratchpad/so.
golden-last.txt = golden run 7 of sim-setup-move (HEAD 4604b6b): the reference for "identical".
Plan:
 1 sim-ladder-stacked-head-cell: looks already fixed by d0ea24a (_unlink hand-over, id sim-unlink-leaves-second-ladder-unregistered). Verify with a micro-test, report with that commit.
 2 sim-pickladderseg-stale-gate-bound: SKIP (rule 3: owner decides the section pick).
 9 sim-tower-stuck-alert-wording: SKIP (rule 3: alert wording is the app team's).
 Neutral first: 5 (uncrewed remnants) + 6 (gShield at the foot), 7 (small dead bits), 8 (SEC_RING). Then one golden run.
 Battle-changing: 3 (tower survivors' group), 4 (tower at the foot never spills), one at a time.

## Before any change (HEAD 4604b6b): the checker's micro-tests pointed at the worktree (scratchpad/so/stack.mjs, so/tower.mjs)
 stack.mjs: after killing the second ladder: first alive, S_DONE, ladderAt = first, lad 1, _startClimb true
   => sim-ladder-stacked-head-cell is ALREADY FIXED by d0ea24a (_unlink hand-over; uses role R.LADDER/R.TOWER, scans all units). Report with d0ea24a.
 tower.mjs: tower 1 m from its dock, no crew: 50 aboard at t = 100 (finding 4 reproduces); tower 12 m short: 'Siege tower abandoned' at 40.0.
            rocket kill: 25 survivors in group 1 = miscGroup[ORC], exempt 1 (finding 3 reproduces).
Next: neutral commits 5+6, 7, 8.
