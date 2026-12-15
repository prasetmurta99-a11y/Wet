// ============ Karakter 2D beroutline tebal (kepala besar, badan tabung) ============
const POSES = {
  idle:    { aLs: 9, aLe: 4, aRs: 9, aRe: 4 },
  tired:   { aLs: 5, aLe: 3, aRs: 5, aRe: 3, lean: 5, head: 9, hx: 0.8, crouch: 0.1, sh: -2 },
  hips:    { aLs: 42, aLe: -78, aRs: 42, aRe: -78, lean: -1 },
  cast:    { aLs: 128, aLe: 36, aRs: 128, aRe: 36, lean: -2, head: -3, sh: 2 },
  cheer:   { aLs: 152, aLe: 14, aRs: 152, aRe: 14, head: -4, crouch: 0.08, sh: 2 },
  wave:    { aLs: 9, aLe: 4, aRs: 118, aRe: 40, waveR: 1, head: 4 },
  shrug:   { aLs: 52, aLe: 66, aRs: 52, aRe: 66, head: 7, sh: 3 },
  surprise:{ aLs: 48, aLe: 34, aRs: 48, aRe: 34, lean: -5, sh: 2 },
  open:    { aLs: 82, aLe: 12, aRs: 82, aRe: 12, head: 3, sh: 1 },
  point:   { aLs: 9, aLe: 4, aRs: 96, aRe: 6, lean: 2, head: 4 },
  salute:  { aLs: 9, aLe: 4, aRs: 62, aRe: 112, head: -2 },
  sword:   { aLs: 9, aLe: 4, aRs: 34, aRe: 52, sw: 1, lean: -2 },
  swordUp: { aLs: 9, aLe: 4, aRs: 112, aRe: 8, sw: 1, lean: -4, head: -4 },
  hold:    { aLs: 34, aLe: 70, aRs: 34, aRe: 70, head: 4 },
  cross:   { aLs: 30, aLe: 118, aRs: 30, aRe: 118, head: -3, lean: -2 },
  hug:     { aLs: 62, aLe: 70, aRs: 62, aRe: 70, lean: 7, head: 5 },
  spear:   { aLs: 9, aLe: 4, aRs: 44, aRe: 134 },
  spearUp: { aLs: 9, aLe: 4, aRs: 120, aRe: 50, head: -4 },
  aim:     { aLs: 44, aLe: 62, aRs: 76, aRe: 12, lean: -2 },
  thrust:  { aLs: 24, aLe: 30, aRs: 84, aRe: 4, lean: 9, head: 3 },
  hurt:    { aLs: 74, aLe: 22, aRs: 74, aRe: 22, lean: -14, head: -12, crouch: 0.1 },
  fall:    { aLs: 70, aLe: 20, aRs: 70, aRe: 20, rot: 88, head: -6 },
  charge:  { aLs: 20, aLe: 40, aRs: 104, aRe: 20, lean: 10, head: 2 },
  rage:    { aLs: 44, aLe: 54, aRs: 44, aRe: 54, crouch: 0.08 },
  roar:    { aLs: 78, aLe: 26, aRs: 78, aRe: 26, head: -6, lean: -5 },
  smash:   { aLs: 40, aLe: 40, aRs: 150, aRe: 20, lean: -9 },
  swing:   { aLs: 30, aLe: 30, aRs: 104, aRe: -34, lean: 9 },
  stomp:   { aLs: 60, aLe: 30, aRs: 60, aRe: 30, crouch: 0.18, lean: 4 },
};
const POSE0 = { aLs: 9, aLe: 4, aRs: 9, aRe: 4, lean: 0, head: 0, hx: 0, crouch: 0, sh: 0, waveR: 0, sw: 0, rot: 0 };
const MOODS = {
  neutral: { eo: 1, bi: 0, by: 0, mouth: 'line', ma: 1, blush: 0.5 },
  tired:   { eo: 0.55, bi: 9, by: -0.6, mouth: 'line', ma: 0.7, blush: 0.3, py: -0.5 },
  sad:     { eo: 0.95, bi: 20, by: 0.3, mouth: 'frown', ma: 1, blush: 0.5, py: -0.4 },
  happy:   { eo: 1, bi: -4, by: 1.0, mouth: 'smile', ma: 1, blush: 1.1 },
  laugh:   { eo: 0.15, bi: 0, by: 1.4, mouth: 'open', ma: 1.5, blush: 1.4, arc: 1 },
  shock:   { eo: 1.28, bi: 16, by: 2.2, mouth: 'O', ma: 1, blush: 0.4 },
  smug:    { eo: 0.58, bi: -6, by: 0.4, mouth: 'smirk', ma: 1, blush: 0.4 },
  angry:   { eo: 0.8, bi: -24, by: -0.6, mouth: 'frown', ma: 0.9, blush: 0.2 },
  love:    { eo: 0.2, bi: 0, by: 1.2, mouth: 'smile', ma: 1.1, blush: 1.7, arc: 1 },
  calm:    { eo: 0.85, bi: 2, by: 0.2, mouth: 'smile', ma: 0.6, blush: 0.7 },
  grin:    { eo: 1, bi: -8, by: 1.0, mouth: 'open', ma: 1.1, blush: 1.2 },
};
const MOOD0 = { eo: 1, bi: 0, by: 0, ma: 1, blush: 0.5, arc: 0, py: 0, px: 0 };

