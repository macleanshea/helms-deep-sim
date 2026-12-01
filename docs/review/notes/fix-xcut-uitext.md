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

## Browser, after (HEAD be37bb8), scratchpad/fix-ut/after.txt and fix-ut/after/*.png
ut-check.js on the worktree, port 5341: no page errors. Title 'Helm’s Deep · Modern Defense Simulator'. Quality tips: Low 'Fastest · no anti-aliasing, glow or HDR'. Help rows (lines): Victory 2, Command points 2, the seven Controls rows end with a period and are 1-2 lines, The postern 2, The wall door 2. Not touched by this list: Tips > Lashed ladders is 3 lines (over the two-line rule; not a finding here).
Tooltips at 300 px: Air Strike body 1 line + cost line (was 3 lines of body per the checker); Target Artillery body 2 lines + 'Free' on the cost line, in the accent color (looked at tip-Target-Artillery.png). Attackers bar title 'The horde routs at 8% strength (white mark).'
Top bar with #btnResult shown and #waveBox hidden: 'View report' 97 px; header scrollWidth == clientWidth at 1280, 1100, 1024; rightmost edge 14 px inside.
Running / queued behind the browser lock (other agents hold it): fix-ut/topbar.js (screenshots of the bar with the button pinned visible, out fix-ut/after/topbar-result-*.png); then smoke.js (fix-ut/smoke.txt, screenshots scratchpad/smoke-app) and tools/uicheck.js (fix-ut/uicheck.txt). Also `node tools/checks.js alerts` under the cpu lock (fix-ut/checks-alerts.txt): the check that reads alert texts.
Next: read those outputs and the screenshots; if anything fails, find the commit and take it out; then the final report (one item per finding).

topbar.js done (fix-ut/after/topbar-result-{1280,1100,1024,960}.png, looked at 1024): 'View report' sits between Sound and End battle, nothing overlaps; the spacer keeps 192 px at 1280, 152 at 1100, 76 at 1024, 12 at 960; header never scrolls. The only clipped text is #orcLbl 'Attackers · 14,323 to come' (ellipsis), which is clipped at 1280 too and without the button (seen in tip screenshots): not from this change.
Still queued: smoke.js then uicheck (browser lock, ~9 waiters), checks.js alerts (cpu lock).

smoke.js (port 5340): {"started":true,"t":120.2,"def":501,"orc":16766}, "no page errors", exit 0. Looked at smoke-app/2-setup.png and 3-battle.png: setup panels and battle HUD draw normally.
tools/checks.js alerts (fix-ut/checks-alerts.txt): PASS, most banners in a minute 7 (limit 8), most repeats 18 (limit 25), 1 of 1 passed.
Waiting: tools/uicheck.js (fix-ut/uicheck.txt).

tools/uicheck.js (fix-ut/uicheck.txt): every line PASS, "no errors on the page: none", exit 0.
DONE. HEAD be37bb8, working tree clean. Commits of this stage: ca94700 (UT-12), 59e2dcf (UT-16), 8d478af (UT-19), 2fda826 (UT-20), b16bc1b (UT-24), 53379de (UT-25), 7e9631e (UT-06), 708e9c8 (UT-07/08/09), e15f04a (UT-10), be37bb8 (UT-18).
Already fixed before this stage: UT-01 c923851, UT-11/13/14 24fd358, UT-21 4d0a225, UT-22 82d953a, UT-23/27 23fbaef.
Left for the owner/coordinator: Controls rows of one phrase have no period (UT-16 risk note); Help > Tips > Lashed ladders wraps to 3 lines; Fall Back tooltip 3 lines (owner's choice per the brief); config.js still quotes 60 m, 40 s and ui.js 30 s, 150 m, 75 m as typed numbers (UT-21, checker: leave).
