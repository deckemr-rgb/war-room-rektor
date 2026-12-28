// Kampus UGM 3D: maket kampus dengan letak asli dari denah OpenStreetMap, dan kampus yang berkelompok menurut koalisi.
import { Bentuk, P, rgb, campur, luas, susut, segitiga, sederhana, acak, fokal } from './bentuk.js';
import { kumpulanOrang } from './avatar.js';
import { buatIkon } from './ikon.js';

const POLA = [['pimpinan', /pimpinan/i], ['perpustakaan', /perpustakaan/i], ['vokasi', /vokasi/i], ['pascasarjana', /pascasarjana/i], ['fkg', /kedokteran gigi/i], ['fkh', /kedokteran hewan/i], ['fkkmk', /kedokteran/i], ['ftp', /teknologi pertanian/i], ['pertanian', /pertanian/i], ['peternakan', /peternakan/i], ['mipa', /matematika/i], ['fisipol', /ilmu sosial/i], ['fib', /ilmu budaya/i], ['feb', /ekonomika/i], ['teknik', /teknik/i], ['biologi', /biologi/i], ['geografi', /geografi/i], ['hukum', /hukum/i], ['filsafat', /filsafat/i], ['psikologi', /psikologi/i], ['farmasi', /farmasi/i], ['kehutanan', /kehutanan/i]];
export const kunciUnit = (unit) => POLA.find(([, r]) => r.test(unit))?.[0] ?? null;

const LT = 4.7, PETAK = 122, BARIS = 160, W = Object.fromEntries(Object.entries({ tanah: '#e1e8f7', rumput: '#c0e8d1', hutan: '#a6dabd', parkir: '#cfd9f0', trotoar: '#f8faff', setapak: '#eef2fc', aspal: '#aebfe9', marka: '#ffffff', tebing: '#cbd5ec', dasar: '#9fb6dc', lapis1: '#c5d0ec', lapis2: '#aebde4', lapis3: '#97a9da', hijau: '#b5e0c4', gedungLain: '#f3f6fd', atapLain: '#dbe4f7', batu: '#f5f8ff', kaca: '#7fa6e8', batang: '#a09aa2', rs: '#f4f7fd', atapRs: '#dfe6f5' }).map(([k, v]) => [k, rgb(v)]));
const halus = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const kotakBatas = (p) => p.reduce((a, [x, z]) => [Math.min(a[0], x), Math.max(a[1], x), Math.min(a[2], z), Math.max(a[3], z)], [1e9, -1e9, 1e9, -1e9]);
const positif = (p) => (luas(p) < 0 ? [...p].reverse() : p);

// Menyambung lubang (halaman tengah) ke tepi luar supaya bisa dibagi menjadi segitiga
const ARAH = { U: [0, -1], TL: [0.7, -0.7], T: [1, 0], TG: [0.7, 0.7], S: [0, 1], BD: [-0.7, 0.7], B: [-1, 0], BL: [-0.7, -0.7] };
function sambung(luar, lubang) {
  let p = luar.slice(); for (const l of lubang) { const q = [...positif(l)].reverse(); let m = [1e9]; p.forEach((a, i) => q.forEach((b, j) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < m[0]) m = [d, i, j]; })); const [, i, j] = m; p = [...p.slice(0, i + 1), ...q.slice(j), ...q.slice(0, j + 1), ...p.slice(i)]; } return p;
}
/** Balok pada muka dinding: u sepanjang dinding, n keluar. */
const tempel = (b, o, u, n, a0, a1, y0, y1, d0, d1, w, sisi = w) => { const P = (a, y, d) => [o[0] + u[0] * a + n[0] * d, y, o[1] + u[1] * a + n[1] * d]; b.bidang(P(a0, y0, d1), P(a1, y0, d1), P(a1, y1, d1), P(a0, y1, d1), sisi); b.bidang(P(a1, y0, d1), P(a1, y0, d0), P(a1, y1, d0), P(a1, y1, d1), sisi); b.bidang(P(a0, y0, d0), P(a0, y0, d1), P(a0, y1, d1), P(a0, y1, d0), sisi); b.bidang(P(a0, y1, d1), P(a1, y1, d1), P(a1, y1, d0), P(a0, y1, d0), w); if (y0 > 1) b.bidang(P(a0, y0, d0), P(a1, y0, d0), P(a1, y0, d1), P(a0, y0, d1), sisi); };

