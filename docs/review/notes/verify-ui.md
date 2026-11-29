# verify-ui: skeptic pass over the ui reviewer's 17 findings
Area: src/ui/ui.js, src/ui/portraits.js, src/loading.js, src/audio.js (+ src/score.js, callers in src/main.js).
Step 1: fetched report with `node .../scratchpad/findings.js ui` (17 findings). Read-only; scratch scripts go in mktemp dir.
Next: read ui.js 1-120, 140-240, 280-490, 510-580, 690-715; main.js retreat/artillery callers; sim.js updateArtillery, breachSeg; score.js; audio.js.

## Read so far (by reading only; run-checks follow)
Read ui.js 1-726 in full, audio.js in full, score.js in full, main.js 128-216, 255-445, 755-855, sim.js 236-252, 1340-1368, 1998-2080.

Preliminary verdicts (to be backed by runs where possible):
- ui-arty-rows-stale-across-battles (ui.js:333-377): code as quoted. artyRows/artyKey are module-lifetime; rows capture `a` (ui.js:354); rebuild only when key (group ids) changes (363). startBattle (main.js:276) makes a new Sim each battle; backToSetup calls ui.refreshArty() which only hides the panel (360), never resets artyRows. LIKELY CONFIRMED; run a 2-sim key check + browser check.
- ui-arty-panel-summary-not-refreshed (ui.js:361, 477-480): sim.arty fields n/ammo/mode/cx written only by Sim.updateArtillery (sim.js:2024); sim.step never calls it (grep: callers are _findArtillery at build, main.js:343 artyOrder, :432 fireTool, :770 refreshRangeCache). refreshRangeCache runs only from drawRanges (overlay.ranges), drawZones (overlay.zones or fire tool armed), drawMissions (only if some a.mode==='target'), artyCanReach. LIKELY CONFIRMED.
- ui-fallback-button-ignores-selection (ui.js:325; main.js:348-360, key at main.js:678 `app.retreat(!e.shiftKey)`): button passes false = whole garrison. Tooltip says "With troops selected, only they retreat". Need git history + README check.
- report-wall-breaches-counts-gate (ui.js:710, score.js:32; sim.js:1362 stats.breaches++ for every segment kind incl. gate/postern/door; culvert blast breaches 3 wall segs at sim.js:1328). LIKELY CONFIRMED.
- ui-roster-total-counts-caches (ui.js:203 vs sim.js:246). To measure.
- ui-raise-box-stale (ui.js:157-159; main.js:139-143 groupsChanged does not refresh palette; clearTeam/setTypeCount/removeGroup/editGroup do not either). CONFIRMED by reading. Fix note: re-rendering the whole palette on every roster refresh also resets a number the player typed in the Raise box; better re-render only when the horde size changed.
- ui-roster-count-unclamped (ui.js:228): `3000000000|0` is negative -> 0 -> setTypeCount(type,0) deletes the type. CONFIRMED by arithmetic; check Sim capacity for the "hang" half.
- audio-horn-no-running-check (audio.js:105): code as quoted. BUT the proposed guard is risky: startBattle (main.js:266,285) calls audio.unlock() then audio.horn() in the same tick; per the Web Audio spec a context made in a gesture reports state 'suspended' synchronously and turns 'running' in a queued task (Firefox/Safari behave so), so the guard would drop the opening horn of the first battle when no earlier canvas pointerdown made the context. Only non-gesture path to horn is ?bench (perf.js:103). Leaning REFUTED (dev path only, fix regresses). Try to check state in Chrome via Playwright.
- audio-incoming-def-unused (audio.js:27): grep over src, tools, index.html, css: only the definition; all play sites use literals or weapon `snd` (values autocannon,cannon,mg,mortar,rifle,rocket,sniper,thump). CONFIRMED dead (check fx.js literal list once more).
Next: git log for retreat tooltip; README lines on Fall Back; run node script (two sims key, step 200 s then updateArtillery, roster vs defCombat, breach gate then score); then Playwright check.

