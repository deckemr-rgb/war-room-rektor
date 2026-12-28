// Ruang rapat 3D: isi ruangan, meja, kursi, avatar anggota, dan panggung calon.
import { Bentuk, P, rgb, campur, acak, fokal } from './bentuk.js';
import { susunMWA, susunDelegasi, SENAT, MWA } from './kursi.js';
import { kumpulanOrang, bentukKursi, TINGGI } from './avatar.js';

export const K = Object.fromEntries(Object.entries({ dinding: '#1b6780', dinding2: '#175a72', kayu: '#0f4559', kayu2: '#0a3040', panel: '#1d6f8a', lantai: '#1c637c', taplak: '#f4f8fb', rumbai: '#4d9fba', emas: '#f0c14a', kursi: '#e4ecf2', kulit: '#cddbe5', celana: '#1f2d3a', krem: '#fbfdff', tangan: '#d3a583', tingkat: '#1d6a85', plafon: '#24809c' }).map(([k, v]) => [k, rgb(v)]));

/** Perlengkapan tiap kursi di meja depan: mikrofon, berkas, dan botol air. */
const bentukAlat = () => { const b = new Bentuk(), y = 0.95, g = rgb('#23211f'); b.balok(-0.34, -0.08, y, y + 0.012, 1.02, 1.36, rgb('#fbf9f2')); b.balok(-0.31, -0.11, y + 0.012, y + 0.022, 1.06, 1.3, rgb('#e8edf2')); b.balok(0.12, 0.3, y, y + 0.05, 1.24, 1.42, g); b.balok(0.2, 0.222, y + 0.05, y + 0.34, 1.32, 1.34, g); b.balok(0.185, 0.237, y + 0.32, y + 0.38, 1.24, 1.36, g); b.putar(0.42, 1.2, [[y, 0.035], [y + 0.14, 0.035], [y + 0.18, 0.014], [y + 0.21, 0.014], [y + 0.211, 0.001]], rgb('#cfe3ea'), 10, P.halus); return b; };
function ruangan(mode) {
  const sa = mode === 'SA', W = sa ? 24 : 16, Zd = sa ? -13 : -12, Zb = sa ? 17.4 : 11.6, H = sa ? 8.4 : 7.4, dl = sa ? 8.75 : 6.25, b = new Bentuk(), p = new Bentuk(); // b: ruang, p: perabot yang berbayang
  b.bidang([-W, 0, Zb], [W, 0, Zb], [W, 0, Zd], [-W, 0, Zd], K.lantai, P.parket); p.balok(-W, W, -0.5, -0.02, Zd, Zb, K.kayu2, K.kayu, P.kayu);
  // Dinding depan berlengkung, panel kayu, dan lambang burung emas yang disederhanakan
  const u = []; for (let i = 0; i <= 24; i++) u.push([-W + (2 * W * i) / 24, H + 1.7 * Math.sin((Math.PI * i) / 24)]);
  for (let i = 0; i < 24; i++) { const [[x0, y0], [x1, y1]] = [u[i], u[i + 1]]; b.bidang([x0, 0, Zd], [x1, 0, Zd], [x1, y1, Zd], [x0, y0, Zd], K.dinding); b.bidang([x0, y0 - 0.2, Zd + 0.06], [x1, y1 - 0.2, Zd + 0.06], [x1, y1, Zd + 0.06], [x0, y0, Zd + 0.06], K.kayu, P.kayu); }
  // Plafon lengkung hanya tampak dari dalam, dengan jalur cahaya seperti di foto ruang sidang
  for (let i = 0; i < 24; i++) { const [[x0, y0], [x1, y1]] = [u[i], u[i + 1]], terang = [3, 4, 11, 12, 19, 20].includes(i); b.bidang([x1, y1, Zb], [x0, y0, Zb], [x0, y0, Zd], [x1, y1, Zd], terang ? rgb('#dff4fb') : K.plafon, terang ? P.terang : 0); }
  p.balok(-dl, dl, 0, 3.1, Zd, Zd + 0.1, K.kayu, K.kayu, P.kayu); for (let x = -dl; x < dl; x += 1.25) { p.balok(x + 0.1, x + 1.15, 0.18, 2.95, Zd + 0.1, Zd + 0.16, K.panel, K.panel, P.kayu); p.balok(x + 0.24, x + 1.01, 0.36, 2.76, Zd + 0.16, Zd + 0.19, K.kayu, K.kayu, P.kayu); }
  const e = (q0) => { for (const s of [1, -1]) { const q = q0.map(([x, y]) => [s * x, 6.3 + y, Zd + 0.12]); if (s < 0) q.reverse(); for (let i = 1; i < q.length - 1; i++) { const n = (q[i][0] - q[0][0]) * (q[i + 1][1] - q[0][1]) - (q[i][1] - q[0][1]) * (q[i + 1][0] - q[0][0]); b.seg(q[0], n > 0 ? q[i] : q[i + 1], n > 0 ? q[i + 1] : q[i], K.emas, P.halus); } } };
  for (let i = 0; i < 5; i++) e([[0.12, 0.1 - i * 0.1], [0.75 + 0.1 * (4 - i), 0.72 - i * 0.2], [0.95 + 0.08 * (4 - i), 0.55 - i * 0.2], [0.14, -0.1 - i * 0.1]]);
  e([[0, 0.55], [0.17, 0.42], [0.2, -0.35], [0.32, -0.8], [0, -0.7]]);
  // Dinding samping satu muka: dari luar tidak menghalangi pandangan
  b.bidang([W, 0, Zd], [W, 0, Zb], [W, H, Zb], [W, H, Zd], K.dinding2); b.bidang([-W, 0, Zb], [-W, 0, Zd], [-W, H, Zd], [-W, H, Zb], K.dinding2);
  for (const s of [-1, 1]) for (const [t, y0, y1] of [[0.1, H - 0.25, H], [0.07, 0, 0.32], [0.05, 1.12, 1.22]]) b.balok(s < 0 ? -W : W - t, s < 0 ? -W + t : W, y0, y1, Zd, Zb, K.kayu, K.kayu, P.kayu);
  const latar = ['#2f6f8a', '#3c5f86', '#2c7d7a'].map(rgb), gelap = rgb('#1f1a18'), kulit = rgb('#b98a68');
  for (let r = 0; r < 2; r++) for (let i = 0; i < Math.floor((Zb - Zd - 5) / 1.75); i++) { // potret rektor terdahulu, tanpa wajah
    const z = Zd + 3 + i * 1.75, y = 2.35 + r * 1.75, X = W - 0.1, q = (a, c, t, w) => b.bidang([t, y + a[1], z + a[0]], [t, y + a[1], z + c[0]], [t, y + c[1], z + c[0]], [t, y + c[1], z + a[0]], w);
    p.balok(X, W, y, y + 1.55, z, z + 1.4, K.emas, K.kayu2, P.kayu); q([0.1, 0.1], [1.3, 1.45], X - 0.01, latar[(i + r) % 3]); q([0.3, 0.1], [1.1, 0.55], X - 0.02, gelap); q([0.42, 0.5], [0.98, 0.66], X - 0.02, gelap); q([0.52, 0.66], [0.88, 1.12], X - 0.02, kulit); q([0.48, 1.05], [0.92, 1.2], X - 0.03, gelap);
  }
  for (let i = 0; i < Math.floor((Zb - Zd - 4) / 3.6); i++) { const z = Zd + 3.5 + i * 3.6, X = -W + 0.12; p.balok(-W, X, 1.6, 4.7, z, z + 2.3, K.kayu, K.kayu, P.kayu); for (const [a, c] of [[0.15, 1.1], [1.2, 2.15]]) b.bidang([X + 0.01, 1.75, z + c], [X + 0.01, 1.75, z + a], [X + 0.01, 4.55, z + a], [X + 0.01, 4.55, z + c], rgb('#c4ecf8'), P.terang); }
  // Meja U bertaplak, tepat di depan kursi
  const [mx, z0, z1] = sa ? [SENAT.x - 0.9, SENAT.z0 - 0.1, SENAT.z1 - 0.9] : [MWA.x - 0.9, MWA.z0 - 0.2, MWA.z1 - 0.9], t = 0.92;
  const meja = (...a) => { p.balok(a[0], a[1], 0, t, a[2], a[3], K.taplak, K.rumbai, P.lipit); p.balok(a[0] - 0.03, a[1] + 0.03, t - 0.1, t + 0.02, a[2] - 0.03, a[3] + 0.03, K.taplak); };
  meja(-mx, -mx + 1, z0, z1); meja(mx - 1, mx, z0, z1); meja(-mx + 1, mx - 1, z1 - 1, z1);
  if (sa) for (let r = 2; r > 0; r--) { // lantai bertingkat, dengan garis cahaya di bibirnya
    const q = SENAT.jarak * r - 0.74, x = SENAT.x + q, z = SENAT.z1 + q, y = SENAT.naik * r, l = r === 2 ? W : x + SENAT.jarak, zl = z + (r === 2 ? 1.55 : SENAT.jarak), z0 = SENAT.z0 - 0.8, sinar = rgb('#8fe0f5');
    for (const s of [-1, 1]) { p.balok(s < 0 ? -l : x, s < 0 ? -x : l, 0, y, z0, zl, K.tingkat, K.kayu, P.kayu); b.balok(s < 0 ? -x : x - 0.03, s < 0 ? -x + 0.03 : x, y - 0.1, y - 0.05, z0, z, sinar, sinar, P.terang); }
    p.balok(-x, x, 0, y, z, zl, K.tingkat, K.kayu, P.kayu); b.balok(-x, x, y - 0.1, y - 0.05, z - 0.03, z, sinar, sinar, P.terang);
  }
  const bz = sa ? 1.2 : -0.5, hk = sa ? 1.27 : 0.74;
  { // hiasan lantai: cincin dan bintang kuningan mengelilingi bunga
    const cin = (r0, r1, w, y) => { for (let i = 0; i < 72; i++) { const q = (k, r) => [Math.sin((k / 72) * 6.2832) * r * 1.5 * hk, y, bz + Math.cos((k / 72) * 6.2832) * r * 0.72 * hk]; b.bidang(q(i, r1), q(i + 1, r1), q(i + 1, r0), q(i, r0), w, P.halus); } }, kn = rgb('#e3b84a');
    cin(3.5, 5.6, rgb('#124f64'), 0.012); cin(5.45, 5.6, kn, 0.02); cin(3.42, 3.55, kn, 0.02);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832, q = (r, d) => [Math.sin(a + d) * r * 1.5 * hk, 0.024, bz + Math.cos(a + d) * r * 0.72 * hk], n = i % 2 ? 4.7 : 5.35; b.seg(q(3.65, -0.075), q(3.65, 0.075), q(n, 0), kn, P.halus); b.seg(q(n, 0), q(3.65, 0.075), q(3.65, -0.075), kn, P.halus); }
  }
  // Rangkaian bunga di tengah dan dua bendera
  const daun = ['#2f5a2c', '#3f7436', '#264a26'].map(rgb), bunga = ['#e4b32c', '#c9563b', '#d98aa0', '#f1e5c4'].map(rgb);
  const awalBunga = p.d.length; p.putar(0, 0, [[0, 1.05, 2.1], [0.16, 1.18, 2.3], [0.2, 1.1, 2.2]], K.kayu2, 28, P.kayu);
  const bulat = (x, y, z, r, w, n = 7) => p.putar(x, z, [[y - r * 0.8, 0.01], [y - r * 0.5, r * 0.75], [y, r], [y + r * 0.5, r * 0.75], [y + r * 0.8, 0.01]], w, n);
  p.putar(0, 0, [[0.18, 1.02, 2.05], [0.42, 0.9, 1.85], [0.62, 0.5, 1.1], [0.7, 0.05]], daun[2], 24);
  for (let i = 0; i < 170; i++) { const a = acak(i) * 6.2832, r = Math.sqrt(acak(i + 99)), y = 0.24 + 0.44 * (1 - r * r) + acak(i + 7) * 0.1, X = Math.cos(a) * r * 1.02, Z = Math.sin(a) * r * 2.02; if (i % 5 < 2) bulat(X, y, Z, 0.1 + 0.07 * acak(i + 31), daun[i % 3], 6); else { const w = bunga[Math.floor(acak(i + 63) * 4)], k = 0.055 + 0.035 * acak(i + 11); bulat(X, y + 0.1, Z, k, w); bulat(X, y + 0.1 + k * 0.7, Z, k * 0.4, campur(w, [1, 0.92, 0.6], 0.6), 5); } }
  for (let i = awalBunga; i < p.d.length; i += 12) p.d[i + 2] += bz;
  for (const [w, x] of [['#1f5fa8', W - 1.7], ['#e3b93c', W - 0.8]]) { p.putar(x, Zd + 0.9, [[0, 0.22], [0.08, 0.2], [0.09, 0.04], [4, 0.04], [4.12, 0.01]], K.emas, 10, P.halus); const c = rgb(w); for (let i = 0; i < 9; i++) { const f = (k) => [x + 0.05 + k * 0.078, Zd + 0.95 + Math.sin(k * 1.5) * 0.07], [xa, za] = f(i), [xb, zb] = f(i + 1); p.bidang([xa, 1.7 - i * 0.03, za], [xb, 1.67 - i * 0.03, zb], [xb, 3.84 - i * 0.04, zb], [xa, 3.88 - i * 0.04, za], c); p.bidang([xb, 1.67 - i * 0.03, zb], [xa, 1.7 - i * 0.03, za], [xa, 3.88 - i * 0.04, za], [xb, 3.84 - i * 0.04, zb], c); } }
  return { b, p, W, Zd, Zb, H };
}

