// Halaman Anggota: satu kartu untuk setiap fakultas atau unsur, dengan warna dan gambar gedungnya sendiri.
import { pilihanOrang, kelompokUnit, kelompokMWA } from './mesin.js';
import { Bentuk, luas, susut, sederhana } from './bentuk.js';

// ---- Warna unit. Dipilih supaya jarak antarwarna sebesar mungkin, tanpa kuning karena kuning milik calon yang didukung.
export const WARNA_UNIT = { teknik: '#293c64', kehutanan: '#0b6315', pertanian: '#72cf88', biologi: '#309e84', peternakan: '#763929', fkh: '#d9ae84', fkkmk: '#b04947', fkg: '#fd91b4', farmasi: '#745cb4', mipa: '#105fa6', geografi: '#1bccee', ftp: '#d37642', feb: '#a4a129', hukum: '#6e0e42', filsafat: '#54206f', fib: '#ab538d', fisipol: '#9c91ef', psikologi: '#ba8aad', vokasi: '#5795bf', pascasarjana: '#414004', pimpinan: '#066264', perpustakaan: '#77703a',
  'mwa:guru': '#105fa6', 'mwa:dosen': '#0b6315', 'mwa:alumni': '#745cb4', 'mwa:masyarakat': '#d37642', 'mwa:mahasiswa': '#1bccee', 'mwa:tendik': '#309e84', 'mwa:menteri': '#763929', 'mwa:rektor': '#066264', 'mwa:senat': '#54206f', 'mwa:daerah': '#6e0e42' };
