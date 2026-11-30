# ladderpick: _pickLadderSeg draws past the wall sections

Worktree /home/user/hd-wt/ladderpick, branch part6-ladderpick from 5e3f954. Scripts/outputs: scratchpad/three/ladderpick/.

## Read
- src/sim/sim.js `_pickLadderSeg(y, any)` (~l.1284): loop 1, 6 tries, `k = rand()*map.GATE|0`, rejects non-wall, invalid,
  breached, and (unless any) culvert or ladders+claimed>=1; score |s.y-y| + rand*120 (a second rand only for accepted k).
  Fallback (only !any): 8 tries, accepts ladders+claimed<3; returns first hit. Returns best (-1 if none).
- Callers: ladder/tower crews (sim.js ~1136, `_pickLadderSeg(aim)`), sappers (~1215, `_pickLadderSeg(y, true)` once the culvert is breached).
- map.js: segments 0..N_WALL-1 are kind 'wall' (N_WALL = L.wall.sections = 38), then ring sections N_WALL+k; GATE = N_WALL+GATE_K = 57.
  sim.js already imports N_WALL from ../map.js.
- Other `rand() * n | 0` draws in src/sim: `_randOrcInCell` (rand*ocCount, fine), `cand[(rand*found)|0]` (fine). No other draw against GATE/segs.length.
