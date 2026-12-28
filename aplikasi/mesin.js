// Mesin hitung War Room. Fungsi murni: tidak menyentuh layar, jaringan, atau berkas.
const aktif = (s) => s.kandidat.filter((k) => k.aktif !== false);

/** Koalisi yang paketnya dipakai setelah mengikuti "bergabung dengan". */
export function koalisiEfektif(s, id) {
  const dilihat = new Set();
  let k = s.koalisi.find((x) => x.id === id) ?? null;
  while (k?.ikut && !dilihat.has(k.id)) {
    dilihat.add(k.id);
    const induk = s.koalisi.find((x) => x.id === k.ikut);
    if (!induk || dilihat.has(induk.id)) break;
    k = induk;
  }
  return k;
}

const bersih = (sah, p) => {
  const pakai = new Set();
  return [0, 1, 2].map((i) => {
    const id = p?.[i] ?? null;
    if (!id || !sah.has(id) || pakai.has(id)) return null;
    pakai.add(id);
    return id;
  });
};

/** Tiga pilihan seseorang. Pilihan pribadi mengalahkan paket koalisi. */
export function pilihanOrang(s, o) {
  if (o.kosong) return { pilihan: [null, null, null], sumber: 'pribadi' }; // sengaja ditandai belum menentukan, walau koalisinya punya paket
  const sah = new Set(aktif(s).map((k) => k.id));
  const pribadi = bersih(sah, o.pilihan);
  if (pribadi.some(Boolean)) return { pilihan: pribadi, sumber: 'pribadi' };
  const paket = bersih(sah, koalisiEfektif(s, o.koalisi)?.pilihan);
  return { pilihan: paket, sumber: paket.some(Boolean) ? 'koalisi' : 'belum' };
}

export function hitungSA(s) {
  const ks = aktif(s);
  const semua = s.orang.filter((o) => o.lembaga === 'SA');
  const hadir = semua.filter((o) => o.hadir !== false);
  const nol = () => Object.fromEntries(ks.map((k) => [k.id, 0]));
  const suara = nol(), terbuka = nol(), perKoalisi = {}, perUnit = {}, pemilih = {};
  const urutan = Object.fromEntries(ks.map((k) => [k.id, [0, 0, 0]]));
  let sisa = 0, belumMemilih = 0;
  for (const o of hadir) {
    const { pilihan } = pilihanOrang(s, o);
    const kunci = o.koalisi ?? '-';
    perKoalisi[kunci] ??= nol();
    perUnit[o.unit] ??= nol();
    pemilih[kunci] = (pemilih[kunci] ?? 0) + 1;
    pemilih['u:' + o.unit] = (pemilih['u:' + o.unit] ?? 0) + 1;
    if (!pilihan.some(Boolean)) belumMemilih++;
    const kosong = 3 - pilihan.filter(Boolean).length;
    sisa += kosong;
    pilihan.forEach((id, i) => {
      if (!id) return;
      suara[id]++; urutan[id][i]++; perKoalisi[kunci][id]++; perUnit[o.unit][id]++;
    });
    if (kosong) for (const k of ks) if (!pilihan.includes(k.id)) terbuka[k.id]++;
  }
  const n = hadir.length;
  const suaraMasuk = 3 * n - sisa;
  const kandidat = ks.map((k) => ({
    id: k.id, suara: suara[k.id], urutan: urutan[k.id],
    persenAnggota: n ? (100 * suara[k.id]) / n : 0,
    persenSuara: suaraMasuk ? (100 * suara[k.id]) / suaraMasuk : 0,
  })).sort((a, b) => b.suara - a.suara);

  const tanpaSeleksi = ks.length <= 3;
  let lolos = [], seri = [], kursiSeri = 0;
  if (tanpaSeleksi) lolos = ks.map((k) => k.id);
  else {
    const berisi = kandidat.filter((k) => k.suara > 0);
    const batas = berisi[2]?.suara;
    if (batas === undefined || berisi.filter((k) => k.suara >= batas).length <= 3) lolos = berisi.slice(0, 3).map((k) => k.id);
    else {
      lolos = berisi.filter((k) => k.suara > batas).map((k) => k.id);
      seri = berisi.filter((k) => k.suara === batas).map((k) => k.id);
      kursiSeri = 3 - lolos.length;
    }
  }
  /** Tambahan suara yang menjamin seorang kandidat lolos. Syarat cukup: tidak pernah keliru menyebut "pasti". */
  const jaminan = (id) => {
    if (tanpaSeleksi) return { perlu: 0, mustahil: false };
    const lawan = ks.filter((k) => k.id !== id);
    const aman = (a, r) => {
      const d = lawan.map((k) => [Math.max(0, a - suara[k.id]), terbuka[k.id]]).filter(([x, t]) => x <= t).map(([x]) => x).sort((x, y) => x - y);
      return d.length < 3 || d[0] + d[1] + d[2] > r;
    };
    let perlu = null;
    for (let x = 0; x <= (terbuka[id] ?? 0); x++) if (aman(suara[id] + x, sisa - x)) { perlu = x; break; }
    const ketiga = lawan.map((k) => suara[k.id]).sort((a, b) => b - a)[2] ?? 0;
    return { perlu, mustahil: n > 0 && ketiga > suara[id] + terbuka[id] };
  };
  return { anggota: semua.length, hadir: n, kuorum: Math.floor((2 * semua.length) / 3) + 1, suaraMasuk, sisa, belumMemilih, kandidat, lolos, seri, kursiSeri, tanpaSeleksi, perKoalisi, perUnit, pemilih, ambang: Math.floor((3 * n) / 4) + 1, jaminan };
}

