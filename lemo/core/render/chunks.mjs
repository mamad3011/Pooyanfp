// NFP addition (not in upstream Lemo-Opuscar): resumable render in chunks, for the cloud VM where one command
// should finish within ~10 minutes. Same page contract as video.mjs (window.DUR, window.render(t), window.READY).
//
//   RENDER_BUDGET_SEC=480 node core/render/chunks.mjs <demo> --out <file.mp4> [--fps 24] [--chunk 240] [--workers 2] [--size 1920x1080] [--q 'k=v']
//
// Every finished chunk is kept in <out dir>/.<name>_chunks/ (written to a temp name, renamed when complete).
// When the time budget runs out it stops before starting a new chunk, prints "PARTIAL k/N" and exits 3:
// run the same command again and it continues with the missing chunks. When all chunks exist it joins them
// losslessly into --out, removes the chunk folder and prints "done".
// Chunk size: 2D canvas pages ~240 frames; WebGL/3D on the CPU (LEMO_ANGLE=swiftshader) 24–48 frames.
import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process';
import { openDemo, closeServer, requireDemo, takeSize, GL_LOST_HELP, glLost } from './page.mjs';

const args = process.argv.slice(2), { w: W, h: H } = takeSize(args), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0]; requireDemo(dir);
const FPS = +opt('--fps', 24), CH = +opt('--chunk', 240), WK = +opt('--workers', 2), Q = opt('--q', '');
const BUDGET = +(process.env.RENDER_BUDGET_SEC || 480) * 1000, t0 = Date.now();
if (!(FPS > 0) || !(CH >= 1) || !(WK >= 1)) { console.error('bad --fps / --chunk / --workers'); process.exit(2); }
const out = path.resolve(opt('--out', path.join(dir, 'out', 'video.mp4')));
const base = path.basename(out, path.extname(out)), cdir = path.join(path.dirname(out), `.${base}_chunks`);
fs.mkdirSync(cdir, { recursive: true });

const probe = await openDemo(dir, { w: W, h: H, q: Q }); const DUR = await probe.page.evaluate(() => window.DUR); await probe.browser.close();
if (!(DUR > 0)) { console.error(`window.DUR must be a positive number of seconds (got ${DUR})`); process.exit(1); }
const TOTAL = Math.round(DUR * FPS), N = Math.ceil(TOTAL / CH);
const name = k => path.join(cdir, `c_${String(k).padStart(5, '0')}.mp4`);
// a chunk rendered at another fps/size/chunk length is useless: keep the settings next to the chunks
const sig = JSON.stringify({ FPS, CH, W, H, Q, TOTAL }), sigFile = path.join(cdir, 'settings.json');
if (fs.existsSync(sigFile) && fs.readFileSync(sigFile, 'utf8') !== sig) {
  console.error(`the chunks in ${cdir} were made with other settings (${fs.readFileSync(sigFile, 'utf8')}): delete that folder or use the same flags`); process.exit(2);
}
fs.writeFileSync(sigFile, sig);
for (const f of fs.readdirSync(cdir)) if (f.endsWith('.tmp.mp4')) fs.rmSync(path.join(cdir, f));   // leftovers of an interrupted chunk
const todo = [...Array(N).keys()].filter(k => !fs.existsSync(name(k)));
console.log(`${TOTAL} frames, ${N} chunks of ${CH}; ${N - todo.length} done, ${todo.length} to go; budget ${BUDGET / 1000}s`);

let stop = null, failMsg = null;
await Promise.all([...Array(Math.min(WK, todo.length))].map(async () => {
  let page = null, browser = null;
  while (todo.length && !failMsg) {
    if (Date.now() - t0 > BUDGET) { stop = 'budget'; break; }
    const k = todo.shift(), a = k * CH, b = Math.min(TOTAL, a + CH), tmp = name(k).replace(/\.mp4$/, '.tmp.mp4');
    if (!page) ({ browser, page } = await openDemo(dir, { w: W, h: H, q: Q }));
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', path.basename(tmp)], { cwd: cdir, stdio: ['pipe', 'inherit', 'inherit'] });
    let dead = null, done; const closed = new Promise(r => { done = r; }); ff.on('close', c => done(c));
    ff.on('error', e => { dead = e.message; done(-1); }); ff.stdin.on('error', () => { dead ??= 'ffmpeg closed its input early'; });
    try {
      for (let f = a; f < b && !dead; f++) {
        await page.evaluate(t => window.render(t), f / FPS);
        const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
        if (!ff.stdin.write(buf)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), closed]);
      }
      const lost = await glLost(page); if (lost) failMsg = `WebGL context (${lost}) lost in chunk ${k}: ${GL_LOST_HELP}`;
    } catch (e) { failMsg = `render(t) failed in chunk ${k}: ${String(e.message || e).split('\n')[0]}`; }
    ff.stdin.end(); const code = await closed;
    if (failMsg || dead || code !== 0) { failMsg ??= `ffmpeg failed in chunk ${k}: ${dead || 'exit ' + code}`; fs.rmSync(tmp, { force: true }); break; }
    fs.renameSync(tmp, name(k));
    console.log(`chunk ${k + 1}/${N} (frames ${a}–${b - 1})  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  if (browser) await browser.close();
}));
closeServer();
if (failMsg) { console.error(failMsg); process.exit(1); }
const have = [...Array(N).keys()].filter(k => fs.existsSync(name(k))).length;
if (have < N) { console.log(`PARTIAL ${have}/${N} chunks (${stop || 'stopped'}): run the same command again to continue`); process.exit(3); }
fs.writeFileSync(path.join(cdir, 'list.txt'), [...Array(N).keys()].map(k => `file '${path.basename(name(k))}'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', 'joined.mp4'], { cwd: cdir, stdio: 'inherit' });
fs.renameSync(path.join(cdir, 'joined.mp4'), out);
fs.rmSync(cdir, { recursive: true, force: true });
console.log('done', out, TOTAL, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
