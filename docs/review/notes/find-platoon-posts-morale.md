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

Step 5: retreat runs (scratch ppm/a.mjs, b.mjs, c.mjs).
 F2 party part CONFIRMED in a battle (flood seed 1, general retreat ordered while 2 parties out): 2 and 8 s after the retreat `_ladderParties` ordered the party men (then ~110 m from keep center, on their way in) back to their old post on the Deeping Wall (targets 127 and 132 m from keep center). platoon.js:305-307 has no check that the men's platoon has since been ordered elsewhere.
 F2 home part: for a platoon that ends on the ring wall (keep slots are on the ring first), F1 masks it (lv branch returns before 450). micro-test c.mjs: platoon with gTask=2+home, orderRetreat -> gTask/gHomeX untouched (CONFIRMED stale), no return move in 200 s because men stand on the ring (lv=1). Reachable paths that DO act on the stale home: platoon.js:380 (task 3, any level, frac > 0.8) and 450 when the platoon ends in the court (lv 0). Report as one finding: orderRetreat/_break->_toKeep do not clear gTask/gHomeX/parties.
 NEW F6 platoon.js:379-382: task 3 (re-arming) has no way out except frac > 0.8 with gHomeX >= 0. (a) cache runs dry or is killed before the platoon is above 80% (support.js:37 only re-arms men at or below 40%, pool 150 shared): platoon stays parked in task 3 for good: no shift, counter-attack, flank turn, return, or next cache (the frac<0.15 block is below the task-3 return); also barred from ladder parties (326). (b) line 380 (and 450): `{ this._autoMove(...); this.gHomeX[g] = -1; }` clears the home even when _autoMove returned false (budget of 2 solves used, or orderMove failed); gTask stays 3 -> stuck for good with no home; for tasks 1/2 the post is forgotten.
 NEW F7 platoon.js:83-101 + morale.js:41: union root is the first formation in list order; gExempt is set per formation at spawn (sim.js:198: cnt < 5 -> exempt) and never recomputed. Ten riflemen placed one by one merge into a platoon whose group is exempt: _platoons skips it (259), no morale/pin (morale.js:72,83), main.js:624 does not select it as a platoon. To verify with a micro setup.
 doc nits: platoon.js:252 "Twice a second or so" but THINK = 20 ticks (2 s, as line 37 says); 471 "no more than two a second" but budget resets per look = two per 2 s.
Next: verify F7 and F6 with micro-tests; then finish morale.js and posts.js detail pass.

Step 6: micro-tests.
 F7 CONFIRMED (ppm/d.mjs, e.mjs): ten single riflemen side by side -> one group of 10 with gExempt 1; "3 then 20" adjacent -> 23-man platoon gExempt 1; "20 then 3" -> gExempt 0 (order-dependent). With gSup 500 / gRecent 20 forced, the exempt platoon shows gPin 0, morale 100. Shipped presets affected: first-night (2 exempt platoons of 5), siege-train ref (4: 5,5,8,5 men), benchmark (10). Fix: after the union loop in _platoonsStart set gExempt of each surviving platoon from its merged size: `for (const a of list) if (a.ids.length) this.gExempt[a.g] = a.ids.length < 5 ? 1 : 0;` Changes battles (golden for first-night/siege-train/benchmark would move).
 F6a CONFIRMED (ppm/f.mjs; three-hundred, flood, siege-train): platoon ammo set to 5%, nearest cache left with 6 points. Platoon walks off its wall to the cache (task 3, "Platoon going back for ammo"), cache empties at once ("Ammo cache empty"), platoon stays at gTask 3 with ammo 11-25% at the dead cache for the whole 400 s watched; in three-hundred all 73 died there. gTask is written only at platoon.js:250 (setAuto off), 476 (_autoMove ok) and sim.js:1887 (player order, slot branch), so nothing else frees it.
 F6b by reading: 380 and 450 clear gHomeX whether or not _autoMove started the move.
Next: check whether wall platoons' centroids (used as home and for mseg lookup at 396) fall on the wall.

