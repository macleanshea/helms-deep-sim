# find-models notes (area: src/render/models/*.js)
Step 1: starting. Plan: read index.js, figure.js, infantry.js, horde.js, vehicles.js, siege.js, aircraft.js, props.js, legacy.js in full; then callers (renderer lookups, config unit keys, vertex shader part ids).

## Step 2: read all of src/render/models/*.js in full (index 1-62, figure 1-79, infantry 1-137, horde 1-260, vehicles 1-193, siege 1-205, aircraft 1-123, props 1-71, legacy 1-199) and src/render/mesh.js 1-364.
Facts gathered:
- PART ids (mesh.js:10): NONE 0, LEG_L 1, LEG_R 2, ARM 3, ARM_FREE 4, BANNER 5, ROTOR 6, SHIN_L 7, SHIN_R 8, TAIL_ROTOR 9, FOREARM 10.
- anim array (index.js:17-21, 56): 10 floats: [0 hip z, 1 shoulder x, 2 shoulder z, 3 swing, 4 recoil, 5 knee z, 6 main rotor x, 7 elbow/tail rotor x, 8 elbow/tail rotor z, 9 quadruped fore/aft].
- index.js: anim = h.anim || ANIM[name] || ANIM.default. Every hero model in horde/infantry/siege(ladder, ram, ramBare, catapult, tower)/aircraft(helo, transport) carries its own anim, so many ANIM table rows look dead. To verify by script.
- hero keys with no legacy pair: urukB, urukC, archerB, berserkerB (horde), ladderLashed (siege; has explicit mid). urukB/urukC/archerB/berserkerB have explicit mid. To verify every hero has mid or legacy.
Suspicions to settle:
 S1 index.js ANIM table rows dead (uruk, archer, berserker, chief, sapper, warg, troll, ladder, ram, ramBare, catapult, tower, helo, transport) since module anim wins.
 S2 siege.js:148 `MAT.ROCK || MAT.PLAIN` - MAT.ROCK exists? (props.js:28 uses MAT.ROCK bare).
 S3 legacy part ids are bare numbers (1,2,3,5,6) rather than PART.*.
 S4 legacy warg/ladder mids: leg parts with a model whose anim[9] != 0 (quadruped fore/aft) - check shader for how legs away from x=0 pivot.
 S5 legacy troll mid arm on +y (left) side with part 3 while the full model's club arm is on -y; legacy uruk sword on +y but hero sword on -y (cosmetic LOD pop).
 S6 legacy cargo propellers use part 6 (ROTOR: spins about a vertical mast at anim[6] x) - on a cargo plane propeller disc faces +x; would spin about z axis through x=anim[6]=0 -> props sweep around the plane center? cargo has a hero (no anim -> ANIM.cargo undefined -> default). legacy cargo is its mid. Check shader ROTOR handling.
 S7 renderer lookups by name vs registry keys; config unit keys.
Next: shaders.js (part animation), renderer.js (model lookups), config.js keys.
