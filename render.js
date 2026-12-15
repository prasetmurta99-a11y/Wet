// Render animasi -> MP4 vertikal 1080x1920. Pakai: node render.js [hasil.mp4] [--cepat] [--dari N --sampai M]
const pw = require('playwright'), fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process'), { mix } = require('./audio.js');
const args = process.argv.slice(2), flag = n => args.includes(n), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const out = path.resolve(args.find(a => !a.startsWith('--') && !['--dari', '--sampai', '--lebar'].includes(args[args.indexOf(a) - 1])) || 'hasil.mp4');
let ffmpeg = 'ffmpeg'; try { const p = require('ffmpeg-static'); if (p && fs.existsSync(p)) ffmpeg = p; } catch (e) { }
const W = flag('--cepat') ? 540 : +(opt('--lebar') || 1080), H = Math.round(W * 16 / 9);
function pickEncoder() {                                    // coba encoder GPU (NVIDIA / AMD / Intel); kalau tak ada pakai CPU
  if (flag('--cpu')) return { name: 'CPU (libx264)', args: ['-c:v', 'libx264', '-preset', 'medium', '-crf', '16'] };
  const cands = [
    { name: 'NVIDIA NVENC', enc: 'h264_nvenc', args: ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '18', '-b:v', '0'] },
    { name: 'AMD AMF', enc: 'h264_amf', args: ['-c:v', 'h264_amf', '-quality', 'quality', '-rc', 'cqp', '-qp_i', '17', '-qp_p', '19'] },
    { name: 'Intel QuickSync', enc: 'h264_qsv', args: ['-c:v', 'h264_qsv', '-global_quality', '18'] }];
  for (const c of cands) {
    const r = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=640x360:d=0.2', '-c:v', c.enc, '-pix_fmt', 'yuv420p', '-f', 'null', '-'], { stdio: 'ignore' });
    if (r.status === 0) return c;
  }
  return { name: 'CPU (libx264)', args: ['-c:v', 'libx264', '-preset', 'medium', '-crf', '16'] };
}
(async () => {
  const softRe = /swiftshader|llvmpipe|software|basic render/i;
  const gpuArgs = ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--enable-zero-copy', '--disable-gpu-vsync'].concat(process.platform === 'win32' ? ['--use-gl=angle', '--use-angle=d3d11'] : []);
  const cpuArgs = ['--enable-unsafe-swiftshader'];
  const probe = async b => { try { const p = await b.newPage(); const r = await p.evaluate(() => { try { const g = document.createElement('canvas').getContext('webgl'); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); } catch (e) { return 'software'; } }); await p.close(); return r; } catch (e) { return 'software'; } };
  // urutan: Edge / Chrome yang terpasang (mendukung GPU di mode headless) lebih dulu, lalu Chromium bawaan Playwright
  const cands = flag('--cpu') ? [{}, { channel: 'chrome' }, { channel: 'msedge' }] : [{ channel: 'msedge' }, { channel: 'chrome' }, {}];
  let br = null, firstOk = null;
  for (const o of cands) {
    let b = null; try { b = await pw.chromium.launch(Object.assign({ args: flag('--cpu') ? cpuArgs : gpuArgs.concat(cpuArgs) }, o)); } catch (e) { continue; }
    if (!firstOk) firstOk = o;
    if (flag('--cpu')) { br = b; break; }
    const r = await probe(b); if (!softRe.test(r)) { br = b; break; }
    console.log('Browser', o.channel || 'bawaan', 'tidak memakai GPU (' + r + '), mencoba yang lain...'); await b.close();
  }
  if (!br && firstOk) br = await pw.chromium.launch(Object.assign({ args: cpuArgs }, firstOk));
  if (!br) { console.error('Browser tidak ditemukan. Pasang Google Chrome / Microsoft Edge, atau jalankan: npx playwright install chromium'); process.exit(1); }
  const pg = await br.newPage({ viewport: { width: 400, height: 400 } });
  pg.on('pageerror', e => console.log('[error]', e.message));
  await pg.goto('file://' + path.resolve(__dirname, 'engine.html'));
  const info = await pg.evaluate(([w, h]) => window.initScene(w, h), [W, H]);
  const gpu = await pg.evaluate(() => { try { const g = document.createElement('canvas').getContext('webgl'); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); } catch (e) { return 'tidak diketahui'; } });
  const enc = pickEncoder(); console.log('Grafis browser :', gpu, /swiftshader|llvmpipe|software/i.test(gpu) ? '(CPU - GPU tidak terdeteksi)' : '(GPU)'); console.log('Encoder video  :', enc.name);
  const sd = await pg.evaluate(() => ({ sfx: STORY.sfx, gapAt: STORY.vo.gapAt, gap: STORY.vo.gap, duration: STORY.duration }));
  const mixPath = path.resolve(__dirname, 'mix.wav'); mix(Object.assign({ vo: path.resolve(__dirname, 'vo.wav') }, sd), mixPath); console.log('Audio siap (voice over + jeda pertarungan + efek suara)');
  const from = +(opt('--dari') || 0), to = Math.min(info.frames, +(opt('--sampai') || info.frames));
  console.log(`Ukuran ${W}x${H}, ${info.fps} fps, frame ${from}-${to} dari ${info.frames}`);
  const ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-', '-i', mixPath, ...enc.args, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  ff.on('error', e => { console.error('ffmpeg tidak ditemukan:', e.message); process.exit(1); });
  const t0 = Date.now();
  for (let n = from; n < to; n++) {
    const d = await pg.evaluate(i => window.renderFrame(i, 0.95), n);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((n - from) % 10 === 0) { const per = (Date.now() - t0) / 1000 / (n - from + 1); process.stdout.write(`\rFrame ${n + 1}/${to}  sisa ~${Math.round(per * (to - n - 1))} dtk   `); }
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close();
  console.log(`\nSelesai: ${out} (${Math.round((Date.now() - t0) / 1000)} dtk)`);
})().catch(e => { console.error('GAGAL:', e.message); process.exit(1); });
