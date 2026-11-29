# verify-tools-sim: skeptic's notes (read-only pass over tools/headless.js, autopilot.js, golden.js, matrix.js, checks.js)
Step 1: fetched the reviewer's report (20 findings). Ids:
checks-stuck-sample-float-time, golden-update-records-errors, headless-args-nan-and-missing, headless-garrison-opt-unvalidated,
matrix-args-silently-ignored, checks-tanks-layout-depend-on-order, checks-silence-index-past-log, checks-hunter-air-count,
checks-rifles-killed-target-counted-open, headless-captains-in-reserve-not-counted, checks-dead-bits, checks-keep-replays-shared-battles,
checks-stated-limits-differ, golden-stale-keys-never-reported, headless-error-path-drops-stack, tools-magic-numbers-match-sim,
golden-header-each-challenge, checks-comment-three-or-four-battles, matrix-header-example-recon, headless-header-omits-garrison
Next: read tools/headless.js, golden.js, matrix.js in full, then checks.js.

## Read in full: tools/headless.js (1-155), golden.js (1-93), matrix.js (1-55), checks.js (1-452), autopilot.js (1-109). Scratch dir: scratchpad/vts.jLkM

### checks-stuck-sample-float-time (checks.js:125) -- CONFIRMED
sim.js:735 `this.tick++; this.time += DT` (DT 0.1, config.js:8). Summed 0.1 in Node over 24000 ticks: of the 240 ten-second marks only 96 pass
`t % 10 < 0.05`; passing marks are 20-70 s and 310-1200 s; none at 10, 80-300, or after 1200. No non-mark second passes. Fix `sim.tick % 100 === 0`
is right (block is already behind `if (sim.tick % 10) continue`). No battle change (instrument only). Risk: n60/worst will read higher; reviewer measured
two battles only (first-night/1, garrison/1 unchanged verdict), the other five shared battles unmeasured, so the stuck check could move toward its limits.
(captains spread test `Math.abs(sim.time - 120) > 0.06` is fine: time at tick 1200 is 119.99999999999746.)

### golden-update-records-errors (golden.js:63, 77-82) -- CONFIRMED by reading
Child failure -> empty stdout -> JSON.parse throws -> resolves "ERROR ..." string -> --update branch writes {...old, ...now} and exits 0. Exit code never read.
Fix: in --update refuse if any value of `now` starts with 'ERROR' (print keys, exit 1, do not write). No battle change.

### headless-args-nan-and-missing (headless.js:108-125) -- CONFIRMED by running
`--max abc`, trailing `--max`, positional `first-night auto`: t:0, "time limit", exit 0. `--seed abc`: seed null in output, plays (opt.seed || 1). Trailing
`--preset` / `--policy`: default garrison / none. Trailing `--opt`: raw TypeError stack at line 111, exit 1 (parseArgs is outside the try at 133).
Also seen: HORDE=abc env -> NaN -> ignored silently (same family; fold into fix). Fix as proposed is right; no battle change.
Side observation (not a finding from the report): `--max 1` stops at t 1.1 because sim.time < max is tested on the float sum; golden pins max 2400/400 so leave alone.

### headless-garrison-opt-unvalidated (headless.js:119, 28-30) -- CONFIRMED by running
scenarios.js:519-521 only knows 'ref' and 'rifles' (anything else = empty, 'empty' is documented in README:338 and engine-redesign.md:231).
`--preset escalade --garrison reff` -> def0 0, "The garrison was wiped out." t 0.5, exit 0. `--opt cprate=9` -> same cp numbers as stock.
Keys the sim reads (grep of opt.X in src): ammoMult sandbox cpStart cpRate cpCap support dawn rout morale seed (all in DEFAULT_OPTIONS) + aimSector (director.js:129).
`pacing` is read nowhere in src. Fix: validate in runBattle (so golden/matrix/children get it): garrison in {ref, rifles, empty}; opt key in DEFAULT_OPTIONS keys minus
'support' (bare support=... would replace the table with a scalar) plus aimSector; support.<kind> with kind in DEFAULT_OPTIONS.support. No battle change.

