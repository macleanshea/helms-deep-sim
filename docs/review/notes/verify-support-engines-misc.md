# verify-support-engines-misc: skeptic notes
Task: independently verify 13 findings on src/sim/support.js, engines.js, fxqueue.js, rng.js, score.js (+ sim.js, ui.js lines cited). Read-only on repo. Scratch scripts in scratchpad/vsem.
Step 1: read support.js, engines.js, score.js, fxqueue.js in full.

## F1 reinforce-unlandable-target-charged -> CONFIRMED (support.js:87)
Read support.js 82-133, 178-191; scenarios.js canPlace 17-27; main.js 304, 438 (only callers besides tools/autopilot.js:13/90 and tools/checks.js:235 which calls 'air').
Ran scratchpad/vsem/f1.mjs: first-night, callSupport('reinforce',306,10) returned true, cp 10.1 -> 6.1, cpStats.spent 4, ready = time+60, after helicopter left stats.reinforced undefined, defCombat 91 -> 91.
Static spiral over 8 m grid of whole world: 35.9% of points land 0, 3.7% land 1..29 (reviewer: 34.3% / 4.1% on in-map points; same order).
All units in the mix (rifle, mg, marksman, at) are cls C.INF so canPlace(rifle) is the right proxy. Autopilot aims Reinforce at LAYOUT.posts.court -> placeable -> golden unaffected. pre-check uses no RNG.
No doc (README 126/160, engine-redesign 38/197) says the call may be wasted. The cursor preview (main.js:1197 circle(14)) gives no validity cue.
Fix: reviewer's precheck is correct (same spiral as 183-184); put it after canSupport and before the charge. main.js:438 already plays 'deny' and keeps the tool armed on false; add a toast there since the HUD would not say why. Partial landings (<30 men) remain charged in full: not addressed, acceptable.
changesBattles: false. Confidence high.
Next: F2 crew slots in wall cells (engines.js:113-119, sim.js ~870-890).

## In progress (battle running): scratchpad/vsem/battle.mjs siege-train seed 1 policy none -> battle-siege.json
Instruments F2 (carriers in elev cells / released there / el=1 after _orc), F5 (draft: eligible within 45 m vs within 3x3 block), F4 (caches list holding live non-cache), F6 (bounty counted while cp clipped), F9 (non-silent kills inside breachSeg).
Read so far: sim.js 134-182 (stats literal, support table, cpStats), 222-248 spawn, 296-352 kill, 673-697 _buildAux, 733-760 step, 864-880 _orc head, 1090-1135 ladder/tower docking, 1333-1370 damageSeg/breachSeg.
Facts for F9: sim.js:1367 is the only non-silent kill with w=null besides damage(...,null) at sim.js:844 (fall from a ladder). BOUNTY = chief 4, tower 4, ram 3, catapult 2, troll 1 (config.js:180); no ladder bounty. Only W.rock has sdmg, damageSeg callers are all horde-side (sim.js 1029, 1043, 1151, 1324, 1783) -> only the horde breaches.
  Reviewer's fix `if (w && ...)` would also drop the bounty for a captain who dies of the fall when a ladder goes from under him (sim.js:844 damage(i, .., null)): narrower fix is a flag on the one call at 1367.

## Battle result (battle-siege.json; siege-train seed 1, no commander, lost at 829.5 s, hash e835e242, 19.7 s CPU)
- F2: 8 carriers stood in elev (standing wall) cells while crewing (308 carrier-ticks); all 8 were released there and had el=1 after that same _orc call (sim.js:879-880), i.e. on the walk without S_CLIMB. 5 engines (all S_DONE at release), 18 ladders raised. => F2 REPRODUCED (reviewer saw 5 carriers / 13 ladders; other skeptic 27 in three-hundred).
- F5: 2276 drafts (after the eNoDraft gate); 722 had eligible hands within 45 m outside the 3x3 block; 144 returned at line 75 for want of hands though enough stood within 45 m; the `d2 > DRAFT_R2` test rejected nobody inside the block in the whole battle (0 calls). Reviewer: 2932 / 905 / 145. => facts REPRODUCED.
- F4: caches list never held a live non-cache slot in this battle (0 samples). Rare, needs direct test.
- F6: 8 bounty payments were counted while cp was clipped (1.625 CP counted but not banked; 2 of them >= 0.15, i.e. drew "+N CP"). cpStats.earned 21.625 with cp 20 and spent 0. => F6 REPRODUCED in a real battle.
- F9: no engine fell inside breachSeg (4 wall sections breached, no tower docked). Needs direct test.
Next: direct scripts for F3, F4, F6, F8, F9; then patched copy to test F2 fix; an auto-policy battle to see whether F3's fall-through or F4 occurs in a golden battle.

