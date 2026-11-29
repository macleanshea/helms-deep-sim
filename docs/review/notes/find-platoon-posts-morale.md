# Review notes: platoon.js, posts.js, morale.js (read-only review)
Step 1: start. Plan: read src/sim/platoon.js, posts.js, morale.js in full, then call sites (grep in src/sim/*.js, src/main.js, src/ui/ui.js).
Step 2: read platoon.js 1-483, posts.js 1-186, morale.js 1-161 in full (first pass). Suspicions to settle:
 S1 platoon.js:368 _remnant: gN0[best]++ per member moved but gN0[g] not decremented (unlike _platoonsStart:99 which moves both). Also gRecent/gSup of g not carried. After merge, gAlive[g]=0, gN0[g] stays -> check consumers of gN0/gAlive for empty group.
 S2 platoon.js:359 _remnant uses gAlive but el[ids[0]] for level; mixed-level platoons.
 S3 parties map: ladder L index reuse (gen checked), party member merges/dies: ok? check p.k use, and party never released if _autoSolves>=2 (retries next look, fine).
 S4 morale.js:40 newGroup at MAXG-1 saturates silently; gBreaks, gRecent, gRoutT, gConf, gPinRun, gN0, gAlive, gInsp, gType, gWave, gHoldX not reset in newGroup (reset matters only if sim reused / groups reused).
 S5 morale.js:57 _morale accumulates all alive incl. both teams; gAlive vs cnt.
 S6 morale _break DEF: gState SHAKEN, morale 36; gRoutT cond `time - gRoutT > 40 || !gBreaks`.
 S7 morale.js:105 rally for DEF: st===G_ROUT never set for DEF (DEF _break sets G_SHAKEN) -> 'Uruk company rallied' text fine. check platoon.js:266 gState>=2 for DEF: who sets DEF state >=2?
 S8 posts.js:138-140 _seek: this.segs[k0] where k0 = mseg[c] may be -1? eg from elevD; _post line 88 segs[mseg[c]] similarly.
 S9 posts.js:117 resT index, 132 elevD[pc] !== eg compare (eg is elevD value?). _settle line 176 same.
 S10 platoon.js:272 key *4096 vs world size.
 S11 setAuto: gTask reset but parties untouched.
 S12 gHoldA use; gAuto default 1 for all groups incl. reused.
Next: grep call sites in sim.js, support.js, main.js, ui.js.

Step 3: read call sites: sim.js 60-360 (ctor, spawn, kill), 1373-1510 (_def, _fire), 1822-1996 (orderMove, _blockMove, _toKeep, orderRetreat), support.js 115-204 (transport), config.js units. Docs read: engine-redesign.md s.6 (platoons), 9a (ladder parties), README "Your platoons".
Note: docs/review/part6-findings.md already holds (area sim-def-fire) "ordermove-blockmove-keeps-task" (sim.js:1889: _blockMove fallback leaves gTask/gHomeX). Do not re-report; related to F2 below.
Settled:
 S7 CONFIRMED (dead): gState for DEF only ever 0/1 (morale.js:130 sets G_SHAKEN; 104 sets OK/SHAKEN). So platoon.js:266, 326, 363 `gState >= 2` never true for DEF; morale.js:105 rally branch is ORC-only in practice.
 S1: remnant merge is documented for all platoons (engine-redesign s.6 "Remnants"), not auto only: not a bug. gN0[g] left as is: harmless (group g is empty for good; groups never reused, ng only grows).
 S10: WORLD_W=1440, /2=720 < 4096: fine.
 S9: eg is elevD value (group+1), compare is right.
 S8: segs[k0+dk] undefined guarded by !s. OK.
Candidate findings so far (to verify):
 F1 platoon.js:394-414: `if (lv) {...; return; }` returns before line 450 ("nothing doing, and away from its post: go back to it"). gTask 1 (wall shift) is only set in the lv branch, so a wall platoon that shifted never returns to its post; docs (engine-redesign s.6, platoon.js header) say it does. Verify with instrumented battle.
 F2 Ladder party / gHome stale after orders: parties Map is not touched by player orderMove, orderRetreat, DEF rout (_break -> _toKeep) or setAuto(off). After the ladder is down or 40 s, platoon.js:307 orders the party men back to p.hx,p.hy (old post) even if the platoon was since moved by the player / retreated to the Hornburg / routed. Likewise gTask/gHomeX survive orderRetreat and _break->_toKeep (they do not go through orderMove), so platoon.js:380/450 walk a retreated or routed auto platoon back out to its old post.
 F3 morale.js:97-99: cap = 100 - 18*gBreaks; DEF has no limit on breaks (ORC goes G_GONE at 3). At 5 breaks cap=10 <= 20: platoon breaks again every 40 s for good; at 6 cap=-8 and `if (m > cap) m = cap; else if (m < 0) m = 0;` stores negative morale (UI shows it). Verify reachability.
 F4 platoon.js:322-334 nearest-man loop lacks _platoonable(j): a non-exempt mortar battery (>=5 mortars, C.INF, gAuto default 1) on the wall can be picked as nearest, then filter at 335 leaves 0 men -> no party from any platoon.
 F5 dead export isPlatoon (platoon.js:482), main.js:624 repeats its predicate inline.
Next: instrumented headless battle (tools/headless.js API), then morale.js details (newGroup saturation, _cmdDown), posts.js details.

Step 4: instrumented battle (scratch ppm/a.mjs, flood seed 1, no policy, 794 s, garrison wiped out):
 auto moves: task1 on wall x7, task2 on ground x1, task0 (return to post) x0. Two platoons spent 105 group-seconds with gTask=1, >30 s since last shot and last move, and never went back. Supports F1 (line 450 unreachable for wall platoons because of `return` at 414).
 DEF gBreaks max 3 (hist 0:5 1:6 2:1 3:1), no negative morale seen. F3 reachability at 5+ breaks not shown in this battle: keep as low severity / missing guard.
 ng = 258 at end (MAXG 4096): newGroup saturation not reachable in normal battles (S4 dismissed).
 parties: 4 sent, up to 3 at once.
Next: same battle with a general retreat issued while a platoon has gTask!=0 and gHomeX set (F2), and with a party out.