const CADANGAN = ['#9ab9e8', '#714a6d', ...new Set(Object.values(WARNA_UNIT))];
const kanal = (w) => [1, 3, 5].map((i) => parseInt(w.slice(i, i + 2), 16)), heks = (a) => '#' + a.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const campur = (a, b, t) => { const p = kanal(a), q = kanal(b); return heks(p.map((x, i) => x + (q[i] - x) * t)); };
const terang = (w) => { const [r, g, b] = kanal(w).map((x) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Warna tulisan yang terbaca di atas warna unit: putih atau tinta. */
export const tintaUnit = (w) => (1.05 / (terang(w) + 0.05) >= 4.5 ? '#ffffff' : '#0f2530');
const acakTeks = (t) => { let x = 7; for (const c of String(t)) x = (x * 31 + c.codePointAt(0)) >>> 0; return x; };
const ingatPeta = new Map();
function petaWarna(semua) {
  const id = semua.join('\n'); if (ingatPeta.has(id)) return ingatPeta.get(id);
  const m = new Map(), pakai = new Set(); for (const k of semua) if (Object.hasOwn(WARNA_UNIT, k)) { m.set(k, WARNA_UNIT[k]); pakai.add(WARNA_UNIT[k]); }
  for (const k of [...new Set(semua)].filter((k) => !m.has(k)).sort()) { // unit tambahan mengambil warna yang masih bebas
    const n = CADANGAN.length, a = acakTeks(k); let w = CADANGAN[a % n]; for (let i = 0; i < n && pakai.has(w); i++) w = CADANGAN[i];
    if (pakai.has(w)) { const f = (j, s = a % 360, l = 0.3 + 0.12 * (a % 3)) => { const q = (j + s / 30) % 12; return 255 * (l - 0.5 * l * Math.max(-1, Math.min(q - 3, 9 - q, 1))); }; w = heks([f(0), f(8), f(4)]); while (1.05 / (terang(w) + 0.05) < 4.6) w = campur(w, '#000000', 0.08); }
    m.set(k, w); pakai.add(w);
  }
  if (ingatPeta.size > 40) ingatPeta.clear(); ingatPeta.set(id, m); return m;
}
/** Warna tetap untuk satu kunci unit. `semuaKunci` mencegah dua unit di layar memakai warna yang sama. */
export const warnaUnit = (kunci, semuaKunci = [kunci]) => petaWarna(semuaKunci.includes(kunci) ? semuaKunci : [...semuaKunci, kunci]).get(kunci);

// ---- Gambar gedung isometrik dari denah asli
const LB = 132, TG = 96, ARAH = { U: [0, -1], TL: [0.7, -0.7], T: [1, 0], TG: [0.7, 0.7], S: [0, 1], BD: [-0.7, 0.7], B: [-1, 0], BL: [-0.7, -0.7] };
const positif = (p) => (luas(p) < 0 ? [...p].reverse() : p), sisi = (p) => p.map((a, i) => { const c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1e-6; return { a, c, l, n: [(c[1] - a[1]) / l, (a[0] - c[0]) / l] }; });
const MENDATAR = 0.56, TEGAK = 0.83, SINAR = [-0.5, 0.72, 0.48];
/** Rentang kedalaman poligon pada garis x tertentu. */
const irisan = (p, x) => { let a = 1e9, b = -1e9; for (const { a: q, c: r } of sisi(p)) if ((q[0] - x) * (r[0] - x) <= 0 && q[0] !== r[0]) { const d = q[1] + ((x - q[0]) / (r[0] - q[0])) * (r[1] - q[1]); a = Math.min(a, d); b = Math.max(b, d); } return [a, b]; };
const batasX = (p) => [Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0]))], batasD = (p) => [Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1]))];
/** 1 bila p di depan q, -1 bila di belakang, 0 bila tidak saling menutupi, NaN bila saling mengunci. */
export function depan(p, q) {
  const [a, b] = batasX(p), [c, d] = batasX(q), x0 = Math.max(a, c), x1 = Math.min(b, d); if (x1 - x0 < 0.2) return 0; let h = 0;
  for (let i = 0; i < 24; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / 24, [p0, p1] = irisan(p, x), [q0, q1] = irisan(q, x); if (p1 < p0 || q1 < q0) continue; const s = p0 >= q1 - 0.05 ? 1 : q0 >= p1 - 0.05 ? -1 : NaN; if (h && s !== h) return NaN; h = s; } return h;
}
/** Memilih gedung utama dan paling banyak dua tetangga, diputar supaya mukanya menghadap penonton. */
export function adegan(u) {
  const ringkas = (p) => { let q = sederhana(p, 0.8), t = 0.8; while (q.length > 12 && t < 5) q = sederhana(p, (t *= 1.5)); return positif(q); };
  const bentuk = (g) => ({ g, p: ringkas(g.p), lub: (g.lubang ?? []).map(ringkas).filter((l) => luas(l) > 40) });
  const G = u.gedung.map(bentuk), H = ARAH[u.hadap] ?? [0, 1]; let muka = null;
  for (const e of sisi(G[0].p)) { const hd = e.n[0] * H[0] + e.n[1] * H[1], v = e.l * (0.5 + 0.5 * hd) + (hd > 0.7 ? 12 : 0); if (!muka || v > muka.v) muka = { ...e, v }; }
  const f = (118 * Math.PI) / 180 - Math.atan2(muka.n[1], muka.n[0]), cf = Math.cos(f), sf = Math.sin(f), o = muka.a, R = ([x, z]) => [(x - o[0]) * cf - (z - o[1]) * sf, (x - o[0]) * sf + (z - o[1]) * cf];
  for (const b of G) { b.p = b.p.map(R); b.lub = b.lub.map((l) => l.map(R)); }
  const x = batasX(G[0].p), d0 = batasD(G[0].p), lebar = x[1] - x[0], ambil = [G[0]], maksL = Math.max(lebar * 1.5, 82), titik = (b) => { const q = batasX(b.p), d = batasD(b.p); return Math.hypot((q[0] + q[1] - x[0] - x[1]) / 2, (d[0] + d[1] - d0[0] - d0[1]) / 2); };
  for (const b of G.slice(1).sort((p, q) => titik(p) - titik(q))) {
    if (ambil.length > 2) break; const semua = [...ambil, b], X = batasX(semua.flatMap((q) => q.p)), D = batasD(semua.flatMap((q) => q.p)); if (X[1] - X[0] > maksL || D[1] - D[0] > maksL * 0.95) continue;
    const s = ambil.map((q) => depan(susut(b.p, -1.6), susut(q.p, -1.6))); if (s.some(Number.isNaN)) continue;
    const q = batasX(b.p), tutup = Math.min(q[1], x[1]) - Math.max(q[0], x[0]); if (s[0] > 0 && tutup > lebar * 0.22) continue; // jangan menutupi gedung utama
    ambil.push(b);
  }
  // Urutkan dari belakang ke depan. Gedung yang tidak saling menutupi boleh dalam urutan apa pun.
  const sisa = [...ambil], urut = []; while (sisa.length) { let i = sisa.findIndex((b) => sisa.every((q) => q === b || !(depan(susut(b.p, -1.6), susut(q.p, -1.6)) > 0))); if (i < 0) i = sisa.findIndex((b) => b !== G[0]); urut.push(sisa.splice(i, 1)[0]); }
  const t = Math.max(...G[0].p.map((q) => q[0])) - Math.min(...G[0].p.map((q) => q[0])), LT = 4.6 * Math.max(1, Math.min(2.3, (t * 0.3) / (Math.max(1, G[0].g.lantai) * 4.6)));
  const [A, C] = [R(muka.a), R(muka.c)]; return { urut, utama: G[0], muka: { a: A, c: C, l: muka.l }, LT };
}
const kaca = (w) => campur(w, '#b9d2e4', 0.34);
function lukis(u, warna, renggang = 1) {
  const { urut, utama, muka, LT } = adegan(u), ciri = new Set(u.ciri ?? []), dinding = campur(u.warnaDinding, '#ffffff', 0.25), teduh = campur(u.warnaDinding, '#4b6074', 0.4), atap = campur(u.warnaAtap, '#f0b59a', terang(u.warnaAtap) < 0.3 ? 0.14 : 0);
  // Pelataran sejajar dengan muka gedung
  const e1 = [(muka.c[0] - muka.a[0]) / muka.l, (muka.c[1] - muka.a[1]) / muka.l], e2 = [e1[1], -e1[0]], uv = urut.flatMap((b) => b.p).map(([x, d]) => [x * e1[0] + d * e1[1], x * e2[0] + d * e2[1]]), [u0, u1] = batasX(uv), [v0, v1] = batasD(uv), tepi = Math.max(8, (u1 - u0) * 0.1), W = (a, b) => [a * e1[0] + b * e2[0], a * e1[1] + b * e2[1]];
  const alas = [W(u0 - tepi, v0 - tepi), W(u1 + tepi, v0 - tepi), W(u1 + tepi, v1 + tepi * 1.35), W(u0 - tepi, v1 + tepi * 1.35)];
  // Skala menyesuaikan bingkai
  const mentah = ([x, d], y) => [x, d * MENDATAR - y * TEGAK], puncak = (b) => Math.max(1, b.g.lantai) * LT + ((b.g.atap ?? u.atap) === 'datar' ? 2 : 8) + (b === utama && ciri.has('menara') ? 13 : 0), luar = [...alas.map((p) => mentah(p, 0)), ...urut.flatMap((b) => b.p.map((p) => mentah(p, puncak(b))))], [x0, x1] = batasX(luar), [y0, y1] = batasD(luar), sk = Math.min((LB - 4) / (x1 - x0), (TG - 7) / (y1 - y0)), gx = (LB - (x1 - x0) * sk) / 2 - x0 * sk, gy = TG - 4.5 - y1 * sk;
  const T = (p, y) => { const [a, b] = mentah(p, y); return [a * sk + gx, b * sk + gy]; }, n1 = (x) => String(Math.round(x * 10) / 10), jl = (q) => 'M' + q.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L') + 'Z', isi = (d, w, x = '') => `<path fill="${w}"${x} d="${d}"/>`;
  let s = isi(jl([...alas.slice(2), ...[alas[3], alas[2]]].map((p, i) => { const q = T(p, 0); return i < 2 ? q : [q[0], q[1] + 3]; })) + jl([alas[1], alas[2]].map((p) => T(p, 0)).concat([alas[2], alas[1]].map((p) => { const q = T(p, 0); return [q[0], q[1] + 3]; }))), campur(warna, '#ffffff', 0.42)) + isi(jl(alas.map((p) => T(p, 0))), campur(warna, '#ffffff', 0.74));
  const pohon = (p, r) => { const [x, y] = T(p, 0), k = Math.min(4.6, r * sk); return `<ellipse cx="${n1(x + k * 0.4)}" cy="${n1(y)}" rx="${n1(k)}" ry="${n1(k * 0.4)}" fill="${campur(warna, '#ffffff', 0.5)}"/><circle cx="${n1(x)}" cy="${n1(y - k)}" r="${n1(k)}" fill="#4d8f63"/><circle cx="${n1(x - k * 0.25)}" cy="${n1(y - k * 1.3)}" r="${n1(k * 0.62)}" fill="#74b583"/>`; }, rp = Math.min(4.2, tepi * 0.42);
  s += pohon(W(u0 - tepi * 0.45, v0 - tepi * 0.4), rp) + pohon(W(u1 + tepi * 0.45, v0 - tepi * 0.4), rp);
  const cahaya = (n) => n[0] * SINAR[0] + n[1] * SINAR[2] + (n[2] ?? 0) * SINAR[1];
  const tembok = (p, lub, h0, h1, lantai, pokok) => { // semua dinding yang terlihat, dari belakang ke depan
    let r = ''; const d = [p, ...lub.map((l) => [...l].reverse())].flatMap(sisi).filter((e) => e.n[1] > 0.02).map((e) => ({ ...e, x: [Math.min(e.a[0], e.c[0]), Math.max(e.a[0], e.c[0])] }));
    const dl = (e, x) => e.a[1] + ((x - e.a[0]) / (e.c[0] - e.a[0] || 1e-9)) * (e.c[1] - e.a[1]), diDepan = (a, b) => { const k = Math.max(a.x[0], b.x[0]), m = Math.min(a.x[1], b.x[1]); return m - k > 0.05 && dl(a, (k + m) / 2) > dl(b, (k + m) / 2) + 1e-6; };
    while (d.length) {
      let i = d.findIndex((a) => !d.some((b) => b !== a && diDepan(a, b))); if (i < 0) i = 0; const e = d.splice(i, 1)[0], [K, N] = e.a[0] < e.c[0] ? [e.a, e.c] : [e.c, e.a], P = (t, y) => T([K[0] + (N[0] - K[0]) * t, K[1] + (N[1] - K[1]) * t], y), t = Math.max(0, Math.min(1, 0.15 + 0.95 * cahaya(e.n) / 0.69)), w = campur(teduh, dinding, t), px = (e.x[1] - e.x[0]) * sk;
      r += isi(jl([P(0, h0), P(1, h0), P(1, h1), P(0, h1)]), w); if (px < 3.2 || !lantai) continue;
      const pola = pokok ? u.pola : 'jendela kotak', tg = (h1 - h0) / lantai, [b0, b1] = pola === 'kaca penuh' ? [0.1, 0.95] : pola === 'kisi tegak' ? [0.18, 0.88] : pola === 'jendela kotak' ? [0.34, 0.78] : [0.36, 0.8], tp = Math.min(0.09, 1.3 / px), wk = campur(campur('#2c4356', kaca(u.warnaKaca), 0.55 + 0.45 * t), w, 0.12); let j = '', g = '';
      const mulai = pokok && px > 24 && pola === 'arkade' ? 1 : 0; for (let k = mulai; k < lantai; k++) j += jl([P(tp, h0 + (k + b0) * tg), P(1 - tp, h0 + (k + b0) * tg), P(1 - tp, h0 + (k + b1) * tg), P(tp, h0 + (k + b1) * tg)]);
      if (mulai) { const n = Math.max(3, Math.round(px / 7)); for (let k = 0; k < n; k++) { const a = tp + ((1 - 2 * tp) * (k + 0.18)) / n, b = tp + ((1 - 2 * tp) * (k + 0.82)) / n, m = (a + b) / 2, q = [P(a, h0), P(a, h0 + tg * 0.5), P(m, h0 + tg * 1.0), P(b, h0 + tg * 0.5), P(b, h0)].map((x) => `${n1(x[0])} ${n1(x[1])}`); j += `M${q[0]}L${q[1]}Q${q[2]} ${q[3]}L${q[4]}Z`; } }
      const jarak = pola === 'kisi tegak' ? 2.7 : pola === 'jendela kotak' || pola === 'arkade' ? 3.6 : 7.5, n = Math.min(26, Math.round(px / jarak / renggang)); for (let k = 1; k < n; k++) { const a = P(tp + ((1 - 2 * tp) * k) / n, h0 + (mulai ? tg * 1.1 : 0)), b = P(tp + ((1 - 2 * tp) * k) / n, h1); g += `M${n1(a[0])} ${n1(a[1])}V${n1(b[1])}`; }
      r += isi(j, wk) + (g ? `<path stroke="${w}" stroke-width="${pola === 'jendela kotak' || pola === 'arkade' ? 1.3 : 0.8}" fill="none" d="${g}"/>` : '');
    } return r;
  };
  const muka3 = (F, w) => { // bidang atap dikelompokkan menurut terangnya supaya berkasnya kecil
    const m = new Map(); for (const f of F) { const [a, b, c] = f, v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], k = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [v[1] * k[2] - v[2] * k[1], v[2] * k[0] - v[0] * k[2], v[0] * k[1] - v[1] * k[0]]; const l = Math.hypot(...n); if (l < 0.6 || l / Math.max(Math.hypot(...v), Math.hypot(...k)) < 0.35) continue; if (n[1] < 0) n = n.map((x) => -x); const t = Math.round(cahaya([n[0] / l, n[2] / l, n[1] / l]) * 10) / 10; m.set(t, (m.get(t) ?? '') + jl(f.map((p) => T([p[0], p[2]], p[1])))); }
    return [...m].map(([t, d]) => { const c = t > 0.72 ? campur(w, '#ffffff', (t - 0.72) * 0.9) : campur(w, '#2a1c22', (0.72 - t) * 0.75); return isi(d, c, ` stroke="${c}" stroke-width=".5"`); }).join('');
  };
  const tutupAtap = (b, h, jenis) => {
    const tr = susut(b.p, jenis === 'datar' ? 0 : -1.6), luasan = (r, y, w) => isi(r.map((q) => jl(q.map((p) => T(p, y)))).join(''), w, ' fill-rule="evenodd"');
    if (b.lub.length) { // sayap mengelilingi halaman tengah
      let lebar = 1e9; for (const l of b.lub) for (const q of l) for (const e of sisi(b.p)) { const t = Math.max(0, Math.min(1, ((q[0] - e.a[0]) * (e.c[0] - e.a[0]) + (q[1] - e.a[1]) * (e.c[1] - e.a[1])) / e.l / e.l)); lebar = Math.min(lebar, Math.hypot(e.a[0] + (e.c[0] - e.a[0]) * t - q[0], e.a[1] + (e.c[1] - e.a[1]) * t - q[1])); }
      const d = Math.max(1, Math.min(8, lebar * 0.42)), y = h + (jenis === 'datar' ? 0 : d * 0.55), ti = susut(b.p, d), F = [], miring = (A, B) => A.forEach((a, i) => { const j = (i + 1) % A.length; F.push([[A[j][0], h, A[j][1]], [a[0], h, a[1]], [B[i][0], y, B[i][1]], [B[j][0], y, B[j][1]]]); }), dl = b.lub.map((l) => [susut(l, 0.8), susut(l, -d)]);
      miring(tr, ti); for (const [a, c] of dl) miring(a, c); return luasan([b.p, ...b.lub], h, campur(atap, '#2a1c22', 0.2)) + muka3(F, atap) + luasan([ti, ...dl.map((x) => x[1])], y, campur(atap, '#ffffff', 0.1));
    }
    if (jenis === 'datar') { const q = susut(b.p, 1.2); return luasan([b.p], h + 1.4, campur(dinding, '#ffffff', 0.5)) + luasan([luas(q) > 0 && luas(q) < luas(b.p) ? q : b.p], h + 1.4, campur(u.warnaAtap, '#6b7c8a', 0.25)); }
    const B = new Bentuk(); B.atap(luas(tr) > luas(b.p) ? tr : b.p, h, jenis === 'pelana' ? 0.5 : 0.52, 13, [0, 0, 0]); const F = []; for (let i = 0; i < B.d.length; i += 36) F.push([0, 12, 24].map((k) => B.d.slice(i + k, i + k + 3))); return muka3(F, atap);
  };
  for (const b of urut) {
    const pokok = b === utama, n = Math.max(1, b.g.lantai), h = n * LT, jenis = b.g.atap ?? u.atap;
    if (b.lub.length) s += isi(b.lub.map((l) => jl(l.map((p) => T(p, 0.3)))).join(''), '#a9cfb0');
    s += tembok(b.p, b.lub, 0, h + (jenis === 'datar' ? 1.4 : 0), n, pokok);
    if (pokok) { // pintu masuk dengan kanopi berwarna unit
      const P = (t, y, k = 0) => T([muka.a[0] + (muka.c[0] - muka.a[0]) * t + e2[0] * k, muka.a[1] + (muka.c[1] - muka.a[1]) * t + e2[1] * k], y), w = Math.min(0.2, 9 / muka.l), k = 4;
      if (u.pola !== 'arkade') s += isi(jl([P(0.5 - w * 0.6, 0), P(0.5 + w * 0.6, 0), P(0.5 + w * 0.6, LT * 0.78), P(0.5 - w * 0.6, LT * 0.78)]), '#2c4356') + isi(jl([P(0.5 - w, LT * 0.86), P(0.5 + w, LT * 0.86), P(0.5 + w, LT * 0.86, k), P(0.5 - w, LT * 0.86, k)]), warna) + isi(jl([P(0.5 - w, LT * 0.86, k), P(0.5 + w, LT * 0.86, k), P(0.5 + w, LT * 0.7, k), P(0.5 - w, LT * 0.7, k)]), campur(warna, '#0f2530', 0.3));
    }
    s += tutupAtap(b, h, jenis);
    if (pokok && ciri.has('menara')) {
      const pusat = u.kunci === 'pimpinan', r = pusat ? 3.4 : 3.2, t = pusat ? 0.5 : Math.min(0.5, 7 / muka.l), dl = pusat ? 9 : 5, o = [muka.a[0] + (muka.c[0] - muka.a[0]) * t - e2[0] * dl, muka.a[1] + (muka.c[1] - muka.a[1]) * t - e2[1] * dl], kotak = (q) => positif([[-q, -q], [q, -q], [q, q], [-q, q]].map(([a, c]) => [o[0] + e1[0] * a + e2[0] * c, o[1] + e1[1] * a + e2[1] * c])), y = h + (jenis === 'datar' ? 1.4 : (dl - r) * 0.5);
      s += tembok(kotak(r), [], y, y + 9, 0, false); const B = new Bentuk(); B.atap(kotak(r + 1), y + 9, 1.1, 6, [0, 0, 0]); const F = []; for (let i = 0; i < B.d.length; i += 36) F.push([0, 12, 24].map((k) => B.d.slice(i + k, i + k + 3))); s += muka3(F, atap);
    }
  }
  return s + pohon(W(u0 - tepi * 0.4, v1 + tepi * 0.8), rp) + pohon(W(u1 + tepi * 0.35, v1 + tepi * 0.75), rp * 0.85);
}
/** Gambar pengganti untuk unit yang belum punya gedung: gedung kecil polos di atas pelataran berwarna unit. */
function lukisKosong(warna) {
  const a = campur(warna, '#ffffff', 0.74), b = campur(warna, '#ffffff', 0.42), d = '#f3f6f8', t = '#c9d5dd', k = '#8ca3b3';
  return `<path fill="${b}" d="M4 62L66 88L128 62V65L66 91.500L4 65Z"/><path fill="${a}" d="M66 36L128 62L66 88L4 62Z"/><path fill="${d}" d="M30 40L66 55V78L30 63Z"/><path fill="${t}" d="M66 55L102 40V63L66 78Z"/><path fill="${campur(warna, '#ffffff', 0.18)}" d="M27 39L66 23L105 39L66 55.500Z"/><path fill="${k}" d="M35 47.500L42 50.400V57L35 54.100ZM46 52.100L53 55V61.600L46 58.700ZM79 55L86 52.100V58.700L79 61.600ZM90 50.400L97 47.500V54.100L90 57Z"/><path fill="#2c4356" d="M56 62L61 64.100V75.900L56 73.800Z"/>`;
}
const ingatGambar = new Map();
const isiGambar = (d, warna) => {
  const id = `${d?.gedung?.length ? d.kunci : ''}|${warna}`; let s = ingatGambar.get(id); if (s) return s;
  try { s = d?.gedung?.length ? lukis(d, warna) : lukisKosong(warna); for (let r = 1.4; s.length > 5800 && r < 4; r *= 1.4) s = lukis(d, warna, r); } catch { s = lukisKosong(warna); }
  if (ingatGambar.size > 200) ingatGambar.clear(); ingatGambar.set(id, s); return s;
};
/** SVG gedung satu unit. `unitKD` adalah satu isi KD.unit; tanpa itu dipakai gambar pengganti. */
export const gambarGedung = (unitKD, warna) => `<svg class="an-gambar" viewBox="0 0 ${LB} ${TG}" aria-hidden="true">${isiGambar(unitKD, warna)}</svg>`;

