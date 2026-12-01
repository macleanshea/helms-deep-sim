# Review of the tools worktree (/home/user/hd-wt/tools, branch part6-tools) -- lens: REGRESSIONS

Task: read-only review of the 63 commits cb4870c..HEAD (5b1b502). Change nothing in the worktree.
Step 1 (started): read `git log --stat`, then each commit's diff oldest first, grouped by file:
 checks.js/autopilot.js -> headless/golden/matrix -> lab/plot/shots/uicheck/browser/maplint -> tools/assets -> sw.js/server.js/site -> docs.
For each: try to break it (callers, second sites, 0-valued team/index, leaks, wording).

## Read so far (no regression established yet)
- checks.js + autopilot.js (a9d2dd5..48fe9be, 2c054a1): re-derived each. OCS is 16, so `OCS / 2` = the old 8. rifle hook: kill() keeps grp/crewOf/x/y and the slot is
  only pushed on `free` at the end of kill(), so reading the dead target after fire() is sound. stuck test sits inside the `tick % 10` block. x0 is sized sim.x.length.
  buildPreset resets nextId, so shared battles = the ones keep used to replay. renumber: group id is read only at scenarios.js:149 (jitter seed).
- headless.js: OPTION_KEYS covers every `opt.<key>` the sim reads (grep: aimSector ammoMult cpCap cpRate cpStart dawn morale rout sandbox seed support). runBattle has no
  caller outside headless.js. dir.cmdReserve is decremented when a wave comes on (director.js:121).
- golden.js, matrix.js: read; nothing found by reading. To run: matrix through a pipe with --max 1, golden --quick.
- lab.js / plot.js / shots.js / uicheck.js / browser.js / maplint.js: eslint no-undef over tools/*.js, tools/assets/*.js, server.js, sw.js: only browser globals
  inside page.evaluate. `node tools/maplint.js`: 8 of 8 passed.
- tools/assets: prop flag read only by build.js `all`, generate.js:113, prop.js:46; every prop recipe has `rigid`, so generate.js's second build call (line 145) needs no guard.
  manifest.json == old manifest minus "bytes" (script), every named file on disk, nothing reads bytes.
- site: sw.js, server.js, .vercelignore, package.json read. Site loads only assets/units/atlas.webp and assets/splash/loading-{phone,tall,wide}.webp (grep in all four worktrees).
Next: docs diffs (README, roadmap) against the code; then run: golden --quick, npm test, matrix/headless/lab/plot edge cases, shots --compare under the CSP server, uicheck.

## Runs so far (all clean)
- `node tools/golden.js --quick`: all 6 identical (no line moved; no commit claims to move one).
- headless.js: 15 argument forms (positional, HORDE env, --seed 0/-2, --opt dawn=-5, support.air, morale=false, sandbox=true, aimSector, --policy dump --verify,
  --garrison rifles, missing value, --opt without =, preset empty): behave as before or stop with one line as the commits say.
- matrix.js through a pipe (`| cat`), --max 2, two --opt and --garrison passed on: full table printed, exit 0; unknown preset row -> "no result (1 failed)", exit 1.
- lab.js from a scratch cwd: --list (sets and search), no match, misnamed set, --search garrison refused; a real run of 12 open rifle duels with --jobs 3:
  finishes in 10 s, exit 0, worth column 1.18, lab-out/rtr.json written in the scratch cwd (not the worktree).
- shots.js under the server's new content policy (port 5390, --no-battle --only keep-z9): shoot, then shoot --compare: "1 compared ... identical", exit 0;
  a run whose --only matches nothing: "nothing compared", exit 1. No page/console errors from the policy.
- maplint 8 of 8.
Next: lab worker-death path, plot.js quick run, docs facts (remaining), then anything left in the diff not yet read line by line (README fall-back paragraph vs worklog).

## More reading and runs (22:40)
- plot.js `--preset first-night --at 0,2 --by state --policy auto`: two PNGs, exit 0. checks.js --list / unknown name fine.
- fix agents' notes read (scratchpad/notes/fix-tools-sim.md, fix-tools-lab-misc.md, fix-tools-assets.md, fix-site.md): they tested the service worker in Chromium at / and /sub/,
  the content policy with smoke + uicheck, byte-identical asset builds (all but mg, the wrap fix), rigid old-vs-new on 29 option sets, worker death in the lab. I did not repeat those.
- Docs facts checked against code: ?hdr=0 (renderer.js:78), 25 packs / four aircraft (manifest: jet cargo helo transport), lods 4000/900/250/64 and 10-12k/2500/600/120,
  skinVS in shaders.js, "Wall held" in score.js, lashing gives way at 4+ (lashed.js:327), worklog lines 12-13 and 104-106 for the fall-back paragraph. All agree.
- Full golden started in the background (scratchpad/rtr/golden-full.txt), queued behind another agent on /tmp/hd-cpu.lock. Only src/main.js changed in src since the
  tools-sim agent's full run (all 13 identical at 63a02fb), so no line can have moved; the run is for the record.
- CANDIDATE (low): silence check wording when every surge is late: n is 0, so headline "0 surges called; ...; 1 too late" and detail "none called in these battles".
Next: wait for golden; one more pass for second sites (grep makeGroup/horde in checks.js), then StructuredOutput.

## Result (22:50)
- Full `flock /tmp/hd-cpu.lock node tools/golden.js` at HEAD 5b1b502: all 13 identical, exit 0 (scratchpad/rtr/golden-full.txt). `--quick`: all 6 identical.
- server.js on 5391: headers as the commit says (policy without frame-ancestors, permissions-policy, no x-frame-options); manifest 200, /.gitignore 404, HEAD 200.
- texture.py with no mode / unknown mode: one line, exit 1. Both Python tools parse.
- Worktree left untouched (git status clean); my outputs are under scratchpad/rtr only.
- No regression of substance established in the 63 commits. One low finding kept: 1a272e8, tools/checks.js silence verdict text miscounts when a surge is set aside as late
  ("N surges called" leaves the late ones out; with only late surges the detail says "none called in these battles").
- For the coordinator, already stated by the fix agents and not regressions: c3daea0 leaves the committed mg pack one build behind the code (a full asset build rewrites
  mg.*.bin / mg.*.webp); 187cebb and e32c0c9 edit the app team's src/main.js line and index.html title (app already has the same title; main.js is a one-line merge).
Done: StructuredOutput next.