/** Tiga nama untuk MWA: pilihan manual, atau hasil SA. Seri diisi menurut urutan daftar dan ditandai sementara. */
export function finalisDipakai(s, sa = hitungSA(s)) {
  const sah = new Set(aktif(s).map((k) => k.id));
  const manual = (s.finalis ?? []).filter((id) => sah.has(id));
  if (manual.length) return { finalis: manual, asal: 'manual' };
  return { finalis: [...sa.lolos, ...sa.seri.slice(0, sa.kursiSeri)], asal: sa.seri.length ? 'sementara' : 'sa' };
}

export function hitungMWA(s, finalis, cara = s.caraBobot ?? 'persen', persenMenteri = 35) {
  const semua = s.orang.filter((o) => o.lembaga === 'MWA');
  const pemilih = semua.filter((o) => o.peran !== 'rektor' && o.hadir !== false);
  const lain = pemilih.filter((o) => o.peran !== 'menteri').length;
  const adaMenteri = pemilih.some((o) => o.peran === 'menteri');
  let satu = 1, menteri = 0;
  if (adaMenteri && cara === 'persen') { satu = 100 - persenMenteri; menteri = persenMenteri * lain; }
  else if (adaMenteri) menteri = Math.round((lain * persenMenteri) / (100 - persenMenteri));
  const bobot = (o) => (o.peran === 'menteri' ? menteri : satu);
  const total = satu * lain + menteri;
  const putar = (calon) => {
    const t = Object.fromEntries(calon.map((c) => [c, 0]));
    let belum = 0;
    for (const o of pemilih) {
      const p = pilihanOrang(s, o).pilihan.find((id) => id && calon.includes(id));
      if (p) t[p] += bobot(o); else belum += bobot(o);
    }
    return [t, belum];
  };
  const [putaran1, belum] = putar(finalis);
  const r = { anggota: semua.length, hadir: semua.filter((o) => o.hadir !== false).length, kuorum: Math.floor((2 * semua.length) / 3) + 1, total, satu, menteri, bobot: Object.fromEntries(pemilih.map((o) => [o.id, bobot(o)])), putaran1, belum, putaran2: null, belum2: 0, duaBesar: null, seri: [], pemenang: null, hasil: 'kosong' };
  if (!finalis.length || !total) return r;
  const u = [...finalis].sort((a, b) => putaran1[b] - putaran1[a]);
  if (2 * putaran1[u[0]] > total) return { ...r, hasil: 'terpilih-1', pemenang: u[0] };
  if (finalis.length === 1) return { ...r, hasil: belum ? 'belum' : 'tunggal' };
  if (finalis.length > 2 && putaran1[u[1]] === putaran1[u[2]]) return { ...r, hasil: belum ? 'belum' : 'seri-1', seri: finalis.filter((c) => putaran1[c] === putaran1[u[1]]) };
  const dua = u.slice(0, 2);
  const [putaran2, belum2] = putar(dua);
  Object.assign(r, { duaBesar: dua, putaran2, belum2 });
  if (belum) return { ...r, hasil: 'belum' };
  const m = dua.find((c) => 2 * putaran2[c] > total);
  if (m) return { ...r, hasil: 'terpilih-2', pemenang: m };
  return { ...r, hasil: belum2 ? 'belum' : 'seri-2' };
}

