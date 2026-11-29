# Review notes: platoon.js, posts.js, morale.js (read-only review)
Step 1: start. Plan: read src/sim/platoon.js, posts.js, morale.js in full, then call sites (grep in src/sim/*.js, src/main.js, src/ui/ui.js).
Step 2: read platoon.js 1-483, posts.js 1-186, morale.js 1-161 in full (first pass). Suspicions to settle:
 S1 platoon.js:368 _remnant: gN0[best]++ per member moved but gN0[g] not decremented (unlike _platoonsStart:99 which moves both). Also gRecent/gSup of g not carried. After merge, gAlive[g]=0, gN0[g] stays -> check consumers of gN0/gAlive for empty group.
 S2 platoon.js:359 _remnant uses gAlive but el[ids[0]] for level; mixed-level platoons.
 S3 parties map: ladder L index reuse (gen checked), party member merges/dies: ok? check p.k use, and party never released if _autoSolves>=2 (retries next look, fine).
 S4 morale.js:40 newGroup at MAXG-1 saturates silently; gBreaks, gRecent, gRoutT, gConf, gPinRun, gN0, gAlive, gInsp, gType, gWave, gHoldX not reset in newGroup (reset matters only if sim reused / groups reused).
 S5 morale.js:57 _morale accumulates all alive incl. both teams; gAlive vs cnt.
 S6 morale _break DEF: gState SHAKEN, morale 36; gRoutT cond `time - gRoutT > 40 || !gBreaks`.
 S7 morale.js:105 rally for DEF: st===G_ROUT never set for DEF (DEF _break sets G_SHAKEN) -> 'Uruk company rallied' text fine. check platoon.js:266 gState>=2 for DEF: who sets DEF state >=2?
 S8 posts.js:138-140 _seek: this.segs[k0] where k0 = mseg[c] may be -1? eg from elevD; _post line 88 segs[mseg[c]] similarly.
 S9 posts.js:117 resT index, 132 elevD[pc] !== eg compare (eg is elevD value?). _settle line 176 same.
 S10 platoon.js:272 key *4096 vs world size.
 S11 setAuto: gTask reset but parties untouched.
 S12 gHoldA use; gAuto default 1 for all groups incl. reused.
Next: grep call sites in sim.js, support.js, main.js, ui.js.
