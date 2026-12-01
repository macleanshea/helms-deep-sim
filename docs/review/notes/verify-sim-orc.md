# verify-sim-orc: skeptic notes (read-only verification of reviewer's 9 findings for src/sim/sim.js 864-1372)

Step 1: fetched report (node findings.js sim-orc). 9 findings:
sim-ladder-stacked-head-cell, sim-pickladderseg-stale-gate-bound, sim-tower-survivors-exempt-group, sim-tower-foot-no-spill,
sim-orc-uncrewed-engine-remnants, sim-ladder-foot-gshield-never-true, sim-orc-small-dead-bits, sim-ladder-sec-ring-magic, sim-tower-stuck-alert-wording.
Next: read sim.js 800-1372, engines.js, lashed.js _ringLadder, map.js GATE/N_WALL, warlord.js SEC codes.

## Read so far
- sim.js 811-862 (_climbTime/_startClimb/_climb/_unlink), 864-950, 1040-1260 (LADDER/TOWER, RAM, SAPPER, CATAPULT, _towerUnload, _pickLadderSeg), 296-345 (kill), 222-256 (spawn), 1335-1372 (damageSeg/breachSeg); engines.js whole; config.js 132-158; map.js GATE lines.
- Scratch dir: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/vso.nFOz (map.mjs, stack.mjs)

## Facts established
- map: N_WALL 38, GATE 57, POSTERN 72, DOOR 66, CULVERT 19, 74 segs. kinds in [0,GATE): wall 38, ring 19. Wall valid flags: section 0, 36, 37 invalid. First commit 3bc5f55 had `const GATE = N_WALL` and the same _pickLadderSeg text (incl. `< 3` fallback), so `rand()*map.GATE` once meant "random wall section". => finding 2's history is right; 19/57 = 33.3% of draws are ring sections (rejected by kind !== 'wall').
- All four engines (ladder, ram, catapult, tower) have `crew` in config.js:139-154 => `crewed` is always truthy in LADDER/TOWER/RAM/CATAPULT cases.
- Stacked ladders micro-test (stack.mjs): two ladders raised on section 8 via _orc in S_ACT -> identical x,y; same head cell; seg.ladders 2; ladderAt = second. Kill second (silent) -> first alive, S_DONE, seg.ladders 1, ladderAt -1, lad 0, _startClimb false. FINDING 1 mechanism CONFIRMED.
- In first commit the raise did `s.ladders++; this._syncSeg(k)` (section climbable while s.ladders>0), so `<3` once gave redundancy; the per-ladder head cell (ladderAt) refactor broke that. No doc states a per-section rule (grep README/docs).
- _unlink callers: kill (326), breachSeg (1368), _throwCheck (196 lashed, 202 plain), all with ladder still S_DONE. Lashed/ring picker (lashed.js:105) requires ladders+claimed<1, so stacking is a Deeping Wall matter only.
- Offsets along wall: section 10.06 m, cells 4 m; +-4.2 m from section center often lands in the NEIGHBOR section's cell (seg 8: +4.2 -> seg 9, -4.2 -> seg 7), so reviewer's "offsets 0,+4.2,-4.2 with mseg===k" would usually find at most one extra cell; reviewer's fix A incomplete as written.
Next: one instrumented battle (three-hundred auto seed 2) for fallback/stack counts; tower group micro-test; findings 4-9 by reading.

## Battle run (battle.mjs, three-hundred / auto / seed 2; hash 4488350e == golden, so the instrumentation changed nothing)
- 71 _pickLadderSeg(!any) picks, 22 returned a section that already had ladders+claimed>=1 (fallback), 0 returned -1; 23 ladders up, 1 tower up, 0 thrown. 4 distinct raised ladders seen standing with ladderAt != self (superseded), max 4 at once, 0 orphans seen (nothing was thrown/killed there in this battle). Matches reviewer's "22 of 71, 4 of 23".
- engines' gShield nonzero: 0 samples. S_DONE engine in a group with gState>=2: 0 samples.

## Micro-tests (tower.mjs)
- Tower spawned 1 m from its dock point with no crew: 50 aboard for 100 s, never spilled. Tower 12 m short: 'Siege tower abandoned' at t=40.0, aboard 0. => FINDING 4 CONFIRMED (mechanism). Reach in play is narrow: crew must fall below crew.min (4 pts) within a tick or two of crossing l<2.5 (deaths, or all carriers leaving at once because their company routs / is ordered back, engines.js:97).
- Tower killed with WEAPONS.rocket: 25 survivors, all in group 1 = miscGroup[ORC], gExempt 1. _towerSpill: new group, exempt 0, gType 16 (uruk). _towerUnload: new group, exempt 0, gType 0 (rifle). => FINDING 3 facts CONFIRMED. miscGroup[ORC] has no other source of members (spawn callers: sim.js 211, 339, 1139 dead, 1227; engines.js 140; support.js DEF only).

