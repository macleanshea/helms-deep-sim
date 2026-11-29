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
