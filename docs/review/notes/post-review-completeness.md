# post-review-completeness (lens: completeness; review only, no edits in /home/user/hd-wt/post)

Step 1. Read `git log --stat 16ae7c5..HEAD` in /home/user/hd-wt/post: 20+ commits, HEAD 40ad766. Worktree clean at start.
Next: read post-leftovers.md and post-repair.md, then each commit's diff against its item.

## Step 2: read both agents' notes, the whole diff 16ae7c5..40ad766 (25 commits), and the open lists (scratchpad/open-items.json, open-sim/tools/apprender.json)
- Leftovers agent: 11 items, 9 commits (30dff5b..a0c8bff). Repair agent: 22 audit problems, 16 commits (174cc73..40ad766); not made: claude-md-main-js-text-clause, worklog-lab-worth-not-recorded.
- Open-list spot checks on the post tree (grep): engine-redesign.md:54 reads 1,430 (lab-base-garrison-cost-doc done); warlord.js has no travel(); ui.js HUD and report use sim.defTotal; sectors have no long name; CLAUDE.md has one "Working in sessions" section; config.js has no spr; checks.js samples on tick % 100. All done.
Next: full text of each audit problem (post-audit-*.md, post-docs-truth.md, post-seams.md), then each commit against its item, running the check the item names.

## Step 3 (second thread, resumed after the first was stopped): worktree clean, HEAD 40ad766, 25 commits on 16ae7c5. Read post-repair.md in full.
Next: post-leftovers.md, then each commit's diff against its item.

## Step 4: every commit's diff read (src, tools, docs, README, css; assets by stat). Findings so far
- All 21 audit problems: made (16 commits of the repair agent; support-refused by the leftovers agent 6a1c76c) except claude-md-main-js-text-clause (CLAUDE.md: owner's instruction file, agents may not change it; clause facts verified: main.js:305/1415/1538 banners, STANCES main.js:383) and worklog-lab-worth-not-recorded (docs/worklog.md is the coordinator's). Both left for allowed reasons; give the text in the summary.
- focus-reach 3ad3d55: `c` (sim.js ~1489) and eg defined before use at 1499; same expression as range at 1529. Commit message has the captains hunter battle before/after (11/23 lost -> 18/23 won). Golden unmoved (golden-post-repair-1 identical). Battle moved outside golden: report.
- mg 40ad766: the rebuild replaces the two shipped mg files (content-hashed names); no reader of the old names left outside docs/review. Within its item, flagged for the owner by the agent.
- assets 7708737: app.assetsReady only awaited (main.js:1523, tools/shots.js:98); return value unused, so no behavior change.
- README 384329d: line 106 reflow left a short line ("surprise. A force steps off together, with slow engines given a" ) - cosmetic.
- main.js:1061 Losses overlay uses sim.initial[1], ui.js report now sim.initial[ORC]: same rule, literal 1 vs ORC (small, safe).
- Sweep: TODO/FIXME/XXX in src tools: none (only binary matches). git status: clean.
- British identifiers: app.keepCentre (src/main.js:1526, src/render/perf.js:117) still there; the leftovers agent's `grep -rn centre src` was case-sensitive and missed it. Small and safe rename to keepCenter. tools/assets: colour/colourOf/writeSource colour param/colour.jpg file names (source.js, import.js, build.js, prop.js S.colour), simplify.js neighbours: tied to stored file names colour.jpg in tools/assets/src/*/ - leave or rename identifiers only. Concept prompts (armour, grey): inputs already sent, leave. docs/progress/*/checks.txt "centre", "armour": recorded outputs, leave.
Next: check remaining text items (README line 80 "relief", "flee"), docs-10 layout claim, CSS item side effects; then write the StructuredOutput.

## Step 5: remaining checks
- docs-10 da56d8b: layout.js comment fixed, but src/map.js:363 still says "the search starts where troops muster in the outer court (posts.court)": the same stale claim (the muster point is courtMuster; posts.court only seeds the court flood fill). Comment-only fix, small and safe (map.js is in golden's map hash only through values, not comments).
- 72f9d53 CSS: under 1480 px #grpbar goes to bottom 330 px and the minimap to 136 px; #leftHud (artillery panel, z 4, top 66, 283 px tall, 339 at <=1100) now lies over the lifted minimap (89 px at 1024x640, 29 at 1100x700, per post-repair.md) and by arithmetic over the control groups bar (grpbar bottom edge at vh-330: 310 at 640 high, 370 at 700, against leftHud bottom 405 at <=1100): new overlap in short windows while the artillery panel is open; the agent noted the minimap part in its notes, not in the commit, and did not measure grpbar.
- Remaining numeric gState tests in src (company.js:414, sim.js:1453, warlord.js:259/495/608/650, engines.js:67): beyond tools-enum-literals; optional, neutral.
- docs-5 c130fa5 wording checked against Sim.hash() (sim.js:2165): tick, counts, defCombat, living units' index/x/y/hp. Correct.
- All 25 commits carry the two trailer lines.
Next: StructuredOutput.