const petaPilihan = (p, id) => (p ? [0, 1, 2].map((i) => (p[i] === id ? null : p[i] ?? null)) : p);
export const hapusKandidat = (s, id) => ({
  ...s,
  kandidat: s.kandidat.filter((k) => k.id !== id),
  koalisi: s.koalisi.map((k) => ({ ...k, pilihan: petaPilihan(k.pilihan, id) })),
  orang: s.orang.map((o) => ({ ...o, pilihan: petaPilihan(o.pilihan, id) })),
  finalis: s.finalis?.includes(id) ? null : (s.finalis ?? null),
});
export const hapusKoalisi = (s, id) => ({
  ...s,
  koalisi: s.koalisi.filter((k) => k.id !== id).map((k) => (k.ikut === id ? { ...k, ikut: null } : k)),
  orang: s.orang.map((o) => (o.koalisi === id ? { ...o, koalisi: null } : o)),
});

/** Skenario hanya menyimpan susunan suara, tanpa profil orang. */
export const ambilSkenario = (s) => structuredClone({
  kandidat: s.kandidat, koalisi: s.koalisi, finalis: s.finalis ?? null, caraBobot: s.caraBobot ?? 'persen',
  anggota: Object.fromEntries(s.orang.map((o) => [o.id, { koalisi: o.koalisi ?? null, pilihan: o.pilihan ?? null, hadir: o.hadir !== false, kosong: !!o.kosong }])),
});
export const terapkanSkenario = (s, sk) => {
  const { anggota, ...x } = structuredClone(sk);
  // Profil calon yang terbaru dipertahankan. Skenario hanya menentukan siapa yang dihitung dan didukung.
  const kandidat = x.kandidat.map((k) => { const kini = s.kandidat.find((c) => c.id === k.id); return kini ? { ...kini, aktif: k.aktif, utama: k.utama } : k; });
  return rapikan({ ...s, ...x, kandidat, orang: s.orang.map((o) => (anggota[o.id] ? { ...o, kosong: false, ...anggota[o.id] } : o)) });
};

/** Apa yang terjadi pada seorang kandidat bila satu kelompok bergabung dengan koalisi lain. `dari: null` = yang belum berkoalisi. */
export function ujiGabungan(s, kandidatId) {
  const isi = s.koalisi.filter((k) => s.orang.some((o) => o.koalisi === k.id));
  const dari = [...isi.map((k) => k.id), ...(s.orang.some((o) => !o.koalisi && o.peran !== 'rektor') ? [null] : [])];
  return dari.flatMap((a) => isi.filter((b) => b.id !== a).map((b) => ({ dari: a, ke: b.id, ...ringkas(gabungkan(s, a, b.id), kandidatId) })));
}
/** Benar bila rantai "bergabung dengan" dari satu koalisi sampai ke koalisi lain. */
export const sampai = (s, dari, ke) => { const d = new Set(); let k = s.koalisi.find((x) => x.id === dari); while (k?.ikut && !d.has(k.id)) { if (k.ikut === ke) return true; d.add(k.id); const i = k.ikut; k = s.koalisi.find((x) => x.id === i); } return false; };
export const gabungkan = (s, a, b) => (a === null
  ? { ...s, orang: s.orang.map((o) => (o.koalisi || o.peran === 'rektor' ? o : { ...o, koalisi: b })) }
  : { ...s, koalisi: s.koalisi.map((k) => (k.id === a ? { ...k, ikut: b } : k.id === b && sampai(s, b, a) ? { ...k, ikut: null } : k)) });
export function ringkas(s, kandidatId) {
  const sa = hitungSA(s), f = finalisDipakai(s, sa), m = hitungMWA(s, f.finalis);
  const k = sa.kandidat.find((x) => x.id === kandidatId);
  return { suaraSA: k?.suara ?? 0, persenSA: k?.persenAnggota ?? 0, tigaBesar: sa.lolos, lolos: sa.lolos.includes(kandidatId), seri: sa.seri.includes(kandidatId), persenMWA: m.total ? (100 * (m.putaran1[kandidatId] ?? 0)) / m.total : 0, hasil: m.hasil, pemenang: m.pemenang };
}

