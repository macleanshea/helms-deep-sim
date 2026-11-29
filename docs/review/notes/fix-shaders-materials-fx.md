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
