# wallpost: auto wall platoons go back to their post (worktree /home/user/hd-wt/wallpost, branch part6-wallpost from 5e3f954)

## Next
1. Read platoon.js auto logic, orderMove, docs/engine-redesign.md section. (in progress)

## Log
- Read src/sim/platoon.js 1-60, 240-501: wall branch at ~399-419 returns before the go-home rule (455).
- Read: orderMove (sim.js ~1907-1945): a player's order (auto=false) clears gTask and gHomeX, so the ground rule never marches an ordered platoon home; setAuto(off) and _toKeep (fall back) clear them too. Remnants join another platoon's ids and take on its post/task.
- orderMove's path field (_orderField, navDef) may go down stairs and across the ground: a walk-only return needs its own check.
- Shift score (wall branch): attackers at the section's outer foot (loss grid) + ladders*20, over 1+0.5*defenders within 12 m on walls, minus 0.05*distance; threshold 12; candidates 25-110 m from centroid.
- Design:
  * gArrT[g]: time the shift ended (first look with none of the platoon in S_MOVE); -1 while on the way; reset by every auto move.
  * home clock = time - max(gFireT, gArrT) > 30 (the existing 30 s).
  * stay while: attackers massed within weapon range (_orcMassNear, the flank rule's measure), any section within 25 m of centroid has ladders, or scores > 12 by the shift's own score (shared helper) taken from the post with this platoon's men not counted (so the shift from the post would not send it back).
  * way home: BFS over cells with elevD === group+1 (8-neighbor) from anchor to post; cut -> where it stands becomes its post (gTask 0, gHomeX -1), as _goHome does with no path.
  * player orders: as ground rule, orderMove(!auto) clears gTask/gHomeX -> no return.
- Code written in platoon.js (gArrT, _pressed shared by shift and return, _wallHome, _walkLinks; PRESSED=12 and HOME_T=30 name the existing numbers).
- Probe: scratchpad/three/wallpost/probe.mjs <tree> <preset> <policy> <seed>; runall.sh <tree> <out> (4 presets x none/auto x seeds 1-3). Base tree = git archive 5e3f954 in scratchpad/three/wallpost/base.
- first-night none 1 (new): 12 shifts, 6 arrivals, 0 returns; 3 'given up' at ticks not on the look tick = fall-back (_toKeep clears gTask), not my code.
- Docs brought in step (uncommitted until the probe batch is in): docs/engine-redesign.md Auto list, README.md platoon paragraph, platoon.js header. ui.js help (M key line) does not mention returns at all; left as is (still true, two-line limit).
- Checks to run after the probe: node tools/checks.js stuck lanes intel yoyo; npm run maplint; node tools/golden.js (no --update).
- Batch running: runall.sh new tree -> new1.jsonl, then base -> base1.jsonl (background).
- Committed 2b71a21 (code + docs).
- new1.jsonl (24 battles, 4 presets x none/auto x seeds 1-3): 0 returns. Shifts 147 total-ish; platoons that shift keep finding fire; when quiet 30 s after arrival the stay reason was almost always 'inRange' (horde massed within 210 m). Many shifts end by fall-back (gTask cleared by _toKeep) or re-arm.
- So the real presets barely exercise the return: added a small-horde set (probe arg hordeN, as headless --horde): runsmall.sh, garrison + first-night vs 800 and 1500, none/auto, seeds 1-3, 1500 s max.
- base1.jsonl vs new1.jsonl (24 battles each): identical in every battle (result, time, defenders, attackers, 142 shifts, 50 arrivals, 0 returns, 46 given up (fall back / re-arm)). The return never fired in the real presets, so no battle moved. stay reasons (new): inRange 81 looks, none 1.
- Small hordes (800-4000 vs garrison/first-night): almost no shifts (garrison holds; battle ends when the horde is beaten), dropped (runsmall.sh stopped).
- Experiment NOINRANGE=1 (probe overrides _wallHome on the instance without the 'massed within weapon range' guard) on the 24-battle set -> noir1.jsonl, to see what that guard holds back and whether leaving-in-range then happens.
- noir1.jsonl (no in-range guard): still 0 returns in 24 battles; 1 'noWay' (first-night auto 3: way home cut, post given up; that battle moved 71->69 defenders). So the in-range guard is not what keeps them: shifted platoons almost never have 30 quiet seconds after arrival with their stretch unpressed. Guard kept (it is the probe's own criterion).
- Next: CLEAR=1 synthetic pocket (probe kills attackers within 260 m of the first platoon to arrive after a shift, for 150 s) on new and base trees -> clearN.jsonl / clearB.jsonl, to exercise timing, walk home, ping-pong.
- PROBE BUG found and fixed: returns were classed 'noWay' because gMoveT is a Float32Array (compared with float64 time). So noir1's 1 'noWay' was a real return; new1/base1 had noWay 0, so their 0 returns stand. clearN run aborted and restarted with the fix.
- clearN.jsonl / clearN.summary (CLEAR=1 synthetic pocket, new tree, 24 battles): shifts 111, arrivals 39, returns 16 (14 home walks finished), arrival->return min 31.7 s (all >= 31.7; one 30.0-idle case had arrival 133.5 s before), ping-pong 0, leaving with attackers in weapon range 0, with ladders 0, men off the wall walk 0, 'stuck' (>6 m from their place when the walk ended) 33 men of the home walks.
- Stuck looked at (three-hundred none 1, DBG): 14 men idle on the walk 6-27 m short of their places at y~363 where the walk narrows to 2 cells; the move timed out (S_MOVE aux) after 122 s. The shift walks in the same battle: 27 of 100 men short on arrival, walks 125-188 s. So stopping short on a crowded walk is the walk's general behavior (pre-existing for shifts), the return does no worse (14 of 91). Not fixed here; reported.
- Next: checks stuck lanes intel yoyo; maplint; golden (no --update).
- maplint: 8 of 8 passed.
- checks stuck lanes intel yoyo (new tree): 8 of 9; FAIL lanes 'room for everyone' 6 in a 2 m cell (limit 5). Base tree 5e3f954 gives the identical FAIL and identical numbers in every lanes line: pre-existing, not this change. (scratchpad/three/wallpost/checks.txt, checks-base-lanes.txt)
- Next: golden (no --update).
- golden (no --update): all 13 identical (scratchpad/three/wallpost/golden.txt).
- Committed measurement record as an empty commit. DONE. Open: return almost never fires in real battles; walk along a crowded wall stops men short (shifts too); ground rule's clock (task 2 counter-attack) still runs during the march (not changed, out of scope).