### matrix-args-silently-ignored (matrix.js:10-15, 49-54) -- CONFIRMED (ran `--seeds 2,3`: header only, exit 0; rest by reading)
get() only looks up the names it knows; --horde not in the forwarded list (HORDE env does reach children through inherited env); no process.exit; the per-cell
summary filters errors out so a cell with one crash prints wins 2/2. Fix as proposed. No battle change.

### checks-tanks-layout-depend-on-order (checks.js:325-327, 430) -- CONFIRMED by running
scenarios.js:11-13 module-level nextId, reset only in buildPreset (513); scenarios.js:149 `mulberry(g.id * 7919 + 13)` seeds jitter. Scratch t6.mjs: tanks scenario
fresh: first id 1, hash0 0f342630; again in-process: id 49, ee4b6aed; after a garrison build: id 317, 5f05cb3d (same t=0 hashes as the reviewer). Layout sim hash also
differs with ids (orc count the same). `node tools/checks.js tanks` alone (id 1): PASS, 282 blows, 8 s. Fix (export resetGroupIds from scenarios.js, call in tanks and
before each layout build) is correct; buildPreset keeps its reset so no game battle changes; golden unaffected (golden goes through buildPreset).
Next: silence index, hunter air count, rifles classification, captains in reserve, dead bits, keep replays, limits, stale keys, error path, magic numbers, docs.

### checks-silence-index-past-log (checks.js:293-295) -- CONFIRMED by reading (rare path)
shotLog gets one entry per tick%10===0 (index j = shots up to time j+1). Surge alert raised in _warlord (sim.js:768, tick%10===6; warlord.js:547), so
s.t = X.6, at = X+1. If the battle ends at ticks 10X+6..10X+19 the log has at most X+1 entries, log[at] is undefined, rate(at, min(len-1, at+15)) reads
log[a][k] with a past the end -> TypeError (the guard tests `a < 0 || b >= log.length`, b is clamped, a is not). Ending at 10X+20..29: a === b -> 0/0 NaN -> not judged.
first-night/1 measured: 600 log entries, 0 surges (not hit there). Fix `if (at >= log.length - 1) continue;` before `after`, with n++ moved below it (or a separate count).

### checks-hunter-air-count (checks.js:235, 243) -- CONFIRMED by reading
P.calls is pilot.calls (checks.js:36), incremented only inside autopilot's call() (autopilot.js:13); the hunter uses sim.callSupport directly. support.js:90
has sim.cpStats.calls (all kinds, both callers), no per-kind count. Fix: closure counter in hunt(); return it (e.g. P.hunterAir = n) and print both.

### checks-rifles-killed-target-counted-open (checks.js:75) -- CONFIRMED by reading + measured
_fire (sim.js:1451-1549) only decrements ammo after tA[i] holds a live ORC target and never clears it; so after a counted shot t >= 0 always, and !alive[t]
means this call killed it (kill() sim.js:296-351 leaves grp/crewOf/x/y intact; free.push(i) is the last line, and nothing spawns between the kill and the
return of _fire except a tower's own spill, which happens before its slot is freed). Scratch harness (checks_patched.mjs, first-night/1 auto, hash a2c92072 =
golden): counted open 6907 / near 2170 / far 438; of the open ones 774 were dead-open, 174 dead-near-shield, 25 dead-far-shield; t<0 never. So far-shield is
under-read by 25/463 here. Fix as proposed. Risk: the far share goes up a little (first-night alone is 4.6% -> 4.9%; the limit of 2% is on the sum of all battles).

### headless-captains-in-reserve-not-counted (headless.js:81, 94) -- CONFIRMED by running
t=0: first-night "captains alive 1/3", garrison "5/23". director.js:50-52 puts reserve captains in dir.cmdReserve and in stats.startOrc.chief; _arrive (121)
moves them out as they spawn; morale.js:147 counts them as alive. Fix `captains += sim.dir ? sim.dir.cmdReserve : 0` (sim.dir can be null: headless.js:88 guards it).
Note _dropReserves (director.js:175) zeroes cmdReserve on a rout, so after a rout they read as gone, which matches fled.