export const KOIN = 0.24; // jari-jari foto di atas kepala
export const halus = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const alasHolo = () => { const b = new Bentuk().putar(0, 0, [[0, 1.06], [0.62, 1], [0.7, 0.96]], K.kayu2, 28, P.halus).putar(0, 0, [[0.7, 0.97], [0.86, 0.97]], null, 28, P.terang), l = (r) => Array.from({ length: 28 }, (_, i) => [Math.sin((i / 28) * 6.2832) * r, -Math.cos((i / 28) * 6.2832) * r]); b.tutup(l(0.97), 0.86, null, P.terang); return b.tutup(l(0.86), 0.9, rgb('#0a2c3a')); };

/** Cahaya bersama untuk semua tampilan di dalam ruangan. */
export const CAHAYA = { arah: [0.36, 1, 0.52], matahari: [1, 0.97, 0.92], terang: 1.7, lembut: 3, kuat: 0.8, pajanan: 1.04, redup: [0.03, 0.12, 0.17], lingkungan: { langit: [0.8, 0.9, 0.96], ufuk: [0.55, 0.68, 0.76], tanah: [0.16, 0.28, 0.34], panel: [[0, 14, 0, 3, 22, 5], [-9, 12, 0, 2, 20, 3.4], [9, 12, 0, 2, 20, 3.4], [-16, 3, 0, 3, 16, 2.4]] }, latar: ['#0d4457', '#041d28'], tepi: 0.4, sudut: [0.85, 1.15] };

