// ============ CERITA: Cuma Teman (Jalan Kaki di Pinggir Kota Malam) ============
// Durasi audio perkiraan: 3.06 menit = 183.6 detik (tanpa subtitle, tanpa whoosh)
const VO_LEN = 183.6;
const GAP0 = VO_LEN, GAP = 0; // ubah GAP0 & GAP jika ingin menyisipkan jeda di tengah/akhir
const VT = a => (GAP > 0 && a > GAP0 ? a + GAP : a);
const DUR = VO_LEN + GAP + 2.0;

const world = new World({ ground: { near: '#3a3f5a', mid: '#444a68' } });
const SFX = []; // [waktu video, jenis, durasi, gain] — tanpa 'whoosh'
const sfx = (t, type, dur = 0.4, g = 0.4) => SFX.push([t, type, dur, g]);

function streetLamp(cx, x, z) {
  world.cyl({ x: cx + x, z, r: 0.09, h: 4.4, col: '#2b3048', seg: 8 });
  world.box({ x: cx + x, y: 4.45, z, w: 0.45, h: 0.25, d: 0.45, col: '#ffd873', em: true, edge: 0, noShadow: true });
}

function building(cx, x, z, w, h, d, col = '#232846', side = '#181c34') {
  world.box({ x: cx + x, z, w, h, d, col, side });
  for (let wy = 2.2; wy < h - 1.5; wy += 2.6) {
    for (let wx = -w / 2 + 1.1; wx <= w / 2 - 1.1; wx += 1.8) {
      if (((Math.abs(Math.round(wx + wy)) + Math.round(x)) % 3) !== 0) {
        world.box({ x: cx + x + wx, y: wy, z: z + d / 2 + 0.04, w: 0.75, h: 1.1, d: 0.08, col: '#ffe08a', em: true, edge: 0, noShadow: true });
      }
    }
  }
}

// AREA 1: Trotoar & jalan pinggir kota malam (x = 0)
(function () {
  const cx = 0;
  world.zone(cx, 2.2, 160, 7.5, '#25293e'); // aspal jalan malam
  world.zone(cx, -1.8, 160, 4.2, '#555c7c'); // trotoar jalan kaki
  for (let x = -36; x <= 36; x += 9) streetLamp(cx, x, -3.4);
  building(cx, -24, -14, 9, 13, 7, '#24294a', '#181c36');
  building(cx, -11, -17, 11, 18, 8, '#1e2340', '#14182e');
  building(cx, 5, -15, 10, 15, 7, '#272d50', '#1a1e38');
  building(cx, 19, -18, 12, 20, 8, '#1d223e', '#13172c');
  building(cx, 34, -14, 9, 12, 7, '#24294a', '#181c36');
  world.hills.push(
    { x: -70, z: -120, w: 140, h: 24, col: '#181e3c', d: 180 },
    { x: 60, z: -135, w: 160, h: 30, col: '#151a36', d: 190 }
  );
})();

// AREA 2: Persimpangan & perpisahan arah di ujung trotoar (x = 90)
(function () {
  const cx = 90;
  world.zone(cx, 2.2, 140, 7.5, '#25293e');
  world.zone(cx, -1.8, 140, 4.2, '#555c7c');
  for (let x = -24; x <= 24; x += 12) streetLamp(cx, x, -3.4);
  building(cx, -14, -15, 10, 14, 7, '#222746', '#161a32');
  building(cx, 12, -16, 11, 17, 7, '#1d223e', '#13172c');
  world.hills.push(
    { x: cx - 50, z: -120, w: 150, h: 26, col: '#181e3c', d: 180 },
    { x: cx + 55, z: -130, w: 150, h: 28, col: '#151a36', d: 190 }
  );
})();

// ---------- tokoh (rancangan baru di luar drawOmpreng) ----------
const raka = new Char({
  id: 'raka',
  kind: 'knight',
  height: 1.82,
  look: {
    noCape: true,
    noPlume: true,
    bare: true,
    noScab: true,
    hair: '#22202e',
    skin: '#e8c9a8',
    cloth: '#3d5a80',
    clothDk: '#263b56',
    pants: '#2b2d42'
  }
});

const naya = new Char({
  id: 'naya',
  kind: 'queen',
  height: 1.72,
  look: {
    hair: '#3a241b',
    skin: '#f2d6bd',
    cloth: '#d48c9e',
    clothDk: '#9e5d6e'
  }
});

// Babak 1 (0 - 35s): jalan berdampingan di trotoar malam
raka.at(-5.0, -1.5).show(0, 150)
  .go(0.5, 18.0, 2.5, -1.5, 'lin').mood(0, 'happy').emote(2.0, 12.0, 'heart', 4);
naya.at(-3.4, -1.3).show(0, 150)
  .go(0.5, 18.0, 4.1, -1.3, 'lin').mood(0, 'happy').talk(6.0, 11.5);

// Babak 2 (35 - 75s): mengingat momen kecil & harapan yang tumbuh sendiri
raka.go(35.0, 58.0, 12.0, -1.5, 'lin').mood(35.0, 'calm').emote(42.0, 56.0, 'spark', 4);
naya.go(35.0, 58.0, 13.6, -1.3, 'lin').mood(35.0, 'happy').pose(43.0, 'wave', 0.4);

// Babak 3 (75 - 115s): berhenti di bawah lampu jalan & kalimat "cuma teman"
raka.go(75.0, 82.0, 18.0, -1.5, 'io').pose(82.5, 'open', 0.5).talk(83.0, 89.5);
naya.go(75.0, 82.0, 19.5, -1.4, 'io').face(82.5, -1).pose(92.0, 'shrug', 0.4).mood(92.0, 'calm').talk(93.5, 98.5);

// Babak 4 (115 - 150s): sadar diri di tengah kota malam
raka.pose(115.5, 'tired', 0.6).mood(115.5, 'sad').emote(118.0, 132.0, 'sweat', 3);
naya.mood(116.0, 'happy').pose(126.0, 'wave', 0.4);