// ---- Lambang untuk unsur MWA
const SIMBOL = {
  guru: '<path d="M2.500 9 12 5l9.500 4L12 13ZM6 10.800V15c0 1.500 2.700 3 6 3s6-1.500 6-3v-4.200M21.500 9v5.500"/>', dosen: '<path d="M4 5h16v10H4ZM12 15v4M8.500 20h7M8 9h5M8 11.800h8"/>', alumni: '<path d="M6 4h12v9H6ZM9 7h6M9 9.800h4M12 13v2M9.500 20l2.500-1.600 2.500 1.600v-4.500h-5Z"/>',
  masyarakat: '<circle cx="12" cy="8" r="2.800"/><circle cx="5.500" cy="10" r="2"/><circle cx="18.500" cy="10" r="2"/><path d="M7 19c0-3.200 2-5.200 5-5.200s5 2 5 5.200M2.500 17.500c0-2.300 1.100-3.700 3-3.900M21.500 17.500c0-2.300-1.100-3.700-3-3.900"/>', mahasiswa: '<path d="M7 9a5 5 0 0 1 10 0v10H7ZM10 4.800V3.500h4v1.300M9.500 13h5v3h-5ZM4.500 12.500v5M19.500 12.500v5"/>',
  tendik: '<path d="M4 8h16v11H4ZM9 8V5h6v3M4 13h16M11 12h2v2.500h-2Z"/>', menteri: '<path d="M12 3v2M5 11a7 6 0 0 1 14 0ZM4 11h16M6 11v6M10 11v6M14 11v6M18 11v6M3.500 20h17M5 17h14"/>', rektor: '<circle cx="12" cy="14.500" r="4.500"/><path d="m8.800 11.300-3.300-7h4l2.500 4.500 2.500-4.500h4l-3.300 7M12 12.700v3.600M10.300 14.500h3.400"/>',
  senat: '<path d="M4 18v-5a8 8 0 0 1 16 0v5M8 18v-4a4 4 0 0 1 8 0v4M3 18h18"/>', daerah: '<path d="M3 19h18M5 19v-6h14v6M3.500 13 7 9h10l3.500 4M9 9l3-4 3 4M10.500 19v-3.500h3V19"/>', lain: '<circle cx="12" cy="8" r="3.600"/><path d="M5 20c.4-4 3.200-6 7-6s6.600 2 7 6"/>',
};
const jenisMWA = (g) => g.peran ?? [['dosen', /bukan guru besar|non.?guru besar|^dosen/i], ['guru', /guru besar|profesor/i], ['senat', /senat/i], ['menteri', /menteri/i], ['rektor', /rektor/i], ['alumni', /alumni|kagama/i], ['mahasiswa', /mahasiswa/i], ['tendik', /kependidikan|tendik|pegawai|karyawan|staf/i], ['daerah', /gubernur|sultan|bupati|wali ?kota|kraton|keraton/i], ['masyarakat', /masyarakat|tokoh/i]].find(([, r]) => r.test(g.nama))?.[0] ?? 'lain';

