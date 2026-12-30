// Teks di atas gambar. Zona aman Shorts: y 200..1470, x 60..930.
import { W, clamp, easeOut } from './lukis.js';
const F = "'Lilita One'", TINTA = '#2a1408';
export function stroke(g, s, x, y, px, fill = '#fff', lw = .2, align = 'center') { g.font = `${px}px ${F}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = px * lw; g.strokeStyle = TINTA; g.strokeText(s, x, y + px * .05); g.fillStyle = fill; g.fillText(s, x, y); }
export function kelompok(kata) { // 1-3 kata, putus di tanda baca
  const out = []; let cur = []; const flush = () => { if (cur.length) out.push({ w: cur.map(k => k.w).join(' '), a: cur[0].a, b: cur.at(-1).b }); cur = []; };
  for (const k of kata) { if (cur.length && (cur.map(c => c.w).join(' ') + ' ' + k.w).length > 15) flush(); cur.push(k); if (/[.,!?]$/.test(k.w) || cur.length === 3) flush(); } flush();
  out.forEach((o, i) => { o.b = i + 1 < out.length ? Math.min(out[i + 1].a, o.b + .35) : o.b + .3; }); return out; }
export function narasi(g, kel, t, y = 1400, sorot = null) { const c = kel.find(k => t >= k.a && t < k.b); if (!c) return; const s = .88 + .12 * easeOut((t - c.a) / .1); g.save(); g.translate(W / 2 - 20, y); g.scale(s, s); const txt = c.w.replace(/[.,]$/, ''); let px = 100; g.font = `${px}px ${F}`; px = Math.min(px, px * 850 / g.measureText(txt).width); stroke(g, txt, 0, 0, px, sorot?.test(txt) ? '#ffb52e' : '#fff'); g.restore(); }
// Label kertas miring; t = detik sejak muncul
export function label(g, s, x, y, px = 84, { bg = '#ffcf4a', fg = TINTA, t = 1, rot = -.03 } = {}) { const u = clamp(t / .18); if (u <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const k = u < 1 ? .6 + .48 * u : 1; g.scale(k, k); g.font = `${px}px ${F}`; const w = g.measureText(s).width + px * .7, h = px * 1.35; g.fillStyle = 'rgba(42,20,8,.45)'; g.beginPath(); g.roundRect(-w / 2 + 6, -h / 2 + 12, w, h, 14); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 14); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, px * .04); g.restore(); }
