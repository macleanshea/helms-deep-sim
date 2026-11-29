# verify-warlord-director: skeptic notes

Step 1: got reviewer report (13 findings) via findings.js warlord-director. Ids:
wl-plan-stale-after-wall-retaken, wl-no-line-troops-never-attacks, wl-captain-group-ping-pong, wl-captain-of-dead-force-idle,
wl-plan-ram-center-one-force, wl-waiting-note-while-hunting, dir-next-wave-after-rout, wl-late-wheel-marked-before-check,
wl-stepoff-leftovers, dir-dead-fields-and-import, wl-captain-tot-plan-kind, dir-weaksector-magic-16, wl-comments-out-of-step.
Reviewer repro scripts: scratchpad/wl/t1..t9.mjs. My scratch dir: scratchpad/vwl/.
Next: read src/sim/warlord.js and director.js in full.

## Read: warlord.js 1-806 (all), director.js 1-198 (all), sim.js 120-220 (ctor, _spawnGroup), company.js 196-425, checks.js 40-125.

## F1 wl-plan-stale-after-wall-retaken (warlord.js:91) -> CONFIRMED (medium, bug)
- Code as quoted: _wlPlan line 131 stores _keepSecs() ([4,5,3]) when wl.abandoned; _wlSurvey line 474 redirects only existing forces;
  _wlAdd line 78 calls _wlAim for a new force, and _wlAim line 91 only corrects wall->Hornburg, not the reverse.
- Intent: tools/checks.js:95 comment "forces sent round to the postern while the Deeping Wall is still manned (there should be none)".
- My repro scratchpad/vwl/v1.mjs (5x24 rifles on wall, horde(1500, 4 waves, no engines), dawn 1500, orderRetreat at t=0, orderMove back
  onto wall at abandonment + delay). delay 0 and 15 both: plan wave 2 at t=165 sec [4,5,3] abandoned=true; abandoned->false at 168/187;
  forces #9 (lane1, sec 5) and #10 (lane0, sec 4) created at t=187 with abandoned=false; still bound for ring/postern at t=370 (n=122,123).
- Fix: either mirror in _wlAim after line 91: `else if ((f.sector === 4 || f.sector === SEC_RING) && !this.wl.abandoned) f.sector = NATURAL[f.lane];`
  or rewrite 4/5 in wl.plans[*].sec in the taken-back branch. Both complete (line 91 covers re-abandonment). Sector 3 left alone, as line 474 does.
- Changes battles only where wall is given up then retaken with a wave planned in between; goldens expected unmoved, must run npm run golden.
- Confidence high.
Next: F2 (warg-only horde).

## F2 wl-no-line-troops-never-attacks (warlord.js:286) -> CONFIRMED (medium, bug; sandbox-only edge)
- Ran reviewer's wl/t2.mjs and t3.mjs on the repo: 240 wargs, sandbox dawn 0: stay at x=200 with gOrder 1 from t=0 to 900, waveGo -1.
  t3 (12 rifles in the open): wargs loosed to hunt halt at formX (gForm 3, gHold 1) t=40..400, and "waiting for a breach" logged at 26 s.
  With line troops (t3 line) all normal.
- Cause as stated: line 286 needs line0 > 0; _wlForm line 628 `if (!any) continue` never sets waveGo; company.js:328 halts, :302 never releases.
- Reachable: sandbox default is dawn 0 (scenarios.js:532), attackers can be hand placed. README:105 "Warg riders are held out of range until
  there is a breach..." describes a reserve of a horde with line troops; an all-cavalry horde that never moves is not a documented rule.
- gAlive is incremental (sim.js:244/304), so line0 is right on the first _warlord call (tick 6): no false trigger in normal battles.
- Tested fix A in a scratch copy (vwl/repo): `(!waiting && res > 0 && (!line0 || line < 0.25 * line0))`: all-in at 0.6 s, wargs attack; t3: no halt.
  Side effect: all-in clamps hand-set "advance after" delays to 3 s for an all-warg horde.
- Fix B (_wlForm release when !any and a non-reserve force of the wave has n0 > 0): reviewed, not run; covers a wave whose line troops all died before step-off.
- Goldens: A cannot trigger where line troops exist; B needs a whole wave's line dead before step-off. Expect no move; run golden.
Next: F3 captain ping-pong (t1).

## F3 wl-captain-group-ping-pong (warlord.js:375) -> CONFIRMED (medium, bug; hand-placed captains only)
- Ran wl/t1.mjs on repo: one formation of 2 (and 4) captains is one group (chiefs are not _formable, sim.js:193 -> parts [null]);
  the group changes force at 0.6, 31.6, 62.6, ... (8 moves in 240 s), alert "Uruk captain rallying leaderless companies" every 64 s. n=1: 0 moves.
- Reachable: src/main.js:586 makeGroup(def.key, app.brushCount...) for any type; horde() uses singles() with count 1 (scenarios.js:294), so presets unaffected.
- Reviewer's fix (skip groups with 2*gAlive > hc-lc) tested in scratch: 0 moves for n=2 and n=4. Stops ping-pong, BUT then the 4 captains
  all stay with one force and the other never gets one (incomplete against README "a force with captains to spare lends one").