// Babak 5 (150 - 183.6s): berpisah arah & Raka melangkah sendirian
naya.pose(150.5, 'wave', 0.5).go(152.0, 162.0, 28.0, -1.3, 'lin').show(150.0, 162.5);
raka.jump(150.0, 86.0, -1.5).face(150.0, 1).pose(151.0, 'idle', 0.4).mood(151.0, 'sad')
  .go(156.0, DUR, 104.0, -1.5, 'lin').pose(156.0, 'tired', 0.5);

// Efek suara halus (tanpa whoosh)
sfx(1.2, 'pop', 0.12, 0.25);
sfx(2.0, 'step', 16.0, 0.25);
sfx(36.0, 'step', 20.0, 0.25);
sfx(98.5, 'thud', 0.45, 0.55);
sfx(99.0, 'zap', 0.35, 0.25);
sfx(116.0, 'thud', 0.35, 0.3);
sfx(157.0, 'step', 18.0, 0.25);

const shots = [
  { t0: 0, t1: 35, pos0: [-2.0, 1.5, 4.5], pos1: [5.5, 1.6, 4.2], look0: [-4.0, 1.2, -1.4], look1: [3.5, 1.2, -1.4], fov0: 46, blur0: 0.35, ease: 'lin' },
  { t0: 35, t1: 75, pos0: { c: 'raka', o: [1.5, 1.3, 4.2] }, pos1: { c: 'raka', o: [1.0, 1.3, 3.8] }, look0: { c: 'raka', o: [0.4, 1.2, 0] }, look1: { c: 'raka', o: [0.4, 1.2, 0] }, fov0: 44, blur0: 0.55, focus: 'raka', ease: 'lin' },
  { t0: 75, t1: 92, pos0: [18.8, 1.45, 4.8], pos1: [18.8, 1.45, 4.0], look0: [18.8, 1.25, -1.4], look1: [18.8, 1.25, -1.4], fov0: 44, blur0: 0.5 },
  { t0: 92, t1: 115, pos0: { c: 'naya', o: [-1.1, 1.3, 3.6] }, pos1: { c: 'naya', o: [-0.8, 1.3, 3.2] }, look0: { c: 'naya', o: [0, 1.25, 0] }, look1: { c: 'naya', o: [0, 1.25, 0] }, fov0: 42, blur0: 0.75, focus: 'naya' },
  { t0: 115, t1: 150, pos0: { c: 'raka', o: [0.8, 1.3, 3.8] }, pos1: { c: 'raka', o: [0.5, 1.35, 3.4] }, look0: { c: 'raka', o: [0, 1.2, 0] }, look1: { c: 'raka', o: [0, 1.2, 0] }, fov0: 42, blur0: 0.8, focus: 'raka' },
  { t0: 150, t1: DUR, pos0: [88.0, 1.6, 6.2], pos1: [106.0, 2.4, 8.5], look0: [90.0, 1.3, -1.5], look1: [104.0, 1.4, -1.5], fov0: 46, blur0: 0.4, ease: 'lin' },
];

const fx = [
  { type: 'dots', t0: 0, t1: DUR, x0: -10, x1: 110, z0: -10, z1: 4, n: 45, h: 4, col: '#ffd873', size: 0.035, seed: 11, speed: 0.35 },
];

const STORY = {
  fps: 30,
  duration: DUR,
  world,
  chars: [raka, naya],
  shots,
  fx,
  sfx: SFX,
  sky: { top: '#0b1034', mid: '#1f2a66', hor: '#5a4a90', sun: [-0.3, 0.25, -0.9] },
  fog: '#2a2f5c',
  fogDensity: 0.0085,
  shadowCol: '#0a0a24',
  shadowA: 0.36,
  blurScale: 1,
  fadeIn: 0.6,
  fadeOut: 1.0,
  vo: { gapAt: GAP0, gap: GAP },
};
y: 3.3, z: -1.7, w: 3.8, h: 2.6, pts: [0.1, 0.2, 0.34, 0.56, 0.92, 0.72, 0.46, 0.3, 0.27], f: t => (t - 6.3) / 4.6, vis: [5.8, 11.7] });
  sg({ x: cx, y: 5.6, z: -1.6, s: 0.5, text: 'INFLASI LIAR', bg: '#fff0f0', fg: '#b02020', f: pop(7.0), vis: [7.0, 9.1] });
  sg({ x: cx, y: 5.6, z: -1.6, s: 0.5, text: 'LANGSUNG MENGEREM', bg: '#ffe9a8', fg: '#a8581a', f: pop(9.1), vis: [9.1, 10.6] });
  sg({ x: cx, y: 5.6, z: -1.6, s: 0.5, text: 'HARGA STABIL', bg: '#d8f2c8', fg: '#1d6a3a', f: pop(10.6), vis: [10.6, 11.7] });
  pole(cx - 15, 4); tree(cx - 14, -3, 1.1, 14); tree(cx + 15, -3, 1.0, 15); tree(cx - 9, 4, 0.9, 16);
  world.hills.push({ x: cx - 70, z: -140, w: 150, h: 28, col: '#9ab8c8', d: 230 }, { x: cx + 60, z: -150, w: 170, h: 34, col: '#8aaabd', d: 240 });
})();

