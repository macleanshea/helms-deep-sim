# post-docs-truth: docs vs merged code (read-only pass)
Tree judged: /home/user/helms-deep-sim @ 16ae7c563e4a. No edits made anywhere under /home/user.
Step 1: list docs, tool headers, file headers; then check each statement; then the string diff cb4870c..16ae7c5.

## Progress 1
- HEAD of the checkout is e8da3d7 (only docs/review + docs/worklog.md differ from 16ae7c5; src/tools/README identical).
- Read: README.md, CLAUDE.md, docs/engine-redesign.md, tool headers, config.js, support.js, ui.js (all), main.js (cmds, keys).
- Checked OK: scenario table in README (ran post/docs-truth/presets.mjs: 4165/18106/10098/7508/9140/11574, waves 3/4/3/3/3/4, dawn 600/1200/900/720/900/900, budgets 2700/3800/4200), support costs/keys, DT 0.1, port 5173, golden header BATTLES list, headless flags.
- All _alert strings in src/sim conform (fragments, " · ", vocabulary).
- Candidate findings so far:
  * engine-redesign.md section 10 "Crossbows halt at volley range but do not yet time their volleys to the ladders going up" contradicts section 3 (volleys held until a ladder is raised) -> verify in company.js.
  * ui.js help rows: merge gave periods to some rows, others in the same lists still lack them (Begin the battle / Call support, then click a target / Jump to the latest alert; ... / Reset the view).
  * main.js:203 setup hint ends "right-click to finish" (CLAUDE.md: "right-click to cancel") - pre-existing, not in the merge diff.
- Next: platoon.js vs README "Your platoons" + engine-redesign s6; lashed.js vs s9; warlord/director vs README "The horde has a plan"; posts.js; renderer/quality claims; roadmap.md; file headers.

## Progress 2
Checked and found TRUE: platoon.js vs README "Your platoons" and engine-redesign s6 (JOIN 4, PLATOON_MAX 80, IDLE 10, 25-110 m shift, 250 m/50 m reserve, 15%/80% ammo, 150 m <60%, 75 m <30%, remnant <25% within 30 m, two solves a look); lashed.js vs s9 (19 feet = 12 valley + 7 deep by run of post/docs-truth/ring.mjs; 14 s / 5 hands; 90 m; 20 s; MATE_WAIT 45; 5% per man past three; 3% slip; half speed lever); engines.js throw-down; ladder parties (35 m, 3 men, 40 s); director EARLY 60; keep check rule (README) = tools/checks.js:361-388; 25 verdict() names in checks.js; lab --list = 1320; 25 unit packs + 3 props in assets/game; FX_CALLS 12 = the 12 fx methods the sim calls; golden BATTLES 7; catapult missions; gate = 6 charges (GATE_HP/6), postern 1300 < 2600.
FALSE / STALE (established):
 F1 README.md:86 "a vanguard that starts on the field" and README.md:107 "the vanguard is a real probe": run post/docs-truth/waves.mjs -> all six challenges open with kind escalade/siege ("Ladder assault"/"Siege assault"), wl.plans[0].main = 2 (a main effort), only the hidden benchmark has a Vanguard(probe) wave. README.md:57 itself says "the first wave is a real assault, not a probe".
 F2 docs/engine-redesign.md:477 (s10 Still open) "Crossbows halt at volley range but do not yet time their volleys to the ladders going up" vs s3 line 122-126 (volleys timed) -> confirm in company.js next.
 F3 docs/roadmap.md:~374 "the oldest 2,500 as models": fx.js:12,334-336 shifts the OLDEST out past FALLEN_MAX: the newest 2,500 are models.
 F4 docs/roadmap.md "The models are 12 MB in all today": assets/game is 16.7 MB (ls -l sum).
 F5 docs/roadmap.md wire paragraph "a man 1 a tick" / "Wire is 5 points a section": config.js:27-29 says two ticks in five, cost 3 (config.js wire cost 3). Dated milestone text, low.
STRINGS: sim alerts all conform. ui.js help rows half-converted (periods). To report.
Next: company.js volley check; posts.js (30 m, 75 deg); renderer LOD table + auto quality numbers (README 242-287); perf.js; shots/uicheck/lab headers; sw.js; file headers of render/*.js; css/index.html strings.

## Progress 3 (final checks)
TRUE on check: README LOD table (computed from renderer.js:38-42,636 and main.js GFX: 1.41/3.57/9.0, 1.22/2.54/5.25, 1.10/1.90/3.3, 0.95/1.53/2.48), auto-quality numbers (main.js:1326-1352), UNIT_TRI_BUDGET 2.5e6, 16 materials, 12 fx calls, maplint 8 of 8 (run), keys table (main.js:667-710), support costs, Focus 30 s, sandbox defaults dawn 0 / rout 1%, layout keys all read somewhere, CLAUDE.md "Where the text lives" and its examples, vocabulary table vs STANCES/MODES.
`node tools/golden.js --quick` on the merged tree: 2 of 6 differ (the two fortress mesh lines, now 147090 403a8ef8a4ba8348 / 151596 087fff598f12025f) - already in docs/worklog.md Next (golden.json to be re-recorded on the final tree); not a docs finding, but `npm test` fails until then.
More FALSE/STALE:
 F6 src/ui/ui.js:300 tooltip "The final wave attacks shortly before dawn." - waves.mjs: last wave steps off at 270/600, 696/1200, 522/900, 390/720 s; what comes shortly before dawn is the all-in (warlord.js ALLIN 240). Help's own tip says "Shortly before dawn, the whole horde attacks at once."
 F7 src/sim/director.js:5-6 header says the last assault "lands shortly before dawn"; its own code comment (line ~44) and README:88 say the last wave steps off well before dawn.
 F8 tools/golden.js:9-11 + tools/headless.js:8 + README:372,423 call sim.hash() "the state of whole battles ... identical battle, tick for tick"; sim.js:2164 (corrected by the sim team) says it is a fingerprint without ammo, wall hp, projectiles, morale, RNG.
 F9 docs/roadmap.md:119-120 lists morale.js among the KEEP.r tests: none there now (the rout uses sim.js _outsideKeep); platoon.js:442 has one that is not listed.
 F10 src/layout.js:108 "`court` is where reinforcements land": only the stand-in commander's (tools/autopilot.js:91); the player's land where clicked (support.js callSupport).
STRINGS brought in by the merge: none breaks a rule outright. Low: ui.js:553,555,564 Help rows that are two-clause sentences still without a period after the app team's pass (59e2dcf kept "one-phrase rows" as labels).
Not reported (owner's own text / owner's list): main.js:203 "right-click to finish" (from the owner's text pass 2270deb), Help tab "Enemy", Fall Back tooltip.
Done. Nothing was changed in any checkout; scripts are in scratchpad/post/docs-truth/.
