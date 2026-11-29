# fix-shaders-materials-fx: running notes (worktree /home/user/hd-wt/render, branch part6-render)

## Start
HEAD at start: ee3caa1 (15 commits on cb4870c from the renderer stage; worktree clean).
List: `node scratchpad/fixlist.js shaders-materials-fx` saved to scratchpad/fixlist-smf.txt. 18 findings: A B C D1 D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12b D13 D14 D15.
Already touched by the renderer stage (to re-check, not redo): D15 (0e47782 named DECAL_MAX, PART_FLOATS, TORCH_MAX), D11 (211d050 made the code pick the strongest lights, so the comment may now be true).
Outside my team's files: D5 src/sim/fxqueue.js (needs the full golden), D7 src/audio.js (app team), D14 tools/shots.js (tools team).
Next: read src/render/fx.js, take A first.

## A (fx.js update(), chunk landing): fixed
Found: death() passes `{ body: d.team }`, DEF = 0; update() tested `!c.body` and `if (c.body)`. grep `\.body\b` in src/tools: only those lines.
Changed: `!c.body` -> `c.body == null`, `if (c.body)` -> `if (c.body != null)`, comment says why.
Check: scratchpad/fsmf/a.mjs (checker's script pointed at the worktree). Before: rifle/mg body 0, bounced 1, 107 frames, no decal.
After: rifle/mg bounced 0, 80 frames, decal corpseMan; uruk/warg unchanged (corpseOrc). node --check ok.
Commit: see git log ("A defender thrown by a blast lands as a corpse").
Commit helper: scratchpad/fsmf/commit.sh "<sentence>" "<ids>" files...
Next: B (breach lowers the fallen), then C (_fall helper).

## B (fx.js breach()): fixed
Found: fallen entries keep z from death (sim.unitZ); renderer.js draws at c.z; nothing lowered it. breachSeg calls _syncWalls before fx.breach and
main.js replays the queue after the step with fx.groundFn = sim.surfZ, so groundFn is post-breach inside breach().
Changed: breach() after the `rn/top/base` line: loop over this.fallen inside a box round the section; c.z = min(c.z, groundFn). Box margin is CELL
(imported from config), not the checker's +2: scratchpad/fsmf/reach.mjs over the real map shows a cell's corner can lie 1.96 m outside a +2 box for
ring sections (walls -4.3, gates -5.4 inside); +CELL covers all (grid cells are 4 m). The height test decides, the box only bounds the scan.
Check: fsmf/bc.mjs "B fallen z after breach 0 ground 0" (before: 12). fsmf/b2.mjs: body over the gap 12 -> 0; on standing neighbor stays 12; on
the ground stays 0; far away untouched. node --check ok; golden --quick identical (fx is not in the sim).
Not done (seen by the checker in passing, not on the list): a unit killed mid-ladder lies at mid-ladder height.
Next: C (_fall helper, troll path, dead warg test).

## C (fx.js death(), new _fall()): fixed
Found as described: warg is team ORC with sz 0, so it leaves by the foot branch; the beasts' branch is the troll's alone; the troll push had no trim.
Changed: new method _fall(type, x, y, z, rot, v, s) above dust(): pushes, and past FALLEN_MAX stamps the oldest's mark (corpseTroll at 0.95 size, white,
for a troll; corpseOrc/corpseMan at 0.9 and its own shade otherwise). Both pushes in death() call it; `|| d.key === 'warg'` and the three dead
troll/warg alternatives removed (thud and shake now unconditional in that branch, as it is only reached by trolls).
Check: fsmf/bc.mjs: before "after 3 trolls: fallen 2503" and "troll trimmed ... corpseOrc@7.74"; after "fallen 2500" and "corpseTroll@8.17";
no-model paths unchanged (troll corpseTroll@8.17, warg corpseOrc@4.86).
fsmf/rs.mjs (6000 mixed deaths, breaches, updates; compares fx.rs): C leaves the effects' random sequence identical to the commit before it
(rs 2096853709 both). A does move it against the base (812943904): a defender's thrown body leaves the chunk list sooner and the chunk caps gate
rnd() calls. Visual only (Fx is not in the sim).
Next: D1 D2 D3 D13 D10 in fx.js (one commit each or grouped as dead code), D4 renderer.js.

