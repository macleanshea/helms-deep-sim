# verify-main-1: skeptic pass over the findings for src/main.js lines 1-750

Repo: /home/user/helms-deep-sim at commit 4ecbb1b. Read-only step: nothing in the repo was changed.
Scratch scripts: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/sk/ (t1.mjs, t2.mjs, t3.mjs).
They import the repo's modules under Node (buildMap, buildPreset, groupPositions, makeGroup, forceCost, Sim).

## State at the time of this first entry

Verdicts reached by reading and by script: 1 (edit-count-unclamped), 3 (orc-place-nonstrict), 4 (suggested-renumber).
Verdicts reached by reading only, a browser run still planned: 2 (drag-tool-canceled-throws), 5 (fallback-button-tooltip),
6 (no-pointercancel), 7 (preview-rebuild-mode-guard), 8 (wall-range-bonus-dup).
Still to do: (a) re-run t2 for the uruk clamp sequence (it crashed on a unit key 'orc' that does not exist);
(b) check whether one clamp settles for the parapet group of finding 1; (c) a Playwright run (Playwright is at
/opt/node-tools/node_modules/playwright, tools/uicheck.js shows how the game is loaded and driven through
window.__app) for findings 2, 5, 7 and, if cheap, 6; (d) grep docs for the 1.2 / 1.12 wall bonus (finding 8).

## 1. edit-count-unclamped: CONFIRMED, and the proposed fix is incomplete

Read: main.js:193-205 (setTypeCount), :215 (editGroup), :588-590 (the clamp when placing), ui.js:227-228 (roster
count input, max 60000), ui.js:245-246 (inspector Count, 1..20000), scenarios.js:498-502 (forceCost = cost * g.count),
sim.js:185-188 (_spawnGroup spawns min(g.count, groupPositions(map, g, true).length / 2)). Code is as quoted.
Ran t1.mjs: Hornburg Garrison challenge, first rifle group with g.parapet (count 20, w 27.9):
  room at count 1000 = 170; cost 9571 -> 19371 (+9800 pts, budget 9571); defenders 501 -> 651 (+150).
So the claim holds exactly: 980 men charged, 150 spawned.
New fact the finding missed (t1.mjs, t3.mjs): the clamp used when placing (main.js:590 `g.count = n`) is itself not
a fixed point. In groupPositions the layout depends on the count: colsFor() uses sqrt(count * 1.8) when g.w is 0,
and maxRows = ceil(count / cols) * 4 + 10 always. After g.count is lowered to n, the block is narrower and searches
fewer rows, so fewer than n places are found. t3.mjs, 6000 sample points, what main.js:588-590 does today, then what
the Sim spawns:
  rifle x20 w=0:  3814 full, 78 partial; in 74 of the 78 the Sim spawns fewer than g.count, none at all in 44
  rifle x200 w=0: 286 partial; 279 short, none at all in 151 (mean 40.5 men charged but missing)
  rifle x200 w=60: 278 partial; 239 short, none in 91
  tank x6 w=0: 182 partial; 170 short, none in 121
So a block clicked beside a cliff or wall edge ("Room for only 3 of 20") is stored with count 3, charged for 3, and
can spawn 0. Same defect class as the finding, in the code the finding wants to copy.
Fix plan (corrected): one helper in main.js used by placing, editGroup and setTypeCount:
  const fitCount = (g) => { for (;;) { const n = groupPositions(map, g, true).length / 2; if (n >= g.count) return g.count; g.count = n; if (!n) return 0; } };
(terminates: count strictly falls). Placing: build g, want = g.count, n = fitCount(g); 0 -> "can't be placed there";
n < want -> toast "Room for only n of want" (not for obstacles). editGroup: after Object.assign, if patch.count != null
(or ang/w changed) run fitCount; if it returns 0 restore the old count (do not delete the group on an edit); toast.
setTypeCount: run it per changed group, one toast for the total, then drop groups at 0. Skip ORC groups with
g.phase > 0 (later waves spawn at another x: sim.js _spawnGroup atX). Wire/hedgehog rows with w > 0 are already
capped by obstacleRow (t1: wire count 8, room at 1000 = 8) but forceCost still charges the typed count, so clamp them too.
Risk: fitCount can settle at 0 where today a few men are stored; that is the truth of what the Sim spawns.
Battles: golden and checks do not go through main.js: no change. In the app, only setups edited past their room change.

