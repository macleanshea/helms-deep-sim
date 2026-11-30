# Work log: engine redesign

The full write-up of what was built and measured is `docs/engine-redesign.md`; the lab results are in
`docs/lab/`. This log is the running record, newest entry last. A new session reads this first and starts
from **Next**.

## Next

Part 6 (review and fixes) is in progress; its steps come first. The three older items follow.

0. **Part 6.** State and files: the review is `docs/review/part6-findings.md` (table) and `part6-findings.json` (evidence, the
   checker's verdict and fix plan for every finding); reviewers' and fixers' running notes are in `docs/review/notes/`.
   Fixes were made by four teams in git worktrees on local branches. Three are merged (tools, site and docs at
   73ba1d9; renderer at 08cb6fb; app and UI at 275eb04). The fourth, `part6-sim`, is still at work: until it is
   merged its commits are kept as a patch in `docs/review/wip/sim.patch` (restore with
   `git am docs/review/wip/sim.patch` on a branch cut from cb4870c). Steps, in order:
   1. (Done.) The review is complete: 359 findings, every one checked: 348 confirmed, 6 refuted, 5 uncertain.
   2. (Done.) The tools, renderer and app teams are merged. On the merged tree: `npm run golden` moves only the two
      "fortress mesh" lines (the Horn tower's turn and the normals fix; not yet re-recorded), `npm run maplint` 8 of 8,
      `npm run uicheck` 9 of 9, and the game starts and fights with and without the asset packs with no page error.
   3. A fourth team (`part6-sim`, patches in `docs/review/wip/sim.patch`) is fixing the simulation area by area:
      first the fixes that do not change battles (golden identical), then the battle-changing ones, one commit each,
      with each moved golden battle's outcome before and after in the commit message. It does not re-record golden.
      The fire-control part of `src/sim/sim.js` (lines 1373 on) trips the model's safety filter and is given to
      another model.
   4. After merging the sim team: `npm run golden -- --update` once, with the reason; `npm run checks` (half an hour);
      `node tools/matrix.js --policies auto` against `docs/lab/matrix-part5.txt` to see how far the difficulty moved.
   5. Owner's decisions, not made by the fixers: the Fall Back button against its tooltip; the ladder parties' section
      pick (`_pickLadderSeg` samples past the wall: fixing it makes First Night last about 50 s longer); unused asset
      files that ship (`assets/support/*.webp`, `assets/splash/loading-source.webp`); adding the Build challenges to golden.
      Added by the fixers' reviewers: the six scene lights are now the six strongest, not the six newest (211d050
      changes how battles are lit, not how they play; undo in `src/render/renderer.js` if unwanted); the Help tab
      "Enemy" against the vocabulary's "Attackers" (left as "Enemy", the owner's earlier choice).
   6. (Done, 6b22859.) CLAUDE.md's two sections on session continuity are one.
   7. Left for after the sim merge (each was held back because two teams' branches touch the same lines, or the
      file belongs to another team). From the fixers' and reviewers' reports:
      - `src/sim/platoon.js` `_initPlatoons`: delete the repeated `stats.autoMoves`/`ladderParties` initializer.
      - `tools/checks.js`: `R.ARCHER` and `CAP` for the literals `1` and `4` (lines 129 and 170); the sector names
        for `4` and `5` (line 95).
      - `src/sim/sim.js` and `src/scenarios.js`: fold the split config import lines.
      - `src/config.js` SUPPORT air row: delete the unread `drag: true` (and see `def: 4` on the same row in
        `docs/review/notes/fix-support-engines-misc.md`).
      - The layout key `centre` becomes `center`: `sed -i 's/\bAP\.centre\b/AP.center/g' src/sim/director.js
        src/sim/warlord.js`, `centre: 480` and the doc line in `src/layout.js`; then `grep -rn centre src` prints
        nothing (`docs/review/notes/fix-data-tables.md`).
      - `src/ui/ui.js` 429, 431, 714: the defenders' bar and the report divide by `sim.initial[0]`, which leaves
        out reinforcements (`hud-strength-ignores-reinforcements`; score.js already uses
        `sim.initial[0] + st.reinforced`).
      - `src/main.js`: Reinforce refused by the new `sim.canLand(x, y)` needs its toast.
      - `docs/engine-redesign.md`: the 45 s `MATE_WAIT` text and "mode 3 is also the halt at the forming-up line"
        (cfl-f17, cfl-d1); the wording of the two siege tower alerts in `src/sim/sim.js`
        (`sim-tower-stuck-alert-wording`).
      - Lint leftovers in sim files: unused `C` in director.js, `travel` and `tot` in warlord.js.
   8. The sim team's fixes move every golden battle, with win/loss flips both ways along the way (the per-commit
      outcomes are in the commit messages and `docs/review/notes/fix-*.md`). The matrix in step 4 is what says
      whether the difficulty moved; do not re-tune by hand before reading it.

1. **The Three Hundred** (laid out, Hard) holds 1/3 with the stand-in commander (`docs/lab/matrix-part5.txt`);
   seed 2 is lost with or without crossbow volleys: the horde's new march brings its companies to the wall together.
   If that is too hard, trim its horde in `src/scenarios.js` (preset `three-hundred`) and rerun
   `node tools/matrix.js --presets three-hundred --policies auto`.
2. **The Siege Train's fall-back** is free (`npm run checks keep`, open): its towers and trolls cannot touch the
   Hornburg. The owner asked to leave it; the score's "Wall held" carries the cost.
3. Tanks read strong in the unit lab (1.64 threat per point on the wall, `docs/lab/after3.md`) but negative in
   garrison searches (`docs/lab/search3.md`, `search4.md`): look at where random garrisons place them before
   changing their cost.
4. **The room check** (`npm run checks lanes`, "room for everyone") fails by one since f31bf77: 6 defenders standing
   in one 2 m cell (limit 5) in the Hornburg Garrison, seed 2, stand-in commander. It is that battle re-rolled
   (f31bf77 changes what the guns answer in the first seconds), not a new jam: at 1018 s five riflemen of one auto
   platoon and one of another, going back for ammo, stop 165 m short in one cell of the ring walk, and `_platoons`
   (`src/sim/platoon.js`) re-forms the stranded platoon at its next look, 2 s later. The check already sat on its
   limit (its reviewer counted 5, 5, 5, 6, 4, 5, 5 for garrison seeds 2 to 8 before any fix). Raising the limit,
   counting only a heap that lasts, or leaving it is the owner's call.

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
- The model's weekly limit was reached once during the fixes; the five agents it stopped were carried on with
  another model from their notes, as were the two more that the safety filter stopped (`fix:ui`, and the
  fire-control area, which is given to the other model from the start).
