# fix-warlord-director: running notes (worktree /home/user/hd-wt/sim, branch part6-sim)

Step 0 (23:59): start. HEAD 7144cf4, tree clean. golden-last.txt = golden-platoon-posts-morale-9.txt (7 of 13 differ from golden.json; that run is my "identical" reference).
List: 12 findings (fixlist.js warlord-director). Plan: neutral ones first
 (wl-no-line-troops-never-attacks A, wl-captain-group-ping-pong, wl-waiting-note-while-hunting [alert condition, not wording],
 dir-next-wave-after-rout, wl-stepoff-leftovers, dir-dead-fields-and-import, wl-captain-tot-plan-kind, dir-weaksector-magic-16, wl-comments-out-of-step),
 one golden run; then battle-changing: wl-plan-stale-after-wall-retaken, wl-late-wheel-marked-before-check, wl-plan-ram-center-one-force.
Scratch dir for my scripts: scratchpad/fwl/
Step 1: reviewer scripts copied to fwl/ with imports pointed at the worktree (t1..t9, v1, v4, v9). Before-outputs: fwl/before-t1.txt (8 moves), before-t2.txt (wargs at x 200 to t=900), before-t3.txt (halted f3h1 at x 330), before-t9.txt (next = "Main assault" in 271 s while routing).
Step 2: wl-no-line-troops-never-attacks.
 A: warlord.js _warlord final-effort test `line0 > 0 && line < 0.25 * line0` -> `(!line0 || line < 0.25 * line0)`. after-t2.txt: all-in at 1 s, battle ends at 151 s; after-t3.txt: wargs go in (x 547 at t=40). COMMIT 706c0a7.
 B (checker's guarded version): own repro fwl/b1.mjs (horde(900, 3 waves) + 120 wargs in wave 0 + picket; wave-0 line troops killed at t=3): before-b1.txt wargs loosed to hunt halt at x 331-336 (f3h1) from t=40 to t=260 with waveGo -1; after-b1.txt waveGo set at 3.6 s, wargs reach the picket by t=60.
   director.js exports COMMITTED; warlord.js _wlForm `if (!any)` sets waveGo when the wave is COMMITTED (or no director) and a line force of it has had men. COMMIT (second commit after 706c0a7).
Next: wl-captain-group-ping-pong (sim.js _spawnGroup split per captain + guard in warlord.js captain share-out).
Step 3: wl-captain-group-ping-pong. sim.js _spawnGroup: n > 1 Uruk captains -> one group each (parts = [[0],[1],...]; `if (part && !d.cmd)` keeps them out of _formCompany). warlord.js captain share-out: candidate skipped if `2 * gAlive[group] > hc - lc`.
 fwl/t1b.mjs (after-t1b.txt): n=1 0 moves; n=2 one move, ends 0,1; n=3 ends 0,0,1; n=4 two moves, ends 2/2. Guard alone (fwl/t1c.mjs puts the captains back in one group): 0 moves for n=2 and 4; the same script on the tree before: 8 moves. COMMIT 3fb1db8.
Step 4: wl-waiting-note-while-hunting. warlord.js: note condition gains `&& wl.resOut === 0` (wording untouched). t3.mjs line: before note at 26 s while hunting; after at 80 s, once the hunt is over. COMMIT f568054.
Step 5: dir-next-wave-after-rout. director.js _dropReserves: `d.waves.length = d.cur + 1` after the loop. t9.mjs: before next = "Main assault" in 271 s; after next = none (after-t9.txt). COMMIT 462db8d.
Step 6: wl-stepoff-leftovers. warlord.js: travel(), wl.gdef, the gids/wait loop of _wlStart removed; header, _wlStart doc and director.js comment reworded. v9.mjs before removal: 0 state / 0 aux changes in all presets and the hand-placed set (before-v9.txt). fwl/delay.mjs (every attacker type, delays 0..90 s, hash every 20 s to t=200, dawn 0 and dawn 300): identical before and after. COMMIT b62eecc.
Step 7: dir-dead-fields-and-import. director.js: C import, wave.left/.depth, dir.aimY, _arrive's w parameter, waveInfo eta/lullS/next.note removed, waveInfo doc lists the returned fields; warlord.js _wlAdapt left updates removed; sim.js ladder aim `fy >= 0 && i % 5 < 4 ? fy : y`. Readers checked in all four worktrees' main.js/ui.js: W, k, name, phase, reserve, sector, next.forming/in/sector/name only. verify 96a7c00f. COMMIT 47321df.
Step 8: wl-captain-tot-plan-kind. tot and plan.kind removed; scan/use share ok(h). verify 96a7c00f. COMMIT 7d7dab0.
Step 9: dir-weaksector-magic-16. LOSS_* half already in 3e1884d (director.js imports LOSS_CELL/W/H as OCS/OW/OH). Sector codes: warlord.js exports SEC_GATE = 3, SEC_POST = 4 beside SEC_RING; used in warlord.js, sim.js, company.js (company.js now imports from warlord.js, used inside functions only). tools/checks.js:95 left (tools team). verify 96a7c00f. COMMIT ffa5592.
Step 10: wl-comments-out-of-step. 'seven looks running' in warlord.js (COMMIT after ffa5592); waveInfo doc done in 47321df.
Next: golden run 1 (must be identical to golden-last.txt = platoon-posts-morale-9), then battle-changing: wl-plan-stale-after-wall-retaken, wl-late-wheel-marked-before-check, wl-plan-ram-center-one-force.