## Verdicts so far
1 sim-ladder-stacked-head-cell: CONFIRMED. Fix: reviewer's offset scheme incomplete (neighbor cells); recommend hand-over in _unlink (see final).
2 sim-pickladderseg-stale-gate-bound: CONFIRMED (N_WALL 38 vs GATE 57; first commit GATE = N_WALL). Changes RNG stream -> goldens move.
3 sim-tower-survivors-exempt-group: CONFIRMED facts; intent not documented; low.
4 sim-tower-foot-no-spill: CONFIRMED.
5 sim-orc-uncrewed-engine-remnants: CONFIRMED (config crew on all 4 engines; no code deletes crew; "with crewed engines on" comments in ui.js:39, renderer.js:1050, siege.js:86 are relics of an old option; linkT not in hash(); ram's linkT read only at 1138).
6 sim-ladder-foot-gshield-never-true: CONFIRMED (gShield set to 1 only at warlord.js:512, after `gExempt -> 0; continue` at 503; engine groups exempt via sim.js:198 d.sz>0; grp[] reassigned only for DEF in platoon.js).
7 sim-orc-small-dead-bits: CONFIRMED all three (948 t dead store: next read is after reassign at 953; 884: S_DONE only set at 1062 for ladder/tower whose groups are exempt, gState>=2 only via morale.js _break after the exempt `continue`, 2088 skips S_DONE; 1095: _ringLadder declared with 5 params at lashed.js:180, single caller).
8 sim-ladder-sec-ring-magic: CONFIRMED (warlord.js:28 SEC_RING = 5 not exported; 3 and 4 are bare throughout warlord.js/company.js, so only export SEC_RING).
9 sim-tower-stuck-alert-wording: CONFIRMED (CLAUDE.md alert form; text only in sim.js:1125/1127; duplicate of find-xcut-uitext item 9 which proposes 'troops dismounting').
Next: decide exact fix for 1 (check _unlink handover against breachSeg/kill/_throwCheck order), check picker interplay 1+2, write final.

## Fix trials in a scratch copy (vso.nFOz/copy = cp of src + tools/autopilot.js; repo untouched, git status clean)
- Fix 1 (hand-over in _unlink, full unit scan; NOT this.engines, which is "a few ticks old" per sim.js:660 and missed the ladders in the micro-test): stack_c.mjs -> after killing the second ladder, ladderAt = first, lad 1, _startClimb true.
- Fix 4 (abandon timer also at l<2.5): tower_c.mjs -> tower 1 m from dock spills at t=40.0 ('Siege tower abandoned').
- Battles on the copy: three-hundred/auto/2 with fix 1 -> hash 4488350e (= golden). garrison/auto/1 with fixes 1+4 -> hash 22e10e92 (= golden). So these two fixes leave at least those two goldens alone.
- garrison/auto/1 figures: 119 picks, 63 from the fallback; 35 ladders up, 17 distinct ladders seen superseded (max 14 at once), 2 thrown; two towers killed by rocket with 50 aboard and target -1 (=> 25 survivors each into exempt miscGroup[ORC]; fix 3 will move the garrison goldens).
- One sample of "engine-list slot whose group is not exempt" in garrison: artifact of my sampling (checked alive only; engines list slots get reused by other units). Static proof for finding 6 stands (all four engines big => sz>0 => exempt at sim.js:198).
- git: kill()'s miscGroup fallback and _towerUnload's group date from 9f2f504 (Nov 22); _towerSpill and the `|| gShield[g]` foot check from db2309b (Nov 26, siege rework).
- Memory note feedback_ui_text_principles.md read: agrees with CLAUDE.md (alerts "what happened · where"); nothing else from memory used.

## FINAL VERDICTS (all 9 confirmed)
1 sim-ladder-stacked-head-cell (sim.js:1071, bug, medium): CONFIRMED. Fix = hand-over in _unlink (858-862): if ladderAt[c] !== L return; scan all units for another alive S_DONE ladder/tower with the same head cell and give it the cell; else clear. Reviewer's offsets (0,+4.2,-4.2 with mseg===k) do not work as written: +-4.2 m lands in the neighbor section's cell for most sections, and "drop the claim and re-pick" can pick the same section again. Giving each its own head / capping at one per section is a balance decision (half of garrison's raised ladders are duplicates). changesBattles: yes in principle; two goldens checked unchanged. Confidence high.
2 sim-pickladderseg-stale-gate-bound (1246, bug, low): CONFIRMED. Fix: N_WALL at 1246 and 1254. Moves every golden with ladders/towers/sappers (RNG stream); shifts balance a little toward the horde (fewer duplicate picks). Own commit + golden --update + npm run checks. Confidence high.
3 sim-tower-survivors-exempt-group (1129 / kill at 333, bug, low): CONFIRMED. Fix at sim.js:333: `let tg = this.target[i]; if (tg < 0 && out > 0) { tg = this.newGroup(ORC); this.gType[tg] = U.uruk; }`. Leave _towerUnload's gType alone unless wanted (would let the company on the wall lock shields). Moves garrison goldens. Confidence medium-high on facts, medium on intent.
4 sim-tower-foot-no-spill (1108, bug, low): CONFIRMED. Fix: in the l<2.5 wait add `if (tower && this.time - this.linkT[i] > 40) { if (this.ammo[i] >= 1) { alert; this._towerSpill(i); } this.linkT[i] = this.time; }` before return. Goldens checked unchanged (2 of 7).
5 sim-orc-uncrewed-engine-remnants (1138, dead, low): CONFIRMED. Keep the parentheses in 1197's `* (d.crew.need / Math.min(...))` so the float result is identical.
6 sim-ladder-foot-gshield-never-true (1108, dead, low): CONFIRMED. Drop `|| this.gShield[g]`.
7 sim-orc-small-dead-bits (948, dead, low): CONFIRMED (all three).
8 sim-ladder-sec-ring-magic (1083, debt, low): CONFIRMED. Export SEC_RING from warlord.js, import in sim.js; leave 3 bare (it is bare everywhere in warlord.js/company.js).
9 sim-tower-stuck-alert-wording (1127, debt, low): CONFIRMED. `Siege tower stuck · ${where}` / `Siege tower abandoned · ${where}`; same item as find-xcut-uitext #9 (apply once); look at it in the browser.
DONE. Output returned via StructuredOutput.