## 3. orc-place-nonstrict: CONFIRMED

Read: main.js:588 (non-strict), :961 (the ghost, non-strict), :234 (groupExtent, non-strict), scenarios.js:135-178
(strict only adds the walkable() test for ORC), sim.js:186 (strict), tools/maplint.js:35 (already strict for ORC),
commit 27287c3 ("attackers are no longer drawn up on ground they cannot walk off").
Ran t1.mjs: makeGroup('uruk', 200, 1006, 270): loose 200, strict 78, new Sim(...).count[1] = 78.
Grid of 12 m: 6035 placeable points, strict gives fewer at 839 (none at all at 761), x from 908 to 1376.
Fix plan: strict at main.js:588 (through fitCount above, which is strict), and also at :961 so the ghost and its
"n / count" label show what will spawn (otherwise the ghost draws 200 and the toast says 78), and at :234.
Strict changes nothing for defenders. Battles: no change (the Sim already spawns strictly).

## 4. suggested-renumber: CONFIRMED (narrower than stated)

Read: main.js:207-213, scenarios.js:12-14 (makeGroup: id = nextId++), :149 (jitter seeded by g.id), :511-529
(buildPreset resets nextId = 1; ref groups are concatenated after the horde). g.id has no other use (grep of src and
tools: scenarios.js:149 and main.js:209-210 only; the ghost uses id 0).
Ran t1.mjs for the three design challenges:
  escalade: measured ref ids 103..137, attackers 1..102. Nothing placed, first click: 103..137 (same as measured).
            3 groups placed first: 106..140, 35 of 35 groups move, worst 0.89 m. Second click: 138..172.
  siege-train: 133..184 measured; after 3 placed 136..187, 48 of 52 move, worst 1.23 m; second click 185..236.
  flood: 153..206 measured; after 3 placed 156..209, 44 of 54 move, worst 2.57 m (mines, jitter 0.8); second click 207..260.
So the first click on an empty garrison is exact; any defender already on the map (or a second click) shifts it.
Fix plan: delete main.js:209-210. Safe: the button exists only in a challenge (ui.js:209 `!sandbox`), where the
attackers are locked and come from the same build (ids below the ref ids); makeGroup's nextId is left past the ref
ids by the buildPreset call, so groups placed afterward do not collide; a collision would be harmless anyway.
Battles: golden/checks unchanged (tools build their own setup); in the app the suggested garrison becomes the measured one.

## 1 (addendum): how the clamp should be made exact

sk/t4.mjs: the clamp iterated to a fixed point falls a long way: uruk 200 at (1006,270): 200 -> 78 -> 15 -> 0;
rifle 20 at (1067,281): 20 -> 16 -> 8 -> 2 -> 0; rifle 20 at (1055,745): stored 4, charged 40 pts, Sim spawns 0.
The parapet group of the finding settles in one step (1000 -> 170, 300 -> 170) because its width is fixed.
So a fixed-point loop (option A) is correct but refuses most edge placements ("can't be placed there").
Option B, tested in a scratch copy of scenarios.js (sk/scen_b.mjs, sk/t5.mjs): give a clamped group a field with the
count its layout was drawn for (say `g.of`), and in groupPositions use `lay = g.of > g.count ? g.of : g.count` in
three places: colsFor (the sqrt term), maxRows, and the parapet branch's `nc` when g.w is 0. The caps
(`out.length < g.count * 2`) stay on g.count. Result of t5.mjs: all 2564 stock groups of every preset (challenge and
sandbox) lay out identically with the patch (no group carries the field, so golden cannot move); and for every
partial placement sampled (rifle x20, x200, x200 w=60, uruk x200, tank x6, mortar x8: 78/286/278/159/185/136 cases)
the clamped group `{count: n, of: want}` stands exactly on the first n places of the unclamped layout, i.e. exactly
what the ghost shows and exactly what the Sim will spawn. groupBounds (scenarios.js:181) and main.js groupExtent's
cache key (:231) must take the field too. Recommended: B for block groups; g.run groups (runPositions, whose rank
spacing depends on the count) keep the simple loop. Run `npm run golden` after B since it edits scenarios.js.
Also seen while here, same class, not in the finding: a moveGroup drag (main.js:552-568, :597) never re-checks room,
so a group dragged onto a cliff edge keeps its count and cost.

