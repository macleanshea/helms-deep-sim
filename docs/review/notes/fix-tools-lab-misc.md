# fix-tools-lab-misc: running notes

Worktree /home/user/hd-wt/tools, branch part6-tools. Start: HEAD 63a02fb (20 earlier fix commits from the tools-sim stage; see git log cb4870c..HEAD).
Step 1: print the list with fixlist.js tools-lab-misc, save to notes/fixlist-tools-lab-misc.txt, read it.

Plan (18 findings; list saved in notes/fixlist-tools-lab-misc.txt; scratch dir scratchpad/ftl; baselines there:
maplint-before.txt/.json, lab-list-before.txt, golden-quick-before.txt). Order: shots/uicheck server -> shots compare ->
lab.js fixes one by one -> plot/lab presets -> unused names -> copied constants -> maplint -> package/README -> headers.
Note: while I worked, `node /home/user/hd-wt/app/server.js 5193` (another team's uicheck) was listening on 5193: the
exact case of uicheck part 2.

1. shots-server-orphaned-on-launch-failure + uicheck-server-orphan-and-unverified: FIXED (one commit, see git log:
   "shots and uicheck stop their server when Chromium will not start...").
   New tools/browser.js exports serve(root, port) (shots.js's serve, plus a plain message for EADDRINUSE) and
   LAUNCH_ARGS. shots.js main(): launch moved inside the try, finally closes the browser only if it exists.
   uicheck.js: spawn + 700 ms wait replaced by `await serve(root, port)` (exit 2 with one line if it rejects),
   launch inside the try, --port added (default 5193), header line updated.
   Checked with the checker's stub Playwright (scratchpad/vtools/stub): shots --port 5381 exit 1, no server left;
   uicheck --port 5382 exit 1, no server left. With `node server.js 5383` already running: uicheck --port 5383 prints
   "server.js exited (1): port 5383 is in use (give another with --port)", exit 2; shots the same message, exit 1.
   Real browser runs of both come with the final checks.
Next: shots-compare-vacuous-pass + shots-compare-stale-files (same loop, one commit).

2. shots-compare-vacuous-pass + shots-compare-stale-files: EDITED, NOT YET COMMITTED (tools/shots.js is modified in
   the worktree). main(): exit 2 "no reference set at <dir>" before serve() when the --compare directory is missing;
   `shot` array filled by shoot(); compare loop runs over `shot`, counts `compared`, collects `missing` and `differ`;
   prints "<n> compared, <m> without a reference", then DIFFERENT: ... / identical / nothing compared; a run that
   compared nothing exits 1; 'page errors' no longer listed under DIFFERENT.
   Test running in the background (waits for /tmp/hd-browser.lock): cases A, B-before, D-before, B-after, C, D, E ->
   scratchpad/ftl/shots-compare-cases.out (before = /home/user/helms-deep-sim/tools/shots.js, read only, port 5385).
   Commit tools/shots.js once the output shows: B-after "1 compared ... identical" exit 0 with no line for whole-map or
   gatehouse; C exit 2; D "0 compared, 1 without a reference / nothing compared" exit 1; E DIFFERENT exit 1.
   DO NOT edit tools/shots.js (header finding) until that job has finished.

3. lab-worth-uses-nominal-points: FIXED (commit "The lab's worth figure divides ..."). lab.js summarize(): ms is now
   mean((tp0 - tpEnd) / max(1, defPts0)); the Worth sentence says "both as fielded" so new summaries can be told from
   the recorded ones. pack() untouched. Not added to docs/worklog.md (this stage may only correct wrong references
   there): coordinator should note that Worth tables from this commit on are not comparable with docs/lab/*.md.
   Checked: 40 tank duels run before the change (scratchpad/ftl/labcwd/lab-out/before-tank.json; Worth 1.75 1.75 1.70
   1.64), re-summarized after with scratchpad/ftl/sum.mjs: 1.55 1.55 1.50 1.59 (checker predicted about 1.54).
Next: lab-marginal-change-without-base, lab-unguarded-arguments, lab-worker-failures.

4. lab-marginal-change-without-base: FIXED cc5db14. summarize(): chg(k, v, v0) prints '' for base, '—' when no base
   rows, else the signed change. scratchpad/ftl/marg.mjs before (main checkout) `| mg | siege | 2/2 | 80% | 60% | +80 | +60 |`,
   after `| ... | — | — |`; with base rows the output is the same before and after.
5. lab-unguarded-arguments: FIXED c246f0c. CLI block: --list counts by e.set || e.preset; "no experiments match" exit 1
   before anything is written; N = +get('jobs', 0) || cpus; unknown --sets names refused (SETS list).
   From scratchpad/ftl/labcwd: `--sets scale --filter zzz` exit 1, lab.json untouched; `--sets dule` exit 1;
   `--list --search escalade --n 3` -> { escalade: 6 } total 6; `--jobs abc` runs (5 experiments, rows equal to the
   baseline run but for ms); `--list` unchanged ({ duel: 1080, marginal: 96, scale: 90, threat: 54 } total 1320).
6. lab-worker-failures: FIXED (commit "A lab run survives a worker that dies ..."). CLI block: `live` counted down in
   'exit', 'error' logged, feed() no longer resolves; missing = jobs.length - rows.length in the heading
   ("(n failed or not run)"), process.exitCode = 1 when missing; added: with zero rows nothing is written (exit 1), so
   a run whose workers all die does not replace lab-out/<tag>.json with [].
   Checked with temporary copies of lab.js in tools/ (zz-*.js, removed) on `--sets scale --filter 'rifle block'
   --seeds 1 --jobs 2`: worker that cannot load: before exit 1 nothing written, after exit 1 "no experiment finished,
   nothing written" and the old file kept; worker that exits silently on one job: before exit 13 nothing written,
   after 4 rows written, "4 experiments (1 failed or not run)", exit 1; an experiment that throws inside the handler:
   before exit 0, after exit 1; normal run: exit 0, rows equal to baseline.
Next: tools-preset-not-validated (plot.js, lab.js), lab-plot-unused-names, tools-copied-constants,
lab-base-garrison-cost-label, lab-header-stale; then maplint; package.json/README; headers (shots.js only after the
background compare job is done).

7. tools-preset-not-validated: FIXED 9460e35. plot.js CLI block: PRESETS imported; unknown --preset exit 1 with the
   list of presets; no --at/--every exit 1. lab.js CLI block: --search names must be PRESETS with design
   (escalade, siege-train, flood). buildPreset's fallback untouched. Cases run: plot `--preset nosuch --at 1` exit 1,
   `--preset garrison` (no times) exit 1, `--preset first-night --at 1` draws def 91 orc 4165; lab `--search garrison`,
   `--search nosuch`, `--search escalade,first-night` exit 1; `--search escalade,siege-train --n 2 --list` lists 4 + 4.
8. lab-plot-unused-names: FIXED 5d0980d. lab.js: workerData and ORC imports, pad, inner V, { workerData: {} }
   removed; randomGarrison(budget, seed) and its caller. plot.js: U import removed. PRESETS kept (used by 7).
   Grep: no other caller of randomGarrison, no importer of lab.js/plot.js but lab.js's own dynamic import.
   Checked: --list same; `--search escalade --n 1 --seeds 1` rows byte-identical before/after; scale run rows equal;
   `--one ... --plot` result and the three PNGs identical; plot.js first-night --by state PNGs identical to the
   original checkout's.
9. tools-copied-constants: FIXED (commit "lab, maplint and uicheck read ..."). lab.js: S_FLEE imported and used in
   runExperiment; DUEL_K, SCALE_N, THREAT_TP beside BUDGET, used by experiments() and summarize() (headers built
   from them); rc = UNITS[U.rifle].cost in randomGarrison. maplint.js: SANDBOX_OPTIONS spread; sim.navHeavy.step in
   the test and the message. uicheck.js: K = LAYOUT.keep. Left as the checker said: lab.js colsFor copy, buildSetup's
   map positions.
   Checked: scratchpad/ftl/sum2.mjs (scale + threat tables and a hash of experiments(all, 2)) identical between the
   original checkout and the worktree; search rows identical; a --one wall battle row identical; maplint text and
   --json output byte-identical to before (limit still prints 1.6). uicheck: syntax only so far; full run at the end.
Next: lab-base-garrison-cost-label, lab-header-stale, maplint-dead-layout-option (+ checks.js), maplint 'ref',
package.json engines + README, headers, shots-baseline-dir-missing (partial), then commit shots compare once the
background job reports.

10. lab-base-garrison-cost-label: FIXED fd85d87. BASE_COST computed after BASE; heading interpolates it; "// 1,470 pts"
    removed. summarize() heading now reads "a balanced 1,430 pt garrison". docs/lab and engine-redesign.md untouched.
11. lab-header-stale: FIXED 59ae944 (comments only): scale line, --search line, --one options, --jobs line.
12. maplint-dead-layout-option: FIXED 7ef5e5f. `layout: true` removed at tools/maplint.js (horde fit) and
    tools/checks.js (tanks, layout checks). scratchpad/ftl/horde-same.mjs: groups built with and without the key are
    the same JSON for (500), (40000), (3000, no engines). maplint output identical. `flock /tmp/hd-cpu.lock node
    tools/checks.js tanks layout` RUNNING IN THE BACKGROUND -> scratchpad/ftl/checks-tanks-layout.txt (queued behind
    the sim team's full checks run); compare with scratchpad/fts/checks-final.txt (tanks: 282 blows, 1 of 4
    destroyed, ifv at 329 s; layout: 0/0/0/5/18/32 left out). If either differs, revert 7ef5e5f's checks.js part.
13. maplint-build-garrisons-unchecked: FIXED (commit "maplint stands the Build challenges' suggested garrisons").
    maplint.js first block: buildPreset(map, p.key, false, 'ref'). Output differs from before in one line only:
    escalade 2240/2240 -> 2387/2387, siege-train 2572/2572 -> 2737/2737, flood 2664/2664 -> 3018/3018 (the checker's
    numbers); exit 0; --json identical. docs/baseline/maplint.txt not touched (not this stage's to edit; it is stale
    anyway: recorded before the Build presets existed, read by nothing).
Next: plot-node-version (package.json + README), plot-shots-maplint-headers (plot.js, maplint.js now; shots.js after
the compare job), shots-baseline-dir-missing (partial: README examples `out` -> shots/plot; rest is owner's choice).

14. plot-node-version: FIXED c9e5205. package.json "engines": { "node": ">=22.2" }; README "Headless runs and
    balance": "The tools need Node 22.2 or later." Vercel: no build or install command (vercel.json), so the field
    only documents. `npm run maplint` still runs.
15. shots-baseline-dir-missing: PARTLY FIXED a49a266. README examples now write to shots/lab and shots/plot (ignored
    by `shots/`). LEFT FOR THE OWNER (checker: owner's choice): whether to commit a baseline picture set (then anchor
    `/shots/` in .gitignore) or to change the citations of docs/baseline/shots at README.md ("-- --compare
    docs/baseline/shots"), docs/roadmap.md (two present-tense claims) and the tools/shots.js header (two usage lines).
    Note: with the compare fix, the README's example now stops at once with "no reference set at .../docs/baseline/shots".
16. plot-shots-maplint-headers: plot.js and maplint.js headers EDITED, NOT COMMITTED (waiting to add the shots.js
    header lines in the same commit once the background compare job has finished with tools/shots.js).
    shots.js lines to add after the --no-battle usage line:
      //   --tolerance 0.001   with --compare: the share of pixels (0 to 1) a view may differ by and still pass
      //   --port 5187 · --no-assets (the built-in models only)

OBSERVATION (not on the list; to report): the main checkout /home/user/helms-deep-sim is at a "Part 6 snapshot"
commit but its src/ and tools/ equal cb4870c (git diff cb4870c -- src tools is empty), so it is a valid "before".
In the compare test, keep-z9 shot ALONE by the original code differs from keep-z9 shot AFTER whole-map by the worktree
code in 25.456% of pixels (max 174). Same src in both. Either a view's picture depends on the views shot before it
in the run (frames elapsed: something eases), or two runs do not agree. B-after (worktree code, keep-z9 alone, against
the same reference) will tell; then shoot a reference with the same --only and compare again.

Compare job 1 finished (scratchpad/ftl/shots-compare-cases.out):
  D-before (original code, empty reference dir): lists gatehouse, keep-z9, whole-map as "(no reference)", prints
    "identical", exit 0  -> both defects shown (stale files compared; vacuous pass).
  B-before (original, stale gatehouse.png + whole-map.png in out): compares all three files.
  B-after: only keep-z9 compared; "1 compared, 0 without a reference / DIFFERENT: keep-z9", exit 1 (see below).
  C-after (missing dir): "tools/shots.js: no reference set at .../nosuch", exit 2, no browser started.
  D-after (empty dir): "0 compared, 1 without a reference / nothing compared", exit 1.
  E-after (another picture as the reference): 98.581%, DIFFERENT, exit 1.
ORDER EFFECT CONFIRMED (pre-existing, not on the list): keep-z9 shot alone differs from keep-z9 shot after whole-map
  in 25.456% of pixels, max 174: the same figure with the original code (B-before) and with the worktree code
  (B-after), same src. The two PNGs look alike to the eye (scratchpad/ftl/sh-ref/keep-z9.png, sh-out/keep-z9.png);
  the difference is in shading detail. So `--only X --compare <full set>` reports a difference that is not there.
  Not fixed (cause not found; would need work in shots.js's settle or in the renderer).
Compare job 2 RUNNING in the background (scratchpad/ftl/cases2.sh -> shots-compare-cases2.out): F shoot keep-z9
  alone to sh-ref3; G shoot again and compare (expect "1 compared ... identical", exit 0); H --tolerance 0.3 against
  sh-ref (expect 25.456% printed and "identical", exit 0).
tools/shots.js header lines (--tolerance, --port, --no-assets) added; tools/shots.js, plot.js, maplint.js are
  modified and UNCOMMITTED: commit shots.js compare change first (git add -p is not available: commit the compare
  code and the header separately by staging with `git apply --cached` of a partial diff, or commit the compare
  change + header together under all three finding ids if that is simpler), then plot.js/maplint.js headers.

Compare job 2 finished (scratchpad/ftl/shots-compare-cases2.out): G (keep-z9 alone twice) 0.000% / "1 compared, 0
without a reference / identical", exit 0; H (--tolerance 0.3 against the after-whole-map reference) prints 25.456%,
"identical", exit 0 (tolerance is a share, as the header now says).
2. shots-compare-vacuous-pass + shots-compare-stale-files: FIXED f8dbb66 (see the edit description above and the
   two case files).
16. plot-shots-maplint-headers: FIXED f7e754f (comments only; plot.js, shots.js, maplint.js).
12 (cont.). `node tools/checks.js tanks layout` after 7ef5e5f: 2 of 2 passed, figures equal to the earlier stage's run
   (282 blows, 1 of 4 destroyed, ifv at 329 s, 13117; 0/0/0/5/18/32 left out) -> scratchpad/ftl/checks-tanks-layout.txt.
All 18 findings handled: 17 fixed, 1 partly fixed (shots-baseline-dir-missing: owner's choice for the rest), 0 skipped.
Worktree clean at f7e754f. Nothing pushed.
Next (final checks): node tools/golden.js --quick; browser smoke (port 5380) -> scratchpad/smoke-tools, read the
screenshots; `flock /tmp/hd-browser.lock env NODE_PATH=/opt/node-tools/node_modules node tools/uicheck.js`
(uicheck.js changed: serve() from browser.js, launch inside the try, K = LAYOUT.keep).

FINAL CHECKS (HEAD f7e754f, worktree clean, nothing pushed):
- node --check on every tools/*.js and server.js: clean. `node tools/golden.js --quick`: all 6 identical. Full golden
  not run: no commit touches src/.
- Browser smoke (port 5380): {"started":true,"t":120.2,"def":501,"orc":16766}, no page errors, exit 0; screenshots
  2-setup.png and 3-battle.png in scratchpad/smoke-tools look right (setup panels and map; night battle at 02:00).
- tools/uicheck.js (with serve() from tools/browser.js, launch inside the try, K = LAYOUT.keep): all 9 lines PASS,
  "no errors on the page", exit 0; no server of this worktree left running afterwards.
- tools/shots.js real runs: cases A-H above.
Done: 17 fixed, 1 partly fixed, 0 skipped.
