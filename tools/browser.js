// What the browser tools (shots.js, uicheck.js) share: this checkout served on a port, and how Chromium is launched.
import { spawn } from 'node:child_process';
import path from 'node:path';

/** Chromium on the software rasterizer, so the same code gives the same pixels on any machine. */
export const LAUNCH_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

/**
 * Start `root`'s server.js on `port`. Resolves with the child process once it has announced itself, and rejects if
 * it exits first: with the port already held, the page would otherwise load from whatever holds it (another
 * checkout's server, say) and the tool would test that code without a word. The caller kills the child when done.
 */
export function serve(root, port) {
  return new Promise((resolve, reject) => {
    const ch = spawn(process.execPath, [path.join(root, 'server.js'), String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
    let seen = '';
    const done = (d) => { seen += d; if (/http:\/\//.test(seen)) resolve(ch); };
    ch.stdout.on('data', done); ch.stderr.on('data', done);
    ch.on('exit', (c) => reject(new Error(`server.js exited (${c}): ${/EADDRINUSE/.test(seen) ? `port ${port} is in use (give another with --port)` : seen.trim()}`)));
    setTimeout(() => resolve(ch), 1500); // it may not announce itself; the page load will say if it is not there
  });
}
