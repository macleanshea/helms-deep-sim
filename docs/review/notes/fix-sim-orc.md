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

## Finding 3 COMMITTED (see git log: "The survivors of a siege tower destroyed or stuck ..."); golden-last.txt = golden-sim-orc-2.txt
 Seeds 7-12 garrison auto (so/sweep-base-garrison.txt = b56d269; so/sweep-fix3b-garrison.txt = fix):
   base: win 4; loss 1085.5 s; loss 1190 s; win 162; win 164; loss 1135 s   (3 of 6)
   fix:  loss 1183 s; win 12; win 200; win 307; win 297; win 192            (5 of 6)
 Twelve seeds: base 9 wins, mean 118 of 497 left; fix 10 wins, mean 145 left. => the golden's flip (seed 1: win 192 -> loss at 1196 s) is a re-roll,
 not a lean toward the horde. LARGE SHIFT to report: garrison/auto/1 flips win -> loss.
Next: finding 4 (sim-tower-foot-no-spill): the l < 2.5 wait in the ladder/tower case of _orc.

## Finding 4 sim-tower-foot-no-spill: fix made (uncommitted while being checked)
 sim.js _orc ladder/tower case, the `l < 2.5` block: `if (speed > 0) { ...S_ACT...; return; }` then `this.vx[i] = this.vy[i] = 0; if (!tower) return;`
 so a tower set down at the foot falls through to the tower block's existing "cannot get forward" check (40 s without 1.5 m of movement and
 speed <= 0 -> 'Siege tower abandoned' + _towerSpill). Chosen over the checker's second copy of the alert call so the string stays in ONE place
 (the app team is rewording it: a second copy here would have merged cleanly and kept the old wording). Same effect: spill 40 s after it stopped.
 Cure (so/foot.mjs <worktree>): base b56d269: tower A (1 m from its dock, no crew) 50 aboard, emptied never; worktree: emptied at 40.0, alert
 'Siege tower abandoned' at the tower; tower B (12 m short) emptied at 40.0 in both.
Next: headless verify, golden run 3 against run 2, commit.

## Finding 4 COMMITTED ("A siege tower left without a crew at the foot of the wall ..."). golden-last.txt = golden-sim-orc-3.txt
 headless first-night 300 auto --verify: b05a942a reproduced. Golden run 3: identical to run 2 on every line.
 Skipped by rule 3: sim-pickladderseg-stale-gate-bound (owner decides the section pick), sim-tower-stuck-alert-wording (app team's strings).
 Merge note for the coordinator: the two tower alert strings ('Siege tower abandoned', 'Siege tower stuck ...') sit on lines next to ones changed in
 a006cbe (`(crewed ? 40 : 9)` -> 40, `crewed &&` dropped): the app team's rewording of them will meet a textual conflict there.
Next: rule 7: maplint, smoke test, uicheck; then a final look at git status.

## Rule 7 at HEAD 12707c3
 maplint: 8 of 8 passed.
 smoke test started 20:57 as a background command (output so/smoke.txt, screenshots scratchpad/smoke-sim): waiting in the queue for /tmp/hd-browser.lock
 (three other waiters). uicheck to follow it (output so/uicheck.txt). Meanwhile: tools/checks.js subset (crews throwdown alerts) -> so/checks.txt.
 tools/checks.js crews throwdown alerts (so/checks.txt, 4 min): 4 of 4 passed. crews: longest wait at the edge 8 s, 0 of 488 never crewed, stranded
 carriers longest 45 s (limit 120); throw-down 5 of 110 raised (5%); alerts: 8 banners in a minute (limit 8), 15 repeats (limit 25).
 smoke (so/smoke.txt, ran 21:12): {"started":true,"t":120.2,"def":501,"orc":16819}; "no page errors"; screenshots 2-setup.png and 3-battle.png
 looked at: setup panels, map labels and the battle at 02:00 (shield walls, tracers, HUD, minimap) all sane.
 uicheck started 21:14 as a background command (so/uicheck.txt): waiting for the browser lock.
 tools/checks.js stuck (so/checks-stuck.txt), for information: fails as it did before this agent's commits (sim-setup-move's notes: 6 men, longest 180 s
 against a 120 s limit, cause in formation/separation, not on this list). Figures now: see the grep below in the notes' next line.
8:FAIL  stuck: foot soldiers with a clear way and room to move who stood still a minute or more: 6 across the battles (limit 150); the longest 140 s (limit 120)
 uicheck (so/uicheck.txt, finished 21:47): 9 of 9 PASS, "no errors on the page: none", exit 0.

## DONE. HEAD 12707c3, 5 commits by this agent on part6-sim after 4604b6b. Worktree clean. golden-last.txt = golden-sim-orc-3.txt (HEAD).
 fixed: sim-ladder-stacked-head-cell (already, d0ea24a), sim-orc-uncrewed-engine-remnants + sim-ladder-foot-gshield-never-true (a006cbe),
        sim-orc-small-dead-bits (4d29197, third part in a006cbe), sim-ladder-sec-ring-magic (b56d269), sim-tower-survivors-exempt-group (430e885),
        sim-tower-foot-no-spill (12707c3).
 skipped: sim-pickladderseg-stale-gate-bound (owner's decision), sim-tower-stuck-alert-wording (app team's strings).
 large shift: 430e885 flips golden garrison/auto/1 win 192/497 -> loss at 1196 s; twelve-seed sweep shows a re-roll (9 wins, mean 118 -> 10 wins, mean 145).
 For the coordinator: golden.json not re-recorded; the tower alert strings sit next to lines changed in a006cbe (textual merge conflict with the app
 team's rewording is likely); _towerUnload's group still has gType 0 (left as the checker advised); stuck check still fails (6 men, longest 140 s).
 No memory notes were used.
