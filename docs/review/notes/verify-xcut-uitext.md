# verify-xcut-uitext: skeptic pass over the UI-text reviewer's findings

Step 1 (done): ran findings.js xcut-uitext. The reviewer left no final report, only running notes with numbered items 1-28.
Ids I assign: UT-01 .. UT-27 = the reviewer's items 1..27 (item 4 resolved as conforming by reviewer, 5 merged into 22, 28 "noting only": no verdict needed unless I disagree).
Read memory note feedback_ui_text_principles.md: owner's principles "not definitive nor iron clad if in conflict with best practices" (source: memory). Relevant for low-value pedantic items.
Next: read index.html, config.js, scenarios.js, score.js lines cited; then sim alerts; then ui.js; then main.js; tools/checks.js for strings read.

## Facts established (apply to all items)
- sim.hash() (sim.js:2102-2108) mixes tick, counts, defCombat, positions, hp only: no text. _alert (sim.js:269-273) throttles on key, not text. So no reworded string changes battles.
- tools reading alert text: only tools/checks.js:87 (/surging/ and s.short) and :285 (replaces sector short names, counts repeats per text). headless.js:66 only prints banners.
- git history: 2270deb "All player-facing text rewritten to one style" wrote most current strings; 0d2a032 then wrote CLAUDE.md "records the conventions the text now follows".
  2270deb message lists deliberate choices, incl. 'Help's "Tactics" tab is "Enemy"' and 'horde (not also "host" or "the enemy")', 'numerals and units ("5 s", "at 50%")'.
- memory note (feedback_ui_text_principles.md): owner called the principles "not definitive nor iron clad if in conflict with best practices".

## Verdicts so far
- UT-01 index.html:5 title em dash: CONFIRMED as quoted (`<title>Helm's Deep — Modern Defense Simulator</title>`). Shown in browser tab. Fix `Helm’s Deep · Modern Defense Simulator` (typographic apostrophe matches index.html:20/127, ui.js:599). README.md:1 heading is not UI (leave). Low. No battle change.
- UT-02 scenarios.js:481 'Benchmark: Combined Arms vs. the Host': string as quoted, but NOT shown to the player: ui.js:82 filters p.hidden from the select, perf.js:103 loads with quiet=true (main.js:158 skips the toast), perf report prints app.presetKey; tools use the key. REFUTED as a UI-text violation (not player-facing); optional rename harmless.
- UT-07 sim.js:2089 'The horde is routing': CONFIRMED (banner via events.push; main.js:1378 shows it as banner + toast). Fix 'Horde routing'. No tool reads it.
- UT-08 warlord.js:292 'The whole horde is attacking': CONFIRMED (banner, big). Fix 'Whole horde attacking'. No tool reads it.
- UT-09 sim.js:1127 'Siege tower stuck · its troops are dismounting': string as quoted, log toast. Second part is a clause with a finite verb. Fix 'Siege tower stuck · troops dismounting'. CONFIRMED low. checks.js:285 key count unaffected (no other alert has that text).
- UT-10 sim.js:157 sector long `name`: no reader (grep .name over src/sim, main.js, render, ui, tools; waveInfo passes the sector object, main.js:1270-1272 reads only sec.x/sec.y). CONFIRMED dead. Fix: drop name from the tuple.
Next: ui.js items 11-20, score.js 22, main.js 23-27, config.js 3/18/21, index.html 6.

