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

## Step 8: probe3.mjs (= probe2 + mean anchor speed, pace lost to the roll-call, timeline, arrivals kept) — Flood seed 9, full battles
Files: p3-flood9-before.json / p3-flood9-after.json, text summary sum-flood9.txt (made by `node sum3.mjs <before.json> <after.json>`).
Both runs reproduce the matrix rows (before WIN 900 37/206 v 3726, after loss 767 0/206 v 6142); probe self-check 0 bad of 456,927 / 426,099 company-ticks.
(probe2 outputs were deleted by mistake when the chain was restarted as runall3.sh; f9a-700.json/txt from probe2 remain.)
                                   before (1f07b4b)        after (811c363)
 stall dissolves / re-forms        4 / 5                   2 / 2
 halted company-ticks              193 of 463,675          589 of 433,362
 mean anchor speed on the march    3.106 m/s               3.033 m/s
 pace lost to the roll-call        1.12%                   1.23% (the same men with an uncapped mean: 2.87%)
 man-ticks on the roll >20 m back  0.09%                   0.23%
 company-ticks, anchor moving with >=10% / >=20% / >=30% of the roll >20 m behind:  53 / 8 / 2    vs   1201 / 97 / 5
 breaking ranks at aim or enemy:   106 companies, 9 men of 6044 on the roll >20 m behind   vs   47 companies (battle ends 767 s), 0 of 2238
 companies with >=10% of roll >20 m behind when breaking ranks: 0 vs 0
 crawl (slowed only by men at the cap): 0 vs 6248 company-ticks (1.4%); longest run 33.8 s, 1 run over 30 s
 lower clamp at -20 would change the band on 4 vs 73 company-ticks
 cap changes the band (after tree): no-slow 11,198, no-stall-clock 6,569, no-halt 2,685 company-ticks; 9,128 of them with exactly 1 man at the cap, 12,070 with <=7.5% at the cap, none with >30%.
 paired first arrivals (36 companies arriving in both): after-before median +8 s, mean +2.9 s (after is NOT earlier).
 timeline (orcs on the ground within 60 m of the works): t=660: before 963, after 489; t=710: 1850 vs 1643; defenders t=710: 91 vs 102; t=760: 83 vs 11.
What this establishes for Flood seed 9:
 - Before the commit the defect hardly bit in this battle (4 dissolves, 5 re-forms, 193 halted ticks). The garrison numbers of the commit message (71/73/4624) are not The Flood's.
 - After the commit companies do not reach the wall sooner or in greater number in this battle (fewer orcs at the works at 660 and 710 s). The loss comes as a collapse of the
   garrison between 710 and 760 s (102 -> 11 defenders) from a position no worse than before's. That is a tipping event in a battle that was close, not a horde that "arrives together".
 - No company breaks ranks at its aim with a tenth of its roll behind, in either tree. "Marches on and arrives with most of its men cut off": not seen (0 men at the cap of 2238 at arrival).
NOTE for the measurement agent: I did not log what happens 710-760 s in the after run (events/banners); worth a look there. I am not running more Flood battles than the chain below.
Chain still running (runall3.sh): garrison 1 before/after, flood 20 before/after -> p3-*.json.

## Step 9: hold.mjs, broad hold-up of the front (hold-front-broad.txt)
50%, 59%, 81%, 100% of the front third frozen (two companies each): the before and after outputs are IDENTICAL line for line
(anchor walks 6-12 m, halts at lag ~6, dissolves by the stall clock at +16.7..20.7 s). So where the front rank is really held up
(the case the design names: wire, a defile) the cap is inert: the mean reaches 6 m before any man is 20 m behind.