class Char {
  constructor(d) {
    Object.assign(this, { height: 1.9, scale: 1, flip: 1 }, d);
    this.segs = []; this.poseK = [{ t: -1, v: Object.assign({}, POSE0, POSES.idle), dur: 0.01 }]; this.moodK = [{ t: -1, v: Object.assign({}, MOOD0, MOODS.neutral, { mouth: 'line' }), dur: 0.01, mouth: 'line' }];
    this.L = Object.assign({}, LOOK[this.kind] || LOOK.knight, d.look || {}); this.fires = []; this.hits = []; this.lift = d.lift || 0;
    this.talks = []; this.faces = []; this.vis = []; this.emotes = []; this.halos = []; this.p0 = { x: 0, z: 0 }; this.seed = (this.id.length * 7.3) % 5; this.dt = null;
  }
  at(x, z) { this.p0 = { x, z }; return this; }
  last() { const s = this.segs[this.segs.length - 1]; return s ? { x: s.x1, z: s.z1 } : this.p0; }
  go(t0, t1, x, z, ease = 'io') { const l = this.last(); this.segs.push({ t0, t1, x0: l.x, z0: l.z, x1: x, z1: z, ease }); this.dt = null; return this; }
  jump(t, x, z) { this.segs.push({ t0: t, t1: t, x0: x, z0: z, x1: x, z1: z, ease: 'lin' }); this.dt = null; return this; }
  pose(t, name, dur = 0.38, extra) { this.poseK.push({ t, v: Object.assign({}, POSE0, POSES[name] || POSES.idle, extra || {}), dur }); return this; }
  mood(t, name, dur = 0.2) { const m = MOODS[name] || MOODS.neutral; this.moodK.push({ t, v: Object.assign({}, MOOD0, m), dur, mouth: m.mouth }); return this; }
  fire(t0, t1) { this.fires.push([t0, t1]); return this; }
  hit(...ts) { this.hits.push(...ts); return this; }
  talk(t0, t1) { this.talks.push([t0, t1]); return this; }
  face(t, dir, lock) { this.faces.push({ t, dir, lock }); return this; }
  show(t0, t1) { this.vis.push([t0, t1]); return this; }
  emote(t0, t1, type, dy = 0) { this.emotes.push({ t0, t1, type, dy }); return this; }
  halo(t0, t1, o) { this.halos.push(Object.assign({ t0, t1 }, o)); return this; }
  pos(t) {
    let p = this.p0;
    for (const s of this.segs) { if (t < s.t0) break; if (t >= s.t1) { p = { x: s.x1, z: s.z1 }; continue; } const u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), e = s.ease === 'lin' ? u : smooth(u); p = { x: lerp(s.x0, s.x1, e), z: lerp(s.z0, s.z1, e) }; break; }
    return p;
  }
  buildDist(T) { this.dt = []; let acc = 0, prev = this.pos(0); const step = 1 / 60; for (let i = 0; i <= T * 60 + 60; i++) { const p = this.pos(i * step), d = Math.hypot(p.x - prev.x, p.z - prev.z); if (d < 1.2) acc += d; this.dt.push(acc); prev = p; } }
  dist(t) { if (!this.dt) this.buildDist(60); const i = clamp(t * 60, 0, this.dt.length - 1.001), i0 = Math.floor(i); return lerp(this.dt[i0], this.dt[i0 + 1], i - i0); }
  chan(keys, t) {
    let i = 0; while (i < keys.length - 1 && t >= keys[i + 1].t) i++;
    const k = keys[i], prev = i > 0 ? keys[i - 1].v : k.v, u = clamp((t - k.t) / Math.max(k.dur, 0.001), 0, 1), e = i === 0 ? 1 : easeOutBack(u), o = {};
    for (const key in k.v) o[key] = lerp(prev[key] ?? k.v[key], k.v[key], e); o._mouth = k.mouth; return o;
  }
  state(t) {
    const p = this.pos(t), p2 = this.pos(t + 0.08), p1 = this.pos(t - 0.08), sp = Math.hypot(p2.x - p1.x, p2.z - p1.z) / 0.16, vx = (p2.x - p1.x) / 0.16;
    let vis = this.vis.length === 0; for (const [a, b] of this.vis) if (t >= a && t < b) vis = true;
    let dir = this.flip; for (const f of this.faces) if (f.t <= t) dir = f.dir; if (sp > 0.25 && Math.abs(vx) > 0.2) { const fm = this.faces.length && this.faces[this.faces.length - 1].t <= t; if (!this.faces.some(f => f.t <= t && f.lock)) dir = vx > 0 ? 1 : -1; }
    let talking = false; for (const [a, b] of this.talks) if (t >= a && t < b) talking = true;
    let firing = false; for (const [a, b] of this.fires) if (t >= a && t < b) firing = true;
    let hitK = 0; for (const h of this.hits) if (t >= h && t < h + 0.12) hitK = Math.max(hitK, 1 - (t - h) / 0.12);
    let pop = 1; if (!this.noPop) for (const [a] of (this.popAll ? this.vis : this.vis.slice(0, 1))) if (t >= a && t < a + 0.32) pop = Math.max(0.01, easeOutBack((t - a) / 0.32));
    let halo = null, haloK = 0; for (const h of this.halos) if (t >= h.t0 && t <= h.t1) { halo = h; haloK = Math.min(1, (t - h.t0) / 0.6, (h.t1 - t) / 0.8); }
    return { vis, x: p.x, z: p.z, speed: sp, vx, dir, talking, pose: this.chan(this.poseK, t), mood: this.chan(this.moodK, t), phase: this.dist(t) / 0.78 * Math.PI, scale: this.scale, halo, haloK, noShadow: this.noShadow, firing, hit: hitK, pop };
  }
  draw(c, cam, s, eng, t) {
    const el = (eng.S.elev ? eng.S.elev(s.x, s.z) : 0) + this.lift, foot = cam.pr([s.x, el, s.z]); if (!foot) return;
    const sc = this.height * this.scale * s.pop * cam.F / foot[2] / 100;        // px per unit lokal (tinggi badan = 100)
    c.save(); c.translate(foot[0], foot[1]); c.scale(sc * s.dir, -sc); c.rotate(-(s.pose.rot || 0) * Math.PI / 180);
    if (s.hit > 0) c.filter = `brightness(${1 + 0.45 * s.hit}) saturate(${1 + 0.3 * s.hit})`;
    if (this.kind === 'ompreng') drawOmpreng(c, this, s, t); else if (this.kind === 'rhino') drawRhino(c, this, s, t); else drawBody(c, this, s, t, foot[2], eng);
    c.filter = 'none'; c.restore();
    // emote
    for (const e of this.emotes) if (t >= e.t0 && t < e.t1) {
      const u = (t - e.t0) / (e.t1 - e.t0), pop = easeOutBack(clamp((t - e.t0) / 0.28, 0, 1)) * Math.min(1, (e.t1 - t) / 0.2);
      c.save(); c.translate(foot[0] + sc * 20 * s.dir, foot[1] - sc * (112 + e.dy) - Math.sin(u * 9) * sc * 1.2); c.scale(sc * pop, sc * pop); drawEmote(c, e.type, t); c.restore();
    }
  }
}

// ----- util gambar lokal (y ke atas) -----
function fs(c, col, lw = 1.15, stroke = INK) { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke(); }
function tube(c, pts, w, col, ol = 1.15) {
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.strokeStyle = INK; c.lineWidth = w + ol * 2; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function ik(h, f, a, b, side) {
  let dx = f[0] - h[0], dy = f[1] - h[1], d = Math.hypot(dx, dy); const R = a + b - 0.05; if (d > R) { f = [h[0] + dx / d * R, h[1] + dy / d * R]; dx = f[0] - h[0]; dy = f[1] - h[1]; d = R; }
  const k = (a * a - b * b + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, a * a - k * k)), ux = dx / d, uy = dy / d;
  const kx = h[0] + ux * k + side * -uy * hh * -1, ky = h[1] + uy * k + side * ux * hh * -1;
  return { knee: [kx, ky], foot: f };
}
function roundRectPath(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }

const LOOK = {
  civil: { skin: '#f1d3b0', skinSh: '#d9c0cf', shirt: '#3d8f6e', shirtDk: '#2c6b52', pants: '#3b4a6b', shoe: '#3a2a22', hair: '#2a1b14', hat: null, tie: null, jacket: false, glasses: false, apron: null, short: false, inner: '#f6f6f6' },
  knight: { skin: '#f6e7d9', skinSh: '#d9cdee', steel: '#b9c5d8', steelDk: '#7f8fae', steelLt: '#e6edf8', cloth: '#2f58c8', clothDk: '#233f94', gold: '#f0b92c', cape: '#c92d3d', capeDk: '#8f1c30', boot: '#6f7e9c', belt: '#7a4a28', pants: '#33447f' },
  wizard: { skin: '#f3e1cf', skinSh: '#d9c4d8', robe: '#b0263a', robeDk: '#6f1a38', inner: '#4d2468', gold: '#f0b92c', hat: '#5a2d96', hatLt: '#7d4cc0', hair: '#4a3224', belt: '#c9a066', boot: '#2d1b3a' },
  queen: { skin: '#f6e4d6', skinSh: '#dccdee', dress: '#3556cf', dressDk: '#243b97', gold: '#f2bb2e', hair: '#f0b83a', hairDk: '#c98d1b', hairLt: '#ffe08a', white: '#f4eefa' },
};