Step 7: more checks (ppm/g.mjs, h.mjs, i.mjs, j.mjs).
 NEW F8 CONFIRMED: the "post" an auto platoon remembers is its centroid (platoon.js:388, 413, 438: gHomeX = cx). For a platoon along a bowed wall the centroid is off the walk: in shipped presets 4 of 62 wall platoons (three-hundred g36 on the ring, escalade g58 (27 men) and g59 on the Deeping Wall, siege-train g60). For these (a) platoon.js:396-397 `k0 = mseg[c0]; if (k0 < 0) return;` so they never shift, and (b) a return to post goes to the ground: calling _autoMove(g, ids, gCx, gCy, 0) for escalade g58 (27 men all on the walk) gave 0 of 27 destinations on a wall walk (same for three-hundred g36). Fix: remember the place of the man nearest the centroid (always on the walk) instead of the raw centroid, and use it for the mseg lookup too. Changes battles.
 F3 arithmetic CONFIRMED: forcing gBreaks 5/6/7 on a DEF platoon gives gMorale 10 / -8 / -26 after one _morale(); ui.js:496 prints Math.round(morale)% so "-8%". Reachability in play not shown (max 3 breaks in flood seed 1).
 F9 (low): morale.js:137 DEF rout sends every man with dk > KEEP.r + 6; orderRetreat (sim.js:1989) also exempts men on the ring (elevD === 2). 83 of 820 sampled ring-walk points are beyond KEEP.r + 6 (bastions, up to 87 m), so a platoon on a bastion that breaks is marched off it to another keep slot and logged "Platoon routed · Hornburg", while one on the curtain beside it stays.
 F10 (low): _remnant (platoon.js:363) matches on el (wall or ground) only; _platoonsStart:85 also requires the same court (tier). A remnant can join a platoon in another court within 30 m; later _deploy/_lineSlots use the tier at the joint centroid.
 F1 intent: no check in tools/checks.js; docs (engine-redesign s.6 list, platoon.js header) say an auto platoon goes back to its post; code for wall platoons cannot.
Next: count _deploy failures at battle start in presets (ground left unclaimed), then final pass over remaining small items and write up.

Step 8: last checks and verdicts (scripts in scratchpad ppm/: a,b,m,n = battles; c,o,f,l,d,e,g,h,i,j,k = micro-tests).
 F6b CONFIRMED (l.mjs): gTask 3 + home set + _autoSolves = 2 at the look -> gHomeX -1, gTask 3, nobody moving; three further looks with a free budget do nothing.
 F2 home part CONFIRMED (o.mjs, garrison): platoon 86 (54 men, 272 m from keep) with gTask 3 and home set, ammo full, orderRetreat(ids): all 54 reach the keep by t=80, then at t=123.1 `_autoMove task 0` sends them back to the old post; by t=240 they stand 270 m from the keep again.
 F2 party part (n.mjs + b.mjs, flood seed 1): retreat at 695.1 with two parties just sent (posts 127 and 132 m from keep center). orderRetreat gives the six men keep slots (71-74 m). At 701.1 and 703.1 _ladderParties (the "lost" rule: attackers at the head, no party man within 8 m) orders the survivors, then 109-111 m out and walking in, back to the points 127 and 132 m out. They died soon after.
 F3: fall-back battle (m.mjs, flood seed 1, retreat at t=1): max DEF gBreaks 3 again. Not shown reachable in play; keep low.
 k.mjs: _deploy at battle start never fails in the shipped presets (unclaimed-ground worry dropped).
 Dismissed: newGroup saturation (ng 258 of 4096); NaN in _threatDir (callers guard empty lists); posts.js segs[mseg[c]] (elev != 0 implies mseg >= 0, sim.js:361); posts.js compare elevD[pc] !== eg (eg is group+1, right); _arc state (_arcOn set in _fire before every _acquireDirect); remnant merge of manual platoons (documented as general).
 Final list (most important first):
  1 rearm-no-exit            platoon.js:379  bug high   changes battles
  2 home-cleared-move-failed platoon.js:380  bug medium changes battles
  3 retreat-keeps-task-home  sim.js:1944     bug medium changes battles
  4 party-recall-stale       platoon.js:305  bug medium changes battles
  5 merged-platoon-exempt    platoon.js:99   bug medium changes battles (first-night, siege-train, benchmark presets)
  6 wall-never-returns       platoon.js:414  bug medium changes battles
  7 post-is-centroid         platoon.js:388  bug medium changes battles
  8 morale-cap-unbounded     morale.js:97    bug low
  9 party-picks-mortars      platoon.js:324  bug low
 10 rout-bastion-mismatch    morale.js:137   debt low
 11 remnant-ignores-court    platoon.js:363  debt low
 12 def-gstate-dead          platoon.js:266  dead low (also 326, 363; platoon.js:446 `: 200`)
 13 isplatoon-unused         platoon.js:482  dead low
 14 grid-consts-duplicated   platoon.js:32   debt low
 15 platoon-comments         platoon.js:252  doc low
Already in docs/review/part6-findings.md (not repeated): ordermove-blockmove-keeps-task (sim.js:1889).
DONE: findings returned through StructuredOutput.