## Step 10: garrison seed 1 auto, full battles (p3-garrison1-*.json, sum-garrison1.txt)
Reproduces the commit message's golden rows: before loss 1196 s 0/497 v 5427; after WIN 1200 s 220/497 v 3822. Probe self-check 0 bad.
                                   before                  after
 stall dissolves / re-forms        73 / 71                 8 / 3        (the commit message's 73->8, 71->3: confirmed)
 halted company-ticks              6828 of 808,510         1406 of 797,519
 pace lost to the roll-call        3.20%                   1.62% (uncapped mean on the same men: 3.41%)
 mean anchor speed                 2.513                   2.569 m/s
 paired first arrivals (45 companies): after-before median -11 s, mean -20.8 s (after arrives earlier here)
 breaking ranks at aim: companies with >=10% / >=20% / >=30% of roll >20 m behind: 0/0/0 of 68  vs  2/1/0 of 73 (the two are depleted companies: 2 of 10, 6 of 31)
 anchor moving with >=10% / >=20% / >=30% of roll >20 m behind: 1153/36/25 vs 1860/88/3 company-ticks (of ~800,000)
 crawl (slowed only by men at the cap): 0 vs 10,161 company-ticks (1.3%); 827 runs, median 0.3 s, 4 over 30 s, 2 over 60 s, longest 99.2 s
 episodes of one man >20 m behind on the roll: before 1600 (19 over 60 s, longest 170 s, 114 open at the end); after 1366 (23 over 60 s, longest 363 s, 6 open at the end)
 lower clamp at -20 would change the band: 43 vs 2 company-ticks
So in garrison the repair does what it says, companies arrive ~20 s sooner, and the DEFENDERS do better in this seed (loss -> win). The cap is not a one-way gift to the horde.

## Step 11: Flood seed 20 auto, full battles (p3-flood20-*.json, sum-flood20.txt) and arrivals (arrivals.mjs)
Reproduces the matrix rows (before WIN 900 31/206 v 3815; after loss 741 0/206 v 5921). Probe self-check 0 bad.
                                   before                  after
 stall dissolves / re-forms        22 / 19                 1 / 2
 halted company-ticks              4545 of 481,382         436 of 404,578
 pace lost to the roll-call        2.68%                   1.10% (uncapped mean on the same men 2.92%)
 mean anchor speed                 2.937                   3.162 m/s
 paired first arrivals (39 companies): after-before median -4 s, mean -7.6 s
 breaking ranks at aim with >=10% / 20% / 30% of roll >20 m behind: 0/0/0 of 71 vs 1/0/0 of 52 (6 of 40)
 crawl 0 vs 6576 company-ticks (1.6%), longest run 39.7 s; episodes over 60 s: 13 (max 188 s) vs 5 (max 315 s)
 timeline: defenders at 660 s 172 vs 182; at 710 s 157 vs 40 (collapse inside 50 s as the third wave reaches the works; orcs within 60 m at 710 s: 1576 vs 1916)
arrivals.mjs (men in companies that broke ranks at their aim, up to the after-battle's end):
 flood s9 to 765 s: before 53 companies / 2745 men, after 47 / 2373 (fewer after).   flood s20 to 740 s: before 42 / 2343, after 52 / 2854 (more after).
 garrison s1: 68 / 4345 vs 73 / 4398.
So: seed 20 is a battle where the defect bit before the fix (22 dissolves) and the repaired horde brings ~20% more men to the wall in ranks by 740 s;
seed 9 is a battle where it hardly bit and the flip is not explained by more men at the wall. In both, the garrison of ~100-180 collapses within 50 s around 700-760 s.
bisect/summary.txt in commit order (git rev-list --count): 21, 21, 21 before 811c363; 13, 13, 15, 15, 16, 17, 17, then 14 x10 after. The lower level persists through later battle-changing commits.

## CONCLUSIONS (code lens)
1. Only reader of the roll: company.js _companies() pace + stall clock (rc-after :456-460). Nothing in sim.js, warlord.js, morale.js or tools reads fAcc/gLag. So the commit
   can act on a battle only through a company's anchor speed and through fewer stall dissolves (and the re-forms that follow them). [grep + reading]
2. Direction: a share can only get smaller, so for the same positions lag_after <= lag_before: never slower, never more halts, never more dissolves. [reading]
3. Broad hold-ups (front rank at wire, a defile): cap inert, outputs identical in both trees. [hold-front-broad.txt]
4. Thresholds with the cap: slow >7.5% of the roll at the cap, stall clock >20%, halt >30% (same shares of the front third). One straggler cannot stall or halt a roll of 6+;
   two cannot halt a roll of 7+ (stall under 10). Depleted companies with a front third of 3-4 men can still be halted by one front straggler. [arithmetic; hold-rear/front.txt]
5. New with the cap (the uncapped mean excluded it): up to about a fifth of a company can be any distance behind and the company neither halts nor dissolves; it marches on at
   44-100% pace ("crawl" when the men are truly stuck). Real battles: >=20% of roll at the cap with the anchor moving on 50-97 company-ticks of 400-800 thousand; no company
   broke ranks at its aim with >=30% of its roll >20 m behind; >=10%: 0/47, 1/52, 2/73 (all depleted companies). Crawl: 1.3-1.6% of company-ticks, runs median 0.3-0.4 s, longest 99 s.
   It slows the horde where it happens; it is not a path to a stronger horde. [hold.mjs + p3 runs]
6. Men left behind for long exist in both trees in the same small numbers (5-23 episodes over 60 s per battle; longest 170-221 s before, 225-363 s after); the cap neither makes nor frees them. [p3 runs]
7. No lower clamp: a man far ahead still counts negative. Would change the band on 1-73 company-ticks per battle: no practical effect. [p3 runs]
8. The two places apply the same cap; their other differences (rigid place, no front count in the gap branch) are older than the commit. [reading]
9. Breach queue, ladder foot, gate: the company is already loose there (LOOSE_AT 55 m, inside the works, enemy within 34 m), the roll is not consulted. [reading :329-330, :415]
10. Docs: docs/engine-redesign.md:110-111 was not updated for the cap though the fix plan asked for it. [git diff]
Verdict: correct repair. No new defect found that strengthens the horde for a bad reason. Not settled by my lens: why The Flood's garrison collapses (measurement agent).
