# rollcall-code notes (lens: the code) — commit 811c363 / cfl-f16

## Step 1 (start)
Reading `git show 811c363`, the finding cfl-f16 in docs/review/part6-findings.json, then company.js in both worktrees.
Scripts go in scratchpad/rollcall/code/.

## Step 2: what I read (rc-after = 811c363; rc-before differs only in company.js, 7+/4-)
- Diff: ROLL_MAX = 20; _formDir (company.js:488-491) clamps `along` above at 20 before adding to fAcc and fAccF;
  _formStep gap-seek branch (:508-509) clamps `al` above at 20 before adding to fAcc. No lower clamp (men AHEAD of their places still count negative, unlimited, as before).
- Only reader of the roll: _companies() company.js:408 gLag = max(mean all, mean front third fv<0.34), then :456-460:
  * pace: lag>1.5 slows linearly, lag>6 -> v target 0 (halt)
  * stall clock: lag>4 continuously >15 s -> F_LOOSE (dissolve); else gStallT reset
  gLag is read nowhere else (grep over src/ and tools/): not by warlord, morale, sim, render.
- Who is on the roll (sim.js:959, 995, 1026): only men for whom _formStep is called this tick = company in F_MARCH or F_STAND,
  not gFree, man not elevated, snagT<=time (a man the ground refused is off the roll 2.5 s and walks by the path field),
  melee man not "direct" (enemy within 7 m). Dead men are off. So the roll is a mean over men currently keeping ranks.
- Decisions keyed on the ANCHOR gAx/gAy (not the men): arrival (dist<LOOSE_AT 55 m -> F_LOOSE, company.js:329), halting at forming-up line (:327),
  warlord _wlForm counts a company "at the line" by gAx (warlord.js:621), dressing (rem by anchor, :385-399), station keeping (:345-361).
- Re-form from loose (:282-291): 8 s after going loose, >=8 alive, >110 m from fort, no defenders within 70 m, >stand+110 from aim: F_MARCH + _reanchor
  (box put round centroid gCx; fu/fv places NOT re-dealt, so the same man has the same place).
- Men behind in ranks steer to their place at up to 1.22 x their speed (_formDir :492-496): a free straggler closes at >= 0.22 x speed relative to a company at full pace.
- Design text (docs/engine-redesign.md:110-111): "It waits for its men: ... a company whose front rank is held up (at wire, in a defile) slows and stops rather than leaving them."
  :163 "A company held up for 15 s now breaks ranks and its men work through on their own".

