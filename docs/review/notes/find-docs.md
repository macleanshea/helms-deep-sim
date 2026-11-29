# find-docs: README.md / CLAUDE.md against the code; docs/*.md for dead references; British spellings

Read-only review. Nothing in the repository was changed. No golden --update run.

## Covered so far (read in full)
- README.md (404 lines), CLAUDE.md (116), docs/roadmap.md (561), docs/worklog.md (111); docs/engine-redesign.md only
  scanned for code spans (files, commands, flags, function names).
- Code read to check claims: src/config.js, src/scenarios.js, src/score.js, src/render/perf.js, src/render/assets.js,
  src/main.js (1-135, 134-225, 225-434, 434-690, 1300-1506), src/render/renderer.js (1-110, 615-632),
  src/ui/ui.js (1-140, 300-350, 470-726), src/sim/support.js (1-140), tools/headless.js, matrix.js, golden.js, lab.js,
  plot.js, shots.js, autopilot.js, checks.js (1-30, 340-452), index.html, server.js, sw.js, vercel.json, package.json.

## README claims CHECKED AND CORRECT (do not re-check)
- Scenario table: all six rows match scenarios.js PRESETS (sizes, waves, budgets 2700/3800/4200, dawn 600/1200/900/720/900/900).
- Support costs 4/6/4/4 CP, gunships 40 s (support.js:157), re-arm 60 m (SUPPLY_R), sandbox 4 uses each.
- Every hotkey in the Battle table and the Camera/Setup paragraphs matches main.js:642-684 and 1326-1337.
- Level-of-detail table: recomputed from renderer.js lod() and main.js GFX: Low 1.41/3.57/9.0, Medium 1.22/2.54/5.25,
  High 1.10/1.90/3.3, Ultra 0.95/1.53/2.48. Matches the README. 2.5 M triangle budget = perf.js UNIT_TRI_BUDGET.
- Auto quality: 1/3 of frames slow, about 50 fps (20.5 ms), 20 clean s, 60 s back-off doubling: main.js:1301-1320.
- ?perf, ?bench, ?q=low|medium|high, ?assets=0 all exist (main.js:1466-1506). F2 and backquote toggle perf.
- Rules: 30 m (posts.js REACH2), 75 degrees (ARC2), six charges (sim.js:1324 GATE_HP / 6), postern one charge
  (2600 > POSTERN_HP 1300), towers carry 50, lull up to 60 s early (director.js EARLY), remnant at 1/4 (platoon.js:359).
- npm scripts and every tool flag in the README code blocks exist. lab --list gives 1,320. 16 materials (LAYERS).
- Port 5173 (server.js). golden.json path. headless --verify works (ran first-night 120 s: reproduced).

## FINDINGS HELD (full)
F1 doc, high confidence. README.md:280-283 "The Uruk-hai are drawn from a model made outside the game ... Everything
   else still uses the built-in models". assets/game/manifest.json lists 25 units (every soldier, vehicle, siege engine,
   aircraft, the ladder), 3 props (horn, hallfront, gatehorse) and 1 texture (patina). Also README.md:298-299 "most units
   are generated in code". Fix: rewrite the paragraph: all units come from packs; built-in models are the fallback
   (?assets=0 or a failed load). No golden change.
F2 doc + tool debt, high. README.md:393 "(`-- --compare docs/baseline/shots`)" and roadmap.md:146, 540
   "`docs/baseline/shots/` holds JPEGs". The directory does not exist and never did in git history (git log --all empty).
   tools/shots.js:174-175: a view with no reference prints "(no reference)" and `continue`s without adding to `fails`, so
   comparing against a missing directory ends "identical", exit 0. Fix: README example to a directory the reader shoots
   first (as roadmap.md:537 does with /tmp/before); in shots.js fail when the reference directory is missing or a view
   has no reference. No golden change.
