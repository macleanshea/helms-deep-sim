# Review (completeness lens) of the tools worktree /home/user/hd-wt/tools, branch part6-tools
Step 1: read git log cb4870c..HEAD (63 commits). Next: for each area (tools-sim, tools-lab-misc, tools-assets, site, docs) print fixlist and fix notes, map finding ids to commits, list any id that is neither fixed nor skipped.

## tools-sim (20 findings; fix notes say 20 fixed, 0 skipped; commits a9d2dd5..63a02fb)
Read fixlist, fix notes, and the combined diff cb4870c..63a02fb of checks.js, autopilot.js, headless.js, golden.js, matrix.js.
All 20 ids map to a change that matches the checker's plan. One deviation (tanks/layout: renumber() in tools/checks.js instead of
resetGroupIds export in src/scenarios.js) is tools-only and cures the defect per the fix notes' ids.out (282 blows in both orders).
To verify still: (a) runBattle's new allow-lists (policy, garrison, opt keys) against other callers (lab.js, plot.js) - regression risk;
(b) other hand-built scenarios in checks.js; (c) re-run headless bad-argument cases and golden at HEAD.
Next: tools-lab-misc list + notes + diffs.

## tools-lab-misc (18 findings; fix notes: 17 fixed, 1 partly (shots-baseline-dir-missing); commits 15cf1ad..f7e754f)
Read fixlist, fix notes, combined diff 63a02fb..f7e754f. Every id maps to a change that follows the checker's plan.
- shots-baseline-dir-missing: the lab-misc stage did only the README `out` -> shots/ examples; the citations of docs/baseline/shots
  were fixed later by 1f250cc (docs stage) - to confirm when reading that commit. `.gitignore` anchoring `/shots/` (checker: "independently") - to check.
- lab-worth-uses-nominal-points: code fixed (85112c6). Checker also asked for a line in docs/worklog.md saying Worth tables are computed
  from fielded sizes from this commit on; not written (worklog is off limits to the fix agents). To report for the coordinator.
- tools-copied-constants: lab.js colsFor copy and buildSetup map positions left, as the checker said.
Next: tools-assets.