// ======================= AREA C: pelabuhan (x=140) =======================
(function () {
  const cx = 140;
  world.zone(cx, 1, 46, 14, '#c0b8a4');
  world.zone(cx, -14, 70, 22, '#4a9fd0', { water: true });
  world.zone(cx, 12, 80, 9, '#8d939e');
  // kapal kargo
  world.box({ x: cx - 7, y: 0, z: -11, w: 14, h: 2.4, d: 4.6, col: '#d8503a', side: '#a83a28', top: '#7a2a20' });
  world.box({ x: cx - 12, y: 2.4, z: -11, w: 3.4, h: 3.2, d: 3.6, col: '#f4f0e6', side: '#d4cfc0' });
  world.box({ x: cx - 12, y: 5.6, z: -11, w: 2.4, h: 0.8, d: 2.8, col: '#a8d8ee', em: true });
  [['#3a8f9f', 0], ['#f0b848', 1], ['#d8503a', 2], ['#4a9a52', 3]].forEach(([c, i]) => world.box({ x: cx - 8 + i * 2.7, y: 2.4, z: -11, w: 2.5, h: 1.3, d: 2.4, col: c }));
  // derek
  world.box({ x: cx + 8, z: -4.2, w: 0.7, h: 8.4, d: 0.7, col: '#f0b848', side: '#c9922a' });
  world.box({ x: cx + 4, y: 8.4, z: -4.2, w: 9.4, h: 0.6, d: 0.7, col: '#f0b848', side: '#c9922a' });
  world.cyl({ x: cx + 1, z: -4.2, r: 0.04, h: 4.2, col: '#444444', seg: 4, y: 4.2 });
  // peti kemas (hilang saat ekspor seret)
  const cc = ['#3a8f9f', '#f0b848', '#d8503a', '#4a9a52', '#7a56b8', '#e08a3a'];
  for (let i = 0; i < 6; i++) world.box({ x: cx - 9 + (i % 3) * 2.8, y: Math.floor(i / 3) * 1.3, z: -2.6, w: 2.6, h: 1.3, d: 1.1, col: cc[i], vis: [11, 41.5] });
  for (let i = 0; i < 3; i++) world.box({ x: cx - 9 + i * 2.8, y: 0, z: -2.6, w: 2.6, h: 1.3, d: 1.1, col: cc[(i + 2) % 6], vis: [41.4, 43.2] });
  sg({ x: cx, y: 3.9, z: -0.6, s: 0.55, text: 'TANPA TUKAR UANG', bg: '#d8f2c8', fg: '#1d6a3a', f: pop(12.4), vis: [12.4, 14.9], bob: 1.8 });
  world.cyl({ x: cx + 3.6, z: -1.2, r: 0.08, h: 1.7, col: '#6a5a4a', seg: 6, vis: [41.0, 43.1] }); world.cyl({ x: cx + 6.4, z: -1.2, r: 0.08, h: 1.7, col: '#6a5a4a', seg: 6, vis: [41.0, 43.1] });
  world.add({ k: 'chart', x: cx + 5.0, y: 2.9, z: -1.2, w: 3.0, h: 2.2, pts: [0.92, 0.84, 0.62, 0.4, 0.24, 0.12], f: t => (t - 41.2) / 1.6, vis: [41.0, 43.1] });
  sg({ x: cx + 5.0, y: 4.7, z: -1.2, s: 0.4, text: 'EKSPOR SERET', bg: '#fff0f0', fg: '#b02020', f: pop(41.8), vis: [41.8, 43.1] });
  pole(cx - 19, 4); pole(cx + 19, 4);
  world.hills.push({ x: cx - 70, z: -140, w: 150, h: 28, col: '#9ab8c8', d: 230 }, { x: cx + 60, z: -150, w: 170, h: 34, col: '#8aaabd', d: 240 });
})();

// ======================= AREA D: bank sentral (x=210) =======================
(function () {
  const cx = 210;
  world.zone(cx, -2, 42, 26, '#d4d6d2');
  bankFacade(cx);
  sg({ x: cx, y: 4.7, z: -5.0, s: 1.0, text: 'BANK SENTRAL', bg: '#fff0c0', fg: '#245a82', vis: [14.9, 17.8] });
  sg({ x: cx, y: 6.3, z: -5.0, s: 0.7, text: 'ADA HARGANYA...', bg: '#fff0f0', fg: '#a02020', f: pop(16.0), vis: [16.0, 17.8], bob: 1.6 });
  // meja + panel kendali
  world.box({ x: cx + 0.4, z: -2.6, w: 3.6, h: 0.92, d: 1.3, col: '#6a3f26', side: '#4a2a1a', top: '#8a5a38' });
  world.box({ x: cx + 1.6, z: -2.6, w: 1.5, h: 1.2, d: 0.9, col: '#5a6a7a', side: '#3f4a58', top: '#7a8a9a' });
  for (let i = 0; i < 3; i++) {
    world.sph({ x: cx + 1.1 + i * 0.5, y: 1.35, z: -2.15, r: 0.13, col: '#4acb6a', em: true, edge: 0, noShadow: true, vis: [14.9, 19.4] });
    world.sph({ x: cx + 1.1 + i * 0.5, y: 1.35, z: -2.15, r: 0.13, col: '#8a8f98', edge: 0, noShadow: true, vis: [19.4, 25.4] });
  }
  sg({ x: cx + 0.4, y: 3.3, z: -2.2, s: 0.4, text: 'KENDALI MONETER', bg: '#d8f2c8', fg: '#1d6a3a', f: pop(18.0), vis: [18.0, 19.4], bob: 2 });
  sg({ x: cx + 0.4, y: 3.3, z: -2.2, s: 0.4, text: 'KENDALI HILANG', bg: '#fff0f0', fg: '#b02020', f: pop(19.4), vis: [19.4, 22.2], bob: 2 });
  sg({ x: cx + 1.6, y: 2.6, z: -2.0, s: 0.4, text: 'US$', bg: '#dbe8ff', fg: '#1f4a8a', f: pop(20.2), vis: [20.2, 22.2], bob: 1.8 });
  // mesin cetak uang (tak bisa dipakai)
  world.box({ x: cx + 3.0, z: -4.2, w: 2.8, h: 2.2, d: 2.2, col: '#7a8aa8', side: '#56668a', top: '#93a2bf', vis: [22.2, 25.4] });
  world.box({ x: cx + 3.0, y: 2.2, z: -4.2, w: 2.0, h: 0.5, d: 1.6, col: '#56668a', vis: [22.2, 25.4] });
  world.box({ x: cx + 3.0, y: 1.5, z: -3.0, w: 0.5, h: 0.3, d: 0.1, col: '#ff4a3a', em: true, edge: 0, vis: [22.2, 25.4] });
  sg({ x: cx + 3.0, y: 4.9, z: -3.6, s: 0.4, text: 'MESIN CETAK UANG', bg: '#e9e0c8', fg: '#6a3a1a', vis: [22.2, 25.4], bob: 1.6 });
  sg({ x: cx + 3.0, y: 5.9, z: -3.6, s: 0.45, text: t => Math.floor(t * 3) % 2 ? '!! DARURAT !!' : 'DARURAT', bg: '#fff0f0', fg: '#b02020', vis: [22.5, 25.4], bob: 0 });
  sg({ x: cx + 3.0, y: 3.8, z: -1.8, s: 0.4, text: 'TAK BISA CETAK', bg: '#ffe0d0', fg: '#a02020', f: pop(23.3), vis: [23.3, 25.4], bob: 2.2 });
  pole(cx - 17, 3); tree(cx + 17, 1, 1.1, 22); tree(cx - 16, -3, 1.0, 23);
  world.hills.push({ x: cx - 70, z: -140, w: 150, h: 28, col: '#9ab8c8', d: 230 }, { x: cx + 60, z: -150, w: 170, h: 34, col: '#8aaabd', d: 240 });
})();

