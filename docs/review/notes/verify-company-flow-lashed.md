# Verify notes: company-flow-lashed (independent skeptic)

Read-only. Step 1: fetched reviewer's report via findings.js company-flow-lashed (prose notes; reviewer was stopped before final report). Reading it now, then going to code for each finding.

## Step 2 - report read; ids assigned (reviewer's own F-numbers kept, extra ones named)
Reviewer's report is prose notes (entries 1-8). Findings to verdict:
F1 path-cost literals; F2 F_RING/F_POSTG twice; F3 tg unused; F4 extra arg g; F5 mseg===map.seg twice; F6 mode/state literals;
F7 DCS/MAXG repeated + missing yy>=DH; F8 bd+400; F9 stale aim slot on re-form; F10 small dead items; F11 navGround twice;
F12 const min=2; F13 flow cost-0 source; F14 cliff step-off no height test (sim.js:500) + lad on lashed head; F15 trail spacing;
F16 straggler halts company; F17 MATE_WAIT comment; G1 gStallT not cleared (latent); S1 sim.js:948 t assigned never read;
D1 company.js header modes; D2 _gapSeek comment; X1 exports used only in-file (F_MARCH.., DX/DY, LASHED_COST).

Read so far (HEAD 6b288e9, review-snapshot commits only on top of reviewer's 4ecbb1b): company.js 1-548 full, flow.js full, lashed.js full,
sim.js 20-99, 370-569 (canEnter, _move), 690-869 (_nav, step, _startClimb, _climb, _unlink), 905-1104 (_orc archer/melee/ladder), warlord.js 1-110, 690-806.

Settled by reading (confirmed, no battle change):
- F1: sim.js:715 DOOR_COST, :718 WIRE_COST vs warlord.js:757 literal 310, :760 literal 70, lashed.js:304 literal 70. NOTE the three cost loops are not identical: lashed.js:301 gives a closed door cost 0 (a carried ladder cannot batter it), _nav adds the crowd count (sim.js:720). So a shared helper must cover only the terrain+obstacle part. DOOR_COST is not exported (sim.js:29); WIRE_COST is exported and imported nowhere.
- F2: lashed.js:364 exports F_RING=7,F_POSTG=6 (no importer); warlord.js:26-27 own consts. sim.js:989 `gField >= 6` = F_POST+1 (gField is slot+1: 1-3 sectors, 6 postern, 8 ring, 9 F_GATE).
- F3: company.js:345 tg, :363 `void tg;` only. F4: sim.js:1095 six args vs lashed.js:180 five params; only caller.
- F10 parts: :109 Math.min(max,110) (max is 110|45); :539 always true (blk has wire -> skipped at :532; _gapSeek is only called with a wire blk, :519); :57 `|| b <= 0` no-op (b<=0 with a trail falls into `b <= s0`, which overwrites hx,hy); _gapSeek result unread (:519); _ndx/_ndy written :190 only.
- S1: sim.js:948 `t = -1` never read (t re-assigned at :953 inside the if, not read after :957).
- X1: grep shows F_MARCH/F_LOOSE/F_STAND, DX/DY, LASHED_COST, WIRE_COST used only in their own files.
- F7 addition: DCS is also redefined in platoon.js:44 and support.js:8 (reviewer listed company.js:32, engines.js:17 only).
Next: orcBlock (F13 reachability), config (crew.min, DT, STEP), map cliff cz (F14), golden.js battles, docs wording (F15, F17), then scratch-copy battles for F9, F14, F15, F16, G1, F8.

## Step 3 - scratch copies and battle runs set up
Scratch dir (outside repo): /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/vcfl
 base/ = copy of src + tools/*.js + package.json; baseline first-night auto seed 1 in base reproduces golden a2c92072 (win 600 s, 64/91 v 1537/4165), 18 s CPU.
 mkvar.mjs makes one variant per fix (exact one-match string patches); run.sh runs one battle and appends a line to results.txt.
 Variants: f9 (company.js:291 + aimDirty), f14 (sim.js:500 + `&& this.cz[c1] <= this.cz[c0]`), f15 (_trailPush keeps overshoot), f16 (roll-call share clamped to 20 m at company.js:491-492 and :510),
 g1 (company.js:417 clears gStallT when not marching), f8 (lashed.js:275 `(Math.sqrt(bd)+10)**2`).
 Running in background, one at a time: first-night auto seed 1 for all six, then garrison auto seed 1 for all six. Results: vcfl/results.txt.
Golden reference (docs/baseline/golden.json): first-night auto a2c92072 win 600 s 64/91 v 1537/4165; garrison auto 22e10e92 win 1200 s 220/497 v 5427/18106.
Facts: orcBlock is set only on T.DOOR cells (sim.js:109), so in _nav a source has cost 0 only on a CLIFF cell (F13 reachability as the reviewer said). UNITS.ladder.crew.min = 2 (config.js:139) (F12). DT = 0.1, STEP = 3.3.

## Step 4 - stub tests and first battle results
(run.sh writes results into each variant dir: vcfl/<variant>/results.txt; collect with `cat vcfl/*/results.txt`.)
Stubs (vcfl/flow0.mjs, trail.mjs, geom.mjs), all run by me:
- F13 CONFIRMED (behavior): FlowSolver with a source on a cost-0 cell: 40x5 grid cost 10: normal source -> 50 40 .. 0 10 20; cost-0 source -> 8232 8222 8212 8202 0 0 0 8202 ...; with a second normal source 30 cells off everything outside the first source's 8 neighbors goes to the far one. Reachability: orcBlock only on DOOR cells, door gets DOOR_COST, so only a defender standing in a CLIFF cell in _nav (sim.js:707-715), or a CLIFF cell in an order's destination list (sim.js:1834, :1969). warlord.js:796 and sim.js:1835 already filter. Latent guard.
- F15 CONFIRMED (arithmetic): real _trailPush/_trailAt on a stub, straight march 80 s: place asked 20 m back is 20.0 m back at 2.5 m/s, 22.2 at 3.36, 23.5 at 3.57, 21.7 at 4.08, 25.2 at 4.8, 25.8 at 6.5, 27.6 at 10.5; 60 m -> 60.0 / 67.0 / 71.1 / 65.2 / 76.4 / 77.8 / 83.6. With the proposed _trailPush (keep overshoot, point set back along heading): 20.0 and 60.0 at every speed. engine-redesign.md:96 says "a point every 1.5 m".
- F14 geometry: 35901 CLIFF cells, 1051 with a non-cliff non-wall neighbor; of these 1025 have one at the same height or lower, 1048 have one within STEP, 26 have ONLY higher ones (dz +4..+11 m pairs exist: 69). 134 tier-0 non-cliff cells at cz>=8 beside a ring-wall cell, 40 of them with a CLIFF neighbor, none can be walked into from low ground by canEnter. So: the exception at sim.js:500 does let a man step up 4-11 m from a rock cell, and the reviewer's strict fix (`cz[c1] <= cz[c0]`) leaves 26 rock cells with no way out (3 with `<= cz[c0] + STEP`).
First-night auto seed 1 (golden a2c92072 win 600 s 64/91 v 1537/4165, laddersUp 7, breaches 0, firstWallT 210, peakOnWall 105, score 811):
- f9: 11c151cb win 600 s 71/91 v 1604/4165, laddersUp 7, breaches 0, firstWallT 210, peakOnWall 89, score 834  -> hash moves, mild.
- f14: a2c92072 unchanged.
- f15: 93380584 win 600 s 62/91 v 1429/4165, fled 18, breaches 1, laddersUp 6, firstWallT 425 (was 210), peakOnWall 87, score 704 -> hash moves.
- f16: 089d607b win 600 s 39/91 v 1690/4165, fled 24, breaches 1, laddersUp 5, peakOnWall 58, score 629 -> hash moves, clearly harder on the garrison (39 left against 64).
- g1: a2c92072 unchanged. f8: a2c92072 unchanged.
Garrison auto seed 1 runs for the same six are in progress.
Also settled by reading: F5 (mseg is map.seg, sim.js:51, neither reassigned), F6 extra sites: company.js:378 `state[e] !== 1`, lashed.js:135 `st !== 1 && st !== 5`, sim.js:950 `fm !== 1`.

## Step 5 - garrison auto seed 1 results for the six variants (golden 22e10e92 win 1200 s 220/497 v 5427/18106; base details: fled 344, breaches 11, gateT 1097, laddersUp 35, thrown 2, footholdT 839, firstWallT 800, peakOnWall 120, score 533)
- f9 : d8bea405 win 1200 s 158/497 v 5105/18106, breaches 7, gateT 1068, laddersUp 39, thrown 3, peakOnWall 57, score 495 -> hash moves; garrison ends 62 men weaker.
- f14: 22e10e92 UNCHANGED (and first-night unchanged): the upward step-off is not used in either golden battle; it is a matter of the fall-back ('keep') battle.
- f15: 77532a59 win 1200 s 226/497 v 4364/18106, fled 405, breaches 4, gate holds, laddersUp 24, thrown 0, peakOnWall 93, score 636 -> hash moves; horde does worse (1063 more dead, 7 fewer breaches).
- f16 (clamp 20 m): e9a44110 win 1200 s 247/497 v 3975/18106, fled 394, breaches 1, gate holds, laddersUp 19, peakOnWall 140, score 649 -> hash moves.
- g1 : 6003b93f win 1200 s 229/497 v 5624/18106, breaches 7, gateT 1081, laddersUp 39, thrown 0, score 538 -> HASH MOVES: so a stale gStallT is NOT merely latent (reviewer: "0 of 51 re-forms"): it bites on some other road than the loose->march re-form (analysis: on the re-form tick gLag is 0, so the clock is cleared anyway; the road left is march (clock running) -> F_STAND at the forming-up line or volley range -> march again with lag > 4 on the first tick -> dissolved at once). Probe added to count these.
- f8 : 22e10e92 UNCHANGED (and first-night unchanged).
F14 extra reading: the 26 rock cells whose only open neighbors are higher all lie on the Hornburg's rock right under the 12 m shelf (listed by vcfl/geom2.mjs); they can be entered only from the shelf or from another CLIFF cell (a leak), so the strict test traps only men who are already where they cannot be. `+ STEP` would let most of them up onto the shelf (dz 0.3-2.6), which is what is to be stopped. Strict it is.
Now running (background, sequential): probe.mjs base garrison hold; base keep (retreat at 1 s); f14 keep. Outputs vcfl/probe-*.json. probe.mjs counts: re-forms, stall dissolves, early stall dissolves (<14.5 s after marching again), company-ticks halted (lag>6) where the lag without the 1-2 men more than 40 m behind is <= 1.5, men in CLIFF cells / on shelf cells, climbs begun > 10 m from the ladder.

## Step 6 - probed baseline, garrison auto seed 1 holding the wall (vcfl/probe-base-hold.json; hash 22e10e92 reproduced, so the probes are passive)
F16 CONFIRMED by my own measurement:
- 51 re-forms (loose -> marching), 198 dissolves, 43 by the stall rule; one company re-formed 11 times, 8 companies 3 times or more (same as the reviewer's 51 / 11 / 8).
- company-ticks with mean lag > 6 (anchor halted): 3596; in 2447 of them (68%) the lag is made by 1 or 2 men more than 40 m behind their places and is <= 1.5 without them. Company-ticks with lag > 4 made the same way: 5210.
- examples: "t=505 g=178 uruk men 63 lag 4.4 without 1 far man -0.1 (far by 281 m)", "t=540 g=324 berserker men 44 lag 5.3 without 1 far man -0.5 (far by 257 m)".
- no man in a CLIFF cell or on the shelf in this battle (cliffMax 0, shelfMax 0), no climb begun more than 6.2 m from a ladder: F14 is not exercised here (agrees with f14 hash unchanged).
G1: my first probe saw 0 "early" stall dissolves, but it only looked at 1->2 transitions; halted -> marching -> dissolved inside ONE tick shows as 3->2 (company.js:302/:323 in _companyThink, then :461 in the same _companies pass). Probe extended (standThenStallSameTick); to rerun.
Overlap with findings already in docs/review/part6-findings.json: xcut-determinism F5 (grid sizes redefined: covers my F7), xcut-determinism F6 (state numbers, field slots, `const min = 2`: covers F2, F6-states, F12), sim-setup-move sim-move-enters-refused-cells (root of F14's men in rock cells), sim-startclimb-ignores-lashed-collapse (_lashedLoad result).
Variant f16b made: men more than 40 m behind are left off the roll (not clamped). To run on first-night and garrison after the keep probes.

## Step 7 - F14 measured in the fall-back battle (garrison seed 1, sim.orderRetreat() at 1 s, autopilot auto; the 'keep' check's battle, not a golden one)
vcfl/probe-base-keep.json (base, hash 5ac373ab, loss at 837 s, 0/497 v 9549/18106, lashed up 17, thrown 2, collapsed 12, climbed 302, arrived 124, fell 6: same as the reviewer's run):
 attackers in CLIFF cells: 778 entries, up to 224 at once, 181 at the end, 55 of them there for over 60 s; on the shelf (29 open cells at 8 m or more under the ring that cannot be walked to): 278 entries, 275 of them from a CLIFF cell, up to 77 at once, 69 at the end; 11 of 895 climbs begun more than 10 m from the ladder (max 13.54 m).
vcfl/probe-f14-keep.json (f14 = sim.js:500 with `&& this.cz[c1] <= this.cz[c0]`; hash 3da43622, loss at 822 s, 0/497 v 9642/18106, lashed up 17, thrown 2, collapsed 14, climbed 261, arrived 90, fell 4):
 CLIFF cells: 459 entries, up to 178 at once, 74 at the end, 33 over 60 s; shelf: 78 entries (15 from a CLIFF cell at the same height), up to 20 at once, 12 at the end; 0 of 736 climbs begun more than 6.1 m from the ladder.
F14 VERDICT: CONFIRMED (facts measured by me; fix effective: shelf entries -72%, far climbs gone, and FEWER men left standing in rock cells, not more, so the 26 dead-end cells are no problem in practice). Golden battles do not move (f14 hash unchanged on first-night auto and garrison auto); the fall-back battle does (outcome same: loss, 15 s earlier). The 63 shelf entries left come straight from non-cliff cells, i.e. _move's leaks (finding sim-move-enters-refused-cells), not this exception. The optional second part (do not set lad[cw] for a lashed ladder, lashed.js:215) is NOT recommended on its own: while men can still leak onto the shelf, that climb is their only way off it.
Side observation (not one of the reviewer's findings; from the gap probe in the f14 keep run): _gapSeek was called 6608 times, set a gap 3249 times; in all 3359 failures the nearest candidate failed the "leads on" test at company.js:544 and no other candidate was tried, though at least one other candidate passes that test (my probe's test is loose: a cell beyond the belt also passes it, so this is a lead, not a finding). The comment at company.js:533 says "wire on both sides of it along the belt"; the code (:534-535) takes any open cell with one wire neighbor.
Now running: probe base hold again (extended probe: G1 same-tick dissolves, gap stats), then f16b first-night and garrison.

## Step 8 - G1 seen in play; second roll-call fix measured
vcfl/probe-base-hold2.json (base, garrison auto seed 1, hash 22e10e92): standThenStallSameTick 1: "t=961.0 g=310 archer men 46: halted -> marching -> dissolved in one tick, stall clock from 64.0 s ago, lag 32.2".
 G1 VERDICT: CONFIRMED, and not latent: company.js:461's clock survives a halt (F_STAND) and dissolves the company the tick it steps off (company.js:323 then :461 in one _companies pass). Fix: clear gStallT whenever the company is not marching: company.js:417 `if (this.gForm[g] !== F_MARCH) { this.gSpd[g] = 0; this.gStallT[g] = -1; continue; }` (covers F_STAND and F_LOOSE; _reanchor alone, the reviewer's place, would NOT cover the F_STAND road, which is the one that fires). Golden: first-night auto unchanged (a2c92072); garrison auto moves to 6003b93f (win 1200 s, 229/497 v 5624/18106, breaches 7, gate 1081 s, laddersUp 39).
 gap probe on this battle: _gapSeek 2473 calls, 1449 set a gap, 1024 failed on the nearest candidate alone.
f16b (men more than 40 m behind left off the roll) : first-night auto bc06ab79 win 600 s 57/91 v 1602/4165, breaches 0, laddersUp 8, score 788; garrison auto 195c8cb5 win 1200 s 137/497 v 4950/18106, breaches 14, gate holds, laddersUp 26, firstWallT 625 (was 800), score 583.
f16 (share clamped to 20 m): first-night 089d607b win 39/91 v 1690/4165; garrison e9a44110 win 247/497 v 3975/18106, breaches 1.
 Both keep the win in both battles; the two battles pull opposite ways for each variant, so one seed does not say which is "gentler". Choice is a design one: clamp is continuous and keeps every man on the roll; cut-off drops only minorities under 15% of a company (a larger group halts the anchor before it is 40 m behind).
F13 fix thought through: with the guard `cost[s] !== 0 &&` a field whose sources are ALL on cost-0 cells comes out empty (today it is a usable field with every distance 8192 too high); in the mixed case the guard only removes the 8-cell sink round the bad source. Acceptable (warlord.js:796 and sim.js:1835 already drop such sources). Variant f13 made to prove golden does not move.
Now running: f13 on first-night and garrison, then f8 in the fall-back battle (probe).

## Step 9 - last runs; all verdicts
f13 (flow.js:56 `cost[s] !== 0 &&`): first-night auto a2c92072 and garrison auto 22e10e92 both UNCHANGED.
f8 in the fall-back battle (vcfl/probe-f8-keep.json): hash 5ac373ab UNCHANGED (17 lashed ladders up in it). So F8's wider prefilter changed nothing in three battles: arithmetic nit only.
gField values (for F2/F6): 0, 1-3 sectors, 5 = F_HUNT+1 (warlord.js:311), 6 = F_POST+1, 8 = F_RING+1, 9 = F_GATE; sim.js:989 `>= 6` = `> F_POST`.
D1: engine-redesign.md:120 and company.js:17-18 both give "standing" as crossbows at volley range only; company.js:328 also uses F_STAND (+gHold) for the halt at the forming-up line.

VERDICTS (all established by my own reading; the starred also by my own runs)
cfl-f1  path-cost literals (lashed.js:304, warlord.js:757,760)        debt low  CONFIRMED  no battle change
cfl-f2  F_RING/F_POSTG defined twice (lashed.js:364, warlord.js:26)   debt low  CONFIRMED  no change (same as xcut-determinism F6)
cfl-f3  company.js:345 tg / :363 void tg                              dead low  CONFIRMED  no change
cfl-f4  sim.js:1095 sixth argument g                                  dead low  CONFIRMED  no change
cfl-f5  lashed.js:73 same test twice                                  dead low  CONFIRMED  no change
cfl-f6  mode/state literals (sim.js:923.., company.js:314,378, lashed.js:135,326) debt low CONFIRMED no change (states part = xcut-determinism F6)
cfl-f7  DCS/MAXG repeated, lashed.js:278 no yy>=DH                    debt low  CONFIRMED  no change (= xcut-determinism F5, plus MAXG and the bound)
cfl-f8* lashed.js:275 bd + 400                                        bug  low  CONFIRMED as arithmetic; fix moved none of 3 battles (2 golden + fall-back)
cfl-f9* stale aim slot on re-form (company.js:291)                    bug  low  CONFIRMED  golden moves: first-night 11c151cb (71/91 v 1604), garrison d8bea405 (158/497 v 5105), both still wins
cfl-f10 small dead items in company.js                                dead low  CONFIRMED  no change
cfl-f11 navGround built in two places                                 debt low  CONFIRMED  no change
cfl-f12 `const min = 2` twice in lashed.js                            debt low  CONFIRMED  no change (in xcut-determinism F6's plan)
cfl-f13* flow.js:56 cost-0 source                                     debt low  CONFIRMED (stub); guard moved neither golden battle
cfl-f14* sim.js:500 step off rock with no height test                 bug  medium CONFIRMED (fall-back battle measured); strict fix; golden unchanged, fall-back battle 5ac373ab -> 3da43622 (loss 837 s -> loss 822 s)
cfl-f15* trail spacing (company.js:84-93)                             bug  medium CONFIRMED (stub); golden moves: first-night 93380584 (62/91 v 1429, 1 breach), garrison 77532a59 (226/497 v 4364, 4 breaches), wins
cfl-f16* one straggler halts a company (company.js:491, :510)         bug  medium CONFIRMED (68% of halted company-ticks); clamp 20 m: first-night 089d607b (39/91 v 1690), garrison e9a44110 (247/497 v 3975); cut-off 40 m: bc06ab79 (57/91 v 1602), 195c8cb5 (137/497 v 4950); all wins. Recommend the clamp (continuous; the cut-off makes a group rejoin the roll in one jump).
cfl-f17 MATE_WAIT comment / doc                                       doc  low  CONFIRMED  comment and doc only
cfl-g1* gStallT survives a halt (company.js:461)                      bug  low  CONFIRMED, seen once in garrison auto (t=961 g=310); fix at company.js:417, NOT in _reanchor; first-night unchanged, garrison 6003b93f (229/497 v 5624), win
cfl-s1  sim.js:948 `t = -1` never read                                dead low  CONFIRMED  no change
cfl-d1  company.js header: mode 3                                     doc  low  CONFIRMED  comment/doc only
cfl-d2  _gapSeek comment                                              doc  low  CONFIRMED as I read it (company.js:533 "wire on both sides" vs one wire neighbor at :534-535); reviewer left no detail. Lead for later: only the nearest candidate is tested at :543-544; 41-51% of calls fail on it.
cfl-x1  exports used only in their own file                           dead low  CONFIRMED  no change
Nothing refuted. Corrections to the reviewer: G1 is live, and its fix belongs at company.js:417; F14's second part (lad off for lashed heads) should not be done alone; F7 misses platoon.js:44 and support.js:8; F1's three loops are not identical (do not fold the door price or crowd term into one helper).
Repo untouched by me (all work under scratchpad/vcfl and this notes file).
