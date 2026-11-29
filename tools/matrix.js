// Balance matrix: every preset x policy x seed, run in parallel, printed as a table.
//
//   node tools/matrix.js                       all challenge presets, policies none+auto, seeds 1-3
//   node tools/matrix.js --presets first-night,garrison --seeds 5 --policies auto --opt cpRate=0.03   (seeds 1-5)
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { errorLine } from './headless.js';
import { PRESETS } from '../src/scenarios.js';

const args = process.argv.slice(2);
// every argument is a known flag and its value: a misspelled one (headless's --preset, --seed) would otherwise run the whole default table
const FLAGS = ['presets', 'policies', 'seeds', 'opt', 'max', 'garrison', 'horde'];
const stop = (m) => { console.error(`${m}\nusage: node tools/matrix.js [--presets a,b] [--policies none,auto] [--seeds n] [--max seconds] [--garrison ref|rifles|empty] [--horde n] [--opt key=value]`); process.exit(1); };
for (let i = 0; i < args.length; i += 2) {
  if (!args[i].startsWith('--') || !FLAGS.includes(args[i].slice(2))) stop(`unknown argument ${args[i]}`);
  if (args[i + 1] === undefined || args[i + 1].startsWith('--')) stop(`missing value for ${args[i]}`);
}
const get = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const presets = get('presets', PRESETS.filter((p) => !p.hidden && p.key !== 'empty').map((p) => p.key).join(',')).split(',');
const policies = get('policies', 'none,auto').split(',');
const nSeeds = Number(get('seeds', 3));
if (!Number.isInteger(nSeeds) || nSeeds < 1) stop('--seeds wants a count (seeds 1 to n)');
const seeds = Array.from({ length: nSeeds }, (_, i) => i + 1);
const extra = [];
for (let i = 0; i < args.length; i += 2) if (args[i] === '--opt' || args[i] === '--max' || args[i] === '--garrison' || args[i] === '--horde') extra.push(args[i], args[i + 1]);

const jobs = [];
for (const p of presets) for (const pol of policies) for (const s of seeds) jobs.push({ p, pol, s });
const script = fileURLToPath(new URL('./headless.js', import.meta.url));

function run(job) {
  return new Promise((resolve) => {
    const ch = spawn(process.execPath, [script, '--preset', job.p, '--policy', job.pol, '--seed', String(job.s), '--json', ...extra]);
    let out = '', err = '';
    ch.stdout.on('data', (d) => { out += d; });
    ch.stderr.on('data', (d) => { err += d; });
    ch.on('close', () => { try { resolve(JSON.parse(out.trim().split('\n').pop())); } catch { resolve({ preset: job.p, policy: job.pol, seed: job.s, error: errorLine(err) }); } });
  });
}

const results = new Array(jobs.length);
let nextJob = 0;
async function worker() { while (nextJob < jobs.length) { const k = nextJob++; results[k] = await run(jobs[k]); process.stderr.write('.'); } }
await Promise.all(Array.from({ length: Math.max(1, Math.min(os.cpus().length, jobs.length)) }, worker));
process.stderr.write('\n');

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('preset', 15) + pad('policy', 8) + pad('seed', 5) + pad('result', 7) + pad('end', 12) + pad('defenders', 12) + pad('horde left', 13) + pad('gate', 7) + pad('ammo', 6) + pad('score', 7) + pad('cp', 14) + pad('ladders', 12) + pad('wall', 6) + pad('foothold', 9) + pad('on wall', 8) + 'tick ms');
for (const r of results) {
  if (r.error) { console.log(pad(r.preset, 15) + pad(r.policy, 8) + pad(r.seed, 5) + 'ERROR ' + r.error); continue; }
  const frac = r.dawn ? ` (${(r.t / r.dawn).toFixed(2)})` : '';
  console.log(pad(r.preset, 15) + pad(r.policy, 8) + pad(r.seed, 5) + pad(r.win === null ? '—' : r.win ? 'WIN' : 'loss', 7) + pad(Math.round(r.t) + frac, 12)
    + pad(`${r.defEnd}/${r.def0}`, 12) + pad(`${r.orcEnd}/${r.orc0}`, 13) + pad(r.gateT < 0 ? '—' : r.gateT, 7) + pad(Math.round(r.ammoMin * 100) + '%', 6)
    + pad(r.score != null ? r.score : '—', 7) + pad(r.cp ? `${r.cp.spent}/${r.cp.earned}` : '—', 14)
    + pad(`${r.siege.laddersUp}/${r.siege.ladders} -${r.siege.thrown}`, 12) + pad(r.siege.firstWallT < 0 ? '—' : r.siege.firstWallT, 6) + pad(r.siege.footholdT < 0 ? '—' : r.siege.footholdT, 9) + pad(r.siege.peakOnWall, 8) + `${r.tickAvg} / ${r.tickMax} / ${r.tick10}`);
}
// one line per preset x policy
console.log('');
for (const p of presets) for (const pol of policies) {
  const cell = results.filter((r) => r.preset === p && r.policy === pol), rs = cell.filter((r) => !r.error), errs = cell.length - rs.length;
  if (!rs.length) { if (errs) console.log(`${pad(p, 15)}${pad(pol, 8)}no result (${errs} failed)`); continue; }
  const wins = rs.filter((r) => r.win).length;
  const med = (f) => { const v = rs.map(f).sort((a, b) => a - b); return v[v.length >> 1]; };
  console.log(`${pad(p, 15)}${pad(pol, 8)}wins ${wins}/${rs.length}${errs ? ` (${errs} failed)` : ''}   median end ${Math.round(med((r) => r.t))}s${rs[0].dawn ? ` (${med((r) => r.t / r.dawn).toFixed(2)} of dawn)` : ''}   median survivors ${Math.round(100 * med((r) => r.defEnd / r.def0))}%   ladders raised ${Math.round(100 * med((r) => r.siege.laddersUp / Math.max(1, r.siege.ladders)))}%   first at the wall ${rs[0].dawn ? med((r) => (r.siege.firstWallT < 0 ? 9 : r.siege.firstWallT / r.dawn)).toFixed(2) + ' of dawn' : Math.round(med((r) => r.siege.firstWallT)) + 's'}`);
}
process.exit(results.some((r) => r.error) ? 1 : 0);
