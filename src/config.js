// Shared constants and data tables for the simulator.

export const WORLD_W = 1440;
export const WORLD_H = 960;
export const CELL = 4; // nav grid cell size (m)
export const GW = WORLD_W / CELL;
export const GH = WORLD_H / CELL;
export const DT = 0.1; // fixed simulation step (s)

export const DEF = 0;
export const ORC = 1;

// nav cell types
export const T = { GROUND: 0, CLIFF: 1, WALL: 2, WATER: 3, COURT: 4, ROAD: 5, STAIR: 6, DOOR: 7 };

// vertical layout (m)
export const WALL_H = 12;     // Deeping Wall walkway
export const PLATEAU_Z = 12;  // Hornburg rock and courtyard
export const RING_TOP = 21;   // Hornburg curtain wall walkway
export const PARAPET_H = 1.1;  // breast wall on the outer edge of a wall walk: the sill of its embrasures (the merlons stand about 1.45 m higher)
export const STEP = 3.3;      // largest height change a unit can walk between neighboring cells
export const WAY_STEP = 0.9;  // and the largest between a built roadway (the causeway, the rear ramp) and the ground beside it: they have
                              // walled sides, and are got onto and off at their ends

// obstacle flags per nav cell
export const OB = { WIRE: 1, AV: 2 };
// What a 4 m section of wire, or one anti-vehicle obstacle, takes to clear. A man held up at the wire cuts 1 on two ticks in five (ten
// ticks a second: four minutes a section alone) and nothing while his company is pinned flat, a troll 14 a tick, an engine's crew 40;
// at an obstacle a troll among it wrenches 30 a tick loose and an engine's crew 6.
export const WIRE_HP = 1000, AV_HP = 1500;

// armor classes
export const A = { FLESH: 0, HEAVY: 1, INF: 2, VEH: 3, GUN: 4, ENGINE: 5 };
// damage kinds
export const K = { BULLET: 0, HEAVY: 1, HE: 2, AP: 3, MELEE: 4, BOLT: 5, ROCK: 6, SMASH: 7 };

// damage multiplier [kind][armor]. ENGINE is a crewed siege engine, which is given no armor of its own in the unit table (sim.js takes
// this column for anything with a `crew`): small arms cannot hurt the timber, only its carriers.
export const ARMOR_MULT = [
  /* bullet */ [1, 0.22, 1, 0.3, 0.6, 0],
  /* heavy  */ [1, 0.7, 1, 1, 1, 0.5],
  /* he     */ [1, 0.75, 1, 0.5, 1, 1],
  /* ap     */ [1, 1.3, 1, 1, 1, 0.45],
  /* melee  */ [1, 1, 1, 0.12, 0.5, 1],
  /* bolt   */ [1, 1, 1, 0.03, 0.3, 1],
  /* rock   */ [1, 1, 1, 0.8, 1, 1],
  /* smash  */ [1, 1, 1, 1, 1, 1],
];

// tracer styles (see fx.js)
export const TR = { RIFLE: 0, MG: 1, SNIPER: 2, CANNON: 3, ARROW: 4 };

