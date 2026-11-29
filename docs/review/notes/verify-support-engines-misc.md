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
