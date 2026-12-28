// Avatar orang dewasa: badan duduk dan berdiri, kepala, rambut atau penutup kepala, dasi, dan kursi rapat.
// Satuan meter, menghadap +z, telapak kaki di y=0. Bentuk kepala, rambut, dan dasi berpusat di dagu (lihat LEHER).
import { Bentuk, P, rgb, satuan, campur } from './bentuk.js';

const K = Object.fromEntries(Object.entries({ celana: '#262e3a', sepatu: '#17130f', sol: '#0c0a09', kemeja: '#eef1f4', teduh: '#c3cad2', kancing: '#15181d', kulit: '#c4906c', putih: '#d8cfc6', bibir: '#ab675a', bibir2: '#96574d', celah: '#542c27', iris: '#2b180e', pupil: '#0b0706', alis: '#241a14', bulu: '#1d130e', peci: '#15161b', pita: '#1f2128', jok: '#5b6f7e', jok2: '#4b5e6c', rangka: '#28333c', logam: '#9aa6b0' }).map(([k, v]) => [k, rgb(v)]));
const kali = (k) => [-1, k, 0]; // warna instans dikali k
export const RUPA = [['pendek', 'Rambut pendek'], ['panjang', 'Rambut panjang'], ['kerudung', 'Kerudung'], ['peci', 'Peci']];
/** Tinggi dagu tiap pose: titik pusat bentukKepala, bentukRambut, dan bentukDasi. */
export const LEHER = { duduk: 1.24, berdiri: 1.63 };
/** Tinggi puncak kepala berambut pada skala 1. Peci menambah sekitar 2 cm. */
export const TINGGI = { duduk: LEHER.duduk + 0.285, berdiri: LEHER.berdiri + 0.285 };
const TURUN = LEHER.berdiri - LEHER.duduk;

// ---- Kulit halus: kumpulan segitiga yang normalnya dirata-ratakan di titik yang sama
const kur = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], lurus = (t, a, b, c, d) => c + (d - c) * Math.max(0, Math.min(1, (t - a) / (b - a)));
class Kulit {
  constructor() { this.s = []; }
  seg(a, b, c, wa, wb = wa, wc = wa) { const n = silang(kur(b, a), kur(c, a)); if (Math.hypot(...n) > 1e-9) this.s.push({ p: [a, b, c], w: [wa, wb, wc], n }); return this; }
  /** Jalinan dari cincin-cincin titik. w: warna, atau fungsi (cincin, kolom, untuk) => warna. */
  jalin(R, w, { tutup = true, balik = false, lewati } = {}) {
    const W = typeof w === 'function' ? w : () => w, n = R[0].length;
    for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < (tutup ? n : n - 1); i++) {
      if (lewati?.(r, i)) continue; const k = (i + 1) % n, [a, b, c, d] = [R[r][i], R[r][k], R[r + 1][k], R[r + 1][i]], [x, y, z, u] = [W(r, i), W(r, k), W(r + 1, k), W(r + 1, i)];
      if (balik) this.seg(a, c, b, x, z, y).seg(a, d, c, x, u, z); else this.seg(a, b, c, x, y, z).seg(a, c, d, x, z, u);
    } return this;
  }
  /** Tabung sepanjang jalur [x, y, z, jari-jari samping, jari-jari depan]. `depan` menentukan arah jari-jari depan. */
  tabung(jalur, w, { n = 10, depan = [0, 0, 1], awal = 0, akhir = 0, buka = false } = {}) {
    let V = depan; const R = [], m = jalur.length - 1, W = typeof w === 'function' ? w : () => w, T = jalur.map((_, i) => satuan(kur(jalur[Math.min(m, i + 1)], jalur[Math.max(0, i - 1)])));
    const ujung = (i, l) => Array.from({ length: n }, () => jalur[i].slice(0, 3).map((x, k) => x + T[i][k] * l));
    jalur.forEach(([x, y, z, rx, rz = rx], i) => { V = satuan(V.map((v, k) => v - titik(V, T[i]) * T[i][k])); const U = silang(T[i], V); R.push(Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2, s = Math.sin(a) * rx, c = Math.cos(a) * rz; return [x + U[0] * s + V[0] * c, y + U[1] * s + V[1] * c, z + U[2] * s + V[2] * c]; })); });
    if (buka) return this.jalin(R, W); return this.jalin([ujung(0, -awal), ...R, ujung(m, akhir)], (r, k) => W(Math.max(0, Math.min(m, r - 1)), k));
  }
  /** Titik terdepan permukaan ini di (x, y). */
  depan(x, y) {
    let h = -Infinity; for (const { p: [a, b, c], n } of this.s) { if (n[2] <= 0) continue; const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), e = -1e-9; if (s(a, b) < e || s(b, c) < e || s(c, a) < e) continue; h = Math.max(h, a[2] - (n[0] * (x - a[0]) + n[1] * (y - a[1])) / n[2]); } return h;
  }
  /** Lembar yang menempel di permukaan depan `alas`. G: baris titik [x, y, tebal]. */
  tempel(alas, G, w) {
    const R = G.map((g) => g.map(([x, y, t = 0.003]) => [x, y, alas.depan(x, y) + t])), W = typeof w === 'function' ? w : () => w;
    for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < R[r].length - 1; i++) { const q = [[r, i], [r, i + 1], [r + 1, i + 1], [r + 1, i]]; for (const t of [[0, 1, 2], [0, 2, 3]]) { const v = t.map((k) => R[q[k][0]][q[k][1]]), c = t.map((k) => W(...q[k])), n = silang(kur(v[1], v[0]), kur(v[2], v[0])); if (n[2] >= 0) this.seg(...v, ...c); else this.seg(v[0], v[2], v[1], c[0], c[2], c[1]); } } return this;
  }
  /** Bulatan kecil yang menempel, untuk iris dan kancing. */
  bulat(alas, x, y, rx, ry, t, w, n = 8) { const z = alas.depan(x, y) + t, q = (i) => { const X = x + Math.cos((i / n) * 6.2832) * rx, Y = y + Math.sin((i / n) * 6.2832) * ry; return [X, Y, alas.depan(X, Y) + t * 0.8]; }; for (let i = 0; i < n; i++) this.seg([x, y, z], q(i), q((i + 1) % n), w); return this; }
  ke(b, j = 0) {
    const N = new Map(), kunci = (p) => p.map((x) => Math.round(x * 2e4)).join(); for (const { p, n } of this.s) for (const v of p) { const k = kunci(v), h = N.get(k) ?? [0, 0, 0]; N.set(k, h.map((x, i) => x + n[i])); }
    for (const { p, w, n } of this.s) p.forEach((v, i) => { const h = N.get(kunci(v)), q = Math.hypot(...h) > 1e-9 && titik(h, n) > 0 ? satuan(h) : satuan(n); b.d.push(...v, ...q, ...(w[i] ?? [-1, -1, -1]), 0, 0, j); }); return b;
  }
}
const cermin = (f) => { for (const s of [-1, 1]) f(s); };
/** Cincin mendatar: [y, lebar, z depan, z belakang, z tengah]. */
const cincin = ([y, w, zf, zb, zc = 0], n, siku = 0.86) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), k = Math.sign(c) * Math.abs(c) ** siku; return [Math.sign(s) * Math.abs(s) ** siku * w, y, zc + (k > 0 ? zf - zc : zc - zb) * k]; });

