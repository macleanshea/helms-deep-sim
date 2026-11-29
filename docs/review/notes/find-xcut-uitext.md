# find-xcut-uitext: player-facing strings vs CLAUDE.md "UI text conventions"

Scope: src/config.js, src/scenarios.js, src/score.js, src/sim/*.js (_alert + pushed events), src/main.js (toasts, hints, map labels),
src/ui/ui.js, index.html. READ-ONLY review. Report = list of violations (string quoted, corrected string, convention broken).
Reminders for fixes: tools/checks.js reads the surge alert wording and sector names; place names in src/map.js are in the golden hash.
Text-only changes in config/scenarios/score do not move golden hashes unless the string is hashed or parsed (verify per item).

## Status
- DONE (read in full): src/config.js 1-196, src/scenarios.js 1-532, src/score.js 1-47, index.html 1-137
- TODO: src/sim/*.js (grep _alert, events.push, toast-like strings; then read around), src/main.js, src/ui/ui.js, src/ui/portraits.js,
  tools/checks.js (which alert words it reads), src/map.js place names (only to know what is hashed)

## Candidate violations so far (to be confirmed against where the string is shown)
1. index.html:5 `<title>Helm's Deep — Modern Defense Simulator</title>`: em dash in a UI string (browser tab title).
   Fix: `Helm's Deep · Modern Defense Simulator`. No sim effect. Medium confidence (is the tab title "UI"? yes, player reads it).
2. src/scenarios.js:481 `name: 'Benchmark: Combined Arms vs. the Host'`: vocabulary "host" (Not column; use "horde").
   Fix: `'Benchmark: Combined Arms vs. the Horde'`. Hidden preset (?bench only): check whether the name is ever shown (ui.js/perf.js) -> TODO.
3. Spelled-out numbers in sentences (rule: numerals):
   - src/config.js:173 SUPPORT.air.desc `'Two jets bomb a line. ...'` (also 3 sentences: tooltip limit is two short sentences -> check where shown)
   - src/config.js:174 `'Three attack helicopters circle the target for 40 s.'`
   - src/config.js:175 `'Drops two ammo crates. Troops within 60 m re-arm.'`
   - src/config.js:140 ladder desc `'... Two lashed together reach the Hornburg.'`
   - src/config.js:141 ladder note `'Six Uruk-hai carry each ladder. ...'`
   - src/config.js:143/145 ram note `'Eight Uruk-hai push it under a roof ...'`
   Compare conforming: config.js:155 `'... unloads 50 Uruk-hai onto it.'`, scenario blurbs `'in 3 waves'`.
   Low/medium confidence: rule says "numerals"; sentence-initial numerals read oddly. Decide after reading ui.js.
4. src/config.js:108 Commander desc `'Steadies troops within 110 m. ...'`: possible repeat of a card indicator (aura range). TODO: check whether the card shows aura.
5. src/score.js:31 `mmss` gives `7:05` (minutes not padded) in `given up at 7:05`; index.html clock is `00:00`. TODO: compare with the clock formatter in ui.js.
6. index.html:63 button `Report` (title "Show the battle report (Enter)"): button does not start with a verb. TODO: check ui.js for the same label.

## Checked and conforming
- config.js: weapon names sentence case; unit names are labels (capitals ok); descs are short sentences with periods; "30 mm", "110 m", "40 s", "60 m" spaced;
  vocabulary ok (garrison, horde, rout, pinned, ammo, re-arm, breach). Comments use relief/break/ammunition but are not player-facing (not reported).
- scenarios.js: wave names sentence case ('Ladder assault' etc.); preset names are labels; blurbs are fragments without end punctuation (consistent; check where shown).
- score.js: labels sentence case; 'Horde routed before dawn', 'dawn came first', '% of the garrison' ok.
- index.html: 'Begin battle', 'End battle', 'Edit garrison' verbs; tooltips on icon buttons carry hotkeys; American spelling.

## src/sim/*.js: DONE (every _alert call, every events.push with text, _finish reasons, sector names, arty labels; found by grep over all 13 files, then read in context)
Alert texts do not feed the sim: `_alert(key, gap, text, ...)` (sim.js:269) throttles on `key`, not on text; text only goes into `events`. So rewording alerts does not move golden hashes.
tools/checks.js:87 reads `/surging/` in alert text and `e.text.includes(s.short)`; checks.js:285 replaces `(keep end|center|cliff end|Hornburg)`. Any change to "Horde surging · X" or to the sector short names must be mirrored there.

Candidate violations:
7. src/sim/sim.js:2089 banner `'The horde is routing'`: a full sentence (article + "is"), not a fragment with a present participle. Others conform: 'Horde advancing', 'Horde surging · center', 'Horde pulling back to regroup'.
   Fix: `'Horde routing'`. No sim effect; tools/checks.js does not read it (checked by grep for the words). Medium-high confidence.
8. src/sim/warlord.js:292 banner `'The whole horde is attacking'`: same. Fix: `'Whole horde attacking'`. No sim effect. Medium-high confidence.
9. src/sim/sim.js:1127 `'Siege tower stuck · its troops are dismounting'`: second part is a clause with "its ... are", not "where" and not a fragment.
   Fix: `'Siege tower stuck · troops dismounting'`. Low-medium confidence (the " · " separator between parts of an alert is allowed).
10. src/sim/sim.js:157 sector long names `'the wall by the keep'`, `'the center of the wall'`, `'the cliff end of the wall'`, `'the Hornburg'` (field `name`): "the keep" is in the Not column.
   TODO: confirm whether `sectors[k].name` is read anywhere (grep in src/sim found no reader; check ui.js, main.js, tools). If unread: dead field -> drop it (also removes the "keep" wording).

Conforming (sim): all other _alert texts are fragments, no end punctuation, sentence case, " · " + sector short name; 'Air strike inbound · 5 s' (space before unit);
'Gate at 50%', 'Wall at 50% · center'; breached used for gate/postern/door/wall/culvert; 'routed', 'pinned', 'rallied'; _finish reasons are sentences with periods
(shown as the report subtitle, ui.js:699); arty labels `Mortars · the Deep` / `Howitzers · Hornburg` (sim.js:2014) fine.
director.js:96 `${name} forming · ${sector}${note}` with note ' · no towers' / ' · with warg riders' (warlord.js:570,583) fine. director.js:108 `Wave 2 of 4 · Ladder assault` fine.

## Still TODO: src/ui/ui.js (726 lines), src/main.js (1506 lines), src/ui/portraits.js, then resolve the TODOs above

## src/ui/ui.js: DONE (read 1-726 in full)
Candidate violations:
11. ui.js:522 help row Victory: `'Hold until dawn, or rout the horde: it flees when its bar drops to the white mark.'` : "flees" (Not column: break, flee, run -> rout).
    Fix: `'Hold until dawn, or wear the horde down: it routs when its bar drops to the white mark.'` High confidence.
12. ui.js:564 help tip The postern: `'... If the Deeping Wall falls, the horde reaches it through the Deep.'` : "falls" (Not column: fallen -> breached).
    Fix: `'The gate behind the Hornburg is weak. If the Deeping Wall is breached, the horde reaches it through the Deep.'` Medium-high.
13. ui.js:565 help tip The wall door: `'... Attackers holding that end of the wall can break it down.'` : "break ... down" (Not column: broken, down -> breached).
    Fix: `'... Attackers holding that end of the wall can breach it.'` Medium-high.
14. ui.js:710 battle report row `Rounds fired` : "rounds" (Not column). Fix: `Shots fired` (the stat is `st.shots`). High.
15. ui.js:573 help tab name `'Enemy'` : "the enemy" is in the Not column; the side's label is "Attackers". Fix: tab label `'Attackers'` (key 'enemy' is internal, can stay). Medium.
16. Help > Controls rows (ui.js:532-557): rows made of sentences lack the final period while Basics/Tips rows have it, e.g.
    532 `'Place a block of the chosen unit. The dashed ring shows its range'`, 533 `'Draw a line. On a wall, troops line the parapet; hold Alt to place freely'`,
    534 `'Select it. Drag to move, [ ] to rotate, Del to delete'`, 540 `'Fire mode: at will, ... hold fire. Closer shots hit more often and save ammo'`,
    541 `'Auto or manual. On auto a platoon ... and fetches ammo'`, 543 `'Set a control group. Press its number to select it, twice to jump to it'`,
    555 `'Rotate. Drag up or down, or PgUp PgDn, to tilt'`. Rule: help sentences end with a period. Fix: add the final period to those rows
    (pure fragments like 'Zoom', 'Pan', 'Move · halt' can stay). Medium-low confidence (key tables often use fragments; the internal period is what makes these sentences).
17. Spelled-out numbers in help: ui.js:562 `'Only two ranks can fire from a wall, three on open ground. ...'` -> `'Only 2 ranks can fire from a wall, 3 on open ground. ...'`;
    ui.js:566 `'... attackers lash two ladders together ...'` -> `'... lash 2 ladders together ...'`. Same class as item 3. Low-medium.
18. Tooltip longer than two short sentences: SUPPORT.air.desc (config.js:173) is 3 sentences and is shown as a tooltip body in ui.js:282 (sandbox option row),
    ui.js:288 (+ ' Costs 4 command points.' = 4 sentences) and ui.js:317 (command bar). Fix (also numerals): `'2 jets bomb a line; drag to set its direction. Also hits your own troops.'`
    Check main.js hint for the air strike says click/drag so nothing needed to act is lost -> TODO.
    ui.js:321 Target Artillery body `'Aim your mortars and howitzers. Click the map to fire every battery in range. Free.'` : 3 sentences. Fix: `'Click the map to fire every battery in range. Free.'` Low.
19. Titles (native tooltips) that are sentences without the period: ui.js:91 `'Replaces both armies on the map'`, ui.js:431 `` `The horde routs at ${n}% strength (white mark)` ``,
    ui.js:644 `'Fastest. No anti-aliasing, glow or HDR'` (internal period, none at end). Compare ui.js:116 which has periods. Low.
20. (debt, duplication) the command-points sentence `'Pay for support calls. They refill slowly; killing captains, trolls and siege engines earns more.'` is written out 3 times:
    ui.js:285 (cpTip), ui.js:315, ui.js:527. Fold into one const. Also two wordings of one message: ui.js:116 `Over budget by N pts. Edit the garrison to begin.` vs ui.js:212 `Over by N pts. Remove units to begin.`
21. (debt, magic number in text) "60 m" re-arm range is typed into config.js:175 `'Troops within 60 m re-arm.'` and ui.js:561 `'Troops re-arm within 60 m of an ammo cache or crate.'`,
    while the card uses `SUPPLY_R` (ui.js:17, from src/sim/support.js). TODO: confirm SUPPLY_R === 60. Same pattern: Commander desc "110 m" vs `aura: 110` (config.js:107-108),
    gunship "40 s", Focus Fire "30 s" (ui.js:322), fire modes "150 m"/"75 m" -> check against the code constants when reading main.js/sim.
22. score.js:31 confirmed: local `mmss` does not pad minutes (`7:05`); ui.js:9 `mmss` pads both (`07:05`) and is used for the clock, dawn, next wave and Duration. The report shows both
    side by side ("given up at 7:05" under "Duration 12:00"). Fix: pad minutes in score.js:31 (`String(Math.floor(t / 60)).padStart(2, '0')`). Text only; check tools do not hash score lines -> TODO.
6 (update). index.html:63 `Report` button: title is "Show the battle report (Enter)". Fix: label `View report`, title `Battle report (Enter)`. Low-medium. ('Help', 'Got it' similar but conventional; not reporting.)

Conforming (ui.js): command names are labels (Target Artillery, Focus Fire, Fall Back, Artillery Range, Weapon Range, Losses, Cancel Focus); fire modes Auto/Target/Hold; 'All batteries';
buttons Clear, Replace, Raise, Rotate, Delete, Load suggested garrison, Switch to Sandbox, View battlefield, Back to setup, Fight again; numbers '8 min', '150 m', '30 s', `N pts`, en dash in ranges;
'—' only as empty placeholder (ui.js:493, 496, 695, 710); report labels sentence case; 'Attackers routed', 'Companies routed', 'Wall breaches'.

## Still TODO: src/main.js (1506 lines), src/ui/portraits.js (22 lines, likely no text), resolve TODOs (sector `name` reader, hidden preset name shown?, SUPPLY_R, constants vs text, tools reading score lines)

## src/main.js: DONE (every ui.toast / ui.hint / ui.banner / fillText / marker label / tag / label call found by grep over the whole file and read in context;
   code between them not read line by line: it holds no strings, checked with a grep for capitalized literals). src/ui/portraits.js (22 lines) and src/loading.js: no text.
Candidate violations:
23. main.js:304 toast `` `${SUPPORT[k].name}: none left` `` and main.js:369 toast `` `Fire mode: ${nx[1].toLowerCase()}` ``: colon between the parts of a toast; the separator is " · "
    (compare main.js:377 'Auto · platoons act on their own', main.js:385 `Group 6 set · 12`). Fix: `` `${SUPPORT[k].name} · none left` ``, `` `Fire mode · ${...}` ``. Medium.
24. main.js:358 toast `'Everyone is already in the Hornburg'`: full sentence in a toast; sibling at main.js:352 is the fragment 'Already in the Hornburg, or unable to move'.
    Fix: `'Everyone already in the Hornburg'`. Low-medium.
25. main.js:589 toast `` `${def.name} can't be placed there` `` vs the map ghost label main.js:985 `"Can't place here"`: two wordings for one message, and a label-case unit name
    ("Machine Gunner can't be placed there") in running text. Fix: toast `"Can't place here"`. Low-medium.
26. main.js:191 place hint ends `· right-click to finish`; convention form is "Name · what to do · right-click to cancel". Arguably deliberate (placed formations stay). Low. Fix if wanted: `right-click to cancel`.
27. main.js:983-985 ghost label uses "  ·  " (two spaces each side): `'On the wall  ·  '`, `'Upper court  ·  '`, `'Inner court  ·  '`, `` `  ·  ${fmt(cost)} pts` ``, `'  ·  over budget'`;
    every other canvas label uses " · " (main.js:880, 1067, 1230). Fix: single spaces. Low.
28. main.js:1380 map marker `` `+${e.amt.toFixed(1)} CP` ``: "CP" is not in the vocabulary (command points; the HUD box says "Command"). README also uses "CP". Low; a marker must be short. Not reporting as a violation, noting only.

Resolved TODOs:
- Sector long `name` (sim.js:157-160): no reader anywhere (grep `.name` over src/sim, src/main.js, src/render, src/ui, tools: only wave names and unit names). Dead field. Fix: drop `name`, keep `short`. No sim effect.
- Hidden preset name 'Benchmark: Combined Arms vs. the Host' (scenarios.js:481): never shown. ui.js:82 filters hidden presets out of the list; perf.js:103 loads it with quiet=true so the blurb toast is skipped.
  So it is a consistency fix only (-> 'vs. the Horde'). tools/golden.js:27 refers to it by key, not name. Low.
- SUPPLY_R = 60 (support.js:9): matches "60 m" in config.js:175 and ui.js:561. Gunship 40 s (support.js:157) matches config.js:174. Focus Fire 30 s (sim.js:1824) matches ui.js:322. Fire modes 150/75 match STANCES (main.js:362).
  All correct today; the numbers are typed into the text rather than read from the constants (debt, low).
- Commander desc "110 m" (config.js:108): the card's indicator is the rifle range (reachOf uses wdef), so the aura is not repeated from the card. Conforms.
- tools do not read score-line detail text or result.reason by content (headless.js prints reason; golden compares hashes). score.js:31 fix is text only.
- Air strike hint (main.js:308) already says 'click a target, or drag to set the direction', so shortening SUPPORT.air.desc loses nothing needed to act.
- Map place names (map.js:433-438) are ALL CAPS ('DEEPING WALL', 'THE HORNBURG', ...): sentence-case rule says "everywhere", but these are hashed into the golden (CLAUDE.md) and are drawn letter-spaced as map lettering. Not reported as a violation; if ever changed, golden hashes move.
- British spellings: none found in index.html, config.js, scenarios.js, score.js, ui.js strings (grep for colour/centre/armour/defence/... empty). `AP.centre` is an identifier.

Conforming (main.js): hints at 308, 316, 330 follow "Name · what to do · right-click to cancel"; toasts are fragments without end punctuation; 'Focus Fire canceled'; STANCES = At will / Hold to 150 m / Hold to 75 m / Hold fire;
'batteries'/'battery'; `✕ Wall breached · 24 m`; morale tags Routed / Wavering / Pinned / Shield wall; banners 'Hold until dawn', 'Rout the horde', 'Destroy the horde', 'Victory', 'Defeat'.

## ALL FILES DONE. Final report: items 1, 2, 3, 6-19, 22-27 as findings (ranked), 10 as dead, 20-21 as debt. None would move golden hashes.
