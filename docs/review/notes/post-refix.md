# post-refix: repairs to the problems two reviewers found in this pass's commits

Worktree /home/user/hd-wt/post, branch part6-post, HEAD at start 40ad766. Nine problems on the list:
lifted-panels-under-left-hud, map-comment-court-muster-stale (= docs-10-map-js-comment), british-keepcentre,
cmdbar-lift-overlaps-arty-panel (same matter as the first), readme-reflow-short-line, losses-overlay-literal-1,
src-gstate-literals, tools-assets-colour-identifiers.

Step 1: read each in the code as it stands.

## map-comment-court-muster-stale + docs-10-map-js-comment (one matter): fixed, commit cc222da
- Real: src/map.js's comment in buildMap's court flood fill still said "where troops muster in the outer court (posts.court)". Readers of posts.court: sim.js _keepField (fall-back path), tools/autopilot.js (stand-in commander's reinforce), map.js (seed of the search). Men muster at courtMuster (sim.js ~2000).
- Changed: map.js comment now "starts at posts.court, a point in the outer court (where the fall-back's path leads)"; layout.js posts comment adds "and where buildMap's search for the walkable court starts". Comments only. node --check both.

## british-keepcentre: fixed, commit 924e87a
- Real: app.keepCentre set at main.js (app.keepCentre = [KEEP.cx, KEEP.cy]) and read at render/perf.js (heatmap bucket). Whole-repo grep: no other use but docs/review (not mine to edit).
- Renamed to app.keepCenter at both. Case-insensitive sweep of src, tools, css, index.html, docs for British spellings: what remains is tools/assets (colour, colourOf, neighbours, recipe key centre): see tools-assets-colour-identifiers.
- To check in the page: perf overlay (F2) still draws.

## losses-overlay-literal-1: fixed, commits a334ba2 (main.js Losses overlay) and the next (ui.js top bar, the same literal beside count[ORC] in updateHud, two places)
- node --check main.js, ui.js. Left: sim.js, tools and perf.js index sides by 0/1 in their own code (hash, headless output); not the same-rule-two-spellings case.

Next: src-gstate-literals (company.js, warlord.js x4, engines.js x2, sim.js x3, main.js x1), readme reflow, tools/assets identifiers, then the css.

## src-gstate-literals: fixed, commit 41baace
- Real: gState compared with 1, 2, 3 in company.js (_assignWall area, >= 2), warlord.js (four < 2), engines.js (two >= 2), sim.js (_stepOrc: slow >= 1; rout branch gs >= 2, gs === 2, gs === 3), main.js company flags (st >= 2).
- Changed to G_SHAKEN / G_ROUT / G_GONE imported from sim/morale.js (which imports only config.js: no cycle). Left: main.js `!st` / `st ?` truthiness and tools/plot.js's color table indexed by state.
- Checked: node --check on the five files; sim.js loads in node; golden run golden-post-refix-1.txt (HEAD 41baace) IDENTICAL to golden-post.txt (diff empty; "9 of 13 differ" against golden.json as expected).

## readme-reflow-short-line: fixed, commit ae4d382
- Real (line 106 was 63 columns). Reflowed the "The horde has a plan." paragraph with textwrap at 100; git diff --word-diff shows no word changed.

## tools-assets-colour-identifiers: fixed (identifiers renamed, stored names kept), commit after ae4d382
- colour -> color (source.js writeSource's parameter and readSource's key; build.js; prop.js S.color; import.js), colourOf -> colorOf (import.js), neighbours -> neighbors (simplify.js). 'colour.jpg' kept, with "(the file keeps its old spelling)" in source.js's header. No other reader of the key in the repository (grep colour over js/py/json/md outside docs/review and concepts: only the three 'colour.jpg' strings left).
- Checked: node --check on the five; `node tools/assets/build.js mg`, `warg` (rider: rs.color), `archer` (gear: f.G.color), `node tools/assets/prop.js gatehorse`: same file names (content hashes mg.d806ec95fc.bin, warg.eabfd4a682.bin, archer.124aae48d9.bin, gatehorse-prop.b8c6ad7564.bin) and git status shows nothing changed under assets/ (output in scratchpad/post-refix/build.txt). import.js cannot be run (the generator's files are not kept): syntax check only.

## lifted-panels-under-left-hud + cmdbar-lift-overlaps-arty-panel (one matter): css edited, NOT YET COMMITTED, page run in progress
- Real by the reviewer's own run (scratchpad/post-rr/layout.txt, measured on this worktree's css as 72f9d53 left it) and the picture post-rr/layout/after-1280x720.png: panel + key lie over the control groups and 111 px of the minimap at 1280 x 720.
- Chosen: the reviewer's (a). In the 1479 px query: #leftHud { max-height: calc(100vh - 428px) } (66 top + 354, the lifted control groups' top edge from the bottom, + 8 gap), #artyPanel { min-height: 0; overflow-y: auto }, #overlayKey { flex: none }. Why (a) and not (b)/(c): (b) and (c) leave the HUD over clickable things; with (a) nothing is covered and the cost is a scrolling artillery panel in a short window. The artillery panel is built once per battle (ui.js buildArty), so its scroll survives HUD updates.
- Check running: scratchpad/post-refix/layout.js -> layout.txt and layout/*.png (ten window sizes; elementFromPoint over the control groups and minimap; scroll kept; click on a control group; perf and Losses overlays).
- First page run with (a) exactly as the reviewer wrote it (scratchpad/post-refix/layout-a.txt, pictures layout-a/): nothing over the control groups or minimap, but with panel + key the artillery panel is squeezed to 132 px at 1280 x 720, 69 at 1366 x 657 and 45 at 1280 x 633 (its head only): reads as broken.
- Changed to: #artyPanel { flex-shrink: 99999; min-height: 96px; overflow-y: auto } #overlayKey { min-height: 0; overflow-y: auto } (no flex: none on the key). The artillery panel gives way first, down to 96 px (head + All batteries row end at 72; the first battery's name shows as the cue that it scrolls), then the key scrolls. The huge shrink factor is so the key does not lose a fraction of a pixel (and show a bar) while the panel still has room to give: measured key "content 148 in 148" at 1280 x 720.
- Second run (layout.txt, layout/*.png), so far: 1280 x 720 both: arty 66..200, key 208..358 whole; 1366 x 657 both: arty 66..162, key 170..295 (148 in 123); 1280 x 633 both: arty 66..162, key 170..271 (148 in 99); 1024 x 640 both: arty 66..162, key 170..278. Over the control groups and minimap: 0 everywhere; every sampled point of both is on top (elementFromPoint). Scroll kept through updateHud/refreshArty (149 then 149).
- Still to check: Playwright hides scrollbars; with real ones (8 px, ::-webkit-scrollbar) the rows of a scrolling panel lose 8 px of width and a battery's name may wrap: scratchpad/post-refix/bars.js (ignoreDefaultArgs --hide-scrollbars). If it wraps: scrollbar-gutter: stable + padding-right: 4px on both in the same query.
- Second run finished (scratchpad/post-refix/layout-b.txt, pictures layout-b/): 0 px over control groups and minimap at 1280x720, 1366x657, 1280x633, 1024x640, 1100x700, 1440x700, 1479x720, 1366x768, 1280x560 in all four states (plain, panel, panel + key, key alone); click on a control group with both open selects its 5 men; perf overlay (F2) and Losses overlay (L) draw (layout-b/perf-1280x720.png, losses-1280x720.png); app.keepCenter [960,710], app.keepCentre undefined; no page errors. (keepCenter's one reader is the benchmark's view list in perf.js bench(), too long to run here: checked by reading.)
- That run also showed the OLD overlap that 72f9d53 did not make: at 1480 x 720 (no lift) panel + key lie over 94 x 17 of the control groups (as on the merged tree; reviewer measured 94 x 7 at 1536 x 730). So the cap went into the base rules (css #leftHud), not only the 1479 px query.
- Real scrollbars (bars.js -> bars.txt, bars/*.png; Playwright's --hide-scrollbars dropped): a scrolling panel's 8 px bar narrows its rows from 298 to 290 px and "Howitzers · the Deep" wraps to two lines (row 77 px for 59) while the panel scrolls. Left as it is and reported: scrollbar-gutter: stable with 4 px less padding would stop it in Chromium but leaves 4 px of right padding wherever bars are overlaid (Firefox, and every screenshot the tools take), and hiding the bar loses the only sign that the key has a row out of sight.
- Because the cap now also holds for wide windows, it must not cost anything where there are no control groups (1536 x 730 with panel + key and no group fitted before, the 30 px were free): #leftHud { max-height: calc(100vh - 274px - var(--grp, 0px)) }, #leftHud:has(~ #grpbar:not([hidden])) { --grp: 30px }, and in the 1479 query calc(100vh - 398px - var(--grp, 0px)). (274 = 66 + 200 + 8; 398 = 66 + 324 + 8; grpbar is 24 tall + 6 gap; ui.js sets grpbar.hidden.)
- Third run in progress: layout.js 1280x720,1366x657,1024x640,1480x720,1536x730,1920x1080 -> layout.txt (pictures layout-groups/), then the same script with "nogroups" at 1280x720,1366x657,1536x730 -> layout-nogroups.txt (pictures layout/).
Next: commit css; golden-post-refix-2; smoke.js; uicheck; maplint.

## lifted-panels-under-left-hud + cmdbar-lift-overlaps-arty-panel: fixed, commit c3a5168 (css/style.css only)
- Final rules: #leftHud { max-height: calc(100vh - 274px - var(--grp, 0px)) }; #leftHud:has(~ #grpbar:not([hidden])) { --grp: 30px }; #artyPanel { flex-shrink: 99999; min-height: 96px; overflow-y: auto }; #overlayKey { min-height: 0; overflow-y: auto }; in the 1479 px query #leftHud { max-height: calc(100vh - 398px - var(--grp, 0px)) }.
- Third run, with two control groups (layout.txt, pictures layout-groups/): 0 px of the control groups and of the minimap covered, every sampled point of both on top, in all four states at 1280x720, 1366x657, 1024x640, 1480x720, 1536x730, 1920x1080. Panel + key: 1280x720 arty 66..200 (132 of 281) key whole; 1366x657 arty 66..162, key 170..295 (123 of 148); 1024x640 arty 66..162, key 170..278 (106 of 148); 1480x720 arty 66..324 (256 of 281), key whole (was: key over 94 x 17 of the control groups); 1536x730 arty 66..334 (266 of 281), key whole (was 94 x 7 over); 1920x1080 nothing scrolls. Panel alone scrolls only at 1366x657 (227 of 281) and 1024x640 (210 of 337). Click on a control group with both open: 5 selected. No page errors.
- Without control groups (layout-nogroups.txt, pictures layout/): the 30 px go to the panel: 1280x720 both: arty 66..230 (162), key 238..388; 1366x657 both: arty 66..167, key whole 175..325; 1536x730 both: nothing scrolls (as before the change).
- Cost to record in the work log: in a window too short for the column (under 869 px tall below 1,480 px wide with both panels and a control group; under 745 px from 1,480 px wide) the artillery panel scrolls, and under about 700 px (below 1,480 wide) the key scrolls too; a scrolling panel shows an 8 px bar that narrows its rows, so "Howitzers · the Deep" wraps to two lines while the panel scrolls (bars.txt, bars/*.png). :has() is needed for the 30 px (Chrome 105, Safari 15.4, Firefox 121); without it the HUD simply uses the taller cap and can cover the control groups by up to 30 px, the minimap never.

## Checks at the end (HEAD c3a5168)
- golden: notes/golden-post-refix-2.txt identical to golden-post.txt (diff empty), last line "9 of 13 differ" (against golden.json, expected). golden-post-refix-1.txt (HEAD 41baace) identical too. No battle moved.
- smoke.js on 5440 (post-refix/smoke.txt): {"started":true,"t":120.19999999999744,"def":501,"orc":16871}, no page errors; smoke-post/2-setup.png and 3-battle.png looked at (company flags "Shield wall" draw: main.js's G_ROUT import is live).
- uicheck (post-refix/uicheck.txt): exit 0, all PASS, last "PASS  no errors on the page". maplint (post-refix/maplint.txt): "8 of 8 passed".
- One wrong word in a commit message, not rewritten: 924e87a says keepCenter is "read by the perf overlay's heatmap"; its reader is the benchmark's list of views in perf.js bench() (the Hornburg views, keep[0], keep[1]).
- Not done, for the record: sim.js/tools still index sides by 0 and 1 in their own code; tools/plot.js indexes its color table by morale state.
All nine problems handled. Nothing left on the list.