## D1 D2 D3 D4 (dead code in fx.js and the fill() call in renderer.js): fixed, one commit 0001944
Greps over src, tools, index.html, css, docs, README.md: `.live` only fx.js (docs hits are docs/review only); chunk `lift` only read at fx.js (other
`lift` is env.lift/uLift); fx.fill has one caller. fsmf/add.mjs: 198,307 particles through every sim-facing call, add values seen: 0,1.
Changed: fx.js constructor (no this.live), update() (no counter), chunk ground (no c.lift), fill() (no `ad` test; `if (add[i])`); renderer.js fill call
drops `sim`.
Check: fsmf/fillcmp.mjs <dir of the Fx before> : same calls on the Fx before and after: 7341 instances both, 0 floats differ, chunks equal, rs equal.

## D13 (fx.js death()): fixed, commit d720326. `!Number.isNaN(bx)`; callers pass NaN or a number (sim.js:150/351/1128/1761/1782). a.mjs/bc.mjs as before.
## D10 (fx.js breach()): fixed. PLATEAU_Z imported (config.js:18 = 12). fillcmp: identical.
Next: D11 and D15 were touched by the renderer stage: verify at HEAD. Then D6 D12b (shaders.js), D8 D9 (materials.js), D5 (fxqueue, full golden),
D7 (audio.js, app team's file), D14 (tools/shots.js, tools team's file).

## D11 (renderer.js comment on the lights): already fixed at HEAD by the renderer stage's 211d050: the code now takes the strongest six (by reach
and remaining life) and the comment says so ("the strongest few flashes become real lights ..."). Nothing to change; no new commit.
## D15 (sizes repeated as literals): the checker's step is already in by the renderer stage's 0e47782 (DECAL_MAX and PART_FLOATS exported from fx.js,
TORCH_MAX in renderer.js). Left: six lights (shaders uLPos[6]/uLCol[6] vs renderer lpos/lcol) and 16 layers (shaders uMatScale[16] vs materials LAYERS):
will add the one-line counterpart comments on the JS side after D9 (same line of materials.js).
## D6 (shaders.js rockFace): fixed, commit a6366b7. grep rockFace over src tools docs README index.html css: only the definition (and docs/review).
Deleted the comment and the function (13 lines) from NOISE; hash, noise, fbm, fbm3, hash2, voro stay. node --check ok. Shader compile is checked in the browser at the end.
## D12b (shaders.js shade()): fixed. `{ float fz = 1. - clamp(dot(n,uView), 0., 1.); s += uAmb*spec*gl*0.35*fz*fz*fz; }`. Browser check at the end.
Next: D8, D9 in materials.js.

## D8 (materials.js FN[6]): fixed, commit 3575dab. Re-derived: layers are sampled only by vertex id (aColor.a) or the literals 2/3/4/5/7 in shaders.js
(matA/matB calls at :92-138, :271, :370); MAT.GRAVEL is used nowhere (grep MAT.[A-Z_]* over src and tools; no numeric mat assignments: mesh.js, figure.js
take MAT names); asset packs are textured, not material-indexed. Deleted the `6:` entry of FN (9 lines); layer 6 falls to FN_PLAIN; MAT.GRAVEL, TILE[6],
BUMP[6] stay (positional), with a comment on the enum. Browser check at the end (materials compile at start-up).
## D9 (materials.js): fixed. `res` out of buildMaterials' return (renderer reads mats.a/b/scale/mean only), LAYERS and TILE not exported (importers of
materials.js take only MAT or buildMaterials; TILE in ui/portraits.js and tools/portraits.py is another constant). Doc comment names mean and scale.
## D15: remaining pairs commented on the JS side (materials.js LAYERS, renderer.js lpos/lcol); the constants themselves were named by 0e47782.
Next: D5 (src/sim/fxqueue.js; needs the full golden), D7 (src/audio.js), D14 (tools/shots.js); then the browser.