/** Nama rektor yang menjabat selama suatu jabatan dipegang. Tahun batas dihitung ke rektor yang baru. */
export function eraRektor(era, r) {
  const a = Number.parseInt(r.mulai, 10);
  if (!a) return [];
  const kini = /kini/i.test(r.selesai ?? '');
  const b = kini ? 9999 : Number.parseInt(r.selesai, 10) || a;
  return era.filter((e) => {
    const m = Number.parseInt(e.mulai, 10), z = Number.parseInt(e.selesai, 10) || 9999;
    return a === b ? a >= m && a < z : a < z && b > m;
  }).map((e) => e.nama);
}

/** Koalisi yang diwakili gedung setiap unit: yang anggotanya terbanyak. Seri antarkoalisi tidak ditebak. */
export function kelompokUnit(s, lembaga = 'SA') {
  const u = new Map();
  for (const o of s.orang) if (o.lembaga === lembaga) { if (!u.has(o.unit)) u.set(o.unit, []); u.get(o.unit).push(o); }
  return [...u].map(([unit, orang]) => {
    const jumlah = {}; for (const o of orang) { const k = o.koalisi ?? '-'; jumlah[k] = (jumlah[k] ?? 0) + 1; }
    const maks = Math.max(...Object.values(jumlah)), atas = Object.keys(jumlah).filter((k) => k !== '-' && jumlah[k] === maks);
    return { unit, orang: orang.map((o) => o.id), jumlah, kelompok: atas.length === 1 ? atas[0] : null, seri: atas.length > 1, terbelah: Object.keys(jumlah).length > 1 };
  });
}
export const pindahUnit = (s, unit, koalisi, lembaga = 'SA') => ({ ...s, orang: s.orang.map((o) => (o.unit === unit && o.lembaga === lembaga ? { ...o, koalisi: koalisi || null } : o)) });

// ---- Mengubah data anggota dan unit dari aplikasi. Semua tampilan membaca hasilnya dari satu sumber yang sama.
const KOLOM = ['nama', 'jabatan', 'unit', 'bidang', 'fakultas', 'catatan', 'rupa'];
const ambil = (d) => Object.fromEntries(KOLOM.filter((k) => typeof d[k] === 'string').map((k) => [k, d[k].trim()]));
export function tambahOrang(s, d, terpakai = []) { // terpakai: nomor yang masih punya foto
  const awal = d.lembaga.toLowerCase(), no = Math.max(0, ...[...s.orang.map((o) => o.id), ...(s.idLama ?? []), ...terpakai].map((id) => (new RegExp(`^${awal}\\d+$`).test(id) ? Number(id.slice(awal.length)) : 0))) + 1;
  const o = { id: awal + String(no).padStart(2, '0'), lembaga: d.lembaga, nama: '', jabatan: '', unit: '', fakultas: '', bidang: '', profilUrl: '', peran: null, koalisi: d.koalisi || null, pilihan: null, hadir: true, catatan: '', riwayat: [], ...ambil(d) };
  const i = s.orang.findLastIndex((x) => x.lembaga === d.lembaga && x.unit === o.unit); // duduk bersama delegasinya
  return { ...s, orang: i < 0 ? [...s.orang, o] : [...s.orang.slice(0, i + 1), o, ...s.orang.slice(i + 1)] };
}
export const ubahOrang = (s, id, d) => { const lama = s.orang.find((o) => o.id === id)?.nama, b = ambil(d); return { ...s, orang: s.orang.map((o) => (o.id === id ? { ...o, ...b } : o)), kandidat: s.kandidat.map((k) => (b.nama && k.orangId === id && k.nama === lama ? { ...k, nama: b.nama } : k)) }; };
export const hapusOrang = (s, id) => {
  const o = s.orang.find((x) => x.id === id);
  return { ...s, idLama: [...(s.idLama ?? []), id], orang: s.orang.filter((x) => x.id !== id), // nomor lama tidak dipakai lagi supaya fotonya tidak menempel ke orang lain
    kandidat: s.kandidat.map((k) => (k.orangId === id ? { ...k, riwayat: o.riwayat ?? [], ...Object.fromEntries(['fakultas', 'bidang', 'jabatan', 'profilUrl', 'rupa'].map((n) => [n, o[n] || k[n]])), catatan: o.catatan } : k)) };
};
/** `kunci` adalah gedung unit itu, supaya nama baru tetap menunjuk gedung yang sama. */
export const gantiNamaUnit = (s, lama, baru, kunci) => ({ ...s, petaUnit: { ...s.petaUnit, ...(kunci !== undefined && { [baru]: kunci }) }, infoUnit: Object.fromEntries(Object.entries(s.infoUnit ?? {}).map(([u, t]) => [u === lama ? baru : u, t])), orang: s.orang.map((o) => (o.lembaga === 'SA' && o.unit === lama ? { ...o, unit: baru } : o)) });
export const rapikan = (s) => { const ada = new Set(s.koalisi.map((k) => k.id)); return s.orang.some((o) => o.koalisi && !ada.has(o.koalisi)) ? { ...s, orang: s.orang.map((o) => (o.koalisi && !ada.has(o.koalisi) ? { ...o, koalisi: null } : o)) } : s; };

