# Review notes: src/sim/warlord.js + src/sim/director.js (+ their call sites in sim.js)

Read-only review. Scratch scripts: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/wl/t1.mjs .. t5.mjs

## Covered so far (read line by line)
- src/sim/director.js 1-198 (all)
- src/sim/warlord.js 1-806 (all)
- src/sim/sim.js 36-225 (constructor, _spawnGroup), 745-773 (step schedule: _director every 5 ticks at tick%5==4, _warlord every 10 at tick%10==6, _fieldSolve), 890-929 (orders, forming-up halt, _captain call), 2040-2111 (_checkEnd/_dropReserves call)
- src/sim/company.js 196-260 (_assignAims/_companyAim), 276-334 (_companyThink), 366-460 (_companies)
- src/sim/morale.js 15-52 (group arrays, newGroup)
- src/scenarios.js 236-340 (horde(), waveSummary)
- consumers of waveInfo(): src/ui/ui.js 424-441, src/main.js 947-954 and 1265-1274; tools/headless.js:88 (dir.lullS); tools/checks.js 95,121,129,160,309
- docs: README.md 92-113 (the horde's plan), docs/engine-redesign.md mentions of the late wheel/order delay

## Findings held (full)

### F1 BUG (confirmed by run) captains lent between forces ping-pong when a formation holds 2+ captains
- src/sim/warlord.js:361-390. Captains are COUNTED one by one (`cnt.set(q.id, ... + 1)` per alive `ci`), but the loan MOVES THE WHOLE GROUP: `const gid = this.grp[best]; hi.groups = hi.groups.filter((h) => h !== gid); lo.groups.push(gid); this.gForce[gid] = lo.id;`. The guard is `hc - lc >= 2`.
- horde() makes every captain its own group (scenarios.js:294 singles(... makeGroup(type, 1 ...))), so presets are safe. A hand-placed captain formation (setup brush; `makeGroup(def.key, app.brushCount ...)` main.js:586; captains are never split into companies: `_formable` excludes d.cmd, sim.js:198 makes the group exempt) is ONE group with N captains.
- Path: sandbox, two lanes of Uruk-hai, one "Uruk Captain" formation of 2 in one lane. Force A has 2, B has 0 -> whole group moves to B -> now B 2, A 0; A turns "newly leaderless" (30 s pause, line 372) and then gets the same group back; repeats every ~31 s for the whole battle. Captains walk back and forth across the field (their y drifted 192 -> 544 in the run) and the alert "Uruk captain rallying leaderless companies" repeats every 60 s.
- Evidence: scratch t1.mjs (2 x 120 Uruk-hai in lanes 0 and 2, makeGroup('chief', 2 ...)): 8 force changes in 240 s at t=0.6, 31.6, 62.6, 94.6, 126.6, 158.6, 190.6, 222.6.
- Minimal fix: only lend when the move improves the balance for the number of captains that actually move: count the captains in the donor group (k) and require `hc - lc >= 2 * k` (k = 1 in every preset, so the condition is unchanged there). Alternative: give each captain of a hand-placed formation its own group at spawn.
- Changes battles: no for presets/golden (every captain group has one captain); yes for hand-built hordes with captain formations > 1. Confidence: high.

### F2 BUG (confirmed by run) a wave with no line troops never "steps off": its warg riders halt at the forming-up line for good
- src/sim/warlord.js:608-640 `_wlForm`: only non-reserve forces are looked at (`if (f.wave !== w || f.reserve) continue;`), then `if (!any) continue;` -> `wl.waveGo[w]` stays -1. waveGo[w] was created as -1 by `_wlAdd` (line 76) for ANY first force of the wave, a warg (reserve) force included.
- Warg companies are in ranks and obey the forming-up halt in company.js:328 (`x >= wl.formX && x < wl.formX + 50 && this._forming(g)` -> F_STAND, gHold=1), released only by `!this._forming(g)` (company.js:302), i.e. waveGo >= 0.
- Path (t3.mjs): sandbox horde of warg riders only (2 x 120), a 12-rifle picket in front of the wall. t=1 s alert "Warg riders hunting troops outside the walls", resOut=2, gOrder=0; the wargs ride to formX (346) and stand there (gForm 3, gHold 1) to t=400 s and beyond; nobody attacks. Same end state for any wave whose line troops are all dead before it steps off.
- Related (t2.mjs): a warg-only horde with dawn=0 never does anything at all: reserve held "for a breach" that nobody can make, and the all-in test needs `line0 > 0` (warlord.js:286). Battle never ends (900 s run: orc 240, def 60, wargs at x=200).
- Minimal fix: in `_wlForm`, when a wave has no living line formation, let it go: replace `if (!any) continue;` by `if (!any) { if (<no line formation of wave w is still to arrive>) wl.waveGo[w] = this.time; continue; }` (simplest: set it when the wave has a reserve force with f.n > 0). And in the all-in test treat a horde with no line troops as spent: `(!waiting && res > 0 && line < 0.25 * line0)` plus `line0 === 0` case.
- Mismatch worth noting: sim.js:915 (men not in ranks) exempts cavalry from the forming-up halt (`!d.cav`), company.js:328 (companies in ranks) does not; warg riders are in ranks, so the exemption at 915 never applies to them.
- Changes battles: preset hordes always have line troops and wargs are the rear rank, so golden should not move (to be verified with npm run golden); hand-built hordes change. Confidence: high for the stuck state, medium that the fix is golden-neutral.

### F3 BUG (logic, read only + one run) the late wheel is used up by whichever force reaches the band first, main effort or not
- src/sim/warlord.js:522-534:
  `for (const q of wl.forces) if (q.wave === f.wave) q.wheel = true;` comes BEFORE `if (!plan || plan.main < 0 || f.sector !== plan.main) continue;`.
  So when a supporting force (sector <= 2, not the main) is the first of its wave to come within 330-470 m of its objective, the whole wave is marked as having wheeled and the main effort never "looks again once it can count heads on the wall" (comment line 521).
- t5.mjs (siege-train seed 1): in that battle the first force in the band was a main-effort force each time (3 of 3), so the look happened; it is order-dependent (lane geometry), not guaranteed.
- Minimal fix: move the marking below the `f.sector !== plan.main` test (mark the wave only when a main-effort force has looked).
- Changes battles: yes (golden moves). Confidence: medium (could be read as "one look per wave", but then the main-effort test after it makes no sense).

### F4 BUG (logic) _wlPlan: with a ram and the center as main effort, half the time only one force goes at the main sector
- src/sim/warlord.js:127-129:
  `sec[own === 1 ? (this.rand2() < 0.5 ? 0 : 2) : 1] = main;` then `if (hasRam && !gate.breached && main !== 0) sec[2] = 3;`
  When main === 1 the second force is lane 0 or lane 2 by dice; if lane 2 is drawn and the wave has a ram, lane 2 is then overwritten with the gate (3). Result: lane 1 at main, lane 0 on its own sector, lane 2 at the gate: one force on the "main effort", against the docstring ("Two of the three forces go in against the main sector; the third ... covers the ram").
- Minimal fix: when hasRam (and the gate stands) and own === 1, take lane 0 rather than rolling.
- Changes battles: yes (and shifts the rand2 stream). Confidence: medium.

### D1 DEAD function travel() warlord.js:33-42 (never called; leftover of the old per-formation step-off timing). No battle change.
### D2 DEAD `tot` in _captain warlord.js:657,661 (summed, never read). No battle change.
### D3 DEAD import `C` in director.js:12. No battle change.
### D4 DEAD _wlStart's step-off block warlord.js:224-238 (+ `gids`, `wl.gdef` line 48/72): 
- `_spawnGroup` already sets the same thing: sim.js:214 (`state = S_WAIT`, `aux = g.delay`) and sim.js:216 (`gWaitT[gid] = g.delay` for companies); time is 0 at this point.
- t4.mjs: wrapped _wlStart and diffed state/aux/gWaitT before and after for all 8 presets and a hand-built horde with delays: 0 unit states changed, 0 aux changed; gWaitT changed only for exempt non-company groups (trolls, captain), where gWaitT is never read (readers: company.js:387, 418 need gForm; warlord.js:288 only clamps).
- wl.gdef stores {type, x, y, delay}; only .delay is read, and only there.
- Fix: delete lines 224, 228 (gids), 230-238, the gdef field and line 72. No battle change (verify with golden).
### D5 DEAD wave fields `depth` (director.js:42,47 written, never read) and `left` (director.js:42,48,120,176; warlord.js:579; never read). No battle change.

## Ruled out
- Division by zero / NaN: _weakSector (known=0 -> avg=1; all maxima floored at 1; nseg floored), force centers (m guarded), exX/ex (guarded), _wlPosture (bu+he >= 60), rel schedule (W>1 guard). None reachable.
- Reading observations before they exist: wl.seen = -1 handled everywhere (`>= 0` tests; the "abandoned" test reads seen[k] only when lookT[k] is recent, which implies seen[k] was set by an earlier survey).
- gField slot mapping (_wlField vs _fieldFor vs fields[8]): consistent (1-3 sectors, 5 hunt, 6 postern via _posternField, 8 ring, 9 gate).
- _arrive head-count bookkeeping (count/initial/reserveN/cmdReserve) and _wlAdapt tower->ladder swap (head-count preserved): consistent.
- _dropReserves: counts consistent.

## Open leads (next)
- waveInfo() after _dropReserves still reports a "next" wave (HUD "Next wave in m:ss" while routing); also waveInfo fields eta / lullS / next.note: are they read anywhere?
- main.js:949 "N more waves" uses wi.W - 1 whatever the current wave: check which mode draws it.
- swungT reset in the foothold block even when nobody was swung (warlord.js:332) starves the "silent sector" surge while a foothold stands: intended?
- _keepSecs docstring "once one door is down, everyone makes for it": forces already sent to the postern/ring are not re-sent when the gate falls. Check sim.js 1075-1095, 1160-1190.
- magic numbers shared across files: SEC_RING 5 / sector 3,4 (sim.js:1083, company.js:241, checks.js:95), HOLD/BACK 1/2 (sim.js:908, engines.js:66,97, checks.js:121,160), loss grid cell 16 in director.js:151 vs OCS/LOSS_CELL in sim.js:25,31, dawn fallback 1200 (director.js:38, sim.js:179).
- stale comments: warlord.js header ("holds each formation back just long enough..."), director.js:103-105, _wlStart docstring ("set their step-off times").
- wargs arriving during a hunt (resOut === 2) are put on HOLD by _wlAdd and do not join it.
- sim.js:948 lint lead (value assigned, never read).

## Update 2 (leads settled)
Read since: sim.js 944-950, 1078-1092, 1166-1180, 1268-1278; main.js 860-954 (the "N more waves" label is inside the `app.mode === 'setup'` block, so `wi.W - 1` is right: ruled out); grep of waveInfo readers.
Ran t6.mjs: garrison seed 1, autopilot, to dawn (one battle, ~60 s CPU).

### F3 now CONFIRMED in a preset battle
garrison seed 1: `t=933 wheel: wave 3 lane 0 sec 2 far 468 main 0 -> NO LOOK, wave marked`. The supporting force (lane 0, sector 2) reached the 330-470 m band before either force of the main effort (sector 0), so all of wave 3 got `wheel = true` at warlord.js:525 and the main effort never looked again. Waves 0-2 of the same battle looked (first into the band was a main-effort force). Confidence raised to high that the code does this; medium-high that it is unintended. Fix as above (mark after the main-effort test). Golden moves.

### F2 golden-neutrality check
Same battle: `_wlForm` never saw a wave with living wargs and no living line formation (0 times), and no loosed warg company was ever held at the line. So the F2 fix should not move that battle; still run npm run golden.

### F5 BUG (HUD, by reading) waveInfo() still reports a next wave after the reserves are dropped
- director.js:171-177 `_dropReserves` empties the waiting waves and sets them COMMITTED but leaves `d.cur`; director.js:189 `nx = d.waves[d.cur + 1] || null` is still an object; `in` = `nx.rel - time`.
- ui.js:438 then shows "Next wave in m:ss" (and the wave name "Wave k of W") for the 14 s the rout lasts (sim.js:2084), counting down to a wave that has melted away.
- Fix: in waveInfo `nx = this.routing ? null : d.waves[d.cur + 1] || null` (or a `d.dropped` flag set in _dropReserves). No battle change. Confidence: high by reading; small.

### D6 DEAD waveInfo() fields nobody reads: `eta`, `lullS`, `next.name`, `next.note`, and the phase value 'last' (readers: ui.js:426-440, main.js:947-949, 1265-1270 use W, k, name, phase==='lull'|'engaged'|'approach', reserve, sector, next.forming, next.sector, next.in; headless reads sim.dir.lullS directly). The docstring at director.js:182-185 lists eta/next.name/next.note and omits sector, lullS and next.sector. No battle change.

### Debt held
- T1 numbers that must match across files with nothing tying them: warlord.js:18 HOLD=1/BACK=2 vs sim.js:902-908 (`ord === 2`), engines.js:66,97 (`gOrder[..] === 2`), checks.js:121 (`gOrder[g] === 1`), checks.js:160 (`f.state === 2`); warlord.js:28 SEC_RING=5 and sectors 3/4 vs sim.js:1083 (`fsec === 5 || fsec === 3`), company.js:241 (`f.sector === 5`), checks.js:95; director.js:151 `WORLD_W / 16` vs sim.js:25/31 OCS = LOSS_CELL (exported, already imported by engines.js and main.js); director.js:38 `: 1200` vs sim.js:179 `: 1200` (DEFAULT_OPTIONS.dawn). Fix: export the constants from warlord.js / import LOSS_CELL, LOSS_W, LOSS_H in director.js. No battle change.
- T2 stale comments: warlord.js:6 header "holds each formation back just long enough that the force reaches the wall together" and director.js:103-104 "the warlord also holds the quicker formations back so that the wave reaches the wall together": that timing (travel(), per-formation step-off) is gone; the forming-up line (_wlForm) does it. warlord.js:216 "_wlStart ... set their step-off times": it sets nothing new (D4).

## Ruled out since
- swungT reset with nobody swung (warlord.js:332, 546): t6 saw it once (footSec -1, from the silence branch) and surges still fire 90 s after a foothold swing (t=839 foothold, t=929 surge). Reads as a shared cooldown; not reported.
- _keepSecs "once one door is down, everyone makes for it": true of what the function returns; forces already on the field are not re-sent when a door falls, but their path fields hand over to the general fight field once a back door is breached (_posternField returns null). Tuned rule, not reported.
- allIn handling inside _director (lines 83-90, 107): unreachable with the UI's dawn choices (last wave steps off >= 330 s before dawn, final effort starts 240 s before; the other trigger needs no reserves), reachable only with a tool-set dawn < ~245 s. Defensive, left alone.
- wargs arriving while a hunt is on (resOut === 2) are put on HOLD by _wlAdd (line 83) and miss the hunt: real but tiny, mentioned only as a note.
- sim.js:948 lint lead: `this.target[i] = t = -1;` the `t` half is not read again in that branch. Outside this area; cosmetic.

## Status: review complete; final report being handed back.