function drawBody(c, ch, s, t, depth, eng) {
  const L = ch.L, P = Object.assign({}, s.pose), M = s.mood, kind = ch.kind;
  const walking = clamp((s.speed - 0.25) / 0.5, 0, 1), ph = s.phase, dirm = 1;
  const bob = Math.sin(t * 2.2 + ch.seed) * 0.35 + Math.abs(Math.sin(ph)) * 1.4 * walking;
  const crouch = P.crouch + (1 - walking) * 0, hipY = 36.5 - crouch * 8 + bob * 0.6;
  const fe = (flip, a, b) => a;
  // ---- gerak jalan: ayun lengan & badan ----
  let aL = P.aLs, aR = P.aRs, eL = P.aLe, eR = P.aRe;
  if (walking > 0) { const sw = Math.sin(ph) * 18 * walking; aL = lerp(aL, 9 + sw * 0.9, walking); if (!ch.weapon) { aR = lerp(aR, 9 - sw * 0.9, walking); eR = lerp(eR, 8, walking); } eL = lerp(eL, 8, walking); }
  if (P.waveR > 0.01) eR += Math.sin(t * 9) * 26 * P.waveR;
  const lean = P.lean + Math.sin(t * 1.6 + ch.seed) * 0.4 - (s.vx * 0.0) + (walking > 0 ? 3 * walking : 0);
  const capeSw = Math.sin(t * 2.4 + ch.seed) * 1.2 + walking * 5 * Math.sin(ph * 0.5 + 1) + (s.speed > 0.25 ? -3 * walking : 0);
  // ---- cape / rambut belakang ----
  if (kind === 'knight' && !L.noCape) {
    c.save(); c.translate(0, hipY); c.rotate(-lean * Math.PI / 180 * 0.6);
    c.beginPath(); c.moveTo(-11.5, 28); c.quadraticCurveTo(-18 + capeSw, 10, -19 + capeSw * 1.6, -hipY + 7); c.quadraticCurveTo(0 + capeSw * 1.2, -hipY + 1.5 + Math.sin(t * 3) * 0.8, 19 + capeSw * 1.6, -hipY + 7); c.quadraticCurveTo(18 + capeSw, 10, 11.5, 28); c.closePath(); fs(c, L.cape, 1.15);
    c.beginPath(); c.moveTo(-6, 26); c.quadraticCurveTo(-8 + capeSw, 4, -8 + capeSw * 1.5, -hipY + 6); c.lineTo(8 + capeSw * 1.5, -hipY + 6); c.quadraticCurveTo(8 + capeSw, 4, 6, 26); c.closePath(); c.fillStyle = L.capeDk; c.fill(); c.restore();
  } else if (kind === 'queen') {
    c.save(); c.translate(0, hipY + 44 + P.crouch * -4); c.rotate(-lean * Math.PI / 180 * 0.6 - P.head * 0.01);
    c.beginPath(); c.moveTo(-17, 8); c.quadraticCurveTo(-21 + capeSw * 0.5, -14, -15 + capeSw, -30); c.quadraticCurveTo(0, -26, 15 + capeSw, -30); c.quadraticCurveTo(21 + capeSw * 0.5, -14, 17, 8); c.closePath(); fs(c, L.hairDk, 1.2); c.restore();
  }
  // ---- kaki / rok ----
  const legs = [];
  const sp = 5.4 + P.crouch * 6;
  for (const side of [-1, 1]) {
    let fx = side * sp, lift = 0;
    if (walking > 0) { const a = Math.sin(ph + (side > 0 ? 0 : Math.PI)); fx += a * 10 * walking * (s.dir); lift = Math.max(0, Math.cos(ph + (side > 0 ? 0 : Math.PI))) * 4.2 * walking; }
    legs.push({ side, fx, lift });
  }
  const robe = kind === 'wizard' || kind === 'queen';
  const drawLegs = () => {
    for (const lg of legs) {
      const hip = [lg.side * 4.6, hipY], ankle = [lg.fx, 5.2 + lg.lift], r = ik(hip, ankle, 15.7, 15.7, lg.side);
      if (kind === 'knight') {
        tube(c, [hip, r.knee], 7.4, L.pants); tube(c, [r.knee, r.foot], 7.2, L.steel);
        c.beginPath(); c.arc(r.knee[0], r.knee[1], 3.7, 0, 7); fs(c, L.steelLt, 1.05); c.beginPath(); c.arc(r.knee[0], r.knee[1], 1.5, 0, 7); c.fillStyle = L.gold; c.fill();
        roundRectPath(c, r.foot[0] - 5.4, r.foot[1] - 7.2, 10.8, 9.6, 3.2); fs(c, L.boot, 1.15);
        c.beginPath(); c.moveTo(r.foot[0] - 5.2, r.foot[1] - 5.2); c.lineTo(r.foot[0] + 5.2, r.foot[1] - 5.2); c.lineWidth = 1.1; c.strokeStyle = L.gold; c.stroke();
        roundRectPath(c, r.foot[0] - 5.4, r.foot[1] - 7.2, 10.8, 3.2, 1.6); fs(c, '#4c5873', 1.15);
      } else if (kind === 'civil') {
        tube(c, [hip, r.knee, r.foot], 7.2, L.pants);
        roundRectPath(c, r.foot[0] - 5.2, r.foot[1] - 6.8, 11, 9, 3.2); fs(c, L.shoe, 1.1);
      } else {
        tube(c, [hip, r.knee, r.foot], 6.4, kind === 'wizard' ? L.robeDk : '#f1e6dc');
        roundRectPath(c, r.foot[0] - 5, r.foot[1] - 6.6, 10, 8.4, 3); fs(c, kind === 'wizard' ? L.boot : L.gold, 1.1);
      }
    }
  };
  if (!robe) drawLegs();
  else if (kind === 'wizard') { drawLegs(); }
  // rok panjang (penyihir / ratu)
  if (robe) {
    c.save(); c.translate(0, 0);
    const wob = Math.sin(t * 2 + ch.seed) * 0.5 + walking * Math.sin(ph) * 2.4, wide = kind === 'queen' ? 19 : 13.5;
    c.beginPath(); c.moveTo(-10, hipY + 8); c.lineTo(-wide - 5 + wob, 4.5); c.quadraticCurveTo(0, 0.8 + Math.abs(Math.sin(ph)) * walking, wide + 5 + wob, 4.5); c.lineTo(10, hipY + 8); c.closePath(); fs(c, kind === 'queen' ? L.dress : L.robe, 1.25);
    c.beginPath(); c.moveTo(-wide - 5 + wob, 4.5); c.quadraticCurveTo(0, 0.8, wide + 5 + wob, 4.5); c.lineWidth = 2.2; c.strokeStyle = kind === 'queen' ? L.gold : L.gold; c.stroke();
    c.beginPath(); c.moveTo(-wide - 5 + wob, 4.5); c.quadraticCurveTo(0, 0.8, wide + 5 + wob, 4.5); c.lineWidth = 0.9; c.strokeStyle = INK; c.stroke();
    if (kind === 'wizard') { c.beginPath(); c.moveTo(-3, hipY + 8); c.lineTo(-7, 4.2); c.lineTo(7, 4.2); c.lineTo(3, hipY + 8); c.closePath(); c.fillStyle = L.inner; c.fill(); }
    // kaki mengintip
    for (const lg of legs) { const fx = lg.fx * 0.9 + (walking > 0 ? 0 : 0), fy = 3 + lg.lift; roundRectPath(c, fx - 4.6, fy - 4, 9.2, 6.4, 2.6); fs(c, kind === 'wizard' ? L.boot : L.gold, 1.1); }
    c.restore();
  }
  // ---- tubuh atas (diputar terhadap pinggul) ----
  c.save(); c.translate(0, hipY); c.rotate(-lean * Math.PI / 180);
  const T = 30, shY = T - 4 + P.sh * 0.5, neck = T;
  // torso
  c.beginPath(); c.moveTo(-8.6, 0); c.quadraticCurveTo(-10.4, 14, -11.2, T - 4); c.quadraticCurveTo(-11.4, T + 0.4 + P.sh * 0.3, -6, T + 0.6); c.lineTo(6, T + 0.6); c.quadraticCurveTo(11.4, T + 0.4 + P.sh * 0.3, 11.2, T - 4); c.quadraticCurveTo(10.4, 14, 8.6, 0); c.closePath();
  if (kind === 'knight') {
    fs(c, L.cloth, 1.25);
    c.save(); c.clip(); c.fillStyle = L.clothDk; c.fillRect(2, -2, 12, 40); c.restore();
    // pelat dada
    c.beginPath(); c.moveTo(-10.6, T - 6); c.quadraticCurveTo(-10.2, T - 14, -8.4, 11); c.quadraticCurveTo(0, 8, 8.4, 11); c.quadraticCurveTo(10.2, T - 14, 10.6, T - 6); c.quadraticCurveTo(0, T + 2.4, -10.6, T - 6); c.closePath(); fs(c, L.steel, 1.15);
    c.beginPath(); c.moveTo(3, T - 4); c.quadraticCurveTo(8, T - 12, 8.4, 11.5); c.quadraticCurveTo(4, 9.6, 2, 10); c.closePath(); c.fillStyle = L.steelDk; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
    c.beginPath(); c.moveTo(-8, T - 1.5); c.quadraticCurveTo(-2, T - 6, -1, T - 3); c.lineWidth = 1.1; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
    // lambang emas
    c.beginPath(); c.moveTo(0, 21.6); c.lineTo(3.2, 17.4); c.lineTo(0, 13.2); c.lineTo(-3.2, 17.4); c.closePath(); fs(c, L.gold, 1.0);
    c.beginPath(); c.moveTo(-1.1, 22.8); c.lineTo(1.1, 22.8); c.lineTo(1.1, 11.6); c.lineTo(-1.1, 11.6); c.closePath(); c.fillStyle = L.gold; c.globalAlpha = 0.0; c.fill(); c.globalAlpha = 1;
    // sabuk
    c.beginPath(); c.moveTo(-8.8, 1.4); c.lineTo(8.8, 1.4); c.lineTo(9.2, 6.2); c.lineTo(-9.2, 6.2); c.closePath(); fs(c, L.belt, 1.1);
    roundRectPath(c, -2.6, 0.6, 5.2, 6.6, 1.2); fs(c, L.gold, 1.0);
    // rok tabard
    c.beginPath(); c.moveTo(-9.2, 1.4); c.lineTo(-12.4, -7.6); c.quadraticCurveTo(0, -10.2, 12.4, -7.6); c.lineTo(9.2, 1.4); c.closePath(); fs(c, L.cloth, 1.15);
    c.beginPath(); c.moveTo(-12.2, -6.6); c.quadraticCurveTo(0, -9.4, 12.2, -6.6); c.lineWidth = 1.3; c.strokeStyle = L.gold; c.stroke();
    // sarung pedang di pinggang kiri
    if (!L.noScab && (!ch.weapon || ch.weapon === 'sword')) { c.save(); c.translate(-9, 4); c.rotate(0.9); roundRectPath(c, -1.8, -26, 3.6, 28, 1.6); fs(c, '#5c3a20', 1.0); roundRectPath(c, -2, -28, 4, 3, 1); fs(c, L.gold, 0.9); c.restore(); }
  } else if (kind === 'wizard') {
    fs(c, L.robe, 1.25); c.save(); c.clip(); c.fillStyle = L.robeDk; c.fillRect(2, -2, 12, 40); c.restore();
    c.beginPath(); c.moveTo(-3, T + 0.6); c.lineTo(0, 9); c.lineTo(3, T + 0.6); c.closePath(); c.fillStyle = L.inner; c.fill();
    c.beginPath(); c.moveTo(-9.2, 2); c.lineTo(9.2, 2); c.lineTo(9.6, 6.2); c.lineTo(-9.6, 6.2); c.closePath(); fs(c, L.belt, 1.05);
    c.beginPath(); c.arc(0, 19.6, 3.5, 0, 7); fs(c, L.gold, 1.05); c.beginPath(); c.arc(0, 19.6, 1.4, 0, 7); c.fillStyle = '#42e0a0'; c.fill();
  } else if (kind === 'civil') {
    fs(c, L.shirt, 1.25); c.save(); c.clip(); c.fillStyle = L.shirtDk; c.fillRect(2, -2, 12, 40); c.restore();
    if (L.jacket) {
      c.beginPath(); c.moveTo(-5.2, T + 0.6); c.lineTo(0, 12.5); c.lineTo(5.2, T + 0.6); c.closePath(); fs(c, L.inner, 1.0);
      if (L.tie) { c.beginPath(); c.moveTo(-1.8, T - 1); c.lineTo(1.8, T - 1); c.lineTo(2.4, 17); c.lineTo(0, 13); c.lineTo(-2.4, 17); c.closePath(); fs(c, L.tie, 0.9); }
      for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 5.2, T + 0.6); c.lineTo(sx * 1.4, 14); c.lineTo(sx * 8.8, 15); c.closePath(); fs(c, L.shirtDk, 0.9); }
    }
    if (L.apron) { c.beginPath(); c.moveTo(-7.4, 25); c.lineTo(7.4, 25); c.lineTo(8.6, 1.5); c.lineTo(-8.6, 1.5); c.closePath(); fs(c, L.apron, 1.0); roundRectPath(c, -4, 8, 8, 5.6, 1.6); c.lineWidth = 0.9; c.strokeStyle = INK; c.stroke(); }
    c.beginPath(); c.moveTo(-8.8, 1.4); c.lineTo(8.8, 1.4); c.lineTo(9.2, 5.2); c.lineTo(-9.2, 5.2); c.closePath(); fs(c, '#3a2a22', 1.0);
  } else {
    fs(c, L.dress, 1.25); c.save(); c.clip(); c.fillStyle = L.dressDk; c.fillRect(2, -2, 12, 40); c.restore();
    c.beginPath(); c.moveTo(-9.8, T - 5); c.quadraticCurveTo(0, T - 12, 9.8, T - 5); c.lineTo(9.4, T + 0.4); c.quadraticCurveTo(0, T + 3, -9.4, T + 0.4); c.closePath(); fs(c, L.white, 1.05);
    c.beginPath(); c.moveTo(-8.6, 3); c.lineTo(8.6, 3); c.lineTo(9, 6.4); c.lineTo(-9, 6.4); c.closePath(); fs(c, L.gold, 1.0);
    c.beginPath(); c.moveTo(0, 22.5); c.bezierCurveTo(-1, 25, -4.6, 25, -4.6, 22); c.bezierCurveTo(-4.6, 20, -2, 19, 0, 17.4); c.bezierCurveTo(2, 19, 4.6, 20, 4.6, 22); c.bezierCurveTo(4.6, 25, 1, 25, 0, 22.5); c.closePath(); fs(c, '#ff6e86', 0.9);
  }
  // ---- lengan ----
  const arm = (side, a, e) => {
    const sx = side * 10.6, sy = shY, A = a * Math.PI / 180, B = (a + e) * Math.PI / 180, u = 12.4, f = 12.2;
    const el = [sx + Math.sin(A) * u * side, sy - Math.cos(A) * u], hd = [el[0] + Math.sin(B) * f * side, el[1] - Math.cos(B) * f];
    if (kind === 'knight') {
      tube(c, [[sx, sy], el], 6.0, L.cloth); tube(c, [el, hd], 6.4, L.steel);
      c.beginPath(); c.arc(el[0], el[1], 3.4, 0, 7); fs(c, L.steelDk, 1.0);
      c.beginPath(); c.arc(sx, sy + 0.4, 5.6, 0, 7); fs(c, L.steel, 1.2); c.beginPath(); c.arc(sx, sy + 0.4, 5.6, 3.5, 5.9); c.lineWidth = 1.5; c.strokeStyle = L.gold; c.stroke(); c.beginPath(); c.arc(sx - side * 1.4, sy + 2.2, 1.6, 0, 7); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill();
      c.beginPath(); c.arc(hd[0], hd[1], 3.9, 0, 7); fs(c, L.steelLt, 1.15);
    } else if (kind === 'wizard') {
      tube(c, [[sx, sy], el], 7, L.robe); tube(c, [el, hd], 8, L.robe); tube(c, [[el[0] * 0.2 + hd[0] * 0.8, el[1] * 0.2 + hd[1] * 0.8], hd], 8.8, L.robeDk);
      c.beginPath(); c.arc(hd[0], hd[1], 3.5, 0, 7); fs(c, L.skin, 1.1);
    } else if (kind === 'civil') {
      tube(c, [[sx, sy], el], 6.4, L.shirt); tube(c, [el, hd], 5.8, L.short ? L.skin : L.shirt);
      c.beginPath(); c.arc(hd[0], hd[1], 3.5, 0, 7); fs(c, L.skin, 1.1);
    } else {
      tube(c, [[sx, sy], el], 5.6, L.dress); tube(c, [el, hd], 5.4, '#f8efe6'); tube(c, [[el[0] * 0.3 + hd[0] * 0.7, el[1] * 0.3 + hd[1] * 0.7], hd], 6.2, L.gold, 0.9);
      c.beginPath(); c.arc(hd[0], hd[1], 3.4, 0, 7); fs(c, L.skin, 1.1);
    }
    return { el, hd, A, B };
  };
  const aLr = arm(-1, aL, eL), aRr = arm(1, aR, eR);
  const wt = ch.weapon || (P.sw > 0.2 && kind === 'knight' ? 'sword' : null);
  if (wt) { drawWeapon(c, wt, aRr.hd, aRr.B, s.firing, t, L); c.beginPath(); c.arc(aRr.hd[0], aRr.hd[1], 3.9, 0, 7); fs(c, L.steelLt, 1.15); }
  // ---- kepala ----
  const hy = T + 13.4 + (kind === 'queen' ? 0 : 0), HR = 16.6;
  c.save(); c.translate(P.hx, hy); c.rotate(-(P.head + Math.sin(t * 1.4 + ch.seed) * 0.7) * Math.PI / 180);
  drawHead(c, ch, s, M, HR, t, L, kind, P);
  c.restore();
  c.restore();
}