- Root fix tested in scratch (vwl/repo, p_t1b.mjs): one group per captain at spawn. sim.js:193
  `: d.cmd && d.team === ORC && n > 1 ? Array.from({ length: n }, (_, k) => [k]) : [null]` and sim.js:216 `if (part && !d.cmd) {`.
  Result: n=2 -> one move at 0.6 s, final 1/1; n=3 -> 2/1; n=4 -> 2/2 after two moves; no ping-pong.
  Risk: > ~4000 hand-placed captains exhaust MAXG (newGroup then shares the last group; the guard below still stops ping-pong).
- Recommend: spawn split + reviewer's guard. Neither moves goldens (captains come singly from horde()).
Next: F4 (t8).

## F4 wl-captain-of-dead-force-idle (warlord.js:375) -> UNCERTAIN on intent (behavior reproduced and measured)
- Ran wl/t8.mjs on repo: captain stands at (246,197) from t=40 to t=320, force #0 n=1 chiefs=1, force #1 n=120..56 chiefs=0.
- Instrumented a golden battle (vwl/v4.mjs, garrison auto seed 1, unpatched): 4679 captain-seconds in a force with no company of 5+ to
  follow (the _captain filter), 4267 of them not moving (< 1 m/s), longest 802 s; 264 captain-seconds while a live force (n>=30, state 0)
  had fewer captains. So it is common in real battles, not a sandbox corner.
- Intent: README:191 "An Uruk captain follows behind his own companies ... a broken company falls back on the nearest captain and rallies there";
  warlord.js:361 comment "a force with captains to spare lends one". Nothing says what a captain with no men left does. He is still a rally point and a bounty target.
- Reviewer's fix (gap >= 1 when hi has no men) leaves him idle when the neighbor already has a captain; a fuller rule (a captain with nothing
  to follow joins the live force with fewest captains) would move ~4700 captain-seconds per battle: every golden changes and balance shifts
  (more led forces, fewer routs, fewer easy bounties). Needs the owner's decision; not a mechanical fix.
- Same run also showed: abandoned never true (F1 fix cannot touch this golden), _forceAimY fallback 0 of 119 calls (F10), no wave with all line troops dead while forming (F2 part B),
  late wheel: w0-w2 main-effort force first (LOOK), w3 a supporting force first but by then the other two forces had been re-sent off plan.main (F8).
Next: F5 ram plan (t7).

## F5 wl-plan-ram-center-one-force (warlord.js:128) -> CONFIRMED (low, bug)
- Ran wl/t7.mjs: main 1 with ram: [1,1,3] 194 times, [2,1,3] 206 times of 400; main 0 always [2,0,0]; main 2 always [2,2,3].
- Logic: line 128 picks lane 0 or 2 by rand2 to join the center; line 129 then overwrites lane 2 with the gate. README:102 and the doc
  comment at 117-120 say two of three on the main sector. No doc says otherwise (grep README, engine-redesign, worklog).
- Fix: `const ram = hasRam && !this.segs[this.map.GATE].breached;` then keep the rand2 draw when own === 1 and use lane 0 if ram:
  `if (own === 1) { const r = this.rand2(); sec[ram || r < 0.5 ? 0 : 2] = main; } else sec[1] = main; if (ram && main !== 0) sec[2] = 3;`
  (draw count unchanged, so the rand2 stream stays aligned).
- Changes battles where a ram wave has main = center and drew >= 0.5: goldens may move (checking plans in each golden: v4_all.txt).

## F6 wl-waiting-note-while-hunting (warlord.js:317) -> CONFIRMED (low, bug, alert only)
- Code as quoted: the note is inside `else if (wl.resOut !== 1)` with only `!wl.notedRes && this.time > 25`. My run of wl/t3.mjs on the repo:
  "[1s] Warg riders hunting troops outside the walls" then "[26s] Warg riders waiting for a breach" with resOut=2.
- Fix `&& wl.resOut === 0`. _alert only pushes an event (sim.js:269); hash() (sim.js:2102) covers units only; autopilot reads no events. No battle change.

## F7 dir-next-wave-after-rout (director.js:176) -> CONFIRMED (low, bug, HUD only, 14 s window)
- Ran wl/t9.mjs: routing t=3.5..15.5, waveInfo() reserve 0, next = "Main assault" in 279..267 s; ui.js:438 prints "Next wave in mm:ss".
- Tested fix in scratch (`d.waves.length = d.cur + 1;` after the loop in _dropReserves): next = none. Readers of d.waves: director.js (_director returns
  while routing), waveInfo, warlord.js:575 (_wlAdapt, only called from _director). main.js:947/1265 and ui.js:426 handle next == null. d.W kept.
  HUD then shows "Final wave" during the rout; alternative is blanking the note while sim.routing in ui.js:438.
Next: F8 (late wheel), waiting on v4_all.txt (instrumented pass over the other six golden battles, running in background).
