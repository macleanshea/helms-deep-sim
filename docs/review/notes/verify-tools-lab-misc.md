# verify-tools-lab-misc: skeptic's notes
Step 1: fetched reviewer's report (18 findings) via findings.js tools-lab-misc. Ids:
shots-compare-vacuous-pass, shots-server-orphaned-on-launch-failure, uicheck-server-orphan-and-unverified,
shots-compare-stale-files, lab-worth-uses-nominal-points, lab-marginal-change-without-base, lab-unguarded-arguments,
lab-worker-failures, tools-preset-not-validated, lab-plot-unused-names, maplint-dead-layout-option,
maplint-build-garrisons-unchecked, tools-copied-constants, plot-node-version, lab-base-garrison-cost-label,
lab-header-stale, shots-baseline-dir-missing, plot-shots-maplint-headers.
Next: read tools/shots.js, tools/uicheck.js fully; then lab.js, plot.js, maplint.js.

## shots.js / uicheck.js (read both in full)
Environment: Playwright IS resolvable here (/opt/node-tools/node_modules/playwright via NODE_PATH); I did not run real shots (minutes of software rendering).
Scratch dir: scratchpad/vtools (stub playwright whose chromium.launch rejects, used via NODE_PATH override).

- shots-compare-vacuous-pass: CONFIRMED by reading. shots.js:173-192: a view with no reference prints "(no reference)" and `continue`s, nothing recorded;
  `fails` empty -> prints "identical", exit 0 (line 198). If ref dir missing, existsSync false for all -> all "(no reference)". docs/baseline/shots is absent from repo
  (ls docs/baseline: checks.txt golden.json maplint.txt matrix.txt). Fix as proposed: fail if ref dir missing; count compared; exit 1 if compared===0;
  list views without a reference. Extra: "fails" can hold 'page errors', then the summary prints "DIFFERENT: page errors" (cosmetic). No battle change.
- shots-server-orphaned-on-launch-failure: CONFIRMED by run. Stub playwright, `node tools/shots.js --port 5291 --no-battle` exits 1 and
  `pgrep -af 'server.js 5291'` still lists the server; a second run fails "server.js exited (1): ... Unhandled 'error' event". Killed leftover.
  Fix: launch inside try, `finally { if (browser) await browser.close(); server.kill(); }`. No battle change.
- uicheck-server-orphan-and-unverified: CONFIRMED part 1 by run (stub; server.js 5193 left after exit 1; killed). Part 2 by reading: uicheck.js:14 port fixed 5193,
  :18 stdio 'ignore', no 'exit' handler, :19 fixed 700 ms wait -> if port is held, own server dies silently and page loads from the holder. Fix as proposed
  (shared serve() helper or minimal: exit handler + launch in try). No battle change.
- shots-compare-stale-files: CONFIRMED by reading. shots.js:173 loops over readdirSync(out), not over views shot; default out ./shots is reused; --only/--no-battle
  leave earlier files to be compared. Fix: record names written in shoot(), loop over them. No battle change.
Next: lab.js findings (run scripts), plot.js, maplint.js.

