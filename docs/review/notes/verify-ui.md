# verify-ui: skeptic pass over the ui reviewer's 17 findings
Area: src/ui/ui.js, src/ui/portraits.js, src/loading.js, src/audio.js (+ src/score.js, callers in src/main.js).
Step 1: fetched report with `node .../scratchpad/findings.js ui` (17 findings). Read-only; scratch scripts go in mktemp dir.
Next: read ui.js 1-120, 140-240, 280-490, 510-580, 690-715; main.js retreat/artillery callers; sim.js updateArtillery, breachSeg; score.js; audio.js.
