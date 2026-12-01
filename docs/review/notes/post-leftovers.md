# post-leftovers: the edits held back until all four branches were merged

Worktree /home/user/hd-wt/post, branch part6-post, HEAD 16ae7c5 at start (no earlier commits of this pass: `git log 16ae7c5..HEAD` empty, tree clean).
Baseline golden: notes/golden-post.txt (9 of 13 DIFFERENT against golden.json, on purpose). My runs: notes/golden-post-leftovers-<n>.txt.
Eleven items. Step 1: item 1, the three patches of refix-sim (A support def/drag, B centre -> center, C defTotal tidy): git apply --check, apply, verify as notes/refix-sim.md did (alerts.mjs, hud.mjs, greps), one commit each.

## Item 1: the three patches: applied, one commit each
- All three `git apply --check` clean on 16ae7c5.
- A (30dff5b): config.js SUPPORT rows without `def: 4` / `drag: true`, sim.js `left: this.opt.support[k]`. Established: Sim's constructor merges DEFAULT_OPTIONS.support into opt.support (sim.js:53), so the `??` never fell through; `\.def\b` in src: none left; `\.drag\b`: app.drag and fx.js only. Check: refix-sim/alerts.mjs garrison 500 before and after byte-identical (scratchpad/post-lo/alerts-before.txt, alerts-A.txt: 29 alerts, hash 2ddc4cee, support tables left 4 in challenge and sandbox).
- B (8d2d221): layout.js key + doc line, director.js x2, warlord.js x5. `grep -rn centre src` prints nothing. Left: tools/assets/prop.js `recipe.prop.centre` (a key of the asset JSONs, the file says so). alerts.mjs output identical (3 alerts at y 480, none without a finite place); maplint 8 of 8.
- C (8cdee6b): defTotal getter without `|| 0` (stats literal has reinforced: 0; sim.stats is never replaced), score.js `const all = sim.defTotal`. refix-sim/hud.mjs: "defTotal 91" before any call, 121 after a Reinforce, same as before the patch.
Next: item 2 (platoon.js _initPlatoons stats initializer).

