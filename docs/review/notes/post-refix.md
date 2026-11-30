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