function gedung(g, u, utama, tanpaAlas) {
  const PM = u.kunci === 'pimpinan' ? P.tegak : utama ? P[{ 'kisi mendatar': 'mendatar', 'kisi tegak': 'tegak', 'jendela pita': 'pita', 'kaca penuh': 'kaca', 'panel berlubang': 'lubang', arkade: 'arkade' }[u.pola]] ?? P.jendela : P.jendela;
  const b = new Bentuk(), wd = campur(rgb(u.warnaDinding), rgb('#f3f6fd'), 0.62), wa = null, ak = null, // atap dan kanopi memakai warna koalisi
     p = positif(sederhana(g.p, 0.5)), lub = (g.lubang ?? []).map((l) => positif(sederhana(l, 0.5))).filter((l) => Math.abs(luas(l)) > 25), h = Math.max(1, g.lantai) * LT, v = Math.max(1, g.lantai) * 3.6;
  const tembok = (q, y0, y1, w, j, vv = y1 - y0) => { for (let i = 0; i < q.length; i++) { const a = q[i], c = q[(i + 1) % q.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 4)) * 3.4, A = [c[0], y0, c[1]], B = [a[0], y0, a[1]], C = [a[0], y1, a[1]], D = [c[0], y1, c[1]]; b.seg(A, B, C, w, l > 2.4 ? j : 0, [[0, 0], [n, 0], [n, vv]]); b.seg(A, C, D, w, l > 2.4 ? j : 0, [[0, 0], [n, vv], [0, vv]]); } };
  // Pelataran berwarna koalisi, ikut berpindah bersama gedungnya
  let alas = susut(p, -6.5); if (luas(alas) < luas(p)) alas = p; if (!tanpaAlas) { b.tutup(alas, 0.9, W.batu, P.paving); b.dinding(alas, 0, 0.9, null); }
  tembok(p, 0.9, 2.1, campur(wd, [0.35, 0.3, 0.26], 0.45), 0); tembok(p, 2.1, h, wd, PM, v); for (const l of lub) tembok([...l].reverse(), 0.9, h, wd, P.jendela, v);
  if (utama || g.lantai >= 3) for (let k = 1; k < g.lantai; k++) { const y = (k * h) / g.lantai, q = susut(p, -0.35); tembok(q, y - 0.35, y + 0.15, campur(wd, [1, 1, 1], 0.35), 0); if (!lub.length) b.tutup(q, y + 0.15, campur(wd, [1, 1, 1], 0.35)); }
  for (const l of lub) b.tutup(l, 1.1, W.hijau, 4);
  const bb = kotakBatas(p), kecil = Math.min(bb[1] - bb[0], bb[3] - bb[2]), jenis = g.atap ?? u.atap; let puncak = h;
  if (lub.length) { // sayap mengelilingi halaman tengah
    let lebar = 1e9; for (const l of lub) for (const [x, z] of l) p.forEach((a, i) => { const c = p[(i + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (c[0] - a[0]) + (z - a[1]) * (c[1] - a[1])) / L / L)); lebar = Math.min(lebar, Math.hypot(a[0] + (c[0] - a[0]) * t - x, a[1] + (c[1] - a[1]) * t - z)); });
    const d = Math.max(1, Math.min(9, lebar * 0.42)), m = jenis === 'datar' ? 0 : 0.6, te = susut(p, -1), ti = susut(p, d), lerp = (A, B, y0, y1) => { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; b.bidang([A[j][0], y0, A[j][1]], [A[i][0], y0, A[i][1]], [B[i][0], y1, B[i][1]], [B[j][0], y1, B[j][1]], wa, 2); } };
    lerp(te, ti, h, h + d * m); const dl = lub.map((l) => [susut(l, 0.8), susut(l, -d)]); for (const [a, c] of dl) lerp([...a].reverse(), [...c].reverse(), h, h + d * m); b.tutup(sambung(ti, dl.map((x) => x[1])), h + d * m, wa, 2); puncak = h + d * m;
  } else if (jenis === 'datar') { b.tutup(p, h, null); const q = susut(p, 0.7); tembok(p, h, h + 1.5, wd, 0); tembok([...q].reverse(), h, h + 1.5, wd, 0); for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length; b.bidang([p[j][0], h + 1.5, p[j][1]], [p[i][0], h + 1.5, p[i][1]], [q[i][0], h + 1.5, q[i][1]], [q[j][0], h + 1.5, q[j][1]], campur(wd, [1, 1, 1], 0.3)); } puncak = h + 1.5;
    if (luas(p) > 380) { const [a, , c] = segitiga(p).sort((x, y) => Math.abs(luas(y.map((i) => p[i]))) - Math.abs(luas(x.map((i) => p[i]))))[0].map((i) => p[i]), mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, s = Math.min(6, kecil * 0.18); if (kecil > 14) { b.balok(mx - s, mx + s, h, h + 4.2, mz - s * 0.7, mz + s * 0.7, campur(wd, [0.6, 0.58, 0.55], 0.4)); puncak = h + 4.2; } } }
  else {
    const te = susut(p, -1.5), tr = luas(te) > luas(p) ? te : p; tembok(tr, h - 0.35, h + 0.2, [-1, 0.74, 0], 0);
    if (jenis === 'joglo') { const d = kecil * 0.2; const y1 = b.atap(tr, h + 0.2, 0.42, d, wa), at = susut(tr, d); if (luas(at) > 20) { tembok(at, y1, y1 + 1.6, wd, 0); puncak = b.atap(susut(at, -0.7), y1 + 1.6, 1.05, kecil, wa); } else puncak = y1; }
    else if (p.length === 4 && jenis === 'pelana') { const e = [0, 1, 2, 3].map((i) => Math.hypot(tr[(i + 1) % 4][0] - tr[i][0], tr[(i + 1) % 4][1] - tr[i][1])), o = e[0] >= e[1] ? 0 : 1, q = [0, 1, 2, 3].map((i) => tr[(i + o) % 4]), y = h + 0.2, t = y + Math.min(e[1 - o], e[3 - o] ?? 99) * 0.3, m = (a, c) => [(a[0] + c[0]) / 2, t, (a[1] + c[1]) / 2], M1 = m(q[1], q[2]), M0 = m(q[3], q[0]), P = (a) => [a[0], y, a[1]]; b.bidang(P(q[1]), P(q[0]), M0, M1, wa, 2); b.bidang(P(q[3]), P(q[2]), M1, M0, wa, 2); b.seg(P(q[2]), P(q[1]), M1, wd); b.seg(P(q[0]), P(q[3]), M0, wd); puncak = t; }
    else puncak = b.atap(tr, h + 0.2, 0.55, u.ciri?.includes('atap bertumpuk') && utama ? kecil * 0.24 : 13, wa);
  }
  if (utama) { // muka gedung: sisi panjang yang paling menghadap kamera awal
    let s = null; p.forEach((a, i) => { const c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = [(c[1] - a[1]) / l, -(c[0] - a[0]) / l], H = ARAH[u.hadap] ?? [0, 1], hd = n[0] * H[0] + n[1] * H[1], nilai = l * (0.5 + 0.5 * hd) + (hd > 0.7 ? 0.3 * ((a[0] + c[0]) / 2 * H[0] + (a[1] + c[1]) / 2 * H[1]) + 12 : 0); if (l > 8 && (!s || nilai > s.nilai)) s = { a, c, l, n, nilai }; });
    if (s) {
      const o = [(s.a[0] + s.c[0]) / 2, (s.a[1] + s.c[1]) / 2], ar = [(s.a[0] - s.c[0]) / s.l, (s.a[1] - s.c[1]) / s.l], c = new Set(u.ciri ?? []), putih = campur(wd, [1, 1, 1], 0.45), T = (...x) => tempel(b, o, ar, s.n, ...x), lb = Math.min(s.l * 0.5, 17);
      if (c.has('kaca besar')) T(-lb * 0.42, lb * 0.42, 2.2, h - 0.8, 0, 0.35, W.kaca);
      if (c.has('sirip vertikal')) for (let x = -s.l / 2 + 2; x < s.l / 2 - 1; x += 3) if (Math.abs(x) > lb * 0.55) T(x - 0.22, x + 0.22, 2.2, h - 0.6, 0, 1, putih);
      if (c.has('balkon')) for (let k = 1; k < g.lantai; k++) T(-s.l * 0.42, s.l * 0.42, (k * h) / g.lantai, (k * h) / g.lantai + 1.1, 0, 1.6, putih);
      if (c.has('selasar')) { for (let x = -s.l / 2 + 1; x < s.l / 2; x += 5) T(x - 0.3, x + 0.3, 0.9, LT, 2.8, 3.4, putih); T(-s.l / 2, s.l / 2, LT, LT + 0.5, 0, 3.7, ak); }
      if (c.has('kolom depan')) { const y = Math.min(h, LT * 2) - 0.4; for (let i = 0; i < 6; i++) { const x = -lb / 2 + (i * lb) / 5, q = [o[0] + ar[0] * x + s.n[0] * 5, o[1] + ar[1] * x + s.n[1] * 5]; b.putar(q[0], q[1], [[0.9, 0.75], [1.5, 0.62], [y, 0.52]], putih, 8); } T(-lb / 2 - 1.2, lb / 2 + 1.2, y, y + 1.1, 0, 6.2, ak, putih); }
      else T(-lb * 0.34, lb * 0.34, LT - 0.5, LT + 0.2, 0, c.has('kanopi masuk') ? 5 : 2.6, ak, putih);
      if (c.has('kanopi masuk') && !c.has('kolom depan')) for (const x of [-lb * 0.31, lb * 0.31]) T(x - 0.35, x + 0.35, 0.9, LT - 0.5, 4, 4.7, putih);
      if (u.kunci === 'pimpinan') { const q = (x, y) => [o[0] + ar[0] * x + s.n[0] * 0.5, y, o[1] + ar[1] * x + s.n[1] * 0.5], z = campur(wd, [0.5, 0.5, 0.5], 0.4); b.seg(q(-14.5, 0.9), q(14.5, 0.9), q(14.5, LT + 1.4), z, P.arkade, [[0, 0], [23.8, 0], [23.8, 3.6]]); b.seg(q(-14.5, 0.9), q(14.5, LT + 1.4), q(-14.5, LT + 1.4), z, P.arkade, [[0, 0], [23.8, 3.6], [0, 3.6]]); } // tujuh lengkung Balairung
      if (c.has('tangga depan') || c.has('kolom depan')) for (let i = 0; i < 3; i++) T(-lb * 0.42, lb * 0.42, 0.9, 2.1 - i * 0.4, 0, 6.4 + i * 1, W.batu);
      T(-1.6, 1.6, 0.9, LT - 0.9, 0, 0.45, campur(W.kaca, [0.1, 0.12, 0.14], 0.5));
      if (c.has('menara')) { const pusat = u.kunci === 'pimpinan', r = pusat ? 2.2 : 3.2, x = pusat ? 0 : -s.l / 2 + 5, dl = pusat ? 9 : 4, q = [o[0] + ar[0] * x - s.n[0] * dl, o[1] + ar[1] * x - s.n[1] * dl], t = pusat ? puncak + 4 : h * 1.45 + 3; b.balok(q[0] - r, q[0] + r, pusat ? h : 0.9, t, q[1] - r, q[1] + r, wd, wd, 0); const e = r + 0.8, k = [[q[0] - e, q[1] - e], [q[0] + e, q[1] - e], [q[0] + e, q[1] + e], [q[0] - e, q[1] + e]]; puncak = Math.max(puncak, b.atap(positif(k), t, pusat ? 2.4 : 1, 9, wa)); }
    }
  }
  return { b, tinggi: puncak, batas: kotakBatas(alas) };
}

