# refix-sim: second pass over the reviewers' problems with part6-sim's commits

Worktree /home/user/hd-wt/sim, branch part6-sim, HEAD f31bf77 at start. Last golden run: notes/golden-last.txt (7 of 13 differ from the recorded golden.json, all from earlier battle-changing fixes).
Ten problems on the list. Step 1: read each in the code, and see what part6-app / part6-tools changed on the same lines (git diff cb4870c..part6-app).

## State of the other branches (read-only), 30 Nov
- part6-app 47682eb, part6-tools 37bdfd7, part6-render aa13f55; refix-app.md and refix-tools.md both end with DONE, so those heads should stand.
- `git merge-tree --write-tree --name-only part6-sim <b>` is clean for all three at f31bf77. The app agent's REG-APP-2 was "the merge with part6-sim conflicts", repaired on its side: a clean merge is something this pass must keep. Rule for me: try every change with `git merge-tree --write-tree --name-only $(git stash create) <branch>` before committing; a change that makes a conflict is not committed here but written as a patch against the merged tree for the coordinator.
- Lines part6-app changed that my list touches: config.js SUPPORT air row (desc), sim.js `this.support[k] = {...}` (it removed max:), warlord.js 'Whole horde attacking' alert (holds AP.centre). So support-dead-fields rest, support-drag-dead and X2 cannot be made here without a conflict (same finding as fix-data-tables.md:24,61).
Next: cfl-f17 doc line; tools/checks.js:95; hud strength (ui.js); then the three after-merge items as a tested patch; lanes note in docs/worklog.md; F11 facts; full checks at HEAD (keep).

## cfl-f17 (doc half): real, fixed, commit 60e7edf
- lashed.js: lashT is set when the pair is made (_findMate, lines 130 and 150); the give-up test is "at the foot, mate not within 8 m of the foot, time - lashT > MATE_WAIT". docs/engine-redesign.md:340 said "a mate that is not closing is given up after 45 s".
- Changed that one line to "a mate still not at the foot 45 s after the pair was made is given up" (line not re-wrapped: one-line diff, as 927e038). part6-tools has not touched the line; trial merge clean with app, tools, render.

## dir-weaksector-magic-16: real, fixed here, commit b4f7d0a
- tools/checks.js:95 wrote f.sector === 4 || f.sector === 5. SEC_POST / SEC_RING are exported only on part6-sim (warlord.js:31), so the tools branch cannot import them before the merge; made here.
- New import line after the LAYOUT import (three lines below the sim.js import, which part6-tools changed), with a note that it must come after sim.js. node --check ok; import('./tools/checks.js') loads; trial merge clean with all three. The deep check (reads P.postWrong) runs in the full checks pass below.
Next: hud-strength (ui.js) - establish, then try.

## Full checks pass started in the background at b4f7d0a (cpu lock): scratchpad/refix-sim/checks-b4f7d0a.txt (for checks-keep-open, the lanes failure, and the deep check after the checks.js edit)