// ======================= AREA E: dua grafik suku bunga (x=280) =======================
(function () {
  const cx = 280;
  world.zone(cx, -2, 44, 26, '#ccd4da');
  building(cx - 14, -13, 8, 10, 6, '#f0d9b0', '#c9b088'); building(cx + 14, -13, 8, 12, 6, '#9fc3d6', '#7fa3b6'); building(cx, -17, 10, 9, 6, '#c9d8a8', '#a8b888');
  for (const dx of [-1.9, 1.9]) for (const sx of [-1, 1]) world.cyl({ x: cx + dx + sx * 1.8, z: -2.6, r: 0.09, h: 1.9, col: '#6a5a4a', seg: 6 });
  world.add({ k: 'chart', x: cx - 1.9, y: 3.4, z: -2.6, w: 3.2, h: 2.5, pts: [0.12, 0.2, 0.34, 0.52, 0.74, 0.95], f: t => (t - 25.8) / 2.6, vis: [25.4, 31.4] });
  world.add({ k: 'chart', x: cx + 1.9, y: 3.4, z: -2.6, w: 3.2, h: 2.5, pts: [0.78, 0.7, 0.55, 0.36, 0.2, 0.1], f: t => (t - 29.0) / 1.9, vis: [28.8, 31.4], col: '#2f6fb0' });
  sg({ x: cx - 1.9, y: 5.8, z: -2.6, s: 0.5, text: 'SUKU BUNGA AS', bg: '#dbe8ff', fg: '#1f4a8a', f: pop(26.0), vis: [25.8, 31.4], bob: 2 });
  sg({ x: cx + 1.9, y: 5.8, z: -2.6, s: 0.5, text: 'EKONOMI LOKAL', bg: '#ffe9a8', fg: '#8a3a10', f: pop(29.2), vis: [29.2, 31.4], bob: 2 });
  tree(cx - 10, 3, 1.1, 31); tree(cx + 11, 3, 1.0, 32); pole(cx - 17, 4);
  world.hills.push({ x: cx - 60, z: -140, w: 150, h: 28, col: '#9ab8c8', d: 230 }, { x: cx + 70, z: -150, w: 170, h: 34, col: '#8aaabd', d: 240 });
})();

// ======================= AREA F: pasar warga (x=350) =======================
(function () {
  const cx = 350;
  world.zone(cx, -2, 44, 26, '#cbd3d8');
  building(cx - 12, -14, 8, 9, 6, '#e8eef2', '#b8c8d2'); building(cx + 13, -14, 8, 11, 6, '#f0d9b0', '#c9b088');
  stall(cx + 2.6, -5, '#4a9a52');
  world.box({ x: cx - 4.8, z: -4.4, w: 2.4, h: 0.9, d: 1.1, col: '#b8834f', side: '#8a5f38', top: '#d9a66c' });
  coins(cx + 1.6, 1.0, -4.1, 4, [31.4, 38]); coins(cx + 2.2, 1.0, -4.1, 6, [31.4, 38]); coins(cx + 2.8, 1.0, -4.1, 3, [31.4, 38]);
  bills(cx + 3.6, 1.0, -4.1, 0.6, 0.15, [31.4, 38]);
  sg({ x: cx + 0.4, y: 4.6, z: -3.6, s: 0.55, text: 'PECAHAN US$', bg: '#d8f2c8', fg: '#1d6a3a', f: pop(31.8), vis: [31.8, 35.0], bob: 2 });
  world.add({ k: 'sign', x: cx + 3.8, y: 4.7, z: -4.2, s: 0.7, text: t => t < 36.3 ? 'US$ 0,74' : 'US$ 1', bg: '#ffe9a8', fg: '#c02a2a', f: t => t < 36.3 ? 1 : easeOutBack(clamp((t - 36.3) / 0.3, 0, 1)), vis: [35.0, 38.0], bob: 1.6 });
  sg({ x: cx + 1.2, y: 6.0, z: -4.2, s: 0.5, text: 'DIBULATKAN NAIK', bg: '#fff0f0', fg: '#b02020', f: pop(36.7), vis: [36.7, 38.0], bob: 2 });
  tree(cx - 16, -2, 1.1, 41); tree(cx + 17, 2, 1.0, 42); pole(cx + 17, 5);
  world.hills.push({ x: cx - 60, z: -140, w: 150, h: 28, col: '#9ab8c8', d: 230 }, { x: cx + 70, z: -150, w: 170, h: 34, col: '#8aaabd', d: 240 });
})();

