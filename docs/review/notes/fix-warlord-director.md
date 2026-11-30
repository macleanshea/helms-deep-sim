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
