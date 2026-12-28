// Susunan tempat duduk ruang rapat. Hanya hitungan letak, tanpa gambar.
/** Ukuran ruang Senat: meja U dengan tiga baris kursi bertingkat. */
export const SENAT = { x: 14.6, z0: -5.8, z1: 8.4, jarak: 1.65, naik: 0.48, baris: 3 };
/** Meja MWA: tepi luar tempat kursi berjajar. */
export const MWA = { x: 8.2, z0: -5.8, z1: 6.2, lebar: 14.8 };
const PK = 1.02, SELA = 0.7;

/**
 * Setiap fakultas duduk dalam satu blok, dari meja ke belakang paling banyak tiga baris.
 * `ukuran` berisi jumlah anggota tiap delegasi menurut urutan duduk. Blok tidak pernah terpotong sudut ruangan.
 */
export function susunDelegasi(ukuran) {
  const S = SENAT, sisi = S.z1 - 1.4 - S.z0, kap = [sisi, 2 * (S.x - 0.35), sisi], n = ukuran.length;
  const kol = ukuran.map((k) => Math.max(1, Math.ceil(k / S.baris))), lebar = kol.map((k) => k * PK + SELA), jum = [0]; lebar.forEach((l) => jum.push(jum.at(-1) + l));
  let i1 = 0, i2 = 0, baik = Infinity;
  for (let a = 0; a <= n; a++) for (let b = a; b <= n; b++) { const p = [jum[a], jum[b] - jum[a], jum[n] - jum[b]].map((l, i) => l / kap[i]), v = Math.max(...p) + 0.02 * Math.abs(p[0] - p[2]); if (v < baik - 1e-9) { baik = v; i1 = a; i2 = b; } }
  const hasil = [];
  [[0, i1], [i1, i2], [i2, n]].forEach(([a, b], s) => {
    const isi = jum[b] - jum[a], k = Math.min(1, kap[s] / Math.max(isi, 1e-6)), lebih = Math.min(0.7, Math.max(0, kap[s] - isi) / Math.max(1, b - a)); let d = (kap[s] - isi * k - lebih * (b - a)) / 2;
    const T = (u, v) => (s === 0 ? [-S.x - v, S.z0 + u] : s === 1 ? [-S.x + 0.35 + u, S.z1 + v] : [S.x + v, S.z0 + sisi - u]), arah = [Math.PI / 2, Math.PI, -Math.PI / 2][s];
    for (let i = a; i < b; i++) {
      const l = lebar[i] * k + lebih, u = d + l / 2, c = kol[i], kursi = []; d += l;
      for (let j = 0; j < ukuran[i]; j++) { const r = Math.floor(j / c), m = Math.min(c, ukuran[i] - r * c), [x, z] = T(u + ((j % c) - (m - 1) / 2) * PK * k, r * S.jarak); kursi.push({ x, z, y: r * S.naik, arah, r }); }
      const [px, pz] = T(u, 0), [hx, hz] = T(u, S.baris * S.jarak + 0.55); hasil[i] = { sisi: s, x: px, z: pz, arah, lebar: l, kursi, holo: [hx, hz] };
    }
  });
  return hasil;
}

/** Kursi MWA: satu baris melingkari meja U, dengan jarak kosong di antara kategori. */
export function susunMWA(kelompok) {
  const p = MWA, SELA = 0.55, hasil = [];
  [[p.z1 - 1.1 - p.z0, 0], [p.lebar, 1], [p.z1 - 1.1 - p.z0, 2]].forEach(([panjang, sisi]) => {
    const g = kelompok.map((k, i) => ({ i, n: k.orang.length, tengah: k.peran === 'menteri' })).filter((x) => kelompok[x.i].sisi === sisi), isi = g.reduce((t, x) => t + x.n, 0) + SELA * Math.max(0, g.length - 1); if (!g.length) return;
    // Bila jumlah di kiri dan kanan Menteri berbeda, deretnya digeser supaya Menteri tetap di tengah
    let u = 0, pusat = isi / 2; for (const x of g) { if (x.tengah && sisi === 1) pusat = u + x.n / 2; u += x.n + SELA; } let lebar = 2 * Math.max(pusat, isi - pusat); if (panjang / lebar < 0.8) { pusat = isi / 2; lebar = isi; } const d = Math.min(1.62, panjang / lebar); u = -pusat;
    const T = (v) => (sisi === 0 ? [-p.x, (p.z0 + p.z1 - 1.1) / 2 + v * d, Math.PI / 2] : sisi === 1 ? [v * d, p.z1, Math.PI] : [p.x, (p.z0 + p.z1 - 1.1) / 2 - v * d, -Math.PI / 2]);
    for (const x of g) { const kursi = Array.from({ length: x.n }, (_, j) => { const [X, z, arah] = T(u + j + 0.5); return { x: X, z, y: 0, arah, r: 0 }; }), [cx, cz, arah] = T(u + x.n / 2); hasil[x.i] = { sisi, x: cx, z: cz, arah, lebar: x.n * d, kursi }; u += x.n + SELA; }
  });
  return hasil;
}

/**
 * Pelataran per calon, seperti peta: calon berdiri di belakang, pemilihnya berbaris di depannya menghadap penonton.
 * Pelataran ditata berbaris menurut urutan calon, dan `rasio` lebar dibanding dalamnya mengikuti bentuk layar.
 */
export function susunSuara(jumlah, rasio = 2, lega = false) {
  if (!jumlah.length) return [];
  const JX = lega ? 2.7 : 1.3, JZ = lega ? 2.3 : 1.4, SL = 1.5, z = jumlah.map((n) => { const c = Math.max(3, Math.ceil(Math.sqrt(n * (lega ? 1.7 : rasio > 2.6 ? 3.4 : 2.1)))), b = Math.ceil(n / c); return { n, c, l: Math.max(6.4, c * JX + 1.8), d: 4.6 + Math.max(1, b) * JZ }; });
  const tata = (W) => { const br = [[]]; let x = 0; for (const q of z) { if (br.at(-1).length && x + q.l > W) { br.push([]); x = 0; } br.at(-1).push(q); x += q.l + SL; } const L = br.map((r) => r.reduce((t, q) => t + q.l + SL, -SL)), D = br.map((r) => Math.max(...r.map((q) => q.d))); return { br, L, D, l: Math.max(...L), d: D.reduce((a, b) => a + b + SL, -SL) }; };
  let baik; for (let W = 6; W <= 170; W += 2) { const t = tata(W), v = Math.max(t.l / rasio, t.d); if (!baik || v < baik.v - 1e-9) baik = { ...t, v }; }
  let Z = -baik.d / 2; baik.br.forEach((r, i) => { let x = -baik.L[i] / 2; for (const q of r) { q.x = x + q.l / 2; q.z = Z + baik.D[i] / 2; x += q.l + SL; } Z += baik.D[i] + SL; });
  return z.map(({ n, c, l, d, x, z: zz }) => ({ x, z: zz, l, d, calon: { x, z: zz - d / 2 + 1.7 }, orang: Array.from({ length: n }, (_, i) => { const b = Math.floor(i / c), m = Math.min(c, n - b * c); return { x: x + ((i % c) - (m - 1) / 2) * JX, z: zz - d / 2 + 4 + b * JZ, arah: 0 }; }) }));
}
