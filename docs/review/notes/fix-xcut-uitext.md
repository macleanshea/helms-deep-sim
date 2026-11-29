# fix-xcut-uitext: running notes

Worktree /home/user/hd-wt/app, branch part6-app. HEAD at start: c923851. List: fixlist.js xcut-uitext (20 findings: UT-01 06 07 08 09 10 11 12 13 14 16 18 19 20 21 22 23 24 25 27).
Step 1: read the git log since cb4870c. Earlier stages already touched several of these (c923851 title, 24fd358 help/report vocabulary, 4d0a225 SUPPLY_R, 82d953a mmss pad, 23fbaef toasts and placement label). Next: re-derive each finding in the current code.

## State of each finding in the code at c923851
Already fixed by earlier stages (verified by reading the lines): UT-01 (c923851 title), UT-13, UT-14 (24fd358), UT-21 (4d0a225 SUPPLY_R in help), UT-22 (82d953a), UT-23 and UT-27 (23fbaef).
UT-11: 24fd358 changed 'flees' to 'it routs when its bar drops to the white mark' (vocabulary now right; wording differs from the checker's, left as is).
UT-12: 24fd358 wrote 'If the Deeping Wall is lost'; the checker's term is 'given up' (as ui.js Lashed ladders row and score.js). To change.
Open: UT-06 07 08 09 10 12 16 18 19 20 24 25.

## Sim/config edits (working tree, not yet committed; golden runs on the combined tree, then they are committed separately)
- UT-07/08/09: sim.js 'Horde routing', 'Siege tower stuck · troops dismounting'; warlord.js 'Whole horde attacking'. Patch saved as scratchpad/ut-A.patch (for git apply --cached). grep: nothing in src/main.js, src/ui, tools reads these texts.
- UT-10: sim.js this.sectors built from the four short names only ({ short, x, y }); grep for .name on sector objects: none (main.js reads sec.x/sec.y, tools/checks.js .short).
- UT-18: config.js SUPPORT.air.desc = 'Two jets bomb a line. Also hits your own troops.' (the armed hint in main.js armSupport still says 'click a target, or drag to set the direction').
Next: full golden in background; meanwhile ui.js/main.js/index.html edits.

## Committed so far (node --check passed on each changed .js)
- UT-12 ca94700: ui.js Help > Tips > The postern: 'Once the Deeping Wall is given up, ...'.
- UT-16 59e2dcf: ui.js Help > Controls: final period on the seven multi-sentence rows (the checker's list). One-phrase rows left without (open choice, reported).
- UT-19 8d478af: ui.js preset.title, orcForce.title end with a period; Low quality tip 'Fastest · no anti-aliasing, glow or HDR'.
- UT-20 2fda826: ui.js module const CP_TIP, used in renderOptions (2 rows), the cpBox tip and the Help row.
- UT-24 b16bc1b: main.js retreat(): 'Everyone already in the Hornburg'.
- UT-25 53379de: main.js place drag release: toast "Can't place here".
- UT-06 (commit after 53379de): index.html #btnResult label 'View report', title 'Battle report (Enter)'.
Working tree, uncommitted: sim.js + warlord.js (UT-07/08/09, UT-10), config.js + ui.js Target Artillery 'Free' on the cost line (UT-18). Waiting for golden (notes/golden-xcut-uitext-1.txt).
Next: when golden is identical, commit A (git apply --cached scratchpad/ut-A.patch), then UT-10 (rest of sim.js), then UT-18 (config.js + ui.js). Then browser: smoke.js, uicheck, and a Playwright look at the top bar with View report, the Help rows and the Air Strike / Target Artillery tooltips.

## Golden and the sim/config commits
Full golden on the combined tree (HEAD 7e9631e + sim.js, warlord.js, config.js, ui.js edits): "all 13 identical", exit 0 (notes/golden-xcut-uitext-1.txt).
- UT-07/08/09 708e9c8 (sim.js, warlord.js alert texts).
- UT-10 e15f04a (sim.js sectors: { short, x, y }).
- UT-18 be37bb8 (config.js SUPPORT.air.desc; ui.js Target Artillery body ends '<i class="cost">Free</i>').
Working tree clean at be37bb8. Every finding on the list is now either committed or was already fixed.
Next: browser. (1) scratchpad/fix-ut/ut-check.js <dir> <port> <out> (help rows and line counts, tooltips, top bar at 1280/1100/1024) on the worktree (port 5341) and on the original checkout for the "before" (port 5342, read-only serve); (2) smoke.js on port 5340; (3) tools/uicheck.js.
