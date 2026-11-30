# ladderpick review notes
- start: reading diff
- diff: 2 lines map.GATE -> N_WALL in _pickLadderSeg + 2-line comment. Callers: sim.js:1136 (ladders and towers, tower flag), 1215 (sappers, any=true). No other bad draw found (grep rand()*... |0 / floor).
- rprobe.mjs: wraps the real method, records rand draws, replays under 57 and 38. Wrapped == plain hash (after f5aa6abb, first-night none 1).
- commit msg says "Measurements follow in the next commits' notes" but there are no next commits (only 64eddda). Misleading.
- new comment says "six for a free section near y" but with any=true (sappers) the first loop takes claimed/laddered/culvert sections too; "fewer than three ladders" is actually ladders+claimed<3. Wording wider than code (low).
- golden.js runs battles in parallel (os.cpus); I will run the 7 battles sequentially via headless --verify instead.
- batch: seeds 101-108 x escalade/auto, flood/auto, first-night/none, base (git archive 5e3f954) vs branch.
