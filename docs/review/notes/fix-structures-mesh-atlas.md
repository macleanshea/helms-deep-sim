# fix-structures-mesh-atlas: running notes

Worktree /home/user/hd-wt/render, branch part6-render. HEAD at start: a7b2711 (30 commits after cb4870c from earlier stages: renderer, shaders-materials-fx).
List: `node .../scratchpad/fixlist.js structures-mesh-atlas` -> 13 findings: F1 F4 F5 F2 F3 D1 D2 D3a D3b D3c D3d D4 L1.
Plan/order: byte-neutral ones first (D1, D3b, D3c, D3d, D3a, F3, L1, D2), then F1 (golden lines must hold), F2 (atlas trim) + D4 (config.js spr; full golden), then F4 and F5 each in its own commit (fortress mesh lines move, expected; not updating golden.json).
Step 1: baseline `node tools/golden.js --quick`.

## D1 (done, 091c7fe)
structures.js torchSites: imported T from config.js; dropped the `!== 1` test in the inner-court loop (the final filter makes it for every site); the filter now says `!== T.CLIFF`. node --check ok; golden --quick: all 6 identical.

## D3b + D3c (done, a20dde9)
structures.js hallArcade: removed `const HR = H + H2` and wrote HR0 for its 8 uses in the roof prism; `H - 6.6 - 1.0 + 1.0` -> `H - 6.6` (node: equal for H = 13). golden --quick: all 6 identical (golden builds without props, so the built arcade and its roof are in the hash).