F3 doc, medium-high. README.md:363-368 "Falling back at once": "loses Medium two nights in three and wins Hard with
   only a twentieth of the garrison left. Easy is still won ... so `npm run checks` still reports this as OPEN."
   This is the old check. tools/checks.js:353-388 now compares falling back with holding the wall (free = wins 3/3, at
   least as often, 25 points more left); docs/worklog.md:105 "Checks: 25 of 25. Keep passes only because the Siege Train
   fall-back lost one night"; worklog Next item 2 says the Siege Train fall-back is the open case. README never mentions
   lashed ladders (src/sim/lashed.js; help text ui.js:566). Fix: rewrite the paragraph from worklog part 4/5 and add a
   "Lashed ladders" rule. No golden change.
F4 debt, high. CLAUDE.md has two sections on the same subject: "## Session continuity" (lines 3-17) and "## Working in
   sessions: keep the work recoverable" (lines 100-116). They disagree: (a) where the log lives: "The PR description
   holds a running record" v "`docs/worklog.md` on the branch ..., with the pull request description kept in step";
   (b) what a new session reads first: "read the PR log first" v "reads `docs/worklog.md` first and starts from that
   list"; (c) log contents: "the goal, what has been done, what was tried and dropped and why, decisions made, open
   questions, and the exact next steps" v "what was done, what was measured, what is broken, and the decisions made";
   (d) only the second allows "A commit that leaves a check failing is fine if the log says so" and requires the "Next"
   list at the top. Fix: one section; keep docs/worklog.md + Next list as the log (docs/worklog.md:3-5 already says so),
   fold in "draft PR", "tried and dropped", "open questions".
F5 doc, medium. CLAUDE.md "Where the text lives" is incomplete, not wrong: missing the result reason shown as the
   report's subtitle (sim.js _finish -> ui.js:699), battery labels (sim.js:2014), sector names (sim.js:157),
   src/render/perf.js overlay text. To verify: _finish reasons.
F6 debt (ui.js, outside my area, seen while checking R / Shift+R), medium. ui.js:325 Fall Back button tooltip:
   "With troops selected, only they retreat; <b>Shift+R</b> always sends everyone." but its click handler is
   `() => app.retreat(false)`, which always sends everyone (main.js:348-360). The R key passes `!e.shiftKey`.
   History: 2691a18 wrote "With troops selected, <b>R</b> pulls back only those"; the text rewrite 2270deb dropped "R".
   Fix: `() => app.retreat(true)` (selected if any, else everyone, same as the key), or put "R" back in the tooltip.
F7 debt, high. tools/matrix.js:4 example "--presets recon,garrison": no preset "recon" (headless.js:23 throws).
F8 debt, high. tools/lab.js:58 comment "// 1,470 pts" and :212 printed heading "a balanced 1,510 pt garrison": BASE
   costs 600+180+150+120+120+180+80 = 1,430 at today's costs. :18 "scale ... against six times their number": code
   (:78) is 1.5 x their cost in threat points = 5 x for riflemen, 15 x for machine gunners. Fix: compute from BASE.
