# post-audit-tools: audit of open-tools.json on the merged tree (read and report only)

Tree judged: /home/user/helms-deep-sim, merge commit 16ae7c5 (HEAD is f52642e; 16ae7c5..HEAD touches only docs/worklog.md and docs/review/notes/refix-sim.md).
List: scratchpad/open-tools.json, 19 entries, 15 distinct ids (build-wrap-uv-one, assets-ready-excludes-props, tools-unused-imports, orphaned-jsdoc-blocks appear twice).
Scripts and outputs: scratchpad/post/audit-tools/. Nothing is changed under /home/user.

Step 1 (now): read each finding in docs/review/part6-findings.json, then check the merged tree.

## Findings so far (all read on the merged tree; commits named are ancestors to be confirmed in step 3)

- shots-baseline-dir-missing: `grep baseline/shots README.md docs/roadmap.md tools/shots.js` is empty; commit 1f250cc. README:415-416 write to shots/lab and shots/plot (.gitignore `shots/` covers both). Anchoring `/shots/` was only for committing a baseline set later: moot. -> done.
- build-wrap-uv-one (both entries): build.js:104 and :318 have the fix (c3daea0). assets/game/manifest.json still names mg.96aa01e7e1.bin / mg.0f42075734.webp. Checked by a run: `git archive 16ae7c5 tools/assets assets/game package.json` into scratchpad/post/audit-tools/bt, `node tools/assets/build.js mg` there (3 s): writes mg.d806ec95fc.bin and mg.eaf0891b39.webp, removes the two committed ones, changes manifest lines 32-33; every other file identical (diff -rq). Pack: header differs only in `texture`, data section 451,432 bytes, 0 differing. WebP 512x768: 82,775 of 393,216 px differ, max 22/255, 992 px over 8; side by side in scratchpad/post/audit-tools/mg-diff.png the two pictures look the same (differences are scattered encoder-level noise in the lower two thirds). -> OPEN (nobody rebuilt the pack; any full asset build renames mg's two files).
- assets-ready-excludes-props (both entries): extras are awaited (e265eea). src/render/assets.js:64 is still `if (progress) progress(++done, names.length);`, :66 `return done;`, main.js:1519 passes null -> resolves to 0 against @returns at :43. -> OPEN (small).
- assets-orphaned-jsdoc: doc block is above loadUnitPacks with onProp, onTexture, @returns (f9b4da7). -> done.
- assets-support-unreferenced / assets-unreferenced-images: .vercelignore:9-10 exclude assets/splash/loading-source.webp and assets/support (3cdbddb, narrowed by c5774ce: the full-size unit paintings stay deployed, owner's choice). Files stay: owner's list ("shipped asset files that nothing references"). -> owner decides.
- ui-fallback-button-ignores-selection: on the owner's list. -> owner decides.
- claude-md-duplicate-session-sections: one section now (6b22859). -> done.
- golden-skips-build-challenges: header corrected (d433966); adding battles is on the owner's list. -> owner decides.
- ui-strings-against-vocabulary: 24fd358 (routs, Shots fired), 23fbaef (two toasts), 82d953a (score clock); the tab is "Enemy" again by af9680c (owner's list). Benchmark preset name "vs. the Host" (scenarios.js:483) stays: hidden preset, ui.js:84-88 lists only presets that are not hidden, so the name is never drawn. -> done.
- claude-md-where-text-lives-gaps: 6b22859 added the report subtitle, battery labels, sector names, perf.js. Still not listed: opening banners (main.js:305) and fire-mode names (STANCES, main.js:383). To check further.
- tools-unused-imports (both): lab.js workerData/ORC/pad gone, PRESETS read at :370, randomGarrison(budget, seed); plot.js has no U; checks.js `(p) =>`; travel() gone from warlord.js (b62eecc). -> done.
- sim-sector-name-unused: sim.js:166 short names only (e15f04a). -> done.
- orphaned-jsdoc-blocks (both): scenarios.js block is above groupPositions (e998a46); assets.js f9b4da7. -> done.
- lab-worth-uses-nominal-points: lab.js:205 fixed (85112c6), caption "both as fielded" (:211). docs/worklog.md has no line on it (grep 85112c6|fielded|Worth: nothing) and Next item 3 (line 78) still gives the tank lead with the old figure. -> OPEN (doc).

Next: step 3 confirm each commit is an ancestor of 16ae7c5; check who reads loadUnitPacks' value; check shots.js/README/roadmap wording; check CLAUDE.md lines 87-100 against the code; quick run of golden --quick.

## Step 3 results

- All sixteen commits named above are ancestors of 16ae7c5 (git merge-base --is-ancestor).
- loadUnitPacks' value: scratchpad/post/audit-tools/done-count.mjs (stub fetch, 3 units in the manifest) prints "progress null -> 0 ; progress given -> 3". Readers of app.assetsReady only await it (tools/shots.js:98, smoke.js:22). So the defect is the untrue @returns (assets.js:43) and a dead count, nothing a player sees.
- lab worth: on the merged config a duel garrison "for 1,200 pts" is 4 tanks = 1,360, 5 ifv = 1,300, 5 howitzers = 1,100; a recorded 1.75 (everything stopped at k = 1.75) is 1.54 for the tank by fielded cost. docs/worklog.md (HEAD f52642e) has no line on 85112c6; Next item 3 (line 78) cites the tank lead from docs/lab/after3.md. No lab battles run (load average 12 on 4 cores).
- CLAUDE.md:95 "src/main.js: toasts, hints, and labels drawn on the map" leaves out the banners main.js writes (305 the objective, 1423 Victory/Defeat, 1534 Graphics lost) and the fire-mode names (STANCES, main.js:383, shown by ui.js:505 and the toast at 390). The rest of the checker's plan is in 6b22859.
- Art: assets/support (4 files) and assets/splash/loading-source.webp exist, referenced only by .vercelignore:9-10.
- Fall Back: ui.js:333 still `app.retreat(false)` with the old tooltip: left for the owner as listed.

## Verdicts (19 entries)
done: shots-baseline-dir-missing (1f250cc); assets-orphaned-jsdoc (f9b4da7); claude-md-duplicate-session-sections (6b22859); ui-strings-against-vocabulary (24fd358, 23fbaef, 82d953a; af9680c); tools-unused-imports x2 (tools commits; b62eecc for travel); sim-sector-name-unused (e15f04a); orphaned-jsdoc-blocks x2 (e998a46, f9b4da7).
owner decides: assets-support-unreferenced; assets-unreferenced-images; ui-fallback-button-ignores-selection; golden-skips-build-challenges.
open (issues raised): build-wrap-uv-one x2 (mg pack not rebuilt); assets-ready-excludes-props x2 (done count); lab-worth-uses-nominal-points (work log sentence); claude-md-where-text-lives-gaps (one clause).
None of the four open items is on the other agent's leftovers list. Nothing was changed under /home/user. Audit finished; report returned to the workflow.

Correction of line numbers: src/render/assets.js has `if (progress) progress(++done, names.length);` at line 66 and `return done;` at 68 (not 64/66 as written above); @returns is line 43. docs/worklog.md: the tank lead is line 64 at 16ae7c5 and line 78 at the checkout's HEAD f52642e; the Part 6 entry starts at 164 / 178.
