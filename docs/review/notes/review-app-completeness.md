# review-app-completeness (lens: completeness) — worktree /home/user/hd-wt/app, branch part6-app
Step 1: read git log cb4870c..HEAD (55 commits, HEAD 4ba8c2e), worktree clean. Next: print fixlist for main-1, main-2, ui, html-css, xcut-uitext, xcut-sim-contract; read fix-<area>.md notes; map finding ids to commits.
Step 2: main-1 (8 findings): 7 fixed in e51129d 8aff383 dad4da0 31c3137 20b8bf2 9190186; fallback-button-tooltip skipped (owner's choice, allowed). Diffs read: each matches the checker's plan. Nothing missing so far. To check later: editGroup's fitCount on a phase>0 group (setTypeCount skips those, editGroup does not).
Step 3: main-2 (17 findings): 12 commits da9bc46..32ae4ae + 4 covered by main-1 commits + ui-fallback skipped. Diffs read: all match the checker's plans. 32ae4ae edits README.md (tools team's file) - merge note only.
Step 4: ui (16 findings): reading commits 99ae256..5f34482. ui-strength-duplicate only partly done (comment only, 430e844).
Step 5: ui (16): 13 commits read, all match plans. ui-arty-panel-summary covered by 6c751ce. ui-fallback skipped (owner). ui-strength-duplicate: PARTIAL (430e844 comment only; strengthOf not shared; candidate to report, low).
Step 6: html-css (12): 10 commits ef3b358..c923851 read + 4 covered earlier. All match checker plans. "Got it" left (checker: accepted exception).
Step 7: xcut-uitext (20): 10 commits ca94700..be37bb8 + 7 covered earlier. UT-11 text is the ui checker's wording, not UT-11 checker's ("rout the horde: it routs ..."), candidate low.
Step 8: xcut-sim-contract (20): 3 commits here (8c0dd86 c010665 4ba8c2e); 9 covered earlier; 8 said to be fixed on other branches (part6-sim/render/tools) - TO VERIFY on those branches. Left: platoon.js repeat zeroing; checks.js role !== 1 and occ >= 4.
Next: show 8c0dd86 c010665 4ba8c2e; git branch -a / worktree list; verify the other-branch commits; then grep HEAD for leftovers; then run a few reproductions in the browser.
Step 9: other-branch claims verified (9b374db sim, a9d2dd5/5d0980d/48fe9be/7e96d37/fd85d87 tools, 0a988c4/d720326 render are on their branch HEADs). Leftovers there: tools/checks.js:129 role !== 1 and :170 occ >= 4 (tools-enum-literals); docs/engine-redesign.md:54 still says 1,470 (lab-base-garrison-cost-doc).
Step 10: queued reruns of the fix agents' repro scripts at HEAD 4ba8c2e, background, outputs in /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/rev-app/compl/{m1,m2,m2E,ui,hc,xsc}.out (ports 5346-5348, each under /tmp/hd-browser.lock).
Step 11: node check at HEAD (rev-app/compl/n1.mjs): stats keys have routsDef/reinforced/reformed/autoMoves/ladderParties, no startDef/pinnedDef; support.air has no max; sectors {short,x,y}; waveInfo has no eta/lullS/next.name/note; score: gate only -> "Wall held 100 ''" , gate+1 wall -> "1 section breached"; "given up at 07:05". All as the findings ask.
Step 12: main-1 repro at HEAD (compl/m1.out) sections A,A2,H,H2,G,G2,F,D,E,B pass as in fix-main-1/after.out (toast now "Can't place here"). Rest queued.
Candidates to report so far:
 C1 ui-strength-duplicate-and-stale-comment: partial (430e844 comment only); 8c0dd86 added a 4th copy of the rule in main.js startBattle (line 282). Fix: export strengthOf from config.js, use in ui.js + main.js (+ Sim._per, waveSummary with golden).
 C2 sim-fields-for-consumers-unread: platoon.js:54 repeat zeroing left (merge reason). After merge.
 C3 tools-enum-literals (other branch): tools/checks.js:129 role !== 1, :170 >= 4 left; CAP exported only on part6-sim.
 C4 lab-base-garrison-cost-doc (other branch): docs/engine-redesign.md:54 still 1,470.
 C5 css-card-span: .card b font-size 13px dead declaration left (optional in plan).
 C6 UT-11: text is not the UT-11 checker's wording ("rout the horde: it routs when...").
 Merge notes: app branch touches README.md (32ae4ae), tools/headless.js (4ba8c2e), and sim files other branches also changed.