// `sup`: how much a shot or burst suppresses the company it lands on (see morale.js)
export const WEAPONS = {
  rifle:      { name: 'Rifle', sup: 0.05,            range: 210, min: 0,   reload: 1.4,  dmg: 60,  acc: 0.6, accFar: 0.21, kind: K.BULLET, tracer: TR.RIFLE,  flash: 1.0, snd: 'rifle' },
  mg:         { name: 'Machine gun', sup: 1,      range: 360, min: 0,   reload: 0.2,  dmg: 50,  acc: 0.36, accFar: 0.1,  kind: K.BULLET, tracer: TR.MG,     flash: 1.4, snd: 'mg', multi: 0.3 },
  sniper:     { name: 'Marksman rifle',   range: 300, min: 0,   reload: 2.4,  dmg: 260, acc: 0.9, accFar: 0.35, kind: K.BULLET, tracer: TR.SNIPER, flash: 1.2, snd: 'sniper', pref: 1 },
  gl:         { name: 'Grenade launcher', sup: 0.4, range: 200, min: 14,  reload: 2.8,  dmg: 130, aoe: 4.5,   speed: 75,  kind: K.HE, flash: 1.0, snd: 'thump', fxk: 3 },
  rocket:     { name: 'Guided rocket', sup: 0.3,    range: 340, min: 20,  reload: 7,    dmg: 950, aoe: 5,   speed: 150, kind: K.AP, flash: 2.2, snd: 'rocket', pref: 2, prefOnly: true, fxk: 0, trail: true },
  rocketHE:   { name: 'Rocket (HE)', sup: 0.4,  range: 340, min: 20,  reload: 7,    dmg: 300, aoe: 4.5, speed: 150, kind: K.HE, flash: 2.2, snd: 'rocket', fxk: 0, trail: true }, // the anti-armor team's round for massed foot
  mortar:     { name: 'Mortar', sup: 0.6,           range: 650, min: 60,  reload: 5.0,  dmg: 170, aoe: 6.5, arc: true, flight: 2.6, scatter: 6,  kind: K.HE, flash: 1.6, snd: 'mortar', fxk: 0 },
  howitzer:   { name: 'Howitzer', sup: 1,         range: 2400, min: 150, reload: 9,   dmg: 420, aoe: 11,  arc: true, flight: 3.6, scatter: 9,  kind: K.HE, flash: 3.5, snd: 'cannon', fxk: 1 },
  autocannon: { name: 'Autocannon', sup: 0.6,       range: 400, min: 0,   reload: 0.25, dmg: 110, aoe: 2.6, speed: 420, kind: K.HEAVY, flash: 1.8, snd: 'autocannon', fxk: 3, tracer: TR.CANNON },
  tankgun:    { name: 'Tank gun', sup: 1,         range: 600, min: 25,  reload: 5,    dmg: 750, aoe: 6.5, speed: 520, kind: K.AP, flash: 4, snd: 'cannon', pref: 2, fxk: 0 },
  coax:       { name: 'Tank machine gun', sup: 1,       range: 320, min: 0,   reload: 0.25, dmg: 45,  acc: 0.36, accFar: 0.1,  kind: K.BULLET, tracer: TR.MG, flash: 1.2, snd: 'mg', multi: 0.4 },
  // player-called support
  bomb:       { name: 'Air strike', sup: 1.5,       dmg: 1000, aoe: 16, kind: K.HE, fxk: 1, ff: true },
  heli_gun:   { name: 'Gunship cannon', sup: 0.6,   dmg: 130, aoe: 3,  kind: K.HEAVY, fxk: 3 },
  heli_rkt:   { name: 'Gunship rockets', sup: 1,  dmg: 420, aoe: 7,  kind: K.HE, fxk: 0 },
  bayonet:    { name: 'Close combat',     dmg: 30, kind: K.BULLET },
  // attackers
  melee:      { name: 'Blades',           kind: K.MELEE },
  smash:      { name: 'Troll',            kind: K.SMASH },
  xbow:       { name: 'Crossbows',        range: 110, reload: 3.2, dmg: 25, acc: 0.16, kind: K.BOLT, tracer: TR.ARROW },
  rock:       { name: 'Catapults',        range: 400, min: 80, reload: 8, dmg: 150, aoe: 7, arc: true, flight: 3.4, scatter: 9, kind: K.ROCK, fxk: 4, sdmg: 260 },
  blast:      { name: 'Blast charge',     dmg: 900, aoe: 22, kind: K.HE, fxk: 2, ff: true },
  // defensive works
  mine:       { name: 'Mines', sup: 0.3,            dmg: 340, aoe: 5.5, kind: K.HE, fxk: 0 },
  claymore:   { name: 'Claymores', sup: 0.5,        dmg: 280, range: 42, kind: K.HE },
};
for (const k in WEAPONS) WEAPONS[k].key = k;