## D14 (tools/shots.js, tools team's file): fixed with the minimum, commit 8babf08: two comments reworded (the replay line and the reset line). No code
change, so the battle screenshots and any comparison with reference images are as before. The fuller fix (keep fx.fallen across the reset) was NOT made:
it changes the battle pictures against older reference sets; left for the owner/tools team. The tools worktree has uncommitted edits to shots.js at
other lines (80, 107, 118, 157+); mine are at 150 and 153, so the merge should be clean.
## D7 (src/audio.js, app team's file): fixed, commit 2aeea98: one line deleted. grep `incoming` over src tools index.html css README docs sw.js server.js:
only the definition. Names that reach play(): literals in fx.js/sim/ui and config's snd values; none is 'incoming'. The app worktree has not touched audio.js.
## D5 (src/sim/fxqueue.js, outside src/render): fixed. `dropped` removed from the constructor, replay(), clear() and the limit test. grep `dropped`:
the others are sim.stats.dropped (engines) and an aircraft's a.dropped. Full golden (flock /tmp/hd-cpu.lock node tools/golden.js, 9 min waiting on the
lock): "all 13 identical" (scratchpad/fsmf/golden-d5.txt).
All 18 findings handled in code. Next: browser checks: scratchpad/fsmf/page.mjs before (base checkout) and after (worktree), then smoke x2 and uicheck.

## Browser check of the fixes (scratchpad/fsmf/page.mjs <root> <port> <out> [quality]; 960x540, swiftshader, ?q=high&sw=0, garrison battle)
AFTER (worktree at a7b2711; log scratchpad/fsmf/after.log, screenshots scratchpad/fsmf/after/1..5):
- loaded: quality high, hdrOK true, glError 0, mats keys "a,b,mean,scale" (no res), layer 6 mean 0.502 (plain), `live` not on fx. So every shader
  compiled (D6, D12b) and the materials built (D8, D9).
- B: 12 defenders killed on wall section 5 (top 12): fallen z 12 each; after sim.breachSeg(5) + replay: z 0.9..1.2 = surfZ under each, inTheAir 0.
- A: 6 riflemen + 6 Uruk-hai thrown by a blast: defendersBounced false, attackersBounced false, all landed, marks corpseMan 6, corpseOrc 6.
- glError 0 at the end. Screenshots looked at: wall close-up textured and lit as before, the breach with rubble and dust, wide night view sane.
- The script's "4 error(s)" are console *warnings* my filter caught ("GPU stall due to ReadPixels": the materials' mean read-back), not page errors.
BEFORE (base checkout /home/user/helms-deep-sim): running in the background -> scratchpad/fsmf/before.log.
Next: read before.log; smoke (assets on, then assets=0) into scratchpad/smoke-render and scratchpad/smoke-render-noassets; uicheck; golden --quick.
BEFORE (base checkout, scratchpad/fsmf/before.log): mats "a,b,mean,res,scale", layer 6 mean 0.388 (gravel generated), fx.live present;
B after the breach: z 12 x12 with ground 0.9..1.2 under them, inTheAir 12; A: defendersBounced true, corpseMan 0, corpseOrc 6. Same ReadPixels
warnings as after (so they are not from the fixes). golden --quick at a7b2711: all 6 identical.
Next: smoke (assets on), smoke assets=0, uicheck.

## Smoke at HEAD a7b2711
smoke (assets on, scratchpad/smoke-render; log fsmf/smoke1.log): {"started":true,"t":120.3,"def":501,"orc":16766}, no page errors; screenshots sane.
smoke assets=0 (scratchpad/smoke-render-noassets; fsmf/smoke2.log): {"started":true,"t":120.2,"def":501,"orc":16766}, no page errors; sane.
uicheck: queued on /tmp/hd-browser.lock (background; log fsmf/uicheck.log). Then the final report.

## Final checks at HEAD a7b2711 (worktree clean, 14 commits on ee3caa1, nothing pushed)
uicheck: 9 of 9 PASS, "no errors on the page: none" (fsmf/uicheck.log). golden --quick: all 6 identical. Full golden (run for D5): all 13 identical.
DONE. All 18 findings handled: 16 fixed by commits of this stage, D11 and D15's constants already fixed by the renderer stage (211d050, 0e47782).
Not done, for the owner: D14's fuller fix (keep the fallen across shots.js's reset: changes battle screenshots against reference sets); the mid-ladder
dead (seen by the checker, not on the list).