## Node runs (scratch in /tmp/verify-ui-Np48, a.mjs b.mjs c.mjs)
- Roster vs HUD (ui-roster-total-counts-caches): roster DEF total (cls !== OBST) vs sim.defCombat: first-night 92/91, garrison 501/497, three-hundred 310/309, benchmark 970/965, sandbox escalade 147/146, siege-train 159/157, flood 208/206. With `&& cls !== C.CACHE` added the roster equals defCombat in every preset. CONFIRMED. Fix as proposed (ui.js:203): `const d = UNITS[U[k]]; if (d.cls !== C.OBST && d.cls !== C.CACHE) total += v * strength(d);`. No battle change.
  Aside (not a finding of this report, unexplained): sandbox garrison has 20 sappers in setup.groups but the sim spawns 18 (roster Attackers 18,106 vs top bar 18,104); benchmark sandbox 30,242 vs 30,224. Worth a look by whoever owns scenarios/_spawnGroup.
- Two sims from one setup: arty key "78,81,82" equal, objects differ. ui-arty-rows-stale-across-battles CONFIRMED on the data side.
- stats.breaches: gate only -> breaches 1, score line ["Wall held",100,""] and report would say "Wall breaches 1"; gate + 1 wall -> breaches 2, wall segs breached 1, score detail "2 sections breached". Segment kinds: wall, ring, gate, door, postern. report-wall-breaches-counts-gate CONFIRMED.
- First Night, 200 s of sim.step() with no updateArtillery: summary still n 3 ammo 1.000; after updateArtillery ammo 0.000. ui-arty-panel-summary-not-refreshed CONFIRMED on the data side.
- Roster input: 3000000000|0 = -1294967296 -> 0 (deletes the type); 2e9 passes through; groupPositions is linear in count (434 ms for 8e6 on one 20-man rifle group -> ~110 s for 2e9, and main.js:234/:961 call it for the preview too). Proposed clamp gives 60000, 60000, 0, 0, 13, 0, 250 for 3e9, 2e9, '', 'abc', '12.7', '-5', '250'. CONFIRMED.
- Fall Back history: 2691a18 changed the button from app.retreat() to app.retreat(false) on purpose in the commit that added selection-only R ("With troops selected, <b>R</b> pulls back only those; <b>Shift+R</b> is always the general retreat"); 2270deb dropped the "<b>R</b>" from the sentence. So the button being the general retreat was the design; the tooltip is what broke. Verdict: CONFIRMED as a text defect; fix = reword (the reviewer's second option), not the behavior change.
Next: Playwright run (port 5297) for panel rows across battles, panel freshness, Fall Back button, raise box, orcForce title, best score text, AudioContext state in a click.

## Browser run 1 (Playwright + headless Chrome, /tmp/verify-ui-Np48/ui.mjs, server on port 5297, ?q=low)
- E (roster vs top bar, challenge garrison, Advanced open): roster "Defenders · 501", top bar 497. CONFIRMED in the browser.
- H (best score): ui.refreshPresets({garrison:{score:1012,medal:'gold'}}) -> "Best 1012 ★" (no thousands separator). CONFIRMED.
- B (arty rows across battles): battle 1, kill battery 0 -> row "Mortars · Hornburg Destroyed". backToSetup, startBattle, open panel: row 0 still "Destroyed", its 3 mode buttons disabled, while the new sim has n=5 ammo 1.00. CONFIRMED in the browser.
- G: #orcForce title is "The horde routs at 8% strength (white mark)" in battle and still that after backToSetup, with #orcRout hidden. CONFIRMED.
- AudioContext: headless Chrome gives state 'running' synchronously even with no gesture (autoplay allowed in this build), so Chrome says nothing about the suspended-at-construction case; the spec's queued-task transition (Firefox/Safari) could not be tested here.
- C timed out (frame loop too slow under software rendering to reach t=150 at 8x); rerun stepping sim directly.
Next: rerun C (step in page), D (Fall Back button with selection), F (raise box after Clear).

## Browser run 2 (ui2.mjs)
- C (panel freshness): First Night, panel open, tool canceled (app.tool null, app.artyPanel true), batteries on Auto, 160 s stepped: panel shows "Mortars · the Deep 3 guns · 100% ammo · 650 m"; real ammo 12%. ui-arty-panel-summary-not-refreshed CONFIRMED in the browser.
  Fix (corrected placement): one `sim.updateArtillery();` in ui.updateHud's battle branch just before `const missions = ...` (ui.js:477). That covers the Target Artillery button classes (477-480), the panel (refreshArty is only called from updateHud at 484 and from backToSetup's hide path), main.js liveArty()/fireTool total and the minimap marks (main.js:1262). HUD runs every 0.12 s (main.js:1426-1429); updateArtillery is one pass over sim.n. It writes only the summary objects in sim.arty; sim.step reads artyOrd, not arty (sim.js:1460); state hash (sim.js:2105) does not include arty. No battle change.