function drawHead(c, ch, s, M, R, t, L, kind, P) {
  // rambut belakang (ratu)
  if (kind === 'queen') {
    c.beginPath(); c.moveTo(-R - 1.6, 4); c.quadraticCurveTo(-R - 3.6, -R * 0.9, -R + 1, -R - 0.6); c.lineTo(R - 1, -R - 0.6); c.quadraticCurveTo(R + 3.6, -R * 0.9, R + 1.6, 4); c.quadraticCurveTo(0, R + 8, -R - 1.6, 4); c.closePath(); fs(c, L.hair, 1.3);
  }
  // wajah
  c.beginPath(); c.arc(0, 0, R, 0, 7); const g = c.createLinearGradient(0, R, 0, -R); g.addColorStop(0, L.skin); g.addColorStop(0.55, L.skin); g.addColorStop(1, L.skinSh); c.fillStyle = g; c.fill();
  c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
  // pipi
  c.fillStyle = `rgba(255,110,150,${0.32 * M.blush})`; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 10.2, -3.6, 4.3, 3.0, 0, 0, 7); c.fill(); }
  // blink
  const bl = ((t + ch.seed * 0.9) % 3.6) < 0.13 ? 0.08 : 1, eo = Math.max(0.05, M.eo * bl);
  // mata
  for (const sx of [-1, 1]) {
    const ex = sx * 6.4, ey = 0.8;
    if (M.arc > 0.5 || (M.eo < 0.2)) { c.beginPath(); c.arc(ex, ey - 0.6, 3.6, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = 1.5; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); continue; }
    c.beginPath(); c.ellipse(ex, ey, 4.1, 4.5 * Math.min(1.25, eo), 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.25; c.strokeStyle = INK; c.stroke();
    const px = ex + (M.px || 0) * 1.6 + (s.dir > 0 ? 0 : 0), py = ey + (M.py || 0) * 1.6 - (1 - Math.min(1, eo)) * 1.2;
    c.save(); c.beginPath(); c.ellipse(ex, ey, 4.0, 4.4 * Math.min(1.25, eo), 0, 0, 7); c.clip(); c.beginPath(); c.arc(px, py, 2.1, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(px - 0.7, py + 0.8, 0.7, 0, 7); c.fillStyle = '#fff'; c.fill();
    c.restore();
    // kelopak atas tebal
    c.beginPath(); c.moveTo(ex - 4.6, ey + 4.5 * Math.min(1.25, eo) * 0.1 + (1 - Math.min(1, eo)) * 0); c.quadraticCurveTo(ex, ey + 4.5 * eo + 1.6 - (1 - Math.min(1, eo)) * 4.8, ex + 4.6, ey + 0.2); c.lineWidth = 1.7; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
    // alis
    const by = ey + 6.7 + M.by * 1.0, bw = 4.2, bi = M.bi * Math.PI / 180;
    c.lineWidth = 1.8; c.strokeStyle = kind === 'knight' ? '#6a4a2a' : kind === 'wizard' ? '#2c1d14' : kind === 'civil' ? (L.hair || '#2a1b14') : '#a8701a'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(ex + sx * bw, by + Math.sin(bi) * bw * 0); c.lineTo(ex - sx * bw, by + Math.sin(bi) * bw * 1.0); c.stroke();
  }
  // mulut
  const my = -8.2, talk = s.talking ? (0.45 + 0.55 * Math.abs(Math.sin(t * 13 + ch.seed))) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0, ty = M._mouth;
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 1.5;
  const open = (w, h) => { c.beginPath(); c.ellipse(0, my - h * 0.3, w, h, 0, 0, 7); c.fillStyle = '#7a1b2e'; c.fill(); c.lineWidth = 1.4; c.stroke(); c.save(); c.clip(); c.beginPath(); c.ellipse(0, my - h * 1.1, w * 0.7, h * 0.55, 0, 0, 7); c.fillStyle = '#f2788e'; c.fill(); c.restore(); };
  if (talk > 0.05) open(2.2 + talk * 1.5, 0.9 + talk * 2.6);
  else if (ty === 'line') { c.beginPath(); c.moveTo(-3 * M.ma, my); c.lineTo(3 * M.ma, my); c.stroke(); }
  else if (ty === 'smile') { c.beginPath(); c.moveTo(-4.4 * M.ma, my + 1.2); c.quadraticCurveTo(0, my - 4.4 * M.ma, 4.4 * M.ma, my + 1.2); c.stroke(); }
  else if (ty === 'frown') { c.beginPath(); c.moveTo(-3.8 * M.ma, my - 1.3); c.quadraticCurveTo(0, my + 2.6 * M.ma, 3.8 * M.ma, my - 1.3); c.stroke(); }
  else if (ty === 'O') open(1.9, 2.5);
  else if (ty === 'open') open(3.6 * M.ma, 2.8 * M.ma);
  else if (ty === 'smirk') { c.beginPath(); c.moveTo(-3, my - 0.4); c.quadraticCurveTo(2, my - 0.6, 4.6, my + 1.8); c.stroke(); }
  // kumis penyihir
  if (kind === 'wizard') {
    c.fillStyle = L.hair; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(0, my + 2.8); c.quadraticCurveTo(sx * 5, my + 4.6, sx * 8.6, my - 0.6); c.quadraticCurveTo(sx * 6.4, my + 1.2, sx * 3.4, my + 0.4); c.quadraticCurveTo(sx * 1.6, my + 0.2, 0, my + 0.6); c.closePath(); c.fill(); c.lineWidth = 1.0; c.strokeStyle = INK; c.stroke(); }
    c.beginPath(); c.moveTo(-3, my - 3.4); c.quadraticCurveTo(0, my - 11, 3, my - 3.4); c.quadraticCurveTo(0, my - 5.2, -3, my - 3.4); c.closePath(); fs(c, L.hair, 1.0);
  }
  // topi / rambut depan
  if (kind === 'knight' && L.bare) {
    c.beginPath(); c.moveTo(-R - 1.2, 3); c.bezierCurveTo(-R - 3, R * 0.9, -4, R + 4, 4, R + 3); c.bezierCurveTo(R + 3, R * 0.9, R + 3, 8, R + 1.2, 3); c.quadraticCurveTo(R - 2, 11, 5, 9.4); c.quadraticCurveTo(-2, 13, -R * 0.7, 8.6); c.quadraticCurveTo(-R + 1, 8, -R - 1.2, 3); c.closePath(); fs(c, L.hair, 1.4);
    c.beginPath(); c.moveTo(-R * 0.55, R - 2.4); c.quadraticCurveTo(0, R + 1, R * 0.45, R - 2); c.lineWidth = 1.3; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
  } else if (kind === 'knight') {
    // jambul merah
    if (!L.noPlume) { c.beginPath(); c.moveTo(-5.5, R - 1); c.bezierCurveTo(-10, R + 10, -3, R + 20, 6, R + 21); c.bezierCurveTo(3, R + 13, 11, R + 7, 7, R - 1); c.closePath(); fs(c, L.plume || '#d42f44', 1.2); }
    if (!L.noPlume) { c.beginPath(); c.moveTo(-2, R + 1); c.bezierCurveTo(-3.5, R + 9, 0, R + 15, 4, R + 17); c.lineWidth = 1.0; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); }
    // kubah helm
    c.save(); c.beginPath(); c.moveTo(-R - 1.5, 2); c.arc(0, 0, R + 1.5, Math.PI, 0, true); c.lineTo(R + 1.5, 2); c.quadraticCurveTo(0, 5.6, -R - 1.5, 2); c.closePath();
    const hg = c.createLinearGradient(-R, R, R, -R * 0.3); hg.addColorStop(0, '#f2f6fc'); hg.addColorStop(0.45, L.steel); hg.addColorStop(1, L.steelDk); c.fillStyle = hg; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); c.restore();
    // pita emas dahi
    c.beginPath(); c.moveTo(-R - 1.3, 2.4); c.quadraticCurveTo(0, 6.4, R + 1.3, 2.4); c.lineTo(R + 1.3, 5.4); c.quadraticCurveTo(0, 9.4, -R - 1.3, 5.4); c.closePath(); fs(c, L.gold, 1.1);
    // pelindung pipi
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * (R + 1.3), 5.2); c.quadraticCurveTo(sx * (R + 2.4), -6, sx * (R - 3.6), -11.6); c.quadraticCurveTo(sx * (R - 3.8), -2, sx * (R - 5.4), 4.6); c.closePath(); fs(c, L.steel, 1.2); }
    // kilau
    c.beginPath(); c.arc(0, 0, R - 2.6, Math.PI * 1.1, Math.PI * 1.36); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; c.stroke();
  } else if (kind === 'wizard') {
    c.beginPath(); c.ellipse(0, R - 4, R + 7.6, 5.0, 0, 0, 7); fs(c, L.hat, 1.4);
    c.beginPath(); c.moveTo(-R + 2, R - 3.6); c.quadraticCurveTo(-R * 0.55, R + 18, 6, R + 33); c.quadraticCurveTo(10 + 2, R + 20, R - 2, R - 3.6); c.quadraticCurveTo(0, R - 8, -R + 2, R - 3.6); c.closePath(); const hg = c.createLinearGradient(-R, 0, R, 0); hg.addColorStop(0, L.hatLt); hg.addColorStop(1, L.hat); c.fillStyle = hg; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-R + 2.6, R - 2.2); c.quadraticCurveTo(0, R - 6, R - 2.4, R - 2.2); c.lineTo(R - 3.2, R + 2.2); c.quadraticCurveTo(0, R - 1.8, -R + 3.4, R + 2.2); c.closePath(); fs(c, L.gold, 1.0);
    c.beginPath(); c.moveTo(-R - 1, 1); c.quadraticCurveTo(-R - 3, -2, -R - 1, -6); c.lineWidth = 0; 
  } else if (kind === 'civil') {
    if (!L.bald) { c.beginPath(); c.moveTo(-R - 1.2, 3); c.bezierCurveTo(-R - 3, R * 0.9, -4, R + 4, 4, R + 3); c.bezierCurveTo(R + 3, R * 0.9, R + 3, 8, R + 1.2, 3); c.quadraticCurveTo(R - 2, 11, 5, 9.4); c.quadraticCurveTo(-2, 13, -R * 0.7, 8.6); c.quadraticCurveTo(-R + 1, 8, -R - 1.2, 3); c.closePath(); fs(c, L.hair, 1.4); }
    if (L.longHair) { c.beginPath(); c.moveTo(-R - 1.5, 4); c.quadraticCurveTo(-R - 5, -R * 0.9, -R * 0.6, -R - 6); c.lineTo(-R * 0.4, -2); c.quadraticCurveTo(-R - 1, 0, -R - 1.5, 4); c.closePath(); fs(c, L.hair, 1.3); c.beginPath(); c.moveTo(R + 1.5, 4); c.quadraticCurveTo(R + 5, -R * 0.9, R * 0.6, -R - 6); c.lineTo(R * 0.4, -2); c.quadraticCurveTo(R + 1, 0, R + 1.5, 4); c.closePath(); fs(c, L.hair, 1.3); }
    if (L.hat === 'peci') { c.beginPath(); c.moveTo(-R + 1.2, R - 5.5); c.lineTo(-R + 3.4, R + 7.2); c.lineTo(R - 3.4, R + 7.2); c.lineTo(R - 1.2, R - 5.5); c.quadraticCurveTo(0, R - 8.8, -R + 1.2, R - 5.5); c.closePath(); fs(c, '#1c1b22', 1.3); }
    else if (L.hat === 'caping') { c.beginPath(); c.moveTo(-R - 11, R - 5); c.quadraticCurveTo(-R * 0.5, R + 2, 0, R + 15); c.quadraticCurveTo(R * 0.5, R + 2, R + 11, R - 5); c.quadraticCurveTo(0, R - 10, -R - 11, R - 5); c.closePath(); fs(c, '#e9c66f', 1.3); c.beginPath(); c.moveTo(-R * 0.6, R); c.lineTo(R * 0.2, R + 9); c.moveTo(R * 0.6, R); c.lineTo(-R * 0.2, R + 9); c.lineWidth = 0.9; c.strokeStyle = 'rgba(120,80,20,.6)'; c.stroke(); }
    else if (L.hat === 'topi') { c.beginPath(); c.arc(0, 2, R + 1.4, Math.PI * 0.02, Math.PI * 0.98, true); c.closePath(); fs(c, L.hatCol || '#c0392b', 1.4); c.beginPath(); c.ellipse(R * 0.55, R - 3, R * 0.8, 3.2, 0, 0, 7); fs(c, L.hatCol || '#c0392b', 1.2); }
    if (L.glasses) { for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 6.4, 0.8, 5.8, 0, 7); if (L.shades) { c.fillStyle = 'rgba(20,20,30,.88)'; c.fill(); } c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); } c.beginPath(); c.moveTo(-0.6, 1.4); c.lineTo(0.6, 1.4); c.lineWidth = 1.4; c.stroke(); }
  } else {
    // rambut depan: poni + sisi
    c.beginPath(); c.moveTo(-R - 1.4, 1); c.quadraticCurveTo(-R - 3, R * 0.95, 0, R + 2.2); c.quadraticCurveTo(R + 3, R * 0.95, R + 1.4, 1);
    c.quadraticCurveTo(R - 0.4, 8.4, R * 0.55, 8.4); c.quadraticCurveTo(R * 0.2, 12.4, -R * 0.1, 8.8); c.quadraticCurveTo(-R * 0.3, 14, -R * 0.78, 6.2); c.quadraticCurveTo(-R * 0.92, 4.6, -R - 1.4, 1); c.closePath();
    const hg = c.createLinearGradient(-R, R, R, 0); hg.addColorStop(0, L.hairLt); hg.addColorStop(0.5, L.hair); hg.addColorStop(1, L.hairDk); c.fillStyle = hg; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-R * 0.6, R - 2.4); c.quadraticCurveTo(-R * 0.1, R + 0.8, R * 0.4, R - 1.6); c.lineWidth = 1.3; c.strokeStyle = L.hairLt; c.lineCap = 'round'; c.stroke();
    // mahkota
    c.beginPath(); c.moveTo(-9, R + 0.2); c.lineTo(-10, R + 8.8); c.lineTo(-5, R + 4.6); c.lineTo(0, R + 10.6); c.lineTo(5, R + 4.6); c.lineTo(10, R + 8.8); c.lineTo(9, R + 0.2); c.quadraticCurveTo(0, R - 3, -9, R + 0.2); c.closePath(); fs(c, L.gold, 1.3);
    for (const [gx, gy, col] of [[-10, R + 8.8, '#ff5a78'], [0, R + 10.6, '#52b6ff'], [10, R + 8.8, '#ff5a78']]) { c.beginPath(); c.arc(gx, gy, 1.5, 0, 7); fs(c, col, 0.8); }
  }
}