## lab.js (read in full, 383 lines); scripts in scratchpad/vtools (lab1.mjs, wk.mjs, labcwd/)
- maplint-dead-layout-option: CONFIRMED. scenarios.js horde() (248-326) reads mix.waves/kinds/ladders/trolls/rams/sappers/catapults/chiefs/towers/sizes and m.uruk/archer/berserker/warg
  (m = defaults spread with mix). `layout` read nowhere (grep src tools: only maplint.js:48, checks.js:327, :430 pass it; renderer's map.layout is unrelated).
  Fix: drop `layout: true` at maplint.js:48 (and checks.js:327, :430). No output change, no battle change.
- lab-base-garrison-cost-label: CONFIRMED by script. BASE = 600+180+150+120+120+180+80 = 1,430 at today's costs. lab.js:58 comment says 1,470; :212 heading says 1,510.
  docs/lab/baseline.md heading says 1,470, after1-3.md say 1,510: label was hand-edited as costs moved and is stale again. Fix: compute BASE_COST and interpolate; drop number in comment.
  Leave docs/lab/*.md and engine-redesign.md:54 (records). No battle change.
- lab-worth-uses-nominal-points: CONFIRMED (numbers reproduced without battles). Duel garrison cost: howitzer 1,100, ifv 1,300, tank 1,360 vs nominal 1,200.
  tp0 measured: wall/towers 1,634 (k=1) and 4,142 (k=2.5) vs 1,200/3,000; wall/siege 1,464/3,442; escalade 1,242; open/mixed 1,244. lab.js:200 uses stop*k.
  stop = 1 - tpEnd/tp0 so exact figure = stop*tp0/defPts0 = (tp0-tpEnd)/defPts0. Effect is material for conclusions: tank 1.75 (docs/lab/after3.md) would read ~1.54.
  Fix: line 200 `ms = mean(q.map((r) => (r.tp0 - r.tpEnd) / Math.max(1, r.defPts0)))`. Do NOT change pack() (changes experiment definitions; breaks comparison with docs/lab records).
  Risk: new "Worth" tables not comparable with recorded docs/lab/*.md (wall column rises 3-38%, tank/ifv fall, howitzer rises). Tool-only; no battle change.
- lab-marginal-change-without-base: CONFIRMED by run. summarize() on two synthetic mg rows -> `| mg | siege | 2/2 | 80% | 60% | +80 | +60 |`. Fix: when !base.length print "—" in both change cells.
- lab-unguarded-arguments: CONFIRMED all three by run from scratch cwd: `--sets scale --filter zzz` and `--sets dule` -> exit 0, lab-out/lab.json overwritten with [];
  `--list --search escalade --n 3` -> `{ undefined: 6 } total 6`; `--jobs abc` -> exit 13 (unsettled top-level await), nothing written.
  Fix as proposed (exit 1 on no jobs after --list; `+get('jobs', 0) || os.cpus().length`; count by e.set || e.preset).
- lab-worker-failures: CONFIRMED by reading + Node demo (wk.mjs): worker throwing outside its try -> main dies exit 1 via unhandled 'error'; worker exiting silently -> exit 13.
  lab.js:370 counts failed, nothing sets exit code. Reviewer's fix INCOMPLETE: with an 'error' handler that only bumps done, a dead worker stops feeding; if all die
  (module load failure) done never reaches jobs.length -> still exit 13. Corrected: resolve when every worker has exited (count live in 'exit' handler), 'error' handler logs,
  missing = jobs.length - rows.length, write rows anyway, process.exitCode = missing ? 1 : 0.
Next: tools-preset-not-validated, unused names, copied constants, headers, maplint ref garrisons, plot node version.

## plot.js, maplint.js, remaining lab findings
- tools-preset-not-validated: CONFIRMED by run. `plot.js --preset nosuch --at 1` writes nosuch-0001.png "def 91 orc 4165", identical to first-night. plot.js with no --at/--every: exit 0, 0 files.
  search1.mjs: buildPreset(map,'garrison',false,'empty') -> design false, budget 9,571 = stock defenders; randomGarrison adds 9,569 more -> 19,140 pts fielded (double garrison).
  'nosuch' -> first-night doubled (1,724 + 1,722). Fix: validate in the CLI blocks (plot.js: import PRESETS, exit 1 on unknown preset and on empty `at`; lab.js: each --search
  name must be a PRESETS entry with design). Keep buildPreset's fallback (the app relies on it). No battle change.
- lab-plot-unused-names: CONFIRMED by grep. workerData only at import (22) and as an option key (368); PRESETS only at 28; ORC only at 33; pad only at 175;
  `key` param unread in randomGarrison (249-298), sole caller lab.js:304; inner V at 251 shadows equal module V at 38; plot.js U only in import (17).
  No other file imports lab.js or plot.js except lab.js's own dynamic import of plot.js (drawSim, png). If PRESETS gets used for validation keep that import.
- maplint-build-garrisons-unchecked: CONFIRMED by script ml.mjs. Without the 4th arg escalade/siege-train/flood have 0 defender groups (2240/2572/2664 placed = horde only);
  with 'ref' 35/52/54 groups, 2387/2387, 2737/2737, 3018/3018, none short. Fix: maplint.js:31 pass 'ref'. docs/baseline/maplint.txt is already stale (from 7dc5db1: no Build presets,
  older check names) and read by nothing, so re-recording is optional. Line counts in maplint output for the three presets change. No battle change.
- tools-copied-constants: CONFIRMED each by reading/import: rifle cost 10 (lab.js:292 x2); S_FLEE = 4 exported (sim.js:33); colsFor private at scenarios.js:104 (lab copy lacks Math.max(1,..));
  SANDBOX_OPTIONS = {sandbox:true,dawn:0,rout:0.01} (scenarios.js:532) equals maplint.js:49 literal; navHeavy.step 1.6 (sim.js:124) vs maplint.js:136; LAYOUT.keep cx 960 cy 710 r 72 = uicheck.js:78 K.
  Correction to fix: maplint.js already has module-level `sim` at line 61, before line 136, so `sim.navHeavy.step` works directly (use it in the message too; prints 1.6 as before).
- plot-node-version: CONFIRMED. /opt/node22/CHANGELOG.md: "zlib: expose zlib.crc32()" under Version 22.2.0. package.json has no engines; README names no Node version. Low value.
- lab-header-stale: CONFIRMED. lab.js:18 "six times their number" vs :78 tp = n*cost*1.5 -> 5 / 15 / 12.5 Uruk-hai per rifle / mg / grenadier; heading :224 says 1.5 times their worth.
  Usage block 3-7 lacks --search/--n/--jobs/--every/--box/--by (parsed at 352-364).
- plot-shots-maplint-headers: CONFIRMED by reading. plot.js:8 only --by company; :65 has state; :76-83 parse --seed --max --sandbox --garrison --policy --fall. shots.js: --tolerance :190,
  --port :32, --no-assets :27 unmentioned; tolerance compared as a share (0-1) while the table prints percent. maplint.js:7 names src/map.js; layout lives in src/layout.js.
- shots-baseline-dir-missing: CONFIRMED. docs/baseline has 4 files, no shots; git log --all -- docs/baseline/shots empty; check-ignore: .gitignore:4 `shots/` matches docs/baseline/shots/*;
  `out/` not ignored (README:381-382 examples write there). Owner decision which way; see verdict.
All 18 settled: 18 confirmed (two with corrected fixes: lab-worker-failures, tools-copied-constants). Checkout left unmodified (git status clean).