- D: with 5 wall defenders selected, clicking the Fall Back button sets sim.retreated (general retreat). CONFIRMED that button != key. Fix: reword tooltip (see above).
- F: sandbox, Attackers tab: raise box "Replaces the current 18,106." / "Replace"; after roster Clear (Attackers · 0) the box is unchanged. ui-raise-box-stale CONFIRMED in the browser.
## Reading verdicts for the rest
- ui-orcforce-title-stale-in-setup: CONFIRMED (browser run 1). Fix: add `orcForce.title = '';` to the setup branch at ui.js:419.
- ui-best-score-not-fmt: CONFIRMED (browser run 1; max score 400+300+100+100+100+50 = 1050). Fix ui.js:97 `Best ${fmt(b.score)}`.
- score-mmss-unpadded: CONFIRMED by reading score.js:31 vs ui.js:9. score.js is imported by tools/headless.js (Node), so it cannot import from ui.js; pad in place. No tool reads sc.lines (grep). No battle change.
- ui-text-vocabulary: 522 "flees", 565 "break it down", 573 tab 'Enemy', 710 'Rounds fired', 288 appended cost sentence (air desc is already 3 sentences; row label is "<name> cost" with the value): all as quoted. CONFIRMED (text judgement). Extra candidate the reviewer missed: 564 "If the Deeping Wall falls" (vocabulary lists "fallen" under Not for breached) - optional, since "falls" there also covers a wall taken by ladders.
- ui-help-hardcoded-supply-radius: CONFIRMED (ui.js:561 literal, :4 import, :17 use; support.js:9 SUPPLY_R = 60). Output identical today.
- ui-arty-range-rule-duplicated: code as quoted (ui.js:371 vs :15); a third rule at main.js:845 prints `${a.w.min}–${a.w.range} m` (howitzer "150–2400 m"). CONFIRMED as debt; the fix changes the mortar row to "60–650 m": check wrapping.
- ui-strength-duplicate-and-stale-comment: CONFIRMED. No "crewed engines" option exists (grep crewed/crews: only comments and waveSummary's `crews` parameter). _per is called as a method by director.js:45,114, warlord.js:564, tools/checks.js:432, tools/maplint.js:51, so keep the method and delegate.
- ui-addcmd-title-param-redundant: CONFIRMED: 7 textual call sites (318 sup, 321, 322, 325, 327, 328, 329), each passes name twice.
- audio-incoming-def-unused: CONFIRMED dead.
- audio-horn-no-running-check: REFUTED as a fix to apply (see above).
Next: one more browser look at the arty row wrap with "60–650 m", then StructuredOutput.

## Browser run 3 (ui3.mjs): arty row wrap
At 1280 and 1024 px wide the row's small line is already two lines (29 px) today; with "60–650 m" in place of "650 m" it stays 29 px for the 5-gun and 10-gun rows. So the reachOf text does not add a line.

## Final verdicts (all 17)
confirmed: ui-arty-rows-stale-across-battles, ui-fallback-button-ignores-selection (fix = reword tooltip; behavior change is the owner's call), ui-arty-panel-summary-not-refreshed (fix = one updateArtillery() in updateHud before ui.js:477), report-wall-breaches-counts-gate, ui-roster-total-counts-caches, ui-raise-box-stale (fix = re-render only when the horde size changed), ui-roster-count-unclamped, ui-orcforce-title-stale-in-setup, ui-best-score-not-fmt, score-mmss-unpadded, ui-text-vocabulary, ui-help-hardcoded-supply-radius, ui-arty-range-rule-duplicated, ui-strength-duplicate-and-stale-comment, ui-addcmd-title-param-redundant, audio-incoming-def-unused.
refuted: audio-horn-no-running-check (only non-gesture path is ?bench; the guard would drop the opening horn where a context made in the same gesture still reports 'suspended', which is what the Web Audio spec prescribes; not testable in this container's Chrome).
None changes battles. Fix for arty rows: key the rebuild on the identity of sim.arty (assigned once per Sim at sim.js:135), `let artyList = null; ... if (list !== artyList) { artyList = list; buildArty(list); }`, which also refreshes labels/colors if a battery was moved between battles.
Aside for the main session: sandbox garrison spawns 18 of 20 sappers (roster 18,106 vs top bar 18,104); not investigated.
Repo untouched (git status clean of my doing); scratch in /tmp/verify-ui-Np48. Done; returning StructuredOutput.