## Direct tests (scratchpad/vsem/direct.mjs), all reproduced
- F3 inner court: KEEP.t1 = (968,724) r 48. Resupply at (968,724): canPlace(crate) false there (tier 2); both crates spawned at tier-1 points where canPlace is false, 24.9 and 28.4 m from the aim (the untested 12th candidate, a=11, r=28).
- F3 off-world: callSupport('supply',-60,500) returned true, charged 4, crates spawned at x=-68.9 and -50.9; map.cellOf wraps to an unrelated cell; defBox[0] went 884.2 -> -68.9.
- F4: garrison, tick 1 (just after _buildAux): killed cache slot 392, spawn(U.rifle) reused slot 392 (ammo 60); with men nearby dry, _supply at tick 3 drew on him: slot dead at tick 3, event "Ammo cache empty".
- F6: garrison cp=cap 20; killing a troll and a captain: cp stays 20, cpStats.bounty and .earned +0.3627, events cp amt 0.073 and 0.29.
- F8: first-night, Reinforce at LAYOUT.posts.court: 30 landed, defCombat 121, initial[0] 91 -> HUD "121 / 91".
- F9: siege-train, tower forced to docked (S_DONE, aux2=k) then breachSeg(k): tower killed non-silently, cp 8.010 -> 8.510 (bounty 0.5), event cp 0.5, stats.kills.other 26 (tower + 25 of 50 aboard), lostOrc {tower 1, uruk 25}.
Running now: scratchpad/vsem/auto.mjs (first-night auto 1, garrison auto 1, three-hundred auto 2 in sequence) -> auto.json: counts of drop fall-through, off-world drops, zero-landing reinforce, stale cache at _supply, bounty at cap, bounty in breach. Tells which fixes move golden hashes.

## auto.json (golden battles with the stand-in commander; my instrumented runs reproduce the golden hashes a2c92072, 22e10e92, 4488350e)
first-night auto 1 / garrison auto 1 / three-hundred auto 2: drops 8/8/8, moved off the aim 1/0/2, fall-through to the untested candidate 0/0/0, off-world 0; Reinforce never called in any of the three (calls: gunship, air, supply only); stale cache at _supply 0; bounty clipped at cap 0; bounty inside breachSeg 0.
=> fixes for F1, F3, F4, F6, F9 leave all recorded battles as they are (the three "no orders" battles call no support; cp is not in the hash).
Garrison auto 1 is a Victory with stats.breaches 11 = 10 wall sections + the gate: its report reads "11 sections breached" under Wall held (F7 seen in a golden battle).

## F2 fix tested (scratchpad/vsem/patched = copy of src with the reviewer's elev guard at engines.js:117-118; battle2.mjs, siege-train seed 1)
carriers in wall cells 8 -> 0, released on the walk 8 -> 0, ladders raised 18 -> 17, battle still a loss (829.5 -> 888.5 s), hash e835e242 -> 011fe7f5.
=> F2 CONFIRMED; reviewer's guard works; changes battles; golden must be re-recorded (do it together with the sim-setup-move reviewer's _move fixes: verify-sim-setup-move.md proposes a canEnter guard on the same line; pick one).