## D3d (done, see git log "ramp() no longer takes base and rail")
structures.js ramp(): parameters base and rail removed; `const base = -3` first line; `if (!rail || Math.min(` -> `if (Math.min(`; the two calls in buildStructures lose `-3, true`. grep: ramp( is called nowhere else in src, tools, index.html. golden --quick: all 6 identical.

Next: D3a, F3 (mesh.js), L1 (atlas.js exports), D2 (decide), F1, F2 + D4, F4, F5, then browser checks.

Tools written for checking (scratchpad/sma): snap.mjs <root> <out.json> writes per-piece fortress hashes (whole; golden's breach set; sections 5 and 9 down), all 150 unit-model levels' data+index hashes and a hash of torchSites; diff.mjs a.json b.json compares. base.json = start commit a7b2711 (exported to sma/base).

## D3a (done, 0396a09)
mesh.js build(): `uniq > 65535 || idx instanceof Uint16Array ? idx : new Uint16Array(idx)`. snap/diff against base: 0 fortress entries, 0 of 150 model levels differ (index class and bytes the same).

## F3 (done, e745251)
mesh.js loft() doc comment: n0 / n1 -> a0 / a1 (start and end angle, radians). Comment only; grep: callers pass a0/a1 (horde.js:187, infantry.js:96).

## L1 (done, "atlas.js: ATLAS_SIZE and CELLPX are no longer exported")
grep over src tools index.html css docs README.md server.js sw.js (docs/review excluded): ATLAS_SIZE, CELLPX only inside atlas.js; importers of atlas.js take COLS, SPR, drawAtlas only. ringY left exported, as the checker said (family of ringZ/ringX/ringY).

Next: D2 (decide), F1, F2 + D4, F4, F5, browser.

## D2 (skipped)
hallArcade's scan (structures.js, "find the buried arc of the rim"). The checker's plan is "No change needed": on the real map there is one buried run, 44.5 to 136 degrees, nothing open at 360, and the map is frozen and golden-hashed. The optional one-liner only closes a run open at 360; such a run also continues through 0 (k = 720 is the same angle as k = 0), so the hall would still be centered wrongly, and the code could not be tested on any map that exists. Left as it is.

## F1 (done, "A brazier on the Deeping Wall's walk comes down with its section")
structures.js: torchSites tags wall-walk sites `seg: k` (doc comment says so); buildStructures builds 'fires' with key = list of breached brazier sections and leaves those braziers out.
Check: scratchpad/sma/f1.mjs (the checker's script pointed at the worktree). Before: after breaching section 5 the fires mesh is the same object, 294 vertices at z 12.00..14.50 over a ruin 5.84 high. After: fires rebuilt (12348 -> 12054 vertices), 0 vertices within 1 m of the site.
golden --quick: all 6 identical. snap/diff: only the 5+9 case differs (fires 12348 -> 11760 = 2 x 294); torchSites x,y,z list the same.
Left: the firelight of a fallen brazier stays in the baked torch map (renderer.js _bakeTorches bakes once); the checker put that outside this finding.

Next: F2 + D4 (atlas trim; config.js spr; full golden), F4, F5, browser.

## F2 (done, f11bf9d)
atlas.js cut from 294 to 59 lines: SPR keeps the 14 names in use with their numbers (grep over renderer.js, fx.js, main.js, ui, tools: every sprite index is SPR.<name>, 14 names; shaders take the cell from aSprite and uCols only); removed sheen, OUT, soldier, rifleW, orc, blade, vehicleHull, all defender/attacker/icon/aircraft/projectile cells, and the debris, wreck, rubble, arrow cells. drawAtlas starts the stream at 1987576641 (comment says why). Header comment rewritten.
Check: scratchpad/sma/atlas-cmp.mjs (recording canvas stub) original vs new: original 59 cells / 7444 canvas calls, new 14 cells / 588 calls, 14 of 14 kept cells issue the same calls; SPR numbers unchanged. Cells identical to the checker's trimmed copy (vsma/at/trim.js). Still to look at in the browser (smoke, scorch, blood, craters).

## D4 (skipped here)
config.js `spr: N` on 27 unit rows: re-checked, nothing reads it (grep \bspr\b: only fx.js's particle field). Not removed in this worktree: the same field is the data-tables finding "units-spr-turret-dead" (which also drops `turret:` from the ifv and tank rows), config.js is not this team's file, and the sim worktree (part6-sim) is already committing to config.js (1581522). Removing it here too would put two different edits of the same rows on two branches. The checker allowed either ("or leave to whoever owns config.js so the edits do not collide"). If the data-tables fix does not happen, this is still open.

Next: F4 (own commit, fortress lines move: expect 147090 006c096ce80b8ba1 / 151596 55fa6027d31eea47), F5 (own commit, expect with F1+F4: 147090 403a8ef8a4ba8348 / 151596 087fff598f12025f), browser.

## F4 (done, see git log "The built-in horn tower's eight sides are turned half a side")
structures.js hornTower: `const TURN = { capA: false, a0: Math.PI / 8, a1: TAU + Math.PI / 8 }`; the three lathes (shaft, crown, slate cap) pass part 0 and TURN; brazier(): flame lathe's part 0.4 -> 0 (the fires piece's bytes are the same).
Check: scratchpad/sma/f4.mjs on the ward piece without props. Before: built shaft corners at 0, 45, ...; the 324 slit vertices are 0.043..0.328 m inside the faces of an octagon with corners there. After: built corners at 22.5, 67.5, ...; against that octagon the slits stand 0.151..0.309 m proud.
golden --quick: 2 of 6 differ, as meant: fortress mesh 147090 c83bccd85d791b21 -> 147090 006c096ce80b8ba1; fortress mesh, breached 151596 168614bc5fdaf186 -> 151596 55fa6027d31eea47 (the checker's predicted values). snap/diff: only 'ward' differs, 40212 vertices before and after; models and fires untouched. golden.json NOT updated (rule).

Next: F5 (mesh.js _n, own commit; expect 147090 403a8ef8a4ba8348 / 151596 087fff598f12025f), then browser: smoke.js twice (assets on / assets=0), uicheck, and a look at the tower with the horn prop off, the hall's rock lumps, a breached brazier section.

## F5 (done, see git log "MeshBuilder carries normals through a transform by its inverse transpose")
mesh.js _n(): cofactor matrix signed by the determinant (the checker's code), with a doc comment.
Check: vsma/f5.mjs on the worktree: unit sphere under scale(1.3, 0.65, 1.6): before mean 28.0 / worst 44.3 degrees off the ellipsoid's normal, after 0.0 / 0.0. sma/f5b.mjs: turn, mirror, turn+mirror+uniform scale, mirrored frame: new formula within 4.4e-16 of the old.
golden --quick: 2 of 6 differ, as meant: fortress mesh -> 147090 403a8ef8a4ba8348; fortress mesh, breached -> 151596 087fff598f12025f (the checker's predicted values for F1+F4+F5). snap/diff against the commit before: only 'ward' differs (40212 vertices both), 0 of 150 unit-model levels differ.
golden.json NOT updated (rule). FINAL golden --quick state of this branch: map lines same; fortress mesh 147090 403a8ef8a4ba8348 (was c83bccd85d791b21, moved by F4 then F5); fortress mesh, breached 151596 087fff598f12025f (was 168614bc5fdaf186, same two commits).

Next: browser. smoke.js on port 5300 (assets on, then assets=0), uicheck; then own Playwright look at: breached brazier section, horn tower with horn prop off, hall rock lumps, smoke/scorch/blood/crater sprites.

## Browser checks
smoke.js, assets on (port 5300, out scratchpad/smoke-render): {"started":true,"t":120.2,"def":501,"orc":16766}; "no page errors". (Waited about 8 minutes for /tmp/hd-browser.lock.)
Queued next in one background job, output in scratchpad/sma/browser.log: smoke.js assets=0 (out scratchpad/smoke-render-noassets), tools/uicheck.js, then scratchpad/sma/look.js on the worktree (port 5301, out sma/look-after) and on an export of the start commit a7b2711 (sma/before, port 5302, out sma/look-before): tower, hall lumps, wall section 5 whole and breached, battle effects at 300 s.
smoke.js assets=0 (out scratchpad/smoke-render-noassets): {"started":true,"t":120.2,"def":501,"orc":16766}; "no page errors". Looked at 2-setup.png and 3-battle.png of both runs: whole-map views, fortress, horde torch glows and UI as expected (too far out to judge the tower or the lumps: look.js does that).
Waiting (background job, log scratchpad/sma/browser.log): uicheck, look-after, look-before.
uicheck (flock, NODE_PATH=/opt/node-tools/node_modules, from the worktree): 9 of 9 PASS, last line "PASS  no errors on the page / none", exit 0.
Still waiting: look-after (port 5301), look-before (port 5302).
look-after (worktree, assets=0, q=medium; pictures in scratchpad/sma/look-after): "no page errors". Seen: wall-5-whole shows the brazier on section 5; wall-5-breached shows the gap with no brazier over it (the warm light on the torn end is the baked torch map, as noted); hall-lumps shows the rock lumps beside the built hall, shaded sanely; battle-horde shows torch glows and a scorch mark. The tower views were too close to show the shaft's loops, and the battle at 300 s had few effects, so a second script was written: sma/look2.js <out> after=<worktree>=5303 before=<sma/before>=5304 (tower from afar, hall lumps, explosions and blood decals fired by hand through window.__fx).
Note: white figures on the rubble in wall-5-breached: to compare with look-before (if they are there too, not from this stage).
Queued: look2 (after the look-before run of the first background job).
look-before (export of a7b2711, same script; pictures in scratchpad/sma/look-before): "no page errors". wall-5-breached-z22 BEFORE shows the brazier (post and flame) hanging in the air over the gap; AFTER it is gone: F1 seen in the page. The white figures on the rubble are in both: they are the hit flash (renderer.js: a unit hit in the last 0.12 s is drawn white) frozen because the script pauses the battle right after breachSeg damages the men on the section; not a defect.
Waiting: look2 (background job, log scratchpad/sma/browser2.log, pictures scratchpad/sma/look2/*-after.png and *-before.png).
look2 (scratchpad/sma/look2, after=worktree port 5303, before=a7b2711 port 5304, assets=0): "no page errors". effects-early after and before are the same picture (smoke, scorch, fire glow from the trimmed atlas cells unchanged: F2 seen in the page). "sprites" in its log is the count of SPR names (14 after, 51 before), as meant. tower-mid-after shows the octagonal shaft with a loop slit on a face; hall-lumps-after shows the rock lumps round the hall shaded sanely.
(Second thread) Final recheck: node --check ok on structures.js, mesh.js, atlas.js; golden --quick: 2 of 6 differ, only the two fortress mesh lines (147090 403a8ef8a4ba8348, 151596 087fff598f12025f), as recorded for F4 + F5. Working copy clean.
DONE: all 13 findings handled (11 fixed, D2 and D4 skipped). Nothing left to do in this stage.
