# refix-app: repairs to part6-app after the two reviews (worktree /home/user/hd-wt/app, branch part6-app)

Start: HEAD 4ba8c2e. Nine problems on the list: REG-APP-1, REG-APP-2, UT-15, ui-strength-duplicate-and-stale-comment,
sim-fields-for-consumers-unread, tools-enum-literals, lab-base-garrison-cost-doc, css-card-span-dims-unit-name, UT-11.
Plan: read review-app-regressions.md and review-app-completeness.md, then take each in turn.

## REG-APP-1 (src/ui/ui.js bindTip): real, fixed, commit 18807f3
- Before (scratchpad/refix-app/chk.mjs on 5341 -> refix-app/before.json, HEAD 4ba8c2e): hover Losses -> tip; mouse down+up -> tip null with :hover still on the button; +4 px -> null. Reproduced.
- Change: focus listener shows only if node.matches(':focus-visible'); blur listener hides only if !node.matches(':hover'). mouseenter/mouseleave as before.
- After-run comes with the other page fixes (one browser run): see below.
Also read: REG-APP-2 conflicts reproduced with `git merge-tree --write-tree part6-app part6-sim` (director.js doc + next: line; sim.js wallReach vs DOOR_COST).
 platoon.js:54 deletion trial (git merge-file with part6-sim's file): CONFLICT with the sim branch's rewritten `this.parties` line -> will be skipped (for the merge).
Next: UT-15 (ui.js HELP 'enemy' label back to 'Enemy'), UT-11 (Victory row), css .card b font-size, then strengthOf (config/ui/main/sim/scenarios + full golden), then REG-APP-2 (move wallReach below KDIR, take part6-sim's waveInfo text; full golden; merge-tree).

## UT-15, UT-11, css-card-span: real, fixed. Commits (newest first):
b0387a8 ".card b" loses its font-size: every child sets its own (the n
3b601f3 Help's Victory row says "rout" once: "Hold until dawn, or rout
af9680c Help's fourth tab is "Enemy" again: the owner's text pass name
- UT-15: 2270deb's message says 'Help's "Tactics" tab is "Enemy"'; verify-xcut-uitext.md:29 UNCERTAIN (owner's call). ui.js HELP: ['enemy', 'Enemy', ...] again. FOR THE OWNER: Help tab "Enemy" or "Attackers" (Attackers fits: 88 px tab in a 626 px bar).
- UT-11: ui.js Help > Basics > Victory = 'Hold until dawn, or rout the horde: wear its bar down to the white mark.' No other reader (grep src tools index.html README docs).
- css: ".card b" font-size: 13px removed (css/style.css). .card is a button with font: inherit -> 13px.
- Page check after all four (refix-app/chk.mjs on 5341 -> refix-app/after.json; diff with before.json):
  cmd.afterClick null -> tip shown; afterMove4px null -> shown; afterLeave null (both); keyboard: Tab onto Losses shows the tip, Tab away hides it (both); inspector "?" Tab shows / Tab away hides / hover shows / mouse click keeps / leave hides (both).
  help.tabs "Attackers:88" -> "Enemy:71", bar 626, no overflow; Victory row 36.4 px = 2 lines of 18.2 (both).
  card: b still computes 13px; heights 58,58,58,58,72,58,... and the b rows' heights identical before and after. errors [].
Next: strengthOf (config.js export; ui.js, main.js, sim.js _per, scenarios.js waveSummary) + full golden; then REG-APP-2.

## ui-strength-duplicate-and-stale-comment: real (4 copies: ui.js strength, main.js startBattle, sim.js _per, scenarios.js waveSummary), fixed, commit a219a2a
- config.js: export const strengthOf after the UNITS.forEach block. ui.js: local strength gone, two uses -> strengthOf. main.js startBattle: strengthOf(ud(g)) > 0.
  sim.js: _per(d) { return strengthOf(d); } (method kept: director.js, warlord.js, tools/checks.js, tools/maplint.js call it). scenarios.js waveSummary: crews ? strengthOf(d) : 1 + (d.carry || 0).
- Full golden (refix-app/golden-strength.txt): all 13 identical. refix-app/ws.mjs: 93 values (every unit; every preset's wave sizes, challenge and sandbox, crews on and off) against the old formula: 0 differ.
- Merge trial after it: see the merge-tree lines in the next entry.
Next: REG-APP-2 (sim.js: wallReach below KDIR; director.js: part6-sim's doc lines and next: line), full golden, merge-tree with all three branches.

## REG-APP-2: real, repaired on this branch, commit 47682eb
- While I worked part6-sim moved to 36deac9, which adds SHIELD_PACE, NIGHT to sim.js's config import line: my strengthOf commit a219a2a (which added strengthOf to that line) made a THIRD conflict. Trial: git merge-file per file (scratchpad/refix-app/*.merged.mjs).
- Change: director.js waveInfo: doc lines and the next: line are part6-sim's text (function now byte-identical to part6-sim's; next.name is back, nothing reads it).
  sim.js: wallReach's two lines moved below KDIR (the sim branch adds DOOR_COST after WIRE_COST); strengthOf imported on its own line after the LAYOUT import, line 5 back as at base.
- Full golden (refix-app/golden-merge.txt): all 13 identical.
- git merge-tree --write-tree part6-app <b>: part6-sim (36deac9) clean -> tree 17a5f51; part6-tools (37bdfd7) clean; part6-render (aa13f55) clean.
- Merged app+sim tree exported to refix-app/merged: node --check on every src and tools .js passes; no startDef, pinnedDef, support max, waveInfo eta/lullS in it; platoon.js:51 still zeroes autoMoves/ladderParties (see below).
- Running in the background (cpu lock): full golden on refix-app/simtree (part6-sim 36deac9) -> refix-app/golden-simtree.txt, then on refix-app/merged -> refix-app/golden-merged.txt. The two outputs must be the same line for line (the app branch moves no battle).
- NOTE for the merge: part6-sim is still being committed to; if it touches these lines again the trial must be repeated. After the merge the two config imports in sim.js can be folded into one line.

## Skips
- sim-fields-for-consumers-unread (platoon.js:54): real, SKIPPED here. Deleting the line conflicts with part6-sim's rewritten this.parties line (git merge-file trial rc=1, refix-app/pl.merged.js). For the merge: delete "this.stats.autoMoves = 0; this.stats.ladderParties = 0;" in _initPlatoons (merged platoon.js:51), full golden.
- tools-enum-literals: real on part6-tools 37bdfd7 (tools/checks.js:129 role !== 1, :170 >= 4; import line 14 has no R, line 13 no CAP). SKIPPED: tools team's file, CAP exported only on part6-sim. After the merge.
- lab-base-garrison-cost-doc: real on part6-tools 37bdfd7 (docs/engine-redesign.md:54 "1,470 pt"). SKIPPED: tools team's file in the tools worktree; not in this worktree's remit.
Next: smoke.js (5340), look at screenshots, uicheck, read the two golden outputs, StructuredOutput.

## Checks after the last commit (HEAD 47682eb)
- Golden on the merged app+sim tree (refix-app/golden-merged.txt) equals the golden on part6-sim's own tree at 36deac9 (refix-app/golden-simtree.txt) line for line:
  6 map/mesh lines same, 7 battle lines DIFFERENT from the baseline in both, with the same "now" hashes (the sim branch's own changes; the app branch adds none).
- smoke.js (5340, 7 min 24 s): {"started":true,"t":120.2,"def":501,"orc":16766}, "no page errors", rc 0 (refix-app/smoke.txt). Screenshots scratchpad/smoke-app/2-setup.png and 3-battle.png looked at: setup with cards, coach and map labels; battle at 02:00 with the command bar. Sane.
  refix-app/after-help.png: tabs Basics Controls Tips Enemy; Victory row on two lines.
- uicheck: started (browser lock) -> refix-app/uicheck.txt. Then StructuredOutput.

## uicheck at HEAD 47682eb: 9 PASS, 0 FAIL, "no errors on the page: none", rc 0 (refix-app/uicheck.txt).
## DONE. Commits: 18807f3 (REG-APP-1), af9680c (UT-15), 3b601f3 (UT-11), b0387a8 (css), a219a2a (strengthOf), 47682eb (REG-APP-2). Skipped: platoon.js:54, tools-enum-literals, lab-base-garrison-cost-doc (other branches / merge). Worktree clean. Final answer through StructuredOutput.
