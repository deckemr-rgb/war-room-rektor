// Tampilan per calon: setiap calon punya pelataran, dan pemilihnya berdiri di depannya. Orang diseret ke calon lain untuk mengubah pilihannya.
import { Bentuk, P, rgb, campur, fokal } from './bentuk.js';
import { susunSuara } from './kursi.js';
import { kumpulanOrang, TINGGI } from './avatar.js';
import { K, KOIN, CAHAYA, halus } from './ruang.js';

const TP = 0.3; // tinggi pelataran
const esc = (t) => String(t).replace(/[&<>"]/g, (x) => `&#${x.charCodeAt(0)};`);
/** Lantai gelap dengan garis petak halus, supaya arah dan jarak tetap terbaca saat pandangan digeser bebas. */
function lantai() {
  const b = new Bentuk(), R = 60, n = 64, t = (i, r) => [Math.sin((i / n) * 6.2832) * r, 0, Math.cos((i / n) * 6.2832) * r], w = (r) => campur(rgb('#1a5f77'), rgb('#0b4355'), halus(Math.min(1, r / R)));
  const cc = Array.from({ length: 21 }, (_, i) => (i * R) / 20); for (let k = 0; k < cc.length - 1; k++) for (let i = 0; i < n; i++) { const [a, c, d, e] = [t(i, cc[k]), t(i, cc[k + 1]), t(i + 1, cc[k + 1]), t(i + 1, cc[k])]; b.seg(a, c, d, w(cc[k])); if (k) b.seg(a, d, e, w(cc[k])); }
  const garis = rgb('#2f7f99'), g = 0.018; for (let v = -44; v <= 44; v += 4) { const s = Math.sqrt(50 * 50 - v * v); b.bidang([-s, 0.012, v + g], [s, 0.012, v + g], [s, 0.012, v - g], [-s, 0.012, v - g], garis); b.bidang([v - g, 0.012, s], [v + g, 0.012, s], [v + g, 0.012, -s], [v - g, 0.012, -s], garis); }
  return b;
}

export function buatSuara(M) {
  const akar = M.grup(), iB = M.instans(60), iT = M.instans(60), iP = M.instans(14), iC = M.instans(30), iS = M.instans(20), kotak = () => new Bentuk().balok(-0.5, 0.5, 0, 1, -0.5, 0.5, null, null, P.halus);
  M.jala(lantai(), { induk: akar, bayang: false }); M.jala(kotak(), { ins: iB, induk: akar }); M.jala(kotak(), { ins: iT, induk: akar, bayang: false });
  M.jala(new Bentuk().putar(0, 0, [[0, 0.98], [0.92, 0.98], [1, 0.9]], null, 30, P.halus).tutup(Array.from({ length: 30 }, (_, i) => [Math.sin((i / 30) * 6.2832) * 0.9, -Math.cos((i / 30) * 6.2832) * 0.9]), 1, [-1, 1.1, 0]), { ins: iP, induk: akar });
  const cincin = new Bentuk(); for (let i = 0; i < 40; i++) { const p = (k, r) => [Math.sin((k / 40) * 6.2832) * r, 0.02, Math.cos((k / 40) * 6.2832) * r]; cincin.bidang(p(i, 1), p(i + 1, 1), p(i + 1, 0.84), p(i, 0.84), null); } M.jala(cincin, { ins: iC, induk: akar, bayang: false });
  M.sinarAlas(new Bentuk().putar(0, 0, [[0, 0.8], [1, 1.1]], null, 28), { ins: iS, induk: akar });
  const warga = kumpulanOrang(M, akar, 130); let a = null, aktif = false, sorot = null, bawa = null, tuju, L = 900, T = 600, luasan = [20, 10], arahKini = 'pintu';
  const ZN = new Map(), OR = new Map(), kunci = (g) => g.id ?? '-';
  const mulai = (e, b, langsung) => { if (e.b && !langsung && e.b.every((x, i) => Math.abs(x - b[i]) < 1e-6)) return false; e.a = e.b && !langsung ? [...e.kini] : [...b]; e.b = b; e.kini = [...e.a]; e.p = langsung ? 1 : 0; return true; };
  const rasio = () => Math.round(Math.max(1.2, Math.min(4.2, ((L / Math.max(120, T - 90)) * 0.66))) * 2) / 2; let rasioKini = 0;
  function susunTujuan(langsung) {
    rasioKini = rasio();
    const t = susunSuara(a.kelompok.map((g) => g.orang.length), rasio(), a.mode === 'MWA'), ada = new Set(), adaZ = new Set();
    a.kelompok.forEach((g, i) => {
      const q = t[i], k = kunci(g); adaZ.add(k); let z = ZN.get(k); const baru = !z; if (!z) ZN.set(k, z = { tinggi: 0 }); z.g = g; mulai(z, [q.x, q.z, q.l, q.d, q.calon.x, q.calon.z], langsung || baru);
      g.orang.forEach((o, n) => { ada.add(o.id); let e = OR.get(o.id); const b = !e; if (!e) OR.set(o.id, e = { lompat: 0 }); e.lompat = e.z && e.z !== k ? 1 : 0; e.o = o; e.z = k; mulai(e, [q.orang[n].x, TP, q.orang[n].z], langsung || b); });
    });
    for (const k of OR.keys()) if (!ada.has(k)) OR.delete(k); for (const k of ZN.keys()) if (!adaZ.has(k)) ZN.delete(k);
    luasan = [Math.max(6, ...t.map((q) => Math.abs(q.x) + q.l / 2)), Math.max(4, ...t.map((q) => Math.abs(q.z) + q.d / 2))]; adegan.batas.luas = Math.max(...luasan) + 5; adegan.batas.j1 = Math.max(60, luasan[0] * 4.4); adegan.cahaya.jari = Math.min(46, Math.max(...luasan) + 4);
  }
  function susun() {
    const O = [], B = [], TT = [], Q = [], C = [], S = [], N = [];
    for (const [k, z] of ZN) {
      const [x, y, l, d, cx, cz] = z.kini, g = z.g, w = rgb(g.warna), hi = tuju === k || sorot === 'c:' + k; // rangka gelap, lis berwarna calon, dan alas terang
      B.push(x, 0, y, 0, l, TP - 0.06, d, ...campur(w, K.kayu2, 0.55), 0, x, TP - 0.06, y, 0, l + (hi ? 0.24 : 0), 0.055, d + (hi ? 0.24 : 0), ...w, hi ? -1 : 0); TT.push(x, TP - 0.006, y, 0, l - 0.36, 0.008, d - 0.36, ...campur(w, [0.93, 0.965, 0.98], hi ? 0.55 : 0.8), 0);
      TT.push(x, TP + 0.003, y - d / 2 + 3.05, 0, l - 1.2, 0.006, 0.05, ...w, 0); // garis antara calon dan pemilihnya
      if (!g.calon) continue; const h = TP + z.tinggi; Q.push(cx, TP, cz, 0, 0.92, Math.max(0.05, z.tinggi), 0.92, ...(g.lolos ? K.emas : campur(w, [1, 1, 1], 0.25)), 0); const t = g.redup ? 1 : hi ? -1 : 0;
      O.push({ id: g.id, x: cx, y: h, z: cz, arah: 0, pose: 'berdiri', skala: 1.32, warna: w, tanda: t, rupa: g.calon.rupa }); N.push(cx, h + TINGGI.berdiri * 1.32 + 0.52, cz, 0.46, 7, 0, 0, M.wajah(g.id, g.calon.inisial, g.calon.foto), ...w, t); if (g.lolos) S.push(cx, h, cz, 0, 1, 4, 1, 1, 0.8, 0.4, 0);
    }
    for (const e of OR.values()) {
      const o = e.o, [x, y, z] = e.kini, t = o.redup ? 1 : sorot === o.id || bawa?.id === o.id ? -1 : 0, w = rgb(o.warna); if (!o.absen) O.push({ id: o.id, x, y, z, arah: 0, pose: 'berdiri', warna: w, tanda: t, rupa: o.rupa });
      C.push(x, y + 0.002, z, 0, 0.42, 1, 0.42, ...(o.menteri ? K.emas : w), 0); if (o.absen) { N.push(x, y + 1.2, z, KOIN * 0.8, 5, 0, 0, -1, 0.45, 0.55, 0.62, 1); continue; }
      const Y = y + TINGGI.berdiri + KOIN + 0.06; N.push(x, Y, z, KOIN * (o.menteri ? 1.25 : 1), 7, 0, 0, M.wajah(o.id, o.inisial, o.foto), ...w, t); o.pin.forEach((p, i, q) => p && N.push(x, Y, z, 0.085, 3, (i - (q.length - 1) / 2) * 2.3, KOIN / 0.085 + 1.3, -1, ...rgb(p), 0));
    }
    warga.atur(O); M.isi(iB, B); M.isi(iT, TT); M.isi(iP, Q); M.isi(iC, C); M.isi(iS, S); M.koin(N);
  }
  function label() {
    const jr = Math.max(10, sudut('pintu').jarak), f = fokal(L, T), px = (l) => (l * f) / jr;
    M.aturLabel([...[...ZN].map(([k, z]) => { const g = z.g, m = Math.round(Math.max(46, Math.min(230, px(z.b[2]) - 8))); return { id: 'c:' + k, urut: 0, wajib: true, tingkat: g.calon ? 1 : 0, kelas: 'plakat' + (g.lolos ? ' lolos' : '') + (g.calon ? '' : ' tanpa'), html: `<b style="max-width:${m}px">${esc(m < 58 && g.calon ? g.calon.inisial : g.nama)}</b><span>${esc(m < 58 && g.calon ? g.angka.replace(' anggota', '') : g.angka)}</span>${g.ket && m > 130 ? `<small>${esc(g.ket)}</small>` : ''}`, pos: () => [z.kini[4], g.calon ? TP + z.tinggi + TINGGI.berdiri * 1.32 + 1.05 : TP + 0.7, z.kini[5]] }; }),
      ...[...OR.values()].filter((e) => e.o.label).map((e, i) => ({ id: 'o:' + e.o.id, urut: e.o.menteri ? 0.3 : 2 + i / 1000, wajib: !!e.o.menteri, html: esc(e.o.label) + (e.o.ket ? `<span>${esc(e.o.ket)}</span>` : ''), kelas: 'nama' + (e.o.menteri ? ' emas' : e.o.redup ? ' mati' : ''), sampai: a.mode === 'MWA' ? 70 : 15, tingkat: 0, naik: e.o.ket ? -42 : -25, pos: () => [e.kini[0], e.kini[1] + 0.02, e.kini[2] + 0.35] }))]);
  }
  const semua = () => [...[...ZN].filter(([, z]) => z.g.calon).map(([k, z]) => ({ id: k, jenis: 'calon', p: [z.kini[4], TP + z.tinggi, z.kini[5]], h: 3.5, r: 0.6 })), ...[...OR.values()].map((e) => ({ id: e.o.id, jenis: 'orang', p: [...e.kini], h: 2.4, r: 0.42 }))];
  const zonaDi = ([x, z]) => { for (const [k, q] of ZN) if (Math.abs(x - q.b[0]) < q.b[2] / 2 + 0.4 && Math.abs(z - q.b[1]) < q.b[3] / 2 + 0.4) return k; }, tetap = (k) => ZN.get(k)?.g.tutup;
  /** Tempat jatuh dihitung dari kaki orangnya, bukan dari titik di bawah kursor. Digeser kurang dari 1 meter berarti batal. */
  const tempat = (b, t) => (Math.hypot(t[0] - b.dari[0], t[1] - b.dari[1]) < 1 ? undefined : zonaDi([b.dasar[0] + t[0] - b.dari[0], b.dasar[2] + t[1] - b.dari[1]]) ?? zonaDi(t));
  const adegan = {
    akar, jauh: 160, hidup: false, geserUtama: true, batas: { yaw: 1e9, p0: 0.12, p1: 1.52, j0: 3, j1: 90, luas: 24 }, cahaya: { ...CAHAYA, pusat: [0, 0, 0], jari: 24 },
    ukuran(l, t) { L = l; T = t; if (!a) return; if (aktif && rasio() !== rasioKini) { susunTujuan(true); susun(); M.pakai(adegan); if (!M.digeser()) M.arah(sudut(arahKini)); } label(); },
    langkah(dt) {
      let g = false; for (const z of ZN.values()) { const t = z.g.calon ? 0.12 + 1.5 * z.g.bagian : 0, d = t - z.tinggi; if (Math.abs(d) > 0.004) { z.tinggi += d * (1 - Math.exp(-dt * 7)); g = true; } else z.tinggi = t; }
      for (const e of [...ZN.values(), ...OR.values()]) if (e.p < 1 && e !== bawa?.e) { e.p = Math.min(1, e.p + dt / 0.9); const h = halus(e.p); e.kini = e.a.map((v, i) => v + (e.b[i] - v) * h); if (e.lompat) e.kini[1] += Math.sin(Math.PI * h) * 1.1; g = true; }
      if (g) susun(); return g;
    },
    sorot(id) { sorot = id; susun(); },
    cari(x, y, { proyeksi, f }) { let h = null; for (const k of semua()) { const [sx, s0, d] = proyeksi(k.p), [, s1] = proyeksi([k.p[0], k.p[1] + k.h, k.p[2]]); if (d > 1 && Math.abs(x - sx) < Math.max(8, (k.r * f) / d) && y > s1 - 4 && y < s0 + 4 && (!h || d < h.d)) h = { id: k.id, jenis: k.jenis, d }; } return h && { id: h.id, jenis: h.jenis }; },
    // Orang langsung bisa diseret. Seret di lantai menggeser pandangan.
    /** Tengah badan orang atau calon, tujuan saat memperbesar ke arahnya. */
    badan: (k) => { const q = k.jenis !== 'gedung' && semua().find((e) => e.id === k.id && e.jenis === k.jenis); return q ? [q.p[0], q.p[1] + q.h * 0.55, q.p[2]] : null; },
    bisaSeret: (k) => k.jenis === 'orang' && !OR.get(k.id)?.o.redup,
    seret(k, [x, z], diKartu) { const e = OR.get(k.id); if (!e) return; if (!bawa) bawa = { id: k.id, e, dari: [x, z], dasar: [...e.kini] }; e.kini = [bawa.dasar[0] + x - bawa.dari[0], TP + 0.75, bawa.dasar[2] + z - bawa.dari[1]]; const t = diKartu ? undefined : tempat(bawa, [x, z]); tuju = t === undefined || t === e.z || tetap(t) ? undefined : t; susun(); M.bayangBerubah(); },
    lepas(k, t, jadi) { const b = bawa; bawa = null; tuju = undefined; if (!b) return; b.e.a = [...b.e.kini]; b.e.p = 0; b.e.lompat = 0; const id = t ? tempat(b, t) : undefined; susun(); if (id !== undefined && id !== b.e.z && !tetap(id)) jadi(k, id === '-' ? null : id); },
  };
  const tepi = (y = 0) => { const [x, z] = luasan; return [[-x, y, -z + 1.7], [x, y, -z + 1.7], [-x, 0, z], [x, 0, z]]; };
  const sudut = (n) => ({ pintu: () => M.bingkaikan(tepi(4.6), 0, 0.72, 0, [78, 20, 26]), atas: () => M.bingkaikan([[-luasan[0], 0, -luasan[1]], [luasan[0], 0, -luasan[1]], ...tepi().slice(2)], 0, 1.45, 0, [40, 20, 20]), calon: () => { const z = [...ZN.values()].find((q) => q.g.kami) ?? [...ZN.values()][0]; return z ? M.bingkaikan([[z.b[0] - z.b[2] / 2, 4.6, z.b[1] - z.b[3] / 2], [z.b[0] + z.b[2] / 2, 4.6, z.b[1] - z.b[3] / 2], [z.b[0] - z.b[2] / 2, 0, z.b[1] + z.b[3] / 2], [z.b[0] + z.b[2] / 2, 0, z.b[1] + z.b[3] / 2]], 0, 0.5, 0, [56, 30, 26]) : sudut('pintu'); }, potret: () => M.bingkaikan(tepi(4.6), -0.7, 0.5, 0, [78, 24, 26]) })[n]();
  return {
    atur(b) {
      const awal = !aktif || a?.mode !== b.mode, st = M.statistik(); if (st.L) { L = st.L; T = st.T; } a = b; bawa = null; tuju = undefined; const lama = luasan.join(); susunTujuan(awal); susun();
      if (awal) { arahKini = 'pintu'; M.pakai(adegan, sudut('pintu')); } else { if (lama !== luasan.join()) { M.pakai(adegan); if (!M.digeser()) M.arah(sudut(arahKini)); } M.bayangBerubah(); } aktif = true; label();
    },
    lepas() { aktif = false; sorot = null; }, sudut(n) { arahKini = n; M.arah(sudut(n)); }, pilih() {},
    /** Dekatkan kamera ke satu orang atau sekelompok orang. */
    fokus(ids) { const e = ids.map((i) => OR.get(i)).filter(Boolean); if (!e.length) return; const x = e.map((q) => q.b[0]), z = e.map((q) => q.b[2]), t = (v) => (Math.min(...v) + Math.max(...v)) / 2; if (e.length === 1) sorot = ids.find((i) => OR.has(i)); susun(); M.arah({ x: t(x), z: t(z), jarak: Math.min(sudut('pintu').jarak, 7 + 1.3 * Math.hypot(Math.max(...x) - Math.min(...x), Math.max(...z) - Math.min(...z))) }); },
    titik: () => semua().map((k) => { const [x, y, d] = M.proyeksi([k.p[0], k.p[1] + k.h * 0.5, k.p[2]]); return { id: k.id, jenis: k.jenis, x, y, d }; }),
    zona: () => [...ZN].map(([k, z]) => { const [x, y] = M.proyeksi([z.b[0], 0, z.b[1] + z.b[3] / 2 - 0.5]); return { id: k, x, y }; }), // untuk pengujian
  };
}
