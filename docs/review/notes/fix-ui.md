# fix-ui: fixes for the area "ui" (worktree /home/user/hd-wt/app, branch part6-app)

Step 1. Read the git log cb4870c..HEAD (18 earlier commits, main-1/main-2 fixes) and the list
(`node .../scratchpad/fixlist.js ui`, 16 confirmed findings; copy at scratchpad/fixlist-ui.txt).
Earlier commit 6c751ce ("artillery counts refreshed on the HUD tick") may already cover
ui-arty-panel-summary-not-refreshed: check in ui.js before touching it.
Memory note read: feedback_ui_text_principles.md (agrees with CLAUDE.md's UI text conventions).
Next: read src/ui/ui.js, take the findings in list order.

## Thread 2 (carry-on)
Earlier thread stopped after reading ui.js; no commits of its own, working copy clean (18 earlier-stage commits).
Taking the 16 findings in list order now.
- ui-arty-rows-stale-across-battles: ui.js refreshArty now rebuilds when sim.arty (array identity, one per Sim) changes; artyKey removed. node --check ok. Committed.
- ui-arty-panel-summary-not-refreshed: already fixed by earlier commit 6c751ce (main.js HUD tick calls sim.updateArtillery() before ui.updateHud()). No change; report as fixed by 6c751ce.
- ui-fallback-button-ignores-selection: checker plan is text-only (owner's choice on behavior). Doing the tooltip reword.
  Decision: SKIPPED. The task names "the Fall Back button versus its tooltip" as an owner's choice. Proposed text if the owner keeps the button as general retreat: 'Infantry outside the Hornburg retreat into it. With troops selected, <b>R</b> sends only them; <b>Shift+R</b> or this button sends everyone.'
- report-wall-breaches-counts-gate: next (score.js + ui.js showEnd).
- report-wall-breaches-counts-gate: score.js (wallBr from sim.segs wall kind) and ui.js showEnd row. Committed f8b46a7.
- score-mmss-unpadded: score.js mmss pads minutes. Committed 82d953a.
  Full golden running on 82d953a (output scratchpad/golden-ui-1.txt).
- ui-roster-total-counts-caches: ui.js refreshRoster total skips C.CACHE. 3740886.
- ui-raise-box-stale: ui.js hordeSize()/raiseCur; refreshRoster re-renders palette when size moved (ORC tab, sandbox). 5b328ad.
- ui-roster-count-unclamped: clamp 0..60000 with Math.round. 27fc510.
- ui-orcforce-title-stale-in-setup: setup branch clears orcForce.title. a17a9ef.
- ui-best-score-not-fmt: fmt(b.score). 6203ca0.
Next: ui-text-vocabulary, ui-help-hardcoded-supply-radius, ui-arty-range-rule-duplicated, ui-strength-duplicate, ui-addcmd-title, audio-incoming.
- Full golden on 82d953a (score.js changes): all 13 identical.
- ui-text-vocabulary: 24fd358 (flees->routs, break it down->breach it, falls->is lost, help tab Enemy->Attackers (key kept), Rounds fired->Shots fired, support-cost tooltip = desc only).
- ui-help-hardcoded-supply-radius: 4d0a225.
- ui-arty-range-rule-duplicated: a5ebdd4 (reachOf(...).text.toLowerCase()).
- ui-addcmd-title-param-redundant: committed (7 call sites).
- audio-incoming-def-unused: deleted line (grep showed no caller; weapon snd values checked). Committed.
Next: ui-strength-duplicate-and-stale-comment (config.js strengthOf + ui.js + sim.js _per + scenarios.js), then full golden, then browser checks.
- ui-strength-duplicate-and-stale-comment: PARTLY. 430e844 fixes the stale comment in ui.js only. Sharing strengthOf would change code in sim.js/scenarios.js (outside text/dead-names remit); left for later.
Next: smoke.js + uicheck.js, then a Playwright check of arty rows across two battles and the raise box.
- smoke.js: "no page errors"; screenshots 2-setup.png and 3-battle.png look sane (command bar labels fit).
- uicheck.js running (background task bw84k35hq). Then: scratchpad/fixui-check.mjs <worktree> 5341 (trimmed copy of the checker's /tmp/verify-ui-Np48/ui.mjs: E roster total, H best score, B arty rows across battles, G orcForce title, F raise box after Clear).
- uicheck.js: exit 0, all PASS, "no errors on the page".
- fixui-check.mjs (after): roster Defenders 497 = top bar 497; "Best 1,012 ★"; battle 2 rows fresh (5 guns, 0 disabled buttons) after battery 0 destroyed in battle 1; rows show "60–650 m" / "map-wide"; orcForce title "" in setup; raise box after Clear reads "Fills the valley..." with "Raise". No page errors.
DONE: all findings handled; only the structured report remains.