## Step 3: arithmetic by reading (others exactly in place, k of n men on the roll at/over the cap)
 after:  lag = 20*k/n (all-mean).  slow at k/n > 7.5%,  stall clock (dissolve after 15 s) at k/n > 20%,  halt at k/n > 30%.
         front third: same shares of the front third (fv<0.34), i.e. about 2.5% / 6.7% / 10% of the company if all are front-rank men.
 before: lag = D*k/n for men D behind: one man 281 m back in 63 -> 4.4 (reviewer's example); halt when k*D/n > 6 for any k>=1.
 Direction: the cap only lowers each share, so for the same positions lag_after <= lag_before: pace >=, halt less, stall clock runs less.
 What the uncapped mean guaranteed and the cap does not: centroid of men on the roll never more than ~6 m behind centroid of places while the anchor moved.
 After: up to 20% of the men on the roll can be ANY distance behind and the company neither halts nor dissolves (pace factor >= 0.44);
        up to 30% and it crawls (factor 0..0.44) and dissolves after 15 s (same outcome as before: loose).
 Next: synthetic check of these numbers in both worktrees; then a real-battle probe of how many men are actually left behind at "arrival".

## Step 4: script hold.mjs (scratchpad/rollcall/code/hold.mjs; output hold-rear.txt)
What it does: real battle first-night seed 1, no commander; once uruk companies march past the forming-up line (t=62.8 s), FREEZE a share of
the men of 10 uruk companies (rear-most by fv; positions reset every tick), one share per company, 60 s, both worktrees.
Printed (held share -> outcome):
 before: 0% marches (155 m). 6% -> stall-dissolve at +42 s after 77 m. 10% -> dissolve +38 s (57 m). 15% -> +26 s. 19% -> +25 s. 23..40% -> dissolve at +18..22 s. Every share >0 dissolves.
 after:  0% 163 m. 6% -> still marching at +60 s, 162 m, lag 1.25, pace as the free company. 10% -> marching, 144 m, lag 2.3. 15% -> marching, 94 m, lag ~3.4-4.0, mean speed 1.64 (free: 2.7).
         19% -> marching, 93 m, lag 3.6-4.2. 23% and up -> stall-dissolve at the same times as before (+18..22 s).
Conclusions (rest on this run + the arithmetic of step 3):
 - thresholds as computed; in practice the men not held lag ~0.3-1 m themselves, so the dissolve line is nearer 15-20% than 20%.
 - BEFORE never "waited" for a held minority either: it slowed, then dissolved in 20-40 s (every man for himself); with >110 m to go it re-formed 8 s later and repeated.
 - AFTER: a held minority up to ~15-19% is simply left: the company keeps its ranks and marches on at 50-100% pace. Above that: same dissolve as before.
 - New steady state after: with 15-20% cut off, lag sits at ~4 (cap saturated), the company crawls at ~half pace without ever dissolving
   (slowing cannot bring the lag down when the men are truly stuck). That weakens the horde, not strengthens it. To be counted in a real battle.
Next: hold.mjs with front-rank men; then natural probe (no intervention) of how many men are >20 m behind at arrival / in march, both worktrees.

## Step 5: hold.mjs front (output hold-front.txt) and probe.mjs (passive)
hold front (share of the FRONT THIRD frozen; first-night companies are thin lines so the front third is most of the company):
 before: 1 man of 52 -> lag 5.3, pace 0.37 m/s at +60 s (about to stall); 3 of 50 -> dissolved at +36 s; all larger shares dissolve at +19..25 s.
 after:  1 of 52 marches free; 10% of front third lag 2.3; 16-18% lag 3.3-4.5 crawling (0.9-1.8 m/s); >=21% dissolve at the same times as before.
probe.mjs <wt> <preset> <seed> <policy> <maxT> <out.json>: passive; per tick counts why companies leave F_MARCH (stall / arrive / enemyNear / stand / free),
 halted ticks, lag bands; every 5 ticks each man's uncapped distance behind his place (same formula as _formDir), shares >20/40/80 m,
 "crawl" (slowed only by men at the cap), where the uncapped mean would have halted/stalled, where a symmetric clamp (-20) would change the band,
 episodes of a man >20 m behind (how long, how ended: caught / released / died), and the shares behind at the moment a company breaks ranks on arrival.
Running in background (runall.sh, one battle at a time): first-night seed 1 auto 600 s before/after -> fn-*.txt/json; flood seed 9 auto to 700 s before/after -> flood9-*.txt/json.

## Step 6: first passive probe (probe.mjs) — results and a flaw found in it
Battles run FAST here (flood to 700 s in ~30 s wall, first-night 600 s in ~20 s), so short real runs are cheap.
probe.mjs outputs: fn-before/after.{txt,json}, flood9-before/after.{txt,json}; summary with `node sum.mjs <json...>`.
 first-night s1 auto: before stall 2, re-forms 0, halted ticks 965; after stall 3, re-forms 1, halted 1378. (hardly touched by the cap)
 flood s9 auto to 700 s: before stall 4, re-forms 5, halted ticks 148 (lag>6: 12), free(rout/order) 66; after stall 2, re-forms 1, halted 490 (lag>6: 342), free 52.
 => In The Flood seed 9 the stall/re-form churn the commit message reports for garrison (71 re-forms, 73 dissolves) is NOT there before the commit: 4 dissolves in 700 s.
    The cap's direct effect on dissolves in this Flood battle is small. (at t=700: before def 94 / orc 6263; after def 125 / orc 6272.)
FLAW: probe.mjs rebuilt the roll from "every living man of the group not elevated/snagged". That over-counts: men of the group who are not passing
 through _formStep (fighting 'direct', crewing an engine, other states) are not on the sim's roll. E.g. before-tree "uncapped mean would halt" 969 samples
 while the sim's own gLag>6 ticks were 38. So the shares ">20 m behind" from probe.mjs are upper bounds, not the roll.
Next: probe2.mjs wraps sim._formDir / sim._formStep on the instance (read-only; same hash expected) to record the exact roll each tick, and self-checks it against gLag.
Other facts read meanwhile:
 - later commit eb3f361 clears the stall clock while halted/loose ("no longer dissolves the tick it steps off after a halt"): in BOTH worktrees gStallT survives a halt in F_STAND. Pre-existing, not from 811c363.
 - docs/engine-redesign.md:110-111 still reads "slows and stops rather than leaving them" in the final tree: the fix plan asked for that line to be updated for the cap; it was not (git diff 1f07b4b HEAD on the doc shows no roll-call change).

## Step 7: probe2.mjs (exact roll)
probe2.mjs wraps sim._formDir and sim._formStep on the instance and records each man's share exactly as the sim counts it.
Checks passed: flood s9 auto to 700 s in rc-after: hash with the wrapper 395121da = hash without (probe.mjs run) -> the probe does not move the battle;
 predicted lag (from the recorded roll) = sim.gLag on 379,619 company-ticks, 0 mismatches > 0.02.
Running (runall2.sh, sequential, background): flood 9 to 900 s, garrison 1 to 1200 s, flood 20 to 900 s, before/after each -> p2-<preset><seed>-<before|after>.{json,txt}.
Summary script to write: sum2.mjs.