## tools-assets (12 findings; fix notes: 9 fixed, 1 partly (build-wrap-uv-one: mg not rebuilt), 2 skipped (src/render/assets.js, done on part6-render); commits 0ebd9ce..a1f9efa)
Read fixlist, fix notes, diff f7e754f..a1f9efa.
- All tools/assets code changes match the checker's plans. grep: recipe.prop read only at build.js:434, generate.js:113, prop.js:46.
- build-wrap-uv-one: code fixed c3daea0; mg pack not rebuilt (packs are outside the team's file set; rebuild deletes two shipped files) -> allowed skip; coordinator/owner item.
- assets-ready-excludes-props / assets-orphaned-jsdoc: skipped here; render worktree has e265eea and f9b4da7 (seen in its git log). RESIDUE: /home/user/hd-wt/render/src/render/assets.js:66
  still `if (progress) progress(++done, names.length);` and returns done -> resolves to 0 from main.js (progress null), while the @returns says the number attempted. Half of the finding not done anywhere.
- readme-unit-models-stale (a1f9efa): paragraph is the render branch's text; fortress pieces/patina/prop.js/patina.py added to the structures.js bullet. RESIDUE: generate.js is named nowhere in README.md
  (grep at HEAD: no hit), though the checker's plan lists it in the pipeline. Low.
Next: site list + notes + diff a1f9efa..d574e6a (roughly: 38f1dd3? no - sw commits cb8a1bc, ce4198d, ab94c94, 86f5e19, cfcdf09, 3cdbddb, 9f919c0, d574e6a, e32c0c9, 1392c3c, 187cebb).

## site (13 findings; fix notes: 12 fixed or already fixed, assets-support partly (off the deployment, files kept); commits cb8a1bc..187cebb plus 38f1dd3)
Read fixlist, fix notes, sw.js / server.js / .vercelignore / .gitignore at HEAD, main.js:1482.
- sw.js at HEAD carries the checker's text for cache errors, old caches, sub-path DIR; prune uses the narrower (reviewer's alternative) loop: cures the defect (fix notes: 0 dropped, 1 hit a visit).
- server.js reads vercel.json headers minus the framing rules (checker's "correction worth considering"). shots --compare loads data: images via Image -> allowed by img-src 'self' data:.
  NOT re-run by the fix agents after the CSP commit: tools/shots.js (its real runs were before cfcdf09). To verify here: one shots --no-battle --only keep-z9 run + compare under the lock.
- .vercelignore (3cdbddb): 31 art files no longer deploy. Follows the checker's plan, but the checker also says "skip the paintings lines if the owner wants them reachable" and it can only be
  checked on a preview deployment -> flag for the owner (not a deletion; files stay in the repo). grep: index.html/css/src load only atlas.webp + loading-{phone,tall,wide}.webp.
- manifest-bytes-never-read (1392c3c): checker called it optional; done incl. assets/game/manifest.json re-serialized (no file renamed/deleted). No reader of .bytes in any worktree's src.
- package.json: test script added; engines from c9e5205 (the site checker said leave engines out unless the owner asks, the lab-misc checker said add ">=22.2": conflict between two checkers; value is advisory. Vercel reads engines.node - flag).
- .gitignore: `.env*`, `.vercel/` added; `out/` not needed (README examples moved to shots/).
- index.html title and src/main.js:1482 are one-line edits outside the team's set (allowed: the findings cannot be fixed otherwise). Merge note for the coordinator.
Next: docs list + notes + commits 1f250cc..5b1b502.

## docs (18 findings; commits 1f250cc, 1e14f64, 84c11cc, b87bed4, 1aa9cb8, 5b1b502)
Read fixlist, fix notes, diff 187cebb..HEAD (README, roadmap, shots header).
- Fixed here or by earlier stages: shots-compare (+README/roadmap citations: grep "baseline/shots" -> none left), readme-fallback, readme-unit-models leftovers, roadmap refs,
  readme-how-it-works, tool headers, lab numbers, tools imports (tools half), british spellings, vercelignore.
- README's new facts checked against source: lashed.js (21 m, four or more, heaved off breaks), renderer.js:78 ?hdr=0, module headers (company, platoon, posts, flow, fxqueue), layout.js, rng.js: all agree.
- Skipped with an allowed reason: ui-fallback-button (owner's choice), two CLAUDE.md findings (coordinator), golden battles (owner's choice).
- Skipped as other teams' files; state seen in the other worktrees now: warlord.js travel() still present in app, render, sim worktrees (tools-unused-imports, src half);
  sim.js sector long names removed in the app worktree only; scenarios.js groupPositions doc: not checked further; benchmark preset "vs. the Host" unchanged everywhere (optional).
- Documented --opt examples (cpRate, dawn) are all inside headless's new allow-list (DEFAULT_OPTIONS keys + aimSector).
Next: verification runs at HEAD: node --check, golden --quick, npm test, headless/matrix/lab/plot bad-argument cases, full golden under the cpu lock, shots compare under the new CSP headers.

## Verification runs at HEAD 5b1b502 (worktree clean; nothing changed by me)
- node --check on tools/*.js, tools/assets/*.js, server.js, sw.js: clean. `npm test`: golden --quick identical, maplint 8 of 8.
- Full `flock /tmp/hd-cpu.lock node tools/golden.js`: all 13 identical, exit 0 (scratchpad/rtc-golden.txt).
- headless bad arguments (13 cases: --max abc, trailing --max/--preset/--opt, positional "first-night auto", --seed abc, --opt dawn, --garrison reff, --opt cprate=9,
  support=3, support.nuke=2, --policy autoo, --bogus): each prints one line; exit 1. `--max 0.05 --quiet` first-night: captains alive 3/3.
- matrix: `--seeds 2,3`, `--preset garrison`, bare `first-night` -> usage, exit 1; `--presets recon ...` -> "no result (1 failed)", exit 1.
- lab (from a scratch cwd): --list 1320; `--sets dule` exit 1; `--sets scale --filter zzz` exit 1 and no lab-out written; `--list --search escalade --n 3` -> { escalade: 6 }; `--search garrison` exit 1.
- plot: `--preset nosuch --at 1` exit 1; no times exit 1.
- sw keep set against assets/game/manifest.json at HEAD: 54 hashed files, 0 dropped, 0 named but missing; no "bytes" left.
- server.js on 5387: sends the CSP without frame-ancestors, permissions-policy, referrer-policy strict-origin-when-cross-origin, no x-frame-options; /.gitignore 404.
- Protected paths: git diff cb4870c..HEAD touches no file under docs/review, docs/baseline, CLAUDE.md; outside the team's set only index.html (1 line), src/main.js (1 line), assets/game/manifest.json (bytes fields).
- All 63 commits carry a finding id and the two trailer lines.
- RUNNING in the background: shots --no-battle --only keep-z9 twice + compare (+ missing dir case) on port 5386 under /tmp/hd-browser.lock -> scratchpad/rtc-shots/out.txt.

## Findings so far (for the final report)
R1 gitignore-readme-out-dir / shots-baseline-dir-missing (d574e6a, a49a266): docs/engine-redesign.md:64 still shows `--plot out/dir`; `git check-ignore out/dir/x.png` rc=1 (not ignored);
   the checker's plan was an `out/` line in .gitignore, dropped on the ground that the README examples had moved. Fix: change the example to `--plot shots/lab` (or add `out/` to .gitignore).
R2 readme-unit-models-stale (a1f9efa): generate.js named nowhere in README.md.
R3 assets-ready-excludes-props: `done` count half undone on part6-render (src/render/assets.js:66 there).
R4 lab-worth-uses-nominal-points (85112c6): worklog line the checker asked for is missing (coordinator).
R5 plot-node-version vs package-json-missing-basics: engines ">=22.2" added (c9e5205) though the site checker said to leave engines out because Vercel reads engines.node (owner).
R6 vercelignore (3cdbddb): needs a preview deployment + owner's word on the paintings no longer being reachable.
R7 build-wrap-uv-one (c3daea0): mg pack not rebuilt; latent until `node tools/assets/build.js mg` is run and its three files committed (owner/coordinator).
R8 tools-unused-imports src half: travel() in src/sim/warlord.js still in every worktree (sim team).

## Last checks
- shots under the server's new headers (scratchpad/rtc-shots/out.txt): keep-z9 shot twice, "1 compared, 0 without a reference / identical", exit 0; missing reference dir -> "no reference set at ...", exit 2.
  Picture rtc-shots/a/keep-z9.png looked at: the Hornburg, sane (sculpted tower and patina in).
- renumber() in checks.js is safe: group ids are read only at src/scenarios.js:149 (jitter seed); no reader in src/sim.
- README "Falling back" agrees with docs/worklog.md (Next item 2, parts 4 and 5).
- R9 orphaned-jsdoc-blocks, scenarios half: src/scenarios.js:106-109 still stranded above obstacleRow in all four worktrees.
- R4 detail: docs/worklog.md Next item 3 still quotes the tank's old Worth figure (1.64 on the wall); the fix notes measured 1.59 with the new sum.
- Not issues, for the summary: docs/baseline/maplint.txt and checks.txt differ from present tool output (off limits); the shots order effect found by the lab-misc agent
  (keep-z9 alone vs after whole-map: 25.456% of pixels) contradicts "two runs agree pixel for pixel" for runs with different --only; `/shots/` anchoring in .gitignore left with the owner's choice.

## DONE. Result: 81 list entries over five areas (20 + 18 + 12 + 13 + 18, several shared between lists); no finding dropped without a reason; 9 items reported (1 medium, 8 low).
Nothing in the worktree was changed by this review. Final answer sent through StructuredOutput.