// ---- Badan: jas, kemeja, kerah, lengan
const batang = (duduk) => { // tubuh jas; bagian di atas pinggang sama untuk kedua pose
  const n = 16, bawah = duduk ? [[0.87, 0.214, 0.168, -0.152], [0.95, 0.214, 0.168, -0.158], [1.04, 0.2, 0.142, -0.146]] : [[0.835, 0.209, 0.132, -0.15], [0.93, 0.207, 0.132, -0.155], [1.03, 0.195, 0.126, -0.143]];
  const R = [...bawah, [1.13, 0.184, 0.123, -0.122], [1.22, 0.182, 0.127, -0.115], [1.32, 0.193, 0.137, -0.121], [1.42, 0.208, 0.141, -0.13], [1.5, 0.216, 0.125, -0.128], [1.545, 0.204, 0.1, -0.114], [1.58, 0.137, 0.07, -0.096], [1.604, 0.076, 0.048, -0.078]].map((q) => cincin(q, n));
  return new Kulit().jalin([R[0].map(() => [0, 0.88, -0.01]), ...R], (r) => (r < 1 ? kali(0.6) : null));
};
function jas(b, duduk) {
  const t = batang(duduk), h = new Kulit(), yk = 1.235, buka = (y) => lurus(y, yk, 1.56, 0.003, 0.064), awal = b.d.length;
  h.tempel(t, [1.225, 1.32, 1.42, 1.5, 1.545, 1.58, 1.603].map((y) => [-1, 0, 1].map((s) => [s * (y > 1.57 ? 0.069 : buka(y) + 0.003), y, (y > 1.59 ? 0.007 : 0) + (s ? 0.002 : 0.005)])), (r) => (r > 3 ? K.teduh : K.kemeja));
  cermin((s) => {
    const lap = [[1.21, 0.006], [1.32, 0.042], [1.42, 0.06], [1.5, 0.07]], ker = [[1.5, 0.036], [1.545, 0.046], [1.58, 0.03]], L = (daftar, k) => h.tempel(t, daftar.map(([y, l]) => [[s * (buka(y) - 0.003), y, 0.007], [s * (buka(y) + l * 0.85), y + l * 0.12, 0.011], [s * (buka(y) + l), y + l * 0.14, -0.003]]), (r, c) => kali(c === 2 ? k * 0.8 : k)); L(lap, 0.86); L(ker, 0.78);
    h.tempel(t, [1.075, 1.045].map((y) => [-1, 0, 1].map((k) => [s * 0.118 + k * 0.034, y, 0.006])), kali(0.8)); // tutup saku
  });
  h.tempel(t, (duduk ? [1.215, 1.13, 1.04, 0.95, 0.88] : [1.215, 1.13, 1.03, 0.93, 0.84]).map((y) => [0, 0.006].map((x) => [x + lurus(y, 0.84, 1.1, 0.012, 0), y, 0.003])), kali(0.42));
  for (const y of [1.2, 1.115]) h.bulat(t, -0.013, y, 0.0085, 0.0085, 0.007, K.kancing, 6);
  // Kerah kemeja melingkari leher, terbuka sedikit di depan, lalu kerah jas di belakangnya
  const C = Array.from({ length: 11 }, (_, i) => 0.16 + (i / 10) * (Math.PI * 2 - 0.32)), kr = (r, y, d) => C.map((a) => { const c = Math.cos(a), m = Math.max(0, c) ** 3; const x = Math.sin(a) * r, Y = y - d * m, z = -0.012 + c * r; return [x, Y, r > 0.08 && c > -0.05 ? Math.max(z, t.depan(x, Y) + 0.02) : z]; });
  h.jalin([kr(0.087, 1.576, 0.034), kr(0.072, 1.618, 0.024), kr(0.0655, 1.606, 0.024)], K.kemeja, { tutup: false });
  const B = Array.from({ length: 7 }, (_, i) => 0.95 + (i / 6) * (Math.PI * 2 - 1.9)), kj = (r, y) => B.map((a) => [Math.sin(a) * r, y - 0.012 * Math.max(0, Math.cos(a)), -0.016 + Math.cos(a) * r]);
  h.jalin([kj(0.112, 1.558), kj(0.09, 1.602), kj(0.08, 1.585)], kali(0.8), { tutup: false }); t.ke(b); h.ke(b);
  // Lengan jas, berakhir pada ujung kemeja
  const lengan = [[0.165, 1.492, 0, 0.055], [0.205, 1.488, -0.004, 0.061], [0.236, 1.45, -0.006, 0.062], ...(duduk ? [[0.262, 1.36, 0, 0.059], [0.279, 1.24, 0.004, 0.055], [0.286, 1.18, 0.05, 0.053], [0.282, 1.166, 0.17, 0.048], [0.275, 1.176, 0.295, 0.041]] : [[0.252, 1.36, -0.01, 0.058], [0.265, 1.23, -0.008, 0.053], [0.268, 1.11, 0.018, 0.048], [0.264, 0.985, 0.056, 0.042]])];
  cermin((s) => {
    const L = lengan.map(([x, y, z, r]) => [s * x, y, z, r, r * 1.08]), [u, v] = L.slice(-2), a = satuan(kur(v, u)), g = (k, r) => [...[0, 1, 2].map((i) => v[i] + a[i] * k), r, r * 1.08], T = new Kulit(); T.tabung(L, null, { n: 8, awal: 0.01, akhir: -0.01 }); T.s = T.s.filter((q) => q.p.some((p) => titik(kur(p, v), a) < -0.02)); T.ke(b);
    new Kulit().tabung([g(-0.006, 0.0345), g(0.013, 0.0345)], K.kemeja, { n: 8 }).ke(b);
  });
  if (duduk) for (let i = awal; i < b.d.length; i += 12) b.d[i + 1] -= TURUN;
}
/** Kedua tangan. Warna kulit dari data orang, atau warna tetap bila w diisi. */
export function bentukTangan(pose, w = null, b = new Bentuk()) {
  const g = pose === 'duduk' ? { d: [-1, 0, 0], j: [[0.275, 0.785, 0.285, 0.024, 0.028], [0.268, 0.789, 0.337, 0.019, 0.038], [0.262, 0.786, 0.378, 0.017, 0.041], [0.257, 0.772, 0.422, 0.013, 0.037], [0.253, 0.746, 0.456, 0.008, 0.027]], p: [[0.25, 0.783, 0.315, 0.014], [0.226, 0.775, 0.352, 0.0125], [0.216, 0.761, 0.4, 0.009]] }
    : { d: [0, 0, 1], j: [[0.264, 0.995, 0.053, 0.024, 0.028], [0.263, 0.94, 0.07, 0.019, 0.038], [0.26, 0.898, 0.08, 0.017, 0.041], [0.252, 0.85, 0.088, 0.013, 0.037], [0.238, 0.81, 0.09, 0.008, 0.027]], p: [[0.258, 0.968, 0.085, 0.014], [0.248, 0.928, 0.112, 0.0125], [0.238, 0.878, 0.121, 0.009]] };
  cermin((s) => { const m = (q) => q.map(([x, ...r]) => [s * x, ...r]), k = (f) => (w ? w.map((x) => x * f) : kali(f)), D = [s * g.d[0], g.d[1], g.d[2]]; new Kulit().tabung(m(g.j), (r, i) => k(r > 2 && i % 2 ? 0.84 : 1), { n: 8, depan: D, akhir: 0.008 }).ke(b); new Kulit().tabung(m(g.p), k(0.97), { n: 5, akhir: 0.007 }).ke(b); }); return b;
}
function kaki(b, duduk) {
  const z0 = duduk ? 0.49 : -0.012, jalur = duduk ? [[0.1, 0.563, 0.08, 0.092, 0.098], [0.108, 0.56, 0.32, 0.082, 0.084], [0.112, 0.55, 0.45, 0.073], [0.113, 0.505, 0.512, 0.068], [0.113, 0.42, 0.52, 0.064], [0.113, 0.25, 0.502, 0.059], [0.113, 0.085, 0.485, 0.061]] : [[0.094, 0.87, -0.008, 0.097, 0.108], [0.1, 0.68, 0.003, 0.083, 0.089], [0.102, 0.53, 0.006, 0.069, 0.074], [0.104, 0.38, -0.008, 0.066, 0.069], [0.105, 0.2, -0.012, 0.059, 0.062], [0.106, 0.08, -0.008, 0.061, 0.065]];
  const sepatu = [[-0.08, 0.03, 0.055], [-0.03, 0.038, 0.09], [0.05, 0.043, 0.084], [0.13, 0.048, 0.052], [0.188, 0.028, 0.036]];
  cermin((s) => {
    const T = new Kulit().tabung(jalur.map(([x, ...q]) => [s * x, ...q]), K.celana, { n: 8, depan: duduk ? [0, 1, 0] : [0, 0, 1], akhir: 0.004 }); T.s = T.s.filter((q) => !q.p.every((p) => (duduk ? p[2] < 0.0801 : p[1] > 0.8699))); T.ke(b);
    const X = jalur.at(-1)[0], cin = ([z, w, h]) => [[0.8, 0.001], [1, 0.02], [0.72, h * 0.82], [0, h], [-0.72, h * 0.82], [-1, 0.02], [-0.8, 0.001]].map(([k, y]) => [s * (X + z * 0.16) + k * w, y, z0 + z]), R = sepatu.map(cin), pusat = (r, z) => r.map(() => [s * (X + z * 0.16), 0.02, z0 + z]);
    new Kulit().jalin([pusat(R[0], 0.2), ...R.reverse(), pusat(R[0], -0.09)], (r, i) => (i > 1 && i < 5 ? K.sepatu : K.sol), { balik: true }).ke(b, P.halus);
  });
}
/** Badan tanpa kepala. `tangan` false bila tangan digambar terpisah dengan warna kulit masing-masing. */
export const bentukDuduk = (tangan = true) => { const b = new Bentuk(); jas(b, true); kaki(b, true); return tangan ? bentukTangan('duduk', K.kulit, b) : b; };
export const bentukBerdiri = (tangan = true) => { const b = new Bentuk(); jas(b, false); kaki(b, false); return tangan ? bentukTangan('berdiri', K.kulit, b) : b; };
/** Dasi, dipasang di dada kedua pose. Warnanya dari data instans. */
export function bentukDasi() {
  const t = batang(false), h = new Kulit(), y0 = LEHER.berdiri; h.tempel(t, [[1.228, 0.024], [1.32, 0.031], [1.42, 0.025], [1.5, 0.017], [1.545, 0.011]].map(([y, w]) => [-1, 0, 1].map((k) => [k * Math.min(w, lurus(y, 1.235, 1.4, 0.006, 0.05)), y, k ? 0.007 : 0.013])), null);
  const S = [[1.537, 0.012, 0.116], [1.55, 0.016, 0.116], [1.584, 0.02, 0.089]].map(([y, w, z]) => [[-w, y, z - 0.012], [-w * 0.5, y, z], [w * 0.5, y, z], [w, y, z - 0.012]]); h.jalin(S, kali(0.88), { tutup: false });
  const b = new Bentuk(); h.ke(b); for (let i = 1; i < b.d.length; i += 12) b.d[i] -= y0; return b;
}

