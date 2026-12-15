// Campur voice over (dengan jeda) + efek suara sintetis -> WAV 44.1 kHz mono
const fs = require('fs');
const SR = 44100;
function readWav(p) {
  const b = fs.readFileSync(p); let o = 12, fmt = null, data = null;
  while (o + 8 <= b.length) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === 'data') { data = b.subarray(o + 8, Math.min(b.length, o + 8 + n)); break; } o += 8 + n + (n & 1); }
  const cnt = Math.floor(data.length / (fmt.bits / 8) / fmt.ch), x = new Float32Array(cnt);
  for (let i = 0; i < cnt; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += fmt.bits === 16 ? data.readInt16LE((i * fmt.ch + c) * 2) / 32768 : (data[i * fmt.ch + c] - 128) / 128; x[i] = s / fmt.ch; }
  return { x, sr: fmt.sr };
}
function writeWav(p, x) {
  const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(p, b);
}
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296 * 2 - 1;
const env = (t, d, a = 0.004) => t < a ? t / a : Math.exp(-(t - a) * 5 / d);
function synth(type, dur) {
  const n = Math.floor(SR * dur), y = new Float32Array(n); let lp = 0, ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, e = env(t, dur); let v = 0;
    switch (type) {
      case 'boom': { lp += (rnd() - lp) * 0.04; ph += (2 * Math.PI * (70 - 40 * Math.min(1, t / dur)) ) / SR; v = (lp * 6 + Math.sin(ph) * 1.2) * e; break; }
      case 'thud': { ph += 2 * Math.PI * (90 - 50 * t) / SR; v = Math.sin(ph) * env(t, 0.25) * 1.3; break; }
      case 'gun': { lp += (rnd() - lp) * 0.5; v = lp * env(t, 0.08, 0.001) * 0.9; break; }
      case 'rocket': { lp += (rnd() - lp) * 0.15; v = lp * 1.4 * Math.min(1, t / 0.1) * Math.exp(-t * 2.5 / dur); break; }
      case 'whoosh': { lp += (rnd() - lp) * (0.02 + 0.2 * Math.sin(Math.PI * t / dur)); v = lp * 3 * Math.sin(Math.PI * t / dur); break; }
      case 'clash': { ph += 2 * Math.PI * 1800 / SR; v = (Math.sin(ph) + 0.6 * Math.sin(ph * 2.7) + rnd() * 0.3) * env(t, 0.2, 0.001) * 0.5; break; }
      case 'roar': { ph += 2 * Math.PI * (80 + 25 * Math.sin(t * 30)) / SR; v = ((ph % (2 * Math.PI)) / Math.PI - 1 + rnd() * 0.5) * 0.5 * Math.min(1, t / 0.15) * Math.min(1, (dur - t) / 0.25); break; }
      case 'step': { lp += (rnd() - lp) * 0.08; v = lp * 2 * env(t, 0.12, 0.002); break; }
      case 'zap': { ph += 2 * Math.PI * (2200 - 1800 * t / dur) / SR; v = Math.sin(ph) * (1 - t / dur) * 0.5; break; }
      case 'pop': { ph += 2 * Math.PI * (500 + 900 * t / dur) / SR; v = Math.sin(ph) * env(t, 0.1, 0.001) * 0.6; break; }
      case 'cheer': { lp += (rnd() - lp) * 0.25; v = lp * 1.5 * Math.min(1, t / 0.2) * Math.min(1, (dur - t) / 0.4) * (0.7 + 0.3 * Math.sin(t * 25)); break; }
      default: v = 0;
    }
    y[i] = v;
  }
  return y;
}
// opts: {vo, sfx:[[t,type,dur,gain]], gapAt, gap, duration}
function mix(opts, outPath) {
  const total = Math.ceil(opts.duration * SR), out = new Float32Array(total), { x, sr } = readWav(opts.vo);
  const gi = Math.round(opts.gapAt * sr);
  for (let i = 0; i < total; i++) {                                   // voice: sebelum jeda -> jeda hening -> sesudah jeda
    const tv = i / SR; let src = tv <= opts.gapAt ? tv * sr : (tv >= opts.gapAt + opts.gap ? (tv - opts.gap) * sr : -1);
    if (src < 0 || src >= x.length - 1) continue; const k = Math.floor(src), f = src - k; out[i] = (x[k] * (1 - f) + x[k + 1] * f) * 1.0;
  }
  const sfxBus = new Float32Array(total), inGap = t => t >= opts.gapAt - 0.2 && t <= opts.gapAt + opts.gap + 0.4;
  for (const [t, type, dur = 0.5, g = 1] of opts.sfx) {
    const y = synth(type, dur), o = Math.round(t * SR), gain = (inGap(t) ? 0.55 : 0.2) * g;
    for (let i = 0; i < y.length && o + i < total; i++) if (o + i >= 0) sfxBus[o + i] += y[i] * gain;
  }
  let pk = 0; for (let i = 0; i < total; i++) { out[i] += Math.tanh(sfxBus[i] * 1.2); pk = Math.max(pk, Math.abs(out[i])); }
  const norm = pk > 0.95 ? 0.95 / pk : 1; for (let i = 0; i < total; i++) out[i] *= norm;
  writeWav(outPath, out);
}
module.exports = { mix };
