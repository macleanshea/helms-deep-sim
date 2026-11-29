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
