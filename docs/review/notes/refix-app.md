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
