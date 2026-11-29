# find:sim-def-fire notes (continuation thread)
Area: src/sim/sim.js 1373-2111. Read-only review.
Step 1: read earlier thread history (thread.js). It kept no notes. Leads it had measured (scripts in scratchpad/rev/t1..t5.mjs):
- L1 counter-battery: howitzers fire at catapults whose fireT=-10 (never fired) from ~1000 m at t=0.9. Check whether intended.
- L2 _keepSectors cached once (this._keepSect); after wall breaches fields stale. Measured: stale sectors -> 106 men stuck on Deeping Wall at t=240 vs 0 with fresh. Strong lead.
- L3 setArtyTarget out of range returns 0 but writes artyOrd mode 'target' (battery on hold then fired 56 rounds in 120 s).
- L4 re-issuing setArtyTarget every 1.5 s: howitzer rounds 14 -> 48 in 60 s (reload reset).
- L5 orderMove that falls to _blockMove leaves gTask=3 (5 of 123 destinations).
Next: re-read the area code to confirm each.
