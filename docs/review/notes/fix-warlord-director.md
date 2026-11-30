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
Step 11: golden run 1 (after the neutral batch, HEAD 3a7d59a): IDENTICAL to platoon-posts-morale-9. golden-last.txt = golden-warlord-director-1.txt.
Step 12: wl-plan-stale-after-wall-retaken. warlord.js _wlAim: mirror case `else if ((f.sector === SEC_POST || f.sector === SEC_RING) && !this.wl.abandoned) f.sector = NATURAL[f.lane];`.
 fwl/v1.mjs: before (before-v1.txt) forces #9, #10 created at t=187 with sector 5 and 4, wall manned, 24 wrong samples to t=420; after (after-v1.txt, after-v1-15.txt) sectors 1 and 2, 0 wrong samples. verify 96a7c00f. golden run 2 IDENTICAL to run 1 (no golden battle takes the wall back). COMMITTED; golden-last.txt = run 2.
Next: wl-plan-ram-center-one-force (_wlPlan), then wl-late-wheel-marked-before-check (_wlTier2).
Step 13: wl-plan-ram-center-one-force. warlord.js _wlPlan: `ram` computed once; with own === 1 the number is still drawn, and lane 0 joins the center when the wave has a ram and the gate stands.
 fwl/t7.mjs: before main 1 -> [1,1,3] 194, [2,1,3] 206; after [1,1,3] 400 (main 0 and 2 unchanged). verify 96a7c00f.
 golden run 3 v run 2: garrison none s1 loss 990 s v 8070 -> loss 1069.5 s v 7910; three-hundred none s1 loss 840 s v 6501 -> loss 831.5 s v 6425; benchmark 400 s v 23660 -> v 23317. fwl/plans.mjs (plans-after-ram.txt) shows the [1,1,3] plan in each: garrison wave 2 t=376, three-hundred wave 2 t=487, benchmark wave 1 t=51. No flips. COMMITTED; golden-last.txt = run 3.
Next: wl-late-wheel-marked-before-check (_wlTier2: swap the two lines), fwl/plans.mjs logs who enters the band and each look.
Step 14: wl-late-wheel-marked-before-check. warlord.js _wlTier2: the main-effort test now comes before the wave is marked.
 fwl/plans.mjs logs each force in the 330-470 m band and each look. Before (wheel-before.txt, HEAD e50f01f): the first force into the band was not on the main effort in three-hundred none s1 waves 0, 1, 2 and garrison auto s1 wave 3; those waves never looked.
 After (wheel-after.txt): three-hundred none wave 0: supporting force in at 108 s, main-effort force in at 110 s and looks ("weakest sector 2", main kept). Waves 1, 2 there and garrison auto wave 3 still do not look: by then every force of the wave has been sent to another sector (surge/foothold), so none is on plan.main; same outcome as before for them (plan.main is not updated by a surge: not part of this finding).
 verify 96a7c00f. golden run 4 v run 3: only three-hundred none s1 moved: loss 831.5 s v 6425 -> loss 840 s v 6391. COMMITTED; golden-last.txt = run 4.
All 12 findings handled. Next: browser checks: smoke.js on port 5420 -> scratchpad/smoke-sim, look at screenshots; tools/uicheck.js; node tools/maplint.js; page check of the rout HUD note if cheap.
