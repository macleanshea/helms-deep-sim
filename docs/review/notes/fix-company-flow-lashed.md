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
Golden run 1 (golden-company-flow-lashed-1.txt) after the non-battle commits: identical to golden-last.txt (bar the timing lines). Neutral.

## cfl-f16 (battle-changing): roll-call share clamped (ROLL_MAX = 20 m) in company.js _formDir and _formStep's gap branch
Probe: scratchpad/fcfl/probe.mjs (copy of vcfl/probe.mjs; fcfl/wt symlinks the worktree). Garrison auto seed 1 hold 1200:
 before (HEAD 1f07b4b): f73de2a6 loss 1196 s 0/497 v 5427; re-forms 71, stall dissolves 73, halted company-ticks 4624, one company re-formed 11 times, 10 companies 3+.
 after: 1515defc win 1200 s 220/497 v 3822; re-forms 3, stall dissolves 8, halted company-ticks 462, max 1 re-form per company.
headless first-night 300 --verify: ca607026 reproduced.
Golden run 2 (golden-company-flow-lashed-2.txt): 7 battles move. LARGE SHIFTS: first-night no orders loss->win (5/91); garrison auto loss->win (0 -> 220/497); three-hundred auto seed 2 win->loss (128 -> 0/309); first-night auto 28 -> 55/91. Committed (see git log), golden-last.txt overwritten with run 2.
Next: cfl-f14 (sim.js canEnter cliff step-off), probe with retreat (keep battle).

## cfl-f14: sim.js _move's rock-face exception now requires cz[c1] <= cz[c0]
Probe on the fall-back battle at HEAD 811c363 (garrison seed 1, retreat at 1 s): 6b10cc3b loss 899.5 s; 0 cliff entries, 0 shelf entries, no climb over 6.4 m from its ladder:
the leaks into rock cells are already gone (c042db4, sim-move-enters-refused-cells), so the battle no longer exercises the exception.
Direct test fcfl/f14.mjs (a horde man put in each rock cell beside open ground, walked at it 3 s): before 18 of 18 pairs > STEP up got up, 983/983 level-or-down got off; after 0 of 18 up, 983/983 down.
headless first-night 300 verify ca607026 reproduced.
Golden run 3: identical to run 2; keep battle unchanged 6b10cc3b. Committed. Next: cfl-f15 (trail overshoot).

## cfl-f15: _trailPush keeps the overshoot past TS (point set back along the heading, gTrS = over)
Stub fcfl/trail.mjs (copy of rev-cfl/trail.mjs, loads sim.js first): before, the place asked 20 m back was 22.2-25.6 m back at 3.4-6.5 m/s (80 m -> 89-104 m); after, 20.0 / 80.0 at every pace.
headless first-night 300 verify 14f97c15 reproduced.
Golden run 4: 7 move, no win/loss flip; first-night no orders 5 -> 1/91 survivors, garrison auto horde 3822 -> 4790 (+25%). Committed, golden-last updated. Next: cfl-g1 (gStallT cleared when not marching).

## cfl-g1: company.js _companies clears gStallT for a company that is not marching
probe.mjs at HEAD 2530000 saw no halted->dissolved-in-one-tick event any more (f16 made it rarer). New script fcfl/g1.mjs counts company-ticks
holding a stall clock while halted or loose: before garrison auto 16586 (20 companies), garrison none 6483, three-hundred auto 10071, first-night none 1894;
after: garrison auto 0, three-hundred auto 0 (hashes of both unchanged: 6cc27eaa, fdd04dcd). headless verify 14f97c15 reproduced.
Golden run 5: only garrison no orders hash moves (same outcome). Committed. Next: cfl-f9 (aimDirty on re-form).

## cfl-f9: company.js _companyThink sets aimDirty when a loose company re-forms
fcfl/f9.mjs (2 s after each re-form, compare the company's gAimU with a fresh _assignAims, state restored): before garrison auto 3 of 6 stale (worst 44% of the sector), garrison none 1 of 4;
after 0 of 4, 0 of 3. headless verify 14f97c15 reproduced.
Golden run 6: 5 move; LARGE SHIFT three-hundred no orders loss -> win (95/309). Committed, golden-last updated. Next: cfl-f8 (_headTarget prefilter).

## cfl-f8: lashed.js _headTarget prefilter is (sqrt(bd) + 10)^2
Stub fcfl/f8.mjs (head 105 m off, defender 99 m off and 6 m from the head, range 100): before target -1, after target 2. headless verify 14f97c15 reproduced.
Golden run 7: only garrison no orders moves (loss 996 -> 1005 s). Committed, golden-last updated. All findings done. Next: smoke.js, uicheck, maplint.
maplint: 8 of 8 passed. smoke.js (port 5420): started, t 120 s, def 501 orc 16778, no page errors; 3-battle.png looks sane.
uicheck running in background (may be waiting on /tmp/hd-browser.lock).
uicheck: exit 0, 7 PASS lines (only the last 15 lines were kept), no FAIL shown, no page errors. Task done.