## hud-strength-ignores-reinforcements: real, fixed here, commit 5fadd11
- Not on anyone's list: refix-app.md's nine problems do not hold it and that agent is done; part6-app ui.js:429/431/714 still read sim.initial[0]. The task allows a file outside the team's set where a listed finding cannot be fixed without it.
- Reproduced headless (scratchpad/refix-sim/hud.mjs, first-night + one Reinforce): defCombat 121, initial[0] 91 -> "121 / 91", bar 133%.
- Change (the checker's plan): sim.js, after maxAmmo (not beside _per, which part6-app rewrote): get defTotal() { return this.initial[0] + (this.stats.reinforced || 0); }. ui.js: the three readers use sim.defTotal. initial[0] itself untouched (autopilot, checks, lab and headless read it as the opening strength).
  score.js:22 NOT changed (part6-app changed that line to sim.initial[0] + st.reinforced). AFTER THE MERGE: the getter's "|| 0" can go (part6-app puts reinforced: 0 in the stats literal) and score.js:22 can read sim.defTotal.
- Page check (scratchpad/refix-sim/hudpage.js; before = git archive of b4f7d0a on 5421, after = worktree on 5422; garrison challenge, one Reinforce, 700 ticks):
  before: HUD "527 / 497", bar style 106.036%, 98 px in a 92 px track; report "Defenders lost 0 / 497". after: "527 / 527", 100%, 92 px; report "0 / 527". No page errors either run. Screenshots hud-before.png / hud-after.png looked at.
- Trial merge clean with part6-app, part6-tools, part6-render (git merge-tree on the stash commit before committing).
Next: the three after-merge items (def: 4 / ?? .def, drag: true, centre -> center): build the merged tree in scratch, make the changes there, golden, save as a patch.

## support-dead-fields (rest), support-drag-dead, X2: real; NOT committed on part6-sim (each would break the clean merge); made and tested on the merged tree, saved as patches
- Why not here: part6-app changed the three lines these touch (config.js air row desc; sim.js this.support[k] line, where it dropped max:; warlord.js 'Whole horde attacking', which holds AP.centre). A commit here gives a conflict on each; the other rows of SUPPORT are adjacent to the air row and go into the same conflict; the rename cannot leave one reader behind (AP.centre undefined -> alert pinned at y undefined, nothing catches it). The app agent's REG-APP-2 was to make the merge with this branch clean again; I keep it clean.
- Trial merge of all four heads (sim 5fadd11, app 47682eb, tools 37bdfd7, render aa13f55; git merge-tree + commit-tree, no ref made): tree dddb62f, exported to scratchpad/refix-sim/merged (a scratch git repo: 282471c = the merged tree, then commits A, B, C) and scratchpad/refix-sim/merged0 (the merged tree untouched). node --check passes on every src and tools .js of the merged tree.
- Patches, each `git apply --check` clean alone against the merged tree (apply from the repository root with `git apply <file>`):
  scratchpad/refix-sim/after-merge-A-support-def-drag.patch  sim.js: `left: this.opt.support[k]` (no `?? SUPPORT[k].def`); config.js: `def: 4` off the four SUPPORT rows, `drag: true` off the air row, comment says the uses come from `support` in DEFAULT_OPTIONS. Readers: grep `\.def\b` -> none left in src (tools/lab.js e.def is its own); `\.drag\b` -> app.drag and fx.js's particle array only.
  scratchpad/refix-sim/after-merge-B-centre-center.patch     layout.js key and its doc line, director.js x2, warlord.js x5: AP.centre -> AP.center. No other reader (grep src, tools/*.js, index.html; tools/assets/prop.js `recipe.prop.centre` is a recipe key of the asset JSONs, another thing, left).
  scratchpad/refix-sim/after-merge-C-deftotal-tidy.patch     my own follow-up to the HUD fix: getter without `|| 0` (the merged stats literal has reinforced: 0), score.js:22 `const all = sim.defTotal;`.
- Checked on merged (patched) against merged0: scratchpad/refix-sim/alerts.mjs garrison 500 s: 29 alerts, texts and places identical line for line (alerts-merged0.txt / alerts-merged.txt), the valley-middle ones at y 480, none without a finite place, hash 2ddc4cee both; sim.support tables identical in challenge and sandbox (left 4 each). maplint 8 of 8. hud.mjs: defTotal 91 before any call (no NaN), 121 after a Reinforce.
- STILL TO DO: full golden on merged (patched) when the cpu lock is free -> scratchpad/refix-sim/golden-merged-patched.txt; must equal this branch's own golden line for line.
Next (while the checks run holds the cpu lock): director/company load order, F11 facts, lanes heap, worklog entry.

## The coordinator's branch (found while looking at docs/worklog.md)
- claude/optimistic-keller-wghi42 (bb8124c) already holds part6-app 47682eb, part6-tools 37bdfd7 and part6-render aa13f55; part6-sim is the last to merge. Its worklog Next 0.7 lists "left for after the sim merge": checks.js:95 sector names, SUPPORT drag/def, centre -> center, ui.js HUD strength, the MATE_WAIT doc text. Three of those are now commits here (60e7edf, b4f7d0a, 5fadd11); the other three are the patches A and B.
- From here on every trial merge is against that branch: git merge-tree --write-tree --name-only <tree> claude/optimistic-keller-wghi42. At 5fadd11: clean (tree 93a3fd3), exported to scratchpad/refix-sim/co; its src is identical to my four-way trial merge; patches A, B, C apply to it (applied there now: co = merge + A + B + C, for the golden run).

## director-company-not-loadable-first: real, no change (as the reviewer says)
- node -e "import('./src/sim/X.js')": director, company, warlord, platoon, lashed, engines, posts throw "Cannot access 'XMethods' before initialization"; morale, flow, support load alone. At cb4870c director and company loaded alone (scratchpad/refix-sim/base).
- Importers in the merged tree: sim.js and its own sub-modules, and now tools/checks.js line 17 (my b4f7d0a: SEC_POST, SEC_RING from warlord.js), which comes after the sim.js import and says so in its comment; import('./tools/checks.js') loads and the full checks run below went through it. The lasting cure (shared constants in a leaf module) is a refactor across sim.js's exports and the tools' imports; not made.

## checks-lanes-room-fails-after-reroll: real; recorded, commit 56f0c56
- Full checks at b4f7d0a: "FAIL lanes: room for everyone: most standing defenders in one 2 m cell: 6 (limit 5)".
- scratchpad/refix-sim/room.mjs (garrison seed 2, stand-in, as checks.js plays it): win at 1200 s, 121/497 left, most in a cell 6 at t=1018, (952,633) el 1: one rifleman of g51, five of g53.
- scratchpad/refix-sim/room2.mjs: both platoons are AUTO, on task 3 (gone back for ammo), their last moves their own (t=769 and 785, auto=true), standing 164-169 m short. The six last from 1018 to 1020 s only: stats.reformed goes 1 -> 2 and both platoons move again at 1021 / 1035. So the stranded-platoon rule did fire here; the reviewer's "re-forms only after its own move, not after an order" is true of the code (gMoveT > 0) but is not what this instance shows. It is a 2 s transient across a limit the check sat on.
- Nothing taken out of f31bf77. Recorded as item 4 of Next in docs/worklog.md (the Part 6 entry at the end of the file is the coordinator's and it appends there: an append here would conflict; item 4 merges clean with bb8124c, checked). What to do with the check or the limit: owner.
Next: F11 experiment (running: scratchpad/refix-sim/f11.txt), rest of the checks run (keep), golden on this branch and on co, smoke + uicheck + maplint.

## F11 (a97d2a6, _towerUnload names its company Uruk-hai): established; kept; for the owner to know
- Readers of gType: company.js (_assignAims, _companyThink, the march loop: all only for a group in ranks, gForm != 0, or in a force's list), warlord.js 244/259/261/607 (a force's groups), and warlord.js _wlShields (every attacker group): `on = gType === uruk && outside && gState < 2 && gOrder !== BACK && ((d > 45 && d < at) || (seen > 30 && seen < at - 30))`. Nothing outside src/sim reads it (tools/checks.js:407 sets it).
- The tower company comes from newGroup: gForm 0, no force. So `seen` is never set for it (gSeenT is written only in _companyAim, which runs for groups in ranks): the only way to a shield lock is its centroid more than 45 m from every wall foot AND west of wallJoin.x + 12. On the walk or just behind the wall that cannot be (d small). The band holds 146 non-cliff 4 m cells that far from a foot, all inside the Hornburg (e.g. (956-968, 678)): a tower company that has got into the court could lock shields there, as any Uruk-hai company standing there does, and as the companies of _towerSpill (engines.js:136, at base) and of a destroyed tower (430e885) can.
- Measured (scratchpad/refix-sim/f11.mjs, f11b.mjs: each battle twice, as at HEAD and with the company's type put back to 0 after every _towerUnload): 10 battles. A tower let its company out in 4 (garrison seed 2 no orders: 1 company; first-night's garrison against generated hordes of 8,000 / 12,000 / 10,000: 1, 2, 2 companies, 92 / 188 / 294 looks at a living tower company): shields locked in 0 looks, and every hash is the same with and without the type. In the six others no tower reached the wall.
- So: neutral wherever I could make it run; the feared lock on the wall walk does not happen; kept. It was decided by F11's checker against the caution of sim-tower-survivors-exempt-group's checker ("leave unless the owner wants it"): to be named to the owner. To undo: sim.js _towerUnload, drop `this.gType[this.target[i]] = U.uruk;`.
Next: wait for the checks run (keep, deep, door, layout), then golden on this branch -> notes/golden-refix-sim-1.txt and on scratchpad/refix-sim/co, then smoke, uicheck, maplint.

## checks-keep-open: real (keep reads OPEN, as it has since the first battle-changing fix); nothing to change; numbers for the owner
- Full `node tools/checks.js` at b4f7d0a (sim code = f31bf77 + the checks.js constant names; 29 min 47 s under the cpu lock): scratchpad/refix-sim/checks-b4f7d0a.txt: "23 of 25 passed: failed lanes: room for everyone; known and open: keep", exit 1. catapults PASS (0%, 38%, 36%, 0%, 25%, 4%, 25%), stuck PASS (longest 50 s), alerts PASS (6), deep PASS (0 looks with a force sent for the postern while the wall was manned: the line edited in b4f7d0a).
- keep at this head: First Night fell back 3/3 99% left, held 3/3 78% · Hornburg Garrison 0/3 0%, held 3/3 24% · Three Hundred 0/3 0%, held 2/3 27% · Escalade 2/3 12%, held 3/3 99% · Siege Train 3/3 72%, held 3/3 34% (FREE) · Flood 1/3 0%, held 1/3 0%.
  At base (scratchpad/base/checks.txt): First Night 3/3 95% / 3/3 70% · Garrison 1/3 0% / 3/3 44% · Three Hundred 0/3 / 1/3 0% · Escalade 3/3 87% / 3/3 82% · Siege Train 2/3 88% / 3/3 58% · Flood 1/3 0% / 3/3 40%.
- Attribution without a bisect: the first full pass after the base was taken at c042db4 alone, the branch's first battle-changing commit (scratchpad/fsm/checks-after-move.txt, fix-sim-setup-move.md:77): keep already OPEN there (Siege Train fell back 3/3 96% against 69% holding, FREE; First Night FREE too). Every recorded run since has the Siege Train FREE (82/55 at 3c20d5b, 72/34 now). At base it passed only because the Siege Train's fall-back lost one night of three, which docs/worklog.md's Part 5 entry itself calls bimodal and "as accepted", and Next item 2 lists as open by the owner's wish. So: one night of three re-rolled by the first fix that moved battles; no defect.
- Seen in the same lines, for the coordinator's matrix step: holding the wall on The Flood went 3/3 40% -> 1/3 0% and on the Hornburg Garrison 44% -> 24% left over the three nights the keep check plays (the sum of the earlier agents' battle-changing fixes, each recorded in its commit).

## Rule 7 so far (HEAD 56f0c56)
- maplint: 8 of 8 passed (scratchpad/refix-sim/maplint.txt).
- smoke.js on 5420: {"started":true,"t":120.3,"def":501,"orc":16871}, no page errors, exit 0 (scratchpad/refix-sim/smoke.txt). scratchpad/smoke-sim/2-setup.png and 3-battle.png looked at: setup with roster, map labels, waves; battle at 02:00, "Defenders 497 / 497" with a full bar, shield walls and fires on the field. Sane.
- running: golden on this branch -> notes/golden-refix-sim-1.txt, then on scratchpad/refix-sim/co (merge with bb8124c + patches A, B, C) -> scratchpad/refix-sim/golden-co-patched.txt; uicheck -> scratchpad/refix-sim/uicheck.txt.

## Final checks (HEAD 56f0c56, worktree clean)
- Golden on this branch (notes/golden-refix-sim-1.txt): identical line for line to notes/golden-last.txt as it stood (7 of 13 differ from the recorded golden.json, the earlier agents' battle fixes; my four commits move nothing). golden-last.txt overwritten with it.
- Golden on scratchpad/refix-sim/co (this branch merged into bb8124c, plus patches A, B, C): scratchpad/refix-sim/golden-co-patched.txt: the seven battle lines carry the same "now" hashes as this branch's run; the two fortress mesh lines differ as the coordinator's worklog says they do on the merged tree (render team's 7d58142, cf05af1). So the three patches are neutral.
- headless first-night --max 300 --policy auto --verify: "deterministic: hash 96a7c00f reproduced".
- uicheck: 9 PASS, 0 FAIL, "no errors on the page: none", exit 0 (scratchpad/refix-sim/uicheck.txt). smoke and maplint above.
- Trial merge of HEAD with bb8124c, part6-app, part6-tools, part6-render: all clean.
## DONE. Commits: 60e7edf (cfl-f17 doc), b4f7d0a (checks.js sector names), 5fadd11 (HUD strength), 56f0c56 (worklog: room check). Not committed, patches ready for after the merge: scratchpad/refix-sim/after-merge-A-support-def-drag.patch, after-merge-B-centre-center.patch, after-merge-C-deftotal-tidy.patch. No change: director/company load order, F11, keep. Final answer through StructuredOutput.
- The coordinator's branch moved to 3234097 while I worked: merge of HEAD with it still clean (tree 5c9faf80346f110de4c672b8f182b2a3c19fc939), and the three patches still apply to it (scratchpad/refix-sim/co2).
