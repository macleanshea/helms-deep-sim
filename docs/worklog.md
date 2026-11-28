# Work log: engine redesign

The full write-up of what was built and measured is `docs/engine-redesign.md`; the lab results are in
`docs/lab/`. This log is the running record, newest entry last. A new session reads this first and starts
from **Next**.

## Next

1. **The Siege Train fall-back** is free again with its new suggested garrison (falling back 3/3, 69% left;
   holding 3/3, 39%; `npm run checks keep`). Its towers and trolls cannot touch the Hornburg. Ideas not yet tried:
   towers against the keep end of the Deeping Wall to reach the wall door (a critique found this worse for the
   horde when tried alone: section 9 of `docs/engine-redesign.md`); catapults that close on the Hornburg under
   cover of the empty wall. Or accept it and let the score ("Wall held") carry the cost.
2. **The catapults check** fails on one seed of the Three Hundred (58%; seeds 2-4 give 22-30%). If it should
   pass on its own, the stand-in commander could send an air strike at catapults that keep firing
   (`tools/autopilot.js`); that changes the yardstick, so rerun the matrix after.
3. **Alerts on screen**: "Lashed ladders up · Hornburg" and "Ladder crews approaching · Hornburg" not yet seen in
   the browser (the ladder itself was: `docs/lab/lashed-near.jpg`).
4. **Balance leads from the unit lab** (`docs/lab/after2.md`): on the wall marksmen fell to 0.97 threat stopped
   per point (from 1.31) and anti-armor teams to 0.95 (from 1.30); tanks rose to 1.61. Look at marksmen first
   (`src/config.js`), then rerun the lab and the matrix.
5. Crossbows: time their volleys to the ladders going up.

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