F9 debt, medium-high. tools/golden.js:9 "each challenge with and without the stand-in commander": BATTLES (:23-28) has
   only first-night, garrison, three-hundred and benchmark; the three Build challenges are not pinned (worklog.md:78
   confirms "no golden battle uses that garrison"). Fix the comment; adding battles needs --update (owner's call).
F10 dead assets, medium. Never referenced by src, css, index.html or tools: assets/support/{air,gunship,reinforce,
   supply}.webp (1.1 MB), assets/splash/loading-source.webp (449 KB). Deployed (not in .vercelignore).
F11 American English, prose only: tools/assets/patina.py:8-9 "levelled", "mid grey" (twice); tools/assets/texture.py:2
   "colour texture", :4 and :13 "[colours]", :50 "colours". Recorded outputs: docs/baseline/checks.txt:33,38 and
   docs/progress/{m5-map,fortress-rules}/checks.txt:33,38 "1 centre", "forward armour". Prompt files: 38 of 44
   tools/assets/concepts/*.txt (armour, grey, metres, catalogue, matt): inputs already sent to the image model; leave.
   Identifiers (excluded by the brief, listed for the record): LAYOUT.approach.centre (layout.js:97, 7 uses),
   app.keepCentre (main.js:1487, perf.js:117), armour() (models/horde.js:52), tyre (vehicles.js:14), neighbours
   (tools/assets/simplify.js:72), colour / colourOf / colour.jpg (tools/assets), recipe key "centre" (prop.js:46).
   README.md, CLAUDE.md, docs/roadmap.md, engine-redesign.md, worklog.md, css, index.html: clean.

## Ruled out
- roadmap src/sim/extract.js, host.js, worker.js, src/render/anim.js, ?worker=0, ?shadows=: named as work to come.
- engine-redesign `_wlStagger`: the doc itself says "removed". All other named functions exist.
- "fast-forwards", css "forwards": not British spellings.
- ?hdr=0 (renderer.js:78) and ?sw=0 (main.js:1482) exist but are not in the README: omission only.

## Open leads
- How pack levels of detail map to the README's "about seventy triangles" / "about a thousand for a soldier"
  (packs: soldier 3999/900/250/60, vehicle about 9,900).
- _finish reasons and other UI strings against CLAUDE.md vocabulary (ui.js:522 "it flees", :565 "break it down").
- roadmap.md:5 branch claude/stoic-ride-l8ozy6 no longer exists; docs/baseline/checks.txt and matrix.txt age.
- node tools/headless.js empty.

## Update 2: open leads settled
- Levels of detail with packs: built-in models measured (buildModels): rifle full 940 / mid 72 / lod 24, tank 5064 / 84 / 12.
  Those are the README's "about seventy" and "about a thousand" (README.md:258-261). Packs measured (parsePack): soldier
  3999/900/250/60, tank 9860/2499/600/120, tower 9370/7000/3497/1199. renderer.js:313 indexes a.lods by tier, so a pack
  unit's four tiers are four figure meshes. Added to F1: the README's triangle figures describe the fallback models only.
- _finish reasons (sim.js:2082-2092): 'The garrison was wiped out.', 'The horde routed.', 'The horde was destroyed.',
  'You held until dawn.' Conform. Confirms F5 (CLAUDE.md "Where the text lives" omits them).
- config `note`/`counter` are shown in the palette card tooltip (ui.js:146) and the help's Enemy tab (ui.js:573):
  CLAUDE.md "the attackers' tooltip" is right, incomplete.
- node tools/headless.js empty: runs, "loss, The garrison was wiped out." at 0.5 s with 0 v 0. Harmless; README lists
  `empty` as a preset without saying it ends at once. Not reported as a defect.
- docs/baseline/checks.txt and matrix.txt last committed 27 Nov, before the American English pass on tools/checks.js
  (checks.js:314 prints "1 center", :330 "forward armor"; the file has "1 centre", "forward armour") and before the
  keep check was rewritten. Stale record; regenerate with `npm run checks > docs/baseline/checks.txt` (about ten
  minutes; not run here).
- roadmap.md:5 "Work happens on `claude/stoic-ride-l8ozy6`": branch gone (only main and claude/optimistic-keller-wghi42).

F12 debt, medium: player text against CLAUDE.md vocabulary (ui.js is another reviewer's area; listed because CLAUDE.md
   conformance is mine): ui.js:522 "it flees when its bar drops" (use rout), :565 "can break it down" (breached),
   :564 "If the Deeping Wall falls" (breached / given up), :710 "Rounds fired" (ammo; not rounds), :573 tab "Enemy"
   (vocabulary: not "the enemy"), main.js:304 "${name}: none left" and :369 "Fire mode: ..." use ": " where the rule
   is " · ", index.html:5 <title> has an em dash. README prose uses host, relief, stance, ammunition, Command Points:
   README is not UI text, left alone.

Not verified (prose about AI behavior, would need reading warlord.js in full): README.md:101-113 "Two forces of three
go in against whichever sector looks weakest", "marksmen pick out any captain inside" a focus circle.

Status: review complete; handing back.