function drawEmote(c, type, t) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (type === 'heart') {
    const k = 1 + 0.08 * Math.sin(t * 9); c.scale(k * 3.2, -k * 3.2); c.beginPath(); c.moveTo(0, -4.2); c.bezierCurveTo(-8, 1.6, -4, 7.4, 0, 3.4); c.bezierCurveTo(4, 7.4, 8, 1.6, 0, -4.2); c.closePath(); fs(c, '#ff4f78', 0.9); c.beginPath(); c.arc(-2.6, 3.4, 0.9, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
  } else if (type === 'bang') {
    c.scale(1, 1); roundRectPath(c, -4.2, -26, 8.4, 20, 4.2); fs(c, '#ffd23a', 3.2); c.beginPath(); c.arc(0, 4, 5, 0, 7); fs(c, '#ffd23a', 3.2);
  } else if (type === 'spark') {
    c.scale(3, 3); c.rotate(t * 2); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, r = i % 2 ? 2 : 6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fs(c, '#fff3a8', 0.9);
  } else if (type === 'chat') {
    c.scale(1, 1); const k = 1 + 0.05 * Math.sin(t * 7); c.scale(k, k); roundRectPath(c, -17, -2, 34, 22, 8); fs(c, '#ffffff', 2.4); c.beginPath(); c.moveTo(-6, -2); c.lineTo(-10, -11); c.lineTo(2, -2); c.closePath(); fs(c, '#ffffff', 2.4); c.fillStyle = '#fff'; c.fillRect(-7, -4, 10, 5);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-8 + i * 8, 9, 2.4 + (Math.sin(t * 8 + i) > 0.5 ? 0.8 : 0), 0, 7); c.fillStyle = '#7a4cc0'; c.fill(); }
  } else if (type === 'dizzy') {
    for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; c.save(); c.translate(Math.cos(a) * 18, 4 + Math.sin(a) * 5); c.scale(2.2, 2.2); c.beginPath(); for (let j = 0; j < 8; j++) { const an = j / 8 * 6.2832, r = j % 2 ? 1.6 : 4; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); } c.closePath(); fs(c, '#ffe45a', 0.7); c.restore(); }
  } else if (type === 'sweat') {
    c.scale(1, 1); c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(10, 4, 0, 6); c.quadraticCurveTo(-10, 4, 0, -12); c.closePath(); fs(c, '#8fd8ff', 2.4);
  }
}