/** Gedung utama setiap unit untuk hologram di ruang Senat, dipusatkan di titik nol. `depan` adalah arah mukanya. */
export const bentukHolo = (D) => D.unit.map((u) => { const g = u.gedung[0], k = kotakBatas(g.p), cx = (k[0] + k[1]) / 2, cz = (k[2] + k[3]) / 2, lokal = (q) => q.map(([x, z]) => [x - cx, z - cz]), r = gedung({ ...g, p: lokal(g.p), lubang: g.lubang?.map(lokal) }, u, true, true), H = ARAH[u.hadap] ?? [0, 1]; for (let i = 1; i < r.b.d.length; i += 12) r.b.d[i] *= 1.7; return { kunci: u.kunci, b: r.b, tinggi: r.tinggi * 1.7, titik: lokal(g.p), depan: Math.atan2(H[0], H[1]) }; });

// ---- Lapangan olahraga dengan garisnya
const RUPA = { soccer: ['#a4dcb9', '#a4dcb9', P.lapangan], baseball: ['#acdfbf', '#acdfbf', P.lapangan], tennis: ['#8cc7dc', '#6a9be4', 0], basketball: ['#f2b48c', '#7ea9e8', 0], volleyball: ['#f3cf9a', '#86b9e0', 0], badminton: ['#92d3ad', '#92d3ad', 0], sepak_takraw: ['#f3cf9a', '#86b9e0', 0], multi: ['#c3cde6', '#d5ddf1', 0] };
function lapangan(b, o) {
  const [luar, dalam, pola] = RUPA[o.o] ?? RUPA.multi, c = Math.cos(o.a), s = Math.sin(o.a), T = (u, v) => [o.x + u * c - v * s, o.z + u * s + v * c], L = o.l / 2, B = o.w / 2, putih = rgb('#f7f4ea');
  const petak = (u0, u1, v0, v1, y, w, j = 0) => { const [p, q, r, t] = [T(u0, v0), T(u1, v0), T(u1, v1), T(u0, v1)]; b.seg([p[0], y, p[1]], [t[0], y, t[1]], [r[0], y, r[1]], w, j, [[u0, v0], [u0, v1], [u1, v1]]); b.seg([p[0], y, p[1]], [r[0], y, r[1]], [q[0], y, q[1]], w, j, [[u0, v0], [u1, v1], [u1, v0]]); };
  const g = o.l > 60 ? 0.5 : 0.22, garis = (u0, u1, v0, v1) => petak(Math.min(u0, u1) - g / 2, Math.max(u0, u1) + g / 2, Math.min(v0, v1) - g / 2, Math.max(v0, v1) + g / 2, 0.17, putih), kotak = (u0, u1, v0, v1) => { garis(u0, u1, v0, v0); garis(u0, u1, v1, v1); garis(u0, u0, v0, v1); garis(u1, u1, v0, v1); }, bulat = (u, v, r, a0 = 0, a1 = 6.2832) => { for (let i = 0; i < 28; i++) { const f = (k) => a0 + ((a1 - a0) * k) / 28, q = (k, z) => { const [x, y] = T(u + Math.cos(f(k)) * z, v + Math.sin(f(k)) * z); return [x, 0.17, y]; }; b.bidang(q(i, r - g / 2), q(i + 1, r - g / 2), q(i + 1, r + g / 2), q(i, r + g / 2), putih); } };
  petak(-L, L, -B, B, 0.1, rgb(luar), pola); const m = o.l > 60 ? 3 : Math.min(3.4, B * 0.28), l = L - m, w = B - m; if (!pola) petak(-l, l, -w, w, 0.13, rgb(dalam));
  if (o.o === 'baseball') { bulat(-L + 8, -B + 8, Math.min(o.l, o.w) * 0.7, 0, 1.5708); return; }
  kotak(-l, l, -w, w); garis(0, 0, -w, w); if (o.o === 'soccer') { bulat(0, 0, l * 0.17); for (const q of [-1, 1]) { kotak(q * l, q * l * 0.69, -w * 0.58, w * 0.58); kotak(q * l, q * l * 0.89, -w * 0.27, w * 0.27); } } if (o.o === 'basketball') { bulat(0, 0, w * 0.24); for (const q of [-1, 1]) kotak(q * l, q * l * 0.6, -w * 0.3, w * 0.3); } if (o.o === 'tennis' || o.o === 'badminton') { garis(-l, l, -w * 0.76, -w * 0.76); garis(-l, l, w * 0.76, w * 0.76); garis(-l * 0.54, l * 0.54, 0, 0); for (const q of [-1, 1]) garis(q * l * 0.54, q * l * 0.54, -w * 0.76, w * 0.76); } if (o.o === 'volleyball') for (const q of [-1, 1]) garis(q * l * 0.33, q * l * 0.33, -w, w);
}
/** Tiga jenis pohon: peneduh bertajuk lebar, pohon hutan yang tinggi, dan palem raja di boulevard. */
const pohon = [
  () => { const b = new Bentuk().putar(0, 0, [[0, 0.62], [1.2, 0.42], [4.4, 0.32]], W.batang, 7); [[0, 6.4, 0, 3.1], [2.1, 5.6, 0.9, 2.2], [-1.7, 5.7, 1.4, 2.1], [-0.6, 5.5, -2.2, 2.2]].forEach(([x, y, z, r], i) => b.gumpal(x, y, z, r, [0, 3.6, 0], 8, 5, i + 1)); return b; },
  () => { const b = new Bentuk().putar(0, 0, [[0, 0.5], [7, 0.26]], W.batang, 6); [[0, 9.6, 0, 2.6], [0.9, 7.4, 0.5, 2.6], [-0.9, 6.6, -0.7, 2.5]].forEach(([x, y, z, r], i) => b.gumpal(x, y, z, r, [0, 5, 0], 7, 4, i + 5)); return b; },
  () => { const b = new Bentuk().putar(0, 0, [[0, 0.42], [1, 0.34], [5, 0.36], [8.6, 0.24]], rgb('#b7ab95'), 8); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832, c = Math.cos(a), s = Math.sin(a), T = (r, y, w) => [[c * r - s * w, y, s * r + c * w], [c * r + s * w, y, s * r - c * w]]; const R = [[0.1, 8.5, 0.16], [1.5, 9.4, 0.5], [2.9, 8.9, 0.44], [3.9, 7.5, 0.1]].map((q) => T(...q)); for (let k = 0; k < 3; k++) { const [p, q] = R[k], [r, t] = R[k + 1]; b.bidang(p, q, t, r, [-1, 0.95, 0], P.daun); b.bidang(q, p, r, t, [-1, 0.7, 0], P.daun); } } return b; },
];
const mobil = () => new Bentuk().balok(-2.1, 2.1, 0.35, 1.05, -0.88, 0.88, null, [-1, 0.86, 0], P.halus).balok(-1.15, 0.95, 1.05, 1.62, -0.76, 0.76, null, rgb('#1d2a33'), P.halus).balok(-1.6, -0.95, 0.04, 0.6, -0.92, 0.92, rgb('#22201e')).balok(0.95, 1.6, 0.04, 0.6, -0.92, 0.92, rgb('#22201e'));

