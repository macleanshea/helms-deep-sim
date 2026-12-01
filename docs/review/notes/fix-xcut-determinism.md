# fix-xcut-determinism: running notes

Worktree /home/user/hd-wt/sim (branch part6-sim). List: notes/fixlist-xcut-determinism.txt (16 findings: F1-F11, X1-X5).

## Step 1: read git log cb4870c..HEAD and the list
Many findings on this list look already fixed by earlier agents in this worktree (to be confirmed in the code, one by one):
F1 (6015001, e67efe8), F4 (bfe820f, 3e1884d), F5 (3e1884d), F6 (3e1884d, 0ee1ae0, fcff4e3), F7 (a006cbe), F8 (b62eecc, 7d7dab0, 6465220, 4d29197), X2 (2ef827f), X3 (e998a46), X4 (e6b50f7, 36deac9), X5 (47321df, 958d347, 754eadb, 1ce38d3).
Next: re-derive each finding in the code as it stands.

## Step 2: each finding re-derived in the code at HEAD 2ef827f
Already fixed by earlier agents (checked by grep/read, and by the checker's scripts where noted):
- F1: e67efe8 (Reinforce refused where nobody can land: canLand, off-map too) + 6015001 (Resupply off the map refused, crate clamped into the world). vx/f1.mjs against the worktree: all five off-map calls `accepted false`, spent 0, no crates, defBox unchanged.
- F2: cured at the root by 4604b6b (a dead slot waits in `freed` until _buildAux has rebuilt caches/heavy/hvt/cmds/engines). vx/f2.mjs against the worktree: killed cache slot 392, the new rifleman got slot 4278, alive with ammo 60, no 'Ammo cache empty' event. All cache loops and the heavy loop test alive, which is now enough: no type guards added.
- F4: bfe820f (DOOR_COST exported, used in warlord.js) + 3e1884d (WIRE_COST in warlord.js and lashed.js). The shared cell-cost helper was optional; not done.
- F5: 3e1884d (DEF_CELL/DEF_W/DEF_H exported; company, engines, platoon, lashed, director import). support.js keeps its own DCS on purpose, with a comment: main.js and ui.js import support.js directly, and an import of sim.js from it would run sim.js's body (Object.assign of supportMethods) before support.js's.
- F6: 3e1884d (state numbers), 0ee1ae0 (F_RING/F_POSTG once, in warlord.js), fcff4e3 (ladder crew's least from the unit table). grep for `state[x] === n` literals in src/sim: none left.
- F7: a006cbe. `crewed` now only at the live lines of _orc (907-943).
- F8: b62eecc (travel), 7d7dab0 (tot), 6465220 (tg), 4d29197 (dead store to t), a006cbe (_ringLadder's args).
- X2: 2ef827f fixed the doc only (comment names `centre`); the rename to `center` was left for after the merge because the seven readers are on _alert lines the app team is editing (fix-data-tables.md:59-62 has the sed commands). Same reasoning holds for me: PARTLY FIXED, not touched.
- X3: scenarios.js half by e998a46. layout.js `ring` still has two doc blocks -> mine.
- X4: e6b50f7 (STEP, PLATEAU_Z, CELL...), 36deac9 (SHIELD_PACE = 0.7, NIGHT). Left: company.js `v *= 0.7` (same share, literal) and the cap 3.3 written in company.js and sim.js -> mine.
- X5: 47321df (import of C), b62eecc (wl.gdef), 958d347 (isPlatoon), 754eadb + 1ce38d3 (exports). Still exported and used only in their own file: GZ_H, WAVE_KINDS, SANDBOX_OPTIONS, F_NONE, G_OK/G_SHAKEN/G_GONE. Left exported: SANDBOX_OPTIONS is now imported by tools/maplint.js in the tools worktree; GZ_H, F_NONE and the G_ states are members of families whose other members are imported (GZ_W, F_MARCH.., G_ROUT); WAVE_KINDS alone is not worth a merge risk (optional and cosmetic per the checker).
Skipped by rule 3: F3 (_pickLadderSeg's section pick: owner decides; sim-orc agent skipped the same defect).
Still open and mine:
- neutral: F11 (_towerUnload gType), X1 (sector long names), X3 (layout.js ring doc), X4 (0.7 and 3.3 in company.js/sim.js)
- battle-changing: F9 (what is left after 4604b6b: dead men still chained in this tick's grid are counted by the claymore trigger loop and by _defNear; the slot-changed-hands cases are gone, so the team tests are not needed), F10 (spawn does not reset tx/ty)
Next: neutral commits, golden run 1 (must equal notes/golden-last.txt), then F9, then F10.

## Step 3: neutral commits (done)
- X3 72658d7: layout.js, the one-line doc block above `ring` merged into the block below it.
- X4 a2e8191: config.js CAP_PACE = 3.3 (beside SHIELD_PACE); company.js _companies pace: `v *= SHIELD_PACE`, cap CAP_PACE; sim.js _orc: cap CAP_PACE. Same values. (First attempt crossed two hunks between this commit and the next; reset --soft and recommitted, nothing pushed.)
- F11 a97d2a6: sim.js _towerUnload sets gType = U.uruk on the company it makes, as _towerSpill and kill() do.
- X1 NOT done here: part6-app has the same change already (e15f04a there: sectors lose their long names), on a line that holds the alert names; left to that branch.
- golden run 1 (notes/golden-xcut-determinism-1.txt): identical to notes/golden-last.txt, all 13 lines.

## Step 4: F9 (battle-changing in principle) DONE, commit 8th below
- Left of the defect after 4604b6b: units killed earlier in the tick are still in that tick's chains. Claymore trigger loop (sim.js _claymores) had no alive test; platoon.js _defNear neither. _meleeSweep and the claymore damage loop test alive; team tests no longer needed (a slot cannot change hands while chained).
- Change: `if (!this.alive[j]) continue;` first in the trigger loop; `this.alive[j] &&` in _defNear.
- Repro scratchpad/xd/f9.mjs <root>: before: A1 "four alive, four dead this tick: claymore fired", B "5 -> 5"; after: "still set", "5 -> 4".
- headless first-night auto --verify: "deterministic: hash 96a7c00f reproduced".
- golden run 2 (golden-xcut-determinism-2.txt): identical to the run before; copied to golden-last.txt.
Next: F10 (spawn resets tx/ty), repro, verify, golden run 3; then browser checks (smoke.js, uicheck, maplint).
(F9 commit: a4fd217)

## Step 5: F10 DONE (commit in git log after a4fd217: "spawn clears tx and ty")
- sim.js spawn(): `this.tx[i] = 0; this.ty[i] = 0;` after rot/trot; warlord.js _captain: a word on the tx === 0 test.
- Repro scratchpad/xd/f10.mjs <root>: before: captain in reused slot 19 has tx,ty 957,439 at spawn and "STALE" after one tick; after: 0,0 at spawn, 325.5,215.4 "worked out afresh".
- scratchpad/xd/f10b.mjs <root> <preset>: counts spawns into slots with a stale tx. first-night none: 81 (1 captain, slot 390 at tick 2859, whose first tick happens to be his tick+i%10 tick); three-hundred none: 204, no captain. So the golden battles do not move now (the checker's run on the original code did, with other slot numbers).
- headless first-night auto --verify: hash 96a7c00f reproduced (same hash as before the fix).
- golden run 3 (golden-xcut-determinism-3.txt): identical to the run before; copied to golden-last.txt.
Next: browser checks: smoke.js on port 5420, uicheck, maplint; then the final report.

## Step 6: browser checks (done, all pass)
- node tools/maplint.js: 8 of 8 passed.
- smoke.js /home/user/hd-wt/sim 5420: {"started":true,"t":120.2,"def":501,"orc":16778}, "no page errors"; screenshots smoke-sim/2-setup.png and 3-battle.png looked at: setup panels and map labels drawn, battle HUD, shield walls and the horde on the field, nothing blank.
- tools/uicheck.js: exit 0, every line PASS, "no errors on the page: none" (output in scratchpad/xd/uicheck.out).

## Final state
Commits (2ef827f..HEAD): 72658d7 X3, a2e8191 X4, a97d2a6 F11, a4fd217 F9, a87cb89 F10. Worktree clean. golden-last.txt = golden run 3 (unchanged from the run before my work: no golden line moved).
Not done, for the coordinator: X2 rename centre -> center after the merge (commands in fix-data-tables.md:62); X1 comes with part6-app e15f04a; F3 is the owner's.
