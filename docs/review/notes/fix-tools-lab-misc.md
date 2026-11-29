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
