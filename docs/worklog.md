# Work log: engine redesign

The full write-up of what was built and measured is `docs/engine-redesign.md`; the lab results are in
`docs/lab/`. This log is the running record, newest entry last. A new session reads this first and starts
from **Next**.

## Next

Part 6 (review and fixes) is in progress; its steps come first, and step 10 is where to start. The older items follow.

0. **Part 6.** State and files: the review is `docs/review/part6-findings.md` (table) and `part6-findings.json` (evidence, the
   checker's verdict and fix plan for every finding); reviewers' and fixers' running notes are in `docs/review/notes/`.
   Fixes were made by four teams in git worktrees on local branches. All four are merged (tools, site and docs at
   73ba1d9; renderer at 08cb6fb; app and UI at 275eb04; simulation at 3dd3a29). Steps, in order:
   1. (Done.) The review: 359 findings, every one checked: 348 confirmed, 6 refuted, 5 uncertain.
   2. (Done.) The four teams are merged; 16ae7c5 is the merged tree. On it `npm run golden` reads 9 of 13 different
      from the recorded `docs/baseline/golden.json`, all meant: the two "fortress mesh" lines (the Horn tower's turn,
      7d58142, and the normals fix, cf05af1) and the seven battles (the simulation fixes; each moved line's outcome
      before and after is in its commit message). golden.json is NOT yet re-recorded.
   3. (Done.) The last pass on the merged tree, 33 commits, merged at a1c57dd: the held-back edits (step 6), an
      audit of the 62 findings the teams reported as skipped or partly fixed, a read of the seams between the teams
      and of the docs against the merged code, a repair of what those found, two reviewers and a refix. No golden
      line moved (every run identical to the merged tree's). One battle outside golden moved, on purpose (3ad3d55,
      the reach of a focus order: the hunter's battle in `npm run checks captains`, which still passes 2 of 2).
   4. (Done, on 16ae7c5; results in steps 8 and 9.) The measurements: `node tools/matrix.js > docs/lab/matrix-part6.txt` (compare with
      `docs/lab/matrix-part5.txt`), `node tools/matrix.js --policies auto --seeds 10` on the merged tree and on the
      base cb4870c (three seeds are too few to tell a re-roll from a shift), and `npm run checks` (half an hour).
      Known before the run: 23 of 25 on the sim branch, "lanes: room for everyone" failing by one (item 4 below) and
      "keep" reading open (its numbers are in `docs/review/notes/refix-sim.md`). Write the results into the Part 6
      entry and the pull request. If the last pass moves no battle the numbers stand for the final tree; if it does,
      run them again.
   5. (Done but for the cleanup.) On the final tree (3d03976): `npm run golden` identical line for line to the
      merged tree's run, then re-recorded (`docs/baseline/golden.json`, 2153848, the nine moved lines and why in its
      message; a second run reads all 13 identical); maplint 8 of 8; uicheck 9 of 9; lint 0 errors (20 warnings:
      19 use-before-define, judged harmless, and one unused `stats` in `tools/headless.js`); the smoke test with
      packs and with `?assets=0` starts a battle and fights 120 s with no page error (both screenshots looked at);
      `npm run checks` 23 of 25, each line as on the merged tree except "captains: can be hunted", 11 of 23 to 18
      of 23 (3ad3d55). Left to do: remove `docs/review/wip/`, the worktrees under `/home/user/hd-wt` and the local
      `part6-*` branches, once the roll-call check below is in.
   6. The held-back edits given to the last pass (so a new session can see what was meant, and check each on the tree):
      - Three patches the sim team's last agent made on a trial merge: `def: 4` and `drag: true` off the SUPPORT
        rows in `src/config.js` (`sim.js` reads `this.opt.support[k]`); the layout key `centre` renamed `center`
        (`src/layout.js`, `director.js`, `warlord.js`; afterwards `grep -rn centre src` prints nothing); the
        `defTotal` getter tidied and read by `src/score.js`.
      - `src/sim/platoon.js` `_initPlatoons`: the repeated `stats.autoMoves`/`ladderParties` initializer.
      - `tools/checks.js`: `R.ARCHER` and `CAP` for the literals `1` and `4`.
      - `src/sim/sim.js` and `src/scenarios.js`: fold the config import written on two lines.
      - `src/main.js`: what the player is told when Reinforce is refused by the new `sim.canLand(x, y)`.
      - `docs/engine-redesign.md`: "mode 3 is also the halt at the forming-up line" (cfl-d1).
      - The wording of the two siege tower alerts in `src/sim/sim.js` (`sim-tower-stuck-alert-wording`).
      - `src/config.js`: the unread `spr:` fields; `src/scenarios.js`: `groupPositions`'s doc comment on its function.
      - Lint leftovers: unused `C` in director.js, `travel` and `tot` in warlord.js, a useless assignment in sim.js.
      Done by the sim team's last agent before the merge: the HUD and report against `sim.defTotal` (5fadd11), the
      sector names in `tools/checks.js` (b4f7d0a), the 45 s `MATE_WAIT` sentence in the doc (60e7edf).
   7. The owner's decisions (given on 2026-11-30), and where each stands:
      - Applied on branch `part6-owner` (worktree `/home/user/hd-wt/owner`, 8 commits, reviewed; patch in
        `docs/review/wip/owner.patch` until merged): the Fall Back tooltip says what the button does; the Help tab
        "Enemy" is "Attackers"; the unused art is deleted (`assets/support/*.webp`,
        `assets/splash/loading-source.webp`); golden plays the three Build challenges too (16 lines; the baseline is
        to be re-recorded on the merged tree); the room check's limit is 6; CLAUDE.md's line on `src/main.js`.
      - "Fix all three, and re-run the golden, but don't re-tune": the ladder parties' section pick
        (`_pickLadderSeg`, branch `part6-ladderpick`), wall platoons going back to their post after a shift
        (`part6-wallpost`), and the reach within which an engine drafts a new crew (`part6-draft`). Each is one
        agent's fix in its own worktree under `/home/user/hd-wt`, then a skeptic's review and a mend; notes in
        `docs/review/notes/{ladderpick,wallpost,draft}*.md`, patches in `docs/review/wip/`. All three re-roll every
        battle. Nothing is to be re-tuned to compensate.
      - Left as they are, by the owner's word: The Flood's horde; the "keep" check reading open (the fall-back being
        free on some challenges is something to address in future: item 2 below); the six strongest scene lights;
        the siege tower's company typed as Uruk-hai; the HUD and the Machine Gunner items; the half pace of a
        company with 15 to 20% of its men stuck far behind.
      - Still open for the owner: the full-size unit paintings in `assets/units` (never loaded; only the atlas is);
        three old faults seen in passing and not touched (an all-crew party's box marches on empty; men inside the
        fortress drafted through the wall by a ladder outside, and replacements drafted from under the causeway
        who never arrive: the draft fix measures both and guards them only if the true reach makes them worse).
   8. Difficulty, measured (step 4): ten seeds of every challenge with the stand-in commander, before (cb4870c)
      and after (16ae7c5), wins and mean share of the garrison left: First Night 9 and 61% to 10 and 60%; Hornburg
      Garrison 8 and 29% to 9 and 26%; Three Hundred 3 and 12% to 5 and 16%; Escalade 10 and 91% to 10 and 90%;
      Siege Train 10 and 55% to 10 and 37%; The Flood 8 and 21% to 3 and 1%. Ten and even thirty seeds of The Flood
      proved too few (a thirty-seed count moves by about 3 from chance). A hundred seeds (`docs/lab/flood-part6.md`):
      56 wins before the review, 48 on the merged tree 3d03976, which is about one standard error of the
      difference; no one commit stands out. The owner's word: leave The Flood as it is. Nothing is re-tuned.
   9. `npm run checks` on the merged tree (16ae7c5): 23 of 25, as on the sim branch: "lanes: room for everyone"
      fails by one (item 4 below); "keep" is open (Hornburg Garrison and Three Hundred fall back 0/3).

   10. **To do now, in order** (the branches are local; their commits are saved as patches in `docs/review/wip/`,
       restored with `git am`):
       1. The ram's crew (a fault this review made, ca0c33f: the ram lost its four left-hand carriers at the turn
          onto the causeway; `docs/lab/flood-part6.md`). Branch `part6-ram`: c6134b6 (the cure) and 9b9360f (the
          waiver capped at 1.6 m); two more commits were being tried (a man counts as in place only on the engine's
          level; a refused carrier takes the part of the step the ground allows), kept only if a census of every
          engine kind is clean, then two reviewers. Notes: `docs/review/notes/ram-*.md`. Merge up to the last commit
          both reviewers judge sound (`git merge --no-ff`), never c6134b6 alone.
       2. Merge `part6-owner`, then `part6-ladderpick`, `part6-wallpost`, `part6-draft` (`src/sim/engines.js` is
          touched by the ram and the draft fixes, in different functions). After each merge `touch
          docs/review/wip/<name>.merged` and remove its patch.
       3. On the merged tree: `node tools/golden.js` (16 lines; read every moved line), `node tools/golden.js
          --update`, a second run "all 16 identical", commit `docs/baseline/golden.json` with each battle's outcome
          before and after; `npm run maplint`; `node tools/uicheck.js`; the smoke test with and without `?assets=0`;
          lint; `npm run checks` (half an hour; the room check should pass with its limit of 6).
       4. Measure, do not tune: `node tools/matrix.js > docs/lab/matrix-part6.txt`; `node tools/matrix.js --policies
          auto --seeds 10`; `node tools/matrix.js --presets flood --policies auto --seeds 100` (start long runs
          detached). Results into `docs/lab/flood-part6.md`, the Part 6 entry and the pull request.
       5. Remove `docs/review/wip/`, the worktrees under `/home/user/hd-wt` and the local `part6-*` branches; mark
          the pull request ready for review. The merge is the owner's.

