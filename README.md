# Helm's Deep — Modern Defense Simulator

An RTS-style battle simulator for the browser: the Battle of the Hornburg, except the
garrison is a modern combined-arms force. Garrison the fortress within your budget, press
**Begin battle**, and hold the Deep until dawn against a horde that comes on in waves, with
air strikes, artillery, resupply drops and direct orders. In a challenge the support is paid
for from a limited pool of Command Points.

It comfortably runs a thousand defenders against tens of thousands of attackers.

## Run it

No build step and no dependencies — it is plain ES modules and WebGL2.

```bash
npm start
```

Then open <http://localhost:5173>. Any static file server works too; the page only has to be
served over HTTP rather than opened from `file://`, because it uses ES modules.

A recent desktop Chrome, Edge, Firefox or Safari with WebGL2 is required.

### Deploying

The repository root is the site, so any static host works. `vercel.json` configures Vercel to
serve it as-is with no build step; importing the repository in Vercel is all that is needed. Pushes
to `claude/*` branches are not deployed (`git.deploymentEnabled` in `vercel.json`); a preview of such
a branch is created on purpose.

## Playing

The battlefield is shown in a 3D view modeled on the film's set: the Hornburg on
its rock against the southern cliff (on your right as you look up the valley), its inner ward
climbing in terraces to the great tower, the causeway up to the gate, and the Deeping Wall with
its culvert.

### Tutorial, challenge and sandbox

The welcome screen offers three ways to play, the tutorial first; the **Tutorial / Challenge / Sandbox**
switch in the top bar changes between them at any time.

The **tutorial** is six lessons, one step at a time, on a short battle of its own (1,500 attackers in
two waves, eight minutes to dawn): the field, placing the garrison, reading the night ahead, commanding
the battle, support and artillery, and after the battle: the report, how a challenge is scored and its
medals, and how Challenge and Sandbox differ. It is never scored; its report shows a practice score
that is not saved. Progress is kept per lesson, and the top bar's picker lists the lessons to start
any of them again. **Skip tutorial** goes to First Night.

A **challenge** plays a scenario as designed (the Hornburg Garrison is loaded first). There are two
kinds. In the first three the garrison is laid out for you, to learn the siege on; in the three marked
**Build** the garrison starts empty and choosing it is the game: the horde is known in full (every
wave and what is in it is listed on the right), the requisition budget is fixed, and what to bring
and where to put it is yours to work out.

| | Scenario | The night |
| --- | --- | --- |
| Easy | **First Night** | A company on the center of the wall against 4,200 in three waves: ladders, a ram, sappers, one catapult. Ten minutes. |
| Medium | **The Hornburg Garrison** | Five hundred behind wire and mines against 18,000 in four waves, with towers, trolls and catapults. Twenty minutes. |
| Hard | **Three Hundred Rifles** | A rifle company with few heavy weapons against 10,000 in three waves. Fifteen minutes. |
| Build · Medium | **The Escalade** | 7,500 in three waves with 30 ladders and many berserkers, and no engines. 2,700 pts. Twelve minutes. |
| Build · Hard | **The Siege Train** | 9,000 with siege towers, rams, trolls, catapults and sappers. 3,800 pts. Fifteen minutes. |
| Build · Hard | **The Flood** | 11,500 in four waves, nearly all on foot, with 60 ladders. 4,200 pts. Fifteen minutes. |

In each the first wave is a real assault, not a probe, so the fight reaches the wall early. Difficulty
is measured, not guessed: see *Headless runs and balance* below. A Build challenge is tuned so that
its suggested garrison holds with a careful commander about half the nights or more, while the
same points spent on riflemen alone do not.

In a challenge:

- The enemy and the battle options are fixed. The garrison is issued at its full
  **requisition**; open **Edit garrison** under Forces on the right to see the requisition
  points (and each unit's cost in the left panel) and rework it. **Begin battle** is grayed out
  while the garrison costs more than the budget. The order of attack, wave by wave, sits below.
- Support is paid for from one pool of **Command Points** that refills slowly through the
  night. Killing captains, trolls and siege engines pays a bounty.
- The result is **scored** — the win, soldiers brought through, an intact gate and wall,
  requisition points left unspent — and the best score and medal per scenario are kept in the
  browser.

The **sandbox** lifts every limit. It opens on the Hornburg Garrison with both armies laid out; change anything,
pick another scenario in the top bar to autofill the map, or choose Blank Map to build from nothing. A Build scenario loads with the horde only, so the garrison is yours to build there too. Every option can be edited, and support has a
fixed number of calls per kind (four of each to start) instead of Command Points; the random
seed for sandbox battles is in **Settings**. There are no waves and no relief at
dawn by default: the whole horde is on the field from the start, and the defenders win when the
horde gives up with only a remnant left, or lose if the garrison is wiped out. Both win
conditions (relief at dawn, and when the attackers flee) can be changed. **Raise a horde**
(Attackers tab) draws up a whole host of any size with its ladders, engines and captains;
formations you place yourself take an "advance after" delay. Sandbox battles are not scored.

### The night

In a challenge the horde attacks in waves: a first assault that starts on the field, then ladder, siege
and main assaults and a final assault, which wait beyond the valley mouth and march on in turn. Releases
are paced so the last wave has time to fight at the wall before dawn; cutting a wave down quickly
earns a lull (the next may step off up to a minute early). The top bar counts down to the
next wave, and an alert names the stretch of wall it is aimed at.

**The horde marches as a host.** Its foot and cavalry are drawn up in companies of about a hundred,
and a company crosses the field as a block in ranks, not as a stream of men following one path: it
wheels no faster than its outer flank can run, narrows into a column through a gap and opens out
again, closes up behind locked shields and spreads out under shellfire, waits for men held up at the
wire, and keeps station on the company ahead. The companies bound for one stretch of wall share it
out between them, so they come on across a front. A wave halts at a forming-up line out of
machine-gun range until it is all up, and goes in together. Close to the wall, or with an enemy at
hand, the ranks break and every man fights for himself. The ladders are carried inside the body of
the force and rushed over the last stretch.

**The horde has a plan.** Each wave is split into task forces by lane, each with a captain and an
objective: a third of the Deeping Wall, or the gate. Two forces of three go in against whichever
sector looks weakest *from what the horde has seen* (heads counted on the wall once it is close
enough to look, and how hard each sector has been firing), so troops kept below the wall are a
surprise. A force steps off together, with slow engines given a head start. Warg riders are held out
of range until there is a breach, a fallen gate, or infantry caught outside the walls. A force that
is spent before it has closed pulls back and comes on again with the next wave. A foothold on the
wall, or a sector whose fire dies away, draws in whoever has not yet committed. Orders are not
instant: a force hears of a change of plan through its captains some seconds later, and a force that
has lost its captains hears of it late. The horde learns, too: where shellfire has done most of the
killing, the next wave comes on in open order and locks shields only once it is close; a stretch of
wall it has seen wired is less likely to be the main effort. Shortly before dawn everything left
comes on at once.

**Your platoons.** Formations you put down side by side on the same level are one platoon (ten
riflemen placed one by one along a wall are a section, not ten men); a platoon shares its morale and
is selected with one click. On open ground or in a court it stands in a firing line facing the horde,
up to three ranks deep, each rank offset so every man has a clear lane past the men in front. Sent
somewhere, it forms the line again at the far end, facing the way it went; sent onto a wall walk, it
lines the parapet. A platoon is on **auto** unless set to manual (`M`): on auto it turns its line to
face attackers who have come round its flank, shifts along its wall to a stretch under attack when
its own has gone quiet and back to its post when that stretch goes quiet, goes up against a foothold or into the face of a breach when it is idle in
reserve, walks back to the nearest ammo when nearly out and returns after, and holds its fire for
closer, surer shots as its ammo runs down. On manual it holds the ground it was given and moves
only when ordered. The remnant of a platoon that has lost three men in four joins the platoon beside
it, and reinforcements landed by helicopter are one mixed platoon that forms a line on landing.

Win by holding until the relief column arrives at dawn, or by breaking the horde (the white
mark on its bar).

**Camera.** Scroll to zoom, from the whole valley seen from high above down to a single squad seen
from just over its shoulders: the view swings lower as it closes in. Right-drag or `WASD` to pan,
middle-drag or `Q`/`E` to turn, middle-drag up and down or `PgUp`/`PgDn` to tip the view, `Home` to
reset it. `G` jumps to the latest
alert; clicking an alert in the feed or a point on the minimap looks there too.

**Setup.** Pick a mode and a scenario from the top bar. Choose a unit on the left (each card shows the unit's
range), set how many per placement, then click the map to drop a block or drag to draw a line;
the dashed ring shows the weapon's reach from that spot, and a dotted one how far a commander
or captain steadies the troops around them. Point at a wall top and the men lock onto it: a click mans the parapet there, a drag mans it along the wall's curve however far the pointer strays, and they face outward (hold Alt to place freely instead). The Hornburg's bastions, gatehouse platforms and its inner and upper courts can all be manned; a block or line stays on the level it was started on. Under **Obstacles and
supply** the defenders can lay barbed wire, anti-vehicle obstacles, mines and claymores;
solid obstacles give cover to whoever is behind them. Click a formation to select it: drag to
move, `[`/`]` to rotate, `Del` to remove. The right panel shows the forces
(requisition points spent and totals per unit type), the waves,
the options, support, and the victory conditions. In the sandbox the attackers can be edited
too, and hand-placed attacker formations take an "advance after" delay.

**Battle.**

| Input | Action |
| --- | --- |
| `Space`, `-`, `+` | Pause / resume, slower, faster (1× to 8×) |
| **Fire** | |
| `1` Air Strike (4 CP) | Click a target, or drag to set the run-in heading |
| `2` Gunships (6 CP) | Three helicopters orbit the target for 40 s |
| `T` Target Artillery | Free and unlimited. Opens the artillery panel and arms a targeting cursor for your own mortars and howitzers; click to put every battery that can reach on the point. Each battery can also be targeted, held or released on its own |
| `F` Focus Fire | Drag a circle; every weapon in range concentrates on it, and marksmen pick out any captain inside |
| **Garrison** | |
| `3` Resupply (6 CP) | Parachuted crates; troops within 60 m re-arm |
| `4` Reinforce (4 CP) | A helicopter lands a fresh platoon |
| `R` / `Shift+R` | Selected troops fall back to the Hornburg / everyone falls back |
| **Overlays** | |
| `Z` Artillery Range | Where each mortar and howitzer battery can land rounds (between minimum and maximum range) |
| `V` Weapon Range | How far the rest of the garrison reaches, by weapon (just the selection, if troops are selected) |
| **Command** | |
| `H` Fire mode | Selected troops: fire at will, hold to 150 m, hold to 75 m, hold fire |
| `G` | Jump to the latest alert (again for earlier ones) |
| `L` Losses | Shows where units of each side have been knocked out |
| Click, drag, double-click | Select a platoon; box-select defenders; double-click selects every unit of that kind in view |
| `M` Auto or manual | Selected platoons act on their own, or hold until ordered |
| Right-click, `X` | Move the selection; halt it |
| `Shift+6`…`0`, `6`…`0` | Assign a control group; recall it (tap twice to look at it) |

Orders can be given while paused. The battle waits while a dialog is open.

**Rules worth knowing.**

- Units walk up and down stairs and climb ladders and siege towers; nobody floats over the wall.
- The culvert, water and rubble slow movement. Barbed wire is laid as an unbroken belt and stops
  the horde until a way is cut: the men held up at it tear it down section by section (a troll or
  an engine far faster), and shellfire blows it apart. Anti-vehicle obstacles stop rams,
  catapults and siege towers until their crews, or a troll, drag them aside. Damaged sections
  show what is left of them.
- Troops pressed against the foot of the wall are hard to hit from the battlements above.
- Ammunition is the garrison's real limit. Shots at close range hit far more often than at long
  range, so holding fire (`H`) stretches it; an amber pip marks a soldier who is out.
- Machine guns and shellfire **suppress**: a pinned company (▼) slows to a crawl, its archers
  stop shooting and its morale wears away. Berserkers cannot be pinned, and warg riders keep most
  of their pace under fire.
- Both sides have command units (★). Lose one and nearby companies are briefly disorganized
  and lose morale. An Uruk captain follows behind his own companies. While he stands they almost
  never rout, and a broken company falls back on the nearest captain and rallies there. He is not
  shot on sight, and the troops pressed around him take most shots aimed at him: thin them with
  high explosive, then mark him with focus fire.
- **Bodies take space.** Only so many can stand in one spot, so a ladder, a breach or a gate
  admits a column, not a crowd. Trolls and engines push the small aside.
- **Lines of fire.** Nobody shoots through his own men. On a battlement two ranks can fire, the
  front one kneeling at the parapet and the second standing behind it; on open ground three, lying
  prone, kneeling and standing. A man with no clear line looks for a gap in the ranks or a free
  place at the parapet nearby (never more than 30 m from where he was put), or waits, and steps up
  when a man ahead falls. A man on a wall covers the ground in front of him, 75 degrees either side
  of straight out, not along the wall. Grenade launchers and mortars lob over everyone. Kneeling at
  a parapet or lying prone, a man is about half as easy for a crossbow to hit. So firepower follows
  frontage: a wall manned ten deep fires no harder than one manned two deep. The defenders take up
  room as the attackers do.
- **The Hornburg's back door.** The gate facing the valley is built to take a long battering
  (it takes six sappers' charges); the postern at the rear, at the top of the ramp up from the
  Deep, is a lighter door that a party of Uruk-hai can hack down in under a minute and one charge
  breaks. Give up the Deeping Wall and the horde comes round for it: ladders go up unopposed at
  the keep end of the empty wall, sappers blow the culvert, and the Deep fills while one force
  keeps the gate busy. Falling back means defending two short fronts, not one.
- **The door from the wall.** Where the Deeping Wall meets the Hornburg, its walk runs through an
  arch straight into the court. The garrison passes freely, but the door in it can be battered down
  (a party of Uruk-hai breaks it in a minute or two). Attackers who hold the keep end of the wall
  make for it, and after a fall-back the climbers on the empty wall go for whichever back door is
  nearer. Men on the curtain wall above the junction, and in the court behind the arch, hold it.
- **Siege engines are timber with a crew.** Small arms cannot hurt a ladder, ram, tower or
  catapult, only the Uruk-hai and trolls moving it. It slows as they fall and is set down when too
  few are left; others nearby step in, and a later wave can pick up an abandoned one. Marksmen pick
  out the carriers. Grenades, mortars, rockets and air strikes destroy the engine itself.
- **Ladders can be thrown down.** Defenders at a ladder head, with no attacker yet on the wall
  beside them, heave it off; it lies at the foot until it is raised again.
- **Lashed ladders.** Once the Deeping Wall is given up, the horde lashes scaling ladders together
  in pairs to reach the Hornburg's own wall, 21 m up on its rock. They are slow to raise and to
  climb, the lashing can give way with four or more men on it, and one heaved off breaks apart.
- **Shield walls.** Inside the reach of the garrison's small arms the Uruk-hai lock shields:
  slower, but most bullets from the front are stopped. Riflemen hold their fire on a distant shield
  wall rather than waste it (machine guns keep it pinned). Mortars, grenades and fire from the
  flank are the answer; wire breaks the formation. Beyond small-arms reach they come on fast in
  open order.
- **Their fire pins you too.** Crossbow volleys and catapult rocks pin the platoons they land on:
  a slower, wilder fire until it lifts. A commander nearby steadies them. Catapults have missions
  (your mortars, the stretch of wall the trolls are battering, the escalade's sector, your
  ammunition points) and keep out of rocket reach once one has been lost to a rocket.
- Siege towers carry 50 attackers each and unload them onto the wall walk when they dock.
- Alerts warn before the damage is done — a ram on the causeway, sappers running for the
  culvert, ladder crews closing, the gate at half strength, a sector out of ammunition.
- A forced gate and a fallen stretch of wall are marked on the map, and both sides can move
  through the gap. Aircraft climb over the mountains and the keep rather than through them.

**Settings** (the gear next to Help) has one **Graphics quality** setting: Auto, Low, Medium, High or
Ultra. Each level sets both how the picture is drawn (its resolution, anti-aliasing, glow and HDR, rain
in the scene) and how far out soldiers are drawn in full detail. **Auto**, the default, starts where it
last settled and moves by the frame rate: one level down when a third of recent frames run under about
50 fps (frames the battle's own arithmetic made long are not counted, and a screen that refreshes at
only 30 Hz is recognized within about 8 s, after one step down at most), one level back up after twenty
clean seconds. A level that fails is not tried
again for a minute, and for twice as long each time it fails again. The choice is kept in the browser.
Add `?q=low`, `?q=medium` or `?q=high` to the URL to hold the rendering quality for a test.
`?hdr=0` turns HDR off at every level.

### Performance

Press `F2` (or add `?perf` to the URL) for an overlay showing frame time, CPU time in the
simulation and the renderer, GPU time per stage, triangles and draw calls. `?bench` fast-forwards
the largest scenario to its final assault, when the field is fullest, then steps through a fixed
set of views and lists the same figures for each: the quickest way to see how much headroom a
machine has. Each view also counts the frames that ran over 20 ms and over 33 ms, and a **Copy
results** button puts the table on the clipboard together with the graphics card, browser and
resolution it was measured on. GPU timings need a browser that exposes
`EXT_disjoint_timer_query_webgl2` (desktop Chrome and Edge do).

Each unit is drawn at one of four levels of detail chosen from its size on screen (so the far
ranks of a host cost little while the near ones are drawn in full): dots, then boxes, then
blocky stand-ins of about seventy triangles, and the full models. A unit drawn from a pack (see
Unit models from files) takes its pack's four levels on the same ladder: for a soldier about 60
triangles where a built-in model is a box, 250 as a stand-in, 900 as a full model and, once he
stands some sixty pixels tall, 4,000; for a vehicle, an engine or an aircraft about 120, 600, 2,500
and 10,000. The **Graphics quality** level places the ladder:
full models take over at a zoom proportional to its detail step, dots give way at that step's square
root (so the whole valley stays cheap), and boxes give way to stand-ins midway between the two on a
log scale. In screen pixels per meter:

| Level | Dots below | Boxes below | Stand-ins below (full models from) |
| --- | --- | --- | --- |
| Low | 1.4 | 3.6 | 9.0 |
| Medium | 1.2 | 2.5 | 5.3 |
| High | 1.1 | 1.9 | 3.3 |
| Ultra | 0.9 | 1.5 | 2.5 |

The scale is measured where each unit stands, so in a low view the nearest
ranks are full models while the far end of the same horde is boxes. Dots are one choice for the
whole view, taken from the zoom at its center: below 1.3 times the Dots figure every unit but
the large ones (vehicles, trolls, siege engines) is a dot, and above it none is. If a view would
still spend more than 2.5 million triangles on units, every level is pulled in closer until it
does not.

### Unit models from files

Most units are drawn from models made outside the game (a painted concept, turned into a rigged,
animated mesh by Meshy) rather than built in code: every soldier and beast, vehicle and siege
engine, the scaling ladder and the four aircraft. `assets/game/` holds a pack (four levels of
detail and the clips baked to bone matrices) and a small texture for each, 25 at present, loaded
after start-up. The Ammo Cache, the ammo crate and the field works (wire, obstacles, mines,
claymores) use the built-in models, and so does the whole game with `?assets=0`, or any unit whose
pack fails to load. `tools/assets/` is the pipeline that makes the packs (`import.js` from the
generator's files, `build.js` to the game's), and `docs/roadmap.md` describes it.

## How it works

- `src/sim/` — the simulation, with no DOM dependencies. `sim.js` is the battle itself; beside it
  `morale.js` holds morale and suppression, `support.js` the support calls and Command Points,
  `director.js` the pacing of the horde's waves, `warlord.js` the horde's battle plan,
  `company.js` the march of its companies in formation, `engines.js` crewed siege engines and
  ladder throw-down, `lashed.js` the lashed ladders up the Hornburg's wall, `platoon.js` the
  garrison's platoons, `posts.js` each man's line of fire, `flow.js` the flow-field solver, and
  `fxqueue.js` the record of the effects a battle asks for, which the renderer plays back. Units
  live in typed arrays, find each
  other through uniform grids, and the horde navigates with a congestion-aware flow field that
  is re-solved as walls are laddered or breached. It advances in fixed 0.1 s steps and the
  renderer interpolates between them.
- `src/render/` — a WebGL2 renderer: a perspective camera whose pitch follows the zoom, a height-field terrain
  mesh, a static shadow map, 3D particles and short-lived lights, a persistent ground decal
  layer, and bloom post-processing. The terrain, the fortress and the materials are generated
  in code; most units are drawn from files, as described under Unit models from files above
  (`assets.js` loads them, and the skinned path in `renderer.js` draws them;
  `tools/assets/generate.js` makes a new one, from its concept prompt to its pack).
  - `materials.js` generates the surface textures on the GPU at start-up: sixteen tiling
    materials (dressed stone, flagstones, rock, grass, mud, timber, slate, iron, painted steel,
    cloth, camouflage, hide and so on), each with color detail, a normal map, roughness and
    specular strength. Every vertex names its material.
  - `mesh.js` is the model-building kit: boxes and beams, chamfered boxes, extruded outlines,
    and smooth lofted shapes (tubes, limbs, spheres, lathed profiles), with a transform stack
    and welded, indexed output.
  - `models/` holds the built-in units, which stand until a unit's pack has loaded and for
    whatever has none: a jointed figure builder (`figure.js`) and the soldiers, the horde,
    vehicles, siege engines, aircraft and props built with it. Limbs and moving parts are
    animated in the vertex shader. `legacy.js` keeps the original blocky models as the
    mid-distance stand-ins.
  - `structures.js` builds the fortress from cached pieces, so a breach rebuilds only the
    section that fell. Three pieces are sculpted shapes that load with the unit packs from
    `assets/game/` (the horn tower, the hall front and the gatehouse's horse heads, made by
    `tools/assets/prop.js`), and the stone's patina is a painted texture from the same folder
    (`tools/assets/patina.py`). Until they load, and with `?assets=0`, the built pieces and
    plain stone stand.
  - `shaders.js` lights everything in linear light: sky and ground ambient, sun or moon with a
    soft shadow, specular highlights from the material, flash lights, and rain-wet ground at
    night.
  - `perf.js` is the performance overlay and benchmark.
- `src/ui/`, `src/main.js` — panels, HUD, input, camera and the 2D overlay.
- `src/config.js`, `src/scenarios.js`, `src/map.js`, `src/score.js` — unit, weapon, cost and
  support tables, the preset orders of battle and wave composition, the battlefield geometry,
  and the scoring rules. Tuning the game is mostly a matter of editing the tables in
  `config.js` and the presets in `scenarios.js`, then running `npm run matrix`.
- `src/layout.js`, `src/rng.js` — every position on this map in one file, which `map.js` raises
  the battlefield from, and the seeded random numbers that make a battle replayable.
- `sw.js` — a service worker that keeps the files in `assets/game/` on the device, so the models
  are downloaded once and load with no connection. The page and the code never pass through it.
  `?sw=0` removes it (from the next load).

### Headless runs and balance

The simulation runs without a browser, and a given setup, seed and sequence of orders always
plays out the same way. The tools need Node 22.2 or later.

```bash
node tools/headless.js garrison                       # preset, nobody giving orders
node tools/headless.js --preset first-night --policy auto   # with a stand-in commander
node tools/headless.js --preset garrison --seed 3 --opt cpRate=0.05 --json --verify
npm run matrix                                        # every challenge x policy x seed, as a table
npm run checks                                        # does the siege behave? pass or fail, with numbers
```

Presets are `first-night`, `garrison`, `three-hundred`, the Build challenges `escalade`, `siege-train` and
`flood` (played with their suggested garrison; `--garrison rifles` spends the budget on riflemen alone,
`--garrison empty` brings nobody), and `empty`, plus `benchmark` (thirty thousand against a reinforced
garrison, not offered in the game; `?bench` uses it). `--policy auto` plays
a careful commander (resupplies dry sectors, strikes siege engines before they reach the wall,
shells the thickest of the press) within the Command Point budget; `none` gives no orders.
`--opt key=value` overrides any battle option (`sandbox=true` switches to per-kind support uses),
`--json` prints one summary line including the score, and `--verify` runs twice and checks the
two fingerprints match. Each run also reports how the siege went: ladders raised and thrown down,
engines dropped and picked up again, when the first attacker reached the wall and when the first
foothold was won, how far from the works each kind of attacker fell, and the cost of the dearest
ten steps. `tools/matrix.js` runs the lot in parallel and summarizes wins, end time
and survivors per scenario.

**How difficulty is judged.** The yardstick is the stand-in commander, who calls support sensibly
but never moves a man, marks a target or changes a stance; a player can do all of those. Over ten
seeds:

| | Stand-in commander | Nobody giving orders |
| --- | --- | --- |
| Easy | wins nearly every night with about half the garrison left | usually loses, late in the night |
| Medium | wins most nights with about a third left | always loses |
| Hard | wins fewer than half | always loses, with a third of the night to go |

Hard is meant to need more than the stand-in gives.

**Falling back at once.** Ordering the whole garrison into the Hornburg in the first second is not a
free win: the horde comes round through the Deep and over the empty wall, breaks the postern and the
door from the wall, and a large horde lashes ladders together and scales the Hornburg's own wall as
well. `npm run checks keep` plays every challenge on three seeds with the stand-in commander falling
back at once, against the same commander holding the wall, and calls the fall-back free where it wins
every night, at least as often as holding the wall, with a quarter or more of the garrison more left.
Against the large hordes (the Hornburg Garrison, Three Hundred Rifles) falling back loses; on First
Night it still keeps more men alive than the wall does, by less than the margin. The Siege Train is
the open case: falling back there wins outright or loses outright from night to night and pays when
it wins, so a run in which it wins all three reads as free. That is accepted: its cost there is the
score's "Wall held". The figures are in section 9 of `docs/engine-redesign.md` and in
`docs/worklog.md`.

**The lab.** `tools/lab.js` runs many small battles in parallel, each on the real map with nobody
giving orders, to learn what each unit is worth against what and where: one kind of defender against
one kind of attack on open ground, behind wire, at the head of the causeway and on the wall
(`duel`); a balanced garrison plus 400 pts of one thing (`marginal`); 1 to 250 of one kind as a block
or a line (`scale`); and the balanced garrison against equal "threat points" of each kind of attack
(`threat`). 1,320 experiments take about ten minutes on four cores; the summaries are kept in
`docs/lab/`. `tools/plot.js` draws a headless battle from above at chosen times, by unit, company or
morale state, which is the quickest way to see how the two sides move.

```bash
node tools/lab.js --sets duel,marginal --seeds 3 --md docs/lab/run.md
node tools/lab.js --one '{"setting":"open","def":[["rifle",120]],"orc":[["uruk",400]]}' --plot shots/lab --by company
node tools/plot.js --preset garrison --at 60,120,240 --out shots/plot --by state
node tools/headless.js --preset siege-train --garrison rifles --policy auto   # a Build challenge with the budget all in riflemen
```

**Guarding a change.** Three quicker tools say whether a change did what it meant to and nothing
else: `npm run maplint` stands every preset's armies on the map and solves the paths the battle
needs (a ram to the gate, the horde to the wall, the garrison between court, walls and the Deep),
then prints the map's measurements; `npm run golden` hashes the map, the fortress mesh and how whole
battles end against `docs/baseline/golden.json`, so a refactor can prove it changed nothing (a change
meant to alter the map or the rules re-records them with `-- --update`); and `npm run shots` takes
fixed-camera screenshots with Playwright on the software rasterizer and can compare them with an
earlier set (`-- --out /tmp/after --compare /tmp/before`). A fourth, `npm run uicheck`, checks in
the same headless browser that pointing at the picture still finds the right place and the right
soldiers: a ground point projected to the screen and picked again, and a box drawn round
defenders in battle. `npm test` runs the two that take seconds: the map and
mesh hashes (`golden --quick`) and `maplint`. `docs/roadmap.md` is the plan these guard.

`tools/checks.js` (`npm run checks`) is the other half: it plays instrumented battles and gives a
pass or fail, with the numbers, for each way the siege rules could look wrong. Engines left
crewless, ladders thrown down the instant they go up, riflemen who never fire, platoons pinned for
the whole fight, captains who cannot be killed or who bunch together, warg riders who never
leave the reserve, forces going back and forth, alert floods, surges at a sector that is still
firing, an empty stretch of wall ignored, soldiers stuck for good, troops in front of the wall
walked past, a horde that will not come round through the Deep for the postern (or does while the
wall is manned), a door from the wall that is never battered or is walked through while it holds,
hordes too big to fit, shots fired through friends or along a wall, men left with no line of fire
or fidgeting between places, defenders packed into one spot, and the keep used as a free win.
