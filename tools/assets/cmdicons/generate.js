#!/usr/bin/env node
// Painted options for the command bar icons (ICONS in src/ui/ui.js), in the style of the unit portraits.
//
//   node tools/assets/cmdicons/generate.js [style ...]      (styles: scene, medallion, plate; default all three)
//
// Each image is drawn by the OpenAI image API (gpt-image-2, images/edits) with a unit portrait as the style
// reference, the same call tools/assets/generate.js makes for concept sheets. In the helms-deep-sim cloud
// environment the proxy adds the key; elsewhere set OPENAI_API_KEY. A drawing already on disk is never paid for
// twice. Outputs: tools/assets/cmdicons/<style>/<id>.png (1024 px) and <id>.webp (160 px, what a button would load).
// Then open tools/assets/cmdicons/preview.html through the dev server (npm start) to compare the three styles.
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFile, execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..');

// What each command shows. Keys are the ids in ICONS (src/ui/ui.js).
const SUBJECTS = {
  air: 'two modern ground-attack jets in grey camouflage diving low over a rocky mountain valley, a line of bombs falling beneath them, explosions blooming on the ground',
  gunship: 'a modern attack helicopter banking hard, nose cannon flashing and a rocket streaking from its pod, smoke trails behind',
  fire: 'a modern towed howitzer firing at dusk, a huge muzzle flash and blast of smoke from the barrel, the gun recoiling',
  focus: 'the view through a rifle scope: crosshairs locked on a distant burning ridge, tracers converging on one point',
  supply: 'a green military ammunition crate swinging under a parachute, falling through smoky air, ammo belts visible through the open lid',
  reinforce: 'a twin-rotor transport helicopter landing in a cloud of dust, a squad of modern soldiers in camouflage running out of the rear ramp',
  retreat: 'modern soldiers in camouflage falling back through a massive stone fortress gateway, one turning to cover the others',
  zones: 'an old military map of a mountain valley on a field table, arcs of range drawn in grease pencil around mortar and artillery positions, a compass on top',
  ranges: 'a soldier on a stone rampart looking through binoculars over a misty valley, a laser rangefinder beside him',
  losses: 'a battlefield at dawn after the fight: helmets, broken spears and a rifle stuck in the mud, smoke drifting, crows overhead',
};

// The three options. Each is one way of fitting a painting into an 80 by 76 px button.
const STYLES = {
  scene: 'Full-bleed square painting that fills the whole frame edge to edge, like a cropped movie still: stormy blue-grey sky, warm orange fire light, dust and smoke. The subject is large and fills most of the frame, with a dark lower third.',
  medallion: 'A single subject painted large and centered on a near-black background with a soft warm glow behind it, fading to black at all four edges (a vignette), so it reads as an emblem. Little or no scenery; one strong clear silhouette.',
  plate: 'The subject painted as a worn heraldic insignia on a square plate of scratched olive-drab steel with chipped paint and rivets, lit by warm orange fire light from below; the subject is a bold, simple shape in muted brass and bone tones, readable at a glance.',
};

const COMMON = 'Use the reference painting only for its painting technique, palette and lighting: gritty, painterly digital oil painting, dramatic cinematic light, high contrast, muted camouflage greens and browns against deep blue-grey and hot orange. Square game interface icon that must read at 48 pixels: one clear subject, bold silhouette, strong value contrast, no small detail that matters. No text, no letters, no numbers, no logos, no border, no frame.';

const REF = path.join(root, 'assets/units/howitzer.webp');

const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(STYLES);
for (const s of want) if (!STYLES[s]) { console.error(`unknown style ${s}; styles: ${Object.keys(STYLES).join(', ')}`); process.exit(1); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cmdicons-'));
const ref = path.join(tmp, 'ref.png');
execFileSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").save(sys.argv[2])', REF, ref]);

const draw = (style, id) => new Promise((resolve) => {
  const dir = path.join(here, style), png = path.join(dir, `${id}.png`), webp = path.join(dir, `${id}.webp`);
  fs.mkdirSync(dir, { recursive: true });
  const small = () => execFileSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").resize((160,160), Image.LANCZOS).save(sys.argv[2], "WEBP", quality=88, method=6)', png, webp]);
  if (fs.existsSync(png)) { if (!fs.existsSync(webp)) small(); console.log(`${style}/${id}: kept`); return resolve(true); }
  const prompt = `${STYLES[style]} Subject: ${SUBJECTS[id]}. ${COMMON}`;
  const out = path.join(tmp, `${style}-${id}.json`);
  // (the key goes to curl on its standard input, not among its arguments)
  const p = execFile('curl', ['-sS', '-m', '400', 'https://api.openai.com/v1/images/edits', '-H', '@-',
    '-F', 'model=gpt-image-2', '-F', `image[]=@${ref}`, '--form-string', `prompt=${prompt}`, '-F', 'size=1024x1024', '-F', 'quality=high', '-o', out],
  (err) => {
    try {
      if (err) throw err;
      const d = JSON.parse(fs.readFileSync(out, 'utf8'));
      if (!d.data) throw new Error(JSON.stringify(d).slice(0, 300));
      fs.writeFileSync(png, Buffer.from(d.data[0].b64_json, 'base64'));
      small();
      console.log(`${style}/${id}: drawn`); resolve(true);
    } catch (e) { console.error(`${style}/${id}: failed: ${e.message}`); resolve(false); }
  });
  p.stdin.end(`Authorization: Bearer ${process.env.OPENAI_API_KEY || 'proxy-injected'}\n`);
});

(async () => {
  const jobs = want.flatMap((s) => Object.keys(SUBJECTS).map((id) => [s, id]));
  let ok = 0, i = 0;
  const worker = async () => { while (i < jobs.length) { const [s, id] = jobs[i++]; if (await draw(s, id)) ok++; } };
  await Promise.all(Array.from({ length: 6 }, worker));
  console.log(`${ok} of ${jobs.length} ready`);
  process.exit(ok === jobs.length ? 0 : 1);
})();