garrison/1 patched run: hash 22e10e92 (= golden), rifle open 30910 / near 3921 / far 55, dead-far 11, dead-near 252 (exactly the reviewer's numbers), stuck old and
tick-test both n60 0 worst 30, surges at 928.6 and 1123.6 (log 1200 long: fine). Background job playing three-hundred/1, escalade/1, siege-train/1, flood/1,
garrison/2 the same way -> scratch vts.jLkM/rest.out (to see whether the stuck fix moves n60/worst on the other shared battles).

### checks-dead-bits (checks.js:103, 147, 309) -- CONFIRMED (grep)
`x0` in checks.js: line 41 (array), 103 (record field), 147 (array). No `.x0` read anywhere; the crews check reads only r.crewed, r.life, r.idleEdge, r.idle
(so `key: d.key` in the same record is unread too; harmless label, may stay). x0 = Float32Array.from(sim.x), sim.x is MAX_UNITS long (sim.js:56-59), spawn caps
n at MAX_UNITS (sim.js:224) -> `i < x0.length` always true. Line 309 `(p, w)`: w unused. Fix as proposed. No battle change.

### checks-keep-replays-shared-battles (checks.js:362, 391) -- CONFIRMED by reading
Hold loop: play(preset(p.key, seed), { policy: 'auto' }) for the six visible presets x seeds 1-3; battles() plays the same call for seed 1 of each and garrison/2
(line 185/188), no hooks in either -> 7 of 18 are repeats (preset() resets group ids via buildPreset, so they are the same battle). keep does not memoize and deep
calls CHECKS.keep[1]() when keepDoors is null, so `checks.js deep keep` runs keep twice and pushes two 'keep' verdicts. Fix as proposed (battles() adds no cost to
`checks.js keep` alone: all 7 shared battles are among the 18). No battle change.

### checks-stated-limits-differ (checks.js:340, 342) -- CONFIRMED by reading
`wander <= 31` vs "(limit 30)"; `offArc <= shots * 0.001` vs "(wanted none)". Recorded runs show 6 m and 0, so nothing is near either limit. Prefer changing the
TEXT to what is tested ("limit 31", "along a wall (limit 0.1%)") over tightening the tests: text only, no verdict can move.

### golden-stale-keys-never-reported (golden.js:80, 87) -- CONFIRMED by reading
Update merges {...old, ...now}; compare iterates Object.keys(now) only. golden.json has 13 keys today, all live. Fix as proposed; keep the merge for --quick --update.

### headless-error-path-drops-stack (headless.js:133; golden.js:63; matrix.js:27) -- CONFIRMED, fix needs a correction
catch prints err.message only. Seen in my own run: an UNCAUGHT error (trailing `--opt`) prints "file:///...:111 / source line / ^ / blank / TypeError... / at ... /
blank / Node.js vNN" so `.pop()` in golden/matrix would give "Node.js v..." for any uncaught crash, and for a printed stack the last frame. "First non-empty line"
(the reviewer's fix) is right for a printed err.stack but still wrong for an uncaught one (first line is the file:// location). Better: pick the first line matching
/^\w*Error\b|^Error:/ and append the first "    at " frame; fall back to the first non-empty line.

### tools-magic-numbers-match-sim (checks.js:146, 168; autopilot.js:14, 62) -- CONFIRMED
sim.js:23-33: FINE = 2 exported as FINE_CELL, OCS = 16 exported as LOSS_CELL, S_DONE = 3. checks.js imports FINE_W/FINE_H and S_DONE but divides by literal 2;
autopilot.js imports LOSS_CELL as OCS and writes `+ 8` and `!== 3`. Same values after the change, so the stand-in's calls and the golden hashes cannot move.

### doc findings -- all CONFIRMED by reading
golden-header-each-challenge (golden.js:9 vs BATTLES 23-28: three of six challenges, three-hundred auto on seed 2).
checks-comment-three-or-four-battles (checks.js:179 vs 188: seven battles). CORRECTION to the fix: do not delete docs/baseline/checks.txt; docs/roadmap.md:98 cites
  docs/baseline/ as the milestone-1 starting record ("behavior checks (24 of 25 pass ...)"). It is a dated snapshot, not a current reference: leave it, or add a dated
  note; regenerating it would overwrite the starting point the roadmap compares against. Only package.json scripts and tools were grepped: nothing reads the file.
matrix-header-example-recon (matrix.js:4, 11): no `recon` in PRESETS (keys: first-night garrison three-hundred escalade siege-train flood benchmark empty); the
  hard-coded default equals PRESETS.filter(!hidden && key !== 'empty') in order today.
headless-header-omits-garrison (headless.js:6-8 vs 119; README:338, engine-redesign.md:231 document ref|rifles|empty).

Extra demonstrations (all in scratch, repo untouched):
- golden: scratch copy (golden_scratch.mjs, writes golden_scratch.json) with BATTLES = one unknown preset: `--update` prints "recorded 7 hashes", exit 0, the file holds
  "ERROR unknown preset ..." as the reference, and the next compare prints "same ... all 7 identical", exit 0. golden-update-records-errors demonstrated.
- uncaught error in headless ends stderr with "Node.js v22.23.5": that is what `.pop()` in golden.js:63 / matrix.js:27 would show.
- silence arithmetic: log of X+1 entries, at = X+1 -> "Cannot read properties of undefined (reading '2')"; with X+2 entries -> NaN.
- three-hundred/1 patched: hash 13328136, stuck old = tick-test = n60 0 / worst 50; rifle far 138 (+13 dead-far), near 1264 (+95 dead-near); one surge at 315.6.
- group ids are consumed only at scenarios.js:149 (jitter in groupPositions, called at spawn, sim.js:186), so resetGroupIds() (or renumbering ids in the check) is safe.
Waiting on: escalade/1, siege-train/1, flood/1, garrison/2 patched runs (stuck old vs tick-test).

## All seven shared battles measured with the patched scratch instruments (one at a time; each hash printed)
battle            hash      stuck old (n60/worst)  stuck tick-test  rifle far / dead-far / total rounds
first-night/1     a2c92072  0/30                   0/30             438 / 25 / 9515
garrison/1        22e10e92  0/30                   0/30             55 / 11 / 34886
three-hundred/1   13328136  0/50                   0/50             138 / 13 / 24621
escalade/1        89f7b017  0/10                   0/20             39 / 6 / 13477
siege-train/1     d8972b60  0/10                   0/10             53 / 6 / 6424
flood/1           857d1469  1/90                   1/90             185 / 10 / 20599
garrison/2        f4d3758b  1/90                   1/90             163 / 11 / 36445
Stuck fix: totals stay n60 2 (limit 150), worst 90 (limit 120); only escalade's worst reads 10 -> 20. Verdict does not move.
Rifle fix: far share 1071/145967 = 0.73% -> 1153/145967 = 0.79% (limit 2%). Verdict does not move.
Surges in these battles: 928.6, 1123.6, 315.6, 641.6, 711.6, 624.6, 827.6 s, all far from the end of their logs: the silence crash is not hit today.

## Final verdicts: 20 of 20 confirmed (none refuted, none uncertain). Corrections to proposed fixes:
- headless-error-path-drops-stack: pick the "Error" line (+ first frame), not just the first non-empty line; uncaught errors end with "Node.js vNN".
- checks-comment-three-or-four-battles: do not delete docs/baseline/checks.txt (roadmap.md:98 cites it as the milestone-1 record); comment fix only.
- checks-stated-limits-differ: change the text, not the test.
- headless-garrison-opt-unvalidated: validate inside runBattle; exclude bare `support` from the allowed keys.
- headless-args-nan-and-missing: also HORDE env NaN.
No fix changes battle outcomes; golden hashes cannot move (only tools/ plus one new export in src/scenarios.js).
Nothing from memory was used. Repo left untouched (git status clean after all runs).