// ---- Kepala: permukaan tengkorak dan wajah dari tabel tinggi, lalu ditonjolkan di hidung, bibir, alis, dan dagu
const TB = [[0, 0.016, 0.082, 0.045, 0.062], [0.008, 0.031, 0.094, 0.012, 0.05], [0.022, 0.044, 0.099, -0.02, 0.036], [0.04, 0.056, 0.098, -0.05, 0.02], [0.06, 0.0655, 0.098, -0.07, 0.01], [0.082, 0.0725, 0.099, -0.083, 0.002], [0.105, 0.0785, 0.098, -0.095, 0], [0.13, 0.082, 0.097, -0.104, 0], [0.155, 0.0845, 0.1, -0.109, 0], [0.18, 0.0855, 0.0995, -0.111, 0], [0.205, 0.082, 0.092, -0.107, 0], [0.23, 0.07, 0.076, -0.092, 0], [0.25, 0.049, 0.053, -0.065, 0], [0.262, 0.024, 0.026, -0.033, 0], [0.2655, 0, 0, 0, 0]];
const tabel = (y) => { let i = TB.findIndex((q) => q[0] >= y); if (i < 1) i = i < 0 ? TB.length - 1 : 1; const g = (k) => TB[Math.max(0, Math.min(TB.length - 1, k))], [a, b, c, d] = [g(i - 2), g(i - 1), g(i), g(i + 1)], t = Math.max(0, Math.min(1, (y - b[0]) / (c[0] - b[0]))); return [1, 2, 3, 4].map((k) => { const m = (p, q) => ((q[k] - p[k]) / (q[0] - p[0] || 1)) * (c[0] - b[0]), m0 = m(a, c), m1 = i === TB.length - 1 ? m(b, c) * 1.6 : m(b, d), t2 = t * t, t3 = t2 * t; return b[k] * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + c[k] * (3 * t2 - 2 * t3) + m1 * (t3 - t2); }); };
const bukit = (x, y, x0, y0, a, b) => Math.exp(-(((x - x0) / a) ** 2) - ((y - y0) / b) ** 2);
/** Titik di permukaan kepala. a: sudut dari depan, y: tinggi dari dagu, t: jarak keluar. */
function kepalaDi(a, y, t = 0) {
  const [w, zf, zb, zc] = tabel(y), s = Math.sin(a), c = Math.cos(a), x = s * w; let z = zc + (c > 0 ? zf - zc : zc - zb) * c;
  if (c > 0) {
    const X = Math.abs(x), hid = y > 0.098 ? lurus(y, 0.098, 0.152, 0.028, 0.003) : lurus(y, 0.084, 0.098, 0.004, 0.028), lb = lurus(y, 0.095, 0.14, 0.0125, 0.0075);
    if (y > 0.08 && y < 0.17) z += hid * Math.exp(-((X / lb) ** 2)) * lurus(y, 0.15, 0.17, 1, 0); z += 0.0055 * bukit(X, y, 0.0145, 0.094, 0.0065, 0.007);
    z += -0.0085 * bukit(X, y, 0.031, 0.137, 0.017, 0.011) + 0.0035 * bukit(X, y, 0.03, 0.158, 0.026, 0.009) + 0.004 * bukit(X, y, 0.05, 0.108, 0.018, 0.016) + 0.005 * bukit(X, y, 0, 0.066, 0.022, 0.011) - 0.003 * bukit(X, y, 0, 0.046, 0.022, 0.007) + 0.004 * bukit(X, y, 0, 0.022, 0.02, 0.014);
  }
  const n = satuan([s / Math.max(0.03, w), lurus(y, 0.16, 0.2655, 0, 14), c / Math.max(0.03, c > 0 ? zf : -zb)]); return [x + n[0] * t, y + n[1] * t, z + n[2] * t];
}
const SUDUT = [0, 7, 14, 22, 32, 45, 63, 88, 115, 147], KOLOM = [...SUDUT, 180, ...SUDUT.slice(1).reverse().map((x) => 360 - x)].map((x) => (x * Math.PI) / 180);
const BARIS = [0, 0.008, 0.022, 0.04, 0.052, 0.066, 0.078, 0.086, 0.092, 0.099, 0.112, 0.126, 0.138, 0.15, 0.163, 0.185, 0.21, 0.235, 0.255, 0.2655];
const wajah = () => new Kulit().jalin([KOLOM.map(() => [0, 0.001, 0.062]), ...BARIS.map((y) => KOLOM.map((a) => kepalaDi(a, y)))], (r, i) => { const y = BARIS[Math.max(0, r - 1)], [x, , z] = kepalaDi(KOLOM[i], y), X = Math.abs(x); return kali(1 - (z > 0 ? 0.13 * bukit(X, y, 0.031, 0.139, 0.02, 0.012) + 0.12 * bukit(X, y, 0, 0.083, 0.016, 0.005) : 0) - (y < 0.02 ? 0.14 : 0)); }, { lewati: (r, i) => r > 0 && (BARIS[r - 1] >= 0.235 || (i > 7 && i < 12 && BARIS[r - 1] >= 0.112)) }); // yang selalu tertutup rambut tidak dibuat
export function bentukKepala() {
  const b = new Bentuk(), m = wajah(), h = new Kulit(), al = new Kulit();
  cermin((s) => {
    const cx = 0.0325, cy = 0.1375, lb = 0.0165, U = [-1, -0.62, -0.1, 0.45, 1], ats = (u) => 0.0068 * (1 - Math.abs(u) ** 2.2) + u * 0.0012, bwh = (u) => -0.0046 * (1 - u * u) + u * 0.0012, X = (u) => s * (cx + u * lb);
    h.tempel(m, [bwh, () => 0.0008, ats].map((f) => U.map((u) => [X(u), cy + f(u), 0.0022])), K.putih); h.bulat(m, s * 0.0322, cy + 0.0008, 0.0068, 0.0058, 0.0042, K.iris, 8); h.bulat(m, s * 0.0322, cy + 0.0008, 0.0032, 0.0032, 0.0052, K.pupil, 5); h.bulat(m, 0.0024 + s * 0.0322, cy + 0.0034, 0.0012, 0.0012, 0.0062, [0.9, 0.9, 0.9], 3);
    al.tempel(m, [(u) => ats(u) - 0.0012, (u) => ats(u) + 0.0016].map((f, r) => U.map((u) => [X(u * 1.05), cy + f(u), r ? 0.002 : 0.0052])), K.bulu); // garis bulu mata
    al.tempel(m, [(u) => ats(u) + 0.0014, (u) => ats(u) + 0.0062].map((f, r) => U.map((u) => [X(u * 1.08), cy + f(u) * 1, r ? 0.0005 : 0.004])), kali(0.88)); // kelopak
    const A = [-1, -0.4, 0.25, 1]; al.tempel(m, [-1, 1].map((k) => A.map((u) => [s * (0.034 + u * 0.0205), 0.1585 + 0.0032 * (1 - (u - 0.25) ** 2) - 0.0006 * u + k * lurus(u, -0.4, 1, 0.0034, 0.0011), 0.0028])), K.alis);
    // Telinga
    const e = Array.from({ length: 7 }, (_, i) => (i / 7) * 6.2832), T = (k, x, dz = 0) => e.map((a) => [s * (x - Math.sin(a) * 0.006 * k + Math.cos(a) * 0.003 * k), 0.124 + Math.cos(a) * 0.031 * k + 0.002, -0.012 - 0.004 * Math.cos(a) + dz + Math.sin(a) * 0.0175 * k * (1 + 0.25 * Math.cos(a))]);
    new Kulit().jalin([T(0.85, 0.074), T(1, 0.097, -0.006), T(0.7, 0.0975, -0.006), T(0, 0.087, -0.003)], (r) => kali([0.85, 1, 0.9, 0.62][r]), { balik: s > 0 }).ke(b);
  });
  // Bibir: garis mulut gelap di antara bibir atas dan bawah
  const u = [-1, -0.5, 0, 0.5, 1], bb = (f0, f1, w, t0, t1) => h.tempel(m, [f0, f1].map((f, r) => u.map((k) => [k * 0.0235, 0.0655 + 0.0012 * k * k + f(k), r ? t1 : t0])), w), L = (k) => 1 - k * k;
  bb((k) => -0.0078 * L(k), () => 0, (r) => (r ? K.bibir2 : K.bibir), 0.0008, 0.003); bb(() => 0, (k) => 0.0055 * L(k) * (k ? 1.1 : 0.82), (r) => (r ? K.bibir : K.bibir2), 0.003, 0.0008); bb(() => -0.0007, () => 0.0007, K.celah, 0.004, 0.004);
  m.ke(b); h.ke(b, P.halus); al.ke(b);
  new Kulit().tabung([[0, -0.085, -0.016, 0.066, 0.062], [0, -0.03, -0.014, 0.058, 0.058], [0, 0.06, -0.012, 0.058, 0.062]], (r) => kali([0.82, 0.86, 0.72][r]), { n: 10, buka: true }).ke(b); return b;
}