export function buatKampus(M, D) {
  const U = new Map(), akar = M.grup(), gPeta = M.grup(akar), iB = M.instans(100), iZ = M.instans(80), iPh = pohon.map(() => M.instans(1400)), iPk = M.instans(150), iMb = M.instans(500), iHalo = M.instans(4);
  // ---- Alas maket: tanah berlubang di sungai dan danau, tepinya berlapis seperti potongan bumi
  const tanah = new Bentuk(), alas = new Bentuk(), air = new Bentuk(), lain = new Bentuk();
  for (const p of D.tanah) tanah.luasan(p, 0, W.tanah, P.rumput);
  for (const [k, y, w, j] of [['rumput', 0.05, W.rumput, P.rumput], ['hutan', 0.06, W.hutan, P.rumput], ['parkir', 0.07, W.parkir, P.paving], ['setapak', 0.09, W.setapak, P.paving], ['tebing', 0.12, W.tebing, P.paving], ['aspal', 0.14, W.aspal, P.aspal], ['trotoar', 0.34, W.trotoar, P.paving]]) for (const p of D[k]) { tanah.luasan(p, y, w, j); if (k === 'trotoar') p.forEach((r, i) => tanah.tepi(r, 0, y, campur(w, [0.55, 0.63, 0.85], 0.35), i > 0)); }
  for (const [x, z, X, Z] of D.marka) { const l = Math.hypot(X - x, Z - z) || 1, n = [(-(Z - z) / l) * 0.16, ((X - x) / l) * 0.16]; tanah.bidang([x + n[0], 0.17, z + n[1]], [X + n[0], 0.17, Z + n[1]], [X - n[0], 0.17, Z - n[1]], [x - n[0], 0.17, z - n[1]], W.marka); }
  for (const o of D.lapangan) lapangan(tanah, o);
  let b0 = 0; for (const [y, w] of [[-2.6, W.dasar], [-9, W.lapis1], [-15, W.lapis2], [-22, W.lapis3]]) { alas.tepi(D.batas, y, b0, w); b0 = y; } { const p = positif(D.batas); for (const [i, j, k] of segitiga(p)) alas.seg([p[i][0], -22, p[i][1]], [p[j][0], -22, p[j][1]], [p[k][0], -22, p[k][1]], W.lapis3); }
  for (const k of ['air', 'kolam']) for (const p of D[k]) { air.luasan(p, -1.7, [1, 1, 1]); p.forEach((r, i) => tanah.tepi(r, -2.4, 0.1, k === 'air' ? W.tebing : rgb('#f3f7ff'), i === 0)); }
  // ---- Gedung di sekitar kampus: warna tanah liat supaya gedung setiap unit menonjol
  D.lain.forEach((g, i) => { const p = positif(g.p), h = g.l * LT * 0.82 + acak(i) * 0.9, t = acak(i + 500), wd = g.s ? W.rs : campur(W.gedungLain, rgb('#e3eafb'), t), wa = g.s ? W.atapRs : campur(W.atapLain, t > 0.5 ? rgb('#c6d3f1') : rgb('#ebf0fc'), Math.abs(t - 0.5) * 1.6); lain.dinding(p, 0, h, wd, P.jendela); if (!g.s && p.length <= 10 && g.l < 5) { const q = susut(p, -0.8), k = luas(q) > luas(p) ? q : p; lain.atap(k, h, 0.5, 8, wa); } else { lain.tutup(p, h, wa); lain.dinding(p, h, h + 0.9, wd); const q = [...susut(p, 0.6)].reverse(); if (luas(q) < 0) lain.dinding(q, h, h + 0.9, wd); } });
  // ---- Gedung setiap unit, semuanya dalam satu gambar
  const bentukG = [];
  for (const u of D.unit) {
    const G = u.gedung.map((g, i) => { const k = kotakBatas(g.p), cx = (k[0] + k[1]) / 2, cz = (k[2] + k[3]) / 2, lokal = (q) => q.map(([x, z]) => [x - cx, z - cz]), r = gedung({ ...g, p: lokal(g.p), lubang: g.lubang?.map(lokal) }, u, i === 0); bentukG.push(r.b); return { n: bentukG.length - 1, x: cx, z: cz, tinggi: r.tinggi, batas: r.batas, kini: [cx, 0, cz, 1] }; });
    // Kelompok padat untuk tata letak koalisi: gedung utama dan tetangganya yang masih muat dalam satu petak
    let ikut = G.map((_, i) => i), skala, k; const kot = () => ikut.reduce((a, i) => [Math.min(a[0], G[i].x + G[i].batas[0]), Math.max(a[1], G[i].x + G[i].batas[1]), Math.min(a[2], G[i].z + G[i].batas[2]), Math.max(a[3], G[i].z + G[i].batas[3])], [1e9, -1e9, 1e9, -1e9]);
    for (;;) { k = kot(); skala = Math.min(1.35, (PETAK - 14) / (k[1] - k[0]), (PETAK - 48) / (k[3] - k[2])); if (skala > 0.62 || ikut.length === 1) break; const jauh = ikut.slice(1).sort((a, b) => Math.hypot(G[b].x - G[0].x, G[b].z - G[0].z) - Math.hypot(G[a].x - G[0].x, G[a].z - G[0].z))[0]; ikut = ikut.filter((i) => i !== jauh); }
    G.forEach((g, i) => { g.dlm = ikut.includes(i) ? [(g.x - (k[0] + k[1]) / 2) * skala, 0, (g.z - (k[2] + k[3]) / 2) * skala - 17, skala] : [0, 0, -17, 0.001]; });
    U.set(u.kunci, { ...u, no: U.size, G, p: 1, tunda: 0, pusat: [0, 0], maju: 1 });
  }
  const namaJalan = D.jalan.filter((j) => j.k >= 5 && j.p > 190 && j.s < 6 && !/Selokan|Gang|Pogung|Setapak|Podocarpus/.test(j.n)).slice(0, 16).map((j) => { const t = Math.max(9, Math.min(12, j.k * 1.15)); return { ...j, a: Math.cos(j.a) < 0 ? j.a + Math.PI : j.a, t, l: t * j.n.length * 0.56 }; });
  const kota = M.gabungan(bentukG, { induk: akar }), tempat = buatIkon(lain, D.tapak, M, gPeta);
  M.jala(tanah, { induk: gPeta, bayang: false }); M.jala(alas, { induk: gPeta }); M.jala(air, { induk: gPeta, bayang: false, air: true }); M.jala(lain, { induk: gPeta }); M.lantaiTeduh(-22.4, 5000, akar);
  { const lantaiMasjid = (x, z) => { const dx = x - 223.2, dz = z - 318.4, p = dx * 0.894 + dz * 0.447, q = -dx * 0.447 + dz * 0.894; return p > -29 && p < 37 && Math.abs(q) < 30; }, stadion = (x, z) => { const dz = Math.max(0, Math.abs(z + 137) - 38); return Math.hypot(x - 751, dz) < 50; }, pelataran = (x, z) => [...U.values()].some((u) => u.G.some((g) => x > g.x + g.batas[0] - 2 && x < g.x + g.batas[1] + 2 && z > g.z + g.batas[2] - 2 && z < g.z + g.batas[3] + 2)), tulisanJalan = namaJalan.map((j) => [j.x, j.z, Math.cos(j.a), Math.sin(j.a), j.t, j.l]);
    D.pohon = D.pohon.filter(([x, z]) => !lantaiMasjid(x, z) && !stadion(x, z) && !(Math.abs(x + 187) < 12 && Math.abs(z - 544) < 9) && !tulisanJalan.some(([X, Z, c, s, t, l]) => { const u = (x - X) * c + (z - Z) * s, v = -(x - X) * s + (z - Z) * c; return Math.abs(u) < l / 2 + 1 && v > -t / 2 - 1 && v < t / 2 + 5; })); D.mobil = D.mobil.filter(([x, z]) => !lantaiMasjid(x, z) && !pelataran(x, z)); }
  pohon.forEach((f, j) => M.jala(f(), { ins: iPh[j], induk: gPeta })); M.jala(mobil(), { ins: iMb, induk: gPeta });
  const HIJAU = [[0.36, 0.68, 0.48], [0.26, 0.58, 0.41], [0.45, 0.76, 0.56]]; pohon.forEach((_, j) => M.isi(iPh[j], D.pohon.filter((p) => p[2] === j).flatMap(([x, z, , s], i) => { const k = acak(i * 3 + j), c = HIJAU[j]; return [x, 0, z, k * 6.3, s, s * (0.88 + 0.28 * k), s, c[0] * (0.82 + 0.42 * k), c[1] * (0.86 + 0.26 * k), c[2] * (0.8 + 0.4 * acak(i + 77)), 0]; })));
  const CAT = ['#f3f1ec', '#e7e6e2', '#2a2c2f', '#8d9296', '#b43a30', '#34567a', '#c9c5bb'].map(rgb); M.isi(iMb, D.mobil.flatMap(([x, z, a], i) => [x, 0.16, z, -a, 1, 1, 1, ...CAT[Math.floor(acak(i + 9) * CAT.length)], 0]));
  // Nama jalan ditulis di atas aspal, terbaca dari selatan
  for (const j of namaJalan) { const { t, l } = j, c = Math.cos(j.a), s = Math.sin(j.a), T = (u, v) => [j.x + u * c - v * s, 0.42, j.z + u * s + v * c]; M.tulisan((k) => { k.font = '600 74px Bahnschrift, "Segoe UI", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineWidth = 12; k.lineJoin = 'round'; k.strokeStyle = 'rgba(66,92,160,.8)'; k.fillStyle = '#ffffff'; const L = k.canvas.width; k.strokeText(j.n, L / 2, 54, L - 20); k.fillText(j.n, L / 2, 54, L - 20); }, Math.round((l / t) * 100), 100, [T(-l / 2, t / 2), T(l / 2, t / 2), T(l / 2, -t / 2), T(-l / 2, -t / 2)], gPeta); }
  const warga = kumpulanOrang(M, akar); M.jala(new Bentuk().putar(0, 0, [[0, 0.62], [0.1, 0.6], [0.14, 0.5]], null, 18).tutup(Array.from({ length: 18 }, (_, i) => [Math.sin((i / 18) * 6.2832) * 0.5, -Math.cos((i / 18) * 6.2832) * 0.5]), 0.14, null), { ins: iB, induk: akar });
  M.jala(new Bentuk().balok(-0.5, 0.5, 0, 1, -0.5, 0.5, null, [-1, 0.86, 0]), { ins: iZ, induk: akar }); M.jala(pohon[0](), { ins: iPk, induk: akar });
  { const h = new Bentuk(); for (let i = 0; i < 64; i++) { const q = (k, r) => [Math.sin((k / 64) * 6.2832) * r, 0, Math.cos((k / 64) * 6.2832) * r]; h.bidang(q(i, 0.94), q(i, 1), q(i + 1, 1), q(i + 1, 0.94), rgb('#ffcf4a'), P.terang); } M.jala(h, { ins: iHalo, induk: akar, bayang: false, terima: false }); }

  const titikG = bentukG.map((b) => { const n = b.d.length / 12, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p[i * 3 + j] = b.d[i * 12 + j]; b.d = null; return p; });
  /** Jarak sinar ke permukaan gedung yang sebenarnya, bukan ke kotak pembungkusnya. */
  const kena = (g, r, mata) => {
    const p = titikG[g.n], [X, Y, Z, s] = g.kini, o = [(mata[0] - X) / s, (mata[1] - Y) / s, (mata[2] - Z) / s]; let m = 1e9;
    for (let i = 0; i < p.length; i += 9) { const ax = p[i], ay = p[i + 1], az = p[i + 2], ux = p[i + 3] - ax, uy = p[i + 4] - ay, uz = p[i + 5] - az, vx = p[i + 6] - ax, vy = p[i + 7] - ay, vz = p[i + 8] - az, hx = r[1] * vz - r[2] * vy, hy = r[2] * vx - r[0] * vz, hz = r[0] * vy - r[1] * vx, d = ux * hx + uy * hy + uz * hz; if (Math.abs(d) < 1e-9) continue; const sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az, a1 = (sx * hx + sy * hy + sz * hz) / d; if (a1 < 0 || a1 > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, a2 = (r[0] * qx + r[1] * qy + r[2] * qz) / d; if (a2 < 0 || a1 + a2 > 1) continue; const t = ((vx * qx + vy * qy + vz * qz) / d) * s; if (t > 0 && t < m) m = t; } return m;
  };
  /** Barisan bidak anggota di peta: tempat terdekat dari gedung utama yang bebas dari gedung, jalan, dan air. */
  const barisSimpan = new Map(), barisUnit = (u, n) => {
    const kunci = `${u.kunci}|${n}`; if (barisSimpan.has(kunci)) return barisSimpan.get(kunci); const g = u.G[0], kol = Math.min(8, n), bar = Math.ceil(n / kol), R = 130;
    const dekat = (p) => { const k = kotakBatas(p); return k[1] > g.x - R && k[0] < g.x + R && k[3] > g.z - R && k[2] < g.z + R; }, padat = [...D.unit.flatMap((x) => x.gedung.map((y) => y.p)), ...D.lain.map((x) => x.p), D.tapak.gik, D.tapak.gor].filter(dekat).map((p) => [kotakBatas(p), [p]]), datar = [...D.aspal, ...D.air, ...D.kolam].filter((p) => dekat(p[0])).map((p) => [kotakBatas(p[0]), p.map((c) => c.filter((q, i) => { const w = c[(i + 1) % c.length], v = c[(i + c.length - 1) % c.length], z0 = Math.min(q[1], w[1], v[1]), z1 = Math.max(q[1], w[1], v[1]); return z1 > g.z - R && z0 < g.z + R; }))]);
    const isiP = (d, x, z) => d.some(([k, p]) => { if (x < k[0] || x > k[1] || z < k[2] || z > k[3]) return false; let i = false; for (const c of p) for (let a = 0, b = c.length - 1; a < c.length; b = a++) if (c[a][1] > z !== c[b][1] > z && x < ((c[b][0] - c[a][0]) * (z - c[a][1])) / (c[b][1] - c[a][1]) + c[a][0]) i = !i; return i; });
    const pos = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / kol), m = Math.min(kol, n - r * kol); return [((i % kol) - (m - 1) / 2) * 7, r * 7]; }), calon = []; for (let dz = -96; dz <= 96; dz += 4) for (let dx = -72; dx <= 72; dx += 4) { const z = dz > 0 ? g.batas[3] + 3 + dz : g.batas[2] - 3 + dz - (bar - 1) * 7; calon.push([Math.abs(dx) * 0.9 + Math.abs(dz) + (dz > 0 ? 0 : 26), dx, z]); } calon.sort((p, q) => p[0] - q[0]);
    const h = calon.find(([, dx, dz]) => pos.every(([x, z]) => [[0, 0], [2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4]].every(([i, j]) => !isiP(padat, g.x + dx + x + i, g.z + dz + z + j)) && !isiP(datar, g.x + dx + x, g.z + dz + z))) ?? [0, 0, g.batas[3] + 9], hasil = pos.map(([x, z]) => [x + h[1], z + h[2]]); barisSimpan.set(kunci, hasil); return hasil;
  };

  let a = null, zona = [], unitAda = [], anakan = [], sorot = null, pilih = null, bawa = null, tuju = null, tp = 0, tpT = 0, L = 900, T = 600, luasK = [600, 400];
  const PJ = 10.5, PJP = 5.2; // tinggi bidak anggota di tata letak koalisi dan di maket
  const mulai = (e, b) => { if (e.b && e.b.every((x, i) => x === b[i])) return false; e.a = e.b ? [...e.kini] : [...b]; e.b = b; e.kini = [...e.a]; return true; };

  function susunZona() {
    const urut = [], induk = (k) => { let x = k; const d = new Set(); while (x.ikut && !d.has(x.id)) { d.add(x.id); const n = a.koalisi.find((y) => y.id === x.ikut); if (!n) break; x = n; } return x.id; };
    const semua = [...a.koalisi.map((k) => ({ ...k, blok: induk(k) })), { id: null, nama: 'Belum pasti', warna: a.abu, blok: '-' }];
    for (const k of semua) if (!urut.some((b) => b[0].blok === k.blok)) urut.push(semua.filter((x) => x.blok === k.blok));
    const blok = urut.map((b) => { const z = b.map((k) => { const u = a.unit.filter((x) => x.kelompok === k.id), n = Math.max(1, u.length), c = Math.min(6, Math.max(1, Math.ceil(Math.sqrt(n * 1.55)))), r = Math.ceil(n / c); return { ...k, u, c, w: c * PETAK + 18, d: r * BARIS + 14 }; }); return { z, w: z.reduce((s, x) => s + x.w, 0), d: Math.max(...z.map((x) => x.d)) }; });
    // Beberapa lebar rak dicoba, lalu dipakai yang membuat gedung tampil paling besar di layar ini
    const SELA = 78, coba = (maks) => { const rak = []; for (const b of blok) { let r = rak.at(-1); if (!r || r.w + b.w > maks) rak.push(r = { b: [], w: -44, d: 0 }); r.b.push(b); r.w += b.w + 44; r.d = Math.max(r.d, b.d); } const Dt = rak.reduce((s, r) => s + r.d + SELA, -SELA), Wt = Math.max(...rak.map((r) => r.w)); return { rak, Dt, Wt, j: jarakMuat(Wt + 60, Dt + 60) }; };
    const lb = Math.max(...blok.map((b) => b.w)), { rak, Dt, Wt } = [1, 1.25, 1.5, 1.8, 2.2, 2.7, 3.4, 9].map((k) => coba(lb * k + 1)).reduce((x, y) => (y.j < x.j - 1 ? y : x)); luasK = [Wt, Dt]; let z = -Dt / 2; const lama = new Map(zona.map((q) => [q.id, q])); zona = [];
    for (const r of rak) { let x = -r.w / 2; for (const b of r.b) { for (const k of b.z) { const e = lama.get(k.id) ?? { p: 1 }; Object.assign(e, { id: k.id, nama: k.nama, warna: k.warna, u: k.u, gabung: b.z.length > 1 ? b.z[0].blok : null, namaInduk: a.koalisi.find((y) => y.id === k.ikut)?.nama }); if (mulai(e, [x + k.w / 2, z + b.d / 2, k.w, b.d])) e.p = 0; zona.push(e); k.u.forEach((u, i) => { const sisa = k.u.length % k.c, akhir = sisa && i >= k.u.length - sisa ? (k.c - sisa) / 2 : 0; u.petak = [x + 9 + PETAK * ((i % k.c) + akhir + 0.5), z + 9 + PETAK / 2 + BARIS * Math.floor(i / k.c)]; }); x += k.w; } x += 44; } z += r.d + SELA; }
  }
  function susunTujuan(langsung) {
    const kl = a.tata === 'koalisi', jr = [], adaU = new Set(a.unit.map((d) => d.kunci));
    for (const u of U.values()) if (u.d && !adaU.has(u.kunci)) { u.d = null; u.p = 1; u.tunda = 0; for (const g of u.G) { g.b = [g.x, 0.3 + 0.04 * u.no, g.z, 1]; g.a = [...g.b]; g.kini = [...g.b]; } } // gedung yang tidak lagi ditempati unit kembali menjadi gedung biasa
    for (const d of a.unit) {
      const u = U.get(d.kunci); if (!u || !d.petak) continue; const [px, pz] = d.petak; let ubah = false; u.d = d;
      for (const g of u.G) ubah = mulai(g, kl ? [px + g.dlm[0], 3.4, pz + g.dlm[2], g.dlm[3]] : [g.x, 0.3 + 0.04 * u.no, g.z, 1]) || ubah;
      const g0 = u.G[0], n = d.orang.length, pj = kl ? PJ : PJP, js = Math.min(20, 104 / n), baris = kl ? null : barisUnit(u, n);
      d.orang.forEach((o, i) => { let e = anakan.find((x) => x.id === o.id); if (!e) anakan.push(e = { id: o.id }); e.o = o; e.u = u; const b = kl ? [px + (i - (n - 1) / 2) * js, 3.4, pz + PETAK / 2 - 17, pj] : [g0.x + baris[i][0], 0.35, g0.z + baris[i][1], pj]; ubah = mulai(e, b) || ubah; });
      if (ubah) { for (const x of [...u.G, ...anakan.filter((q) => q.u === u)]) x.a = [...x.kini]; u.p = langsung ? 1 : 0; jr.push(u); }
    }
    const ada = new Set(a.unit.flatMap((d) => d.orang.map((o) => o.id))); anakan = anakan.filter((e) => ada.has(e.id));
    jr.forEach((u, i) => { u.tunda = jr.length > 4 ? (i / jr.length) * 0.5 : 0; }); tpT = kl ? 1 : 0; if (langsung) { tp = tpT; for (const u of U.values()) { u.p = 1; u.tunda = 0; } for (const e of [...anakan, ...[...U.values()].flatMap((u) => u.G), ...zona]) if (e.b) e.kini = [...e.b]; zona.forEach((z) => { z.p = 1; }); }
  }
  function isi() {
    const e = halus(tp), q = 1 - e;
    for (const u of U.values()) { const tanda = u.d ? (sorot === 'u:' + u.kunci ? -1 : u.d.redup ? 1 : 0) : 1, w = rgb(u.d?.warna ?? '#8b7d70'); for (const g of u.G) { const [x, y, z, s] = g.kini; kota.atur(g.n, [x, y, z, s < 0.01 ? 0 : u.d ? s : s * q], w, tanda); } }
    const B = [], N = [], O = []; for (const x of anakan) { const [X, y, z, s] = x.kini, o = x.o, t = o.redup ? 1 : sorot === o.id ? -1 : 0; if (!o.absen) { B.push(X, y, z, 0, s, s, s, ...rgb(o.warna), t); O.push({ id: o.id, x: X, y: y + s * 0.14, z, arah: 0, pose: 'berdiri', skala: s, warna: rgb(o.warna), tanda: t, rupa: o.rupa }); } N.push(X, y + s * 2.62, z, s * 0.46, 5 * e, 0, 0, o.absen ? -1 : M.wajah(o.id, o.inisial, o.foto), ...(o.absen ? [0.5, 0.44, 0.38] : rgb(o.warna)), o.absen ? 1 : t); }
    M.isi(iB, B); warga.atur(O); M.koin(N);
    const Z = []; if (tp > 0.001) for (const z of zona) { const [x, y, w, d] = z.kini, c = rgb(z.warna), hi = tuju === z; Z.push(x, -7, y, 0, w * e, 9.4, d * e, ...(hi ? campur(c, [1, 1, 1], 0.35) : c), 0, x, -7, y, 0, Math.max(1, (w - 9) * e), 10.2, Math.max(1, (d - 9) * e), ...campur(W.batu, c, hi ? 0.45 : 0.16), 0); }
    if (e > 0.01) for (const u of U.values()) if (u.d?.petak) { const [x, z] = u.d.petak; Z.push(x, 2.6, z - 17, 0, (PETAK - 12) * e, 0.85, (PETAK - 46) * e, 0.75, 0.91, 0.82, 0, x, 2.6, z + 32, 0, (PETAK - 12) * e, 0.75, 19 * e, 0.95, 0.965, 1, 0); }
    M.isi(iZ, Z); gPeta.visible = q > 0.004; gPeta.scale.setScalar(Math.max(0.004, q)); gPeta.position.set(D.inti[0] * e, -190 * e, D.inti[1] * e);
    const pk = []; if (e > 0.01) for (const z of zona) { const [x, y, w, d] = z.kini; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const s = 1.25 * e, k = acak(x + sx * 7 + sz); pk.push(x + sx * (w / 2 - 11), 3.2, y + sz * (d / 2 - 11), k * 6, s, s * (0.9 + 0.2 * k), s, 0.34 + 0.1 * k, 0.68, 0.48, 0); } } if (e > 0.01) for (const u of U.values()) if (u.d?.petak) for (const [dx, dz, s0] of [[-54, -51, 1], [54, -51, 0.86], [-54, 12, 0.8], [54, 12, 0.94]]) { const [x, z] = u.d.petak, s = s0 * e, k = acak(x + dx * 3 + z); pk.push(x + dx, 3.3, z + dz, k * 6, s, s, s, 0.32 + 0.1 * k, 0.65, 0.46, 0); } M.isi(iPk, pk);
    const H = []; for (const k of new Set([sorot?.startsWith('u:') ? sorot.slice(2) : null, pilih])) { const u = U.get(k), g = u?.G[0]; if (!g) continue; const [x, y, z, s] = g.kini, r = Math.hypot(g.batas[1] - g.batas[0], g.batas[3] - g.batas[2]) * 0.5 * s + 5; H.push(x, y + 0.95 * s + 0.35, z, 0, r, 1, r, 1, 1, 1, 0); } M.isi(iHalo, H);
    adegan.cahaya.jari = 1330 + (Math.max(...luasK) * 0.62 + 60 - 1330) * e;
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (x) => `&#${x.charCodeAt(0)};`);
  function label() {
    const kl = a.tata === 'koalisi', x = [];
    for (const d of a.unit) { const u = U.get(d.kunci); if (!u) continue; x.push({ id: 'u:' + d.kunci, urut: kl ? 1 : pilih === d.kunci ? 0 : 1, wajib: !kl && pilih === d.kunci, kelas: kl ? 'unit' : 'gd' + (pilih === d.kunci ? ' pilih' : ''), tingkat: kl ? 0 : 9, lebar: !kl, html: kl ? `<b>${esc(d.singkat ?? u.singkatan)}</b>` : `<b><i style="background:${d.warna}"></i>${esc(d.singkat ?? u.singkatan)}</b><span>${d.orang.map((o) => `<i style="background:${o.warna}"${o.absen ? ' class="absen"' : ''}></i>`).join('')}</span>`, naik: kl ? -27 : 12, pos: () => { const g = u.G[0], e = halus(tp), t = [g.kini[0], g.kini[1] + g.tinggi * g.kini[3], g.kini[2]], dpn = u.d.petak; return e < 0.01 ? t : [t[0] + (dpn[0] - t[0]) * e, t[1] + (3 - t[1]) * e, t[2] + (dpn[1] + PETAK / 2 - 15 - t[2]) * e]; } }); }
    if (!kl) for (const t of tempat) x.push({ id: 'i:' + t.kunci, urut: t.kunci === 'gsp' ? 1.5 : t.utama ? 2 : 3, kelas: 'tempat' + (t.air ? ' air' : ''), html: `<b>${esc(t.singkat)}</b>`, naik: t.air ? -8 : 8, tingkat: t.air ? 0 : 3, sampai: t.utama ? 1e9 : 1250, pos: [t.x, t.tinggi, t.z] });
    if (kl) for (const z of zona) x.push({ id: 'z:' + z.id, urut: 0, wajib: true, kelas: 'zona', html: `<b style="border-color:${z.warna}">${esc(z.nama)}</b><span>${esc(z.ket ?? a.ketZona?.(z.id) ?? '')}${z.namaInduk ? `, bergabung dengan ${esc(z.namaInduk)}` : ''}</span>`, naik: -36, pos: () => [z.kini[0], 3, z.kini[1] + z.kini[3] / 2] });
    M.aturLabel(x);
  }
  const zonaDi = ([x, z]) => zona.find((q) => Math.abs(x - q.kini[0]) < q.kini[2] / 2 && Math.abs(z - q.kini[1]) < q.kini[3] / 2);
  const adegan = {
    akar, jauh: 4200, geserUtama: true, pitchDekat: 0.34, batas: { yaw: 1e9, p0: 0.12, p1: 1.5, j0: 70, j1: 2700, luas: 1100 },
    cahaya: { arah: [-0.62, 1, 0.5], pusat: [80, 0, -120], jari: 1330, ikut: true, tinggi: 900, matahari: [1, 0.97, 0.93], terang: 2.35, lembut: 2.6, kuat: 0.92, pajanan: 0.96, lingkungan: { langit: [0.72, 0.83, 1], ufuk: [1, 1, 1], tanah: [0.7, 0.76, 0.9] }, latar: ['#f1f5fe', '#d3dff6'], tepi: 0.06, teduh: 0.16, redup: [0.62, 0.68, 0.8], sudut: [9, 1.15] },
    ukuran(l, t) { L = l; T = t; },
    langkah(dt) {
      let g = false; if (tp !== tpT) { const d = dt / 1.1; tp = tpT > tp ? Math.min(tpT, tp + d) : Math.max(tpT, tp - d); g = true; }
      const maju = (e, t, lengkung) => { const h = halus(t); e.kini = e.a.map((v, i) => v + (e.b[i] - v) * h); if (lengkung) e.kini[1] += Math.sin(Math.PI * h) * Math.min(70, Math.hypot(e.b[0] - e.a[0], e.b[2] - e.a[2]) * 0.22); };
      for (const z of zona) if (z.p < 1) { z.p = Math.min(1, z.p + dt / 0.9); maju(z, z.p); g = true; }
      for (const u of U.values()) if (u.p < 1 && !bawa?.es.some(([e]) => e.u === u || u.G.includes(e))) { if (u.tunda > 0) { u.tunda -= dt; g = true; if (u.tunda > 0) continue; } u.p = Math.min(1, u.p + dt / 1.15); for (const x of u.G) maju(x, u.p, true); for (const x of anakan) if (x.u === u) maju(x, u.p, true); g = true; }
      if (g) isi(); return g;
    },
    sorot(id) { sorot = id; isi(); },
    cari(x, y, { proyeksi, sinar, mata, f }) {
      const kl = a.tata === 'koalisi';
      let h = null; for (const e of anakan) { const [X, Y, Z, s] = e.kini, [sx, s0, d] = proyeksi([X, Y, Z]), [, s1] = proyeksi([X, Y + s * 2.4, Z]); if (d > 1 && Math.abs(x - sx) < Math.max(kl ? 5 : 2, (0.5 * s * f) / d) && y > s1 - 2 && y < s0 && (!h || d < h.d)) h = { id: e.id, jenis: 'orang', d }; } if (h) return h;
      const r = sinar(x, y); let m = 1e9, k = null; for (const u of U.values()) if (u.d) for (const g of u.G) { const [X, Y, Z, s] = g.kini; if (s < 0.01) continue; let t0 = 0, t1 = 1e9; [[X + g.batas[0] * s, X + g.batas[1] * s], [Y, Y + g.tinggi * s], [Z + g.batas[2] * s, Z + g.batas[3] * s]].forEach(([p, q], i) => { const A = (p - mata[i]) / r[i], B = (q - mata[i]) / r[i]; t0 = Math.max(t0, Math.min(A, B)); t1 = Math.min(t1, Math.max(A, B)); }); if (t0 <= t1 && t0 < m) { const t = kena(g, r, mata); if (t < m) { m = t; k = u; } } }
      if (!k && kl && r[1] < 0) { const t = (3.4 - mata[1]) / r[1], X = mata[0] + r[0] * t, Z = mata[2] + r[2] * t; k = U.get(a.unit.find((d) => Math.abs(X - d.petak[0]) < PETAK / 2 - 3 && Z > d.petak[1] - PETAK / 2 + 3 && Z < d.petak[1] - PETAK / 2 + BARIS - 3)?.kunci); }
      if (!k && !kl) for (const t of tempat) { const [sx, sy, d] = proyeksi([t.x, t.tinggi * 0.5, t.z]); if (d > 1 && Math.hypot(x - sx, (y - sy) * 1.5) < (t.r * f) / d) return { id: 'i:' + t.kunci, jenis: 'tempat', kunci: t.kunci, nama: t.nama, uraian: t.uraian }; }
      return k ? { id: 'u:' + k.kunci, jenis: 'gedung', kunci: k.kunci } : null;
    },
    // Di kelompok koalisi gedung selalu bisa diseret. Di peta, seret biasa menggeser peta, jadi gedung diangkat lewat alat Pindahkan atau tekan lama.
    bisaSeret: (k) => (k.jenis === 'gedung' || k.jenis === 'orang') && (a.bisaPindah || (a.tata === 'koalisi' && k.jenis === 'gedung') || 'tahan'),
    seret(k, [x, z], diKartu) {
      const kl = a.tata === 'koalisi'; if (k.jenis !== 'orang' && !U.get(k.kunci)?.d) return; if (!bawa) { const es = k.jenis === 'orang' ? anakan.filter((e) => e.id === k.id) : [...U.get(k.kunci).G, ...anakan.filter((e) => e.u.kunci === k.kunci)]; bawa = { es: es.map((e) => [e, [...e.b]]), dari: [x, z] }; }
      const dx = x - bawa.dari[0], dz = z - bawa.dari[1]; for (const [e, b] of bawa.es) e.kini = [b[0] + dx, b[1] + (kl ? 16 : 26), b[2] + dz, b[3]]; tuju = kl && !diKartu ? zonaDi([x, z]) ?? null : null; isi(); M.bayangBerubah();
    },
    lepas(k, t, jadi) { const z = a.tata === 'koalisi' && t && zonaDi(t), b = bawa; bawa = null; tuju = null; for (const [e] of b?.es ?? []) { e.a = [...e.kini]; } for (const u of U.values()) if (b?.es.some(([e]) => e.u === u || u.G.includes(e))) { for (const e of [...u.G, ...anakan.filter((x) => x.u === u)]) if (!b.es.some(([q]) => q === e)) e.a = [...e.kini]; u.p = 0.35; u.tunda = 0; } isi(); if (z) jadi(k, z.id); },
  };
  const jarakMuat = (w, d) => { const f = fokal(L, T); return Math.max((w * f) / L, (d * f * 0.86) / T) * 1.06 + d * 0.18; };
  const titikKl = () => zona.flatMap(({ kini: [x, z, w, d] }) => [-1, 1].flatMap((p) => [[x + (p * w) / 2, 26, z - d / 2], [x + (p * w) / 2, 0, z + d / 2]])), titikPeta = () => (a?.unit ?? []).flatMap((d) => { const g = U.get(d.kunci)?.G[0]; return g ? [[g.b[0], 0, g.b[2]]] : []; });
  const sudut = () => (a?.tata === 'koalisi' ? { utama: M.bingkaikan(titikKl(), 0, 0.86, 0, [12, 10, 44]), atas: M.bingkaikan(titikKl(), 0, 1.48, 0, [12, 10, 44]), rendah: M.bingkaikan(titikKl(), -0.5, 0.38, 6, [40, 6, 30]) }
    : { utama: M.bingkaikan(titikPeta(), -0.2, 0.74, 0, [34, 60, -10]), atas: M.bingkaikan(titikPeta(), 0, 1.48, 0, [30, 30, 20]), rendah: { yaw: 0.29, pitch: 0.26, jarak: 560, x: -40, y: 8, z: 20 } });
  let aktif = false;
  return {
    atur(b) { const gantiTata = a && a.tata !== b.tata, awal = !a || !aktif, st = M.statistik(); if (st.L) { L = st.L; T = st.T; } a = b; pilih = b.pilih ?? null; if (bawa) bawa = null; susunZona(); susunTujuan(awal); isi(); if (awal) M.pakai(adegan, sudut().utama); else { if (gantiTata) M.arah(sudut().utama); M.bayangBerubah(); } aktif = true; label(); },
    lepas() { aktif = false; }, pilih(k) { if (pilih === k || !a) return; pilih = k; isi(); label(); M.minta(); }, sudut: (n) => M.arah(sudut()[n]), utara: () => M.arah({ yaw: 0 }),
    fokus(kunci) { const u = U.get(kunci), g = u?.G[0], t = tempat.find((x) => x.kunci === kunci); if (g) M.arah({ x: g.b[0], y: 8, z: g.b[2] + 12, jarak: a.tata === 'koalisi' ? 210 : Math.max(230, Math.hypot(g.batas[1] - g.batas[0], g.batas[3] - g.batas[2]) * 2.6), pitch: a.tata === 'koalisi' ? 0.5 : 0.85, ...(a.tata === 'koalisi' ? { yaw: -0.35 } : { yaw: HADAP[u.hadap] ?? -0.35 }) }); else if (t) M.arah({ x: t.x, y: t.tinggi * 0.3, z: t.z, jarak: Math.max(190, t.r * 4.2), pitch: t.pitch ?? (t.air ? 1.05 : 0.5), yaw: t.yaw ?? -0.3 }); },
    tempat: tempat.map((t) => ({ kunci: t.kunci, nama: t.nama })),
    titik: () => [...anakan.map((e) => { const [x, y, d] = M.proyeksi([e.kini[0], e.kini[1] + e.kini[3] * 1.4, e.kini[2]]); return { id: e.id, jenis: 'orang', x, y, d }; }), ...[...U.values()].map((u) => { const g = u.G[0].kini, [x, y, d] = M.proyeksi([g[0], g[1] + u.G[0].tinggi * g[3] * 0.6, g[2]]); return { id: 'u:' + u.kunci, jenis: 'gedung', x, y, d }; })], zona: () => zona.map((z) => { const [x, y] = M.proyeksi([z.kini[0], 3, z.kini[1] + z.kini[3] / 2 - 14]); return { id: z.id, x, y }; }),
  };
}
const HADAP = { U: 2.8, TL: 2.1, T: 1.2, TG: 0.5, S: -0.35, BD: -1, B: -1.9, BL: -2.7 };
