# Review notes: support.js, engines.js, fxqueue.js, rng.js, score.js
Step 1: starting. Read-only review. Will read each file in full, then callers.

## Pass 1 done: read in full support.js (1-221), engines.js (1-206), fxqueue.js (1-30), rng.js (1-6), score.js (1-47); sim.js 1-360 (ctor, spawn, kill), 640-930 (_buildAux, step, _orc head).
Leads to settle (not yet verified):
- L1 support.js:25 _supply iterates this.caches, rebuilt only every 5 ticks (_buildAux tick%5==1; _supply tick%10==3): a cache slot killed + reused within 2 ticks would be treated as a cache (no type check). Same pattern noted in sim.js:660 comment for engines.
- L2 support.js:76 ammoLevel / :37 _supply with ammoMult=0 -> maxAmmo 0 -> NaN / endless drain. Need: can ammoMult be 0?
- L3 support.js:157 a.until = time + 5 for transport never read (dead).
- L4 support.js:185 stats.reinforced not initialised in sim.js:139 stats (uses ||0 in two places).
- L5 sim.js:168 startOrc counted before reserve waves spawn -> bountyUnit (sim.js:176-180) may divide the pool over first-wave only. Check director.
- L6 sim.js:318 bounty at cap: cpStats.earned/bounty count full amt though cp clipped; 'cp' event shows full amt.
- L7 score.js:32 `${st.breaches} sections breached`: does stats.breaches count gate/door too?
- L8 score.js:37-38 dawn=0 scenario -> line 'Horde routed before dawn' 0 'dawn came first'.
- L9 score.js:41 initial[ORC] vs reserves/tower passengers.
- L10 engines.js:58 _draft scans +-1 cell of 16 m but DRAFT_R2=45^2: reach 16..32 m by position in cell.
- L11 support.js:213 _drops spawns the crate even if no placeable spot after 12 tries (off-map?).
- L12 non-sandbox: opt.support counts ignored (left unused)? check UI.
- L13 newGroup(DEF) per reinforce call: capacity of group arrays?
- L14 fxqueue FX_CALLS vs methods of render/fx.js sim-facing API and calls this.fx.* in sim (any missing name -> throws when FxQueue used).
- L15 fxqueue.replay passes 8 args; any fx call with more?
Next: config.js, director.js (_initDirector), sim.js _checkEnd/_launch/explode/_randOrcNear/_towerUnload, platoon.js newGroup/_deploy, scenarios.canPlace, map.airFloor, ui.js + main.js usage of support/cpStats/score.