// ---- Rambut dan penutup kepala
const garis = (T, a) => { const d = (Math.min(a, Math.PI * 2 - a) * 180) / Math.PI; for (let i = 1; i < T.length; i++) if (d <= T[i][0]) return lurus(d, T[i - 1][0], T[i][0], T[i - 1][1], T[i][1]); return T.at(-1)[1]; };
const RK = [0, 12, 25, 38, 50, 60, 69, 79, 100, 118, 138, 159].flatMap((x) => (x ? [x, 360 - x] : [x])).concat(180).sort((a, b) => a - b).map((x) => (x * Math.PI) / 180);
const BATAS = [[0, 0.207], [25, 0.21], [38, 0.205], [50, 0.182], [60, 0.158], [69, 0.112], [79, 0.134], [84, 0.158], [100, 0.16], [118, 0.085], [140, 0.05], [180, 0.045]];
const helai = (r, i) => kali(0.86 + 0.26 * (((i * 7 + r * 3) % 5) / 4));
function tempurung(tebal, batas = BATAS, puncak = 0.2655, langkah = [0, 0.03, 0.24, 0.47, 0.69, 0.87, 1], kol = RK) {
  return langkah.map((s) => kol.map((a) => { const y0 = garis(batas, a), y = y0 + (puncak - y0) * Math.sin((s * Math.PI) / 2) ** 1.05; return s === 1 ? kepalaDi(0, 0.2655, tebal(0, 0.2655)) : kepalaDi(a, y, s === 0 ? -0.002 : tebal(a, y, s) * (s < 0.05 ? 0.75 : 1)); }));
}
function kerudung() {
  const m = wajah(), h = new Kulit(), n = 13, A = Array.from({ length: n }, (_, i) => (i / n) * 6.2832);
  // Tudung: cincin tegak dari tepi wajah ke belakang kepala
  const tepi = A.map((a) => { const s = Math.sin(a), c = Math.cos(a), x = s * 0.0665, y = 0.103 + (c > 0 ? 0.094 : 0.101) * c; return [x, y, c < -0.75 ? 0.09 : Math.max(0.03, m.depan(x, y))]; }), kembang = (k, t, dz) => tepi.map(([x, y, z]) => [x * k, 0.103 + (y - 0.103) * t, z + dz]);
  const cin = (z, w, y1, y0, l) => A.map((a) => { const s = Math.sin(a), c = Math.cos(a); return [Math.sign(s) * Math.abs(s) ** 0.88 * w, (y1 + y0) / 2 + ((y1 - y0) / 2) * Math.sign(c) * Math.abs(c) ** 0.8, z + l * Math.abs(s) ** 1.6]; });
  h.jalin([kembang(0.98, 1, -0.006), kembang(1.06, 1.06, 0.007), cin(0.07, 0.1, 0.262, -0.03, -0.034), cin(0.005, 0.113, 0.286, -0.045, -0.008), cin(-0.07, 0.107, 0.276, -0.05, 0), cin(-0.122, 0.06, 0.215, 0.01, 0), A.map(() => [0, 0.12, -0.133])], (r) => kali([0.7, 1.02, 1, 1, 0.97, 0.94, 0.92][r]));
  // Juntai ke bahu, dada, dan punggung, dengan lipatan
  const N = 18, lipat = [1, -0.6, 0.3, -1, 0.7, -0.2, 0.9, -0.8, 0.2], q = [[-0.005, 0.082, 0.1, -0.1, 0], [-0.034, 0.133, 0.122, -0.128, 0.008], [-0.056, 0.2, 0.142, -0.148, 0.03], [-0.084, 0.25, 0.164, -0.167, 0.085], [-0.11, 0.264, 0.174, -0.176, 0.115], [-0.112, 0.25, 0.16, -0.162, 0.115]];
  h.jalin(q.map(([y, w, zf, zb, t], r) => cincin([y, w, zf, zb], N, 1).map(([x, Y, z], i) => { const c = Math.cos((i / N) * 6.2832), f = 1 + 0.05 * (r / 5) * lipat[i % 9]; return [x * f, Y - t * (c > 0 ? 1.45 : 1) * c * c, z * f]; })).reverse(), (r, i) => kali((r === 0 ? 0.68 : 0.93) + 0.09 * lipat[i % 9])); return h.ke(new Bentuk());
}
function peci() {
  const b = new Bentuk(), n = 16, r = (y, k) => cincin([y, 0.0945 * k, 0.108 * k, -0.119 * k], n, 1).map(([x, Y, z]) => [x, Y + z * 0.0875, z]); new Kulit().jalin(tempurung((a, y) => (Math.abs(Math.sin(a)) > 0.9 ? 0.006 : lurus(y, 0.12, 0.18, 0.014, 0.004)), BATAS, 0.2655, [0, 0.05, 0.3, 0.66]), helai).ke(b);
  new Kulit().jalin([r(0.189, 0.93), r(0.189, 1), r(0.203, 1.005), r(0.284, 0.93)], (q) => (q < 2 ? K.pita : K.peci)).ke(b); new Kulit().jalin([r(0.284, 0.93), r(0.289, 0.84), r(0.29, 0)], K.peci).ke(b); return b;
}
function panjang() {
  const b = new Bentuk();
  const kol = RK.filter((a) => ![69, 79, 100, 138, 159].some((d) => Math.abs(Math.abs(a - Math.PI) - Math.PI + (d * Math.PI) / 180) < 0.01)).concat([90, 145, 215, 270].map((x) => (x * Math.PI) / 180)).sort((a, b) => a - b);
  const T = [[0, 0.212], [25, 0.207], [38, 0.19], [50, 0.158], [60, 0.05], [90, 0.02], [180, 0.02]], h = new Kulit(), n = kol.length, i0 = kol.findIndex((a) => a > 1), i1 = n - i0, samping = (a) => Math.abs(Math.sin(a));
  const C = tempurung((a, y) => 0.012 + 0.006 * Math.max(0, -Math.cos(a)) + 0.007 * lurus(y, 0.2, 0.26, 0, 1) + samping(a) ** 2 * lurus(y, 0.2, 0.15, 0, 0.027), T, 0.2655, [0.03, 0.22, 0.45, 0.68, 0.87, 1], kol);
  C[0] = C[0].map((p, i) => { const a = kol[i], c = Math.cos(a); return i < i0 || i > i1 ? kepalaDi(a, garis(T, a), -0.002) : [Math.sin(a) * 0.1, lurus(-c, 0, 0.8, 0.03, 0.005), c > 0 ? c * 0.09 : c * 0.135]; }); h.jalin(C, helai);
  // Juntai di belakang bahu, dua muka supaya bagian dalamnya tidak bolong
  const J = (y, x, z, k) => kol.slice(i0, i1 + 1).map((a) => { const c = Math.cos(a), m = Math.max(0, -c); return [Math.sin(a) * x * k, lurus(m, 0, 0.8, y[0], y[1]), (c > 0 ? 0.05 * c : z * m) * k - lurus(m, 0, 0.5, y[2], 0)]; }), atas = C[0].slice(i0, i1 + 1), ujung = [J([-0.075, -0.2, 0.05], 0.106, -0.168, 1), J([-0.03, -0.07, 0.02], 0.12, -0.154, 1)];
  h.jalin([...ujung, atas], (r, i) => kali([0.8, 1, 1][r] * (0.86 + 0.26 * (((i * 7) % 5) / 4))), { tutup: false }); new Kulit().jalin([ujung[0], ujung[1].map(([x, y, z]) => [x * 0.93, y, z * 0.95]), atas], kali(0.6), { tutup: false, balik: true }).ke(b); return h.ke(b);
}
export function bentukRambut(rupa = 'pendek') {
  if (rupa === 'kerudung') return kerudung(); if (rupa === 'peci') return peci(); if (rupa === 'panjang') return panjang();
  return new Kulit().jalin(tempurung((a, y) => lurus(y, 0.13, 0.2, Math.abs(Math.sin(a)) > 0.9 ? 0.002 : 0.009, 0.011) + 0.007 * lurus(y, 0.2, 0.25, 0, 1) + 0.008 * Math.max(0, Math.cos(a - 0.5)) ** 2 * lurus(y, 0.2, 0.24, 0.3, 1)), helai).ke(new Bentuk());
}