// ======================= AREA G: brankas cadangan dolar (x=420) =======================
(function () {
  const cx = 420;
  world.zone(cx, -2, 44, 26, '#d2d6d8');
  world.box({ x: cx, z: -9, w: 18, h: 6, d: 2.0, col: '#8a95a3', side: '#6a7684', top: '#a4aebb' });
  world.box({ x: cx, y: 0, z: -7.9, w: 4.4, h: 3.6, d: 0.3, col: '#5a6672', side: '#444e5a' });
  world.box({ x: cx, y: 1.0, z: -7.7, w: 1.6, h: 0.3, d: 0.15, col: '#d8c060' });
  world.box({ x: cx, y: 0.35, z: -7.7, w: 0.3, h: 1.6, d: 0.15, col: '#d8c060' });
  for (let k = 0; k < 5; k++) {
    const x = cx - 3.4 + k * 1.7;
    bills(x, 0, -4.2, 1.2, 1.4, [38, 43.2 + (4 - k) * 0.5 + 0.2]);
    bills(x, 1.4, -4.2, 1.2, 0.7 - 0.08 * k, [38, 43.2 + (4 - k) * 0.5 + 0.2]);
  }
  sg({ x: cx, y: 4.6, z: -3.4, s: 0.55, text: 'CADANGAN DOLAR', bg: '#d8f2c8', fg: '#1d6a3a', f: pop(38.4), vis: [38.4, 41.0], bob: 1.8 });
  sg({ x: cx, y: 4.6, z: -3.4, s: 0.55, text: 'CADANGAN MENIPIS', bg: '#fff0f0', fg: '#b02020', f: pop(43.4), vis: [43.4, 45.6], bob: 2.2 });
  tree(cx - 15, 1, 1.1, 51); tree(cx + 15, 2, 1.0, 52); pole(cx + 17, 4);
  world.hills.push({ x: cx - 70, z: -140, w: 150, h: 28, col: '#9ab8c8', d: 230 }, { x: cx + 60, z: -150, w: 170, h: 34, col: '#8aaabd', d: 240 });
})();

// ======================= AREA H: timbangan stabil vs kedaulatan (x=490) =======================
(function () {
  const cx = 490;
  world.zone(cx, -2, 44, 26, '#d2dade');
  world.zone(cx, 12, 80, 9, '#8d939e');
  building(cx - 14, -14, 8, 10, 6, '#e8eef2', '#b8c8d2'); building(cx + 14, -14, 8, 12, 6, '#9fc3d6', '#7fa3b6'); building(cx, -19, 10, 11, 6, '#f0d9b0', '#c9b088');
  world.box({ x: cx, z: -1, w: 2.2, h: 0.5, d: 1.8, col: '#8a95a3', side: '#6a7684', top: '#a4aebb' });
  world.cyl({ x: cx, y: 0.5, z: -1, r: 0.16, h: 3.1, col: '#c9a14a', seg: 10 });
  world.sph({ x: cx, y: 3.7, z: -1, r: 0.3, col: '#f0c030' });
  function scale(tz, vis) {
    const th = tz * Math.PI / 180, L = 2.2, c = Math.cos(th), s = Math.sin(th), py = 3.6;
    world.box({ x: cx, y: py - 0.11, z: -1, w: 4.7, h: 0.22, d: 0.35, tz, col: '#c9a14a', side: '#a8812e', vis });
    const ends = [[cx - L * c, py - L * s], [cx + L * c, py + L * s]];
    ends.forEach(([ex, ey]) => {
      world.cyl({ x: ex, y: ey - 1.5, z: -1, r: 0.03, h: 1.5, col: '#6a5a4a', seg: 6, vis });
      world.box({ x: ex, y: ey - 1.65, z: -1, w: 1.5, h: 0.14, d: 1.1, col: '#8a6a4a', vis });
    });
    bills(ends[0][0], ends[0][1] - 1.51, -1, 1.0, 0.8, vis);
    world.sph({ x: ends[1][0], y: ends[1][1] - 1.51 + 0.55, z: -1, r: 0.48, col: '#f0c030', vis });
    sg({ x: ends[0][0], y: ends[0][1] + 0.9, z: -1, s: 0.42, text: 'STABILITAS', bg: '#d8f2c8', fg: '#1d6a3a', vis, bob: 2 });
    sg({ x: ends[1][0], y: ends[1][1] + 0.9, z: -1, s: 0.42, text: 'KEDAULATAN', bg: '#ffe08a', fg: '#7a4a10', vis, bob: 2.4 });
  }
  scale(12, [45.6, 49.0]); scale(0, [49.0, 50.8]); scale(-10, [50.8, 60]);
  sg({ x: cx, y: 6.0, z: -1, s: 0.42, text: 'KONSEKUENSI JANGKA PANJANG', bg: '#fff0f0', fg: '#a02020', f: pop(50.8), vis: [50.8, 60], bob: 1.6 });
  tree(cx - 16, 2, 1.1, 61); tree(cx + 16, 2, 1.0, 62); pole(cx + 18, 4);
  world.hills.push({ x: cx - 70, z: -140, w: 150, h: 28, col: '#9ab8c8', d: 230 }, { x: cx + 60, z: -150, w: 170, h: 34, col: '#8aaabd', d: 240 });
})();

// ---------- karakter ----------
const mkc = (id, h, look, extra) => new Char(Object.assign({ id, kind: 'civil', height: h, look, popAll: true }, extra || {}));
const ofc = mkc('ofc', 1.8, { shirt: '#26405e', shirtDk: '#1b2f47', pants: '#26405e', hair: '#2a2a2a', jacket: true, tie: '#c92d3d' });
const toko = mkc('toko', 1.7, { shirt: '#f0b848', shirtDk: '#c8922a', pants: '#4a3a2a', hair: '#1f1510', apron: '#d8503a', short: true });
const dina = mkc('dina', 1.66, { shirt: '#e0687a', shirtDk: '#b8485c', pants: '#4a4a7a', hair: '#3a2418', longHair: true, short: true });
const budi = mkc('budi', 1.78, { shirt: '#4a7fc0', shirtDk: '#35609a', pants: '#5a4a3a', hair: '#1f1510', short: true });
const ibu = mkc('ibu', 1.58, { shirt: '#8a56b8', shirtDk: '#6a3f96', pants: '#3a3a5a', hair: '#2a1b14', longHair: true, short: true });
const kuli = mkc('kuli', 1.74, { shirt: '#e08a3a', shirtDk: '#b86a22', pants: '#3a4a5a', hair: '#2a1b14', short: true });
const asing = mkc('asing', 1.8, { shirt: '#f4f0e6', shirtDk: '#d4cfc0', pants: '#3a4a6a', hair: '#8a6a3a', jacket: true, inner: '#5ac0c8', shades: true, glasses: true });
const gub = mkc('gub', 1.74, { shirt: '#1f2a44', shirtDk: '#161f33', pants: '#1f2a44', hair: '#9a9a9a', jacket: true, tie: '#f0b92c', glasses: true });
const nadia = mkc('nadia', 1.68, { shirt: '#7a56b8', shirtDk: '#5e3f96', pants: '#3a3a5a', hair: '#2a1b14', glasses: true, jacket: true, inner: '#f4eefa', longHair: true });
const chars = [ofc, toko, dina, budi, ibu, kuli, asing, gub, nadia];

