# refix-render: notes (worktree /home/user/hd-wt/render, branch part6-render)

Start: HEAD a7a094f. List: L1, L2, render-no-context-loss-handling, structures-mesh-atlas D4, render-lights-newest-not-brightest / D11.
Step 1: read git log cb4870c..HEAD (done), then take the findings in the order L1, the two lost-context ones together, D4, D11.

## L1 (renderer.js _ltopS Float32Array): real, fixed
- Code: constructor line 206 `this._ltopS = new Float32Array(6)`; loop in render() `while (j > 0 && ts[j - 1] < s) j--` with s a double.
- Reproduced in node (scratchpad/rfr/l1.mjs, the loop copied): Float32Array: 60 of 120 sets of eight equal flashes kept ids 0..5 (oldest), and 3952 of 20000 random sets with ties differ from a stable newest-first sort. Float64Array: 0 and 0.
- Change: Float64Array(6) on that line, comment extended. node --check OK.
- Commit: see git log ("Of equal flashes the newer becomes a light ...").
Next: L2 + render-no-context-loss-handling (src/main.js onLost / frame()), one change.

## L2 + render-no-context-loss-handling (src/main.js): both real, fixed in one commit
- Before (scratchpad/rc/lost.mjs on port 5301, output scratchpad/rfr/lost-before.txt): banner opacity 1 at 0.6 s, 0 at 5.6 s; after Space paused false and sim.time 0.5 -> 2.5 with the context lost. Both findings reproduced.
- Change, src/main.js only (not the render team's file, but the hook lives there; 3 lines):
  - bottom of file: `let lostNote = null;` and onLost now also keeps the banner's div and sets `style.animation = 'none'` on it (opacity stays 1; no css or ui.js change).
  - frame(), after `last = now;`: `if (renderer.lost && (!app.paused || !lostNote || !lostNote.isConnected)) renderer.onLost();` so an undone pause or a cleared/replaced banner is put back (clearFeed on startBattle/loadPreset empties #banner; isConnected catches that).
- After (scratchpad/rfr/lost2.mjs, output scratchpad/rfr/lost-after.txt, picture scratchpad/rfr/lost-after.png): opacity 1 at 5.6 s; after Space, after "=", after ui.clearFeed(), after another ui.banner(), after loadPreset + startBattle: paused true, banner "Graphics lost · reload the page" opacity 1, one div, sim.time not advancing, 0 page errors.
- node --check src/main.js OK. No sim file touched (no golden needed).
Next: D4 (spr in config.js: expected skip, belongs to part6-sim), D11 (owner's choice: skip and report), then smoke x2 + uicheck.

## structures-mesh-atlas D4 (spr: N on 27 unit rows in src/config.js): real, SKIPPED here
- Re-derived: 27 `spr:` rows in src/config.js at HEAD; `\bspr\b` over src and tools finds only fx.js's own particle field and parameters. No reader.
- Skipped because the finding's own fix says to do it once in part6-sim (which owns src/config.js, as data-tables units-spr-turret-dead) and not in the render worktree; the same 27 rows are in sim, app and tools worktrees, so an edit here would be a second copy of the same change. Still open: someone must run the data-tables fix in part6-sim (with the full golden).

## render-lights-newest-not-brightest / D11 (211d050 changed the selection, not only the comment): SKIPPED, owner's choice
- The code at HEAD selects the six strongest by rad * life/max (211d050), plus L1's Float64Array from this stage. No battle plays differently; it is how battles are lit. The finding's fix is "put it to the owner"; rule 3 says owner's choices are skipped and reported.
- For the owner: pictures scratchpad/fr/before/2-lights.png and scratchpad/fr/after/2-lights.png. To undo by hand in src/render/renderer.js: restore `const ls = fx.lights; let k = 0; for (let i = ls.length - 1; i >= 0 && k < 6; i--) { ... k++; }`, drop `this._ltop` and `this._ltopS` (now a Float64Array, commit e963e49) from the constructor line keeping the note on uLPos[6]/uLCol[6], comment `// the newest six flashes become real lights`.
Next: smoke (assets, then assets=0), uicheck.