// ---- Kursi rapat berlapis kain, bersandaran lengan, berkaki bintang
export function bentukKursi() {
  const b = new Bentuk(), n = 14, kap = (k) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832, f = (v) => Math.sign(v) * Math.abs(v) ** 0.55; return [f(Math.sin(a)) * k, f(Math.cos(a)) * k]; });
  const duduk = (y, k) => kap(k).map(([u, v]) => [u * 0.275, y - (v > 0.8 ? 0.012 : 0), 0.08 + v * 0.255]), sandar = (t, k) => kap(k).map(([u, v]) => { const X = u * (0.255 - 0.03 * v), Y = 0.82 + v * 0.31; return [X, Y, -0.172 - t + 0.6 * X * X - 0.12 * Math.max(0, Y - 0.8)]; });
  new Kulit().jalin([duduk(0.35, 0.86), duduk(0.365, 0.97), duduk(0.42, 1), duduk(0.447, 0.93), duduk(0.452, 0)], (r) => (r < 2 ? K.rangka : r === 2 ? K.jok2 : K.jok)).ke(b);
  new Kulit().jalin([sandar(0.075, 0), sandar(0.075, 0.9), sandar(0.055, 1), sandar(0.02, 1), sandar(0, 0.9), sandar(0.004, 0)], (r) => (r < 3 ? K.rangka : r === 3 ? K.jok2 : K.jok), { balik: true }).ke(b);
  cermin((s) => {
    new Kulit().tabung([[s * 0.288, 0.706, -0.13, 0.03, 0.014], [s * 0.288, 0.711, -0.1, 0.036, 0.018], [s * 0.284, 0.711, 0.2, 0.036, 0.018], [s * 0.28, 0.704, 0.245, 0.028, 0.013]], K.rangka, { n: 6, depan: [0, 1, 0], awal: 0.006, akhir: 0.006 }).ke(b, P.halus);
    new Kulit().tabung([[s * 0.22, 0.37, 0.03, 0.02, 0.013], [s * 0.3, 0.375, 0.03, 0.02, 0.013], [s * 0.314, 0.42, 0.03, 0.013, 0.02], [s * 0.29, 0.695, 0.04, 0.013, 0.02]], K.logam, { n: 5, depan: [0, 1, 0], buka: true }).ke(b, P.halus);
  });
  new Kulit().tabung([[0, 0.07, 0.05, 0.036], [0, 0.2, 0.05, 0.034], [0, 0.21, 0.05, 0.024], [0, 0.36, 0.05, 0.024]], K.logam, { n: 7, buka: true }).ke(b, P.halus);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832, s = Math.sin(a), c = Math.cos(a), t = (r, y, w) => [s * r + c * w, y, 0.05 + c * r - s * w]; new Kulit().jalin([[-1, 0, 1], [-1, 0, 1]].map((q, k) => q.map((w) => (k ? t(0.29, w ? 0.012 : 0.05, w * 0.026) : t(0.02, w ? 0.05 : 0.1, w * 0.03)))), K.logam, { tutup: false }).seg(t(0.29, 0.012, -0.026), t(0.29, 0.012, 0.026), t(0.29, 0.05, 0), K.rangka).ke(b, P.halus); }
  return b;
}

