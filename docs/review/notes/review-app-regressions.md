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