## 2. drag-tool-canceled-throws: CONFIRMED (run in headless Chromium)

Read: main.js:521, :529 (drag stored), :579, :653 (tool cleared, drag kept), :303, :313, :335 (toggles), :585, :425.
Ran sk/b1.mjs (Playwright from /opt/node-tools, server.js on port 5247 with cwd /tmp, page ?q=low, driven by real
mouse and key events, state read through window.__app):
  F2a setup, rifle tool, press, drag, Escape, release: after Escape tool null and drag.kind 'place';
      on release: "TypeError: Cannot read properties of null (reading 'type')" (main.js:585). No group placed.
  F2b battle, F (Focus Fire armed), press, drag, F again, release: tool null, drag.kind 'tool';
      on release: "TypeError: Cannot read properties of null (reading 'kind')" (main.js:425 via :600).
  F2c battle, 1 (Air Strike armed), press, drag, F, release: no error, Focus Fire is set at the air strike's drag
      origin, command points unchanged (6). The swapped-tool case of the finding is real too.
Fix plan: guard at release rather than chase every place the tool is cleared (Escape, right-click, F/T/1-4 toggles,
closeArtyPanel, loadPreset): remember the tool in the drag and compare.
  pointerdown: app.drag = { kind: 'place', tool: app.tool, ... } and { kind: 'tool', tool: app.tool, ... }
  pointerup:   } else if (d.kind === 'place') { if (app.tool !== d.tool) return; ...
               } else if (d.kind === 'tool') { if (app.tool === d.tool) fireTool(d.x0, d.y0, m.wx, m.wy); }
(identity works: every arm creates a new tool object, so a toggle off and on, or another tool, cancels the drag.)
The ghost at main.js:957 should then also test `app.drag.tool === app.tool`. Risk: none found; a drag whose tool
was canceled now does nothing, which is what Escape means. Battles: no change.

## 7. preview-rebuild-mode-guard: CONFIRMED, and it is a reachable bug, not only a missing guard

Read: main.js:134-138 (rebuildPreview: app.sim = new Sim(map, app.setup, null)), :139-143, :169, :265-288
(startBattle sets app.drag = null but never previewDirty), :1342 (rebuild in every mode, deferred while a moveGroup
drag is held), :662-666 (in setup the keys [ ] Delete edit the selected formation; Enter starts the battle).
A path the first reviewer did not find, with no frame timing in it: press on a formation (pointerdown selects it and
starts a moveGroup drag), press ] (editGroup -> groupsChanged -> previewDirty = true; the frame loop defers the
rebuild because the drag is held), press Enter (startBattle: new Sim with the fx queue, mode 'battle', drag = null,
previewDirty still true). The next frame runs rebuildPreview and replaces the battle.
Ran sk/b3.mjs (Playwright, Hornburg Garrison challenge, the 54-man rifle reserve at (1030,460), real mouse and keys;
app.startBattle wrapped to record the Sim it made):
  held: drag 'moveGroup', previewDirty false; after ] and 3 frames: previewDirty true, mode 'setup'
  inside startBattle: mode 'battle', previewDirty true, app.sim.fx === app.fxq true
  by the next read: mode 'battle', previewDirty false, app.sim.fx === app.fxq false, app.sim is not the Sim startBattle made
  6 s later: the replacement Sim is running (time 1.0), the Sim startBattle made is still at time 0
  control (Enter with nothing held): app.sim.fx === app.fxq true
So the battle is fought on a preview Sim built with fx = null: no effects or sounds from the simulation for the whole
battle, and in the sandbox the seed from Settings is not applied (startBattle passes it only to its own Sim).
Delete or [ in place of ] does the same. Category should be bug (low: an odd key sequence), not debt.
Fix plan (as proposed, both parts): `app.previewDirty = false;` in startBattle (beside app.drag = null, line 280), and
`if (app.mode === 'setup' && app.previewDirty && !(app.drag && app.drag.kind === 'moveGroup')) rebuildPreview();` at
line 1342. backToSetup already calls rebuildPreview itself, so nothing is left stale. Battles: no change to golden;
in the app it stops a battle being silently replaced.

## 5. fallback-button-tooltip: CONFIRMED (run in headless Chromium); which side to change is a choice