// ---- Sekumpulan orang, satu gambar per bagian tubuh
const KULIT = ['#fbcbb0', '#f5bea0', '#edb192', '#e4a483', '#d99574', '#cc8767'].map(rgb), RAMBUT = ['#17120f', '#1e1713', '#261c16', '#2c2019'].map(rgb), KAIN = ['#e3ddd2', '#c9c5c4', '#8f949c', '#596270', '#a89c92', '#3d4552'].map(rgb), DASI = ['#2a3344', '#5b2730', '#3c4148', '#35474a', '#4d4636'].map(rgb);
/** Angka 0..1 yang tetap untuk id yang sama, hanya untuk ragam warna kecil. */
const ragam = (id, g) => { let h = 2166136261 ^ (g * 7919); for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const pilih = (L, u) => L[Math.min(L.length - 1, Math.floor(u * L.length))];
/**
 * daftar: [{ id, x, y, z, arah, pose: 'duduk'|'berdiri', skala, warna: [r, g, b], tanda, rupa }].
 * rupa hanya dibaca dari datanya. Tanpa rupa dipakai rambut pendek.
 */
export function kumpulanOrang(M, induk, kap = 110) {
  const buat = (b, n = kap, bayang = true) => { const ins = M.instans(n); M.jala(b, { ins, induk, bayang }); return ins; }, sedikit = Math.max(8, Math.ceil(kap / 4));
  const I = { duduk: buat(bentukDuduk(false)), berdiri: buat(bentukBerdiri(false), sedikit), tduduk: buat(bentukTangan('duduk'), kap, false), tberdiri: buat(bentukTangan('berdiri'), sedikit, false), kepala: buat(bentukKepala()), dasi: buat(bentukDasi(), kap, false) }; for (const [r] of RUPA) I[r] = buat(bentukRambut(r), r === 'pendek' ? kap : sedikit);
  return {
    atur(daftar = []) {
      const D = Object.fromEntries(Object.keys(I).map((k) => [k, []]));
      for (const { id, x, y, z, arah = 0, pose, skala: s = 1, warna, tanda = 0, rupa } of daftar) {
        const p = pose === 'berdiri' ? 'berdiri' : 'duduk', r = RUPA.some(([k]) => k === rupa) ? rupa : 'pendek', kain = r === 'kerudung', yl = y + LEHER[p] * s, kulit = pilih(KULIT, ragam(id, 1)), l = s * (0.975 + 0.05 * ragam(id, 2)), toleh = arah + (ragam(id, 3) - 0.5) * (kain ? 0.12 : 0.36);
        D[p].push(x, y, z, arah, s, s, s, ...(tanda < 0 ? warna : campur(warna, [0.12, 0.15, 0.2], 0.22)), tanda); D['t' + p].push(x, y, z, arah, s, s, s, ...kulit, tanda); D.kepala.push(x, yl, z, toleh, l, s, s, ...kulit, tanda); D[r].push(x, yl, z, toleh, l, s, s, ...pilih(kain ? KAIN : RAMBUT, ragam(id, 4)), tanda);
        if (r === 'pendek' || r === 'peci') D.dasi.push(x, yl, z, arah, s, s, s, ...pilih(DASI, ragam(id, 5)), tanda);
      }
      for (const k of Object.keys(I)) M.isi(I[k], D[k]);
    },
  };
}
