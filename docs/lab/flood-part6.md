# The Flood before and after the fixes of part 6

`node tools/matrix.js --presets flood --policies auto --seeds 30` (the stand-in commander with the reference
garrison, seeds 1 to 30) at the commit the review started from, at the end of each group of simulation fixes that
moved it, and at the simulation branch's last commit. The golden battles do not include The Flood, so a fix checked
as "golden identical" could still move it.

| Commit | After the fixes to | Wins of 30 | Mean defenders left of 206 | Mean attackers left of 11,574 | Gate breached in |
| --- | --- | --- | --- | --- | --- |
| cb4870c | (before the review) | 21 | 38.6 | 5,232 | 4 |
| 12707c3 | movement and setup; ladders and towers | 21 | 32.1 | 5,046 | 2 |
| 20d7bff | companies, flow fields, lashed ladders | 17 | 27.4 | 5,276 | 10 |
| 7144cf4 | platoons, posts, morale | 14 | 23.3 | 5,408 | 8 |
| 762accc | the warlord and the director | 14 | 17.3 | 5,518 | 8 |
| 56f0c56 | support, data tables, fire control (the branch's end) | 14 | 18.0 | 5,504 | 8 |

Ten seeds of every challenge at cb4870c and at the merged tree are in `matrix-part6-auto10-before.txt` and
`matrix-part6-auto10-after.txt`: the other five challenges hold their win counts (the Siege Train is still won
ten times of ten, with 37% of its garrison left where it had 55%).

The Flood was tuned (11,500 attackers against a 4,200 pt garrison) on the code before these fixes. Whether to
trim its horde in `src/scenarios.js` (preset `flood`) or leave it harder is the owner's call.