Read: ui.js:325, main.js:347-360, :679, README.md:161, ui.js:501, :542.
Ran sk/b3.mjs: garrison challenge, battle paused, box-select 46 of 501 defenders, sim.orderRetreat wrapped:
  click on the Fall Back button: orderRetreat(undefined) -> 331 men ordered (everyone outside the Hornburg)
  R key with the same selection: orderRetreat(46 ids) -> 46 ordered
History: commit 2691a18 wired the button to app.retreat(false) on purpose, and its tooltip then said so ("With troops
selected, <b>R</b> pulls back only those; <b>Shift+R</b> is always the general retreat": the button was the general
retreat, the key the selective one). Commit 2270deb (the text rewrite) shortened it to "With troops selected, only
they retreat", which now describes the button wrongly. So the mismatch is real; the behavior was once intended.
Fix plan: `() => app.retreat(true)` at ui.js:325 (the button then does what R does, as every other command button
does what its key does; with nothing selected it is still the general retreat; Shift+R stays the way to send
everyone while troops are selected). If the owner prefers the button to stay the general retreat, the other fix is
the tooltip: "Infantry outside the Hornburg retreat into it. <b>R</b> sends only the selected troops; the button and
<b>Shift+R</b> send everyone." Do one, not both. Battles: no change.

## 6. no-pointercancel: CONFIRMED for the map (run); minimap by reading only

Read: main.js:509-633 (overlay handlers: pointerdown, pointermove, pointerup, pointerleave, contextmenu, wheel; no
pointercancel), :636-640 (minimap), css/style.css:19-20 (no touch-action). grep for pointercancel,
lostpointercapture and touch-action in the whole repo: none.
Ran sk/b4.mjs (Playwright context with hasTouch, touch drag sent through CDP Input.dispatchTouchEvent):
  touch drag on the map: events on #overlay = pointerdown(touch), pointercancel(touch), lostpointercapture(touch);
  no pointerup; afterward app.drag.kind is still 'rpan'; computed touch-action is 'auto'.
  mouse drag for comparison: pointerdown, pointerup, lostpointercapture; app.drag null.
So on any touch screen the browser takes the gesture and cancels the pointer, and the drag state stays set. On a
laptop with a touch screen, one touch on the map leaves a pan (or a formation move, or a selection box) that then
follows the mouse with no button held, until the next click. The minimap touch in the same run recorded no events
(the touch did not land on it), so mmDown is confirmed by reading only: same pattern.
Fix plan: overlay.addEventListener('pointercancel', () => { const d = app.drag; app.drag = null; if (d && d.kind === 'moveGroup' && d.moved) groupsChanged(false); });
and mm.addEventListener('pointercancel', () => { mmDown = false; }); ('pointercancel', not 'lostpointercapture':
the latter also fires after every normal pointerup.) Optional and separate: `touch-action: none` on canvas#overlay
and #mm would stop the browser canceling touch drags at all; the game does not claim touch support (README lists
mouse and keys only), so that is a feature choice. Severity stays low. Battles: no change.

## 8. wall-range-bonus-dup: CONFIRMED, three copies not two

grep `? 1.2 : 1.12` in src and tools: sim.js:1484 (the rule), main.js:725 (placement ring, by heightAt > 15) and
main.js:779 (the weapon range overlay, by sim.segTop, same expression as the sim). No doc states the numbers
(README and the Weapon Range tooltip say only that troops on a wall reach further).
Fix plan: in sim.js `export const wallReach = (top) => (top > 15 ? 1.2 : 1.12);` used at sim.js:1484
(`w.range * wallReach(this.segTop[this.mseg[c]])`), main.js:725 (`wallReach(heightAt(x, y))`) and main.js:779.
Same arithmetic, so results are bit-identical; run `npm run golden` to show it. Low value, safe.

## All eight findings now have a verdict. Nothing left to check.
Summary: 1 confirmed (fix corrected: the copied clamp is not a fixed point; use a layout-count field or a loop),
2 confirmed (run), 3 confirmed (script; also make the ghost strict), 4 confirmed (script; only when defenders are
already on the map or the button is clicked twice), 5 confirmed (run; once intended, tooltip drifted),
6 confirmed (run, touch), 7 confirmed and upgraded to a reachable bug (run), 8 confirmed (three copies).
No finding changes golden hashes. Fixes that touch src/scenarios.js or src/sim/sim.js (1 option B, 8) need
`npm run golden` to prove it.
