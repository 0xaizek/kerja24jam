// Mesin kartun lukisan 2D (Canvas). SATUAN DUNIA = CM, y ke bawah, lantai = 0. Cahaya utama dari kiri atas.
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
export const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const easeOut = u => 1 - Math.pow(1 - clamp(u), 3), easeIn = u => Math.pow(clamp(u), 2.2);
export const pegas = (t, f = 2.6, r = 5) => t <= 0 ? 0 : 1 - Math.exp(-r * t) * Math.cos(2 * Math.PI * f * t);
export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const nois = (t, s = 0) => Math.sin(t * 1.7 + s) * .5 + Math.sin(t * 2.9 + s * 2.3) * .3 + Math.sin(t * 5.3 + s * 1.1) * .2;
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
export const camp = (a, b, u) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], u)).toString(16).padStart(2, '0')).join(''); };
export const gelap = (c, u) => camp(c, '#3a1410', u), terang = (c, u) => camp(c, '#fff0c4', u);
// --- bentuk
export function halus(pts, tutup = true) { const p = new Path2D(), n = pts.length, q = i => tutup ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]; p.moveTo(...pts[0]); for (let i = 0; i < (tutup ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (tutup) p.closePath(); return p; }
export const poli = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); return p; };
export const oval = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.01, a), Math.max(.01, b), r, 0, 7); return p; };
export const kotak = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const kv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// tekstur kuas (abu-abu, dipakai 'soft-light')
const kuas = (() => { const c = kv(512, 512), g = c.getContext('2d'), R = rng(5); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); g.lineCap = 'round'; for (let i = 0; i < 900; i++) { const v = R() > .5 ? 255 : 0, x = R() * 512, y = R() * 512, l = 20 + R() * 90, a = -.9 + R() * .5; g.strokeStyle = `rgba(${v},${v},${v},${.03 + R() * .07})`; g.lineWidth = 2 + R() * 12; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); } } return c; })();
const bintik = [0, 1, 2].map(s => { const c = kv(256, 256), g = c.getContext('2d'), d = g.createImageData(256, 256), R = rng(s + 40); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (R() - .5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; });
// Isi bentuk dengan warna + bidang bayangan kanan-bawah + cahaya tepi kiri + tekstur kuas
export function cat(g, p, c, { b = 2.4, k = .34, t = .3, tepi = .5, tx = .5, rim = true } = {}) {
  g.fillStyle = c; g.fill(p); g.save(); g.clip(p);
  if (k) { g.save(); g.translate(-b, -b * .7); g.lineWidth = b * 2.6; g.strokeStyle = gelap(c, k); g.globalAlpha *= .55; g.stroke(p); g.translate(b * .5, b * .35); g.lineWidth = b * 1.3; g.stroke(p); g.restore(); }
  if (t && rim) { g.save(); g.translate(b * .3, b * .25); g.lineWidth = b * .9; g.strokeStyle = terang(c, t + .25); g.globalAlpha *= .5; g.stroke(p); g.restore(); }
  if (tx) { g.globalCompositeOperation = 'soft-light'; g.globalAlpha *= tx; const pt = g.createPattern(kuas, 'repeat'); pt.setTransform(new DOMMatrix().scale(.13)); g.fillStyle = pt; g.fill(p); }
  g.restore(); if (tepi) { g.save(); g.lineWidth = tepi; g.lineJoin = 'round'; g.strokeStyle = gelap(c, .62); g.globalAlpha *= .75; g.stroke(p); g.restore(); } }
export const garis = (g, pts, c, w, a = 1) => { g.save(); g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(halus(pts, false)); g.restore(); };
export const bayang = (g, x, y, rx, ry, a = .35) => { g.save(); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(50,20,10,${a})`); r.addColorStop(.6, `rgba(50,20,10,${a * .6})`); r.addColorStop(1, 'rgba(50,20,10,0)'); g.translate(x, y); g.scale(rx, ry); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
export const tulis = (g, s, x, y, px, c = '#3a1d10', font = 'Lilita One', al = 'center') => { g.font = `${px}px '${font}'`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
// anggota badan meruncing lewat titik-titik; w = lebar di tiap titik
export function anggota(g, pts, w, c, o) { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; L.push([pts[i][0] + nx * w[i] / 2, pts[i][1] + ny * w[i] / 2]); R.unshift([pts[i][0] - nx * w[i] / 2, pts[i][1] - ny * w[i] / 2]); } cat(g, halus([...L, ...R]), c, o); }
export function ik(a, c, l1, l2, arah = 1) { let dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy), m = (l1 + l2) * .995; if (d > m) { c = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = c[0] - a[0]; dy = c[1] - a[1]; d = m; } d = Math.max(d, Math.abs(l1 - l2) + .5); const h = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), t = Math.atan2(dy, dx) + arah * h; return [[a[0] + Math.cos(t) * l1, a[1] + Math.sin(t) * l1], c]; }
// --- kamera: pusat (x,y) dalam cm, z = piksel per cm
export function kamera(g, x, y, z, r = 0) { g.translate(W / 2, H * .44); g.rotate(r); g.scale(z, z); g.translate(-x, -y); }
const simpan = new Map();
// Latar yang digambar sekali lalu disimpan. area [x0,y0,x1,y1] cm, pc = piksel per cm
export function tetap(g, kunci, [x0, y0, x1, y1], pc, gambar) { let c = simpan.get(kunci); if (!c) { c = kv(Math.ceil((x1 - x0) * pc), Math.ceil((y1 - y0) * pc)); const q = c.getContext('2d'); q.scale(pc, pc); q.translate(-x0, -y0); gambar(q); simpan.set(kunci, c); } g.drawImage(c, x0, y0, x1 - x0, y1 - y0); }
export const kabur = (g, px, f) => { g.save(); g.filter = `blur(${px}px)`; f(); g.restore(); };
export function mulai(g, k) { g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#d9c6a0'; g.fillRect(0, 0, W, H); }
const kecil = kv(135, 240), kg = kecil.getContext('2d');
export function akhiri(g, k, t, { nada, vin = .5, mekar = .12 } = {}) {
  g.setTransform(1, 0, 0, 1, 0, 0); const w = W * k, h = H * k;
  if (mekar) { kg.filter = 'blur(5px) brightness(.95) contrast(1.35)'; kg.drawImage(g.canvas, 0, 0, 135, 240); kg.filter = 'none'; g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = mekar; g.imageSmoothingQuality = 'high'; g.drawImage(kecil, 0, 0, w, h); g.restore(); }
  if (nada) { g.save(); g.globalCompositeOperation = nada[2] || 'soft-light'; g.globalAlpha = nada[1]; g.fillStyle = nada[0]; g.fillRect(0, 0, w, h); g.restore(); }
  const v = g.createRadialGradient(w * .5, h * .42, h * .25, w * .5, h * .45, h * .68); v.addColorStop(0, 'rgba(60,20,10,0)'); v.addColorStop(1, `rgba(50,16,10,${vin})`); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .28; const p = g.createPattern(bintik[Math.floor(t * 8) % 3], 'repeat'); p.setTransform(new DOMMatrix().scale(1.6 * k)); g.fillStyle = p; g.fillRect(0, 0, w, h); g.restore(); g.setTransform(k, 0, 0, k, 0, 0); }