## ui.js / score.js / config.js items (read ui.js 9-20, 40-120, 205-220, 246-330, 425-440, 510-600, 636-660; score.js whole; config.js 100-180)
- UT-11 ui.js:522 "...rout the horde: it flees when its bar drops to the white mark." CONFIRMED ("flee" in Not column). Fix: 'Hold until dawn, or rout the horde: wear its bar down to the white mark.' (reviewer's 'wear the horde down: it routs when...' also fine). Help row width ~440 px, 13 px: fits 2 lines.
- UT-12 ui.js:564 "If the Deeping Wall falls, the horde reaches it through the Deep." CONFIRMED as a second name for one thing, BUT reviewer's fix ('is breached') is wrong: the horde is sent for the postern when the wall is GIVEN UP (warlord.js:437-471 wl.abandoned; _keepSecs 143-150; tools/checks.js:95,397 asserts no force goes for the postern while the wall is manned). App's name for it: "given up" (ui.js:566 'Once the wall is given up', score.js:32 'given up at'). Corrected fix: 'The gate behind the Hornburg is weak. Once the Deeping Wall is given up, the horde reaches it through the Deep.'
- UT-13 ui.js:565 "...can break it down." CONFIRMED (alert is 'Wall door breached', sim.js:1340). Fix '...can breach it.'
- UT-14 ui.js:710 'Rounds fired' CONFIRMED (predates the text pass: git log -S shows only 3bc5f55). Fix 'Shots fired'. Only "rounds" left in UI strings.
- UT-15 ui.js:573 help tab 'Enemy': as quoted; vocabulary says Attackers for the side and "the enemy" in Not column; but 2270deb message lists 'Help's "Tactics" tab is "Enemy"' as a deliberate rename in the pass the conventions record. UNCERTAIN (owner's call). If changed: label 'Attackers', key 'enemy' stays (no CSS on the key).
- UT-16 ui.js:532-555 Controls rows with an internal full stop and no final period (532, 533, 534, 540, 541, 543, 555): as quoted. No row in the Controls table ends with a period; Basics/Tips rows all do. CONFIRMED low; adding periods to only these 7 leaves a mixed table (other imperative rows 535, 546, 556, 557 also lack one).
- UT-03 / UT-17 spelled-out small counts ('Two jets', 'Three attack helicopters', 'two ammo crates', 'Six Uruk-hai', 'Eight Uruk-hai', 'Two lashed together', 'two ranks ... three', 'two ladders'): as quoted. The text pass 2270deb rewrote these very sentences and kept the words (diff: 'Two jets bomb along a line' -> 'Two jets bomb a line'; added 'Six Uruk-hai carry each ladder'), next to numerals for measures in the same sentence ('for 40 s'); CLAUDE.md was then written to record "the conventions the text now follows", and every example in its Numbers rule is a measure, cost, share, clock or range. Numerals fix would put digits at sentence start. REFUTED as intended (owner can rule otherwise).
- UT-18 SUPPORT.air.desc 3 sentences, used as tooltip body at ui.js:282, 288 (+ ' Costs 4 command points.'), 317: as quoted, breaks "at most two short sentences". Hint at main.js:308 carries 'click a target, or drag to set the direction'. CONFIRMED low. Fix (no numerals change): 'Two jets bomb a line. Also hits your own troops.' Target Artillery body (ui.js:321) 3 "sentences" incl. 'Free.': marginal; optional.
- UT-19 titles: ui.js:91 'Replaces both armies on the map', :431 `The horde routs at N% strength (white mark)`, :644 'Fastest. No anti-aliasing, glow or HDR': as quoted. CONFIRMED low. 644's siblings are fragments without periods -> better 'Fastest · no anti-aliasing, glow or HDR' than a final period.
- UT-20 cp sentence 3x (ui.js:285, 315, 527): CONFIRMED (debt, low). Second half (116 vs 212 "Over budget..." wordings): REFUTED: different places (Begin button title with roster possibly closed -> "Edit the garrison", vs inside the roster under the Requisition heading -> "Remove units").
- UT-21 numbers typed into text: SUPPLY_R=60 (support.js:9), helo 40 s (support.js:157), focus 30 s (sim.js:1824), stances 150/75 (main.js:362): all match. True but low value; config.js cannot import support.js (support.js imports config.js). Only cheap step: ui.js:561 `${SUPPLY_R}` (already imported).
- UT-22 score.js:31 mmss unpadded minutes vs ui.js:9 padded: CONFIRMED. Fix: pad minutes. Readers of score lines: ui.js:695, headless.js:75 (prints/JSON only). No battle change.
Next: main.js items 23-27, index.html:63 (UT-06), then one Playwright run to measure wrapping of the proposed strings (playwright + chromium are installed globally).

## main.js / index.html items (read main.js 145-160, 186-193, 300-392, 575-592, 972-990, grep of every ui.toast/hint/banner)
- UT-23 main.js:304 `${SUPPORT[k].name}: none left`, :369 `Fire mode: ${...}`: as quoted, toasts, colon where the separator rule says " · ". CONFIRMED low. Fix: ' · ' in both.
- UT-24 main.js:358 'Everyone is already in the Hornburg': as quoted, toast, full sentence. CONFIRMED low. Fix 'Everyone already in the Hornburg'.
- UT-25 main.js:589 `${def.name} can't be placed there`: as quoted; shown on a click while the ghost label (main.js:985) already reads "Can't place here"; unit name in label capitals inside an alert. CONFIRMED low. Fix: toast "Can't place here".
- UT-26 main.js:191 '· right-click to finish': REFUTED as intended. Right-click in setup only puts the tool away (main.js:579 selectPlaceTool(null)); placed formations stay, so "cancel" would mislead. The line was edited in 0d2a032, the commit that wrote the hint convention, and "finish" was kept.
- UT-27 main.js:983-985 '  ·  ' (two spaces each side) in the canvas ghost label: as quoted; canvas fillText does not collapse spaces; every other canvas label uses ' · ' (735, 816, 845, 880, 939, 949, 1067, 1230). Double spacing predates the text pass (9dc3da5). CONFIRMED low. Fix: single spaces in the four literals.
- UT-06 index.html:63 button 'Report': as quoted; not verb-first. CONFIRMED low (same is true of 'Help'). Fix label 'View report', title 'Battle report (Enter)'.

## Browser measurement (Playwright + Chromium, script /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/vuitext/measure.cjs; served the repo read-only on port 5247; strings swapped in the live DOM only)
- Tooltip body lines at 300 px: Air Strike now 3 lines (+ cost line); 'Two jets bomb a line. Also hits your own troops.' 2 lines; reviewer's '2 jets bomb a line; drag to set its direction. Also hits your own troops.' still 3 lines. Target Artillery now 2 lines. (Fall Back tooltip: 3 lines; not in the reviewer's list.)
- Help: tab 'Attackers' 88 px vs 'Enemy' 71 px, tab bar 626 px: fits. Proposed Victory / postern / wall door rows: 2 lines each, as now. (Tips > Lashed ladders row is 3 lines today; not in the reviewer's list.)
- Top bar with the result showing (wave box hidden, as ui.js:432 leaves it): 'View report' 97 px vs 'Report' 67 px; spacer left: 195 px at 1280, 155 at 1100, 79 at 1024. No overflow.
- No page errors.

## Extra observations (not the reviewer's findings; for the main session)
- docs/review/part6-findings.json finding "text-conventions-breaks" proposes 'If the Deeping Wall is breached' for ui.js:564: same wrong fix as UT-12; the trigger is the wall being given up.
- Fall Back tooltip (ui.js:325) and Tips > Lashed ladders (ui.js:566) wrap to 3 lines at 1280x720.

ALL ITEMS SETTLED. Verdict list returned via StructuredOutput.
