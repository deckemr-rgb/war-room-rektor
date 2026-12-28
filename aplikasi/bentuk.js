// Pembentuk geometri: warna, poligon datar, dan pengumpul segitiga untuk ruang rapat dan kampus.
import { ShapeUtils, Vector2 } from './tiga-188/three.core.js';

const kur = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const satuan = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Panjang fokus kamera untuk bidang selebar l dan setinggi t. Di jendela pendek dan lebar tidak ikut melebar, supaya orang di tepi tidak miring. */
export const fokal = (l, t) => Math.min(l * 1.12, Math.max(t * 1.75, l * 0.85));
/** Angka acak yang selalu sama untuk n yang sama. */
export const acak = (n) => { const x = Math.sin(n * 127.1 + 1.7) * 43758.5453; return x - Math.floor(x); };
/** Kode permukaan. Mesin memilih pola dan kilapnya dari angka ini. */
export const P = { polos: 0, jendela: 1, genteng: 2, parket: 3, rumput: 4, lipit: 5, terang: 6, batik: 7, aspal: 9, lapangan: 10, pita: 11, mendatar: 12, tegak: 13, kaca: 14, lubang: 15, arkade: 16, paving: 17, daun: 18, kayu: 19, halus: 20 };
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const campur = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
// ---- Geometri poligon datar [x, z]
export const luas = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
export function segitiga(p) { // memotong telinga, poligon berputar positif
  const n = p.map((_, i) => i), h = []; let jaga = 0;
  const s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (n.length > 3 && jaga++ < 4000) {
    let ok = false;
    for (let i = 0; i < n.length; i++) {
      const a = p[n[(i + n.length - 1) % n.length]], b = p[n[i]], c = p[n[(i + 1) % n.length]]; if (s(a, b, c) <= 1e-9) continue;
      if (n.some((k) => { const q = p[k]; return q !== a && q !== b && q !== c && !(q[0] === a[0] && q[1] === a[1]) && !(q[0] === c[0] && q[1] === c[1]) && s(a, b, q) >= 0 && s(b, c, q) >= 0 && s(c, a, q) >= 0; })) continue;
      h.push([n[(i + n.length - 1) % n.length], n[i], n[(i + 1) % n.length]]); n.splice(i, 1); ok = true; break;
    }
    if (!ok) n.splice(0, 1);
  }
  if (n.length === 3) h.push([...n]); return h;
}
/** Menggeser setiap sisi poligon ke dalam sejauh d. */
export function susut(p, d) {
  return p.map((b, i) => {
    const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length]; const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    const n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(0.25, k); return [b[0] + (n1[0] + n2[0]) * f, b[1] + (n1[1] + n2[1]) * f];
  });
}
export function sederhana(p, tol) { // buang titik nyaris segaris dan sisi sangat pendek
  let q = p.slice(), ubah = true;
  while (ubah && q.length > 4) { ubah = false; for (let i = 0; i < q.length; i++) { const a = q[(i + q.length - 1) % q.length], b = q[i], c = q[(i + 1) % q.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1e-6; if (Math.abs((c[0] - a[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (c[1] - a[1])) / l < tol) { q.splice(i, 1); ubah = true; break; } } }
  return q;
}
const potongDiri = (p) => { const s = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); for (let i = 0; i < p.length; i++) for (let j = i + 2; j < p.length; j++) { if (i === 0 && j === p.length - 1) continue; const a = p[i], b = p[i + 1], c = p[j], d = p[(j + 1) % p.length]; if (s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0) return true; } return false; };

/** Pengumpul segitiga. Warna `null` berarti memakai warna instans. */
export class Bentuk {
  constructor() { this.d = []; }
  seg(a, b, c, w, j = 0, u) { const n = satuan(silang(kur(b, a), kur(c, a))); [a, b, c].forEach((p, i) => this.d.push(...p, ...n, ...(w ?? [-1, -1, -1]), ...(u?.[i] ?? [0, 0]), j)); return this; }
  bidang(a, b, c, d, w, j = 0) { const l = Math.hypot(...kur(b, a)), t = Math.hypot(...kur(d, a)); this.seg(a, b, c, w, j, [[0, 0], [l, 0], [l, t]]); return this.seg(a, c, d, w, j, [[0, 0], [l, t], [0, t]]); }
  balok(x0, x1, y0, y1, z0, z1, atas, sisi = atas, j = 0) {
    this.bidang([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], sisi, j); this.bidang([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], sisi, j);
    this.bidang([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], sisi, j); this.bidang([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], sisi, j);
    return this.bidang([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], atas);
  }
  /** Permukaan putar dari daftar [tinggi, jari-jari x, jari-jari z]. */
  putar(x, z, cincin, w, n = 12, j = 0, halus = true) {
    for (let r = 0; r < cincin.length - 1; r++) for (let i = 0; i < n; i++) {
      const p = (k, q) => { const a = (q / n) * Math.PI * 2, [y, rx, rz = rx] = cincin[k]; return [x + Math.sin(a) * rx, y, z + Math.cos(a) * rz]; };
      const a = p(r, i), b = p(r, i + 1), c = p(r + 1, i + 1), d = p(r + 1, i), awal = this.d.length;
      this.seg(a, b, c, w, j); this.seg(a, c, d, w, j);
      if (halus) for (let k = awal; k < this.d.length; k += 12) { const [y0, x0, z0 = x0] = cincin[r], [y1, x1, z1 = x1] = cincin[r + 1], naik = (((x0 + z0) - (x1 + z1)) / 2) / Math.max(1e-3, Math.hypot(y1 - y0, (x0 - x1))), m = satuan([this.d[k] - x, 0, this.d[k + 2] - z]), h = satuan([m[0], naik * 1.0, m[2]]); this.d[k + 3] = h[0]; this.d[k + 4] = h[1]; this.d[k + 5] = h[2]; }
    }
    return this;
  }
  tutup(p, y, w, j = 0) { for (const [a, b, c] of segitiga(p)) this.seg([p[a][0], y, p[a][1]], [p[c][0], y, p[c][1]], [p[b][0], y, p[b][1]], w, j, [p[a], p[c], p[b]]); return this; }
  dinding(p, y0, y1, w, j = 0) { let u = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), A = [b[0], y0, b[1]], B = [a[0], y0, a[1]], C = [a[0], y1, a[1]], D = [b[0], y1, b[1]], n = Math.max(1, Math.round(l / 3.4)) * 3.4; this.seg(A, B, C, w, j, [[0, 0], [n, 0], [n, y1 - y0]]); this.seg(A, C, D, w, j, [[0, 0], [n, y1 - y0], [0, y1 - y0]]); u += l; } return this; }
  /** Atap miring dari poligon apa pun: sisi menyusut bertahap sampai menjadi bubungan. */
  atap(p, y, miring, maks, w) {
    let q = p.slice(), t = 0;
    for (let k = 0; k < 24 && q.length > 2 && t < maks; k++) {
      let d = Infinity; q.forEach((a, i) => { const b = q[(i + 1) % q.length], [x, z] = [susut(q, 1)[i], susut(q, 1)[(i + 1) % q.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = l - ((z[0] - x[0]) * (b[0] - a[0]) + (z[1] - x[1]) * (b[1] - a[1])) / (l || 1); if (m > 1e-6) d = Math.min(d, l / m); });
      d = Math.min(d, maks - t); let r = susut(q, d); let coba = 0; while ((potongDiri(r) || luas(r) < 0) && coba++ < 7) { d *= 0.6; r = susut(q, d); } if (coba >= 7 || d < 0.05) break;
      for (let i = 0; i < q.length; i++) { const i2 = (i + 1) % q.length, a = q[i], b = q[i2], c = r[i2], e = r[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.hypot(d, d * miring), Y0 = y + t * miring, Y1 = y + (t + d) * miring; this.seg([b[0], Y0, b[1]], [a[0], Y0, a[1]], [e[0], Y1, e[1]], w, 2, [[l, t], [0, t], [0, t + s]]); if (Math.hypot(c[0] - e[0], c[1] - e[1]) > 1e-3) this.seg([b[0], Y0, b[1]], [e[0], Y1, e[1]], [c[0], Y1, c[1]], w, 2, [[l, t], [0, t + s], [l, t + s]]); }
      t += d; q = r.filter((a, i) => { const b = r[(i + 1) % r.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.08; }); if (coba) break;
    }
    if (q.length > 2 && luas(q) > 0.2) this.tutup(q, y + t * miring, w, 2); return y + t * miring;
  }
  /** Bidang datar dari cincin luar dan lubang-lubangnya, menghadap ke atas. */
  luasan([luar, ...lubang], y, w, j = 0) {
    const v = (r) => r.map(([x, z]) => new Vector2(x, z)), semua = [luar, ...lubang].flat();
    for (const [a, b, c] of ShapeUtils.triangulateShape(v(luar), lubang.map(v))) { const A = semua[a], B = semua[b], C = semua[c], k = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); const [p, q, r] = k > 0 ? [A, C, B] : [A, B, C]; this.seg([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], w, j, [p, q, r]); } return this;
  }
  /** Dinding tegak di sepanjang cincin. `dalam` membuatnya menghadap ke dalam lubang. */
  tepi(r, y0, y1, w, dalam = false, j = 0) { const p = (luas(r) < 0) !== dalam ? [...r].reverse() : r; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; this.bidang([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], w, j); } return this; }
  /** Gumpalan daun: bola tak rata, bagian bawah lebih gelap. `pusat` menentukan arah normal lembutnya. */
  gumpal(x, y, z, r, pusat, n = 7, m = 4, benih = 1) {
    const T = (a, b) => { const t = (b / m) * Math.PI, f = ((a % n) / n) * Math.PI * 2 + b * 0.4, k = r * (b === 0 || b === m ? 0.92 : 0.84 + 0.3 * acak(benih * 31 + (a % n) * 7 + b * 13)); return [x + Math.sin(t) * Math.sin(f) * k, y - Math.cos(t) * k * 0.82, z + Math.sin(t) * Math.cos(f) * k]; };
    const s = (...q) => { const awal = this.d.length; this.seg(...q, null, P.daun); for (let k = awal; k < this.d.length; k += 12) { const v = this.d.slice(k, k + 3), a = satuan(kur(v, [x, y, z])), b = satuan(kur(v, pusat)), h = satuan([a[0] * 0.45 + b[0] * 0.55, a[1] * 0.45 + b[1] * 0.55 + 0.15, a[2] * 0.45 + b[2] * 0.55]); this.d.splice(k + 3, 6, ...h, -1, 0.62 + 0.5 * Math.max(0, Math.min(1, (v[1] - y + r) / (2 * r))) + 0.12 * acak(v[0] * 3 + v[2]), 0); } };
    for (let b = 0; b < m; b++) for (let a = 0; a < n; a++) { if (b > 0) s(T(a, b), T(a + 1, b), T(a + 1, b + 1)); if (b < m - 1 || b === 0) s(T(a, b), T(a + 1, b + 1), T(a, b + 1)); } return this;
  }
}