## Item 2: platoon.js _initPlatoons: fixed, 0a28363
- `this.stats.autoMoves = 0; this.stats.ladderParties = 0;` deleted from _initPlatoons (its only caller is Sim's constructor, sim.js:161, after the stats literal at 148-149, which holds both keys). Script: both read 0 at start of first-night.

## Item 3: tools/checks.js: fixed, 9f252f5
- play(): `d.role !== 1` -> `d.role !== R.ARCHER`; crowded(): `sim.occ[...] >= 4` -> `>= CAP` (sim.js:593 tests occ against CAP the same way; posts.js imports CAP as FULL). R added to the config.js import (line 14, after the sim.js import on 13), CAP to the sim.js import. No other `R` or `CAP` in the file. node --check ok, --list loads. `node tools/checks.js stuck` (the check that reads both lines) running in the background -> scratchpad/post-lo/checks-stuck.txt.

## Item 4: folded imports: fixed (see git log, "each import from config.js in one statement")
- sim.js: strengthOf appended to the line-5 import, line 20 gone. scenarios.js: CELL, GW, GH, STEP moved into the line-3 import, line 7 gone. Both node --check; hud.mjs runs.
Next: item 5 (Reinforce / canLand in main.js).

## Item 5: Reinforce and canLand: the silent refusal repaired in main.js fireTool (commit "A support call refused for its place says so")
- Found: support.js callSupport returns false BEFORE charging when kind === 'reinforce' && !canLand(x, y), and when 'supply' is aimed outside [4, W-4] x [4, H-4]. So no command points are spent for nothing. main.js fireTool (the only page caller) did `if (!sim.callSupport(...)) { audio.play('deny'); return; }`: deny sound, tool left armed, no text. armSupport already toasts for "cannot afford" and "not ready" at arming time.
- Change: in that branch, `if (sim.canSupport(k)) ui.toast(k === 'supply' ? "Can't drop here" : "Can't land here", 'warn');` (canSupport true + call refused = refused for the place; a call that stopped being affordable/ready/over between arming and the click keeps the sound only). Wording after the existing "Can't place here" (main.js placing tool). Tool stays armed, hint stays up, so the player clicks again.
- STILL TO DO in the browser phase: run scratchpad/fsem2/page.js against this worktree (port 5441) and see the toast in its "toasts" field and screenshots.
Next: item 6 (docs/engine-redesign.md march modes), 7 (tower alerts), 8 (spr), 9 (groupPositions doc comment).

## Item 6: docs/engine-redesign.md modes line: fixed, de4cecd
- "**standing** (halted in ranks: crossbows at volley range, 84 m, nobody stops to shoot on the march; or any company held at its wave's forming-up line)". Matches company.js header lines 17-18 and company.js:329 (F_STAND + gHold at the forming-up line).

## Item 7: tower alerts: fixed (commit "The alerts for a siege tower abandoned or stuck name the sector")
- Found: sim.js tower block: 'Siege tower abandoned' (no place) and 'Siege tower stuck · troops dismounting' (app team's 708e9c8 had already cut "its ... are"). Siblings: `Siege tower approaching · ${where}`, `Siege tower at the wall · ${where}`.
- Change (the checker's plan): `const where = this.sectors[this.segSector(k)].short;` in the `time - linkT > 40` block, texts `Siege tower abandoned · ${where}` and `Siege tower stuck · ${where}`. k >= 0 there (the k < 0 case returned above).
- Readers of the old text: none (grep src, tools, index.html, docs outside review/worklog). tools/checks.js:289 folds the sector names to X before counting repeats, so the new texts key as one alert each.
- Check: scratchpad/post-lo/tower-alerts.mjs (three staged towers): "Siege tower abandoned · keep end", "Siege tower stuck · center", "Siege tower abandoned · cliff end" at 40.0 s, at the tower's place. Longest is 2 characters shorter than the existing "Siege tower approaching · cliff end", so it cannot wrap where that does not.
- Lost on purpose: the words "troops dismounting" (the checker named this as the risk; the alternative wording is the UI-text reviewer's, which keeps them and has no place). For the owner to know.
Next: item 8 (spr), 9 (groupPositions jsdoc), 10 (lint), 11 (ui.js / main.js partly fixed), then golden, then browser.

## Item 8: spr fields: already done (8554a9f, data-tables: "The unit table no longer carries spr and turret"). `\bspr\b` over src, tools, index.html: only fx.js's particle sprite index. Nothing to do.
## Item 9: groupPositions doc comment: already on its function (scenarios.js:131-135, directly above `export function groupPositions`; obstacleRow has its own block above it). Nothing to do.
Next: item 10 (lint).

## Item 10: lint: nothing to remove; 20 warnings, 0 errors (run at a0c8bff)
- The four known unused things are already gone on the merged tree (director.js imports no C; warlord.js has no travel() or tot: b62eecc and others; no no-useless-assignment message in sim.js). eslint prints no no-unused-vars message but tools/headless.js:166 `stats` (left: rest-destructuring discard, as told).
- 19 no-use-before-define messages, all harmless (no read before initialization can happen at load or at run):
  - main.js rangeCache (def 770; read in startBattle 300, backToSetup 312, toggleOverlay 367, fireTool 454), mmBase (def 1266; startBattle 307): read only inside functions that run from listeners, the UI, or the top-level call at 1535. Between the await at line 43 and the await at 1528 the module body is synchronous, so no listener can fire before 770 / 1266 have run, and no top-level statement before them calls these functions (479-480 are wallPoint loops, 535-717 only register listeners).
  - main.js perf (def 1525; keydown 689, frame 1462): the keydown handler returns at `if (!ui) return` until ui is built at 1531; frame() is first requested at 1540.
  - main.js lostNote (def 1537; frame 1329) and GFX_ORDER (def 1478; frame 1345-1353): frame() first runs from the requestAnimationFrame at 1540. (lostNote is the only one defined after the awaits at 1528/1530, during which listeners are live; nothing a listener reaches reads it.)
  - scenarios.js SANDBOX_OPTIONS (def 533; read in buildPreset 528): a function body; scenarios.js is in no import cycle (it imports config, map, layout, rng; none imports it back) and does not call buildPreset at load.
  - lashed.js LASHED_HANDS, LASHED_RAISE (def 365), LASHED_COST (def 377): read inside methods of lashedMethods, which run only on a constructed Sim, i.e. after every module of the cycle has been evaluated.
  - tools/checks.js BATTLES (def 191; read in battles() 188): battles() is called from inside checks, which run from the main block at the end of the file.
- No commit for this item.
Next: item 11 (open-apprender.json: ui-strength-duplicate-and-stale-comment, layout-magic-numbers-js-css).

## Item 11: the two "partly fixed" findings: nothing left that is small and safe; no commit
- ui-strength-duplicate-and-stale-comment: finished on the merged tree by a219a2a (data-tables: strengthOf in config.js, used by ui.js hordeSize and the roster total, main.js startBattle, Sim._per, waveSummary). ui.js has no local `strength` and no "with crewed engines on" comment left. Already done.
- layout-magic-numbers-js-css: main.js part done by the app team (TOP_H, LEFT_W, RIGHT_W at main.js:76, used in insets(), the select-all test, the minimap outline); no other bare 54 / 316 / 336 of that meaning in main.js, ui.js or perf.js. What is left is the CSS half (css/style.css: #topbar 54px, #left 292px, #right 312px, .mode-setup #feed right 338px, .mode-setup #perf left 328px, #grpbar bottom 206px as CSS variables). The checker's fix plan says leave it (338 = 12 + 312 + 14, 328 = 304 + 24, 206 = the minimap's height: not plain sums, a few pixels' shift if one derived value is off, little gained, and main.js would still mirror the CSS by hand). Left; reported.
Next: wait for checks stuck (background), then golden -> notes/golden-post-leftovers-1.txt, compare with notes/golden-post.txt; headless verify; then browser: fsem2/page.js on 5441 for the Reinforce toast, smoke.js on 5440, uicheck, maplint.

## Checks so far (HEAD a0c8bff, tree clean)
- `node tools/checks.js stuck` (item 3; scratchpad/post-lo/checks-stuck.txt): "PASS stuck ... 0 across the battles (limit 150); the longest 50 s (limit 120)", "PASS routs get through ... 90%", "2 of 2 passed", exit 0.
- Item 5 in the page (scratchpad/fsem2/page.js on 5441 -> scratchpad/post-lo/page.txt, screenshots scratchpad/post-lo/page/): Reinforce on the cliffs (1139, 154), 0 of 30 can land: cp 10 -> 10, no cooldown, no aircraft, tool still armed, toasts ["Can't land here"]. Reinforce on open ground: cp 10 -> 6, "Reinforcements inbound". Resupply off the world (-10, 506): cp stays 10, tool armed, toasts ["Can't drop here"]. No page errors. Screenshots reinforce-the-cliffs.png and supply-off-the-world.png looked at: one-line toast top right, hint bar still up.
- Items 5 and 7 wrapping (scratchpad/post-lo/toasts.js on 5442 -> toasts.txt, toasts-1280.png, toasts-1024.png): every changed text is one line (29 px high) at 1280 x 720 and 1024 x 640; widest new one 237 px ("Siege tower abandoned · keep end") against 238 px for the existing "Siege tower approaching · cliff end".
- Running: golden -> notes/golden-post-leftovers-1.txt (background, cpu lock). Then headless verify, smoke.js on 5440, uicheck, maplint.

## Final checks (HEAD a0c8bff, tree clean, nine commits on 16ae7c5, nothing pushed)
- Golden (notes/golden-post-leftovers-1.txt): identical line for line to notes/golden-post.txt ("9 of 13 differ" against golden.json, the same nine). No battle moved; golden-post.txt not touched.
- headless first-night --max 300 --policy auto --verify --quiet: "deterministic: hash 96a7c00f reproduced" (the same hash refix-sim recorded on the trial merge).
- smoke.js on 5440 (scratchpad/post-lo/smoke.txt): {"started":true,"t":120.3,"def":501,"orc":16871}, no page errors, exit 0. smoke-post/2-setup.png and 3-battle.png looked at: setup with roster, waves, support costs; battle at 02:00, Defenders 497 / 497, command bar with the four support buttons.
- uicheck (scratchpad/post-lo/uicheck.txt): 9 PASS, 0 FAIL, "no errors on the page: none", exit 0. maplint: 8 of 8 passed.
- eslint: 0 errors, 20 warnings (19 no-use-before-define, all harmless as listed under item 10; headless.js `stats` left). `grep -rn centre src`: nothing.
## DONE. Commits: 30dff5b (A), 8d2d221 (B), 8cdee6b (C), 0a28363 (item 2), 9f252f5 (item 3), a0b8a1a (item 4), 6a1c76c (item 5), de4cecd (item 6), a0c8bff (item 7). No commit: items 8, 9 (already done: 8554a9f, e998a46), 10 (nothing unused left), 11 (a219a2a did the strength half; CSS half of the layout numbers left on the checker's advice).
For the work log / the owner: the tower alerts no longer say "troops dismounting"; a refused Reinforce / Resupply now toasts "Can't land here" / "Can't drop here".