// ----- senjata di tangan kanan (arah +x lokal = arah lengan bawah) -----
function drawWeapon(c, type, h, B, firing, t, L) {
  c.save(); c.translate(h[0], h[1]); c.rotate(Math.atan2(-Math.cos(B), Math.sin(B)));
  const flash = (x, r) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, 0, 0, x, 0, r); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.4, 'rgba(255,170,60,.85)'); g.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, 0, r, 0, 7); c.fill(); c.restore(); };
  if (type === 'spear') {
    roundRectPath(c, -18, -1, 74, 2, 1); fs(c, '#8a5a30', 0.9);
    c.beginPath(); c.moveTo(54, -3.4); c.lineTo(69, 0); c.lineTo(54, 3.4); c.closePath(); fs(c, '#e6edf8', 1.0);
    c.beginPath(); c.moveTo(48, -2.6); c.lineTo(54, 0); c.lineTo(48, 2.6); c.closePath(); fs(c, '#d42f44', 0.8);
  } else if (type === 'sword') {
    roundRectPath(c, -9, -1, 10, 2, 0.8); fs(c, '#5c3a20', 0.9); roundRectPath(c, 0, -5, 2.4, 10, 1); fs(c, L.gold || '#f0b92c', 0.9);
    c.beginPath(); c.moveTo(2.4, -2); c.lineTo(38, -2); c.lineTo(43, 0); c.lineTo(38, 2); c.lineTo(2.4, 2); c.closePath(); fs(c, '#e1e9f6', 1.0); c.beginPath(); c.moveTo(4, -0.4); c.lineTo(38, -0.4); c.lineWidth = 0.6; c.strokeStyle = '#fff'; c.stroke();
  } else if (type === 'minigun') {
    roundRectPath(c, -10, -5, 18, 10, 2.5); fs(c, '#4c4f60', 1.0); roundRectPath(c, -6, -13, 14, 8, 2); fs(c, '#6b6f86', 0.9);
    const ph = firing ? t * 40 : 0; for (let i = -1; i <= 1; i++) { const yy = i * 2.6 * Math.cos(ph + i); roundRectPath(c, 8, yy - 1.2, 26, 2.4, 1); fs(c, '#3a3c4a', 0.7); }
    roundRectPath(c, 32, -4.6, 4, 9.2, 1.5); fs(c, '#6b6f86', 0.8); if (firing) flash(40, 9 + 4 * Math.sin(t * 90));
  } else if (type === 'bazooka') {
    roundRectPath(c, -22, -4.4, 62, 8.8, 3.6); fs(c, '#5f6b3a', 1.1); roundRectPath(c, -26, -5.6, 8, 11.2, 2); fs(c, '#3d4626', 0.9); roundRectPath(c, 36, -5.6, 6, 11.2, 2); fs(c, '#3d4626', 0.9);
    roundRectPath(c, 0, 4, 5, 8, 1.5); fs(c, '#2d2d34', 0.8); roundRectPath(c, 8, -8.6, 8, 4, 1.2); fs(c, '#2d2d34', 0.8);
    if (firing) { flash(46, 13); c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-30 - i * 6, Math.sin(t * 20 + i) * 3, 4 + i * 2, 0, 7); c.fill(); } }
  } else if (type === 'sniper') {
    roundRectPath(c, -22, -3.2, 22, 6.4, 2.4); fs(c, '#6a4a2a', 1.0); roundRectPath(c, -2, -2.4, 46, 4.8, 1.6); fs(c, '#3e4252', 1.0);
    roundRectPath(c, 42, -1.5, 36, 3, 1.2); fs(c, '#2c2f3a', 0.9); roundRectPath(c, 8, -9, 20, 5, 2.4); fs(c, '#232632', 0.9); c.beginPath(); c.arc(28.5, -6.5, 2.7, 0, 7); fs(c, '#7fd8ff', 0.8);
    c.beginPath(); c.moveTo(30, 2.4); c.lineTo(24, 9); c.lineTo(22, 9); c.lineTo(26, 2.4); c.closePath(); fs(c, '#2c2f3a', 0.8); if (firing) flash(84, 12);
  }
  c.restore();
}