// ---- Halaman
function kelompok(A) { // satu isi untuk setiap kartu, dengan warna dan gambarnya
  const { S, T } = A;
  if (T.mode === 'SA') { const u = kelompokUnit(S), semua = u.map((x) => A.kU(x.unit)); return u.map((x, i) => { const w = warnaUnit(semua[i], semua), g = A.gedungU(semua[i]); return { nama: x.unit, singkat: A.singkatU(x.unit), unit: x.unit, kunci: semua[i], orang: x.orang, w, gambar: isiGambar(g, w) }; }); }
  const g = kelompokMWA(S).map((x) => { const tutup = T.samar && !x.peran && x.orang.length === 1, unit = A.orang(x.orang[0]).unit ?? ''; return { nama: tutup ? unit : x.nama, unit, orang: x.orang, jenis: tutup ? 'lain' : jenisMWA(x), asli: x.nama }; }), n = {}; for (const x of g) x.kunci = 'mwa:' + x.jenis + (n[x.jenis] ? ':' + n[x.jenis] : ''), n[x.jenis] = (n[x.jenis] ?? 0) + 1;
  const semua = g.map((x) => x.kunci); return g.map((x) => ({ ...x, singkat: x.nama, w: warnaUnit(x.kunci, semua) }));
}
export function lamanAnggota(A) {
  const { S, T, h, ik, opsi, opsiCalon, namaO, iniO, urlFoto, wc, wk } = A, sa = T.mode === 'SA', d = A.saring(), tampil = new Set(d.map((o) => o.id)), G = kelompok(A), semua = d.length && d.every((o) => T.pilih.has(o.id)), n = T.pilih.size, tabel = T.lihatAnggota === 'tabel', ut = A.utama();
  const kl = [...S.koalisi.map((k) => [k.id, k.nama]), ['-', 'Belum pasti']], un = [...new Set(A.daftar().map((o) => o.unit))], kolS = S.koalisi.map((k) => [k.id, k.nama]), O = new Map(S.orang.map((o) => [o.id, o]));
  const gambar = (x, i) => (sa ? `<svg class="an-gambar" viewBox="0 0 ${LB} ${TG}" aria-hidden="true"><use href="#an-g${i}"/></svg>` : `<span class="an-simbol"><svg viewBox="0 0 24 24" aria-hidden="true">${SIMBOL[x.jenis]}</svg></span>`), gaya = (x) => `--u:${x.w};--t:${tintaUnit(x.w)}`;
  // Bagian yang sama untuk kartu dan tabel
  const centang = (o) => `<input type="checkbox" data-c="pilih" data-i="${h(o.id)}" ${T.pilih.has(o.id) ? 'checked' : ''} aria-label="Pilih ${h(namaO(o))}">`;
  const foto = (o) => { const f = urlFoto(o); return `<span class="an-foto" style="--c:${o.peran === 'rektor' ? '#7b8c97' : wk(o.koalisi)}">${f ? `<img src="${h(f)}" alt="">` : h(iniO(o))}</span>`; };
  const nama = (o, p) => { const j = !T.samar && o.jabatan && (o.nama || o.jabatan !== namaO(o)) ? o.jabatan : '', k = [j && h(j), p.sumber === 'pribadi' && o.peran !== 'rektor' && 'pilihan pribadi', o.hadir === false && 'tidak hadir'].filter(Boolean).join(', '); return `<span class="an-nama"><span><button class="teks" data-a="profil" data-i="${h(o.id)}">${h(namaO(o))}</button>${o.peran === 'menteri' ? ' <span class="bintang" title="Suara Menteri dihitung dengan bobot khusus">★</span>' : ''}</span>${k ? `<small>${k[0].toUpperCase() + k.slice(1)}</small>` : ''}</span>`; };
  const koalisi = (o) => `<span class="an-isian" style="--c:${wk(o.koalisi)}"><i></i><select data-c="o-kol" data-i="${h(o.id)}" data-f="k${h(o.id)}" aria-label="Koalisi ${h(namaO(o))}">${opsi(kolS, o.koalisi, 'Belum pasti')}</select></span>`;
  const pilihan = (o, p, i) => { const v = p.pilihan[i], w = v && wc(v); return `<span class="an-isian${v ? (v === ut?.id ? ' an-kami' : '') : ' an-kosong'}"${v ? ` style="--c:${w};--t:${tintaUnit(w)}"` : ''}><b aria-hidden="true">${i + 1}</b><select data-c="o-pilih" data-i="${h(o.id)}" data-n="${i}" data-f="p${i}${h(o.id)}" aria-label="Pilihan ${i + 1} ${h(namaO(o))}">${opsiCalon(v, '-')}</select></span>`; };
  const hadir = (o) => `<input type="checkbox" data-c="o-hadir" data-i="${h(o.id)}" ${o.hadir !== false ? 'checked' : ''} aria-label="${h(namaO(o))} hadir">`, ubah = (o) => `<button class="bulat polos" data-a="orang-ubah" data-i="${h(o.id)}" aria-label="Ubah data ${h(namaO(o))}" title="Ubah data">${ik('ubah')}</button>`;
  const suara = '<span class="lunak an-tanpa">Tidak punya hak suara di MWA</span>';
  const judul = (x) => (sa ? `<button class="teks an-judul" data-a="unit" data-i="${h(x.kunci)}">${h(x.nama)}</button>` : `<span class="an-judul">${h(x.nama)}</span>`);
  const isi = (x) => {
    const o = x.orang.map((i) => O.get(i)), t = o.filter((y) => tampil.has(y.id)), v = o.filter((y) => y.peran !== 'rektor'), P = new Map(o.map((y) => [y.id, pilihanOrang(S, y)])), m = {}; for (const y of v) { const k = y.koalisi && A.kol(y.koalisi) ? y.koalisi : '-'; m[k] = (m[k] ?? 0) + 1; }
    const ks = kl.filter(([k]) => m[k]).map(([k, t]) => [m[k], t, wk(k)]), vh = v.filter((y) => y.hadir !== false), dukung = ut ? vh.filter((y) => (sa ? P.get(y.id).pilihan.includes(ut.id) : P.get(y.id).pilihan[0] === ut.id)).length : 0;
    return { ...x, t, P, jumlah: t.length < o.length ? `${t.length} dari ${o.length} anggota ditampilkan` : `${o.length} anggota`, tidakHadir: o.filter((y) => y.hadir === false).length, bilah: v.length ? `<div class="an-bilah" aria-hidden="true">${ks.map(([j, , w]) => `<i style="flex:${j};background:${w}"></i>`).join('')}</div>` : '', ket: v.length ? ks.map(([j, t, w]) => `<span><i class="w b" style="background:${w}"></i> ${j} ${h(t)}</span>`).join('') : '<span>Tidak ikut memilih</span>', dukung: ut && vh.length ? `<span class="an-dukung"><b>${dukung} dari ${vh.length}</b> ${sa ? `memilih ${h(namaO(ut))}` : `menaruh ${h(namaO(ut))} di pilihan 1`}</span>` : '' };
  };
  const I = G.map((x, i) => ({ ...x, i })).filter((x) => x.orang.some((i) => tampil.has(i))).map(isi);
  const kartu = (x) => `<section class="an-kartu" style="${gaya(x)}" aria-label="${h(x.nama)}"><header>${gambar(x, x.i)}<div><h2>${judul(x)}</h2><p>${x.jumlah}${x.tidakHadir ? `, ${x.tidakHadir} tidak hadir` : ''}</p></div>${sa ? `<button class="bulat" data-a="orang-baru" data-i="${h(x.unit)}" aria-label="Tambah anggota ${h(x.nama)}" title="Tambah anggota di sini">${ik('tambah')}</button>` : ''}</header>
<div class="an-ringkas">${x.bilah}<p>${x.ket}${x.dukung}</p></div><ul>${x.t.map((o) => { const p = x.P.get(o.id); return `<li class="${o.hadir === false ? 'an-absen' : ''}">${centang(o)}${foto(o)}${nama(o, p)}<span class="an-tepi"><label>${hadir(o)}<span aria-hidden="true">Hadir</span></label>${ubah(o)}</span><div class="an-suara">${o.peran === 'rektor' ? suara : koalisi(o) + [0, 1, 2].map((i) => pilihan(o, p, i)).join('')}</div></li>`; }).join('')}</ul></section>`;
  const baris = (x) => `<tbody style="${gaya(x)}"><tr class="an-kelompok"><th colspan="8" scope="rowgroup"><div>${gambar(x, x.i)}<span>${judul(x)}<small>${x.jumlah}</small></span><span class="an-ket">${x.ket}${x.dukung}</span></div></th></tr>${x.t.map((o) => { const p = x.P.get(o.id); return `<tr class="${o.hadir === false ? 'absen' : ''}"><td>${centang(o)}</td><td><div class="an-siapa">${foto(o)}${nama(o, p)}</div></td>${o.peran === 'rektor' ? `<td colspan="4">${suara}</td>` : `<td>${koalisi(o)}</td>${[0, 1, 2].map((i) => `<td>${pilihan(o, p, i)}</td>`).join('')}`}<td>${hadir(o)}</td><td>${ubah(o)}</td></tr>`; }).join('')}</tbody>`;
  // Ubin penyaring. Unsur MWA yang memakai nama unit yang sama digabung menjadi satu ubin, sama seperti saringannya.
  const U = new Map(); G.forEach((x, i) => { const y = U.get(x.unit); if (y) { y.n += x.orang.length; y.nama = y.singkat = x.unit; y.jenis = 'lain'; } else U.set(x.unit, { ...x, i, n: x.orang.length }); });
  const ubin = `<div class="an-ubin" role="group" aria-label="${sa ? 'Tampilkan satu fakultas' : 'Tampilkan satu unsur'}"><button data-a="pilih-unit" data-i="" aria-pressed="${!T.unit}" class="an-semua"><b>${A.daftar().length}</b><span>Semua anggota</span></button>${[...U.values()].map((x) => `<button data-a="pilih-unit" data-i="${h(x.unit)}" aria-pressed="${T.unit === x.unit}" style="${gaya(x)}" title="${h(x.nama)}">${gambar(x, x.i)}<span>${h(x.singkat)}</span><small>${x.n} orang</small></button>`).join('')}</div>`;
  const sprite = sa ? `<svg class="an-sprite" width="0" height="0" aria-hidden="true">${G.map((x, i) => `<symbol id="an-g${i}" viewBox="0 0 ${LB} ${TG}">${x.gambar}</symbol>`).join('')}</svg>` : '';
  return `${sprite}<div class="kartu an-alat"><div class="saring"><label class="an-semua-pilih"><input type="checkbox" data-c="pilih-semua" ${semua ? 'checked' : ''} aria-label="Pilih semua yang tampil"><span aria-hidden="true">Pilih semua</span></label><input type="search" data-c="cari" data-f="cari" placeholder="Cari nama" value="${h(T.cari)}" aria-label="Cari nama"><select data-c="saring-unit" aria-label="Unit">${opsi(un.map((u) => [u, u]), T.unit, 'Semua unit')}</select><select data-c="saring-kol" aria-label="Koalisi">${opsi(kl, T.kol, 'Semua koalisi')}</select><span class="pil" role="group" aria-label="Cara menampilkan">${[['kartu', 'Kartu'], ['tabel', 'Tabel']].map(([i, t]) => `<button data-a="lihat-anggota" data-i="${i}" aria-pressed="${(i === 'tabel') === tabel}">${t}</button>`).join('')}</span><button class="utama" data-a="orang-baru">${ik('tambah')}Tambah anggota</button></div>${n ? `<div class="saring an-massal"><b>${n} dipilih</b><select data-c="massal" aria-label="Pindahkan ke koalisi">${opsi(kl, null, 'Pindahkan ke koalisi')}</select><button class="teks" data-a="bersih-pilih">Batal pilih</button></div>` : ''}</div>${ubin}`
    + (!d.length ? '<div class="kartu"><p>Tidak ada anggota yang cocok. Ubah pencarian atau saringannya.</p></div>' : tabel ? `<div class="kartu an-daftar"><div class="gulir"><table><thead><tr><th></th><th>Nama</th><th>Koalisi</th><th>Pilihan 1</th><th>Pilihan 2</th><th>Pilihan 3</th><th>Hadir</th><th></th></tr></thead>${I.map(baris).join('')}</table></div></div>` : `<div class="an-kisi${I.length < 2 ? ' an-satu' : ''}">${I.map(kartu).join('')}</div>`);
}
