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

## Neutral commits (CHANGES BATTLES: no)
 a006cbe sim-orc-uncrewed-engine-remnants + sim-ladder-foot-gshield-never-true: sim.js _orc (ladder/tower, ram, catapult cases) and lashed.js _ringLadder.
   All `crewed &&` / `crewed ?` in those cases gone, ram's uruk spawn + linkT writes gone, 9 s timer -> 40, foot check is `if (speed <= 0)`,
   _ringLadder(i, d, k, speed) (its only caller passes four). `crewed` stays for the S_WAIT, rout, speed and order lines at the top of _orc.
   Checked: config.js all four engines have crew; nothing in src or tools removes it; linkT is read nowhere outside sim.js/engines.js; engine groups
   exempt (sim.js newGroup(... d.sz > 0 ...)), warlord _wlShields zeroes gShield for exempt groups. Catapult reload keeps `* (need / min)`.
 4d29197 sim-orc-small-dead-bits: `this.target[i] = -1;` in the archer case; `if (st === S_DONE) return;` deleted from the rout branch. (Third part,
   the sixth argument to _ringLadder, went in a006cbe.)
 (next commit) sim-ladder-sec-ring-magic: warlord.js `export const SEC_RING`, sim.js imports it, `(fsec === SEC_RING || fsec === 3)`. Both import orders load.
Next: full golden run 1 (must equal golden-last.txt), then finding 3 (kill: tower survivors' group), then finding 4.

## Neutral commits (CHANGES BATTLES: no)
 a006cbe sim-orc-uncrewed-engine-remnants + sim-ladder-foot-gshield-never-true: sim.js _orc (ladder/tower, ram, catapult cases) and lashed.js _ringLadder.
   All `crewed &&` / `crewed ?` in those cases gone, ram's uruk spawn + linkT writes gone, 9 s timer -> 40, foot check is `if (speed <= 0)`,
   _ringLadder(i, d, k, speed) (its only caller passes four). `crewed` stays for the S_WAIT, rout, speed and order lines at the top of _orc.
   Checked: config.js all four engines have crew; nothing in src or tools removes it; linkT is read nowhere outside sim.js/engines.js; engine groups
   exempt (sim.js newGroup(... d.sz > 0 ...)), warlord _wlShields zeroes gShield for exempt groups. Catapult reload keeps `* (need / min)`.
 4d29197 sim-orc-small-dead-bits: `this.target[i] = -1;` in the archer case; `if (st === S_DONE) return;` deleted from the rout branch. (Third part,
   the sixth argument to _ringLadder, went in a006cbe.)
 (commit after 4d29197) sim-ladder-sec-ring-magic: warlord.js `export const SEC_RING`, sim.js imports it, `(fsec === SEC_RING || fsec === 3)`.
   Importing sim.js first loads. Importing warlord.js first fails ("Cannot access 'warlordMethods' before initialization") before AND after this
   change (the cycle sim.js <-> warlord.js); nothing imports warlord.js but sim.js, so no entry point starts there.
Next: full golden run 1 (must equal golden-last.txt), then finding 3 (kill: tower survivors' group), then finding 4.

## Golden run 1 (HEAD b56d269, the four neutral findings): notes/golden-sim-orc-1.txt
 Every line identical to golden-last.txt (run 7 of sim-setup-move): hashes 24bec815, af1ed8dc, 47fce2eb, 8bbaf082, e0875f25, 5bd6cfcd, 2aafa1eb; map and mesh lines "same".
Next: finding 3 (sim-tower-survivors-exempt-group), in kill.

## Finding 3 sim-tower-survivors-exempt-group: fix made (uncommitted while being measured)
 sim.js kill(): `let tg = this.target[i]; if (tg < 0 && out > 0) { tg = this.newGroup(ORC); this.gType[tg] = U.uruk; }` in place of the miscGroup fallback.
 Cure (so/tower.mjs, part C added): rocket kill: 25 survivors in a new group, exempt 0, gType uruk, gN0 25, force -1, morale 100; miscGroup[ORC] gAlive 0;
   silent kill (the "stuck" branch): 50 in a new group; one aboard + rocket (out 0): no group made; spilled then killed: no second group.
 headless first-night 300 auto --verify: b05a942a reproduced (unchanged: no tower dies there).
 Golden run 2 (notes/golden-sim-orc-2.txt) against run 1: three battles moved, four identical.
   garrison none:  loss 1074.5 s, 0/497 v 8015 -> loss 1091 s, 0/497 v 7789
   garrison auto:  win 1200 s, 192/497 v 4930 -> LOSS 1196 s, 0/497 v 5427   (FLIP: large shift)
   benchmark 400 s: 965 v 23639 -> 965 v 23583
 Seeds 1-6 garrison auto with the fix (so/sweep-fix3-garrison.txt): loss 1196 s; win 227; win 10; win 242; win 118; win 133  (5 of 6)
   before (sim-setup-move's record at 4604b6b, same battles as b56d269): 192, 56, 253, 271, 208, 108 (6 of 6)
 Tools: so/one.mjs (one battle via runBattle), so/sweep.sh <worktree> <tag> <preset> <seeds>. Base copy for comparisons: so/at-b56d269 (git archive).
Next: seeds 7-12 on base and fix to see whether the shift is a re-roll or a lean; then commit with the numbers.