// ===== A1 pengumuman 0 - 3.2 =====
ofc.show(0, 3.2).at(2.5, -2.3).pose(0, 'point').mood(0, 'calm').pose(1.5, 'open', 0.4).mood(1.6, 'happy').pose(2.5, 'hold', 0.3).mood(2.5, 'calm');
dina.show(0, 3.2).at(0.4, 0.5).pose(0, 'idle').mood(0, 'neutral').pose(1.6, 'surprise', 0.3).mood(1.8, 'shock');
budi.show(0, 3.2).at(-1.2, -0.3).pose(0, 'hips').mood(0, 'neutral').pose(2.0, 'surprise', 0.3).mood(2.1, 'shock').emote(2.3, 3.2, 'bang', 5);
ibu.show(0, 3.2).at(-2.4, 0.2).pose(0, 'idle').mood(0, 'neutral').pose(1.8, 'shrug', 0.3).mood(1.9, 'sad');
// ===== A2 toko ganti harga 3.2 - 5.8 =====
toko.show(3.2, 5.8).at(-5.8, -3.4).pose(3.2, 'hold').mood(3.2, 'neutral').pose(3.9, 'surprise', 0.3).mood(3.9, 'shock').pose(4.6, 'hold', 0.3).mood(4.8, 'sad');
dina.show(3.2, 5.8).jump(3.2, -4.0, -0.2).face(3.2, 1, true).pose(3.2, 'idle').mood(3.2, 'shock').pose(4.2, 'shrug', 0.3).mood(4.2, 'sad');
budi.show(3.2, 5.8).jump(3.2, -7.4, 0.2).face(3.2, -1, true).pose(3.2, 'idle').mood(3.2, 'neutral').pose(4.6, 'hips', 0.3).mood(4.7, 'shock');
// ===== B jalan niaga 5.8 - 11.7 =====
dina.show(5.8, 11.7).jump(5.8, 68.7, 1.3).face(5.8, 1, true).pose(5.8, 'idle').mood(5.8, 'shock').pose(7.2, 'point', 0.4).mood(7.4, 'shock').pose(9.3, 'hold', 0.4).mood(9.3, 'happy').pose(10.7, 'cheer', 0.4).mood(10.7, 'laugh');
budi.show(5.8, 11.7).jump(5.8, 71.3, 1.5).face(5.8, -1, true).pose(5.8, 'hips').mood(5.8, 'tired').emote(7.4, 9.1, 'sweat', 4).pose(9.3, 'surprise', 0.3).mood(9.3, 'happy').pose(10.8, 'cross', 0.4).mood(10.8, 'happy');
toko.show(5.8, 11.7).jump(5.8, 70.2, -4.0).pose(5.8, 'hold').mood(5.8, 'sad').pose(9.3, 'open', 0.4).mood(9.3, 'happy').pose(10.9, 'cheer', 0.3).mood(10.9, 'laugh');
// ===== C pelabuhan 11.7 - 14.9 =====
kuli.show(11.7, 14.9).at(139.6, 0.6).face(11.7, 1, true).pose(11.7, 'idle').mood(11.7, 'neutral').pose(12.5, 'hold', 0.4).mood(12.5, 'happy').pose(13.1, 'point', 0.3).mood(13.1, 'laugh');
asing.show(11.7, 14.9).at(141.6, 0.9).face(11.7, -1, true).pose(11.7, 'idle').mood(11.7, 'neutral').pose(12.5, 'open', 0.4).mood(12.5, 'happy').pose(13.4, 'cheer', 0.4).mood(13.4, 'grin');
// ===== D1 / D2 / D3 bank sentral 14.9 - 25.4 =====
gub.show(14.9, 25.4).at(209.6, -1.2).pose(14.9, 'cross').mood(14.9, 'calm').pose(16.0, 'hips', 0.4).mood(16.0, 'tired')
  .jump(17.8, 210.4, -1.7).pose(17.8, 'hold', 0.3).mood(17.8, 'calm').pose(19.4, 'surprise', 0.3).mood(19.4, 'shock').emote(19.6, 22.2, 'sweat', 5)
  .jump(22.2, 211.1, 0.0).face(22.2, 1, true).pose(22.2, 'shrug', 0.3).mood(22.2, 'sad').pose(23.4, 'point', 0.3).mood(23.4, 'shock').emote(23.6, 25.4, 'sweat', 5);