1. **The Three Hundred** (laid out, Hard) holds 1/3 with the stand-in commander (`docs/lab/matrix-part5.txt`);
   seed 2 is lost with or without crossbow volleys: the horde's new march brings its companies to the wall together.
   If that is too hard, trim its horde in `src/scenarios.js` (preset `three-hundred`) and rerun
   `node tools/matrix.js --presets three-hundred --policies auto`.
2. **The Siege Train's fall-back** is free (`npm run checks keep`, open): its towers and trolls cannot touch the
   Hornburg. The owner asked to leave it; the score's "Wall held" carries the cost.
3. Tanks read strong in the unit lab (1.64 threat per point on the wall, `docs/lab/after3.md`) but negative in
   garrison searches (`docs/lab/search3.md`, `search4.md`): look at where random garrisons place them before
   changing their cost. Part of that lead was the old figure's rounding: since 85112c6 the lab divides by the
   points fielded (4 tanks are 1,360 pts, counted before as 1,200), and the fixer read 1.59 for the same duels.
4. **The room check** (`npm run checks lanes`, "room for everyone") fails by one since f31bf77: 6 defenders standing
   in one 2 m cell (limit 5) in the Hornburg Garrison, seed 2, stand-in commander. It is that battle re-rolled
   (f31bf77 changes what the guns answer in the first seconds), not a new jam: at 1018 s five riflemen of one auto
   platoon and one of another, going back for ammo, stop 165 m short in one cell of the ring walk, and `_platoons`
   (`src/sim/platoon.js`) re-forms the stranded platoon at its next look, 2 s later. The check already sat on its
   limit (its reviewer counted 5, 5, 5, 6, 4, 5, 5 for garrison seeds 2 to 8 before any fix). The owner's word:
   raise the limit (6, on `part6-owner`).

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