// ----- monster ompreng MBG (nampan makan bergigi, mata bertangkai, kaki sendok-garpu) -----
function drawOmpreng(c, ch, s, t) {
  const P = s.pose, M = s.mood, walking = clamp((s.speed - 0.2) / 0.5, 0, 1), ph = s.phase;
  const ST = '#aeb7ca', STL = '#e4eaf4', STD = '#7a84a2', GUM = '#7a1d3a', GUMD = '#3d0f26', TEETH = '#fff4d6', bob = Math.sin(t * 2 + ch.seed) * 0.6 + Math.abs(Math.sin(ph)) * 2.4 * walking;
  const talk = s.talking ? 1 : 0, down = (P.rot || 0) > 40; let op = clamp(0.3 + (P.aRs - 40) / 120, 0.1, 1); if (talk) op = Math.max(op, 0.62 + 0.38 * Math.abs(Math.sin(t * 11))); if (down) op = 0.06;
  const baseY = 36 - P.crouch * 16 + bob * 0.5, lean = P.lean * 0.5 + walking * 2;
  // kaki sendok & garpu
  [[-33, 1, 'f'], [-13, 1, 's'], [13, -1, 'f'], [33, -1, 's']].forEach(([x, sd, ty], i) => {
    const w = i % 2 ? Math.PI : 0, a = Math.sin(ph + w) * 8 * walking, lift = Math.max(0, Math.cos(ph + w)) * 6 * walking, ox = x < 0 ? -1 : 1, fx = x + ox * 6 + a, fy = 6 + lift;
    tube(c, [[x, baseY + 2], [x + ox * 9, baseY * 0.55 + lift * 0.4], [fx, fy + 3]], 4.6, ST, 1.5);
    if (ty === 'f') { for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(fx + k * 3.2 - 1, fy + 3); c.lineTo(fx + k * 3.6 + ox * 1.5, fy - 3.2); c.lineTo(fx + k * 3.2 + 1, fy + 3); c.closePath(); fs(c, ST, 1.1); } roundRectPath(c, fx - 5.6, fy + 1.6, 11.2, 3.2, 1.4); fs(c, ST, 1.2); }
    else { c.beginPath(); c.ellipse(fx, fy + 1, 7, 3.8, 0, 0, 7); fs(c, STL, 1.3); c.beginPath(); c.ellipse(fx, fy + 1.4, 4.2, 1.8, 0, 0, 7); c.fillStyle = 'rgba(80,90,130,.5)'; c.fill(); }
  });
  c.save(); c.translate(0, baseY); c.rotate(-lean * Math.PI / 180);
  // tutup (rahang atas): dibuka sebesar op
  const Hh = 8 + 46 * op, hx = 36, tx = 40 + 5 * op, hy0 = 40;
  c.beginPath(); c.moveTo(-hx - 3, hy0); c.lineTo(hx + 3, hy0); c.lineTo(tx + 4, hy0 + Hh + 3); c.lineTo(-tx - 4, hy0 + Hh + 3); c.closePath(); fs(c, ST, 2);
  c.beginPath(); c.moveTo(-hx, hy0 + 1); c.lineTo(hx, hy0 + 1); c.lineTo(tx, hy0 + Hh); c.lineTo(-tx, hy0 + Hh); c.closePath(); const gg = c.createLinearGradient(0, hy0, 0, hy0 + Hh); gg.addColorStop(0, GUMD); gg.addColorStop(1, GUM); fs(c, gg, 1.6);
  const nT = 9, th = 4 + 8 * op; for (let i = 0; i < nT; i++) { const x0 = lerp(-tx + 2, tx - 2, i / nT), x1 = lerp(-tx + 2, tx - 2, (i + 1) / nT); c.beginPath(); c.moveTo(x0, hy0 + Hh); c.lineTo((x0 + x1) / 2, hy0 + Hh - th * (i % 2 ? 0.8 : 1.15)); c.lineTo(x1, hy0 + Hh); c.closePath(); fs(c, TEETH, 1.1); }
  for (const sd of [-1, 1]) for (let i = 1; i < 4; i++) { const u = i / 4, xx = sd * lerp(hx, tx, u), yy = lerp(hy0 + 1, hy0 + Hh, u); c.beginPath(); c.moveTo(xx, yy - 3.2); c.lineTo(xx - sd * (3 + 3 * op), yy); c.lineTo(xx, yy + 3.2); c.closePath(); fs(c, TEETH, 1); }
  // bagian dalam nampan
  c.beginPath(); c.moveTo(-40, 24); c.lineTo(40, 24); c.lineTo(36, 42); c.lineTo(-36, 42); c.closePath(); fs(c, '#4f5878', 1.8);
  const cell = (x0, y0, x1, y1, col) => { roundRectPath(c, x0, y0, x1 - x0, y1 - y0, 2.4); fs(c, '#8e98b6', 1.3); roundRectPath(c, x0 + 1.4, y0 + 1.2, x1 - x0 - 2.8, y1 - y0 - 2.4, 2); c.fillStyle = col; c.fill(); };
  cell(-33, 32, -3, 41, '#6fcf38'); cell(3, 32, 33, 41, '#7fd13e'); cell(-35, 25.5, -13, 32.6, '#8a4fc0'); cell(-10, 25.5, 10, 32.6, '#76cf3a'); cell(13, 25.5, 35, 32.6, '#8a4fc0');
  c.fillStyle = 'rgba(190,255,120,.7)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-26 + i * 13, 36 + Math.sin(t * 3 + i) * 0.8, 1.6, 0, 7); c.fill(); }
  // mata bertangkai
  const ang = M.bi < -6, big = M.eo > 1.1 ? 1.2 : 1;
  for (const sd of [-1, 1]) {
    const bx = sd * 16, sw = Math.sin(t * 2.4 + sd) * 2 + (talk ? Math.sin(t * 14) * 1.5 : 0), ex = sd * 18 + sw, ey = 62 + Math.sin(t * 3 + sd * 2) * 1.6 + op * 4 * 0 + (down ? -10 : 0);
    tube(c, [[bx, 34], [bx + sd * 1, 46], [ex, ey - 6]], 5.2, '#d0617a', 1.4);
    c.beginPath(); c.ellipse(ex, ey, 9.2 * big, 9.2 * big * Math.min(1.15, Math.max(0.55, M.eo)), 0, 0, 7); c.fillStyle = '#f7f2bc'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(ex + 2.6, ey - 0.6, 4.4, 0, 7); c.fillStyle = '#6aa83a'; c.fill(); c.beginPath(); c.arc(ex + 2.8, ey - 0.6, 2.1, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(ex + 1.4, ey + 1.2, 1.1, 0, 7); c.fillStyle = '#fff'; c.fill();
    if (ang) { c.beginPath(); c.moveTo(ex - sd * 11, ey + 9); c.lineTo(ex + sd * 9, ey + 4.5 - 6 * 0); c.lineTo(ex + sd * 9, ey + 11); c.lineTo(ex - sd * 11, ey + 12); c.closePath(); c.save(); c.globalAlpha = 0; c.restore(); c.beginPath(); c.moveTo(ex - sd * 10, ey + 1.5); c.lineTo(ex + sd * 10, ey + 8.5); c.lineWidth = 3; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); }
  }
  // sisi depan nampan
  c.beginPath(); c.moveTo(-35, 0); c.lineTo(35, 0); c.lineTo(42, 24); c.lineTo(-42, 24); c.closePath(); const fg = c.createLinearGradient(0, 0, 0, 24); fg.addColorStop(0, STD); fg.addColorStop(0.35, ST); fg.addColorStop(1, STL); fs(c, fg, 2);
  c.beginPath(); c.moveTo(-40, 21); c.lineTo(40, 21); c.lineWidth = 1.2; c.strokeStyle = 'rgba(40,50,90,.4)'; c.stroke(); c.beginPath(); c.moveTo(-32, 5); c.lineTo(-22, 5); c.moveTo(-30, 9); c.lineTo(-24, 9); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
  // gigi bawah
  for (let i = 0; i < 11; i++) { const x0 = lerp(-40, 40, i / 11), x1 = lerp(-40, 40, (i + 1) / 11); c.beginPath(); c.moveTo(x0, 24); c.lineTo((x0 + x1) / 2, 24 + (i % 2 ? 5 : 7.5) + op * 2); c.lineTo(x1, 24); c.closePath(); fs(c, TEETH, 1); }
  // lidah
  const Ln = 14 + 14 * op + (talk ? 8 : 0), wob = Math.sin(t * 6) * 3 + (down ? 4 : 0);
  c.beginPath(); c.moveTo(-5, 26); c.quadraticCurveTo(-8 + wob, 16 - Ln * 0.3, -2 + wob * 1.4, 18 - Ln); c.quadraticCurveTo(7 + wob * 1.4, 20 - Ln, 8 + wob, 14 - Ln * 0.2); c.quadraticCurveTo(8, 22, 6, 26); c.closePath(); fs(c, '#de5f78', 1.6); c.beginPath(); c.moveTo(0 + wob * 0.4, 24); c.lineTo(1 + wob * 1.2, 20 - Ln * 0.8); c.lineWidth = 1; c.strokeStyle = 'rgba(120,20,50,.5)'; c.stroke();
  c.restore();
}

