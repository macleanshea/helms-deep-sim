# The Flood before and after the fixes of part 6

`node tools/matrix.js --presets flood --policies auto --seeds N`: The Flood (11,574 attackers against the 206
defenders of the reference garrison), played by the stand-in commander, seeds 1 to N. The golden battles did not
include The Flood then, so a fix checked as "golden identical" could still move it (they do now: seed 1, the
stand-in commander).

## A hundred seeds

| Tree | Wins of 100 | Mean defenders left of 206 | Mean attackers left | Gate breached in |
| --- | --- | --- | --- | --- |
| cb4870c, before the review | 56 | 29.0 | 5,311 | 20 |
| 1f07b4b, just before the roll-call cap (811c363) | 62 | 30.4 | 5,216 | 15 |
| 811c363, just after it | 56 | 23.6 | 5,301 | 22 |
| 3d03976, the merged tree (the ram fault below still in it) | 48 | 21.0 | 5,376 | 24 |
| 3d03976 with 811c363 reverted | 44 | 18.9 | 5,413 | 25 |

The Flood is close to an even fight at every point. Two counts of a hundred differ by about 7 from chance alone
(one standard error of the difference), so 56 against 48 is a lean, not a measured shift, and no one commit
stands out. The outputs before and after are `flood-part6-before-100.txt` and `flood-part6-after-100.txt`.

## Thirty seeds are too few

The first measurement used thirty seeds and read 21 wins before the review against 14 after
(`flood-part6-before.txt`, `flood-part6-after.txt`). Thirty seeds at each battle-changing commit of the two
groups of fixes that seemed to carry it:

| Commit | What it changed | Wins of 30 | Mean defenders left | Gate breached in |
| --- | --- | --- | --- | --- |
| cb4870c | (before the review) | 21 | 38.6 | 4 |
| 12707c3, fcff4e3, 1f07b4b | movement, setup, ladders, towers; neutral company fixes | 21 | 32.1 | 2 |
| 811c363 | one man counts for at most 20 m in the roll-call | 13 | 17.3 | 7 |
| cf87d87 | no stepping up the Hornburg's rock from a rock cell | 13 | 17.3 | 7 |
| 2530000, eb3f361 | trail point; stall clock while halted | 15 | 21.6 | 6 |
| abc0e87 | fresh share-out of the frontage on re-forming | 16 | 25.8 | 10 |
| 20d7bff, 0710866, 927e038 | ladder head prefilter; neutral platoon fixes | 17 | 27.4 | 10 |
| 61493a6 | a platoon leaves the re-arming task | 14 | 20.8 | 9 |
| 60edeaa to 88e4172 | posts given up; ladder party recall; joined platoons | 14 | 22.7 | 9 |
| b693eae to 7144cf4 | auto platoon posts; mortar gunners; rout test; remnants | 14 | 23.3 | 8 |
| 762accc | the warlord and the director | 14 | 17.3 | 8 |
| 56f0c56, 3d03976 | support, data tables, fire control; the last pass | 14 | 18.0 | 8 |
| 3d03976 with 811c363 reverted | | 7 | 10.8 | 12 |

Each battle-changing commit re-rolls which seeds are won (the sets of winning seeds share about half their
members from one row to the next), and a count of thirty moves by about 3 from chance. Read alone, this table
says the roll-call cap costs the garrison eight wins; reverting the same commit on the merged tree costs seven
more. The hundred-seed table is the one to trust.

## The roll-call cap is a sound repair

Two agents tested 811c363 as skeptics, one reading the code and one measuring companies over sixty instrumented
Flood battles (their notes: `docs/review/notes/rollcall-code.md`, `rollcall-measure.md`):

- The roll-call has one reader, the pace and the stall clock in `_companies()`. A share can only get smaller, so
  a company is never slower and never dissolves more than before. Where the front rank is really held (half or
  more of it), the two trees behave identically, line for line.
- Stall dissolves fall from 16.1 to 3.7 a battle, those more than 300 m from the works from 11.8 to 0.2. Before
  the commit the median share of men over 20 m behind at a stall was 5%: one to three men.
- Companies do not arrive with their men cut off (arrivals with over 20% of the roll more than 20 m behind: 0.03
  a battle in both trees), and nobody is stranded for good.
- New but small: with 15 to 20% of a company stuck far behind, it marches at about half pace and no longer
  dissolves (about 1.5% of company time). It slows the horde. Changing it is the owner's call.

## The ram: a fault the review made

What the measuring agent found behind the gate falling more often: at its turn onto the causeway, 141 m from the
gate, the battering ram lost its four left-hand carriers and crawled on at half pace. It called the fault old;
it was not. The review's fix ca0c33f (a carrier is moved to his place only if `canEnter` allows the step, so
that ladder carriers are no longer set down inside a wall face) also applied the roadway rule, and the edge of
the causeway's mouth is 1.06 m in the carriers' row against a limit of 0.9 m. Before the review the ram kept
8.00 of 8 carriers through the turn in 30 Flood battles of 30; on the merged tree, 4.89. Ladders crossing the
causeway's foot were shed the same way. Whether the ram reached the gate then hung on troops happening to shove
the carriers back onto the road, which is why The Flood's result moved so much from commit to commit.

The cure (four commits, merged at aba976b; the work log's Part 6 entry has each): over The Flood seeds 1 to 30
the ram reaches the gate in 25 battles (20 on the faulty tree, 26 before the review) at 648.9 s on average (681.5
s, 648.7 s), with 7.89 of 8 carriers at their places 10 to 25 s after the turn (4.94, 8.00); wins 15 (14, 21),
gate breached in 11 (8, 4).

## After the owner's three fixes

The ladder section pick, the wall platoons' return to post and the crew draft reach were then fixed by the
owner's word, with nothing re-tuned. Each re-rolls every battle. The hundred-seed run was not repeated on that
tree; golden's Flood line (seed 1, the stand-in commander) is a loss at 819.5 s, and the three-seed matrix
(`matrix-part6.txt`) reads 1 win of 3, as before them.

Nothing is re-tuned. The Flood's horde (preset `flood` in `src/scenarios.js`) is the owner's to trim or leave.