/** Urutan delegasi di ruang Senat: urutan tetap, atau fakultas sekoalisi duduk bersebelahan. */
export function urutDelegasi(s, cara) {
  const u = kelompokUnit(s); if (cara !== 'koalisi') return u;
  const no = (id) => { if (!id) return 1e6; const e = koalisiEfektif(s, id), i = (x) => s.koalisi.findIndex((k) => k.id === x); return i(e.id) * 1000 + (e.id === id ? 0 : 1 + i(id)); };
  return u.map((x, i) => [no(x.kelompok), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}

/** Suara dibuka satu per satu. Untuk MWA, `calon` adalah nama yang ikut pada putaran itu. */
export function bukaSuara(s, lembaga, calon) {
  const bobot = lembaga === 'MWA' ? hitungMWA(s, calon).bobot : null;
  return s.orang.filter((o) => o.lembaga === lembaga && o.hadir !== false && (!bobot || bobot[o.id] !== undefined)).map((o) => {
    const p = pilihanOrang(s, o).pilihan.filter(Boolean);
    return { id: o.id, tambah: bobot ? p.filter((id) => calon.includes(id)).slice(0, 1).map((id) => [id, bobot[o.id]]) : p.map((id) => [id, 1]) };
  });
}
// ---- Tampilan per calon
/** Anggota dikelompokkan menurut calon yang dipilih. Di Senat menurut pilihan ke-`urutan`, di MWA menurut suara yang berlaku di antara tiga nama. */
export function kelompokSuara(s, lembaga, urutan = 0) {
  const mwa = lembaga === 'MWA', f = mwa ? finalisDipakai(s).finalis : aktif(s).map((k) => k.id), g = new Map([...f, null].map((id) => [id, []])); if (mwa) g.set('rektor', []);
  for (const o of s.orang) if (o.lembaga === lembaga) { const p = pilihanOrang(s, o).pilihan; g.get(o.peran === 'rektor' ? 'rektor' : (mwa ? p.find((x) => x && f.includes(x)) : p[urutan]) ?? null).push(o.id); }
  return [...g].map(([id, orang]) => ({ id, orang }));
}
/** Pilihan baru satu orang. Calon yang sudah dipilih di urutan lain bertukar tempat, jadi tidak pernah dobel. */
export function aturPilihan(s, o, i, v) {
  const p = [...pilihanOrang(s, o).pilihan], j = v ? p.indexOf(v) : -1; if (j >= 0 && j !== i) p[j] = p[i]; p[i] = v || null;
  return { ...o, pilihan: p, kosong: !p.some(Boolean) && !!koalisiEfektif(s, o.koalisi)?.pilihan?.some(Boolean) };
}
export function pindahSuara(s, id, calon, urutan = 0) {
  const o = s.orang.find((x) => x.id === id); if (!o || o.peran === 'rektor') return s; let b;
  if (kelompokSuara(s, o.lembaga, urutan).find((g) => g.orang.includes(id))?.id === (calon ?? null)) return s; // pilihannya memang sudah itu, jadi tetap mengikuti paket koalisi
  if (o.lembaga === 'MWA' && !calon) { const f = finalisDipakai(s).finalis; b = o; pilihanOrang(s, o).pilihan.forEach((x, i) => { if (f.includes(x)) b = aturPilihan(s, b, i, null); }); } else b = aturPilihan(s, o, o.lembaga === 'MWA' ? 0 : urutan, calon);
  return { ...s, orang: s.orang.map((x) => (x.id === id ? b : x)) };
}
export const jumlahkan = (b, n) => { const t = {}; for (const x of b.slice(0, n)) for (const [id, v] of x.tambah) t[id] = (t[id] ?? 0) + v; return t; };

/** Di mana suara tambahan untuk seorang kandidat masih mungkin didapat. */
export function prioritas(s, kandidatId) {
  const sa = hitungSA(s), kini = ringkas(s, kandidatId), unit = new Map();
  for (const o of s.orang) {
    if (o.lembaga !== 'SA' || o.hadir === false) continue;
    if (!unit.has(o.unit)) unit.set(o.unit, { unit: o.unit, hadir: 0, dukung: 0, terbuka: 0, penuh: 0 });
    const p = pilihanOrang(s, o).pilihan, u = unit.get(o.unit); u.hadir++; u[p.includes(kandidatId) ? 'dukung' : p.includes(null) ? 'terbuka' : 'penuh']++;
  }
  const koalisi = s.koalisi.filter((k) => koalisiEfektif(s, k.id).id === k.id).map((k) => {
    const p = [0, 1, 2].map((i) => k.pilihan?.[i] ?? null), sudah = p.includes(kandidatId), kosong = p.indexOf(null);
    if (sudah) return { id: k.id, sudah, tambah: 0, tambahMWA: 0, ganti: null };
    const q = [...p]; q[kosong < 0 ? 2 : kosong] = kandidatId; const r = ringkas({ ...s, koalisi: s.koalisi.map((x) => (x.id === k.id ? { ...x, pilihan: q } : x)) }, kandidatId);
    return { id: k.id, sudah, tambah: r.suaraSA - kini.suaraSA, tambahMWA: r.persenMWA - kini.persenMWA, lolos: r.lolos, hasil: r.hasil, pemenang: r.pemenang, ganti: kosong < 0 ? p[2] : null };
  });
  const f = finalisDipakai(s, sa).finalis, m = hitungMWA(s, f);
  const mwa = s.orang.filter((o) => m.bobot[o.id] !== undefined).map((o) => {
    const p = pilihanOrang(s, o).pilihan, arah = p.find((id) => id && f.includes(id)) ?? null;
    return { id: o.id, persen: (100 * m.bobot[o.id]) / m.total, arah, status: arah === kandidatId ? 'dukung' : p.includes(kandidatId) ? 'cadangan' : arah ? 'lain' : 'terbuka' };
  });
  return { jaminan: sa.jaminan(kandidatId), finalis: f, unit: [...unit.values()], koalisi, mwa };
}

/**
 * Kelompok duduk MWA menurut kategori. Sisi 0 kiri, 1 depan, 2 kanan.
 * Menteri selalu di tengah deret depan. Unsur yang belum dikenal ikut duduk di deret depan.
 */
export function kelompokMWA(s) {
  const g = new Map(), judul = (t) => t.replace(/^(dosen|unsur)\s+(?=\S)/i, '').replace(/(^|\s)\S/g, (x) => x.toUpperCase());
  for (const o of s.orang) if (o.lembaga === 'MWA') { const ex = /^ex.?officio/i.test(o.unit ?? ''), nama = o.peran === 'menteri' ? 'Menteri' : o.peran === 'rektor' ? 'Rektor' : ex ? o.jabatan || 'Ex-officio' : judul(o.unit || 'Lainnya'); if (!g.has(nama)) g.set(nama, { nama, peran: o.peran ?? null, tengah: ex || !!o.peran, sisi: o.peran || ex ? 1 : /guru besar/i.test(nama) ? 0 : /tokoh/i.test(nama) ? 2 : 1, orang: [] }); g.get(nama).orang.push(o.id); }
  const a = [...g.values()], n = (l) => l.reduce((t, x) => t + x.orang.length, 0), menteri = a.filter((x) => x.peran === 'menteri'), rektor = a.filter((x) => x.peran === 'rektor'), kiri = [], kanan = [...rektor], luarKiri = [], luarKanan = [];
  for (const x of a.filter((x) => x.sisi === 1 && x.tengah && !x.peran)) (n(kiri) <= n(kanan) - (kiri.length ? 0 : 1) || !kiri.length ? kiri : kanan).push(x);
  for (const x of a.filter((x) => x.sisi === 1 && !x.tengah)) if (n(kiri) + n(luarKiri) <= n(kanan) + n(luarKanan)) luarKiri.push(x); else luarKanan.push(x);
  return [...a.filter((x) => x.sisi === 0), ...luarKiri.reverse(), ...kiri, ...menteri, ...kanan, ...luarKanan, ...a.filter((x) => x.sisi === 2)].map(({ tengah, ...x }) => x);
}
