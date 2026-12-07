# Work log: engine redesign

The full write-up of what was built and measured is `docs/engine-redesign.md`; the lab results are in
`docs/lab/`. This log is the running record, newest entry last. A new session reads this first and starts
from **Next**.

## Next

**Tutorial mode, scenario picker, suggested garrison (2026-12-06, branch `claude/project-thread-pkq4fq`)**: in
progress; the record and the full specification are the last entry below ("Tutorial mode and scenario picker"). Four
pieces, in this order, each committed and pushed as it is finished:
1. (done, 870d50e) Suggested garrison out of the player's reach (`src/ui/ui.js` the `suggest` button, `src/main.js`
   `app.useSuggested`, `css/style.css` `.suggest`, `src/scenarios.js` `buildPreset`, `README.md`).
2. (done, e07e1fb) Scenario picker as a grouped list (`src/ui/picker.js`, `src/ui/ui.js` `refreshPresetList`/`setPreset`/`showBest`, `index.html`
   `#presetBox`, `css/style.css`).
3. (done, see the last entry's "Piece 3 built") Tutorial part one: `app.play`, three-card welcome, three-button
   switch, `src/ui/tutorial.js`, the tutorial scenario, lessons 1 to 3, the old picker pointer and camera card removed.
4. (built, see the last entry's "Piece 4 built") Tutorial part two: lessons 4 to 6 in `src/ui/tutorial.js`, the
   practice score on the tutorial's report, the Challenge-beside-Sandbox table in Help, uicheck through the whole
   tutorial, README.
Left for the owner: play the preview (its URL is in the pull request's description), lessons 4 to 6 most of all, and
say what to change, then merge. Open questions are at the end of "Piece 4 built".
After each: `npm run golden` (must be all identical), `npm test`, `npm run uicheck`; `npm run checks` once at the end.

**Resupply at 6 CP with 1 more CP a minute (2026-12-06, macleanshea/helms-deep-sim#25)**: made and checked
(golden re-recorded: only the six stand-in commander battles moved; `npm run checks` 24 of 25, the known open
"keep"). Left for the owner: look at the preview and merge. Open: `tools/autopilot.js` keeps a drop's points in
reserve only when ammo is below 60%, so it under-buys Resupply at the new price; the challenges' `level` labels
were judged with it.

**Lines of fire on the flat (2026-12-05, same pull request macleanshea/helms-deep-sim#20)**: built, measured and
checked (golden re-recorded, `npm run checks` 24 of 25); the record is the last entry below. Left for the owner: look
at the preview and merge. Open from it: a block of hundreds takes a minute or more to walk out into a line, and fires
less meanwhile; a man finds a place no further than 150 m from his post, so the widest blocks keep some men blocked.

**The owner's eight notes of 2026-12-05**: built, checked and previewed; the record is the entry before the last.
Open from it: whether rear ranks should kneel and stand; men in a court with no sight over the wall still do not move
on their own to find it.

**Defender infantry stand where they are placed (2026-12-04 and 12-05)**: fixed and checked; the record is the three
entries before the last. Open from it: formations clicked down on top of one another stand on top of one another, as
the ghost shows; the place to deal with it is `placement` in `src/main.js`.

**Command bar pictures (2026-12-05, macleanshea/helms-deep-sim#21)**: merged into main (e767303). The painted
tiles are the bar's only pictures. A single button can be repainted with `python3 tools/cmdicons.py gen --only <id>
--force`, then `build`.

**The owner's fourteen notes (2026-12-01)** are finished and merged (macleanshea/helms-deep-sim#18, merge
930ab96, its head 6d4de1e including the line of sight and stuck towers). Open, from the last entry below: the
Weapon Range overlay draws plain reach circles and ignores line of sight, so it overstates court troops' fire;
the merlons are not modeled; the help's Controls row for M does not say platoons start on manual; the paused note
not yet seen clearing at the battle's end and on going back to setup; catapults still fails and keep is open in
`npm run checks`. The link preview fix (below) is on pull request macleanshea/helms-deep-sim#19 with the log.

**The pre-release label and the camera card (2026-12-01, pull request macleanshea/helms-deep-sim#17)** are
built, checked and pushed; the record is the last entry below. Left for the owner: look at the preview (its URL is
in the pull request's description) and merge. Nothing else is open on that branch.

Part 6 (review and fixes) is finished and pull request macleanshea/helms-deep-sim#16 is ready for the owner to
merge. Its record is the Part 6 entry below; what it leaves open comes first here.

0. **Left by part 6**, on the final tree (the ram cure, the owner's decisions and the owner's three fixes merged;
   golden re-recorded at 16 lines):
   1. **Two checks fail and one is open** (`npm run checks`, 22 of 25; the figures are also in the
      Part 6 entry). Neither limit was touched, and nothing was re-tuned (the owner's word).
      - "throw-down": 0 ladders thrown down of 92 raised in the check's seven battles (it wants more than none).
        The rule works: the same tree's matrix shows ladders thrown down in other battles (5 in each Three Hundred
        without orders). With the stand-in commander it was always rare (2 of 140 before these fixes), so the
        check sat one re-roll from failing. A check that counts over more battles, or without orders, would be
        steadier: `tools/checks.js`, group `throwdown`.
      - "catapults": in the Hornburg Garrison on seed 2, 58% of the defenders' losses were to catapult rocks
        (limit 50%; 140 rocks, where the tree before the three fixes threw 93). The crew draft now reaches a true
        45 m, so engines find crews sooner; whether catapults now do too much is a balance question for the owner
        (`node tools/checks.js catapults`; catapult data in `src/config.js`).
      - "keep" is open as before (item 2 below); the owner's word is to leave it and to note the free fall-back
        as something to address in future.
   2. **Difficulty after the three fixes** is measured only by the three-seed matrix (`docs/lab/matrix-part6.txt`;
      the one on the tree before them is in git at 5a1c44c). With the stand-in commander, wins before and now:
      First Night 3 and 3 (median garrison left 78% to 53%), Hornburg Garrison 3 and 3 (24% to 51%), Three Hundred
      2 and 1, Escalade 3 and 2 (seed 2 is the first Escalade the stand-in commander has lost), Siege Train 3 and
      3, The Flood 1 and 1. Three seeds cannot tell a re-roll from a shift (see the Part 6 entry on The Flood):
      before trimming anything, run `node tools/matrix.js --policies auto --seeds 10`, and a hundred seeds of
      The Flood (`--presets flood --policies auto --seeds 100`, about an hour and a half on four cores).
   3. **Open for the owner**:
      - The full-size unit paintings in `assets/units` are never loaded (only `atlas.webp` is). `.vercelignore`
        notes it; deleting them is the owner's call.
      - Ladders still share sections about as often as before the section pick was fixed: the fallback of
        `_pickLadderSeg` (`src/sim/sim.js`) stacks them by design. Spreading them means changing the pick.
      - The wall platoons' return to post works but almost never happens in play (0 times in 24 battles): the
        horde stays in range until a fall-back or dawn. The guard that holds a platoon (six or more attackers
        within its weapons' range) may be stricter than wanted: `_wallHome` in `src/sim/platoon.js`.
      - A shift on the Hornburg's ring can pick a door or a stretch whose middle is on the ground, so the platoon
        walks off the wall (3 of 50 arrivals in 24 battles; old). `_autoThink`, the wall branch's candidate filter.
      - The draft takes only men whose straight walk to the engine is clear, so men with a way round are passed
        over (in 73 of 90,072 draft calls nobody was called though enough of them stood within 45 m). A drafted
        man who never arrives still holds his place until the engine gives up; a time-out would free it.
      - Old faults seen in passing, not touched: an all-crew party's box marches on empty; up to a quarter of a
        platoon stops short where a wall walk narrows to two cells; a berserker can stand jammed among parked
        wargs for two minutes (Hornburg Garrison seed 2 on the draft branch alone, 140 s).
   4. **Deployments**: Vercel no longer deploys pushes to `claude/*` branches (`vercel.json`); previews are made
      on purpose (CLAUDE.md, "Working in sessions"). The preview of this pull request is in its description.
   5. Housekeeping done: `docs/review/wip/`, the worktrees and the local `part6-*` branches are removed. The
      reviewers' and fixers' notes stay in `docs/review/notes/`.

1. **The Three Hundred** (laid out, Hard) holds 1/3 with the stand-in commander (`docs/lab/matrix-part5.txt`);
   seed 2 is lost with or without crossbow volleys: the horde's new march brings its companies to the wall together.
   If that is too hard, trim its horde in `src/scenarios.js` (preset `three-hundred`) and rerun
   `node tools/matrix.js --presets three-hundred --policies auto`.
2. **The fall-back is free on some challenges** (`npm run checks keep`, open): the Siege Train's towers and trolls
   cannot touch the Hornburg, and First Night reads free too. The owner asked to leave it and to note it as
   something to address in future; the score's "Wall held" carries the cost meanwhile.
3. Tanks read strong in the unit lab (1.64 threat per point on the wall, `docs/lab/after3.md`) but negative in
   garrison searches (`docs/lab/search3.md`, `search4.md`): look at where random garrisons place them before
   changing their cost. Part of that lead was the old figure's rounding: since 85112c6 the lab divides by the
   points fielded (4 tanks are 1,360 pts, counted before as 1,200), and the fixer read 1.59 for the same duels.
4. (Settled.) The room check's limit is 6 by the owner's word; on the final tree the check reads 4.

## Entries

### Part 1 (commit 5bd9292, pull request macleanshea/helms-deep-sim#14)

- Assessed the engine; built `tools/lab.js` and `tools/plot.js`; recorded a baseline of 1,320 experiments
  (`docs/lab/baseline.md`).
- Horde companies in formation (`src/sim/company.js`); forming up, delayed orders, posture learned from
  shellfire (`src/sim/warlord.js`).
- Left broken: the horde reached the wall far too late, so every challenge was too easy; three checks failed.

### Part 2 (commit 60a31ac)

- Fixed the late horde: a station-keeping jam, the wait for rams, a ladder and escort deadlock, ladders
  crawling under fire, companies stuck at the wire, rout cascades.
- Defender platoons (`src/sim/platoon.js`): joining, firing lines, line-forming moves, auto and manual (`M`),
  remnants, reinforcements as a platoon. UI: a click selects the platoon; the selection panel shows the mode.
- Rebalance from the lab (anti-armor, rifle, marksman, wire cutting); three Build challenges with a
  suggested garrison; difficulty measured with the matrix.

### Part 3 (commit d117c1f)

- Garrison search (`tools/lab.js --search`): random garrisons within a Build challenge's budget. Showed the
  hand-written suggested garrisons were poor and the challenges lenient; tuned costs (wire, claymore, tank,
  commander), obstacle cover, horde sizes and suggested garrisons from it (`docs/lab/search1.md`,
  `search2.md`).
- Checks: 24 of 25 pass (keep open). Golden hashes re-recorded; they reproduce.
- Decision: a Build challenge's suggested garrison is the answer key, close to the best found; its
  difficulty is the share of random garrisons that hold (Escalade 19 of 30, Siege Train 12 of 30).

### Part 4 (commits 12592d2 to the head of the branch)

- Asked by the owner: let the attackers lash two ladders together to scale the Hornburg's ring wall, so that an
  immediate fall-back is not a free win. Built the jump links in the flow solver, ring ladder feet (19 sections),
  pairing, raising (14 s, 5 hands), climbing (10 s, one man every 2 s, 3% slip), the lashing giving way under four
  or more, throw-down that breaks the ladder, dead ground at the feet, the renderer's lashed ladder.
- Measured: the ladders work where the horde is large (5-14 raised a night on the Hornburg Garrison), but alone they
  did not stop the fall-back being free on the Siege Train (86-88% left against 0-38% holding the wall). A critique
  run found why: the waves kept their wall-assault timetable and crossed the valley one at a time, each ground down
  200-450 m out. The fix: once the wall is seen given up, the warlord calls up a waiting wave every 30 s (90 s left
  the Siege Train free; 45 s was bimodal). Also: the wall judged empty from what the horde has seen, the
  station-keeping tie-break, catapults dropping their stand-off in the final effort.
- Result (seeds 1-3, fall back against hold): no challenge is free; the fall-back loses on the Hornburg Garrison
  (0/3), the Three Hundred (0/3), the Flood (1/3) and the Siege Train (1/3); First Night is still better in the
  Hornburg (95-98% against 60-85%), under the check's 25-point margin. Table in section 9 of
  `docs/engine-redesign.md`.
- Golden moved (7 of 13 battles): the tie-break touches every battle. Re-recorded after the checks and the matrix;
  it reproduces.
- Found the checks' battles were not the game's: `tools/checks.js` wrapped `orderMove` without its facing and auto
  arguments, so platoons' own moves counted as orders. Throw-down and room for everyone were failing at part 3 as
  well (the part 3 entry's 24 of 25 was wrong). Fixed the wrapper; added ladder parties (section 9a); throw-down
  now 3-5 of about 140.
- Late waves go for the Hornburg once the wall is given up; the score's "Wall intact" is now "Wall held".
- Checks: 24 of 25 (keep passes; catapults fails on one seed, explained in section 9a). Matrix in
  `docs/lab/matrix-part4.txt`: the horde a little stronger, Siege Train 1/3.
- Wire against the Siege Train explained (a generator artifact; section 8).
- Garrison searches: Siege Train (`docs/lab/search4.md`, 9 of 30 hold) and Flood (`docs/lab/search3.md`, 2 of 30).
  The Siege Train's suggested garrison now has 12 more machine gunners and no hedgehogs: it holds 4 of 4 with
  30-45% left (was 1 of 3). Decision: keep the better answer key and report the keep check open on the Siege
  Train (falling back 69% left against 39%), not keep a weaker garrison that hides it. The Flood's is unchanged
  (better than any found). Golden unchanged by this (no golden battle uses that garrison).
- Unit lab rerun (`docs/lab/after2.md`): marksmen and anti-armor down on the wall, tanks up; logged as leads.

### Part 5 (asked by the owner: realistic company movement; leave the Siege Train fall-back; finish the open items)

- Company movement (`src/sim/company.js`): the ranks follow the front rank's trail instead of the whole box wheeling
  rigidly; men keep their places loosely; companies march up in column (eight abreast, 85% pace) and deploy into
  line over the last 120 m before their forming-up line, frontage opening at 1 m/s at most. Measured: men running
  flat out to keep their places 2.0-2.6% of man-steps (was 3.4-3.6%); on the march width/length median 0.7-2.0
  (was 6-10, wide lines), p10 0.3-0.5 (never single file). A force pulled back now rallies as a body (it ended
  as a 200 m file before). Step cost within 5-10% after making the sway and trail cheaper.
- Crossbow volleys: a company at volley range holds its shot until its force's ladders go up near it, then aims at
  the men at the ladder heads for 10 s. Aimed at the heads all night, the Flood's garrison lost 2 nights in 3.
- Stand-in commander: an air strike for a catapult that keeps firing (after rams and towers). The catapults check
  passes (max 28-44%).
- Marksman and anti-armor gunner 30 pts (were 35): on the wall now 1.08 and 1.05 threat per point (were 0.97, 0.95;
  `docs/lab/after3.md`).
- Bugs: the wall judged empty with 13 men seen on it (threshold scaled with the garrison: now three men, deep check);
  a reserve jammed at a choke stood 13 to a 2 m cell (room check: a stranded platoon now re-forms where it stopped);
  the top bar wrapped and overflowed at 1024 px (checked at 1400, 1280, 1024 px; the new alerts fit on one line).
- More defender fixes found by the checks: a stranded platoon re-forms only when heaped after a move of its own (the
  first version reshuffled every wall line at the start); moving men claim the places they are going to (two
  platoons were given the same parapet); the Hornburg's reserve no longer sallies out by stair and door (it jammed
  on the stair); mortars answer a firing catapult one round in three (rocks had done 55-62% of the Hornburg
  Garrison's losses on some seeds).
- Matrix (`docs/lab/matrix-part5.txt`, stand-in, 3 seeds): First Night 3/3 70%, Hornburg Garrison 3/3 41%, Three
  Hundred 1/3 0%, Escalade 3/3 82%, Siege Train 3/3 58%, Flood 3/3 40%. Golden re-recorded; it reproduces.
- Checks: 25 of 25. Keep passes only because the Siege Train fall-back lost one night of three this run (88% left
  on the other two against 58% holding): it is bimodal and still pays there, as accepted.

### Part 6 (asked by the owner: review the repository, clean up the code, address tech debt, fix bugs found)

- Started from main at 1c548d6 (pull request macleanshea/helms-deep-sim#14 merged). Baseline before any change:
  `npm run golden` all 13 identical, `npm run maplint` 8 of 8, `npm run checks` 25 of 25 (half an hour with the
  reviewers running beside it).
- Review: 24 areas (the simulation in eight, the client in eight, the tools in three, site, docs, and three cross-cutting sweeps:
  determinism, UI text, the sim's interface to its consumers), each read by one reviewer and each finding then checked
  by a second. Results as they finish, with each reviewer's running notes: `docs/review/part6-findings.md`,
  `part6-findings.json`, `docs/review/notes/`. Nothing in the code is changed until the review is in, so its line
  references hold.
- Two reviewers (`main-1`, `sim-def-fire`) were stopped by a false positive of the model's safety filter; each was
  carried on with another model from the stopped thread's history. The owner asked that reviewers keep running notes
  so a stopped one loses nothing.
- Fixes: four teams, each in its own worktree and branch, one commit per finding, working down the checked list of
  its areas; then two reviewers per team read the whole diff (one for regressions, one for findings missed or
  half done) and a last agent repaired what they found. Tools, site and docs: 68 commits. Renderer: 53 commits
  (57 confirmed findings; 2 left: the unread `spr:` field belongs to the sim team's files, and the lights choice is
  the owner's). App and UI: 61 commits (93 confirmed findings; the Fall Back button left for the owner; three
  small leftovers that need the sim branch, listed in Next).
- Measured on the merge of those three (8b98eba): golden 11 of 13 identical, the two fortress mesh lines moved on
  purpose by 7d58142 (the Horn tower was built a twelfth of a turn off its footprint) and cf05af1 (normals of
  scaled parts); maplint 8 of 8; uicheck 9 of 9; smoke test with packs and with `?assets=0`: battle starts, 120 s
  fought, no page error. The fortress was looked at before and after (tower from afar, the rock lumps by the hall).
- Simulation: 92 commits over nine areas (`src/sim`, `src/config.js`, `src/scenarios.js`, `src/layout.js`,
  `src/score.js`), merged at 3dd3a29. The neutral fixes first, golden identical after each group; then the
  battle-changing ones, one commit each, each shown to cure its defect by the checker's script and followed by a full
  golden run, with the moved battles' outcomes in the commit message. Skipped for the owner: `_pickLadderSeg`'s
  section pick; whether wall platoons return; the crew draft reach.
- What the simulation fixes repair, in play: a man is no longer put into a cell the map refuses, nor an engine's
  carrier set down inside a wall face (c042db4, ca0c33f); a dead unit's slot is not reused until the grids are
  rebuilt (4604b6b); ladders on stretches 7, 10 and 23 of the Deeping Wall can be climbed (3a859a8) and a second
  ladder at a head is registered when the first is lost (d0ea24a); a siege tower without a crew at the foot lets
  its company out, and a destroyed tower's survivors form their own company (12707c3, 430e885); one straggler no
  longer halts and dissolves a company (811c363); platoons leave the re-arming task (61493a6), give up a post they
  were ordered or routed off (60edeaa, c3127dc), and a ladder party's recall takes only the men still there
  (b5a51d8); a wave planned for the back doors turns on a wall manned again (8d59d33) and a horde with no line
  troops goes in (706c0a7); a focus order lifts the fire mode only for men who can reach the circle (828dcc2); a
  fire mission out of reach no longer takes a battery off Hold (4c8916f) or cuts its reload when repeated
  (876c84e); the Hornburg's sector paths are rebuilt after a breach (3c20d5b); counter-battery fire answers only
  catapults that have loosed (f31bf77); Reinforce and Resupply aimed where nobody can stand are refused, not
  charged (e67efe8, 6015001); a wave's captains and sappers no longer fan out onto the cliffs and off the map
  (88e9a7a).
- Golden on the sim branch against the recorded lines (seed 1 unless said): First Night without orders loss at
  546.5 s to win with 19/91; First Night stand-in win 64/91 to win 80/91; Garrison without orders loss at 1073.5 s
  to loss at 1056.5 s; Garrison stand-in win 220/497 to win 211/497; Three Hundred without orders loss at 774 s to
  loss at 840 s; Three Hundred stand-in seed 2 loss at 764 s to loss at 824.5 s; benchmark 23,663 to 23,317
  attackers left at 400 s. Along the way single commits flipped battles both ways (the largest: c042db4, 430e885,
  811c363, 61493a6); the reviewers' twenty-seed and twelve-battle comparisons read these as re-rolls with no lean
  (garrison stand-in: mean 171 to 167 of 497 left, wins 16/20 to 19/20), but the keep check's nights show holding
  the wall on The Flood going from 3/3 to 1/3, so the matrix is what decides (Next, step 4).
- `tools/lab.js`: from 85112c6 the Worth table divides the threat points stopped by the requisition points
  fielded, both measured, so a new table is not comparable with those recorded in `docs/lab/*.md` (tank, the fixer's
  figures on the same duels: 1.75, 1.75, 1.70, 1.64 before; 1.55, 1.55, 1.50, 1.59 after).
- The sim team's reviewers: no regression found in 88 commits (22 fuzzed battles with random orders and support
  calls: no exception; step time no slower); every confirmed finding matched to a commit or an allowed skip, with
  five small leftovers given to the last pass. `npm run checks` on the branch: 23 of 25, "lanes: room for
  everyone" failing by one (Next, item 4) and "keep" open.
- The model's weekly limit was reached once during the fixes; the five agents it stopped were carried on with
  another model from their notes, as were those the safety filter stopped (`fix:ui`, the sim team's completeness
  reviewer, and the fire-control area, which is given to the other model from the start).
- The last pass on the merged tree (33 commits, merged at a1c57dd) moved no golden line; the final checks of that
  tree (3d03976) are in Next, step 5, and golden was re-recorded there (2153848).
- The Flood, measured properly (`docs/lab/flood-part6.md`). Ten seeds read 8 wins before the review against 3
  after, thirty seeds 21 against 14, and a thirty-seed run at each battle-changing commit seemed to put it on one
  commit (811c363, the roll-call cap). All of that was chance: reverting 811c363 on the final tree gave 7 of 30,
  and a hundred seeds read 56 before, 48 after, 44 with the revert (two counts of a hundred differ by about 7 from
  chance). Two skeptics judged 811c363 a sound repair. Lesson for the next session: thirty seeds of The Flood
  cannot tell 21 from 14; use a hundred or do not conclude. The owner's word: leave The Flood as it is.
- A fault this review made, found by those runs: ca0c33f (a carrier is moved to his place only if `canEnter`
  allows the step) also applied the roadway rule, and the battering ram lost its four left-hand carriers at the
  turn onto the causeway (8.00 of 8 through the turn in 30 Flood battles of 30 before the review, 4.89 after).
  The measuring agent first called the fault old; the pre-review tree showed it was not. Cured on `part6-ram`,
  merged at aba976b: c6134b6 (a carrier in his place has the roadway's side judged from the engine's cell),
  9b9360f (only for a side no higher than 1.6 m: the first cure's reviewers showed it let men step down 3.13 m in
  a constructed case), 47059d8 (a man counts as in his place only on his engine's level), 2c8afc2 (a refused
  carrier takes the x or y part of the step, as `_move` slides). Two reviewers with their own traces judged every
  commit sound: rams that reach the gate keep 8 of 8 and arrive at 648.6 to 649.3 s against 648.6 to 648.8 s
  before the review; The Flood seeds 1 to 30, ram at the gate 20 on the faulty tree, 25 now, 26 before the
  review. Corrections to the commits' messages are in the merge's message. Notes: `docs/review/notes/ram-*.md`.
- The owner's decisions (2026-11-30), applied on `part6-owner` and merged at b8ee51d, reviewed by a second agent,
  no battle moved: the Fall Back tooltip says what the button does ("All infantry outside the Hornburg fall back
  into it. With troops selected, R pulls back only those."; every wording that also named Shift+R took three
  lines, so that stays in Help and the README); the Help tab "Enemy" is "Attackers"; the four support paintings
  and the loading picture's source are deleted; golden plays the three Build challenges too (escalade,
  siege-train, flood; suggested garrison, stand-in commander, seed 1; 16 lines, about three minutes); the room
  check's limit is 6 (the Hornburg Garrison on seed 2 reaches exactly 6, so a later 7 is a real change in
  crowding); CLAUDE.md's text map names the banners and `STANCES` in `src/main.js`.
- "Fix all three, and re-run the golden, but don't re-tune" (the owner, 2026-11-30). One agent per fault in its
  own worktree, then a skeptic with its own probe. Notes: `docs/review/notes/{ladderpick,wallpost,draft}*.md`.
  - The ladder section pick (64eddda, merged at fcfd125): `_pickLadderSeg` drew from 57 segments of which only
    the 38 wall sections can take a ladder. It draws from the wall sections now. Fixer and skeptic, 24 battles
    each way on different seeds: draws rejected for not being a wall section 33% to 0; the looser fallback used
    in 22% of picks to 15%. Ladders sharing a section did not fall measurably (raises onto an occupied section
    8% to 9%): in The Flood two thirds of first-loop draws land on a section already taken, and the fallback
    stacks by design. Spreading them further would be a change to the pick itself, the owner's to ask for.
  - Wall platoons go back to their post (2b71a21, merged at ce56752): the idle clock for going home counts from
    the platoon's arrival or its last shot (new `gArrT`), so it no longer turns round on arrival; it stays while
    six or more attackers are within its weapons' range, ladders are up within 25 m, or the shift's own score
    (now the shared `_pressed`) would send it back; the way home is a search along the wall walk, and a breach
    in the way makes the new stretch its post. In 24 real battles the return never fired: a shifted platoon
    never had 30 quiet seconds, the horde staying in range until a fall-back or dawn. No golden line moves. In
    a constructed quiet stretch: 16 returns, none under 30 s after arrival, none sent straight back, none
    leaving attackers in range or ladders up, none off the wall walk. Seen and left: up to a quarter of a
    platoon stops short where the wall walk narrows to two cells, on shift walks as much as on the way home;
    the ground platoons' 30 s still runs during a reserve's march.
  - The crew draft reach (93ff723, 5a7a90f, merged at 7ace05c): `_draft` scans every cell the 45 m circle
    touches (it scanned 3 x 3 cells of 16 m, a reach of 16 to 32 m); ties go to the lower unit index. The wider
    reach made an old fault worse (men drafted across a wall, rock or a roadway's side: 190 to 246 in 24
    battles, 79 to 130 of them never arriving), so the second commit drafts only men whose straight walk to
    the engine passes `canEnter` (`_walkClear`): 17, of whom 1 never arrived. Over 24 battles: calls that found
    nobody though enough stood within 45 m 22,448 to 140 (those the rule excludes); engine-seconds short of a
    full crew 154,123 to 131,712; ladders raised 266 to 298. The cost of the scan is 17 ms a battle.
- The reviews of the three fixes. Ladder pick: sound; two comment points mended (c899c97). Crew draft: sound; its
  comments now say the straight-walk rule is stricter than "can get there". Wall platoons: one real fault, mended
  on the branch after the merge: a shift on the Hornburg's ring can end on the ground, where the old 30 s (run
  down during the march) still turned the platoon round on arrival; the ground rule now counts from the arrival
  for a shifted platoon (the reviewer's probe: returns 1 s after and before arrival become none under 30 s). The
  mend moves no golden line.
- Final tree, measured: golden re-recorded at 16 lines, 10 moved, no result flipped, each battle's outcome at
  three stages in the commit's message; a second run reads all 16 identical. maplint 8 of 8; uicheck all pass;
  lint 0 errors (20 warnings as before); the smoke test with packs and with `?assets=0` fights 120 s with no page
  error (battle screenshot looked at). `npm run checks` 22 of 25: "throw-down" and "catapults" fail, "keep" is
  open (Next, item 0.1); "stuck" passes (longest 110 s of 120; on the draft branch alone it failed at 140 s);
  "room for everyone" reads 4 (limit 6). The matrix is `docs/lab/matrix-part6.txt` (Next, item 0.2). The ten-seed
  and hundred-seed runs were not repeated on the final tree: the owner asked to wrap up and not to re-tune.
- How the time went, for the next session: every fix was followed by an independent review and a mend, each
  measuring over dozens of whole battles on four cores, and only two agents run at once there; the thirty-seed
  misreading of The Flood cost most of a day. Merge a reviewed branch as soon as its review is in, and mend small
  review points by hand.
- Deployments (the owner, 2026-12-01: "we need to avoid vercel creating a new deployment 100+ times, I can't
  test this build"). This branch was pushed about 250 times in a day and a half (558 commits, 190 of them note
  snapshots pushed by a timer every 7 minutes); every push made a preview deployment, Vercel's daily limit was
  reached, and the last three pushes of the pull request got none. Of 232 first-parent commits only 13 changed a
  file Vercel serves. The owner chose deployments on purpose only: `vercel.json` has `git.deploymentEnabled`
  false for `claude/**` (24e8da2; `main` and other branches deploy as before), and CLAUDE.md says when and how
  to create a preview and forbids pushing on a timer. Verified: the push of 24e8da2 made no deployment, and a
  deployment asked for through the Vercel connector a minute later was accepted and built, so the setting stops
  the automatic ones only. Not added: an `ignoreCommand` to skip docs-only pushes (a skipped build may still
  count toward the daily limit; Vercel's docs did not settle it).

### Pre-release label and camera card (2026-12-01, asked by the owner)

- Asked: "PRE-RELEASE BUILD" below the loading bar on the splash screen and at the bottom of the welcome
  dialog; a card with the camera controls at the bottom right of the open map area, styled like the scenario
  coach mark. Branch `claude/wizardly-rubin-5858iv` from main at d6c105d, pull request #17.
- The label: one class, `.prerel` (`css/style.css`). The text in the page is "Pre-release build" (sentence
  case, as CLAUDE.md asks) and the capitals the owner wrote come from `text-transform`, as the splash screen's
  subtitle already does. On the splash screen it stands under the percentage (`index.html`, `.ld-text`); in the
  welcome dialog it is the right-hand end of the foot, opposite "How to play" (`ui.showWelcome`). First tried in
  a dim gray on the splash screen: at 1280 by 720 it sat over the torches of the painting and could hardly be
  read, so it takes the percentage's color and a dark shadow. The portrait layout has its own sizes.
- The camera card: `#camCard` in `index.html`, the coach mark's card (`.coach-card`) without the pointer or the
  spotlight, at the bottom of the open map beside the right panel (`right: 338px; bottom: 14px`, 372 px wide so
  that each row is one line). It shows with the scenario coach mark the first time a mode is entered, once per
  page load (as that one does), and sits above the coach mark's shade. Decisions:
  - It stays until "Got it", Esc or the battle beginning. The scenario pointer goes at any click, but this one
    is for trying the controls while reading them. A click in the card does not put the pointer away.
  - It is not remembered between visits (the scenario coach mark is not either). If it should be shown once
    ever, a flag in localStorage in `ui.camCoach` (`src/ui/ui.js`) does it.
  - Its rows are the help's: `CAMERA` in `src/ui/ui.js` feeds both. The help's one row "Rotate. Drag up or
    down, or PgUp PgDn, to tilt." ran to three lines in the card, so rotate and tilt are two rows now
    ("Rotate · drag up or down to tilt" beside Middle-drag, Q and E; "Tilt" beside PgUp and PgDn), in the help as
    well. Tried and dropped: "Middle-drag PgUp PgDn" as the tilt row's keys, which wrapped in the help's column.
  - The hint bar (shown while a unit is armed) is centered on the window and ran under the card below about
    1,800 px wide. While the card is up the bar stands above it: `ui.camCoach` sets `--cam` on `#app` to the
    card's height and the bar's `bottom` adds it (under 1,800 px only). Tried and dropped: raising the card
    48 px so the bar passes beneath (the card no longer lined up with the panels).
  - Under 1,040 px wide there is no room beside the right panel and the card sits over the panel's corner. The
    layout is not made for phones (the two panels overlap there already); the card only stays on screen.
- Measured: looked at in headless Chromium at 1280 by 720, 1920 by 1080, 1024 by 768 and 390 by 844 (splash,
  welcome, setup in both modes, a unit armed): no wrapping, no overlap, no page errors. `npm run golden`: all 16
  identical. `npm run uicheck`: 9 of 9 pass, after the change to the check in the next item.
- `tools/uicheck.js` failed once on the way ("a ground point projected to the screen is picked again", worst
  error 364 m): it moves the real pointer over the map, and the card lies over a corner of it, so the pointer
  never reached the map there. The check now presses the card's "Got it" after choosing its mode, as a player
  would. `tools/shots.js` hides the card with the rest of the interface. The check takes about 12 minutes in
  this container (software rendering); run it alone, since a second headless browser beside it stalls it.
- Preview: https://helms-deep-sim-git-claude-wizardly-rubin-5858iv-macleanshea.vercel.app (made on purpose with
  the Vercel connector at dbd5a22; the later commit changes only `tools/` and this log, not what is served).
- Not done: no touch gestures are listed, since the camera has none.

## The owner's fourteen notes (2026-12-01)

The owner sent fourteen notes with a screenshot (attackers as blinking dots at a middle zoom). They are split
into five groups by the files they touch, each given to a worker in its own worktree, and merged into
`claude/compassionate-ramanujan-quc7e7` as each finishes.

| Group | Notes | Files | State |
| --- | --- | --- | --- |
| A text and layout | Sandbox above Challenge in the help; "Counter" bold with a small gap above it; the attackers' order (Uruk-hai, crossbow, berserker, warg rider, blast sapper, ladder crew, siege troll, Uruk captain); no "right-click to finish" in the placement hint; the paused message styled as the placement hint | `src/ui/ui.js`, `src/main.js`, `css`, `index.html` | merged (266ca60) |
| B what the units do | a setting for the defenders' automatic movement (gear menu, off by default, marked beta); whether the anti-vehicle obstacle still shields; whether warg riders wait for a breach; how towers, rams and catapults move and what happens when a troll or crew dies; descriptions to match | `src/sim/platoon.js`, `src/config.js`, `src/main.js`, `src/ui/ui.js`, `css` | merged (a480748, eb4286f, ee82169, f2fb7a8) |
| C drawing | explosions toss the old 3D models; attackers blink at the zoom where dots take over | `src/render/fx.js`, `renderer.js`, `shaders.js`, one line of `src/main.js` | merged (291f9bd, a2cc2a4) |
| D range from height | the wall's range bonus also for the inner and upper court, scaled by height | `src/sim/sim.js`, `src/main.js`, one string of `src/ui/ui.js`, `docs/baseline/golden.json` | merged (4f29e79, 0131f6b) |
| E two faults | no sound (Safari shows the tab's sound icon); End battle sometimes needs a second click | `src/audio.js`, `src/ui/ui.js`, `tools/uicheck.js` | merged (0d52034, 8f93acc, 9e79e75, 4d4eed8) |

**Group A, merged.** One commit (266ca60). The help's Modes rows list Sandbox first. The counter line is a
`.counter` span (its own line, 5 px above it, the label bold) in the help and in the attackers' tooltip. The
attackers' order is a display order (`ATTACKER_ORDER` and `listed()` at the top of `src/ui/ui.js`), applied to the
setup palette, the Forces roster and the help; `UNITS` keeps its order, so the sim's indices do not move, and the
engines follow the eight in their old order. The placement hint ends at "drag for a line" (CLAUDE.md's Hints line
says so). The paused message is `#pauseNote` in `index.html`, sharing the hint bar's rule in `css/style.css`;
`ui.pauseNote(on)` is called from `drawOverlay` in `src/main.js` where the canvas text was. With a hint showing
the paused note lifts to stand above it (`#hint.show ~ #pauseNote`), so neither is lost; `tools/shots.js` hides it.
Measured by the worker: golden all 16 identical, the UI check's printed lines all pass (it was stopped before its
exit line on a loaded machine), each change looked at in Chromium. Not seen in the browser: the note clearing at
the battle's end and on going back to setup (it rests on `!sim.result`, the mode test and `.mode-setup`).

**Group E, merged.** Four commits.

- *End battle, cause found.* `ui.updateHud()` runs every 0.12 s (`src/main.js`, the frame loop) and set
  `btnBack.textContent` each time. Setting `textContent` replaces the text node even with the same words; WebKit
  fires a click on the common ancestor of the node pressed and the node released on, and a press that landed on a
  text node since removed has none, so Safari fires no click. A press on the button's padding still worked, hence
  "not always". Chromium targets the element and never shows it. The line dates from the first import (3bc5f55).
  The command bar had the same fault: each support call's cost or uses number and the Focus Fire label. Cure:
  `setText()` in `src/ui/ui.js` writes only when the words change. Measured with real mouse events, 12 presses in
  each of 8 states (1x, 8x, paused, tool armed, platoon selected, help just closed, settings just closed, battle
  just begun), held 40 to 260 ms with 1 to 3 px of movement, the HUD refreshed every 120 ms by hand on a loaded
  machine: Chromium delivered 96 of 96 before and after; the pressed text node was gone at release in 93 of 96
  before and 0 of 96 after (93 overstates play: the load stretched the presses). `tools/uicheck.js` has a new
  check, "a HUD refresh replaces no button text under the pointer": 6 replaced on main, none on the branch.
- *Sound, no definite cause.* `src/audio.js` has not changed since 22 and 23 November apart from sound
  definitions; mute and volume are not stored; `sw.js` caches only `assets/game/`; no audio files are used. In
  Chromium a tap starts the context and the sounds are not silent, so the fault is Safari's or the machine's.
  Weak points that fit the symptom, all cured in `src/audio.js`: `unlock()` resumed only a `suspended` context,
  never Safari's `interrupted` one; nothing resumed on the page being shown again; only three paths called
  `unlock()`; and a context that says `running` while its clock stands still (Safari after an output change or
  sleep) was never noticed, which would keep the tab's speaker icon lit by the looping rumble with nothing heard.
  Now every `pointerdown`, `keydown` and `touchend` calls `unlock()`, which resumes any state that is not running;
  `visibilitychange` resumes; a context whose clock has not moved between two gestures more than 1.5 s apart is
  closed and rebuilt and the stored per-sound times cleared. Tested in Chromium with faked states. **Not confirmed
  in Safari** (no WebKit here): the owner's check is to open the game, click, begin a battle and listen for the
  horn. If it stays silent, the Web Inspector's `__fx.audio.ctx.state` and `__fx.audio.ctx.currentTime` read twice
  a second apart would tell more.
- Golden all 16 identical; the UI check passes with the new check.
- Left alone: `setRoar` adds a `setTargetAtTime` event to the rumble's gain every 0.12 s and never clears them
  (harmless in Chromium); the artillery panel's per-battery line is rewritten each refresh (not a button).

**Group C, merged.** Two commits.

- *Thrown bodies.* `death()` in `src/render/fx.js` queued a blast's victim as `chunk(d.key, ...)` and
  `_fillDynamic` drew it with the built-in mesh from before the overhaul; on landing it became a flat mark. Now
  each body flies as its own model from the unit packs at the level of detail its size on screen earns, faces the
  blast and goes over backward a whole number of turns (0, 1 or 2) while its death animation plays; the time in the
  air is worked out at launch (`fx._flight`) so it lands lying flat and stays as a fallen model. A flag on the
  instance in `skinVS` (`src/render/shaders.js`) turns the tumble on and the shadow off in the air. Trolls are
  never thrown. The built-in models stay: they are the fallback with `?assets=0`, while packs load, and for debris.
  Seen in a staged blast with every type that can be thrown, at zoom 26.
- *Blinking dots, cause found and reproduced.* The triangle budget was held by feedback on the last frame's
  spending (`renderer.js`, old lines 962 to 965): over budget, `lodBias` rose until figures switched to dots; dots
  cost no triangles, so spending fell under 60% of the budget and the bias sank 3% a frame until the figures came
  back, over budget again. `render` runs while paused, so it blinked with the battle stopped, wherever figures just
  above the dot zoom cost more than the budget (a big horde in a tilted view). Reproduced in headless Chromium
  with the benchmark preset at 880 s (15,576 attackers), paused, with `UNIT_TRI_BUDGET` lowered to 0.8 M in a
  throwaway copy to stand in for the owner's larger horde: tiers per frame `3332333333332333`, the bias sawing from
  1.04 to 1.35, triangles jumping between 247k and 1,323k. Cure: `_planDetail` chooses the bias from a count of
  every unit and lying body in view by scale on screen and what each level costs; nothing is read back from the
  last frame, the bias rises at once and comes down only when the view asks for more than 10% less. Dots fade in
  over the figures across the last 30% of zoom before they take over (`DOT_FADE`). And `src/main.js` passes no
  camera shake while halted (a leftover shake never decayed in a pause and made tiny dots shimmer). After: bias,
  tier and triangle count identical on all 16 frames at each zoom, and at the real budget at or under 2.5 M.
- Golden all 16 identical; the UI check 9 of 9.
- **Not confirmed**: Safari (no WebKit here; nothing in that zoom band is Safari's own: dots are instanced quads,
  not points), and the frame cost on real hardware (`?bench` under software drawing says nothing). Bodies in the
  air (at most 260) are not counted in the plan.

**Group D, merged.** Two commits; golden re-recorded in its own (0131f6b), and the merged tree (A, C, D, E) gives
all 16 identical.

- *Old rule.* `wallReach(top) = top > 15 ? 1.2 : 1.12` for a defender on a standing wall cell: 12 m for the
  Deeping Wall walk, 21 m for the ring. Every direct-fire weapon, no mortars or howitzers, no attackers.
- *New rule* (`src/sim/sim.js`, `heightReach`): 1 at or under 2 m, else `1 + 0.12 * ((z - 2) / 10) ** p` with
  `p = ln(0.2/0.12) / ln(19/10)` (about 0.796), so 12 m gives 1.12 and 21 m gives 1.2 exactly. On a wall walk `z`
  is the section's top; elsewhere the map's walking height `map.cz[c]`. Precomputed per wall section (`segReach`)
  and per cell (`reachG`, cached on the map); `_fire` reads one array; `Sim.reachAt(x, y)` serves the UI.
- *Ranges* (rifle 210 m, MG 360 m base): valley floor 210 and 360; causeway head (11.1 m) 233.5 and 400.2;
  Deeping Wall walk and outer court (12 m) 235.2 and 403.2; ring walk (21 m) 252 and 432; inner court (23 m)
  255.5 and 438; upper court (31 m) 268.8 and 460.8. Vehicles in the outer court get it too (the sim never looked
  at the class; the setup ring now shows it).
- *Line of fire: the courts gain little until the ring is breached.* `_los` blocks any line crossing a standing
  wall cell unless the target is on a wall walk. Floor cells within reach and over 25 m away with a line of fire:
  inner court 0 of 5,595, upper court 0 of 4,749, outer court 4 of 5,443 (ring walk 7,383 of 7,383). Court troops
  can shoot attackers on wall walks; the new reach adds 24 such cells for the inner court and 36 for the upper.
  Line of sight was not touched: **open for the owner** whether court troops should fire over the ring.
- *What shows range.* The Weapon Range overlay and the setup rings read `reachAt`; the ring's label says "from
  the wall" on a walk and "from high ground" elsewhere; the hold-distance ring uses the real reach in place of a
  fixed 1.2; the V tooltip reads "Troops on a wall or high ground reach further." Cards, the inspector's Range
  line and the overlay's legend still show the base range, as before.
- *Measured.* With the ground's share forced to 1, all 16 hashes matched the old reference (the walls' bonus is
  what it was). With the rule, 4 of 16 moved (the Hornburg Garrison and the Three Hundred, both policies). Checks
  22 of 25 before and after, the same three. Matrix, stand-in commander, 3 seeds: only two presets moved. The
  Hornburg Garrison 3 of 3 before and after, survivors 203, 254, 275 to 197, 170, 226 (median 51% to 40%), horde
  left 5,122, 4,717, 4,690 to 3,958, 5,404, 3,750; the Three Hundred 1 of 3 and 1 of 3. In the keep check "fell
  back" went from 2 of 3 with 25% left to 0 of 3. Three seeds cannot tell a shift from a re-roll; not looked into.
- Left alone: `platoon.js` judges "enemy within reach" for automatic movement with the base range; `_seek` uses
  `w.range * 1.5`.

**Group B, merged.** Four commits; golden all 16 identical on the merged tree (all five groups).

- *Automatic movement.* There was already a per-platoon switch, hotkey M (`app.toggleAuto`), with every platoon
  starting on auto; no global one. Manual turns off every self-started platoon move in `_autoThink` (shift along
  a wall, the reserve's counter-attack, back for ammo under 15%, return to post, facing a flank, re-forming a
  jammed heap), the ladder-heaving parties and the auto fire mode as ammo runs low. Still on either way: a man
  shifting up to 30 m from his post for a line of fire, routing, a remnant merging into a neighbor. New: sim
  option `autoMove` (`DEFAULT_OPTIONS`, default true, so the tools and golden run as before) sets each platoon's
  start; `sim.setAutoAll(on)`; the game's setting `app.settings.autoMove` defaults to false, persists, applies
  in challenges and sandbox, and takes effect at once mid-battle; a gear-menu row "Automatic movement", Off and
  On, with a Beta tag beside the label when on. Going back for ammo is off too: Resupply, the out-of-ammo alert,
  a hand move to a cache and M for one platoon cover it. `--opt autoMove=false` already works in the tools.
  Comparison, stand-in commander, 3 seeds: First Night on 3 of 3 (median garrison left 53%), off 3 of 3 (75%);
  the Hornburg Garrison on 3 of 3 (51%), off 3 of 3 (77%), horde left 4.7k to 5.1k on, 2.0k to 2.8k off. Off is
  easier for the stand-in commander: platoons holding their posts lose far fewer men. Not run on the hard presets.
- *Anti-vehicle obstacle.* It covers attackers, not defenders: an attacker on foot in or 4.5 m behind one is hit
  by bullets ×0.7 from the ground, ×0.8 from a wall; crossbow fire has no cover test. It blocks engines (worn
  down 6 hp a tick from 1,500, about 25 s), a troll tears it loose, everyone else is slowed 20%. New card text:
  "Blocks siege engines until dragged aside. Gives attackers cover."
- *Warg riders.* Held at x = 330 m until a way in is breached (any Deeping Wall section, the culvert, the gate,
  the postern, the door from the wall into the court; ladders do not count), or six or more defenders stand on
  open ground outside (hunted, then back 12 s after), or the final assault. Note now says so.
- *Siege engines.* No engine moves itself. Hands needed and the least that moves it, pace at full crew: ladder
  6 and 2, 3.9 m/s; ram 8 and 3, 2.7 m/s; catapult 6 and 2, 1.9 m/s; tower 12 and 4, 2.5 m/s. Uruk-hai give one
  hand each; trolls are drafted only onto towers, at four hands. Once a second up to two men are drafted, the
  nearest free within 45 m with a straight walk (a troll counts as nearer), none from routed companies or walls;
  a replacement halts an engine 2.5 s. Under the least for 20 s the crew leaves and nobody is drafted for 30 s; a
  tower not moving 1.5 m in 40 s unloads (no crew) or is destroyed (stuck). So a dead pushing troll is replaced by
  the nearest troll or Uruk-hai within 45 m. Rams follow the gate field and go when the gate is breached;
  catapults stop to shoot at 80 to 400 m. Descriptions of the Uruk-hai, siege troll, ram, catapult, tower and the
  help's siege engines tip now say this, two lines each.
- Checks 22 of 25 (the same three), UI check passes.
- Left: the help's Controls row for M does not say platoons now start on manual unless the setting is on; a ladder
  party under way keeps going when the setting is switched off.

**Owner, 2026-12-01, after the merge:** sound plays again on the old deployment, so the silence was local to the
machine; the audio hardening from group E stays (harmless, and covers Safari's interrupted state). And the owner
asked whether lines of sight are worked out: court troops should see over the ring to the valley but not the
ground at its foot. Today `_los` blocks on any standing wall cell whatever its height; only the inner courts'
drums get a height test. Given to the group D worker: a wall cell blocks only where the eye line passes under its
top and parapet.

**Owner, 2026-12-01: a stuck siege tower.** Asked why a tower jammed in a crowd is destroyed. It came in with the
towers (9f2f504, 22 November) as a guard against a jam: any tower that had not moved 1.5 m in 9 s let its company
out and was removed with a death effect. Later the wait became 40 s and the case with too few hands was split off
as "abandoned" (company out, empty tower stays); the case with hands that still cannot get forward kept the
removal. No decision about it is recorded. The owner's word: "make stuck work like abandoned". Given to the group
D worker after the line of fire, so the golden is re-recorded once for both.

**Group D follow-up (Opus; commits 1e7c69d, cc10694, 974f2b3; merged in 6d4de1e).**
- *Lines of sight by height* (`_los`, `src/sim/sim.js`). The line runs eye to eye, 1.5 m above where each man
  stands. One precomputed height per cell (`losH`) says what the cell hides: a standing wall its walk plus
  `PARAPET_H` 1.1 m (the embrasure sill, now a constant in `src/config.js` shared with the mesh; merlons not
  modeled), refreshed when a section is breached; the arch through the ring counts as ring height; drums 0.5 m
  below their top as before; rock only what is below its top (the horn tower's foot up to 90 m), still nothing
  right next to either man; the mountainsides everything. Under 20 m only a standing wall hides. The two
  exemptions for men on wall walks are gone at all five call sites, replaced by skipping the run of wall cells
  under each end, so a man leans over his own parapet and is seen over it. Crossbowmen use the same rule.
  Benchmark tick 3.6 ms before and after.
- Measured (floor outside the ring, 25 to 450 m): the upper court sees 18.9% of it, the inner court only from its
  edge, the outer court none. Dead ground past the ring's foot is about 110 to 180 m from the upper court and 330
  to 440 m from the inner court (only the MG and tank gun reach that far); bearings toward the southern rock never
  clear. The ring walk now has dead ground behind the gatehouse and bastions (75 to 93% seen).
- Dropped: keeping the flat rock rule. The 4 to 10 m rock at the ring's foot then hid the whole valley from the
  courts, so the owner's ask could not be met.
- *Stuck siege tower* (`_towerGiveUp`, `src/sim/engines.js`). The alert is unchanged; the company climbs down
  where it stands, the crew lets go, the empty tower stays and is never drafted again, its section claim is
  released (unlike abandoned, which can be re-crewed), and it leaves the high-value target list. A forced test
  held a crewed tower still: given up at 40 s, alert once, battle ran out. In the 18 matrix battles: 0 stuck
  before, 1 after (Three Hundred Rifles seed 2, at 668 s, caused by the new line of sight).
- Checks 23 of 25 (was 22): throw-down now passes (25 of 128 ladders thrown down); catapults fails, keep open.
  Captains hunted 18 of 23 (was 13). Golden re-recorded: all ten battles moved, map and mesh hashes unchanged;
  on the merged tree all 16 identical. UI check passes.
- Matrix (`--policies auto --seeds 3`), wins and median survivors before → after: First Night 3/3 → 3/3, 53% →
  63%; Garrison 3/3 → 3/3, 40% → 47%; Three Hundred 1/3 → 1/3, 0% → 0%; Escalade 2/3 → 3/3, 49% → 41%; Siege
  Train 3/3 → 3/3, 35% → 32%; Flood 1/3 → 2/3, 0% → 22%. First Night's gate is now breached in seeds 1 and 2
  (rams at its foot partly in dead ground). Nothing was re-tuned.
- Left: the Weapon Range overlay ignores line of sight; ground other than rock blocks nothing (the valley floor
  is within ±2 m).

**Owner, 2026-12-01: the link preview** (sent by text, it showed the wide loading crop with the painted-out
sky on its right; wanted the standard picture). The page had no Open Graph tags, so Messages took its first large
image. Now `index.html` has `og:*` and `twitter:card` tags naming `assets/splash/share.jpg`, 1200×800, made from the
3:2 painting (`assets/splash/loading-source.webp` at a500cda, removed since). The image URL is absolute, on
helms-deep-sim.vercel.app, so it shows only once the change is on main; Messages caches a preview per link, so an
old thread may keep the old picture. `server.js` serves `.jpg`.

**Owner, 2026-12-04: dragged lines of defender infantry** ("They're being placed at a different angle and length.
Perhaps related to their platoon formation? Fix it."). Reproduced in the sandbox on open ground at 640, 470 with
riflemen: a 60 m line of 30 drawn at 0° stood as a 15.6 m line at 90°; a 57 m line at 45° the same; 12 men on a
60 m line at 90° stood 8 m long and 18 m off its middle; 60 men on a 20 m line stood 31.5 m long at 90°.
- Cause: the ghost draws `groupPositions` (a block along the drag), but the Sim that the setup preview and the
  battle are built from runs `_platoonsStart` (`src/sim/platoon.js`), which draws every ground platoon up again as
  its standard firing line (three ranks, 1.6 m files) about its men's middle, facing the horde. The drag's angle and
  length are thrown away. Rotate (`[` `]`) on a ground platoon has no effect on the men for the same reason.
- Fix (commit 767eb26, and the one after it): a platoon the player has given a line (hand-placed, on the ground, with a width: `drawnLine` in
  `src/scenarios.js`) has one layout, `linePositions`, used by the ghost, the outline, `fitCount` and the Sim: along
  the drag, from end to end of it, in as few ranks as hold the men at 1.6 m files (a long line is one rank spread over
  its length, a short one stands deep), ranks 1.7 m apart either side of the line and staggered a third of a file as
  in `_lineSlots`. `_spawnGroup` notes the line's direction (`gLine`); `_platoonsStart` leaves those men where they
  were put, turns them to the side of the line the horde is on, and sets the platoon's facing from them. Formations
  put down with a click, and every preset, are drawn up as before (the golden does not move).
- The places do not depend on which way the men face, so the ghost needs nothing from the Sim.
- Where the line crosses ground nobody can stand on, the files are shared out over the rest of it and a place lost
  at an edge is made up by a rank further out (up to six a side). Tried first and dropped: skipping the bad places
  and letting `fitCount` cut the count. Each cut spread the men over the whole line again, back onto the wall's
  foot, and 40 men on an 81 m line across the Deeping Wall came down to 5. Now 40 of 40.
- Rotate (`[` `]`) on a platoon placed with a click turns the line it really stands in (`app.editGroup`: the Sim's
  facing there, `sim.threatAt`, and the natural length, `lineLength`); it is a drawn line from then on. Measured: a
  clicked block of 30 stood at -88.7°, then -76.3° and -61.3° after two presses, 15.5 m long each time.
- Measured after, same four drags: 30 on 60 m at 0° stand 59.8 m long at 0.1°; at 45°, 56.7 m at 44.8°; 12 on 60 m
  at 90°, 60 m long about the line's middle; 60 on 20 m, 21 m long (the stagger) in 5 ranks, 6.9 m deep. Headless,
  every man stands on a place the ghost shows (worst offset 0); a line drawn either way round faces west in a
  challenge; two drawn lines and a clicked block within 4 m still join as one platoon, the block alone drawn up.
  In a 120 s battle no man of a one-rank line moved from his place.
- Checks on the final tree: golden all 16 identical; `npm run checks` 23 of 25 as on main (catapults fails, keep
  open); `npm test` 8 of 8; `npm run uicheck` 12 of 12, with two new cases (40 riflemen dragged on open ground: a
  72 m line stands from 0.0 to 72.3 m along it and 0.0 m off it; a 20.5 m line stands on it in ranks, 2.6 m deep).
- Two ranks are set a sixth of a file either way, not one rank a third: the first way overhung one end by a meter.
- Preview: https://helms-deep-sim-git-claude-bold-bardeen-dpx7is-macleanshea.vercel.app (made on purpose with
  the Vercel connector from commit 66603a3; pull request macleanshea/helms-deep-sim#20).
- Not changed in this step: the ghost of a click (the next entry changes it). A column drawn toward the horde
  faces sideways and, once firing, its men look for clear lanes as the rules have it (`src/sim/posts.js`). A platoon
  that moves in the battle forms its standard line where it goes, not the drawn one.

**Owner, 2026-12-04: "fix the click placement too"** (the ghost of a click showed a square block; the Sim then
stood the men in its firing line facing the horde). Commit 31eca49.
- A click with men who fight as a platoon, on the ground or a court, now puts down that firing line itself:
  `placement` (`src/main.js`) gives the formation the line's length (`lineLength`: 30 men are 10 files of three,
  14.4 m) and its angle (`hordeAng`: at right angles to `sim.threatAt` at the pointer), and marks it `auto`. It is a
  drawn line like a dragged one (`drawnLine`, `src/scenarios.js`), so the ghost, the outline and the Sim use one
  layout and the Sim leaves the men where they are shown. A lone man (no length) stands where he is put; the Sim
  used to set him a third of a file aside.
- `auto` means the line still turns with the horde, as a clicked platoon always did: `rebuildPreview` sets each such
  line's angle from the horde as it stands and builds the Sim once more if one changed (so only after the horde is
  moved in the sandbox); moving the formation re-aims it as it goes; changing its count re-sizes it. Turning it by
  hand (`[` `]`) drops `auto` and it stays as turned. That replaces the special case added to `app.editGroup` in the
  entry above. `startBattle` rebuilds a stale preview first when there is such a line.
- Chosen over drawing only the ghost that way and leaving the Sim to draw the men up: the Sim joins a formation
  put down within 4 m of another and draws the pair up again as one line about their common middle, and slides
  lines off ground already taken, so a ghost drawn from the pointer alone would be wrong whenever a platoon is
  put down beside another, which is the usual case. Showing exactly what the Sim would do needs a Sim built per
  frame.
- What that costs: formations clicked down close together are no longer sorted into one tidy line. They are still
  one platoon (joined as before), each on the line its ghost showed, and lines put on top of one another overlap
  (three clicks of 30 within 8 m stand interleaved). Anything else in the game already stacks this way.
- Measured in the browser (challenge and sandbox, riflemen at 630, 470): after one click and after three close
  together, every man stands on a place of his formation's layout (worst offset 0.000 m); with the sandbox's horde
  mirrored north to south the lines turned with it and still matched; the battle begun from there has all 91
  defenders where the preview had them (worst 0.000 m).
- A lone clicked man stands on his place (0.000 m); a clicked 30 given a count of 75 is 38.4 m long; moved, its
  line re-aims at the horde (-90.4° to -91.6°); turned once it is 15° on and no longer `auto`, and stays so when
  the horde is moved.
- Checks on the final tree: golden all 16 identical; `npm run checks` 23 of 25 as on main (catapults fails, keep
  open); `npm test` 8 of 8; `npm run uicheck` 13 of 13 (a new case: a click of 40 on open ground stands 20.8 m
  long about the point clicked, square to the horde's bearing). The UI check takes over ten minutes when
  `npm run checks` is running beside it; alone, about three.
- Text: "a block" is now "a formation" in the setup tip and in Help, Controls, Click (infantry no longer go down as
  a block; the ghost shows what does).

**Owner, 2026-12-05: "No, with the click action placed on open ground they should all face in the same direction,
parallel to the attacker sightlines, the angled formation should only occur on the walls. Same placement mechanic as
vehicles."** This replaces the click of the entry above (the line turned to the horde); the drag is unchanged.
- A click with defender infantry on the ground or a court now puts down what it puts down for vehicles: the grid
  block of `groupPositions` at the fixed angle (`ang` 90°, `w` 0: ranks across the valley), marked `block`
  (`placement`, `src/main.js`). Nothing reads where the horde is. `auto`, `hordeAng`, `lineLength`, the second
  preview build in `rebuildPreview`, the rebuild in `startBattle` and the public `Sim.threatAt` are gone
  (`_threatDir` is as on main).
- `src/scenarios.js`: `placed(def, g)` is a platoon put down by hand on the ground; `drawnLine` is one of those
  with a length and no `block` (a drag); anything else placed is a block. For a block of men who fight as a platoon
  the grid differs from the vehicles' in three ways, all so that the ghost is exactly where they stand and fire:
  no scatter; at most three ranks deep (`colsFor`: a fourth rank has no line of fire past three, `src/sim/posts.js`,
  and would walk off to find one); a lone man on the point clicked (the plain grid stands one unit half a spacing
  aside). 40 riflemen are 14 files by 3 ranks, 26 by 4 m.
- `src/sim/sim.js`, `src/sim/platoon.js`: the Sim leaves every placed platoon where it was put (`gLine` now also
  holds blocks). The men of a block all face the way the block does, (-sin `ang`, cos `ang`): due west, up the
  valley, as placed; turned with `[` `]` they turn with it. The men of a dragged line still face the side of their
  line the horde is on.
- Walls: a click on a wall is also marked `block`. Dragged off the wall it becomes the squared block again (`w` 0,
  90°), where a run drawn along the wall keeps its angle and length as before. A block dragged onto a wall takes
  the length a click there would give it (two deep), where it used to get 4 m.
- Turning a block no longer gives it a width (`app.editGroup`); its width is what its count makes it. A group saved
  before this change without `block` and with no width is treated as a block.
- Text: the setup tip and Help, Controls, Click say "a block" again, as on main.
- Measured headless (challenge and sandbox, riflemen at 630, 470; `ang` 90°): blocks of 1, 2, 3, 5, 10, 20, 40 and
  75 stand on their layout's places (worst offset 0.000 m) in 1, 1, 1, 2, 2, 3, 3 and 3 ranks, every man facing 180°,
  the platoon's facing (-1, 0); the same with the horde mirrored north to south; turned 15° every man faces -165°.
  A battle from a block of 40: nobody has moved after 20, 40 and 70 s (no man looking for a lane). After 120 s
  the 40 have routed (22 left, in front of the wall against 18,000); a block of 75 has 60 left, none moved.
- Measured in the browser (challenge): the ghost of a click of 40 and the men placed are the same 14 by 3 block;
  worst offset 0.000 m and all facing 180° after the click, a count of 75 from the inspector, a move, the horde
  mirrored, and a roster count of 30; turned once all face -165°. A lone man stands on the point clicked. 6
  machine gunners the same. 20 clicked on the Deeping Wall man the parapet facing out; dragged 60 m west they are a
  block at 90° facing 180°; dragged back they man the parapet again (15 m).
- Checks on the final tree: golden all 16 identical; `npm test` 8 of 8; `npm run uicheck` 13 of 13 (the click
  case now reads: 40 of 40 placed, 3 ranks across the valley, the block's middle 0.00 m from the click, 40 looking
  up the valley). `npm run checks`: 23 of 25, as on main (catapults fails at 58% of losses, keep is open).
- Preview: https://helms-deep-sim-git-claude-bold-bardeen-dpx7is-macleanshea.vercel.app (made on purpose with the
  Vercel connector from commit cc2f2d2, which holds the final code; pull request macleanshea/helms-deep-sim#20).

**Owner, 2026-12-05: eight notes on the preview** (with a screenshot of a firing line in battle).
1. "They should be placed in the square formation": a click puts down the vehicles' square block again (40
   riflemen: 9 files by 5 ranks). This answers the question in the entry above. `colsFor`, `src/scenarios.js`.
2. "Once combat starts they should move to find a firing position with line of sight (what happens if auto movement
   is off?)": they already do, and on manual as on auto. A man who has no lane past his friends (more than two
   standing within 6 m ahead, `src/sim/posts.js`) looks for one when the horde's front is within one and a half times
   his reach (`_seek`: a sidestep of up to 6.5 m or a step forward, never more than 30 m from his post). It is the
   man's own adjustment, not a platoon move, so auto movement does not gate it. Measured headless (block of 40 at 630,
   470, challenge): the same on manual and on auto, men moving a few meters as the horde closes, every survivor with a
   line of fire. Not done: a man who cannot see over a wall (a court) does not move to find sight; on auto his
   platoon may be sent to a stretch under attack, on manual he holds. Asked in the pull request.
3. "The firing range radius should reflect the actual placement of the soldiers": the rings round the ghost and a
   selected formation in setup are now the outline round every man's circle (`reachRing`, `src/main.js`; the convex
   outline, by the support function in 72 directions), and the minimum range ring is where no man can fire (the
   intersection of their minimums, none if they stand too far apart). A selected formation's men are taken from the
   preview (the Sim records which men each setup formation became: `setupMen`).
4. "Fix the weapon range overlay to account for line of sight (courtyard over walls, etc.)": Weapon Range now shows
   the ground each weapon can hit as the battle decides it: within reach (height adds as before), seen (`Sim._los`:
   standing walls, the rock, the courts) and, for a man on a wall, within its arc (`_arc` in `src/sim/posts.js`).
   `src/render/reach.js`: shooters thinned to one per 12 m square and level (at most 300 a weapon), a node every 8 m,
   each valued by how far inside the covered ground it is, the edge traced by marching squares into closed outlines;
   outlines under 600 m² are left out (specks of hillside). Riflemen in the outer court cover 105 of 250 nodes inside
   the ring and 323 of 1,718 outside it within 200 m (all of both before).
5. "Improve the performance": both overlays are drawn from those outlines (a few hundred points a weapon) instead of
   up to 260 circles a weapon composited twice through a full-screen layer. Weapon Range is worked out 4 ms a frame
   until done (the whole garrison is about 70 ms of work in Node), and again every 3 s only if a shooter has moved
   or a wall has been breached; Artillery Range when a battery moves. In the browser check (software rendering,
   Hornburg Garrison 60 s in) the 2D overlay took 82 ms a frame with Weapon Range on and 19 ms with Artillery Range;
   now 0.7 and 0.5 ms once worked out. `app.overlayMs` holds the overlay's time for checks.
6. "Why are soldiers not consistent in their firing positions (e.g., prone in the rear)?": posture went by the lane
   alone (0.5 m either side): a firing line's ranks stand a third of a file (0.53 m) aside, so every rank found its
   lane empty and lay prone, and a man who stepped into a gap lay down behind the others. Posture now goes by the
   ranks of friends just ahead in a band 1 m either side: none prone, one kneeling, more standing. Who may fire is
   unchanged. Kneeling and standing men are easier to hit (0.75 and 1 against 0.6 prone), so the garrison loses a
   little more: golden moved 7 of 16, every result the same (re-recorded).
7. "What are the arrows?": the garrison's own tracers (rifle and machine gun), drawn as a glowing wedge 0.42 to 0.5 m
   wide that reads as an arrow close up. Now 0.1 m (rifle), 0.13 m (machine gun), 0.22 m (autocannon); the shader keeps
   them at least 1.6 px wide far off. The attackers' crossbow bolts are small dark streaks, unchanged.
8. (mid-turn) "Also fix the fallback feature. Match the tooltip": the Fall Back button pulled back everyone even with
   troops selected; only R honored the selection. The button now does what R does. Tooltip: "Pulls the selected
   troops back into the Hornburg. With none selected, all infantry outside it fall back."; Help reworded to match.
- Text: the Weapon Range tooltip says "Shows the ground each weapon can hit, for the selection or the whole garrison.
  Walls and rock block sight; height adds reach."
- Checks on 90bb121: `npm run checks` 23 of 25 as on main (catapults fails, keep open). `npm run uicheck` froze the
  page on the short drag on open ground, twice, on an idle machine too. Cause: the dashed range ring round the
  ghost. With the camera close, a point of the ring just in front of it projects tens of thousands of pixels off
  screen (84,000 px measured), and dashing a path that long tied the page up for minutes. `ring` on main has the same
  exposure; the ring round every man made it likelier. Fix: paths through projected points are clipped to the screen
  plus 300 px before they reach the canvas (`clipPath`, `clipSeg` in `src/main.js`): a whole outline as a polygon
  (Sutherland-Hodgman, so fills stay right), a path the camera breaks a segment at a time. Used by `ring`,
  `reachRing`, the overlay outlines (`drawField`) and the dashed single lines.
- Found on the way: the dashed line along a drag in setup was never drawn. `S()` returns one shared array, so both
  ends were the same point. Now it is drawn.
- After the fix (50a9c65): `npm run uicheck` 13 of 13 (the short drag no longer freezes the page). Screenshot of a
  close-up drag: the dashed line along the drag now shows beside the men.

**Owner, 2026-12-05: "So all of these riflemen have line of sight and are firing?"** (screenshot: a clicked block
of 997 riflemen in front of the wall, 00:04, paused), then "that is the reason they haven't shifted?", then "Build it,
spread out sideways and forward".
- Measured on the old rule (headless, block of 997 at 560, 470, garrison horde): at 00:04 nobody is in reach (horde
  front about 290 m off). From 40 s, 911 of 959 in reach counted as having a line of fire; 962 of 997 fired at least
  once, the 24th rank through 22 ranks of friends. Cause: on the flat a friend blocked only within 6 m ahead and
  0.5 m either side, and a block's ranks are 2 m apart: never more than two men in that lane, however deep the block.
  (A drawn line's ranks, a third of a file aside of each other, fooled it the same way.) So nobody was blocked and
  nobody looked for a place; auto movement had nothing to do with it.
- Built (`src/sim/posts.js`):
  - On the flat a man's rank is the number of ranks of friends ahead of him along his formation's facing (not his
    aim), 60 m out and 1.1 m either side; friends closer than 0.9 m in depth are one rank. More than two: no line of
    fire. Walls are unchanged (6 m lane, 0.5 m).
  - A blocked man looks, nearest first: forward into a gap behind the front of his formation (never past it), then
    out to either side in 1.6 m steps, level with the front (the first three ranks' depths) or else at his own depth,
    up to 150 m from his post. A place must leave the line through it (60 m before and behind) no more than three
    ranks deep, counting men already walking to a place in it (`resU`, set in `_goPost`, held for the walk), so he
    stands in front of nobody. Finding nowhere, he waits about 8 s before looking again.
- Tried and dropped:
  - Sideways by his aim: men aiming 30 to 40 degrees off went "sideways" on a slant; the block dissolved into a crowd
    190 m deep with 6,000 moves. Now by the formation's facing.
  - Ranks counted along his aim: a man in a three-deep wing aiming 40 degrees off crossed the next files and counted
    as blocked, and moved again and again (median 6 moves each). Counted along the facing: 8 of 108 such men remained.
  - A 30 m line of fire: the old back ranks, 40 m behind the new front, kept firing over it. 60 m blocks them.
  - Forward steps from the front rank: the front crept 20 m toward the horde. Forward only up to the front.
- Measured now (same block): from 70 s about 690 to 740 of 860 to 920 in reach have a line of fire (against nearly
  all before); about 100 still walking out to the flanks at 120 s; the block becomes one line about 380 m long, a few
  ranks deep, its front within a few meters of where it stood. Moves: 2.9 a man. The whole battle ran in 6.1 s
  against 4.0 s: the search is 7% of it, the rest more horde alive.
- Golden: 7 of 16 differ, every result the same (re-recorded, 0d7a9b2). Hornburg Garrison with the stand-in commander,
  seed 1, ended 311 of 497 left (65 before). Five seeds old and new (`tools/matrix.js --presets garrison --policies
  auto --seeds 5`): 5 of 5 wins both; survivors 65, 283, 168, 210, 303 before and 311, 298, 253, 196, 299 now (median
  42% to 60%). The old rule alone spans 65 to 303, so seed 1 was a low draw, not a shift to pin on this.
- The same block in the sandbox (the screenshot's setting: its horde reaches the block and it routs, under either
  rule): old rule, fire from 30 s by 700 to 760 men, routs at about 80 s with 545 left, 506 at 120 s; new rule, fire
  by 300 to 600 while the ranks walk out, routs at about 95 s with 450 left, 396 at 120 s. A deep block is now worth
  less in its first minute, as it should be: its rear ranks were firing through their own men.
- In the browser (screenshots, sandbox, 997 in a block): at 01:30 the block is one thin line across the valley, a few
  ranks deep, with men still walking out at its ends.
- `npm run checks`: 24 of 25. Every lanes check passes (no wandering: 26 m at most, limit 31); catapults fails as on
  main; keep, open on main, passed this run (it sits near its limit and has flipped before: not claimed as fixed).
- Comment in `src/scenarios.js` (the firing line's stagger) corrected: it no longer makes lanes.

Preview of bc2a506: https://helms-deep-g6httkrue-macleanshea.vercel.app (PR description updated to match).

**Owner, 2026-12-05: pictures for the command bar** (three options to replace the drawn icons).

- *What there is.* Three sets of ten pictures, one for each button of the bar (`ICONS` in `src/ui/ui.js`: air,
  gunship, fire, focus, supply, reinforce, retreat, zones, ranges, losses), made with the image model
  `gpt-image-2.6-sunburst` at 1024 px, quality high:
  - **painted** (painted tiles): a scene in the style of the unit paintings, which were given as references
    (`assets/units/howitzer`, `cache`, `mine`, `ifv`). The picture fills the button and the name stands on a dark foot.
  - **cutout** (painted cut-outs): one painted object on a transparent background, standing on the button's glass.
  - **emblem** (one-color emblems): a white linocut mark. The sheet is used as a CSS mask and the button's text
    color is the ink, so the lit states (armed amber, on red) color it as they did the drawn icons.
- *Where it is.* `tools/cmdicons.py gen` asks the model and keeps each picture, with the prompt that made it, in
  `tools/assets/cmdicons/src/<set>/`; the style and subjects are `tools/assets/cmdicons/prompts.json`.
  `tools/cmdicons.py build` packs a set into one row of ten 192 px tiles, `assets/ui/cmd/<set>.webp` (103, 146 and
  62 KB). Pictures of each set in the bar are in `docs/progress/command-icons/`.
- *The trial switch.* `?icons=painted`, `?icons=cutout` or `?icons=emblem` on the game's address shows that set
  (marked TRIAL in `src/ui/ui.js` at the command bar and in `css/style.css` after `.cmd.cooling svg`). Without it
  the bar is as before, so nothing changes for a player until a set is chosen.
- *The image model.* `gpt-image-2` (what `tools/assets/generate.js` uses) refuses a transparent background;
  `gpt-image-2.6-sunburst` gives one. It refused the cut-out for Target Artillery three times (a lone shell, then a
  lone mortar: "illicit" or "violence"), though it painted both in a scene and drew the mortar as an emblem. That
  cut-out is a target board with dividers instead; no wording was tried to get the weapon past the refusal.
  Dropped after a look: the cut-out for Focus Fire as tracer rounds (it painted six cartridges in a ring), now a
  burst of light; the emblem for Reinforce with helmets that read as an older army's, redrawn with modern ones.
- *A fault found on the way.* The first run of `gen` lost four painted pictures to "Missing required parameter:
  'prompt'": six threads each wrote the reference PNGs while others were uploading them. They are now written once
  before the threads start.
- *Checked.* Each set in a battle (Hornburg Garrison, 70 s in) at 1680 and 1366 px wide, with one button cooling, one
  armed and one overlay on. `npm run uicheck` passes with no failures and `npm test` 8 of 8 (the
  golden hashes cannot move: nothing under `src/sim` or the map changed).
- *Preview.* https://helms-deep-bgcn5sws5-macleanshea.vercel.app (commit 178287b, built and ready), with
  `?icons=painted`, `?icons=cutout` or `?icons=emblem`. It could not be opened from the session (its network
  refuses vercel.app), so the sets were seen only on the local server.
- *Open for the owner.* Which set. On choosing: remove the other two sheets and their sources, the switch and the
  drawn `ICONS`; the name `painted`, `cutout` or `emblem` then goes from the class names. Single buttons can be
  redone (`gen <set> --only <id> --force`, about a minute each).

**Owner, 2026-12-05: "go with option 1"** (the painted tiles).

- The painted set is the command bar's only pictures. `assets/ui/commands.webp` (the same file as the trial's
  `assets/ui/cmd/painted.webp`, byte for byte after a rebuild) is the sheet; `.cmd .pic` in `css/style.css` shows a
  button's tile, and `PICS` in `src/ui/ui.js` is the order, which is "ids" in `tools/assets/cmdicons/prompts.json`.
- Removed: the `?icons=` switch, the drawn `ICONS` and their `.cmd svg` rules, the cut-out and emblem sheets,
  their sources and prompts. `tools/cmdicons.py` now knows one set (`gen`, `build`). The comparison pictures stay
  in `docs/progress/command-icons/` as the record of what was offered; `final.jpg` there is the bar as merged.
- The sheet is fetched when the UI is built (`new Image()` in `ui.js`): the bar is hidden until the battle, and a
  hidden element's background is not fetched, so the first battle would have opened with unpainted buttons.
- If the sheet cannot be loaded a button is dark, with its key, cost and name as before.
- Checked: the bar in a battle at 1680 px wide is the trial's picture; `npm test` 8 of 8; `npm run uicheck` with
  no failures.
- Preview: https://helms-deep-6613ygeb7-macleanshea.vercel.app (commit 5509125, built and ready; not opened from
  the session, whose network refuses vercel.app). The pull request is marked ready.
- Left: the full-size paintings (2.9 MB) are only under `tools/`, which the deployment ignores.

**Owner, 2026-12-05: "redraw resupply so that more of the crate is visible above the label".** The first painting
hung the crate in the lower half, where the name's dark foot covers it. Its subject in
`tools/assets/cmdicons/prompts.json` now asks for the crate large in the middle with its underside no lower than
the middle of the frame, on short cords, the canopy allowed to run off the top. Repainted once (`gen --only supply
--force`, then `build`): the crate spans about 30 to 68% of the height and stands clear of the name; the canopy
is cut by the top edge and shows as a band above the crate. `final.jpg` is retaken. Only the sheet and the
painting changed, no code. Preview: https://helms-deep-9kojli69u-macleanshea.vercel.app (commit 5650818).

**Owner, 2026-12-06: "Resolve the merge conflicts and then merge."** Main had moved on with
macleanshea/helms-deep-sim#21 (the painted command bar pictures). Two conflicts:
- `src/ui/ui.js`, the Fall Back, Artillery Range, Weapon Range and Losses buttons: main dropped the `ICONS` argument
  from `addCmd` (pictures now come from the painted sheet); this branch had changed Fall Back's action and two
  tooltips. Kept main's signature with this branch's tooltips and `app.retreat(true)`.
- `docs/worklog.md`: both sides added a Next item and entries. Kept both, this branch's entries first, then main's.
After the merge: `npm run golden` all 16 identical, `npm test` 8 of 8 (the merge brings no sim change, so
`npm run checks` was not rerun).

## Tutorial mode and scenario picker (2026-12-06)

**Owner, 2026-12-06** asked for a tutorial mode beside Challenge and Sandbox (the default and the first of three, in
the order Tutorial, Challenge, Sandbox), a multi-step walk through the UI, placement and the battle that takes over
today's opening pop-ups and says how Challenge and Sandbox differ; more structure in the scenario picker in every
mode (section dividers, clearer difficulty and Build labels); and the suggested garrison taken away from the player
in Build challenges while the golden tests keep it. The work is done by subagents sized to each piece.

**The owner's decisions (same day):**
- Build scenarios start with the horde only in every mode (the sandbox no longer lays out the suggested garrison).
- Tutorial stays the default on the welcome dialog, also after it has been finished.
- The welcome dialog appears on every load.
- The tutorial has its own scenario.
- No lesson on building a garrison to a budget: the tutorial only says that a Build challenge asks for it. It does
  explain how scoring and medals work.

**What was found before building:**
- The two modes are told apart by `app.isSandbox()` (`setup.options.sandbox`). That stays; a new `app.play`
  ('tutorial' | 'challenge' | 'sandbox') sits beside it, and the tutorial plays under challenge rules.
- First-run guidance today: `ui.showWelcome`, `ui.coach` (the pointer at the picker), `ui.camCoach` (the camera
  card), all in `src/ui/ui.js`. None remembers being shown.
- The golden tests, `checks.js`, `maplint.js`, `plot.js`, `matrix.js` and `headless.js` build the suggested garrison
  with `buildPreset(map, key, sandbox, 'ref')`. None uses the button or `app.useSuggested`, so removing those moves
  no hash.
- `tools/uicheck.js:28` and `tools/shots.js:109` click `#wlChallenge` (kept) and `#camOk` (goes with the camera card:
  the tools change with it).

**Specification.**

*Piece 1, suggested garrison.* Remove the "Load suggested garrison" button and tooltip, `app.useSuggested`, the
`.suggest` styles and the README's lines on the button. In `buildPreset`, a Build scenario with no `garrison`
argument starts empty in the sandbox too. Keep `ref`, the `garrison` argument and every tool as they are; a comment on
`ref` says it is for the tools and is not offered to the player.

*Piece 2, picker.* The native `<select id="preset">` becomes a button that opens a grouped list (a listbox with
arrows, Enter, Esc, first-letter typing; closes on an outside click). Closed, it shows the name and tags ("The Escalade
· Build · Medium"). A row: the name; a difficulty tag (Easy green, Medium amber, Hard red, the word always shown);
a "Build" tag on Build scenarios; a dim line of facts from the data ("7,500 attackers · 3 waves · 2,700 pts"; the
requisition only for Build); in a challenge the best score and medal on the right (the separate `#presetBest` label
goes). Sections: Challenge "Garrison issued" (First Night, The Hornburg Garrison, Three Hundred Rifles) with the line
"The garrison is placed. Command it." and "Build the garrison" (The Escalade, The Siege Train, The Flood) with "The
garrison is yours to choose and place."; Sandbox "Start empty" (Blank Map) and "Start from a scenario" (the six).
`ui.setPreset(key)` and `ui.refreshPresetList()` keep their names; the tools set scenarios through `app.loadPreset`.

*Piece 3, tutorial part one.* `app.play`; `app.enterMode('tutorial')`; three buttons in `#modeSw` and three cards on
the welcome dialog in the order Tutorial, Challenge, Sandbox, Tutorial highlighted and taking Enter and Esc (card
text: "Learn to place troops and command a battle, step by step." · "Start the tutorial →"). `#wlChallenge` keeps its
id. A hidden scenario `tutorial` in `src/scenarios.js` (cut down from First Night, a fixed seed, a few minutes long:
part of the garrison issued, a first wave with ladders, a second with a ram; `hidden: true`, `tutorial: true`), not
scored and never written to the best scores. `src/ui/tutorial.js`: steps as data (what it points at: a control, a map
point, or nothing; a title and at most two short sentences; how it ends: Next, or a test of the game's state; whether
the battle waits), a card with the lesson's name, "Step n of N", Back, "Skip tutorial", and "Show me" after 20 s on a
step that waits for an action. It reuses `#coach` and `.coach-card`. Progress per lesson under `hd-tutorial-v1`; in
Tutorial mode the picker lists the lessons with a check on those finished. `ui.coach` and `ui.camCoach` and their
callers go (the camera keys stay in Help). Lessons: 1 The field (3 steps: the place; zoom, pan, rotate; reset the
view), 2 Place the garrison (6: pick Rifleman and click a block; drag a line along the wall; formation size; select,
move, rotate, delete; a Mortar battery and an Ammo Cache with the range ring), 3 Read the night ahead (3: Forces and
requisition; Waves; Begin battle).

*Piece 4, tutorial part two.* A tutorial hold beside `app.paused` and `ui.modalOpen()` where the frame loop decides
whether the battle runs. Battle steps start on alerts with a clock fallback. Lessons: 4 Command the battle (8: pause
and speed; clock, dawn, the force bars and the rout mark; select and move a platoon; fire mode; auto; G to the alert
when ladders go up; send the reserve to the foothold), 5 Support and artillery (3: command points and one support
call; Target Artillery; Focus Fire on the ram), 6 After the battle (the report; how a challenge is scored and what the
medals are, from `src/score.js`; Challenge beside Sandbox as a table, also put in Help in place of the two-row Modes
block; the two kinds of challenge, saying only that a Build challenge has the player choose and place the garrison on
a budget; then "Play First Night" and "Open the sandbox"). `tools/uicheck.js` gains: the tutorial runs first step to
last on each step's "Show me"; a Build challenge's setup has no control that fills the garrison; the picker's sections
in each mode.

**Decided and why:** one pull request on the session's one branch, with the four pieces as separate commits (the
plan had four pull requests; the session may push to one branch only). The tutorial lives in its own file to keep
out of the way of other sessions working in `ui.js` and `main.js`.

**Pieces 1 and 2 built (2026-12-06), by two subagents in worktrees, merged at 7d6933e.**
- Piece 1 (870d50e): the button, `app.useSuggested` and `.suggest` are gone; `buildPreset` starts a Build scenario
  empty unless a `garrison` is asked for, in the sandbox too; README says so. `npm run golden` all 16 identical,
  `npm test` 8 of 8. Not looked at in the browser on its own.
- Piece 2 (e07e1fb): `src/ui/picker.js`, `createPicker(button, { onChoose, label })` returning `{ setSections,
  setCurrent, close, isOpen }`; sections are `[{ title, note, rows: [{ key, name, tags: [{ text, kind }], facts,
  right, done }] }]` (kind: easy, medium, hard, build). In `ui.js`, `presetSections()`, `presetRow` and
  `refreshPresetList` are the only places tied to `PRESETS`: the tutorial's lessons go in through them.
  `presetFacts(map, key)` in `scenarios.js` gives the row's figures (it saves and restores the group-id counter that
  `buildPreset` restarts). `ui.pickerOpen()` stops the game's keys while the list is open. `#presetBest` and
  `ui.showBest` are gone. `npm test` 8 of 8, `npm run uicheck` all pass with two new picker checks, quick golden 6
  identical. Seen at 1440, 1280 and 1040 px wide.
- After the merge: `npm test` 8 of 8.
- Known and left: at 1040 px the Defenders and Attackers labels in the top bar are clipped, as before the change.
  Closing the list on a mode change or at the battle's start is in the code and not tried by hand.

**Piece 3 built (2026-12-06), tutorial part one.** Commits a9d69ae (the whole of it), then the fixes and checks after.

*What there is now.*
- `app.play` ('tutorial' | 'challenge' | 'sandbox'; null until the welcome dialog is answered) beside `app.isSandbox()`,
  which is unchanged: the tutorial plays under challenge rules (`isSandbox()` false). `app.enterMode(mode, key =
  'garrison')`: Challenge and Sandbox open on `key` (Skip tutorial passes 'first-night'); Tutorial calls
  `app.tutorial.start()`. Leaving the tutorial by the mode switch calls `app.tutorial.stop()`.
- `#modeSw`: Tutorial, Challenge, Sandbox, the active one marked by `app.play`; each has a tooltip, the same words as
  its welcome card (`MODE_TIPS` in `ui.js`).
- The welcome dialog: three cards, Tutorial highlighted, focused, and taken by Enter and Esc (`wlTutorial`,
  `wlChallenge`, `wlSandbox`). `.wl-modes` is three columns, one under 700 px wide. Seen at 1440, 1280, 1040 and 390.
- `ui.coach`, `ui.camCoach`, `ui.hideCoach`, `ui.hideCamCoach`, `#coach`, `#camCard`, `#camOk`, `#coachOk` and their
  css are gone; `ui.closePopups` closes the settings menu only. The camera keys stay in Help (`CAMERA`). `grep -rn
  "coach\|camCard\|camOk" src tools css index.html` finds nothing. `tools/uicheck.js` no longer clicks `#camOk`;
  `tools/shots.js` hides `#tutorial` in place of `#coach,#camCard`.
- The scenario `tutorial` (`src/scenarios.js`, `hidden: true`, `tutorial: true`, `budget: 4000`): issued garrison of 71
  (36 riflemen, 4 machine gunners, 4 grenadiers along the middle of the wall; 8 riflemen and 2 anti-armor gunners on the
  Hornburg; a commander; an ammo cache; the reserve platoon of 16 below the wall; a belt of wire), 1,487 attackers in two
  waves (Ladder assault, 703 on the field with 6 ladder crews; Siege assault, 784 with the ram and 2 ladder crews), dawn
  after 480 s, seed 1. Its `ref` (a version of what lesson 2 has the player place: a rifle line on the wall, a court platoon,
  4 mortars, a second cache) is laid out when a player jumps to lesson 3, and `tools/maplint.js` stands it
  (`buildPreset(map, 'tutorial', false, 'ref')`). `buildPreset` now takes the budget from `p.budget` whenever a preset
  has one (only the Build challenges did, and they still do), and sets `twoDeep` for the tutorial too. `app.loadPreset`
  takes a fourth argument, the garrison, passed to `buildPreset`.
- Not in any list: the picker's sections filter on `hidden` (`presetSections`), as do `tools/checks.js` (both places) and
  `tools/matrix.js`; `tools/golden.js` names its battles. Never scored into the best scores: `src/main.js`, the `end`
  event, asks `app.tutorial.reportScore(sc)` instead (null now: the report shows no score box and no "not scored" line).
  The roster's requisition line leaves off "Unspent points add to your score" in the tutorial.

*The engine (`src/ui/tutorial.js`, `createTutorial(app, ui)`, made in `main.js` right after `buildUI`).*
- A lesson: `{ key, name, phase: 'setup' | 'battle', prepare(jumped), steps }`. `prepare` puts the map in the state the
  lesson needs: with `jumped` true when the player picks the lesson, or the tutorial resumes there; false when it
  follows on from the lesson before. Lessons 1 and 2 reload the tutorial scenario when jumped to; lesson 3 loads it with
  `ref` and opens the order of battle.
- A step (all fields but `id` and `title` optional): `id`; `title`; `body` (HTML, at most two short sentences);
  `target` (a CSS selector, an element, a map point `{ x, y, z?, keep: [{ x, y }] }` projected each frame with
  `app.project` and ringed, `keep` being map points the card must stay off, or null; or a function returning any of
  these, read every frame); `enter()` returns a snapshot of the state; `watch(s)` runs every frame before `done`;
  `done(s)` is the predicate polled every frame (no `done`: the step ends on Next); `checks: [[label, keys, (s) =>
  bool]]` rows ticked off as the player does each part; `keys: [[keys, what]]` rows under the body; `showMe(s)` does
  the step (offered as "Show me" after 20 s on a step with `done`); `hold` (the battle waits while the card is up);
  `start: { alert: RegExp, at: seconds }` (the step waits, card hidden, until a toast's text matches or the battle clock
  reaches `at`: for the battle lessons; untested until a step uses it); `next` (the Next button's label).
- Hold: `app.tutorial.holds()` is read in the frame loop beside `app.paused || ui.modalOpen()` (one line in
  `main.js`). It is true while a step with `hold` shows its card.
- How alerts are seen: the engine wraps `ui.toast` (every alert and banner of the battle is toasted) and keeps the last
  40 texts with the battle clock. It also wraps `app.homeView` to count presses of Home.
- Where the battle lessons hook in: when the battle begins (Begin battle, Enter, or Show me on the last step), the engine
  goes to the first lesson with `phase: 'battle'`; with none, it shows `BATTLE`, the closing card ("Hold until dawn":
  the battle lessons are coming, and four key rows; it holds the battle until Finish). If the battle begins during any
  setup step, the same happens (lessons not finished stay unfinished). If the player ends the battle during a battle
  step, the tutorial ends.
- Progress: `localStorage['hd-tutorial-v1'] = { done: { 'lesson-1': true, ... } }`, read and written in try/catch.
  Entering Tutorial resumes at the first lesson not done; with all done, at lesson 1. The picker in Tutorial mode is
  one section, "Lessons", from `app.tutorial.sections()`, rows with `done`; the label before it reads "Lesson".
  Choosing a row calls `app.tutorial.jump(key)`.
- The card: lesson name, "Step n of N" (n over the whole tutorial as built: 12 now; the closing card is not counted),
  title, body, checklist or key rows, Skip tutorial, Show me, Back (to the previous step, also across lessons of the
  same phase; a step already done shows Next when gone back to), Next. Buttons blur after a click (Enter is a hotkey).
  It is placed beside its target (right, below, left, above, the side nearest the middle of the screen first; below
  first for the top bar), clear of the target and of the hint bar, inside the window; docked at the bottom (or top)
  when nothing fits. With no target it sits low in the middle of the map. The spotlight (`.spot`) dims the rest of the
  screen and takes no pointer, so the control under it is clicked as usual; it is refreshed every frame, so it follows
  resizes and the side panels' scrolling (a control in a scrolled panel is scrolled into view on entering the step,
  and the spotlight is clipped to the panel). Map points get a pulsing ring (`.tut-ring`), no dimming.
- Esc, decided: it keeps its game meaning (put away the placing tool, then clear the selection) and never closes the
  tutorial. Lesson 2 is placing, where Esc is how a tool is put away; closing the tutorial on it would lose the player
  their place with no way back but the picker. Skip tutorial and the mode switch are the ways out.
- Leaving: the mode switch to Challenge or Sandbox, Switch to Sandbox on the Attackers tab, and Skip tutorial (to
  Challenge on First Night) call `stop()`: no card, spotlight, ring or hold stays, and an armed placing tool is put
  away. Nothing else in the UI is locked.
- `window.__tutorial`: `step()` ({ lesson, id, n, N, waiting, action, showMe } or null), `showMe()` (also advances a
  Next step), `next()`, `progress()`.

*The steps (text as shipped).*
- Lesson 1, The field: (1) "Helm’s Deep": "The horde comes up the valley to the Deeping Wall, ringed here. Your
  garrison holds the wall and the Hornburg behind it." Next. (2) "Look around": "Move the view each of these three
  ways." with rows Zoom (Scroll), Pan (Right-drag or W A S D), Rotate (Middle-drag or Q E), each ticked as done (zoom
  0.25 in log terms; a pan of 90 px counted only on frames that neither zoom nor turn, since a zoom at the pointer slides
  the view; a turn of 0.35 rad). (3) "Reset the view": "Press Home to bring the whole field back into view."
- Lesson 2, Place the garrison: (4) "Place a block": "Pick Rifleman, then click open ground behind the wall. A block of
  riflemen stands where you click." (any new rifle formation). (5) "Line the wall": "With Rifleman picked, drag along
  the wall. The riflemen line its parapet from one end of the drag to the other." (any new infantry formation on a wall
  walk, the Deeping Wall or the Hornburg's). (6) "Formation size": "Each click places this many. Pick a size, or type
  one." (7) "Move a formation": "Click a formation to select it, then drag it. [ ] turn it and Del deletes it." (any
  formation moved, turned or deleted). (8) "Add a mortar battery": "Pick Mortar Gunner and click open ground behind the
  wall. Before you click, the dashed ring shows how far the battery reaches." (on entry a formation size over 8 is set
  to 4: fifty mortars would spend the whole requisition). (9) "Add an ammo cache": "Pick Ammo Cache and click the
  ground behind the wall. Troops near it re-arm when their ammo runs low."
- Lesson 3, Read the night ahead: (10) "Forces and requisition": "Forces lists the garrison and the horde. Requisition
  is what the garrison may cost: a challenge cannot begin over it." Next. (11) "The waves": "The horde comes in waves:
  the first is on the field and the rest wait out of sight. Tonight the second brings a ram." Next. (12) "Begin the
  battle": "Press Begin battle when the garrison is ready. Hold the wall until dawn to win." (Show me removes what was
  added last while over the requisition, then begins.)
- Closing card: "Hold until dawn": "Lessons on commanding the battle are coming soon. Until then, these are the
  basics." Rows: Space, Pause or resume; Click, Select a platoon; Right-click, Move the selected platoon; ?, All the
  controls. Button Finish.
- Help's Modes block has Tutorial first: "Learn to place troops and command a battle, step by step, on a short night of
  its own." README's section is "Tutorial, challenge and sandbox".

*Measured.* The tutorial's battle, `node tools/headless.js --preset tutorial --seed N --policy P --garrison G --json`
(headless defaults to `ref`; `--garrison empty` is the issued garrison alone), seeds 1 to 5:
- issued garrison, no orders: 5 wins of 5 (all at dawn, 480 s), defenders left 68, 70, 46, 67, 63 of 71; attackers left
  about 400 to 443 of 1,487; ammo never under 43%.
- issued garrison, stand-in commander: 5 of 5, 63 to 71 of 71 left, the horde down to 44 to 194.
- with `ref`, no orders: 5 of 5, 100 to 118 of 119 left; stand-in commander: 5 of 5, 111 to 117 of 119 left.
- Tried and dropped: dawn after 300 s with no cache issued. The director releases the last wave at least 330 s before
  dawn and the whole horde attacks 240 s before it (`TAIL`, `ALLIN` in `src/sim/director.js`, `src/sim/warlord.js`):
  with 300 s both waves came on at once, in the first second, and the garrison without a cache ran out of ammo (two
  issued-garrison runs ended with 9 and 10 of 64 left; at 480 s without the cache it lost 4 of 5). So: dawn after 480 s
  (the nearest setting the Victory options list, "8 min", where the second wave comes 150 s in, after the first),
  and a cache issued (all 10 issued-garrison runs then win with most of the garrison left). The brief's "about 5
  minutes" is the one figure not met; at 2× or 4× the night is four or two minutes.

*Checks.* `npm run golden`: all 16 identical. `npm test`: 8 of 8 (maplint stands the tutorial's 864 of 864 and its ram).
`npm run uicheck` (`node tools/uicheck.js --port 5202`): 18 of 18 PASS, three new: the welcome dialog's three cards
in order with Tutorial focused and highlighted; a Build challenge (The Escalade) starts with no defenders and no button
mentioning "suggested"; the tutorial from step 1 to the closing card on Show me (it stubs `renderer.render` while it
runs, as the picture is not what it checks and software rendering takes about 3 s a frame at that size), checking the
battle is held under the closing card and runs after Finish. The whole of uicheck takes about 10 minutes here. `npm run
checks` not run (the lead runs it).

*Looked at* (Playwright, 1440×900 every step; 1040×800 the welcome, steps 1 and 2, the picker, lesson 3 and the
closing card; 1280 and 390 the welcome), and played as a player: wheel, right-drag, Q held, Home, clicks on the
palette cards, a click in the Deep, a drag along the wall, a chip, a formation dragged, the mortar ring hovered, a cache,
Begin battle: every step advanced. Fixed from what was seen: the card covered the wall while asking for a drag along it
(map targets now take `keep` points: the whole wall for that step and step 1, which also keeps the Hornburg clear);
the line step's ring sat on the culvert, where men cannot stand ("Can't place here"), now at 70% along the wall; the card
covered the hint bar (now avoided where another place fits); "Unspent points add to your score" in the tutorial; the
camera demonstration was paced by frames (slow machines took minutes), now by the clock. Seen and left: at 1040 px the
step 1 card stands over the right panel's Options (the panel is not the target); the top bar's Defenders and Attackers
labels are clipped at 1040 px as before; the default view shows the wall small (about 210 px long at 1440 px), enough
to drag along but a zoom first is easier.

*Decided where the brief was silent or wrong.* Dawn 480 s, not 300 (above). A cache in the issued garrison (lesson 2
still has the player place a second). The budget is 4,000 pts against 1,142 issued (1,902 with `ref`), so lesson 2's placements fit with
room to spare. The closing card holds the battle until Finish, says the battle lessons are coming, and gives the basic
keys as rows rather than the brief's two sentences run on. The mortar step sets the formation size to 4 when it is over
8. Back goes to the previous step even across lessons, but not from a battle step to a setup step. Ending the battle
during a battle step ends the tutorial (the mode stays Tutorial; the picker starts a lesson again). The markup is in
`index.html` (`#tutorial`, `.tut-*`; the old `.coach-*` classes were renamed with it). The commit trailer names Claude
Opus 5.5, as this session's attribution reminder gives it.

*Open.* `start` (steps opened by an alert or the clock) is written but no step uses it yet. The picker's tutorial
section is not in uicheck's picker checks (piece 4). `npm run checks` not run on this tree.

### Piece 4 built: tutorial part two (2026-12-06)

*Built.* The closing card is gone; lessons 4 to 6 follow lesson 3 in `src/ui/tutorial.js`:
- Lesson 4, Command the battle (battle held under each card): (13) "Pause and speed", checks Pause, Resume, Speed;
  (14) "Hold until dawn", the clock and both force bars with the rout mark, Next; (15) "Select and move", ends on a
  move order (the reserve is ringed if alive); (16) "Fire mode", ends on H, the modes named from `STANCES`
  (`app.stances`); (17) "Auto or manual", ends on M, worded from the auto-move setting; (18) "Jump to an alert",
  opened by "Ladders up" or at 300 s, ends on a jump (G or a click in the feed, through a wrapped `app.jumpTo`);
  (19) "Send the reserve", skipped if the reserve is gone, ends on a move order that includes a reserve man.
- Lesson 5, Support and artillery: (20) "Call support", opened by "Wave 2" or at 155 s, skipped if no support is
  affordable, ends on a support call; (21) "Aim the mortars", skipped with no live battery, ends on a fire mission (T);
  (22) "Focus Fire on the ram", opened by "Battering ram on the causeway" or at 445 s, the ram ringed (else the gate),
  ends on Focus Fire.
- Lesson 6, After the battle: (23) "The battle report", opened when the report opens or 5 s after the end, skipped
  when not in a battle; worded for a win or a loss. (24) "How a challenge is scored": what scores, then rows Gold,
  Silver, Bronze from `MEDALS` and Best. (25) "Challenge and sandbox": a wide card with the table (`ui.modeTable()`).
  (26) "Two kinds of challenge". (27) "Where next": "Play First Night" (Challenge, first-night) and "Open the
  sandbox" (Sandbox); either marks every lesson done (`hd-tutorial-v1`), and the welcome's Tutorial card shows
  "Completed".
- Engine: `start {alert, at, when}` (a waiting step opens on a toast of this battle matching `alert`, at sim time `at`,
  or when `when()`); `skip()`; `hold` (the frame loop's `halted` includes `app.tutorial.holds()`); `alt` (a second
  button); `wide`; `html()`; body and keys as functions read on opening. Player orders are counted by wrapping
  orderMove (not the sim's own, `auto` argument), setStance, setAuto, callSupport, setArtyTarget and setFocus on each
  new sim. The battle ending in any way during a battle step (dawn, a loss, End battle) skips the rest and opens
  lesson 6. The card avoids the hint bar and the command bar in battle; over the report it goes beside it
  (`#modal.tut-beside`, `.tut-wide` at narrow widths).
- The tutorial's report shows "Practice score · Not saved" (`tut.reportScore`); nothing is stored as a best.
- `src/score.js` exports `POINTS`, `UNSPENT_FULL` and `MEDALS` (the numbers unchanged; `scoreBattle` reads them).
- Help, Basics: the Modes block is the Challenge-beside-Sandbox table, then the Tutorial row ("... Not scored.");
  Score row reworded; a Medals row built from `MEDALS`.
- The picker in Tutorial mode lists six lessons. Lesson 4 from the picker starts the tutorial battle with the `ref`
  garrison at 0 s; lesson 5 runs it on to 156 s (wave 2 is out); lesson 6 shows over the setup screen, starting at
  the scoring step.
- `tools/uicheck.js`: the picker's Lessons section; the whole tutorial on Show me (each waiting step opened by its own
  trigger while the sim is stepped; the hold and the practice score checked); the last step's two buttons and lesson 6
  from the picker; lessons 4 and 5 from the picker. README: a paragraph on the tutorial.

*Measured* (seed 1, tutorial scenario): wave 2 at 150.4 s; the whole horde at 240.6 s; ladders up at about 225 s with
the issued garrison, about 428 s with `ref` or not at all before 300 s in some runs; the ram on the causeway at about
437 s; dawn 480 s. The scenario is unchanged, so no new headless figures.

*Decided where the brief was silent or wrong.* The brief's order (ladders, then support, then the ram) is not the
battle's: wave 2 comes first. So the support step opens on "Wave 2" (at once if it has already passed, since lesson 5
follows lesson 4's ladder step), the ladder step falls back to 300 s, the ram step to 445 s. Steps whose subject is
gone are skipped (no reserve, no affordable support, no battery) or reworded (no ram: the gate). A loss or End battle
leads to lesson 6 with the loss wording; the last step then points back to the lesson list. The tutorial's score is
shown but not saved. The table's cells were checked against the code (`src/scenarios.js`, `src/score.js`,
`src/main.js`); none needed correcting. "Open the sandbox" lands on the `garrison` scenario, the sandbox's default.

*Seen in the browser* (1440×900 and 1040×800, hand play with keys, clicks and drags, every step advanced; screenshots
in the project files, `tutorial/lesson4.png` to `lesson6-next.png`). Fixed from what was seen: the card covered the hint
bar while a support target was armed; the wide card covered the report at 1040 px; the scoring card's Best row wrapped;
the reserve was named in the select step after it was dead.

*Open.* Mortars spend all their ammo soon after a T fire mission in this scenario (sim behavior, not changed here).
With a strong garrison the ladders often do not come before 300 s, so the ladder step opens on the clock with the
general wording. The report's kill-ratio line wraps at 1040 px (before this work).

*Checks* (on 0ed7547's tree). `npm run golden`: all 16 identical (127 s). `npm test`: 8 of 8. `npm run uicheck`: 21 of 21
PASS in 662 s, among them the four new or replaced ones: the tutorial picker's six lessons; the whole tutorial on Show
me (27 steps; the ladder step opened by its alert at 216 s, the ram step by its alert at 441 s, the report by `when` at
481 s; Victory, "Practice score · Not saved" on the report); the last step's buttons (First Night in Challenge, every
lesson done, lesson 6 from the picker, the sandbox on `garrison`); lessons 4 and 5 from the picker (held at 0 s and
156 s). `npm run checks` (the lead, on 22c5362): 24 of 25, "catapults" failing (9%, 53%, 15%, 0%, 46%, 1%, 62% against a limit
of 50%), as before this work; "keep" passed this run.

*Preview* (22c5362, built and ready): https://helms-deep-5nzpyl86z-macleanshea.vercel.app. The pull request is marked
ready.

**Owner, 2026-12-06: "My keyboard doesn't have a 'home' button so I get stuck in the tutorial ... allow steps to be
skipped where this may happen."** Every step that waits for an action now shows "Skip step" where a Next step shows
Next (`render` and `next` in `src/ui/tutorial.js`): it puts away an armed tool and moves on. A step the rest depends on
is marked `must: true` and is done for the player instead (only "Begin the battle"). "Show me" still appears after
20 s. The Home step also names Fn ← for a keyboard without the key. Seen in the browser: Skip step on steps 2 to 9,
12, 13, 15 and 16, the battle beginning from step 12. `npm run uicheck`: 21 of 21. No simulation change, so golden
was not rerun.

**Owner, 2026-12-06, four notes** (made by a Haiku subagent, checked by the lead in the browser):
- The tutorial's Forces step now reads "Requisition is the maximum a garrison may cost: a challenge cannot begin
  exceeding that cost." (`src/ui/tutorial.js`).
- The selection panel's "Mode" row is "Movement mode" (`src/ui/ui.js`); it fits on one line in the 250 px panel.
- The Artillery panel's close button is at the top right of the box (`.ap-head .x { margin-left: auto }`): measured
  1 px inside the panel's right padding.
- The paused pill and the battle hint sit 8 px higher (`bottom: 138px`, stacked 174px): the gap above the command bar
  is 12 px where it was 4. The tutorial card's untargeted place moved with it (150 to 158).
`npm test` 8 of 8, `npm run uicheck` 21 of 21 (it took about 11 minutes here; give it a 20 minute limit).

**Owner, 2026-12-06: CLAUDE.md to say that checks are proportional to the change, that work goes to subagents where
it can run in parallel, and that the model is chosen by a task's difficulty.** Added as the section "Checks in
proportion, and work handed out by difficulty". It followed the four notes above, where the full UI check was run
twice (about 20 minutes) for a minute's edits. No code changed, so nothing was run.

## 2026-12-06 · Support call prices: Resupply 6 CP, 1 more CP a minute

Measured in about 900 headless battles off main at ab318cc (harness `suplab.js` and raw results in the project's
shared files, `support-balance/`; the write-up is the Claude Doc "Support call balance: Helm's Deep").

- Per command point, the net attackers killed over the 4 minutes after one call (threat points): Resupply 234,
  Reinforce landed behind the line 117, Gunships 115, Air strike 99. A do-nothing perturbation moves it by about
  +/-40. Crates dropped where no one stands do nothing, so Resupply's worth is the ammo.
- Whole battles with the stand-in commander: 78% won with every call, 22% without Resupply, 17% with no support.
  Air strike and gunships replace each other exactly. On a ram, tower or troll near the wall an air strike kills it
  1.8 s sooner than the reference garrisons would anyway.
- Resupply at 5 or 6 alone: 61% won. Cheaper air strike and gunships (3 and 5) do not make up for it.
- With a commander that always keeps one drop's points in reserve: today's prices 16 of 18 won, score 669;
  Resupply 6 alone 13, 572; Resupply 6 and +4 CP at the start 13, 589; **Resupply 6 and +1 CP a minute 15, 662**.
- Decision (the owner, 2026-12-06): Resupply 6 with income retuned. Made: `SUPPORT.supply.cost` 4 to 6; `cpRate`
  First Night 3 to 4 a minute, the other five challenges and `DEFAULT_OPTIONS` 2 to 3; the hidden benchmark left at
  3. README's key table says 6 CP. Air strike 4, Gunships 6, Reinforce 4 unchanged.
- Not tested: a garrison without anti-armor gunners or tanks, where the air strike's use on siege engines would count
  for more.
- Checked: `npm run golden` moved the six stand-in commander battles only (no-order battles and the benchmark
  unchanged), re-recorded. `npm run checks`: 24 of 25, the known open "keep", as before.

**Owner, 2026-12-06: "Resolve the merge conflicts."** Main had moved on with macleanshea/helms-deep-sim#25 (Resupply
costs 6 command points; challenges earn 1 more a minute). One conflict, `docs/worklog.md`: both sides added a Next
item and entries; both kept, this branch's first. `src/scenarios.js` and `README.md` merged by themselves. The tutorial
scenario's command points follow main's change (3 to 4 a minute, as First Night, which it was cut from): it is not in
the golden list. Checks are in the merge commit's message.