Next: read m1 (C sections), m2, m2E, ui, hc, xsc outputs when the browser lock lets them run; then final report.
Step 13: m1.out complete at HEAD: all sections pass, page errors [].
Step 14: checked the unconfirmed findings (part6-findings.json): UT-15 (Help tab 'Enemy' -> 'Attackers') was verdict "uncertain", fix "Owner's call", risk "Reverses a rename the owner's text pass recorded as intentional" (commit 2270deb body: 'Help's "Tactics" tab is "Enemy"'). Commit 24fd358 (ui-text-vocabulary, confirmed by the ui checker) changed it anyway: src/ui/ui.js:582 ['enemy', 'Attackers', ...]. REPORT (C7, medium): owner's-choice item decided; put the label back to 'Enemy' and list it for the owner.
 Other refuted ones untouched: UT-02, UT-03, UT-17, UT-26 ('right-click to finish' still at main.js:198), audio-horn-no-running-check, rout-hud-next-wave.
 Owner's choice items: Fall Back button line unchanged (ui.js addCmd 'retreat', retreat(false), old tooltip); no asset deleted; docs/baseline untouched (diff stat: 15 files, none under assets or docs).
Next: wait for m2/m2E/ui/hc/xsc outputs.
Step 15: reruns at HEAD 4ba8c2e:
 m2.out (fix-main-2/repro.mjs all sections): H simMs 0; B arty row "Destroyed", cachedN 0; D selection [1]; C lost 6; toasts with " · "; F hint keeps Focus Fire; G marker held behind Help, slowT 0.5; I wet 0.84 in a flash; E report not reopened; no page errors. All as after-1.out/after-E.out.
 ui.out (fixui-check.mjs): roster 497 = top bar 497; Best 1,012; battle 2 rows fresh, 0 disabled; orcForce title "" in setup; raise box after Clear "Raise"; page errors [].
 hc.out (fixhc/check.mjs): title, welcome role, loading visibility hidden, brand, feed polite, card .nm color, 0 unnamed controls x3, aria-expanded false/true/false/false, info tip on focus: all pass. The last section (Sound then Enter) threw a Playwright timeout in page.click('#btnSound') "waiting for scheduled navigations to finish" (click action done; 2 s frames here): a harness timeout, not a page error. Re-queued that part as compl/sound.mjs (page.mouse.click) -> compl/sound.out.
 xsc.out: still running.
Next: read sound.out and xsc.out, then final report (StructuredOutput).
Step 16: last reruns at HEAD: xsc.out (start check): cache+uruk, rifle+catapult, rifle+ladder, wire+uruk stay in setup with the toast; rifle+tower, rifle+uruk start; no page errors. sound.out: after Sound click focus BODY, Enter starts the battle and the sound stays off; Help, Esc, Enter: battle, no dialog; errors []. All background jobs finished (ALLDONE, SOUNDDONE); nothing left running.
Commit messages: all 55 carry the two trailer lines and a finding id or a body naming the finding.
FINAL: 93 confirmed findings in the six areas. Fixed in this worktree: 81 (some by an earlier area's commit). Skipped as owner's choice: the Fall Back button (3 ids). On other branches: 8 (2 with leftovers). Partial here: ui-strength-duplicate, sim-fields (platoon.js:54).
Reported issues: UT-15 (owner's call decided by 24fd358, medium); ui-strength-duplicate (low); sim-fields platoon.js:54 (low); tools-enum-literals leftovers (low); lab-base-garrison-cost-doc docs line (low); css-card-span dead 13px (low); UT-11 wording (low).
Nothing was changed in the worktree by this review.
