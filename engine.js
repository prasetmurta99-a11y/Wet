// ============ Mesin render: dunia 3D lembut + karakter 2D beroutline tebal ============
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
const easeOutBack = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
const rgb = (c, a = 1) => a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(a[0], a[1], a[2]), norm(a) { const l = V.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const INK = '#1b1226', INKC = hex('#1b1226');

// ---------- kamera ----------
class Cam {
  constructor(p, l, fov, W, H) { this.p = p; const f = V.norm(V.sub(l, p)), r = V.norm(V.cross(f, [0, 1, 0])), u = V.cross(r, f); this.f = f; this.r = r; this.u = u; this.W = W; this.H = H; this.F = (H / 2) / Math.tan(fov * Math.PI / 360); this.pitch = Math.asin(clamp(f[1], -1, 1)); this.horizon = H / 2 + Math.tan(this.pitch) * this.F; }
  cs(q) { const d = V.sub(q, this.p); return [V.dot(d, this.r), V.dot(d, this.u), V.dot(d, this.f)]; }
  pr(q) { const c = this.cs(q); if (c[2] < 0.1) return null; return [this.W / 2 + c[0] / c[2] * this.F, this.H / 2 - c[1] / c[2] * this.F, c[2]]; }
  poly(pts) {
    const cs = pts.map(p => this.cs(p)), out = [], n = 0.15;
    for (let i = 0; i < cs.length; i++) { const a = cs[i], b = cs[(i + 1) % cs.length], ai = a[2] >= n, bi = b[2] >= n; if (ai) out.push(a); if (ai !== bi) { const t = (n - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), n]); } }
    return out.map(c => [this.W / 2 + c[0] / c[2] * this.F, this.H / 2 - c[1] / c[2] * this.F, c[2]]);
  }
}

// ---------- dunia ----------
const KEY = V.norm([0.45, 0.75, 0.5]);          // arah "cahaya penerang" (gaya)
const SHD = V.norm([-0.62, -0.55, 0.55]);        // arah jatuh bayangan (ke kiri-depan, seperti referensi)
class World {
  constructor(cfg) { this.cfg = cfg; this.prims = []; this.patches = []; this.zones = []; this.hills = []; this.clouds = []; this.emitters = []; }
  box(o) { this.prims.push(Object.assign({ k: 'box', x: 0, y: 0, z: 0, w: 1, h: 1, d: 1, yaw: 0, tx: 0, tz: 0, col: '#cccccc', edge: 1 }, o)); return this; }
  cyl(o) { this.prims.push(Object.assign({ k: 'cyl', x: 0, y: 0, z: 0, r: 1, h: 1, col: '#cccccc', seg: 16, edge: 1 }, o)); return this; }
  cone(o) { this.prims.push(Object.assign({ k: 'cone', x: 0, y: 0, z: 0, r: 1, h: 1, col: '#cccccc', seg: 14, edge: 1 }, o)); return this; }
  sph(o) { this.prims.push(Object.assign({ k: 'sph', x: 0, y: 0, z: 0, r: 1, col: '#66aa44', edge: 1 }, o)); return this; }
  add(o) { this.prims.push(o); return this; }
  patch(x, z, rx, rz, col, a = 0.2) { this.patches.push({ x, z, rx, rz, col: hex(col), a }); }
  zone(x, z, w, d, col, o = {}) { this.zones.push(Object.assign({ x, z, w, d, col: hex(col), y: 0.003 }, o)); }
}
function boxVerts(p) {
  const hw = p.w / 2, hd = p.d / 2, v = [];
  for (const y of [0, p.h]) for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v.push([sx * hw, y, sz * hd]);
  const cy = Math.cos(p.yaw * Math.PI / 180), sy = Math.sin(p.yaw * Math.PI / 180), ctx_ = Math.cos(p.tx * Math.PI / 180), stx = Math.sin(p.tx * Math.PI / 180), ctz = Math.cos(p.tz * Math.PI / 180), stz = Math.sin(p.tz * Math.PI / 180);
  const rot = (q) => { let [x, y, z] = q; let y1 = y * ctx_ - z * stx, z1 = y * stx + z * ctx_; y = y1; z = z1; let x1 = x * ctz - y * stz; y1 = x * stz + y * ctz; x = x1; y = y1; const x2 = x * cy + z * sy, z2 = -x * sy + z * cy; return [x2, y, z2]; };
  return { v: v.map(q => { const r = rot(q); return [p.x + r[0], p.y + r[1], p.z + r[2]]; }), rot };
}
const BOXF = [[[0, 1, 2, 3], [0, -1, 0]], [[4, 5, 6, 7], [0, 1, 0]], [[0, 1, 5, 4], [0, 0, -1]], [[1, 2, 6, 5], [1, 0, 0]], [[2, 3, 7, 6], [0, 0, 1]], [[3, 0, 4, 7], [-1, 0, 0]]];

