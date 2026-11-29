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
