# fix-main-1: running notes (fix stage, area main-1, worktree /home/user/hd-wt/app, branch part6-app)

Step 1. Read `git log cb4870c..HEAD` (empty: no earlier fix commits in this worktree) and printed the list
(`node .../scratchpad/fixlist.js main-1`): 8 findings: edit-count-unclamped, drag-tool-canceled-throws,
orc-place-nonstrict, suggested-renumber, fallback-button-tooltip (owner's choice: skip), no-pointercancel,
preview-rebuild-mode-guard, wall-range-bonus-dup. Next: read src/main.js at each site, then fix in this order:
drag-tool-canceled-throws, no-pointercancel, preview-rebuild-mode-guard, suggested-renumber,
edit-count-unclamped + orc-place-nonstrict (one helper, fitCount), wall-range-bonus-dup (needs full golden).

Step 2. Wrote a Playwright script that drives every finding that can be shown in the page:
/tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/fix-main-1/repro.mjs  (usage: flock /tmp/hd-browser.lock node repro.mjs /home/user/hd-wt/app 5341 <shot-prefix>)
Output on the unmodified worktree (cb4870c) is in fix-main-1/before.out. It reproduces:
 A place drag + Escape -> TypeError 'type'; B focus drag + F -> TypeError 'kind'; C air drag then F -> focus set from the air drag;
 H uruk x200 at (1006,270): group says 200, preview sim has 78, no toast; G editGroup count 1000: cost 9,571 -> 19,371, 150 defenders added;
 G2 setTypeCount rifle 20000: roster 20,000, sim adds 6,849; F useSuggested ids 103-137 measured, 106-140 after placing 3, 141-175 on a second click;
 D edit + startBattle in one task: next frame replaces the battle sim (sameSim false, simHasQueue false);
 E pointercancel leaves drag 'moveGroup' and a later buttonless move drags the formation.
(The minimap part ran in setup, where the minimap is not shown; moved it into the battle part.)
Next: fix drag-tool-canceled-throws in src/main.js (pointerdown, pointerup, ghost, tool preview).

Step 3. drag-tool-canceled-throws: FIXED, commit e51129d. src/main.js: pointerdown stores `tool: app.tool` in the
'place' and 'tool' drags; pointerup returns (place) or skips fireTool (tool) unless `app.tool === d.tool`; the setup
ghost takes the drag only if it is this tool's; the battle tool preview uses `td` (the drag only if kind 'tool' and
this tool's) for its anchor, the focus radius and the air strike's direction. node --check passed.
Step 4. no-pointercancel: FIXED (commit after e51129d, "A canceled pointer ends the drag..."). src/main.js: a
pointercancel listener on the overlay after the pointerup handler (drops the drag; groupsChanged(false) if a moved
formation drag) and one on the minimap (mmDown = false).
Step 5. preview-rebuild-mode-guard: FIXED (next commit). src/main.js frame loop: `app.mode === 'setup' &&` before the
rebuild; startBattle sets app.previewDirty = false before building the battle's Sim.
Browser check of steps 3-5 is done together at the end with fix-main-1/repro.mjs (after.out).
Next: suggested-renumber (delete the two renumbering lines in app.useSuggested), then fitCount.

Step 6. suggested-renumber: FIXED (commit "Load suggested garrison keeps the ids..."). Re-derived: a group's id is read
only at src/scenarios.js:149 (mulberry(g.id * 7919 + 13), the scatter seed) and in the two deleted lines of
app.useSuggested (grep of src and tools). Deleted the renumbering, left a comment saying why the ids are kept.
Next: edit-count-unclamped + orc-place-nonstrict: helper fitCount(g) after groupsChanged in src/main.js, used when
placing (pointerup 'place'), in editGroup (count edits only), in setTypeCount (not for g.phase > 0), in the ghost;
groupExtent to groupPositions(map, g, true).

Step 7. edit-count-unclamped + orc-place-nonstrict: FIXED in one commit ("A formation's count is cut to the men the
battle will put there..."). src/main.js: new fitCount(g) after groupsChanged (loops groupPositions(map, g, true) until
n >= count); used in pointerup 'place' (toast "Room for only n of want", refusal at 0), app.editGroup (only when the
patch has a count; floor of 1), app.setTypeCount (after the share-out, before the filter; skips g.phase > 0; one toast
with the totals), the placement ghost (label "n / asked" from the asked count); groupExtent now strict.
Step 8. Browser check of steps 3-7: fix-main-1/repro.mjs on the fixed worktree, output in fix-main-1/after.out:
 A no error, nothing placed; A2 click and line drag still place (rifle x40, rifle x40 w50);
 H uruk x200 at (1006,270): refused, toast "Uruk-hai can't be placed there", ghost reads "Can't place here"
   (after-ghost.png; before-ghost.png shows 200 dots on the cliff top); H2 in the valley still 200 of 200;
 G editGroup 1000 -> count 170, cost 11,071 (was 19,371), toast "Room for only 170 of 1,000", rotate leaves 170;
 G2 setTypeCount rifle 20000 -> roster 7,052 = 402 + the 6,650 the sim adds, toast "Room for only 7,052 of 20,000"; back to 402 exact;
 F ids 103-137 after placing 3 and on a second click, no duplicate ids;
 D dirty false at start, same sim 4 frames later, sim has the queue; back in setup an options edit still rebuilds;
 E after pointercancel drag null, formation stays at (1029,463); minimap holds still after pointercancel
   (the minimap 'before' was not run in battle: confirmed by reading only);
 B no error; C air drag then F: nothing fired, cp 6, Focus Fire stays armed; C2 next drag sets focus; C3 plain air strike works.
 all page errors: [].
Next: wall-range-bonus-dup (export wallReach from src/sim/sim.js, use in sim.js firing line and main.js twice), then
full golden (flock /tmp/hd-cpu.lock node tools/golden.js); then fallback-button-tooltip = skip (owner's choice);
then smoke.js and tools/uicheck.js.

Step 9. wall-range-bonus-dup: FIXED (commit "The range a wall walk adds is one rule, wallReach in sim.js..."). Found three
copies as the checker said (sim.js firing line, main.js rangeRings, main.js range overlay). src/sim/sim.js: new
`export const wallReach = (top) => (top > 15 ? 1.2 : 1.12)` after WIRE_COST, used in the firing line; src/main.js
imports it and uses it at both places. grep for `1.12` in src and tools: no copy left. node --check on both files.
Full golden (`flock /tmp/hd-cpu.lock node tools/golden.js`, 2 m 19 s): "all 13 identical".
Step 10. fallback-button-tooltip: SKIPPED, owner's choice (task rule 3 names it). Nothing changed in src/ui/ui.js.
The two ways out are in the checker's plan: button to app.retreat(true), or tooltip to say R sends the selection.
Next: smoke.js on port 5340, look at its screenshots, then tools/uicheck.js, then the final report.

Step 11. Browser checks from the worktree at 9190186, all passed:
 smoke.js (port 5340): `{"started":true,"t":120.2,"def":501,"orc":16766}` / "no page errors"; looked at
   smoke-app/2-setup.png and 3-battle.png: setup and battle pictures are sane.
 tools/uicheck.js: every line PASS (see fix-main-1/uicheck.out), last line "PASS  no errors on the page / none", exit 0.
Done. Commits: e51129d drag-tool-canceled-throws; 8aff383 no-pointercancel; dad4da0 preview-rebuild-mode-guard;
31c3137 suggested-renumber; 20b8bf2 edit-count-unclamped + orc-place-nonstrict; 9190186 wall-range-bonus-dup.
Skipped: fallback-button-tooltip (owner's choice). Golden: all 13 identical after the one sim.js change. Nothing pushed.
For the owner: (1) Fall Back button versus its tooltip; (2) the fit refuses most partial placements near blocked
ground (the checker's option B, a remembered laid-out count in scenarios.js, would keep them); (3) moving or rotating
a formation onto ground with less room still leaves its count above what spawns.