export function buatRuang(M) {
  const iP = M.instans(12), iC = M.instans(110), iK = M.instans(20), iA = M.instans(50), iL = M.instans(180), iAl = M.instans(30), iSn = M.instans(40), akar = M.grup();
  const cincin = new Bentuk(); for (let i = 0; i < 40; i++) { const p = (k, r) => [Math.sin((k / 40) * Math.PI * 2) * r, 0.02, Math.cos((k / 40) * Math.PI * 2) * r]; cincin.bidang(p(i, 1), p(i + 1, 1), p(i + 1, 0.86), p(i, 0.86), null); }
  const warga = kumpulanOrang(M, akar); M.jala(bentukKursi(), { ins: iC, induk: akar }); M.jala(bentukAlat(), { ins: iA, induk: akar });
  M.jala(new Bentuk().balok(-1, 1, 0, 1, -0.8, 0.8, null, [-1, 0.78, 0], P.halus).balok(-1.04, 1.04, 0.94, 1, -0.84, 0.84, [-1, 1.1, 0]), { ins: iP, induk: akar }); M.jala(cincin, { ins: iK, induk: akar, bayang: false });
  M.jala(new Bentuk().balok(-0.5, 0.5, 0, 1, -0.5, 0.5, null, null, P.halus), { ins: iL, induk: akar, bayang: false }); M.jala(alasHolo(), { ins: iAl, induk: akar });
  M.sinarAlas(new Bentuk().putar(0, 0, [[0, 0.8], [1, 1.12]], null, 28), { ins: iSn, induk: akar });
  const isi = {}; let a = null, sorot = null, L = 900, T = 600, holo = null, HB = new Map(), bawa = null, tuju; const tinggi = new Map();
  const isiRuang = (mode) => (isi[mode] ??= (() => {
    const r = ruangan(mode), z = r.Zd + 0.09, g = M.grup(akar); M.jala(r.b, { induk: g, bayang: false }); M.jala(r.p, { induk: g });
    M.tulisan((c) => { c.font = '600 92px Bahnschrift, "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('UNIVERSITAS GADJAH MADA', 1024, 66, 2000); }, 2048, 132, [[-4.9, 4.72, z], [4.9, 4.72, z], [4.9, 5.35, z], [-4.9, 5.35, z]], g);
    for (const x of [-r.W * 0.55, 0, r.W * 0.55]) M.lampu({ warna: [0.86, 0.96, 1], terang: 15, jauh: 13, letak: [x, 5.2, r.Zd + 2.4] }, g); return { ...r, g };
  })());
  const letak = (i) => { const n = a.kandidat.length, jarak = Math.min(n > 3 ? 3.4 : 6.6, 27 / n); return { x: (i - (n - 1) / 2) * jarak, z: isiRuang(a.mode).Zd + 2.1, w: Math.min(0.98, jarak * 0.43), jarak }; };

  // ---- Letak bergerak: delegasi dan anggotanya berjalan ke tempat baru saat susunannya berubah
  const DL = new Map(), OR = new Map(), satu = { p: 1, tunda: 0 };
  const mulai = (e, b) => { if (e.b && e.b.every((x, i) => Math.abs(x - b[i]) < 1e-6)) return false; e.a = e.b ? [...e.kini] : [...b]; e.b = b; e.kini = [...e.a]; return true; };
  const maju = (e, p, naik) => { const h = halus(p); e.kini = e.a.map((v, i) => { let d = e.b[i] - v; if (i === 3) d = Math.atan2(Math.sin(d), Math.cos(d)); return v + d * h; }); if (naik) e.kini[1] += Math.sin(Math.PI * h) * Math.min(naik, Math.hypot(e.b[0] - e.a[0], e.b[2] - e.a[2]) * 0.2); };
  let KM = []; const cari = (id) => a.orang.find((o) => o.id === id);
  function susunTujuan(langsung) {
    const taruh = (o, q, u) => { let e = OR.get(o.id); if (!e) OR.set(o.id, e = {}); e.o = o; e.u = u; e.r = q.r; return mulai(e, [q.x, q.y, q.z, q.arah]); };
    if (a.delegasi) {
      const t = susunDelegasi(a.delegasi.map((d) => d.orang.length)), jr = [];
      a.delegasi.forEach((d, i) => {
        const q = t[i]; let e = DL.get(d.kunci); if (!e) DL.set(d.kunci, e = { p: 1, tunda: 0, muncul: 0, sapu: 1 }); if (e.d && e.d.warna !== d.warna) e.sapu = 0; e.d = d; e.sisi = q.sisi;
        let u = mulai(e, [q.holo[0], q.sisi === 1 ? 0 : SENAT.naik * 2, q.holo[1], q.sisi === 1 ? 0 : q.sisi ? -0.9 : 0.9, q.x, q.z, q.lebar, q.arah]); d.orang.forEach((o, k) => { u = taruh(o, q.kursi[k], e) || u; }); if (u) jr.push(e);
      });
      jr.forEach((e, i) => { for (const x of [e, ...[...OR.values()].filter((o) => o.u === e)]) x.a = [...x.kini]; e.p = langsung ? 1 : 0; e.tunda = langsung ? 0 : (i / jr.length) * 0.45; }); const ada = new Set(a.delegasi.map((d) => d.kunci)); for (const k of DL.keys()) if (!ada.has(k)) DL.delete(k);
    } else { DL.clear(); KM = susunMWA(a.kelompok); a.kelompok.forEach((g, i) => g.orang.forEach((id, k) => taruh(cari(id), KM[i].kursi[k], satu))); }
    const ada = new Set(a.orang.map((o) => o.id)); for (const k of OR.keys()) if (!ada.has(k)) OR.delete(k); if (langsung || !a.delegasi) for (const e of [...OR.values(), ...DL.values()]) { e.kini = [...e.b]; if ('p' in e) { e.p = 1; e.tunda = 0; } }
  }
  const redup = (o) => (o.redup ? 1 : o.id === sorot || o.nyala ? -1 : 0), dipilih = (e) => sorot === 'u:' + e.d.kunci || bawa?.k.kunci === e.d.kunci || a.pilih === e.d.kunci || (tuju !== undefined && e.d.kelompok === tuju);

  function susun() {
    const O = [], Q = [], C = [], R = [], N = [], A = [], LT = [], AL = [], SN = [];
    const koin = (o, x, y, z, r) => {
      if (o.absen) { N.push(x, y - 0.5, z, r * 0.8, 5, 0, 0, -1, 0.45, 0.55, 0.62, 1); return; }
      N.push(x, y, z, r * (o.nyala ? 1.25 : 1), 7, 0, 0, M.wajah(o.id, o.inisial, o.foto), ...rgb(o.warna), redup(o));
      (o.pin ?? []).forEach((w, i, q) => w && N.push(x, y, z, 0.1, 3, (i - (q.length - 1) / 2) * 2.3, (r / 0.1) * (o.nyala ? 1.25 : 1) + 1.3, -1, ...rgb(w), 0));
    };
    for (const e of DL.values()) { // alas berwarna koalisi, tiang hologram, dan gedungnya
      const [hx, hy, hz, ha, px, pz, lebar, arah] = e.kini, w = rgb(e.d.warna), pilih = dipilih(e), s = Math.sin(arah), c = Math.cos(arah), brs = Math.max(...e.d.orang.map((o) => OR.get(o.id).r), 0) + 1, gelap = campur(w, [0.06, 0.24, 0.32], pilih ? 0.1 : 0.42), angkat = bawa?.k.kunci === e.d.kunci ? hy - (e.sisi === 1 ? 0 : SENAT.naik * 2) : 0;
      for (let r = 0; r < brs; r++) { const v = r * SENAT.jarak, y = r * SENAT.naik + angkat; LT.push(px - s * (v - 0.02), y + 0.004, pz - c * (v - 0.02), arah, lebar - 0.3, 0.03, SENAT.jarak - 0.16, ...gelap, 0, px - s * (v - 0.72), y + 0.004, pz - c * (v - 0.72), arah, lebar - 0.3, 0.05, 0.06, ...campur(w, [1, 1, 1], 0.25), -1); }
      const j = Math.min(1.02, lebar * 0.42), H = HB.get(e.d.kunci), k = pilih ? 1.14 : 1, m = Math.min(e.muncul, e.sapu); AL.push(hx, hy, hz, 0, j, 0.62, j, ...w, pilih ? -1 : 0); SN.push(hx, hy + 0.54, hz, 0, j * 0.98, e.sisi === 1 ? 2 : 3.6, j * 0.98, ...w, pilih ? -1 : 0);
      if (H && holo) holo.atur(H.n, [hx, hy + (e.sisi === 1 ? 0.75 : 1.5), hz, H.skala(lebar, ha, e.sisi) * k], ha - H.depan, campur(w, [1, 1, 1], 0.12), e.d.redup ? 0.5 : pilih ? 1.3 : 1, halus(m));
    }
    if (!a.delegasi) KM.forEach((q, i) => { const g = a.kelompok[i], m = g.peran === 'menteri', w = m ? K.emas : g.peran === 'rektor' ? [0.3, 0.42, 0.48] : [0.32, 0.66, 0.78], s = Math.sin(q.arah), c = Math.cos(q.arah); LT.push(q.x, 0.004, q.z, q.arah, q.lebar - 0.06, 0.02, 1.6, ...campur(w, [0.06, 0.3, 0.38], m ? 0.25 : 0.55), 0, q.x + s * 0.74, 0.004, q.z + c * 0.74, q.arah, q.lebar - 0.06, 0.03, 0.05, ...w, -1); if (m) SN.push(q.x, 0.02, q.z, 0, 0.8, 4.6, 0.8, 1, 0.8, 0.35, -1); }); // karpet setiap kategori, dan cahaya emas untuk Menteri
    for (const H of HB.values()) if (!DL.has(H.kunci)) holo.atur(H.n, [0, -50, 0, 0], 0, [0, 0, 0], 0, 0);
    for (const e of OR.values()) { const o = e.o, [x, y, z, arah] = e.kini, tanda = redup(o) || (bawa?.k.id === o.id ? -1 : 0); C.push(x, y, z, arah, 1, 1, 1, 1, 1, 1, o.redup ? 1 : 0); if (!e.r) A.push(x, y, z, arah, 1, 1, 1, 1, 1, 1, 0); if (!o.absen) O.push({ id: o.id, x, y, z, arah, pose: 'duduk', warna: rgb(o.warna), tanda, rupa: o.rupa }); if (o.cincin) R.push(x, y, z, 0, 0.62 * o.cincin, 1, 0.62 * o.cincin, ...K.emas, 0); koin(o, x, y + TINGGI.duduk + KOIN + 0.06, z, KOIN); }
    a.kandidat.forEach((k, i) => { const { x, z, w } = letak(i), t = tinggi.get(k.id) ?? 0.35; Q.push(x, 0, z, 0, w, t, 1, ...(k.lolos ? rgb('#ffc93c') : rgb('#dfe9f0')), 0); O.push({ id: k.id, x, y: t, z, arah: 0, pose: 'berdiri', skala: 1.18, warna: rgb(k.warna), tanda: redup(k), rupa: k.rupa }); if (k.lolos) SN.push(x, t, z, 0, 0.95, 3.4, 0.95, 1, 0.8, 0.4, 0); koin({ ...k, pin: [] }, x, t + TINGGI.berdiri * 1.18 + 0.44, z, 0.38); });
    warga.atur(O); M.isi(iP, Q); M.isi(iA, A); M.isi(iC, C); M.isi(iK, R); M.isi(iL, LT); M.isi(iAl, AL); M.isi(iSn, SN); M.koin(N);
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (x) => `&#${x.charCodeAt(0)};`);
  function label() {
    const f = fokal(L, T), px = (letak(0).jarak * f) / (sudut('pintu').jarak + 7) - 6, sempit = px < 56, mungil = px < 34, nama = (o) => { const e = OR.get(o.id); return e.kini; };
    M.aturLabel([...a.kandidat.map((k, i) => ({ id: 'k:' + k.id, urut: 0, wajib: true, tingkat: 1, kelas: 'plakat' + (mungil ? ' mungil' : '') + (k.lolos ? ' lolos' : ''), html: `<b style="max-width:${Math.max(40, Math.min(190, Math.round(px)))}px">${esc(sempit ? k.inisial : k.nama)}</b><span>${esc(sempit ? k.angka.replace(' suara', '') : k.angka)}</span>`, pos: () => { const p = letak(i); return [p.x, (tinggi.get(k.id) ?? 0.35) + TINGGI.berdiri * 1.18 + 0.9, p.z]; } })),
      ...(a.delegasi ?? []).map((d) => DL.get(d.kunci)).map((e, i) => ({ id: 'd:' + e.d.kunci, urut: a.pilih === e.d.kunci ? 0.5 : 1, wajib: a.pilih === e.d.kunci, kelas: 'gd ruang' + (a.pilih === e.d.kunci ? ' pilih' : ''), tingkat: e.sisi === 1 ? 0 : 3, lebar: e.sisi === 1, html: `<b><i style="background:${e.d.warna}"></i>${esc(e.d.singkat)}</b>`, naik: e.sisi === 1 ? (i % 2 ? -47 : -25) : 7, pos: () => { const [x, y, z, , , , l] = e.kini; return [x, e.sisi === 1 ? y + 0.3 : y + 1.5 + (HB.get(e.d.kunci)?.tinggiPada(l, e.kini[3], e.sisi) ?? 1.4), z]; } })),
      ...(a.delegasi ? [] : a.kelompok.map((g, i) => [g, i]).filter(([g]) => g.orang.length > 1).map(([g, i]) => ({ id: 'g:' + g.nama, urut: 0.1, wajib: true, kelas: 'kat' + (g.peran ? ' ' + g.peran : ''), html: `<b>${esc(g.nama)}</b>`, tingkat: 3, geser: KM[i].sisi === 0 ? 0.35 : KM[i].sisi === 2 ? -0.35 : 0, naik: -9, pos: () => [KM[i].x + Math.sin(KM[i].arah) * 2.2, 0.1, KM[i].z + Math.cos(KM[i].arah) * 2.7] }))),
      ...a.orang.flatMap((o, i) => { const e = OR.get(o.id), y0 = a.delegasi ? 2.75 : TINGGI.duduk + KOIN, depan = a.delegasi || Math.abs(e.b[3]) >= 3; return o.label ? [{ id: 'o:' + o.id, urut: o.cincin ? 0.2 : 2 + i / 1000, wajib: !!o.cincin, html: esc(o.label) + (o.ket ? `<span>${esc(o.ket)}</span>` : ''), kelas: 'nama' + (o.cincin ? ' emas' : o.redup ? ' mati' : ''), sampai: a.delegasi ? 15 : 1e9, tingkat: a.delegasi ? 1 : depan ? 0 : 1, pos: () => { const k = nama(o); return [k[0], k[1] + y0, k[2]]; }, naik: a.delegasi ? 4 : depan ? (i % 2 ? -92 : -56) : -10, geser: depan ? Math.max(-0.6, Math.min(0.6, a.delegasi ? 0 : e.b[0] / 8)) : Math.sign(e.b[0]) }] : []; })]);
  }
  const semua = () => [...a.kandidat.map((k, i) => { const p = letak(i), t = tinggi.get(k.id) ?? 0.35; return { id: k.id, jenis: 'calon', p: [p.x, t, p.z], h: 3, r: 0.5 }; }), ...[...OR.values()].map((e) => ({ id: e.o.id, jenis: 'orang', p: [e.kini[0], e.kini[1] + 0.2, e.kini[2]], h: 2, r: 0.46 })), ...[...DL.values()].map((e) => ({ id: 'u:' + e.d.kunci, jenis: 'gedung', kunci: e.d.kunci, p: e.kini.slice(0, 3), h: (e.sisi === 1 ? 0.75 : 1.5) + (HB.get(e.d.kunci)?.tinggiPada(e.kini[6], e.kini[3], e.sisi) ?? 1.2), r: Math.min(1.1, e.kini[6] * 0.44) }))];
  const ruangSA = () => a?.mode === 'SA';
  /** Koalisi di titik lantai ini: milik delegasi terdekat. Hanya berlaku saat kursi disusun menurut koalisi. */
  const koalisiDi = ([x, z], sendiri) => { if (!a.menurutKoalisi) return undefined; let h = null; for (const e of DL.values()) { const d = Math.min(Math.hypot(e.b[0] - x, e.b[2] - z), Math.hypot(e.b[4] - x, e.b[5] - z)); if (d < 3.8 && (!h || d < h.d)) h = { d, id: e.d.kelompok, kunci: e.d.kunci }; } return h && h.kunci !== sendiri ? h.id : undefined; }, batal = (b, [x, z]) => Math.hypot(x - b.dari[0], z - b.dari[1]) < 1.5; // dikembalikan ke tempat semula berarti batal
  const adegan = {
    akar, jauh: 110, hidup: true, geserUtama: true, batas: { yaw: 1e9, p0: 0.06, p1: 1.52, j0: 2.6, j1: 84, luas: 24 },
    cahaya: { ...CAHAYA, pusat: [0, 1, 2], jari: 27 },
    ukuran(l, t) { L = l; T = t; if (a) label(); },
    langkah(dt) {
      let g = false; for (const k of a.kandidat) { const t = 0.35 + 1.75 * k.bagian, h = tinggi.get(k.id) ?? 0.35, d = t - h; if (Math.abs(d) > 0.004) { tinggi.set(k.id, h + d * (1 - Math.exp(-dt * 7))); g = true; } else tinggi.set(k.id, t); }
      for (const e of DL.values()) { if (holo && e.muncul < 1) { e.muncul = Math.min(1, e.muncul + dt / 1.5); g = true; } if (e.sapu < 1) { e.sapu = Math.min(1, e.sapu + dt / 1.1); g = true; } if (e.p < 1 && !bawa) { g = true; if (e.tunda > 0) { e.tunda -= dt; continue; } e.p = Math.min(1, e.p + dt / 1.2); maju(e, e.p, 1.2); for (const x of OR.values()) if (x.u === e) maju(x, e.p, 0.9); } }
      if (g) susun(); return g;
    },
    sorot(id) { sorot = id; susun(); },
    cari(x, y, { proyeksi, f }) { let h = null; for (const k of semua()) { const [sx, s0, d] = proyeksi(k.p), [, s1] = proyeksi([k.p[0], k.p[1] + k.h, k.p[2]]), nilai = d + (k.jenis === 'gedung' ? 50 : 0); if (d > 1 && Math.abs(x - sx) < Math.max(k.jenis === 'gedung' ? 14 : 8, (k.r * f) / d) && y > s1 - 4 && y < s0 + (k.jenis === 'gedung' ? 6 : 0) && (!h || nilai < h.nilai)) h = { id: k.id, jenis: k.jenis, kunci: k.kunci, nilai }; } return h; },
    // Seret biasa menggeser pandangan. Gedung dan anggota diangkat lewat alat Pindahkan, atau dengan menahannya sebentar.
    /** Tengah badan orang atau calon, tujuan saat memperbesar ke arahnya. */
    badan: (k) => { const q = k.jenis !== 'gedung' && semua().find((e) => e.id === k.id && e.jenis === k.jenis); return q ? [q.p[0], q.p[1] + q.h * 0.55, q.p[2]] : null; },
    bisaSeret: (k) => ruangSA() && (k.jenis === 'gedung' || k.jenis === 'orang') && (a.bisaPindah || 'tahan'),
    seret(k, [x, z], diKartu) {
      if (!bawa) { const es = k.jenis === 'orang' ? [OR.get(k.id)] : [DL.get(k.kunci), ...[...OR.values()].filter((e) => e.u === DL.get(k.kunci))]; if (es.some((e) => !e)) return; for (const e of es) e.dasar = [...e.kini]; bawa = { k, es, dari: [x, z] }; }
      const dx = x - bawa.dari[0], dz = z - bawa.dari[1]; for (const e of bawa.es) { const d = e.dasar; e.kini = [...d]; e.kini[0] += dx; e.kini[1] += 0.9; e.kini[2] += dz; if (e.d) { e.kini[4] += dx; e.kini[5] += dz; } } tuju = diKartu || batal(bawa, [x, z]) ? undefined : koalisiDi([x, z], k.kunci); susun(); M.bayangBerubah();
    },
    lepas(k, t, jadi) { const b = bawa; bawa = null; const id = b && t && !batal(b, t) ? koalisiDi(t, k.kunci) : undefined; tuju = undefined; for (const u of new Set((b?.es ?? []).map((e) => e.u ?? e))) { for (const e of [u, ...[...OR.values()].filter((x) => x.u === u)]) e.a = [...e.kini]; u.p = 0; u.tunda = 0; } susun(); if (id !== undefined) jadi(k, id); },
  };
  const Zc = () => isiRuang(a.mode).Zd + 2.1, titikSA = () => { const k = letak(0).x, X = SENAT.x + 6; return [[k, 5.2, Zc()], [-k, 5.2, Zc()], [-X, 6.8, -5], [X, 6.8, -5], [-X, 0.8, 10], [X, 0.8, 10], [-12.4, 0, 15.6], [12.4, 0, 15.6]]; };
  const sudut = (n) => (ruangSA() ? { pintu: M.bingkaikan(titikSA(), 0, 0.55, 0.6, [50, 24, 42]), atas: M.bingkaikan([[-22, 0, -11.6], [22, 0, -11.6], [-22, 0, 16], [22, 0, 16]], 0, 1.42), calon: M.bingkaikan([[-letak(0).x, 4.8, Zc()], [letak(0).x, 4.8, Zc()], [letak(0).x * 1.1, 0, Zc() + 2], [-letak(0).x * 1.1, 0, Zc() + 2]], 0, 0.24, 2, [50, 20, 30]), potret: M.bingkaikan(titikSA(), -0.8, 0.46, 0.6) }
    : { pintu: M.bingkaikan([[-10.6, 1.8, 0], [10.6, 1.8, 0], [-8.8, 0, 7], [8.8, 0, 7], [-letak(0).x - 1.2, 5, Zc()], [letak(0).x + 1.2, 5, Zc()]], 0, 0.72, 1.1, [58, 60, 70]), atas: M.bingkaikan([[-10.6, 0, -11], [10.6, 0, -11], [-10.6, 0, 8.4], [10.6, 0, 8.4]], 0, 1.4, 0, [30, 40, 40]), calon: M.bingkaikan([[-letak(0).x - 2, 4.8, Zc()], [letak(0).x + 2, 4.8, Zc()], [0, 0, Zc() + 2.4]], 0, 0.24, 2, [50, 40, 60]), potret: M.bingkaikan([[-10, 0, -8], [10, 0, -8], [-10, 0, 8], [10, 0, 8], [0, 4.8, -9.6]], -0.75, 0.42, 1, [30, 40, 40]) })[n];
  let aktif = false;
  return {
    atur(b) {
      const ganti = a?.mode !== b.mode, awal = ganti || !aktif, st = M.statistik(); if (st.L) { L = st.L; T = st.T; } a = b; bawa = null; tuju = undefined; isiRuang(b.mode); for (const [m, x] of Object.entries(isi)) x.g.visible = m === b.mode;
      adegan.batas = b.mode === 'SA' ? { ...adegan.batas, x: 23, z: [-11, 17] } : { ...adegan.batas, x: 15, z: [-10, 11] }; // kamera tidak menembus dinding depan
      susunTujuan(awal); susun(); if (awal) M.pakai(adegan, sudut('pintu')); else M.bayangBerubah(); aktif = true; label();
    },
    /** Gedung setiap unit untuk hologram: dipasang sekali setelah peta kampus dimuat. */
    pasangHolo(daftar) {
      holo = M.hologram(daftar.map((g) => Object.assign(g.b, { tinggi: g.tinggi })), { induk: akar }); daftar.forEach((g, n) => {
        const ukur = new Map(), skala = (l, ha, sisi) => { const k = `${l.toFixed(2)}|${ha.toFixed(2)}|${sisi}`; if (!ukur.has(k)) { const t = ha - g.depan, s = Math.sin(t), c = Math.cos(t); let x = 0; for (const [u, v] of g.titik) x = Math.max(x, Math.abs(u * c + v * s)); if (ukur.size > 60) ukur.clear(); ukur.set(k, Math.min((l * (sisi === 1 ? 0.56 : 0.7)) / x, (sisi === 1 ? 3.2 : 5) / g.tinggi)); } return ukur.get(k); };
        HB.set(g.kunci, { n, kunci: g.kunci, depan: g.depan, skala, tinggiPada: (l, ha, sisi) => skala(l, ha, sisi) * g.tinggi });
      }); if (a) { susun(); label(); M.minta(); }
    },
    adaHolo: () => !!holo, pilih(k) { if (!a || a.pilih === k) return; a.pilih = k; susun(); label(); },
    fokus(k) { const e = DL.get(k); if (!e) return; const [x, , z] = e.b; M.arah({ x: x * 0.86, y: 1, z: e.sisi === 1 ? z - 2.2 : z, jarak: 13, pitch: 0.4, yaw: e.sisi === 1 ? 0 : e.sisi ? -0.95 : 0.95 }); },
    lepas() { aktif = false; }, sudut: (n) => M.arah(sudut(n)),
    titik: () => semua().map((k) => { const [x, y, d] = M.proyeksi([k.p[0], k.p[1] + k.h * 0.6, k.p[2]]); return { id: k.id, jenis: k.jenis, x, y, d }; }), // untuk pengujian
  };
}