// ---------- mesin ----------
class Engine {
  constructor(story, W, H) {
    this.S = story; this.W = W; this.H = H; this.fps = story.fps || 30;
    this.cv = mk(W, H); this.ctx = this.cv.getContext('2d');
    this.bg = mk(W, H); this.bgc = this.bg.getContext('2d');
    this.tmp = mk(W, H); this.tmpc = this.tmp.getContext('2d');
    this.world = story.world; this.chars = story.chars;
    this.frames = Math.round(story.duration * this.fps);
    this.fog = hex(story.fog || '#c08fc4'); this.fogD = story.fogDensity ?? 0.0105;
    this.rn = rng(5);
  }
  fogCol(col, d) { const k = clamp(1 - Math.exp(-d * this.fogD), 0, 0.88); return mix(col, this.fog, k); }
  shot(t) {
    const sh = this.S.shots; let s = sh[0]; for (const x of sh) if (t >= x.t0) s = x;
    const u = clamp((t - s.t0) / Math.max(0.001, s.t1 - s.t0), 0, 1), e = s.ease === 'lin' ? u : s.ease === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u);
    const res = (q, tt) => { if (Array.isArray(q)) return q; const c = this.chars.find(c => c.id === q.c); const p = c.pos(tt); const o = q.o || [0, 0, 0]; return [p.x + o[0], (q.y0 ?? 0) + o[1], p.z + o[2]]; };
    const lerp3 = (a, b) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
    const pos = lerp3(res(s.pos0, t), res(s.pos1 || s.pos0, t)), look = lerp3(res(s.look0, t), res(s.look1 || s.look0, t));
    return { pos, look, fov: lerp(s.fov0, s.fov1 ?? s.fov0, e), blur: lerp(s.blur0 ?? 0.5, s.blur1 ?? s.blur0 ?? 0.5, e), focus: s.focus || null, sh: s };
  }
  render(n) {
    const t = n / this.fps, S = this.S, W = this.W, H = this.H, ctx = this.ctx, st = this.shot(t);
    // goyang kamera halus + guncangan
    const sway = [Math.sin(t * 1.3) * 0.012, Math.sin(t * 1.9 + 1) * 0.008, 0]; let shake = 0;
    for (const g of (S.shakes || [])) if (t >= g.t0 && t < g.t1) shake += g.a * (1 - (t - g.t0) / (g.t1 - g.t0));
    const sp = [st.pos[0] + sway[0] + Math.sin(t * 83) * shake, st.pos[1] + sway[1] + Math.cos(t * 91) * shake, st.pos[2]];
    const cam = this.cam = new Cam(sp, st.look, st.fov, W, H);
    const cs = this.chars.map(c => c.state(t));
    const bg = this.bgc; bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalCompositeOperation = 'source-over'; bg.globalAlpha = 1;
    this.drawSky(bg, cam, t); this.drawHills(bg, cam);
    this.drawGround(bg, cam, t);
    // daftar objek
    const items = this.collect(cam, t, cs);
    this.drawShadows(bg, cam, items, cs);
    // fokus: kedalaman karakter utama
    let fd = null; if (st.focus) { const c = this.chars.find(c => c.id === st.focus); fd = cam.cs([c.pos(t).x, 1, c.pos(t).z])[2]; } else { fd = cam.cs(st.look)[2]; }
    const split = fd + 1.2;
    const far = items.filter(i => i.d > split && !i.ch).sort((a, b) => b.d - a.d), near = items.filter(i => i.d <= split || i.ch).sort((a, b) => b.d - a.d);
    for (const it of far) it.draw(bg, cam);
    // komposisi blur latar (tilt-shift)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const blur = clamp(st.blur * (S.blurScale ?? 1), 0, 1);
    if (blur > 0.02) {
      let cur = this.bg, k = 1; const target = 1 + blur * 7;
      while (k * 2 <= target) { const c = mk(this.W / (k * 2), this.H / (k * 2)); const cc = c.getContext('2d'); cc.imageSmoothingQuality = 'high'; cc.drawImage(cur, 0, 0, c.width, c.height); cur = c; k *= 2; }
      const s = mk(cur.width, cur.height), sc = s.getContext('2d'); sc.filter = `blur(${(0.9 + blur * 1.2).toFixed(2)}px)`; sc.drawImage(cur, 0, 0); sc.filter = 'none';
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(s, 0, 0, W, H);
      const footY = cam.pr([st.look[0], 0, st.look[2]]); const yB = footY ? clamp(footY[1], H * 0.45, H * 0.98) : H * 0.8, yA = yB - H * (0.22 + 0.1 * (1 - blur));
      const tc = this.tmpc; tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, W, H); tc.drawImage(this.bg, 0, 0);
      const g = tc.createLinearGradient(0, yA, 0, yB); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      tc.globalCompositeOperation = 'destination-in'; tc.fillStyle = g; tc.fillRect(0, 0, W, H); tc.globalCompositeOperation = 'source-over';
      ctx.drawImage(this.tmp, 0, 0);
    } else ctx.drawImage(this.bg, 0, 0);
    for (const it of near) it.draw(ctx, cam);
    this.drawFx(ctx, cam, t);
    this.post(ctx, t);
    return this.cv;
  }
  // ---- langit ----
  drawSky(c, cam, t) {
    const W = this.W, H = this.H, sk = this.S.sky, top = hex(sk.top), mid = hex(sk.mid), hor = hex(sk.hor);
    const g = c.createLinearGradient(0, 0, 0, H);
    for (let i = 0; i <= 16; i++) {
      const y = H * i / 16, e = Math.atan((H / 2 - y) / cam.F) + cam.pitch, k = clamp(e / 0.9, 0, 1);
      const col = k < 0.3 ? mix(hor, mid, smooth(k / 0.3)) : mix(mid, top, smooth((k - 0.3) / 0.7));
      g.addColorStop(i / 16, rgb(col));
    }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // matahari / cahaya senja
    const sd = V.norm(sk.sun || [0.35, 0.1, -0.9]), sp = cam.pr(V.add(cam.p, V.mul(sd, 900)));
    if (sp) {
      const r = W * 0.95, rg = c.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], r);
      if (sk.glow) { const G = sk.glow; rg.addColorStop(0, `rgba(${G[0]},${G[1]},${G[2]},0.55)`); rg.addColorStop(0.15, `rgba(${G[0]},${G[1]},${G[2]},0.28)`); rg.addColorStop(0.5, `rgba(${G[0]},${G[1]},${G[2]},0.07)`); rg.addColorStop(1, `rgba(${G[0]},${G[1]},${G[2]},0)`); } else { rg.addColorStop(0, 'rgba(255,214,150,0.85)'); rg.addColorStop(0.12, 'rgba(255,170,130,0.55)'); rg.addColorStop(0.5, 'rgba(240,130,170,0.18)'); rg.addColorStop(1, 'rgba(240,130,170,0)'); }
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,240,200,0.9)'; c.beginPath(); c.arc(sp[0], sp[1], cam.F * 0.045, 0, 7); c.fill();
    }
    // awan lembut
    const r = rng(11);
    for (let i = 0; i < 16; i++) {
      const az = (r() * 2 - 1) * 1.4 + t * 0.003, el = 0.05 + r() * 0.5, sz = 0.04 + r() * 0.09, a = 0.18 + r() * 0.22;
      const dir = [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)], p = cam.pr(V.add(cam.p, V.mul(dir, 900)));
      if (!p) continue; const R = sz * cam.F;
      const warm = el < 0.2; c.fillStyle = sk.cloud ? `rgba(${sk.cloud[0]},${sk.cloud[1]},${sk.cloud[2]},${a * 1.3})` : warm ? `rgba(255,190,190,${a})` : `rgba(206,170,236,${a})`;
      for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(p[0] + (j - 1.5) * R * 0.7, p[1] - Math.abs(j - 1.5) * R * 0.12, R * (0.8 - Math.abs(j - 1.5) * 0.12), R * 0.26, 0, 0, 7); c.fill(); }
    }
  }
  drawHills(c, cam) {
    for (const h of this.world.hills) {
      const col = this.fogCol(hex(h.col), h.d || 300);
      const pts = []; const n = 14;
      for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; const hh = h.h * (1 - u * u) * (0.8 + 0.2 * Math.sin(i * 1.7 + h.seed || 0)); pts.push([h.x + u * h.w / 2, hh, h.z]); }
      const pp = pts.map(p => cam.pr(p)).filter(Boolean); if (pp.length < 3) continue;
      const base = cam.pr([h.x, 0, h.z]); const by = base ? base[1] + 40 : this.H;
      c.fillStyle = rgb(col); c.beginPath(); c.moveTo(pp[0][0], by); for (const q of pp) c.lineTo(q[0], q[1]); c.lineTo(pp[pp.length - 1][0], by); c.closePath(); c.fill();
    }
  }
  // ---- tanah ----
  drawGround(c, cam, t) {
    const W = this.W, H = this.H, G = this.world.cfg.ground, near = hex(G.near), mid = hex(G.mid);
    const hy = cam.horizon, fogc = this.fog;
    const gy0 = clamp(hy, -50, H), g = c.createLinearGradient(0, gy0, 0, H);
    g.addColorStop(0, rgb(mix(mid, fogc, 0.75))); g.addColorStop(0.18, rgb(mix(mid, fogc, 0.35))); g.addColorStop(0.55, rgb(mid)); g.addColorStop(1, rgb(near));
    c.fillStyle = g; c.fillRect(0, gy0, W, H - gy0);
    const poly = (pts, col, alpha, y = 0) => { const pp = cam.poly(pts.map(p => [p[0], y, p[1]])); if (pp.length < 3) return false; c.fillStyle = col; c.globalAlpha = alpha; c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath(); c.fill(); c.globalAlpha = 1; return pp; };
    for (const z of this.world.zones) {
      const x0 = z.x - z.w / 2, x1 = z.x + z.w / 2, z0 = z.z - z.d / 2, z1 = z.z + z.d / 2, pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], pp = cam.poly(pts.map(p => [p[0], z.y, p[1]]));
      if (pp.length < 3) continue;
      const ys = pp.map(p => p[1]), gz = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); const dmin = Math.min(...pp.map(p => p[2])), dmax = Math.max(...pp.map(p => p[2]));
      gz.addColorStop(0, rgb(this.fogCol(z.col, dmax))); gz.addColorStop(1, rgb(this.fogCol(z.col, dmin)));
      c.fillStyle = gz; c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath(); c.fill();
      if (z.water) { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = Math.max(1.5, cam.F / 400); const r = rng(3); for (let i = 0; i < 70; i++) { const wx = lerp(x0, x1, r()), wz = lerp(z0, z1, r()), a = cam.pr([wx, 0.01, wz]); if (!a) continue; const L = 0.9 * cam.F / a[2]; c.beginPath(); c.ellipse(a[0] + Math.sin(t * 0.8 + i) * 4, a[1], L, L * 0.08, 0, 0, Math.PI); c.stroke(); } }
    }
    // totol lembut pada rumput / tanah
    for (const p of this.world.patches) {
      const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; pts.push([p.x + Math.cos(a) * p.rx, p.z + Math.sin(a) * p.rz]); }
      const dc = cam.cs([p.x, 0, p.z])[2]; if (dc < 0.3 || dc > 130) continue;
      poly(pts, rgb(this.fogCol(p.col, dc)), p.a, 0.006);
    }
  }
  // ---- kumpulkan objek untuk diurutkan ----
  collect(cam, t, cs) {
    const items = [], self = this;
    for (const p of this.world.prims) {
      if (p.vis && (t < p.vis[0] || t >= p.vis[1])) continue;
      const d = cam.cs([p.x, p.y + (p.h || p.r || 0) * 0.5, p.z])[2]; if (d < 0.2 || d > 260) continue;
      items.push({ d: d - (p.dbias || 0), p, draw: (c, cam) => self.drawPrim(c, cam, p, t) });
    }
    this.chars.forEach((ch, i) => {
      const s = cs[i]; if (!s.vis) return; const d = cam.cs([s.x, 1, s.z])[2]; if (d < 0.3) return;
      items.push({ d, ch, draw: (c, cam) => ch.draw(c, cam, s, self, t) });
      if (s.halo) items.push({ d: d + 0.02, ch, draw: (c, cam) => self.drawHalo(c, cam, s) });
    });
    return items;
  }
  drawHalo(c, cam, s) {
    const h = s.halo, p = cam.pr([s.x, 1.0 + (h.y || 0), s.z]); if (!p) return; const R = h.r * cam.F / p[2], g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], R);
    g.addColorStop(0, rgb(h.col, h.a * s.haloK)); g.addColorStop(0.7, rgb(h.col, h.a * 0.5 * s.haloK)); g.addColorStop(1, rgb(h.col, 0));
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], R, 0, 7); c.fill(); c.restore();
  }
  // ---- gambar primitif ----
  shade(col, n, d, em) {
    if (em) return col;
    const k = clamp(V.dot(n, KEY), 0, 1), up = n[1] > 0.6 ? 0.18 : 0;
    const shadow = [col[0] * 0.52 + 36, col[1] * 0.46 + 24, col[2] * 0.66 + 62], lit = [Math.min(255, col[0] * 1.05 + 6), Math.min(255, col[1] * 1.04 + 5), Math.min(255, col[2] * 1.02 + 6)];
    return this.fogCol(mix(shadow, lit, clamp(0.12 + k * 0.95 + up, 0, 1)), d);
  }
  edge(c, cam, d, a = 0.55) { c.strokeStyle = `rgba(28,16,52,${a})`; c.lineWidth = Math.max(1.3, 0.016 * cam.F / d); c.lineJoin = 'round'; }
  drawPrim(c, cam, p, t) {
    const d = cam.cs([p.x, p.y + (p.h || 0) / 2, p.z])[2];
    if (p.k === 'box') {
      const bv = boxVerts(p), col = hex(p.col), faces = [];
      for (const [idx, n] of BOXF) {
        const nw = bv.rot(n), fc = idx.reduce((a, i) => V.add(a, bv.v[i]), [0, 0, 0]).map(x => x / 4);
        if (V.dot(nw, V.sub(cam.p, fc)) <= 0) continue; faces.push({ idx, nw, fc, dd: cam.cs(fc)[2] });
      }
      faces.sort((a, b) => b.dd - a.dd);
      for (const f of faces) {
        const pp = cam.poly(f.idx.map(i => bv.v[i])); if (pp.length < 3) continue;
        let fc = this.shade(p.top && f.nw[1] > 0.6 ? hex(p.top) : p.side && Math.abs(f.nw[1]) < 0.5 && f.nw[0] * KEY[0] + f.nw[2] * KEY[2] < 0.1 ? hex(p.side) : col, f.nw, f.dd, p.em);
        c.fillStyle = rgb(fc); c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath(); c.fill();
        if (p.edge) { this.edge(c, cam, f.dd, p.edgeA ?? 0.5); c.stroke(); }
      }
      if (p.em) { const pc = cam.pr([p.x, p.y + p.h / 2, p.z]); if (pc) { c.save(); c.globalCompositeOperation = 'screen'; c.shadowColor = p.col; c.shadowBlur = Math.max(6, 0.5 * cam.F / pc[2]); c.fillStyle = 'rgba(0,0,0,0.01)'; for (const f of faces.slice(-2)) { const pp = cam.poly(f.idx.map(i => bv.v[i])); if (pp.length > 2) { c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath(); c.fillStyle = rgb(hex(p.col), 0.35); c.fill(); } } c.restore(); } }
    } else if (p.k === 'cyl' || p.k === 'cone') {
      const col = hex(p.col), n = p.seg, r1 = p.k === 'cone' ? 0.001 : (p.r2 ?? p.r), r0 = p.r, quads = [];
      for (let i = 0; i < n; i++) {
        const ao = (p.rot || 0) * Math.PI / 180, a0 = i / n * 6.2832 + ao, a1 = (i + 1) / n * 6.2832 + ao, am = (a0 + a1) / 2, nm = [Math.cos(am), 0.15, Math.sin(am)];
        const P = [[p.x + Math.cos(a0) * r0, p.y, p.z + Math.sin(a0) * r0], [p.x + Math.cos(a1) * r0, p.y, p.z + Math.sin(a1) * r0], [p.x + Math.cos(a1) * r1, p.y + p.h, p.z + Math.sin(a1) * r1], [p.x + Math.cos(a0) * r1, p.y + p.h, p.z + Math.sin(a0) * r1]];
        const fc = [(P[0][0] + P[2][0]) / 2, p.y + p.h / 2, (P[0][2] + P[2][2]) / 2];
        if (V.dot([nm[0], 0, nm[2]], V.sub(cam.p, fc)) <= 0) continue; quads.push({ P, nm, dd: cam.cs(fc)[2] });
      }
      quads.sort((a, b) => b.dd - a.dd);
      for (const q of quads) { const pp = cam.poly(q.P); if (pp.length < 3) continue; c.fillStyle = rgb(this.shade(col, q.nm, q.dd, p.em)); c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath(); c.fill(); c.strokeStyle = rgb(this.shade(col, q.nm, q.dd, p.em)); c.lineWidth = 1; c.stroke(); }
      if (p.k === 'cyl' && cam.p[1] > p.y + p.h) { const cap = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + (p.rot || 0) * Math.PI / 180; cap.push([p.x + Math.cos(a) * r1, p.y + p.h, p.z + Math.sin(a) * r1]); } const pp = cam.poly(cap); if (pp.length > 2) { c.fillStyle = rgb(this.shade(hex(p.top || p.col), [0, 1, 0], d, p.em)); c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath(); c.fill(); if (p.edge) { this.edge(c, cam, d); c.stroke(); } } }
      if (p.edge) { // outline siluet
        const L = []; const sx = cam.pr([p.x, p.y, p.z]); const pb = [], pt = [];
        for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = cam.pr([p.x + Math.cos(a) * r0, p.y, p.z + Math.sin(a) * r0]), tt = cam.pr([p.x + Math.cos(a) * r1, p.y + p.h, p.z + Math.sin(a) * r1]); if (b && tt) { pb.push(b); pt.push(tt); } }
        if (pb.length > 3) { const xs = pb.map(q => q[0]).concat(pt.map(q => q[0])); const iL = pb.reduce((m, q, i) => q[0] < pb[m][0] ? i : m, 0), iR = pb.reduce((m, q, i) => q[0] > pb[m][0] ? i : m, 0); const jL = pt.reduce((m, q, i) => q[0] < pt[m][0] ? i : m, 0), jR = pt.reduce((m, q, i) => q[0] > pt[m][0] ? i : m, 0); this.edge(c, cam, d, 0.5); c.beginPath(); c.moveTo(pb[iL][0], pb[iL][1]); c.lineTo(pt[jL][0], pt[jL][1]); c.moveTo(pb[iR][0], pb[iR][1]); c.lineTo(pt[jR][0], pt[jR][1]); c.stroke(); }
      }
    } else if (p.k === 'sph') {
      const pc = cam.pr([p.x, p.y, p.z]); if (!pc) return; const R = (p.rx ? p.rx : p.r) * cam.F / pc[2], Ry = (p.ry ? p.ry : p.r) * cam.F / pc[2];
      const col = hex(p.col), lit = this.fogCol(mix(col, [255, 255, 200], 0.28), pc[2]), dk = this.fogCol(mul3(mix(col, [60, 30, 110], 0.38), 0.85), pc[2]);
      const g = c.createRadialGradient(pc[0] + R * 0.28, pc[1] - Ry * 0.34, R * 0.1, pc[0], pc[1], R * 1.05); g.addColorStop(0, rgb(lit)); g.addColorStop(0.55, rgb(this.fogCol(col, pc[2]))); g.addColorStop(1, rgb(dk));
      c.fillStyle = g; c.beginPath(); c.ellipse(pc[0], pc[1], R, Ry, 0, 0, 7); c.fill();
      if (p.edge) { c.strokeStyle = rgb(mul3(dk, 0.55), 0.7); c.lineWidth = Math.max(1.4, 0.014 * cam.F / pc[2]); c.stroke(); }
      if (p.em) { c.save(); c.globalCompositeOperation = 'screen'; const gg = c.createRadialGradient(pc[0], pc[1], 0, pc[0], pc[1], R * 3.4); gg.addColorStop(0, rgb(col, 0.55)); gg.addColorStop(1, rgb(col, 0)); c.fillStyle = gg; c.beginPath(); c.arc(pc[0], pc[1], R * 3.4, 0, 7); c.fill(); c.restore(); }
    } else if (p.k === 'flame') {
      const pc = cam.pr([p.x, p.y, p.z]); if (!pc) return; const s = (p.s || 1) * cam.F / pc[2], fl = 1 + 0.18 * Math.sin(t * 11 + p.x * 3) + 0.1 * Math.sin(t * 17 + p.z);
      c.save(); c.globalCompositeOperation = 'screen'; const gg = c.createRadialGradient(pc[0], pc[1] - 0.3 * s, 0, pc[0], pc[1] - 0.3 * s, 1.8 * s); gg.addColorStop(0, 'rgba(255,170,60,0.55)'); gg.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = gg; c.beginPath(); c.arc(pc[0], pc[1] - 0.3 * s, 1.8 * s, 0, 7); c.fill(); c.restore();
      const fp = (w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(pc[0] - w * s, pc[1]); c.quadraticCurveTo(pc[0] - w * s * 1.1, pc[1] - h * s * 0.55 * fl, pc[0] + Math.sin(t * 7 + p.x) * 0.05 * s, pc[1] - h * s * fl); c.quadraticCurveTo(pc[0] + w * s * 1.1, pc[1] - h * s * 0.55 * fl, pc[0] + w * s, pc[1]); c.closePath(); c.fill(); };
      c.strokeStyle = 'rgba(40,16,40,.6)'; c.lineWidth = Math.max(1.5, 0.014 * s); fp(0.3, 0.95, '#ff7a1c'); c.stroke(); fp(0.18, 0.6, '#ffd24a'); fp(0.08, 0.3, '#fff3b0');
    } else if (p.k === 'palm') {
      const s = p.s || 1, H = p.h * s, sd = p.seed || 1, lx = (p.lean || 0.3) * s, top = [p.x + lx * Math.cos(sd), p.y + H, p.z + lx * Math.sin(sd)];
      const b = cam.pr([p.x, p.y, p.z]), tp = cam.pr(top); if (!b || !tp) return;
      const w0 = 0.34 * s * cam.F / b[2], w1 = 0.22 * s * cam.F / tp[2], tcol = this.fogCol(hex('#8a6244'), d), tdk = this.fogCol(hex('#5f4230'), d);
      const tg = c.createLinearGradient(b[0] - w0, 0, b[0] + w0, 0); tg.addColorStop(0, rgb(tcol)); tg.addColorStop(1, rgb(tdk));
      c.fillStyle = tg; c.beginPath(); c.moveTo(b[0] - w0, b[1]); c.lineTo(tp[0] - w1, tp[1]); c.lineTo(tp[0] + w1, tp[1]); c.lineTo(b[0] + w0, b[1]); c.closePath(); c.fill(); this.edge(c, cam, d, 0.5); c.stroke();
      c.strokeStyle = 'rgba(40,24,30,.45)'; c.lineWidth = Math.max(1, 0.012 * cam.F / d); for (let i = 1; i < 9; i++) { const u = i / 9, x = lerp(b[0], tp[0], u), y = lerp(b[1], tp[1], u), w = lerp(w0, w1, u); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * 0.35, x + w, y); c.stroke(); }
      const fr = [], n = 10;
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.2832 + sd * 0.7 + Math.sin(t * 0.9 + i + sd) * 0.04, len = (2.7 + (i % 3) * 0.35) * s, arch = (1.0 + (i % 2) * 0.4) * s, drop = (1.9 + (i % 3) * 0.3) * s;
        const L = [], Rr = []; const px = -Math.sin(a), pz = Math.cos(a);
        for (let k = 0; k <= 6; k++) { const u = k / 6, hw = 0.42 * s * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)), 0.7) * (1 - 0.35 * u); const cx = top[0] + Math.cos(a) * len * u, cz = top[2] + Math.sin(a) * len * u, cy = top[1] + arch * Math.sin(u * 2.3) * 0.9 - drop * u * u * 0.9 + 0.15; L.push([cx + px * hw, cy, cz + pz * hw]); Rr.push([cx - px * hw, cy, cz - pz * hw]); }
        const pts = L.concat(Rr.reverse()), pp = pts.map(q => cam.pr(q)); if (pp.some(q => !q)) continue; fr.push({ pp, d: cam.cs([top[0] + Math.cos(a) * len, top[1], top[2] + Math.sin(a) * len])[2], a });
      }
      fr.sort((x, y) => y.d - x.d);
      for (const f of fr) {
        const col = this.fogCol(mix(hex('#3f9a38'), hex('#8fd44a'), 0.5 * Math.max(0, Math.sin(f.a + 1))), f.d), dk = this.fogCol(hex('#2c7a34'), f.d);
        c.beginPath(); c.moveTo(f.pp[0][0], f.pp[0][1]); for (let i = 1; i < f.pp.length; i++) c.lineTo(f.pp[i][0], f.pp[i][1]); c.closePath(); c.fillStyle = rgb(col); c.fill(); c.strokeStyle = rgb(mul3(dk, 0.55)); c.lineWidth = Math.max(1.3, 0.014 * cam.F / d); c.lineJoin = 'round'; c.stroke();
        const m = f.pp.length / 2; c.beginPath(); c.moveTo(f.pp[0][0], f.pp[0][1]); for (let i = 1; i < m; i++) c.lineTo((f.pp[i][0] + f.pp[f.pp.length - 1 - i][0]) / 2, (f.pp[i][1] + f.pp[f.pp.length - 1 - i][1]) / 2); c.strokeStyle = rgb(dk, 0.8); c.lineWidth = Math.max(1, 0.008 * cam.F / d); c.stroke();
      }
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + sd, q = cam.pr([top[0] + Math.cos(a) * 0.35 * s, top[1] - 0.35 * s, top[2] + Math.sin(a) * 0.35 * s]); if (!q) continue; const r = 0.2 * s * cam.F / q[2]; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fillStyle = rgb(this.fogCol(hex(i % 2 ? '#e8602c' : '#c94a20'), q[2])); c.fill(); c.strokeStyle = 'rgba(60,20,20,.7)'; c.lineWidth = Math.max(1, 0.01 * cam.F / q[2]); c.stroke(); }
    } else if (p.k === 'beam') {
      const a = p.f(t); if (a <= 0.01) return; const b = cam.pr([p.x, p.y, p.z]), tp = cam.pr([p.x, p.y + p.h, p.z]); if (!b || !tp) return; const w0 = p.r * cam.F / b[2], w1 = p.r * 0.8 * cam.F / tp[2];
      const g = c.createLinearGradient(0, b[1], 0, tp[1]); const cc = hex(p.col); g.addColorStop(0, rgb(cc, 0.8 * a)); g.addColorStop(0.5, rgb(cc, 0.35 * a)); g.addColorStop(1, rgb(cc, 0));
      c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.moveTo(b[0] - w0, b[1]); c.lineTo(tp[0] - w1, tp[1]); c.lineTo(tp[0] + w1, tp[1]); c.lineTo(b[0] + w0, b[1]); c.closePath(); c.fill();
      const g2 = c.createLinearGradient(0, b[1], 0, tp[1]); g2.addColorStop(0, `rgba(255,255,255,${0.7 * a})`); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.beginPath(); c.moveTo(b[0] - w0 * 0.35, b[1]); c.lineTo(tp[0] - w1 * 0.3, tp[1]); c.lineTo(tp[0] + w1 * 0.3, tp[1]); c.lineTo(b[0] + w0 * 0.35, b[1]); c.closePath(); c.fill(); c.restore();
    } else if (p.k === 'sign') {
      const txt = typeof p.text === 'function' ? p.text(t) : p.text; if (!txt) return;
      const a = p.f ? p.f(t) : 1; if (a <= 0.01) return;
      const pc = cam.pr([p.x, p.y + (p.bob ? Math.sin(t * p.bob + p.x) * 0.1 : 0), p.z]); if (!pc) return;
      const hp = (p.s || 0.6) * cam.F / pc[2] * Math.min(1.12, a), fnt = `800 ${hp * 0.62}px "Segoe UI", "Trebuchet MS", Arial, sans-serif`;
      c.save(); c.translate(pc[0], pc[1]); c.rotate(p.rot || 0); c.font = fnt; const w = c.measureText(txt).width + hp * 0.75, h = hp;
      c.fillStyle = 'rgba(30,16,50,0.22)'; c.beginPath(); c.roundRect(-w / 2 + hp * 0.05, -h / 2 + hp * 0.09, w, h, hp * 0.28); c.fill();
      c.fillStyle = p.bg || '#fff6d8'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, hp * 0.28); c.fill();
      c.lineWidth = Math.max(2, hp * 0.07); c.strokeStyle = 'rgba(28,16,52,0.9)'; c.lineJoin = 'round'; c.stroke();
      c.fillStyle = p.fg || '#2a1a40'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, hp * 0.03); c.restore();
    } else if (p.k === 'chart') {
      const pc = cam.pr([p.x, p.y, p.z]); if (!pc) return; const k = cam.F / pc[2], W = p.w * k, H = p.h * k, prog = p.f ? clamp(p.f(t), 0, 1) : 1;
      c.save(); c.translate(pc[0], pc[1]);
      c.fillStyle = 'rgba(30,16,50,0.22)'; c.beginPath(); c.roundRect(-W / 2 + H * 0.03, -H / 2 + H * 0.05, W, H, H * 0.07); c.fill();
      c.fillStyle = p.bg || '#fff6d8'; c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, H * 0.07); c.fill(); c.lineWidth = Math.max(2, H * 0.03); c.strokeStyle = 'rgba(28,16,52,0.9)'; c.stroke();
      const x0 = -W / 2 + W * 0.1, x1 = W / 2 - W * 0.1, y0 = H / 2 - H * 0.14, y1 = -H / 2 + H * 0.16;
      c.strokeStyle = 'rgba(60,40,90,0.25)'; c.lineWidth = Math.max(1, H * 0.01); for (let i = 0; i <= 3; i++) { const yy = lerp(y0, y1, i / 3); c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke(); }
      const pts = p.pts, n = pts.length - 1, u = prog * n; c.lineCap = 'round'; c.lineJoin = 'round';
      const P = (i) => [lerp(x0, x1, i / n), lerp(y0, y1, pts[i])]; let last = P(0);
      c.beginPath(); c.moveTo(last[0], last[1]);
      for (let i = 1; i <= n; i++) { if (u >= i) { last = P(i); c.lineTo(last[0], last[1]); } else if (u > i - 1) { const a = P(i - 1), b = P(i), f = u - (i - 1); last = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; c.lineTo(last[0], last[1]); break; } else break; }
      c.lineWidth = Math.max(3, H * 0.055); c.strokeStyle = p.col || '#e03a3a'; c.stroke();
      if (prog > 0.02) { c.beginPath(); c.arc(last[0], last[1], H * 0.06, 0, 7); c.fillStyle = p.col || '#e03a3a'; c.fill(); c.lineWidth = Math.max(2, H * 0.02); c.strokeStyle = '#fff'; c.stroke(); }
      c.restore();
    } else if (p.k === 'rings') {
      const a = p.f ? p.f(t) : 1, col = hex(p.col); c.save();
      const ring = (r, w, al) => { const pts = []; for (let i = 0; i < 48; i++) { const an = i / 48 * 6.2832; pts.push([p.x + Math.cos(an) * r, p.y, p.z + Math.sin(an) * r]); } const pp = cam.poly(pts); if (pp.length < 3) return; c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath(); c.lineWidth = w * cam.F / d; c.strokeStyle = rgb(col, al); c.stroke(); };
      c.lineJoin = 'round'; c.shadowColor = rgb(col); c.shadowBlur = 0.35 * cam.F / d * (0.6 + 0.4 * a);
      for (const [r, w] of p.rings) { ring(r, w * 1.6, 0.35 * a); }
      c.shadowBlur = 0; for (const [r, w] of p.rings) { ring(r, w, 0.55 + 0.45 * a); ring(r, w * 0.35, 0.9); }
      c.restore();
    }
  }
  // ---- bayangan di tanah ----
  shadowPts(p) {
    const pts = [];
    if (p.k === 'box') { const bv = boxVerts(p); bv.v.forEach(v => pts.push(v)); }
    else if (p.k === 'cyl' || p.k === 'cone') { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; pts.push([p.x + Math.cos(a) * p.r, p.y, p.z + Math.sin(a) * p.r]); pts.push([p.x + Math.cos(a) * (p.k === 'cone' ? 0 : p.r), p.y + p.h, p.z + Math.sin(a) * (p.k === 'cone' ? 0 : p.r)]); } }
    else if (p.k === 'palm') { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; pts.push([p.x + Math.cos(a) * 2.2 * (p.s || 1), p.y + p.h * (p.s || 1), p.z + Math.sin(a) * 2.2 * (p.s || 1)]); } pts.push([p.x, p.y, p.z]); }
    else if (p.k === 'sph') { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; pts.push([p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r * 0.6, p.z + Math.sin(a) * p.r]); } }
    return pts;
  }
  hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (pts.length < 3) return pts; const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    lo.pop(); up.pop(); return lo.concat(up);
  }
  drawShadows(c, cam, items, cs) {
    const sc = hex(this.S.shadowCol || '#3a1e70'), A = this.S.shadowA ?? 0.34;
    c.save(); c.fillStyle = rgb(sc, A);
    for (const it of items) {
      if (it.ch || !it.p || it.p.noShadow || it.p.k === 'flame' || it.p.k === 'beam' || it.p.k === 'rings') continue; const p = it.p; if (it.d > 70) continue;
      const pts = this.shadowPts(p); if (!pts.length) continue;
      const gp = []; for (const v of pts) { const k = v[1] / -SHD[1]; gp.push([v[0] + SHD[0] * k, v[2] + SHD[2] * k]); gp.push([v[0], v[2]]); }
      const hp = this.hull(gp), pp = cam.poly(hp.map(q => [q[0], 0.012, q[1]])); if (pp.length < 3) continue;
      c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath(); c.fill();
    }
    cs.forEach((s, i) => {
      if (!s.vis || s.noShadow) return; const H = this.chars[i].height; const k = [s.x, s.z]; const L = 1.5 * H;
      const w = 0.32 * H * s.scale; const dx = SHD[0] / Math.hypot(SHD[0], SHD[2]), dz = SHD[2] / Math.hypot(SHD[0], SHD[2]); const nx = -dz, nz = dx;
      const body = [[k[0] + nx * w * 0.6, k[1] + nz * w * 0.6], [k[0] - nx * w * 0.6, k[1] - nz * w * 0.6], [k[0] + dx * L * 0.75 - nx * w * 0.55, k[1] + dz * L * 0.75 - nz * w * 0.55], [k[0] + dx * L * 0.75 + nx * w * 0.55, k[1] + dz * L * 0.75 + nz * w * 0.55]];
      const pp = cam.poly(body.map(q => [q[0], 0.012, q[1]])); if (pp.length > 2) { c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let j = 1; j < pp.length; j++) c.lineTo(pp[j][0], pp[j][1]); c.closePath(); c.fill(); }
      const hc = [k[0] + dx * L * 0.95, k[1] + dz * L * 0.95], hs = []; for (let j = 0; j < 14; j++) { const a = j / 14 * 6.2832; hs.push([hc[0] + Math.cos(a) * 0.3 * H * s.scale, 0.012, hc[1] + Math.sin(a) * 0.3 * H * s.scale]); }
      const hp = cam.poly(hs); if (hp.length > 2) { c.beginPath(); c.moveTo(hp[0][0], hp[0][1]); for (let j = 1; j < hp.length; j++) c.lineTo(hp[j][0], hp[j][1]); c.closePath(); c.fill(); }
    });
    c.restore();
  }
  // ---- partikel & efek layar ----
  drawFx(c, cam, t) {
    for (const e of (this.S.fx || [])) {
      if (t < e.t0 || t > e.t1) continue;
      const fade = Math.min(1, (t - e.t0) / (e.fi ?? 0.8), (e.t1 - t) / (e.fo ?? 0.8));
      if (e.type === 'dots') {                      // bara api / kunang-kunang / debu bercahaya
        const r = rng(e.seed || 1); c.save(); c.globalCompositeOperation = 'screen';
        for (let i = 0; i < e.n; i++) {
          const bx = lerp(e.x0, e.x1, r()), bz = lerp(e.z0, e.z1, r()), sp = (0.15 + r() * 0.35) * (e.speed || 1), ph = r() * 20, by = r() * (e.h || 5);
          const y = ((by + t * sp) % (e.h || 5)), x = bx + Math.sin(t * 0.7 + ph) * 0.6, z = bz + Math.cos(t * 0.5 + ph) * 0.4 + (e.drift || 0) * t * 0.1 % 3;
          const p = cam.pr([x, (e.y0 || 0) + y, z]); if (!p) continue; const R = (e.size || 0.05) * (0.6 + r() * 0.8) * cam.F / p[2]; const tw = 0.6 + 0.4 * Math.sin(t * 3 + ph);
          const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], R * 3); g.addColorStop(0, rgb(hex(e.col), 0.95 * fade * tw)); g.addColorStop(1, rgb(hex(e.col), 0)); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], R * 3, 0, 7); c.fill();
        } c.restore();
      } else if (e.type === 'burst') {                // kembang api / percikan
        const r = rng(e.seed || 2); const u = (t - e.t0); c.save(); c.globalCompositeOperation = 'screen';
        for (let i = 0; i < e.n; i++) {
          const a = r() * 6.2832, b = (r() - 0.5) * 3.1, v = (0.5 + r() * 0.8) * e.v, g = 4;
          const x = e.x + Math.cos(a) * Math.cos(b) * v * u, y = e.y + Math.sin(b) * v * u - 0.5 * g * u * u * (e.grav ?? 0.15), z = e.z + Math.sin(a) * Math.cos(b) * v * u;
          const p = cam.pr([x, y, z]); if (!p) continue; const life = clamp(1 - u / (e.t1 - e.t0), 0, 1), R = (e.size || 0.09) * cam.F / p[2] * (0.4 + life);
          const col = e.cols ? hex(e.cols[i % e.cols.length]) : hex(e.col); const gg = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], R * 3); gg.addColorStop(0, rgb(col, life)); gg.addColorStop(1, rgb(col, 0)); c.fillStyle = gg; c.beginPath(); c.arc(p[0], p[1], R * 3, 0, 7); c.fill();
        } c.restore();
      } else if (e.type === 'shots') {
        c.save(); c.globalCompositeOperation = 'lighter'; const r = rng(e.seed || 4), fl = 0.11;
        for (let i = 0; i < Math.floor((e.t1 - e.t0) * e.rate); i++) {
          const ti = e.t0 + i / e.rate, u = (t - ti) / fl; if (u < 0 || u > 1) continue;
          const to = [e.to[0] + (r() - 0.5) * (e.spread || 0.5), e.to[1] + (r() - 0.5) * (e.spread || 0.5), e.to[2] + (r() - 0.5) * 0.3];
          const a = [lerp(e.from[0], to[0], Math.max(0, u - 0.35)), lerp(e.from[1], to[1], Math.max(0, u - 0.35)), lerp(e.from[2], to[2], Math.max(0, u - 0.35))], b = [lerp(e.from[0], to[0], u), lerp(e.from[1], to[1], u), lerp(e.from[2], to[2], u)];
          const pa = cam.pr(a), pb = cam.pr(b); if (!pa || !pb) continue; c.strokeStyle = e.col || 'rgba(255,230,120,0.95)'; c.lineWidth = Math.max(2, 0.05 * cam.F / pb[2]); c.lineCap = 'round'; c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke();
        } c.restore();
      } else if (e.type === 'rocket') {
        const u = clamp((t - e.t0) / (e.t1 - e.t0), 0, 1); c.save();
        for (let k = 0; k < 14; k++) { const uu = u - k * 0.018; if (uu < 0) break; const p = [lerp(e.from[0], e.to[0], uu), lerp(e.from[1], e.to[1], uu) + Math.sin(uu * Math.PI) * (e.arc || 0.6), lerp(e.from[2], e.to[2], uu)], q = cam.pr(p); if (!q) continue; const R = (0.2 + k * 0.045) * cam.F / q[2]; c.fillStyle = `rgba(235,235,245,${0.55 * (1 - k / 14)})`; c.beginPath(); c.arc(q[0], q[1], R, 0, 7); c.fill(); }
        const p = [lerp(e.from[0], e.to[0], u), lerp(e.from[1], e.to[1], u) + Math.sin(u * Math.PI) * (e.arc || 0.6), lerp(e.from[2], e.to[2], u)], q = cam.pr(p);
        if (q) { c.globalCompositeOperation = 'lighter'; const R = 0.35 * cam.F / q[2], g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], R * 2.5); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.4, 'rgba(255,150,50,.8)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], R * 2.5, 0, 7); c.fill(); }
        c.restore();
      } else if (e.type === 'boom') {
        const u = clamp((t - e.t0) / (e.t1 - e.t0), 0, 1), q = cam.pr([e.x, e.y, e.z]); if (!q) continue; const R = e.size * (0.25 + 0.75 * (1 - (1 - u) * (1 - u))) * cam.F / q[2];
        c.save(); c.globalAlpha = Math.min(1, (1 - u) * 1.6); const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], R); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.3, '#ffc83a'); g.addColorStop(0.65, '#f0602a'); g.addColorStop(1, 'rgba(70,30,60,0.0)'); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], R, 0, 7); c.fill();
        c.strokeStyle = 'rgba(40,20,50,.8)'; c.lineWidth = Math.max(2, 0.02 * R); c.beginPath(); c.arc(q[0], q[1], R * 0.86, 0, 7); c.stroke();
        c.globalCompositeOperation = 'screen'; c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; c.lineWidth = R * 0.05; c.beginPath(); c.arc(q[0], q[1], R * (0.6 + u * 0.9), 0, 7); c.stroke();
        const r2 = rng(e.seed || 9); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = r2() * 6.2832, v = (0.6 + r2()) * R * 1.3 * u, px = q[0] + Math.cos(a) * v, py = q[1] + Math.sin(a) * v + u * u * R * 0.6; c.fillStyle = 'rgba(255,190,70,.9)'; c.beginPath(); c.arc(px, py, Math.max(2, R * 0.05 * (1 - u)), 0, 7); c.fill(); }
        c.restore();
      } else if (e.type === 'flash') {
        const k = Math.max(0, 1 - (t - e.t0) / (e.t1 - e.t0)); c.fillStyle = rgb(hex(e.col), k * (e.a ?? 0.9)); c.fillRect(0, 0, this.W, this.H);
      }
    }
  }
  post(c, t) {
    const W = this.W, H = this.H, S = this.S;
    c.save(); c.globalCompositeOperation = 'soft-light'; const g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, 'rgba(120,70,190,0.35)'); g0.addColorStop(1, 'rgba(255,150,90,0.18)'); c.fillStyle = g0; c.fillRect(0, 0, W, H); c.restore();
    const g = c.createRadialGradient(W / 2, H * 0.5, H * 0.35, W / 2, H * 0.5, H * 0.78); g.addColorStop(0, 'rgba(25,10,50,0)'); g.addColorStop(1, 'rgba(25,10,50,0.42)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const fin = S.fadeIn ?? 0.5, fout = S.fadeOut ?? 0.8; const a = Math.max(0, 1 - t / fin, 1 - (S.duration - t) / fout); if (a > 0) { c.fillStyle = `rgba(14,6,28,${Math.min(1, a)})`; c.fillRect(0, 0, W, H); }
  }
}