// ===== E grafik suku bunga 25.4 - 31.4 =====
nadia.show(25.4, 31.4).at(278.9, 1.5).face(25.4, 1, true).pose(25.4, 'point', 0.3).mood(25.4, 'calm').pose(28.6, 'hold', 0.3).mood(28.8, 'shock');
kuli.show(25.4, 31.4).jump(25.4, 282.8, 1.6).face(25.4, -1, true).pose(25.4, 'idle').mood(25.4, 'neutral').pose(29.0, 'shrug', 0.3).mood(29.2, 'sad').emote(29.4, 31.4, 'sweat', 5);
// ===== F pasar warga 31.4 - 38.0 =====
dina.show(31.4, 38.0).jump(31.4, 349.4, 0.8).face(31.4, 1, true).pose(31.4, 'hold').mood(31.4, 'neutral').emote(32.0, 34.8, 'dizzy', 5).pose(35.2, 'surprise', 0.3).mood(35.4, 'shock').pose(36.6, 'shrug', 0.3).mood(36.6, 'sad');
budi.show(31.4, 38.0).jump(31.4, 351.4, 1.7).face(31.4, -1, true).pose(31.4, 'hold').mood(31.4, 'shock').pose(33.0, 'shrug', 0.3).mood(33.0, 'sad').pose(36.6, 'hips', 0.3).mood(36.6, 'angry').emote(36.8, 38.0, 'bang', 5);
ibu.show(31.4, 38.0).jump(31.4, 347.6, 1.3).face(31.4, 1, true).pose(31.4, 'idle').mood(31.4, 'shock').pose(33.4, 'surprise', 0.3).mood(33.4, 'neutral');
toko.show(31.4, 38.0).jump(31.4, 352.6, -3.5).pose(31.4, 'open').mood(31.4, 'happy').pose(36.3, 'cross', 0.3).mood(36.4, 'smug');
// ===== G1 brankas 38.0 - 41.0 =====
gub.show(38.0, 41.0).jump(38.0, 419.4, -1.2).pose(38.0, 'hold').mood(38.0, 'calm').pose(39.0, 'open', 0.4).mood(39.1, 'happy').pose(40.2, 'point', 0.3).mood(40.2, 'calm');
// ===== C2 pelabuhan sepi 41.0 - 43.1 =====
kuli.show(41.0, 43.1).jump(41.0, 141.6, 1.0).face(41.0, 1, true).pose(41.0, 'tired').mood(41.0, 'sad').emote(41.4, 43.1, 'sweat', 5);
asing.show(41.0, 43.1).jump(41.0, 143.2, 1.4).face(41.0, -1, true).pose(41.0, 'shrug').mood(41.0, 'sad');
// ===== G2 cadangan menipis 43.1 - 45.6 =====
gub.show(43.1, 45.6).jump(43.1, 420.0, -1.2).pose(43.1, 'surprise', 0.3).mood(43.1, 'shock').emote(43.4, 45.6, 'sweat', 5).pose(44.5, 'tired', 0.4).mood(44.6, 'sad');
// ===== H timbangan 45.6 - DUR =====
dina.show(45.6, DUR).jump(45.6, 488.0, 2.6).face(45.6, 1, true).pose(45.6, 'idle').mood(45.6, 'happy').pose(49.0, 'hold', 0.4).mood(49.2, 'sad');
budi.show(45.6, DUR).jump(45.6, 492.0, 2.6).face(45.6, -1, true).pose(45.6, 'cheer', 0.3).mood(45.6, 'happy').pose(49.2, 'cross', 0.4).mood(49.4, 'neutral').pose(51.0, 'hips', 0.4).mood(51.0, 'sad');
nadia.show(45.6, DUR).jump(45.6, 490.0, 3.0).pose(45.6, 'point', 0.3).mood(45.6, 'calm').pose(50.9, 'hold', 0.3).mood(51.0, 'calm');

// ---------- kamera ----------
const shots = [
  { t0: 0, t1: 3.2, pos0: [1.8, 1.9, 8.6], pos1: [2.4, 1.9, 7.4], look0: [2.0, 1.9, -2.5], look1: [2.4, 2.0, -2.5], fov0: 48, fov1: 45, blur0: 0.25 },
  { t0: 3.2, t1: 5.8, pos0: [-5.2, 1.7, 4.6], pos1: [-5.8, 1.7, 3.8], look0: [-5.6, 2.0, -3], look1: [-5.8, 2.1, -3], fov0: 46, fov1: 44, blur0: 0.5, focus: 'toko' },
  { t0: 5.8, t1: 8.7, pos0: [69.6, 2.0, 9.4], pos1: [70.0, 2.1, 8.2], look0: [70, 2.8, -1.6], look1: [70, 2.8, -1.6], fov0: 50, fov1: 48, blur0: 0.3 },
  { t0: 8.7, t1: 11.7, pos0: [69.8, 1.9, 8.8], pos1: [70.2, 1.9, 7.8], look0: [70, 2.6, -0.8], look1: [70, 2.7, -0.8], fov0: 48, fov1: 46, blur0: 0.25 },
  { t0: 11.7, t1: 14.9, pos0: [140.0, 1.8, 8.8], pos1: [140.6, 1.8, 7.6], look0: [140.6, 1.9, 0.3], look1: [140.6, 2.1, -0.2], fov0: 46, fov1: 44, blur0: 0.5, focus: 'kuli' },
  { t0: 14.9, t1: 17.8, pos0: [209.4, 2.0, 7.6], pos1: [210.0, 2.0, 6.4], look0: [210, 3.2, -4], look1: [210, 3.4, -4], fov0: 52, fov1: 50, blur0: 0.2 },
  { t0: 17.8, t1: 22.2, pos0: [210.6, 1.8, 6.0], pos1: [210.9, 1.8, 5.2], look0: [210.9, 2.0, -2.0], look1: [211.0, 2.1, -2.0], fov0: 46, fov1: 44, blur0: 0.6, focus: 'gub' },
  { t0: 22.2, t1: 25.4, pos0: [211.6, 2.0, 8.6], pos1: [212.0, 2.0, 7.6], look0: [212.0, 2.2, -2.2], look1: [212.2, 2.3, -2.2], fov0: 48, fov1: 46, blur0: 0.2 },
  { t0: 25.4, t1: 28.9, pos0: [278.8, 2.3, 9.0], pos1: [279.2, 2.4, 8.0], look0: [278.9, 3.0, -2.2], look1: [279.0, 3.1, -2.2], fov0: 50, fov1: 48, blur0: 0.3 },
  { t0: 28.9, t1: 31.4, pos0: [280.0, 2.7, 16.4], pos1: [280.0, 2.8, 14.8], look0: [280.0, 3.0, -2.4], look1: [280.0, 3.0, -2.4], fov0: 50, fov1: 48, blur0: 0.25 },
  { t0: 31.4, t1: 35.0, pos0: [350.0, 1.8, 8.4], pos1: [350.6, 1.8, 7.2], look0: [350.2, 1.7, -0.6], look1: [350.4, 1.7, -0.6], fov0: 48, fov1: 46, blur0: 0.5, focus: 'dina' },
  { t0: 35.0, t1: 38.0, pos0: [352.0, 1.9, 6.4], pos1: [352.6, 1.9, 5.4], look0: [352.4, 2.7, -3.2], look1: [352.4, 2.8, -3.2], fov0: 48, fov1: 45, blur0: 0.55, focus: 'toko' },
  { t0: 38.0, t1: 41.0, pos0: [419.0, 2.0, 9.4], pos1: [419.8, 2.0, 8.0], look0: [420, 1.9, -4], look1: [420, 2.0, -4], fov0: 50, fov1: 48, blur0: 0.3 },
  { t0: 41.0, t1: 43.1, pos0: [143.4, 2.1, 9.6], pos1: [143.6, 2.1, 8.6], look0: [143.4, 2.3, -2], look1: [143.6, 2.3, -2], fov0: 50, fov1: 48, blur0: 0.2 },
  { t0: 43.1, t1: 45.6, pos0: [420.8, 1.8, 6.6], pos1: [420.4, 1.8, 5.8], look0: [420, 1.6, -3.0], look1: [420, 1.7, -3.0], fov0: 48, fov1: 45, blur0: 0.45, focus: 'gub' },
  { t0: 45.6, t1: 49.0, pos0: [489.2, 2.7, 13.4], pos1: [490.0, 2.8, 12.2], look0: [490, 3.0, -1.0], look1: [490, 3.0, -1.0], fov0: 50, fov1: 48, blur0: 0.25 },
  { t0: 49.0, t1: 51.2, pos0: [490.0, 2.8, 12.6], pos1: [490.0, 2.9, 11.6], look0: [490, 3.1, -1.0], look1: [490, 3.2, -1.0], fov0: 48, fov1: 46, blur0: 0.3 },
  { t0: 51.2, t1: DUR, pos0: [490, 3.6, 11.4], pos1: [490, 6.6, 20.5], look0: [490, 3.2, -1.5], look1: [490, 3.6, -2.5], fov0: 48, fov1: 54, blur0: 0.3, blur1: 0.05 },
];