// ----- monster badak (manusia terkutuk) -----
function drawRhino(c, ch, s, t) {
  const P = s.pose, M = s.mood, walking = clamp((s.speed - 0.2) / 0.5, 0, 1), ph = s.phase;
  const SK = '#8d87ac', SKD = '#625c86', SKL = '#bdb7d6', HORN = '#f1e2b9', bob = Math.sin(t * 2 + ch.seed) * 0.5 + Math.abs(Math.sin(ph)) * 2.2 * walking;
  const hipY = 38 - P.crouch * 14 + bob * 0.5, lean = P.lean + walking * 3;
  const ovl = (x, y, rx, ry, col, lw = 1.8) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); fs(c, col, lw); };
  // ekor
  c.beginPath(); c.moveTo(14, hipY + 6); c.quadraticCurveTo(34, hipY + 4 + Math.sin(t * 3) * 3, 30, hipY - 8); c.lineWidth = 5; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = SKD; c.stroke();
  // kaki
  for (const sd of [-1, 1]) {
    const a = Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * 7 * walking * s.dir, lift = Math.max(0, Math.cos(ph + (sd > 0 ? 0 : Math.PI))) * 5 * walking;
    tube(c, [[sd * 10, hipY], [sd * 11 + a, 7 + lift]], 17, SK, 1.7);
    c.beginPath(); c.moveTo(sd * 11 + a - 12, 8.5 + lift); c.quadraticCurveTo(sd * 11 + a, 14 + lift, sd * 11 + a + 12, 8.5 + lift); c.lineTo(sd * 11 + a + 13, 1 + lift); c.lineTo(sd * 11 + a - 13, 1 + lift); c.closePath(); fs(c, SKD, 1.7);
    for (const k of [-1, 0, 1]) { c.beginPath(); c.arc(sd * 11 + a + k * 6, 3 + lift, 1.7, 0, 7); c.fillStyle = HORN; c.fill(); }
  }
  c.save(); c.translate(0, hipY); c.rotate(-lean * Math.PI / 180);
  // celana robek
  c.beginPath(); c.moveTo(-21, 2); c.lineTo(-23, -8); c.lineTo(-15, -5); c.lineTo(-11, -11); c.lineTo(-4, -5); c.lineTo(3, -11); c.lineTo(9, -5); c.lineTo(16, -10); c.lineTo(23, -8); c.lineTo(21, 2); c.closePath(); fs(c, '#8a5a30', 1.7);
  // badan
  ovl(0, 20, 27, 23, SK, 2); ovl(0, 15, 16, 16, SKL, 1.5);
  c.strokeStyle = 'rgba(40,30,80,.45)'; c.lineWidth = 1.2; for (const yy of [8, 14, 20]) { c.beginPath(); c.arc(0, yy + 6, 14, 0.4, 2.74); c.stroke(); }
  c.beginPath(); c.moveTo(-26, 30); c.quadraticCurveTo(-34, 44, -22, 44); c.lineWidth = 1.2; c.stroke();
  // lengan
  const arm = (sd, a, e) => {
    const sx = sd * 25, sy = 34, A = a * Math.PI / 180, B = (a + e) * Math.PI / 180, u = 21, f = 19;
    const el = [sx + Math.sin(A) * u * sd, sy - Math.cos(A) * u], hd = [el[0] + Math.sin(B) * f * sd, el[1] - Math.cos(B) * f];
    tube(c, [[sx, sy], el, hd], 14, SK, 1.8); ovl(hd[0], hd[1], 9, 8.4, SKD, 1.8);
    c.strokeStyle = INK; c.lineWidth = 1.1; for (const k of [-3, 0, 3]) { c.beginPath(); c.moveTo(hd[0] + k, hd[1] - 1); c.lineTo(hd[0] + k, hd[1] - 6); c.stroke(); }
  };
  let aL = P.aLs, aR = P.aRs; if (walking > 0) { const sw = Math.sin(ph) * 22 * walking; aL = lerp(aL, 14 + sw, walking); aR = lerp(aR, 14 - sw, walking); }
  arm(-1, aL, P.aLe); arm(1, aR, P.aRe);
  // kepala
  const hy = 50 + P.crouch * -2; c.save(); c.translate(P.hx, hy); c.rotate(-(P.head + Math.sin(t * 1.5) * 1.2) * Math.PI / 180);
  for (const sd of [-1, 1]) { ovl(sd * 20, 15, 7.5, 7.5, SK, 1.8); ovl(sd * 20, 15, 3.8, 3.8, '#e79ab5', 1); }
  const hg = c.createLinearGradient(0, -20, 0, 20); hg.addColorStop(0, SKL); hg.addColorStop(1, SK); c.beginPath(); c.ellipse(0, 0, 25, 21, 0, 0, 7); c.fillStyle = hg; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
  // moncong
  ovl(0, -8, 15, 9.5, SKL, 1.6); for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 5.4, -6.6, 2.2, 2.8, 0, 0, 7); c.fillStyle = '#3d2f55'; c.fill(); }
  // tanduk
  c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-3, 14, 3, 24); c.quadraticCurveTo(8, 12, 8, 0); c.closePath(); const hgd = c.createLinearGradient(-8, 0, 8, 0); hgd.addColorStop(0, '#fff3d0'); hgd.addColorStop(1, '#d8c490'); fs(c, hgd, 1.8);
  c.beginPath(); c.moveTo(-1, 18); c.lineTo(5, 13); c.moveTo(-3, 11); c.lineTo(5, 7); c.lineWidth = 0.9; c.strokeStyle = 'rgba(90,60,20,.6)'; c.stroke();
  // mata
  const ang = 1 + (M.bi < 0 ? 0 : 0);
  for (const sd of [-1, 1]) { const ex = sd * 12.5, ey = 6; c.beginPath(); c.ellipse(ex, ey, 4.6, 4.0 * Math.min(1.2, Math.max(0.5, M.eo)), 0, 0, 7); c.fillStyle = '#fff6d8'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(ex - sd * 0.8, ey - 0.4, 2.1, 0, 7); c.fillStyle = '#c4162c'; c.fill(); c.beginPath(); c.arc(ex - sd * 0.8, ey - 0.4, 1, 0, 7); c.fillStyle = INK; c.fill();
    const an = M.bi < 0 || M.mouth === 'frown' || M.mouth === 'open' ? 1 : 0.2; c.beginPath(); c.moveTo(ex + sd * 6, ey + 5.6 + (1 - an) * 2); c.lineTo(ex - sd * 5.4, ey + 2.4 - an * 1.4); c.lineWidth = 2.6; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); }
  // mulut / taring
  const roar = s.talking ? 1 : 0, my = -17;
  if (roar) { c.beginPath(); c.ellipse(0, my - 1, 11, 6 + 3 * Math.abs(Math.sin(t * 12)), 0, 0, 7); c.fillStyle = '#6a1626'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 7, my - 4); c.lineTo(sd * 9, my + 3); c.lineTo(sd * 4.6, my - 3); c.closePath(); fs(c, '#fff', 1); } c.beginPath(); c.ellipse(0, my - 4, 6, 2.6, 0, 0, 7); c.fillStyle = '#e8708a'; c.fill(); }
  else { c.beginPath(); c.moveTo(-9, my + 1); c.quadraticCurveTo(0, my - 3, 9, my + 1); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 7, my + 0.6); c.lineTo(sd * 8.4, my + 5); c.lineTo(sd * 4.6, my + 1.6); c.closePath(); fs(c, '#fff', 0.9); } }
  c.restore(); c.restore();
}