// orc roles
export const R = { MELEE: 0, ARCHER: 1, LADDER: 2, RAM: 3, SAPPER: 4, CATAPULT: 5, TROLL: 6, TOWER: 7 };
// defender classes
export const C = { INF: 0, VEH: 1, GUN: 2, CACHE: 3, OBST: 4 };

export const UNITS = [
  // ---- defenders (cost: requisition points, a rifleman being 10) -------
  { key: 'rifle', cost: 10, team: DEF, name: 'Rifleman', cls: C.INF, hp: 100, speed: 3.4, rad: 0.5, size: 3.4, w: 'rifle', ammo: 60, spacing: 2.0, supply: 1,
    desc: 'Cheap, reliable line infantry.' },
  { key: 'mg', cost: 30, team: DEF, name: 'Machine Gunner', cls: C.INF, hp: 110, speed: 2.8, rad: 0.6, size: 3.9, w: 'mg', ammo: 320, spacing: 2.6, supply: 2,
    desc: 'Pins attackers: they slow down and stop shooting.' },
  { key: 'marksman', cost: 30, team: DEF, name: 'Marksman', cls: C.INF, hp: 90, speed: 3.4, rad: 0.5, size: 3.4, w: 'sniper', ammo: 40, spacing: 2.4, supply: 1,
    desc: 'Picks off captains, sappers and ladder crews.' },
  { key: 'grenadier', cost: 25, team: DEF, name: 'Grenadier', cls: C.INF, hp: 100, speed: 3.3, rad: 0.5, size: 3.4, w: 'gl', ammo: 30, spacing: 2.2, supply: 2,
    desc: 'Hits attackers massed at the foot of the wall.' },
  { key: 'at', cost: 30, team: DEF, name: 'Anti-Armor Gunner', cls: C.INF, hp: 100, speed: 3.0, rad: 0.55, size: 3.6, w: 'rocket', ammo: 10, spacing: 2.6, supply: 3,
    desc: 'Rockets for trolls and siege engines first, massed attackers when there are none.' },
  { key: 'mortar', cost: 60, team: DEF, name: 'Mortar Gunner', cls: C.INF, hp: 140, speed: 2.2, rad: 1.0, size: 5.2, w: 'mortar', ammo: 30, spacing: 6, supply: 4,
    desc: 'Fires over walls. Holds fire near your own troops.' },
  { key: 'howitzer', cost: 220, team: DEF, name: 'Howitzer', cls: C.GUN, hp: 500, speed: 0, rad: 2.4, size: 10, w: 'howitzer', ammo: 24, spacing: 14, supply: 6,
    desc: 'Heavy artillery that reaches the whole map. Cannot move.' },
  { key: 'ifv', cost: 260, team: DEF, name: 'Fighting Vehicle', cls: C.VEH, hp: 1800, speed: 9, rad: 2.4, size: 8.5, w: 'autocannon', ammo: 400, spacing: 10, supply: 5,
    desc: 'Fast armored vehicle with a 30 mm autocannon.' },
  { key: 'tank', cost: 340, team: DEF, name: 'Main Battle Tank', cls: C.VEH, hp: 3600, speed: 8, rad: 2.8, size: 10.5, w: 'tankgun', ammo: 40, w2: 'coax', ammo2: 700, spacing: 12, supply: 6,
    desc: 'Heavy armor. Its gun kills trolls; blades barely hurt it.' },
  { key: 'cache', cost: 80, team: DEF, name: 'Ammo Cache', cls: C.CACHE, hp: 300, speed: 0, rad: 1.6, size: 5.5, pool: 150, spacing: 8,
    desc: 'Re-arms nearby troops until it runs out.' },
  { key: 'cmd', cost: 80, team: DEF, name: 'Commander', cls: C.INF, hp: 170, speed: 3.2, rad: 0.6, size: 3.8, w: 'rifle', ammo: 60, spacing: 3.2, supply: 1, cmd: true, aura: 110,
    desc: 'Steadies troops within 110 m. Losing one shakes the garrison.' },
  { key: 'wire', cost: 3, team: DEF, name: 'Barbed Wire', cls: C.OBST, ob: 'wire', hp: 1, speed: 0, rad: 1.6, size: 4.4, spacing: 4,
    desc: 'Stops attackers until they cut through it or it is blown apart.' },
  { key: 'hedgehog', cost: 3, team: DEF, name: 'Anti-Vehicle Obstacle', cls: C.OBST, ob: 'av', hp: 1, speed: 0, rad: 1.6, size: 4.4, spacing: 4,
    desc: 'Blocks siege engines until dragged aside. Gives attackers cover.' },
  { key: 'mine', cost: 4, team: DEF, name: 'Anti-Personnel Mine', cls: C.OBST, ob: 'mine', hp: 1, speed: 0, rad: 0.5, size: 2.4, spacing: 3,
    desc: 'Hidden from attackers. Explodes once when stepped on.' },
  { key: 'claymore', cost: 10, team: DEF, name: 'Claymore', cls: C.OBST, ob: 'claymore', hp: 1, speed: 0, rad: 0.5, size: 2.6, spacing: 7,
    desc: 'Directional mine. Blasts a cone when a group closes in.' },
  { key: 'crate', team: DEF, name: 'Ammo Crate', cls: C.CACHE, hp: 200, speed: 0, rad: 1.2, size: 4, pool: 60, spacing: 6, hidden: true,
    desc: 'Air-dropped ammo.' },
  // ---- attackers -------------------------------------------------------
  { key: 'uruk', team: ORC, name: 'Uruk-hai', role: R.MELEE, hp: 130, speed: 4.8, rad: 0.5, size: 3.2, mdmg: 24, mreload: 1.0, reach: 1.3, spacing: 1.7, armor: A.FLESH,
    desc: 'Armored heavy infantry. The bulk of the horde.',
    note: 'Carry, push and escort the siege engines, lock shields as they close in, and storm the ladders.', counter: 'Explosives, wire and flanking fire break a shield wall. Rifles kill the exposed.' },
  { key: 'archer', team: ORC, name: 'Crossbow Uruk', role: R.ARCHER, hp: 90, speed: 4.5, rad: 0.5, size: 3.2, w: 'xbow', mdmg: 18, mreload: 1.2, reach: 1.3, spacing: 1.8, armor: A.FLESH,
    desc: 'Fires volleys. Weak against troops behind battlements.',
    note: 'Shoot from behind large shields to pin the wall while the ladders go up. They rarely kill.', counter: 'Rifles and marksmen. A commander nearby steadies pinned platoons.' },
  { key: 'berserker', team: ORC, name: 'Berserker', role: R.MELEE, hp: 320, speed: 6.4, rad: 0.55, size: 3.7, mdmg: 50, mreload: 0.8, reach: 1.5, spacing: 2.2, armor: A.FLESH, hvt: 1, pri: 1.4, fearless: true,
    desc: 'Fast and very tough. First up the ladders; cannot be pinned.',
    note: 'Wait until the ladders are nearly up, then climb first to hold the top.', counter: 'Marksmen as they charge. Keep troops at the top of every ladder.' },
  { key: 'warg', team: ORC, name: 'Warg Rider', role: R.MELEE, hp: 240, speed: 10.5, rad: 0.9, size: 5.4, mdmg: 40, mreload: 0.9, reach: 1.8, spacing: 3.2, armor: A.FLESH, cav: true,
    desc: 'Fast cavalry, held back for a breach. Hard to pin.',
    note: 'Wait out of range until the wall, the gate or a door is breached, then ride in. Hunt troops left outside the walls.', counter: 'Keep a reserve inside the wall. Do not leave infantry in the open.' },
  { key: 'chief', team: ORC, name: 'Uruk Captain', role: R.MELEE, hp: 650, speed: 4.6, rad: 0.65, size: 4.4, mdmg: 60, mreload: 0.9, reach: 1.6, spacing: 7, armor: A.FLESH, hvt: 1, pri: 3, cmd: true, aura: 95,
    desc: 'Steadies nearby companies. They waver when the captain dies.',
    note: 'Companies near a captain rarely rout. Nearby troops absorb most shots aimed at the captain.', counter: 'Thin the escort with explosives, then use Focus Fire on the captain.' },
  { key: 'troll', team: ORC, name: 'Siege Troll', role: R.TROLL, hp: 3600, speed: 3.6, rad: 1.8, size: 8.6, mdmg: 260, mreload: 1.8, reach: 2.6, maoe: 3.5, sdmg: 240, spacing: 7, armor: A.HEAVY, big: true, hvt: 2,
    desc: 'Shrugs off rifles. Pushes towers, smashes walls and vehicles.',
    note: 'Pushes a siege tower with the strength of four Uruk-hai, or attacks the wall section the catapults are hitting.', counter: 'Rockets and tank guns. A troll pushing a tower cannot fight.' },
  { key: 'ladder', team: ORC, name: 'Ladder Crew', role: R.LADDER, hp: 520, speed: 3.9, rad: 1.2, size: 13, spacing: 9, big: true, hvt: 1, pri: 1.2,
    crew: { need: 6, min: 2, troll: 0, hp: 900, box: [5.2, 0.4], slots: [[3.6, 0.7], [3.6, -0.7], [0, 0.7], [0, -0.7], [-3.6, 0.7], [-3.6, -0.7]] },
    desc: 'Raises a ladder so infantry can scale the Deeping Wall. Two lashed together reach the Hornburg.',
    note: 'Six Uruk-hai carry each ladder. Bullets hurt only the carriers, and others replace them.', counter: 'Marksmen on the carriers, explosives on the ladder, and troops on the wall to throw it down.' },
  { key: 'ram', team: ORC, name: 'Battering Ram', role: R.RAM, hp: 1600, speed: 2.7, rad: 2.2, size: 12, sdmg: 230, spacing: 10, big: true, heavy: true, hvt: 2,
    crew: { need: 8, min: 3, troll: 0, roof: true, box: [3.0, 1.2], slots: [[1.9, 0.85], [1.9, -0.85], [0, 0.85], [0, -0.85], [-1.9, 0.85], [-1.9, -0.85], [-3.7, 0.6], [-3.7, -0.6]] },
    desc: 'Climbs the causeway to breach the Hornburg gate.',
    note: 'Eight Uruk-hai push it under a roof that shields them from the wall, and others replace the fallen. A full crew batters faster.', counter: 'Rockets, tank guns and air strikes before it reaches the gate.' },
  { key: 'sapper', team: ORC, name: 'Blast Sapper', role: R.SAPPER, hp: 320, speed: 6.0, pri: 0.8, rad: 0.6, size: 3.9, spacing: 4, armor: A.FLESH, hvt: 1,
    desc: 'Carries a charge to the culvert to breach the wall.',
    note: 'Hides in the ranks and sprints for the culvert at the last moment.', counter: 'Marksmen as it sprints. Mines and wire in front of the culvert.' },
  { key: 'catapult', team: ORC, name: 'Catapult', role: R.CATAPULT, hp: 1200, speed: 1.9, rad: 2.4, size: 11, w: 'rock', spacing: 12, big: true, heavy: true, hvt: 2,
    crew: { need: 6, min: 2, troll: 0, box: [2.6, 2.0], slots: [[-3.4, 1.6], [-3.4, -1.6], [-1.2, 3.0], [-1.2, -3.0], [1.2, 3.0], [1.2, -3.0]] },
    desc: 'Hurls rocks from afar. Six Uruk-hai haul and wind it.',
    note: 'Hunt mortars that stay put, batter the wall where trolls attack, or pin a sector.', counter: 'Howitzers, mortars and air strikes. Move mortars they are targeting, or hold their fire.' },
  { key: 'tower', team: ORC, name: 'Siege Tower', role: R.TOWER, hp: 10000, speed: 2.5, rad: 3.6, size: 12, spacing: 18, big: true, heavy: true, hvt: 2, pri: 0.6, carry: 50,
    crew: { need: 12, min: 4, troll: 4, box: [3.2, 3.2], slots: [[-5.2, 2.4], [-5.2, -2.4], [-5.2, 0], [-3.0, 4.6], [-3.0, -4.6], [-0.5, 4.6], [-0.5, -4.6], [2.0, 4.6], [2.0, -4.6], [-7.0, 1.2], [-7.0, -1.2], [-7.0, 3.4]] },
    desc: 'Trolls push it to the wall. Unloads 50 Uruk-hai onto it.',
    note: 'Trolls push it, or Uruk-hai at four to a troll. Others nearby replace the fallen.', counter: 'Rockets and tank guns before it reaches the wall. Obstacles in its path.' },
];