// ---------- efek ----------
const fx = [
  { type: 'burst', t0: 2.3, t1: 3.2, x: 2.5, y: 2.6, z: -1.6, n: 22, v: 2.2, cols: ['#e8a850', '#f4c47a', '#c98a36'], seed: 3, size: 0.1 },
  { type: 'burst', t0: 4.0, t1: 5.0, x: -6.0, y: 4.0, z: -3.9, n: 22, v: 2.2, cols: ['#86c46e', '#a8dc8f', '#f4efcf'], seed: 5, size: 0.1 },
  { type: 'dots', t0: 10.6, t1: 11.7, x0: 67, x1: 73, z0: -1, z1: 3, n: 30, h: 3, col: '#fff2a8', size: 0.05, seed: 7, speed: 0.5 },
  { type: 'dots', t0: 12.8, t1: 14.9, x0: 138.5, x1: 143, z0: -1, z1: 1.5, n: 30, h: 2.4, col: '#a8dc8f', size: 0.05, seed: 9, speed: 0.7 },
  { type: 'dots', t0: 38.3, t1: 41.0, x0: 416, x1: 424, z0: -5, z1: 0, n: 30, h: 3, col: '#ffe08a', size: 0.05, seed: 11, speed: 0.5 },
  { type: 'dots', t0: 51.2, t1: DUR, x0: 484, x1: 496, z0: -4, z1: 6, n: 40, h: 5, col: '#ffe08a', size: 0.05, seed: 13, speed: 0.35 },
];

// ---------- suara (tanpa whoosh) ----------
sfx(2.3, 'pop', 0.3, 0.9); sfx(4.0, 'pop', 0.3, 1.0); sfx(4.6, 'thud', 0.25, 0.6);
sfx(7.0, 'pop', 0.3, 0.9); sfx(9.1, 'pop', 0.3, 0.9); sfx(10.6, 'pop', 0.3, 1.0); sfx(10.9, 'cheer', 0.9, 0.4);
sfx(12.4, 'pop', 0.3, 0.9); sfx(13.1, 'cheer', 0.9, 0.45);
sfx(16.0, 'thud', 0.4, 0.8); sfx(18.0, 'pop', 0.3, 0.8); sfx(19.4, 'thud', 0.4, 0.9); sfx(23.3, 'thud', 0.4, 0.9);
sfx(26.0, 'pop', 0.3, 0.9); sfx(29.2, 'pop', 0.3, 0.9);
sfx(31.8, 'pop', 0.3, 0.9); sfx(36.3, 'pop', 0.3, 0.9); sfx(36.7, 'thud', 0.3, 0.8);
sfx(38.4, 'pop', 0.3, 0.9); sfx(41.8, 'thud', 0.3, 0.8); sfx(43.4, 'thud', 0.4, 0.9);
sfx(49.0, 'thud', 0.5, 0.9); sfx(50.8, 'thud', 0.4, 0.9);

const STORY = {
  fps: 30, duration: DUR, world, chars, shots, fx, sfx: SFX,
  sky: { top: '#3f8fe0', mid: '#8cc4f0', hor: '#fff0c8', sun: [0.25, 0.85, -0.45], glow: [255, 248, 225], cloud: [255, 255, 255] },
  fog: '#d6e8f2', fogDensity: 0.0075, shadowCol: '#3a4a6a', shadowA: 0.28, blurScale: 1, fadeIn: 0.5, fadeOut: 0.9,
  shakes: [],
  elev: () => 0,
  vo: { gapAt: GAP0, gap: GAP },
};
