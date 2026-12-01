# Review of /home/user/hd-wt/app (branch part6-app), lens: REGRESSIONS
Base cb4870cf. Read-only review: nothing in the worktree is changed.
Step 1: listed the 55 commits (git log --oneline base..HEAD), files changed: README.md css/style.css index.html src/audio.js src/config.js src/main.js src/score.js src/sim/{director,morale,platoon,sim,support,warlord}.js src/ui/ui.js tools/headless.js.
Plan: read every commit diff oldest to newest, check callers / second sites; run golden --quick; node scripts and browser (ports 5350-5359, under /tmp/hd-browser.lock) where a doubt needs settling.

## Pass 1 (reading diffs, oldest first). Status so far
Read and found no regression (checked callers by grep/reading):
- e51129d drag tied to tool; 8aff383 pointercancel; dad4da0 preview guard; 31c3137 useSuggested keeps ids (ref ids come after attackers' ids in the same build, so no id clash with the attackers kept; nextId left past them)
- 20b8bf2 fitCount (terminates: count strictly falls; consistent with Sim._spawnGroup's strict groupPositions); 9190186 wallReach
- da9bc46, 153e2ec, 6c751ce (updateArtillery is a cache only UI orders read; no tick reads sim.arty), b5b3a79, b8100e4 (app.selection is only ever replaced: lines 296,306,408,647,676,1450), b38cc49
- 9c3754c (env.wet set every frame at main.js:1444, 0 in setup), 4e255da, 3984fae, 58bc4a3 (noteAlert caller passes only bad/warn; app.homeView defined before ui), 23fbaef, 32ae4ae
- 99ae256 (sim.arty is one array per Sim), f8b46a7, 82d953a, 3740886, 5b328ad, 27fc510, a17a9ef, 6203ca0, 24fd358, a5ebdd4, 845e171, 5f34482 ('incoming' has no user), 430e844, ef3b358, e623136, 6ae2297, 7d925a2
SUSPECT to test in browser:
- 95252d2 bindTip focus/blur: (1) Tab to inspector "?" shows tip; then [ ] or Del rebuilds/hides the inspector (refreshInspector sets innerHTML) -> focused node removed -> no blur -> #tooltip left showing with nothing under it. (2) click on a .cmd button: focus->show, then b.blur() in the click handler -> hide while the mouse is still over the button (before: tip stayed while hovering).
Next: read ad00566 f9a0dad d846a8b 3ad6abb c923851 ca94700 59e2dcf 8d478af 2fda826 b16bc1b 53379de 7e9631e 708e9c8 e15f04a be37bb8 8c0dd86 c010665 4ba8c2e 4d0a225; then golden --quick, node checks, browser.

## Pass 1 finished (all 55 commits read)
Also read with no regression found: ad00566 f9a0dad d846a8b 3ad6abb c923851 4d0a225 ca94700 59e2dcf 8d478af 2fda826 b16bc1b 53379de 7e9631e 708e9c8 e15f04a be37bb8 8c0dd86 c010665 4ba8c2e.
Greps: no reader left of stats.startDef / pinnedDef / support[k].max / sectors[].name / waveInfo eta, lullS, next.name, next.note; no tool reads the changed strings; 'incoming' sound has no user; ids brushTip/oobSec/btnSkip and class rotate have no user.
Golden: `node tools/golden.js --quick` -> all 6 identical. Full `flock /tmp/hd-cpu.lock node tools/golden.js` -> all 13 identical (output in notes/golden-review-app-regressions.txt). No line differs, and no commit says it meant one to.
Browser: scratchpad/rev-app/t1.js (port 5350) written; waits on /tmp/hd-browser.lock (another agent's uicheck holds it).

## Browser round 1 (scratchpad/rev-app/t1b.js, output t1b.out)
Environment note: headless swiftshader runs at about 1.3 s per frame here with the sandbox garrison (18k orcs), so page.click() times out waiting on frames; this is the machine, not the code (the tab click handler itself took 2 ms). Use DOM .click() via evaluate.
- 95252d2 suspect (1) REFUTED in this Chromium: focus "?" -> tip shown; press ] -> inspector rebuilt, activeElement BODY, tip hidden (Chromium fires blur when the focused node is removed); Delete -> tip hidden. Not reported. (Other browsers untested.)
- 5b328ad: Attackers tab in sandbox: "Replaces the current 18,106 / Replace"; after app.clearTeam(1): "Raise". Works.
Running now in background: t1c.js (useSuggested ids; click on a .cmd vs tooltip) then t2.js (report reopen, top bar, tooltips, card color, loading, count fit). Outputs t1c.out, t2.out in scratchpad/rev-app.

## Browser round 2 (t1c.js -> t1c.out)
- 31c3137 OK: The Escalade: 102 groups ids 1..102; after Load suggested garrison 137 groups, 137 distinct ids, max 137; a rifle block placed after it got id 138; suggested again -> 137 distinct.
- FINDING A (95252d2, src/ui/ui.js bindTip, lines 72-73), ESTABLISHED: hover Losses button -> tip shown true; mouse down+up on it (pointer not moved) -> tipShown false, :hover still the button; moving 4 px inside the button -> still false. Path: mousedown focuses the button -> 'focus' show; the click handler's b.blur() -> 'blur' -> hide. Before the commit only mouseleave hid it, so the tip stayed while the pointer was on the button. Affects every bindTip node that blurs itself on click: all .cmd buttons (addCmd), the mode switch, the cards, Load suggested garrison. Fix: on blur hide only if the pointer is not over the node (node.matches(':hover')), and show on focus only for keyboard focus (node.matches(':focus-visible')). Severity low.
- node check (rev-app/fit.mjs): fitCount settles in <= 2 passes on every preset group; cuts only single units that have no room (sandbox garrison 2 sappers, benchmark 18, horde(40000) 32); 5000-unit ghost costs ~1 ms. No problem found in 20b8bf2.
Waiting on t2.js.

## Browser round 2b (t2.js -> t2.out, screenshots t2-*.png in scratchpad/rev-app)
- no page errors.
- b38cc49 OK: _finish(true) -> banner Victory; Enter opens the report; View battlefield closes it; 5 s later modal still closed. Fight again, _finish(false): report opens by itself (Defeat).
- 7e9631e OK: "View report" + "Back to setup" fit the top bar at 1280 and 1024 (scrollWidth == clientWidth, buttons 32 px high, one line).
- be37bb8 OK: Air Strike tip = title, one line of text, cost line (74 px); Target Artillery tip = two lines + "Free" on the cost line.
- e623136 OK: .card .nm color rgb(230,233,236) = body text; description rgb(141,152,163).
- c923851 OK: title "Helm’s Deep · Modern Defense Simulator"; .brand b text "Helm’s Deep", text-transform uppercase.
- 20b8bf2 OK: inspector Count 20 -> 20000 on a rifle block: count 170, toast "Room for only 170 of 20,000", 9 ms; roster "Defenders · 647" = top bar 647 = sim.defCombat.
- 59e2dcf: Help Controls tab screenshot reads fine (periods on sentence rows).
- f9a0dad: #loading read 2.5 s after ready had class "done" but computed visibility visible / opacity 1 (frames are ~1.3 s here, the transition had only just begun); screenshot right after shows no loading screen. Rechecking the end state in t3.js.
Running: t3.js (loading end state; arty panel across battles and on the HUD tick; Escape mid-drag in setup and battle; G with a tool armed). Output t3.out.

## Integration check (scratch clone rev-app/mclone, `git clone --shared` of the app worktree; nothing written to the worktrees)
`git merge-tree --write-tree origin/part6-app origin/<b>`: part6-tools clean, part6-render clean, part6-sim -> 2 files conflict:
- FINDING B (c010665 + 9190186 vs part6-sim), ESTABLISHED: src/sim/director.js waveInfo(): both branches trimmed it; part6-sim keeps `next.name` and adds a doc line, part6-app drops name too -> conflict in the doc comment and the `next:` line. src/sim/sim.js line ~37: part6-app adds `export const wallReach`, part6-sim adds `export const DOOR_COST` at the same spot -> conflict (keep both lines).
  Rest of the merged sim files checked: stats literal merges to the app version (routsDef/reinforced/reformed/autoMoves/ladderParties present), no reader of startDef/pinnedDef/support.max/sectors[].name left in the merged tree, morale.js pin line merged as in app. So only the two textual conflicts; resolution: sim.js keep both exports; director.js take either (nothing reads next.name; main.js/ui.js read only next.in, next.forming, next.sector).
- Names main.js/ui.js use on renderer, fx, perf, camera, and sim.* all exist in the render and sim branches (grep), and what the render branch's perf.js reads on app exists in app main.js.
- 4ba8c2e also edits tools/headless.js (tools team's file, one token); merges clean with part6-tools.
Waiting on t3.out.

## Browser round 3 (t3.js -> t3.out): no page errors
- f9a0dad OK: #loading with class done -> visibility hidden, opacity 0 (and 4 s later).
- e51129d OK: setup place drag + Escape mid-drag + release: no group added (316 -> 316), no error; battle: Air Strike armed, drag, Escape, release: cpStats.calls stays 0, tool null.
- 6c751ce OK: with no overlay on, killing the first battery's guns shows "Destroyed" in the panel within the wait.
- 99ae256 OK: back to setup, same setup fought again: panel rows show 5 / 10 / 2 guns again.
- a5ebdd4 OK: rows read "60–650 m" and "map-wide".
- 4e255da OK: G with Air Strike armed leaves the tool's hint.
Node (rev-app/score.mjs): stats.routsDef/reinforced/reformed/autoMoves/ladderParties are 0 at start; reinforced = 30 after a Reinforce call; waveInfo() has W,k,name,phase,reserve,sector,next{forming,sector,in}; scoreBattle gives "given up at 07:05" and numeric lines.
Base check for Finding A: base ui.js hid the tip only on mouseleave and in ui.setMode (git show base:src/ui/ui.js | grep tip.hidden), so the tip stayed after a click.

## RESULT
Golden: quick all 6 identical, full all 13 identical: no difference, none intended.
Findings to report: A (95252d2, low), B (c010665 + 9190186 conflict with part6-sim on merge, medium because an unattended merge stops). Everything else checked clean. Worktree untouched (git status clean). Server on 5350 stopped.