export const U = {};
UNITS.forEach((u, i) => {
  u.id = i;
  U[u.key] = i;
  u.wdef = u.w ? WEAPONS[u.w] : null;
  u.w2def = u.w2 ? WEAPONS[u.w2] : null;
  if (u.team === DEF) u.armor = u.cls === C.INF ? A.INF : u.cls === C.VEH ? A.VEH : A.GUN;
  u.sz = u.heavy ? 2 : u.big ? 1 : 0; // 0 foot, 1 big (stairs but no ladders), 2 heavy (also stopped by obstacles)
});
/** What one unit of this kind counts for in its side's strength: a crewed engine is timber, not troops, and a carrier counts for those it carries. (One rule for the battle's head-counts, the waves' sizes, the roster and Begin battle: they must agree.) */
export const strengthOf = (d) => (d.crew ? 0 : 1) + (d.carry || 0);

// Player-called support. In a challenge battle every call is paid for from one shared pool of
// Command Points (`cost`, with the short `cpCd` between calls of the same kind); in the sandbox
// each kind has its own number of uses (`support` in DEFAULT_OPTIONS) and the longer `cd`.
export const SUPPORT = {
  air:       { name: 'Air Strike',     key: '1', cd: 40, cpCd: 20, cost: 4, desc: 'Two jets bomb a line. Also hits your own troops.' },
  gunship:   { name: 'Gunships',       key: '2', cd: 80, cpCd: 45, cost: 6, desc: 'Three attack helicopters circle the target for 40 s.' },
  supply:    { name: 'Resupply',       key: '3', cd: 35, cpCd: 15, cost: 6, desc: 'Drops two ammo crates. Troops within 60 m re-arm.' },
  reinforce: { name: 'Reinforce',      key: '4', cd: 90, cpCd: 60, cost: 4, desc: 'A helicopter lands a fresh platoon at the target.' },
};
// Command Points paid out for destroying what the horde can least afford to lose. The bounty is a
// fixed pool shared over everything on this list in the attacker's order of battle.
export const BOUNTY = { chief: 4, tower: 4, ram: 3, catapult: 2, troll: 1 };
export const CAPTAIN_REACH = 1.3; // an Uruk captain's presence carries this much further than his `aura`
export const BOUNTY_SHARE = 0.35; // size of the pool, as a fraction of the trickle income up to dawn
export const SHIELD_PACE = 0.7; // a company with shields locked marches at this share of its pace, and the ladders carried among it keep to that
export const CAP_PACE = 3.3;   // the pace of crossbows and berserkers who have come up with the shield wall (m/s): a little under the wall's own, SHIELD_PACE of an Uruk's 4.8
export const NIGHT = 1200;     // seconds from the first shot to dawn, and the length reckoned with where a battle has no dawn

export const DEFAULT_OPTIONS = {
  ammoMult: 1,
  sandbox: false, // free build: both armies, no budget, no waves, support by uses, win conditions of the player's choosing
  cpStart: 6,     // Command Points in hand when the battle opens (challenge)
  cpRate: 3 / 60, // Command Points gained per second (a whole number a minute)
  cpCap: 20,      // most that can be banked
  support: { air: 4, gunship: 4, supply: 4, reinforce: 4 },
  dawn: NIGHT, // seconds until relief arrives (0 = never)
  rout: 0.08, // horde breaks when this fraction remains (0 = fights to the last)
  morale: true, // companies waver, break and rally
  autoMove: true, // platoons start on auto: they move on their own (platoon.js). The game passes its setting, off by default; the tools keep this
  seed: 1,
};