## F3 CONFIRMED (support.js:213). Fix as proposed is behavior-identical whenever the drop point or one of candidates a=0..10 passes; otherwise crate lands on the (clamped) drop point instead of the untested a=11 point. Note: that fallback is still a point canPlace refuses (e.g. the inner court), the fix only makes it the aimed point and keeps it in the world.
## F4 CONFIRMED (support.js:26). Fix as proposed. Same unguarded list read at sim.js:1279 (catapult aim) and platoon.js:385 (re-arm walk): add the same test there.
## F6 CONFIRMED (sim.js:318). Prefer `const b = this.cp; this.cp = Math.min(this.opt.cpCap, b + amt); const got = this.cp - b;` so cp stays bit-identical (reviewer's form is identical too while cp >= cap/2, by exact subtraction).
## F8 CONFIRMED (ui.js:422/424/705). Keep sim.initial[0] itself as the opening strength: autopilot.js:91, checks.js:364/377, lab.js:167/309, headless def0 (golden line) read it.

## Remaining verdicts
- F5 draft-radius (engines.js:58): facts CONFIRMED (3x3 block of 16 m cells; reach 16..32 m per axis by the engine's offset in its cell; DRAFT_R2 = 45^2 is just the block's far-corner distance 32*sqrt2 = 45.25 m and rejected nobody in a whole battle; 722 of 2276 drafts had hands within 45 m outside the block; 144 gave up at line 75). No doc states a reach (README 217-220 "others nearby step in"). Widening the scan is a balance change (house rule: not for a cleanup). Fix: comment only, keep the test (deleting it can change a battle in the 45..45.25 m corner sliver). changesBattles false.
- F7 score (score.js:32): CONFIRMED by reading (kind 'wall' = Deeping Wall only, map.js:118; ring/gate/postern/door are other kinds, map.js:126; stats.breaches++ for every kind at sim.js:1362) and seen in garrison auto 1 (10 wall + gate -> "11 sections breached"). Fix as proposed. Golden compares hash/win/time/def/orc only (golden.js:62), not score text.
- F9 tower bounty (sim.js:1367): mechanism CONFIRMED by direct test; intent undocumented (README:68 "Killing captains, trolls and siege engines pays a bounty"). Verdict UNCERTAIN: owner's ruling needed. If changed, use a flag on that one call, not `w &&` (sim.js:844 passes w=null for a fall from a ladder). Did not occur in any of the 3 commander goldens or siege-train.
- F10 dead fields: all CONFIRMED by grep over src, tools, index.html, docs: transport `until` (support.js:128,157; only reader 187 is helo-only), cpStats.calls (sim.js:145, support.js:90; no reader), support[k].max (sim.js:143; no reader), `?? SUPPORT[k].def` (unreachable: opt.support always merged from DEFAULT_OPTIONS at sim.js:48 and scenarios.js:526; ui.js:273-274 always passes an integer; options are not persisted), FxQueue.dropped (fxqueue.js 15/20/22/26; no reader), scoreBattle().win (readers use total/medal/lines/best/newBest only: main.js:1383-1387, ui.js:692-695, headless.js:89). If `def` is deleted, the comment at config.js:170-171 names it and must change.
- F11 stats.reinforced: CONFIRMED (stats literal sim.js:139-140 lacks it; direct.mjs/f1.mjs printed undefined).
- F12 exports: CONFIRMED (no importer of FX_CALLS or MEDALS in src, tools, index.html, docs; the 12 names match the sim's fx calls).
- F13 magic numbers: CONFIRMED. 4.8*0.7 === 3.36 exactly in doubles (checked in node), so the rewrite keeps the value. Caution: engines.js is evaluated before sim.js's body (import cycle), so a constant imported from sim.js must not be used at engines.js top level; put SHIELD_PACE and NIGHT in config.js. DCS is also redeclared at company.js:32 and platoon.js:44 (and OCS at platoon.js:45).
- Off-world targets (offworld.mjs): only 'supply' puts units outside the world; air/gunship off-world are charged and harmless; reinforce off-world lands nobody (F1).
All 13 verdicts settled. Repo untouched (git status clean).
