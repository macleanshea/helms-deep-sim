# draft review notes
- probe rprobe.mjs: hash matches headless (e71ae300 siege-train 1 auto). runs: runall.sh head then base, seeds1-5 x4 presets
- HEAD 20 battles (s1-5): pickDiff 0, failedWant 0, draftedUnreach(BFS) 0, line1-blocked 17, but overExcl 957 calls / 19,865 man-instances BFS-reachable rejected by straight rule; wantReachFail 73. Longest unreached hold 274.6 s siege-train s3 (12,393) not a crossing.
- 20 battles each (s1-5) base/fix1/head, cats by my BFS(reach) and 2 m line: U=unreachable by grid path, L=reachable but straight line blocked.
  base U d40 nev30; L d122 arr86 nev36. fix1 U d15 nev6 end8; L d183 arr91 nev92. head U0 L0. ok-cat nev: 2956 (hold 6356s) / 4505 (13524) / 5038 (16527)
  head overExcl: 957 calls, 19,865 man-instances reachable by path but rejected; wantReachFail 73 calls.
  longest hold head/fix1: siege-train s3 274.6 s man at (12,393) - map edge, cat ok. investigating.
- st3 274 s hold: uruk 858 trailing tower 173 ~7 m behind from x~12 (west edge) t~225..500 at the tower's pace; not a crossing; base has same kind (71 s max). low.
- truly unreachable (BFS) drafts: base 40 -> fix1 15 (not worse); straight-line-blocked (L+U): 162 -> 198, never 66 -> 98, end-holds 0 -> 8. Rule justified-ish.
- L men in base arrived 86/122 (70%): rule over-excludes path-reachable men (957 calls in head; 73 calls drafting nobody though enough path-reachable).
- running checks stuck crews on head then base copies.
- checks stuck+crews: head FAIL stuck (garrison/2 140 s), base PASS (50 s). crews pass both.
- bz.mjs: berserker 8006 jammed among a parked warg pack at (122.6,792) t560-740, no engine within 30 m. Not the draft code; chaotic consequence. Suite still red.
- determinism: headless --verify siege-train s1 auto on worktree: e71ae300 reproduced. Diff touches only src/sim/engines.js; no difficulty number, docs untouched.
- verdict: sound (merge-able) with medium items: red stuck check needs owner decision; straight-line rule over-excludes path-reachable men.
