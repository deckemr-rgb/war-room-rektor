// Jalankan: node --test aplikasi/uji.mjs   (hanya memakai data fiktif)
import test from 'node:test';
import assert from 'node:assert/strict';
import { hitungSA, hitungMWA, pilihanOrang, koalisiEfektif, terapkanSkenario, ambilSkenario, ujiGabungan, eraRektor, hapusKandidat, hapusKoalisi, tambahOrang, ubahOrang, hapusOrang, gantiNamaUnit, kelompokMWA, urutDelegasi, rapikan, kelompokSuara, pindahSuara } from './mesin.js';
import { susunMWA, susunDelegasi, susunSuara, SENAT } from './kursi.js';

const K = ['A', 'B', 'C', 'D', 'E'].map((id, i) => ({ id, nama: id, aktif: true, utama: i === 0 }));
const kl = (id, pilihan = [], ikut = null) => ({ id, nama: id, pilihan, ikut });
const sa = (n, koalisi, mulai = 0, x = {}) => Array.from({ length: n }, (_, i) => ({ id: `s${koalisi}${mulai + i}`, lembaga: 'SA', unit: i % 2 ? 'Fak 1' : 'Fak 2', koalisi, pilihan: null, hadir: true, ...x }));
const mwa = (daftar) => [
  { id: 'mm', lembaga: 'MWA', peran: 'menteri', koalisi: daftar.menteri ?? null, hadir: daftar.menteriHadir ?? true, pilihan: null },
  { id: 'mr', lembaga: 'MWA', peran: 'rektor', koalisi: 'x', hadir: true, pilihan: null },
  ...Object.entries(daftar.anggota).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => ({ id: `m${k}${i}`, lembaga: 'MWA', koalisi: k, hadir: true, pilihan: null }))),
];

test('SA: paket koalisi menghasilkan hitungan dan persentase', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A', 'B', 'C']), kl('y', ['D', 'B', 'E']), kl('z')], orang: [...sa(50, 'x'), ...sa(30, 'y'), ...sa(10, 'z')] };
  const r = hitungSA(s);
  assert.equal(r.hadir, 90);
  assert.equal(r.suaraMasuk, 240);
  assert.equal(r.sisa, 30);
  assert.equal(r.belumMemilih, 10);
  const b = r.kandidat.find((k) => k.id === 'B');
  assert.deepEqual([b.suara, b.urutan], [80, [0, 80, 0]]);
  assert.equal(b.persenAnggota.toFixed(2), '88.89');
  assert.equal(b.persenSuara.toFixed(2), '33.33');
  assert.deepEqual(r.kandidat.map((k) => k.id).slice(0, 1), ['B']);
  assert.equal(r.kandidat.reduce((a, k) => a + k.suara, 0), r.suaraMasuk);
  assert.equal(r.perKoalisi.x.A, 50);
  assert.equal(r.perKoalisi.y.A, 0);
  assert.equal(r.perUnit['Fak 1'].B + r.perUnit['Fak 2'].B, 80);
});
test('SA: seri di batas tiga besar dilaporkan, tidak diputuskan diam-diam', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A', 'B', 'C']), kl('y', ['A', 'B', 'D'])], orang: [...sa(5, 'x'), ...sa(5, 'y')] };
  const r = hitungSA(s);
  assert.deepEqual(r.lolos.sort(), ['A', 'B']);
  assert.deepEqual(r.seri.sort(), ['C', 'D']);
  assert.equal(r.kursiSeri, 1);
});
test('SA: kandidat tanpa suara tidak pernah disebut lolos', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A'])], orang: sa(5, 'x') };
  const r = hitungSA(s);
  assert.deepEqual([r.lolos, r.seri], [['A'], []]);
});
test('SA: tiga kandidat atau kurang langsung ditetapkan', () => {
  const s = { kandidat: K.slice(0, 3), koalisi: [kl('x', ['A'])], orang: sa(5, 'x') };
  const r = hitungSA(s);
  assert.equal(r.tanpaSeleksi, true);
  assert.deepEqual(r.lolos.sort(), ['A', 'B', 'C']);
});
test('SA: jaminan lolos memakai ambang 68 dari 90 saat belum ada suara', () => {
  const s = { kandidat: K, koalisi: [kl('x')], orang: sa(90, 'x') };
  assert.equal(hitungSA(s).jaminan('A').perlu, 68);
  assert.equal(hitungSA(s).ambang, 68);
});
test('Pilihan pribadi mengalahkan paket koalisi; kandidat nonaktif dan ganda diabaikan', () => {
  const s = { kandidat: K.map((k) => (k.id === 'E' ? { ...k, aktif: false } : k)), koalisi: [kl('x', ['A', 'A', 'E'])], orang: [] };
  assert.deepEqual(pilihanOrang(s, { koalisi: 'x', pilihan: null }), { pilihan: ['A', null, null], sumber: 'koalisi' });
  assert.deepEqual(pilihanOrang(s, { koalisi: 'x', pilihan: ['B', null, 'C'] }), { pilihan: ['B', null, 'C'], sumber: 'pribadi' });
  assert.equal(pilihanOrang(s, { koalisi: null, pilihan: null }).sumber, 'belum');
});
test('Koalisi bergabung memakai paket induknya, dan lingkaran tidak menggantung', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A', 'B', 'C']), kl('y', ['D'], 'x'), kl('p', ['A'], 'q'), kl('q', ['B'], 'p')], orang: [...sa(3, 'x'), ...sa(2, 'y')] };
  assert.equal(koalisiEfektif(s, 'y').id, 'x');
  assert.ok(koalisiEfektif(s, 'p'));
  assert.equal(hitungSA(s).kandidat.find((k) => k.id === 'A').suara, 5);
  assert.equal(hitungSA(s).kandidat.find((k) => k.id === 'D').suara, 0);
});
test('MWA: nilai acuan Menteri + 4 dari 17', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A']), kl('y', ['B'])], orang: mwa({ menteri: 'x', anggota: { x: 4, y: 13 } }) };
  const p = hitungMWA(s, ['A', 'B', 'C'], 'persen');
  assert.deepEqual([p.total, p.putaran1.A, p.hasil, p.pemenang], [1700, 855, 'terpilih-1', 'A']);
  const b = hitungMWA(s, ['A', 'B', 'C'], 'bulat');
  assert.deepEqual([b.total, b.putaran1.A, b.putaran1.B, b.hasil], [26, 13, 13, 'seri-2']);
});
test('MWA: putaran 2 memakai pilihan berikutnya, dan Rektor tidak memilih', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A']), kl('y', ['B']), kl('z', ['C', 'A'])], orang: mwa({ menteri: 'y', anggota: { x: 8, y: 3, z: 6 } }) };
  const r = hitungMWA(s, ['A', 'B', 'C'], 'persen');
  assert.deepEqual([r.putaran1.A, r.putaran1.B, r.putaran1.C], [520, 790, 390]);
  assert.deepEqual(r.duaBesar, ['B', 'A']);
  assert.deepEqual([r.putaran2.A, r.putaran2.B, r.pemenang, r.hasil], [910, 790, 'A', 'terpilih-2']);
});
test('MWA: suara yang belum ditentukan tidak dianggap abstain', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A']), kl('y', ['B']), kl('z')], orang: mwa({ menteri: 'z', anggota: { x: 10, y: 5, z: 2 } }) };
  const r = hitungMWA(s, ['A', 'B', 'C'], 'persen');
  assert.equal(r.hasil, 'belum');
  assert.equal(r.belum, 595 + 130);
  assert.equal(r.pemenang, null);
});
test('MWA: seri untuk posisi dua besar dilaporkan', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A']), kl('y', ['B']), kl('z', ['C'])], orang: mwa({ menteri: 'x', menteriHadir: false, anggota: { x: 7, y: 5, z: 5 } }) };
  const r = hitungMWA(s, ['A', 'B', 'C'], 'persen');
  assert.deepEqual([r.total, r.hasil], [17, 'seri-1']);
  assert.deepEqual(r.seri.sort(), ['B', 'C']);
});
test('Hapus kandidat dan koalisi membersihkan semua rujukan', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A', 'B', 'C']), kl('y', ['B'], 'x')], orang: [{ ...sa(1, 'x')[0], pilihan: ['B', 'A', null] }], finalis: ['A', 'B', 'C'] };
  const t = hapusKandidat(s, 'B');
  assert.deepEqual([t.koalisi[0].pilihan, t.orang[0].pilihan, t.finalis], [['A', null, 'C'], [null, 'A', null], null]);
  const u = hapusKoalisi(s, 'x');
  assert.deepEqual([u.koalisi.length, u.koalisi[0].ikut, u.orang[0].koalisi], [1, null, null]);
});
test('Skenario pulih persis dan tidak membawa profil', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A'])], orang: [{ ...sa(1, 'x')[0], foto: 'data:', riwayat: [1] }], finalis: null, caraBobot: 'persen' };
  const sk = ambilSkenario(s);
  assert.ok(!JSON.stringify(sk).includes('riwayat') && !JSON.stringify(sk).includes('foto'));
  const u = terapkanSkenario({ ...s, koalisi: [], orang: [{ ...s.orang[0], koalisi: null }] }, sk);
  assert.equal(u.orang[0].koalisi, 'x');
  assert.deepEqual(u.orang[0].riwayat, [1]);
});
test('Uji gabungan menghitung setiap pasangan tanpa mengubah data asal', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A']), kl('y', ['B'])], orang: [...sa(3, 'x'), ...sa(3, 'y'), ...mwa({ menteri: 'y', anggota: { x: 8, y: 9 } })], finalis: null, caraBobot: 'persen' };
  const salin = JSON.stringify(s);
  const g = ujiGabungan(s, 'A');
  assert.equal(g.length, 2);
  assert.equal(g.find((r) => r.dari === 'y' && r.ke === 'x').suaraSA, 6);
  assert.equal(JSON.stringify(s), salin);
});
test('Uji gabungan memasukkan kelompok yang belum berkoalisi, tanpa menarik Rektor', () => {
  const s = { kandidat: K, koalisi: [kl('x', ['A'])], orang: [...sa(3, 'x'), ...sa(4, null)], finalis: null, caraBobot: 'persen' };
  const g = ujiGabungan(s, 'A');
  assert.deepEqual([g.length, g[0].dari, g[0].suaraSA], [1, null, 7]);
});
test('Era rektor dihitung dari tahun jabatan', () => {
  const era = [{ nama: 'R1', mulai: '2012', selesai: '2014' }, { nama: 'R2', mulai: '2014', selesai: '2017' }, { nama: 'R3', mulai: '2017', selesai: 'kini' }];
  assert.deepEqual(eraRektor(era, { mulai: '2015', selesai: '2018' }), ['R2', 'R3']);
  assert.deepEqual(eraRektor(era, { mulai: '2014', selesai: '' }), ['R2']);
  assert.deepEqual(eraRektor(era, { mulai: '2012', selesai: '2014' }), ['R1']);
  assert.deepEqual(eraRektor(era, { mulai: '', selesai: '' }), []);
});

// ---- Kampus, putar penghitungan, dan prioritas suara
import { kelompokUnit, pindahUnit, bukaSuara, jumlahkan, prioritas, gabungkan, sampai } from './mesin.js';
import { TEMPAT } from './tempat.js';
import { readFileSync } from 'node:fs';
const kampus = () => ({
  kandidat: ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id })), koalisi: [{ id: 'x', pilihan: ['a', 'b', null] }, { id: 'y', pilihan: ['c', 'd', 'e'] }], finalis: null,
  orang: [['1', 'U', 'x'], ['2', 'U', 'x'], ['3', 'U', 'y'], ['4', 'V', 'x'], ['5', 'V', 'y'], ['6', 'W', 'x'], ['7', 'W', null], ['8', 'Z', null], ['9', 'Z', null], ['10', 'Z', 'y']].map(([id, unit, koalisi]) => ({ id, unit, koalisi, lembaga: 'SA' }))
    .concat([{ id: 'm', lembaga: 'MWA', unit: 'P', peran: 'menteri', koalisi: 'y' }, { id: 'r', lembaga: 'MWA', unit: 'P', peran: 'rektor' }, { id: 'n', lembaga: 'MWA', unit: 'P', koalisi: 'x' }, { id: 'o', lembaga: 'MWA', unit: 'P', koalisi: null }]),
});
test('gedung unit mengikuti koalisi terbanyak, seri antarkoalisi tidak ditebak', () => {
  const u = Object.fromEntries(kelompokUnit(kampus()).map((x) => [x.unit, x]));
  assert.deepEqual([u.U.kelompok, u.U.seri, u.U.terbelah], ['x', false, true]);
  assert.deepEqual([u.V.kelompok, u.V.seri], [null, true]);
  assert.deepEqual([u.W.kelompok, u.W.seri], ['x', false]); // satu koalisi seimbang dengan yang belum pasti
  assert.deepEqual([u.Z.kelompok, u.Z.seri], [null, false]); // yang belum pasti lebih banyak
  assert.equal(Object.values(u).reduce((a, x) => a + x.orang.length, 0), 10);
});
test('memindahkan gedung hanya mengubah anggota Senat unit itu', () => {
  const s = kampus(), t = pindahUnit(s, 'V', 'y');
  assert.deepEqual(t.orang.filter((o) => o.unit === 'V').map((o) => o.koalisi), ['y', 'y']);
  assert.deepEqual(t.orang.filter((o) => o.unit !== 'V'), s.orang.filter((o) => o.unit !== 'V'));
  assert.equal(s.orang[3].koalisi, 'x');
  assert.equal(pindahUnit(s, 'V', null).orang[3].koalisi, null);
});
test('putar penghitungan berakhir tepat pada hasil hitungan', () => {
  const s = kampus(); s.orang[0].hadir = false; const sa = hitungSA(s), b = bukaSuara(s, 'SA');
  assert.equal(b.length, 9); for (const k of sa.kandidat) assert.equal(jumlahkan(b, b.length)[k.id] ?? 0, k.suara);
  assert.deepEqual(jumlahkan(b, 0), {});
  const f = ['a', 'c', 'd'], m = hitungMWA(s, f), p = bukaSuara(s, 'MWA', f), t = jumlahkan(p, 99);
  for (const k of f) assert.equal(t[k] ?? 0, m.putaran1[k]);
  assert.ok(!p.some((x) => x.id === 'r')); assert.deepEqual(p.find((x) => x.id === 'o').tambah, []);
});
test('prioritas suara membagi setiap anggota tepat sekali dan menghitung dampak paket', () => {
  const s = kampus(), p = prioritas(s, 'a'), sa = hitungSA(s);
  for (const u of p.unit) assert.equal(u.dukung + u.terbuka + u.penuh, u.hadir);
  assert.equal(p.unit.reduce((n, u) => n + u.dukung, 0), sa.kandidat.find((k) => k.id === 'a').suara);
  const y = p.koalisi.find((k) => k.id === 'y'); assert.equal(y.sudah, false); assert.equal(y.tambah, 3);
  assert.equal(p.koalisi.find((k) => k.id === 'x').sudah, true);
  assert.equal(p.mwa.find((o) => o.id === 'n').status, 'dukung'); assert.equal(p.mwa.find((o) => o.id === 'm').status, 'lain'); assert.equal(p.mwa.find((o) => o.id === 'o').status, 'terbuka');
  assert.ok(!p.mwa.some((o) => o.id === 'r'));
  assert.ok(Math.abs(p.mwa.reduce((n, o) => n + o.persen, 0) - 100) < 1e-9);
});

const isian = () => ({ kandidat: [{ id: 'a', nama: 'Calon A', orangId: 'sa02', aktif: true, riwayat: [] }], koalisi: [kl('x', ['a']), kl('y')], finalis: null, skenario: [], orang: [
  { id: 'sa01', lembaga: 'SA', nama: 'Satu', unit: 'Fak 1', koalisi: 'x', pilihan: null, hadir: true, riwayat: [] }, { id: 'sa02', lembaga: 'SA', nama: 'Dua', unit: 'Fak 1', koalisi: 'x', pilihan: null, hadir: true, riwayat: [{ jabatan: 'Dekan' }] },
  { id: 'sa07', lembaga: 'SA', nama: 'Tujuh', unit: 'Fak 2', koalisi: 'y', pilihan: null, hadir: true, riwayat: [] }, { id: 'mwa01', lembaga: 'MWA', nama: 'M', unit: 'Fak 1', koalisi: null, pilihan: null, hadir: true, riwayat: [] }] });
test('menambah anggota memberi nomor baru dan langsung ikut dihitung', () => {
  const s = isian(), t = tambahOrang(s, { lembaga: 'SA', nama: 'Baru', unit: 'Fak 2', koalisi: 'x' }), o = t.orang.find((x) => x.id === 'sa08');
  assert.equal(t.orang.indexOf(o), 3); assert.equal(o.koalisi, 'x'); assert.equal(hitungSA(t).anggota, 4); assert.equal(hitungSA(t).kandidat[0].suara, 3); assert.equal(s.orang.length, 4);
  assert.equal(kelompokUnit(t).find((u) => u.unit === 'Fak 2').orang.length, 2);
});
test('mengubah data anggota hanya menerima kolom yang dikenal dan memindahkan delegasinya', () => {
  const s = isian(), t = ubahOrang(s, 'sa01', { unit: 'Fak 2', nama: 'Satu B', id: 'curang', lembaga: 'MWA' }), o = t.orang.find((x) => x.id === 'sa01');
  assert.equal(o.unit, 'Fak 2'); assert.equal(o.nama, 'Satu B'); assert.equal(o.lembaga, 'SA'); assert.equal(s.orang[0].unit, 'Fak 1');
  assert.deepEqual(kelompokUnit(t).map((u) => [u.unit, u.orang.length]).sort(), [['Fak 1', 1], ['Fak 2', 2]]);
});
test('menghapus anggota yang juga calon tidak menghapus calon maupun riwayatnya', () => {
  const t = hapusOrang(isian(), 'sa02'); assert.equal(t.orang.length, 3); assert.equal(t.kandidat.length, 1); assert.deepEqual(t.kandidat[0].riwayat, [{ jabatan: 'Dekan' }]);
});
test('mengganti nama fakultas berlaku untuk anggota Senat unit itu dan tetap menunjuk gedung yang sama', () => {
  const t = gantiNamaUnit(isian(), 'Fak 1', 'Fakultas Satu', 'gedung1'); assert.equal(t.orang.filter((o) => o.unit === 'Fakultas Satu').length, 2); assert.equal(t.orang.find((o) => o.id === 'mwa01').unit, 'Fak 1'); assert.equal(t.petaUnit['Fakultas Satu'], 'gedung1');
});
test('rapikan melepas koalisi yang sudah tidak ada', () => { const s = isian(); s.orang[0].koalisi = 'hilang'; assert.equal(rapikan(s).orang[0].koalisi, null); assert.equal(rapikan(s).orang[1].koalisi, 'x'); });
test('urutan duduk menurut koalisi mengumpulkan fakultas sekoalisi, dan bergeser saat fakultas pindah', () => {
  const o = (id, unit, koalisi) => ({ id, lembaga: 'SA', unit, koalisi }), s = { koalisi: [kl('x'), kl('y')], orang: [o('1', 'P', 'y'), o('2', 'Q', 'x'), o('3', 'R', null), o('4', 'T', 'x')] };
  assert.deepEqual(urutDelegasi(s, 'koalisi').map((u) => u.unit), ['Q', 'T', 'P', 'R']); assert.deepEqual(urutDelegasi(s, 'tetap').map((u) => u.unit), ['P', 'Q', 'R', 'T']);
  assert.deepEqual(urutDelegasi(pindahUnit(s, 'R', 'x'), 'koalisi').map((u) => u.unit), ['Q', 'R', 'T', 'P']);
  const g = { ...s, koalisi: [kl('x'), kl('y'), kl('z', [], 'x')], orang: [...s.orang, o('5', 'U', 'z')] }; assert.deepEqual(urutDelegasi(g, 'koalisi').map((u) => u.unit), ['Q', 'T', 'U', 'P', 'R']); // yang bergabung duduk bersebelahan
});
test('kursi Senat: setiap delegasi satu blok utuh, tidak ada kursi yang bertumpuk', () => {
  for (const n of [[6, 4, 5, 5, 4, 4, 4, 5, 4, 4, 4, 5, 4, 5, 5, 4, 4, 5, 4, 3, 1, 1], Array(30).fill(4), [1], [9, 1, 12, 2], []]) {
    const d = susunDelegasi(n); assert.deepEqual(d.map((x) => x.kursi.length), n); const k = d.flatMap((x) => x.kursi);
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) assert.ok(Math.hypot(k[i].x - k[j].x, k[i].z - k[j].z) > 0.5, `kursi ${i} dan ${j}`);
    for (const x of d) { assert.ok(new Set(x.kursi.map((q) => q.arah)).size <= 1); for (const q of x.kursi) assert.ok(q.z >= SENAT.z0 && Math.abs(q.x) < SENAT.x + 4); }
  }
});
test('nama calon ikut berubah bersama nama anggotanya, dan nomor anggota yang dihapus tidak dipakai lagi', () => {
  const s = isian(); s.kandidat[0].nama = 'Dua'; assert.equal(ubahOrang(s, 'sa02', { nama: 'Dua Baru' }).kandidat[0].nama, 'Dua Baru');
  const t = tambahOrang(hapusOrang(s, 'sa07'), { lembaga: 'SA', nama: 'Baru', unit: 'Fak 2' }); assert.equal(t.orang.find((o) => o.nama === 'Baru').id, 'sa08');
});
test('catatan unit ikut pindah saat namanya diganti', () => { const t = gantiNamaUnit({ ...isian(), infoUnit: { 'Fak 1': 'dekan baru' } }, 'Fak 1', 'Fak Satu', ''); assert.deepEqual(t.infoUnit, { 'Fak Satu': 'dekan baru' }); assert.equal(t.petaUnit['Fak Satu'], ''); });
test('MWA duduk per kategori: Menteri di tengah, Rektor terpisah, unsur baru tetap kebagian kursi', () => {
  const O = (unit, n, x = {}) => Array.from({ length: n }, (_, i) => ({ id: `${unit}${i}${x.peran ?? ''}${x.jabatan ?? ''}`, lembaga: 'MWA', unit, ...x }));
  const s = { orang: [...O('Dosen guru besar', 3), ...O('Dosen non guru besar', 3), ...O('Tokoh masyarakat', 6), ...O('Alumni', 2), ...O('Mahasiswa', 1), ...O('Tenaga kependidikan', 1), ...O('Ex-officio', 1, { peran: 'menteri' }), ...O('Ex-officio', 1, { jabatan: 'Gubernur DIY' }), ...O('Ex-officio', 1, { peran: 'rektor' })] };
  const k = kelompokMWA(s); assert.deepEqual(k.map((x) => [x.nama, x.sisi, x.orang.length]), [['Guru Besar', 0, 3], ['Non Guru Besar', 0, 3], ['Alumni', 1, 2], ['Gubernur DIY', 1, 1], ['Menteri', 1, 1], ['Rektor', 1, 1], ['Mahasiswa', 1, 1], ['Tenaga Kependidikan', 1, 1], ['Tokoh Masyarakat', 2, 6]]);
  const d = susunMWA(k); assert.ok(Math.abs(d[4].kursi[0].x) < 0.01); // Menteri tepat di tengah
  for (const extra of [0, 1, 9]) { const t = { orang: [...s.orang, ...O('Unsur baru', extra)] }, q = susunMWA(kelompokMWA(t)).flatMap((x) => x.kursi); assert.equal(q.length, 19 + extra); for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) assert.ok(Math.hypot(q[i].x - q[j].x, q[i].z - q[j].z) > 0.45); }
  assert.deepEqual(susunMWA(kelompokMWA({ orang: [] })), []);
});

// ---- Temuan tinjauan
test('membuka skenario lama tidak meninggalkan koalisi yang sudah tidak ada, dan profil calon terbaru tidak mundur', () => {
  const s = isian(), sk = ambilSkenario(s);
  const kini = { ...s, koalisi: [...s.koalisi, kl('baru')], kandidat: s.kandidat.map((k) => ({ ...k, jabatan: 'Terbaru', aktif: false })), orang: [...s.orang, { id: 'sa50', lembaga: 'SA', unit: 'Fak 9', koalisi: 'baru', pilihan: null, hadir: true }] };
  const t = terapkanSkenario(kini, sk); assert.equal(t.orang.find((o) => o.id === 'sa50').koalisi, null); assert.doesNotThrow(() => urutDelegasi(t, 'koalisi'));
  assert.equal(t.kandidat[0].jabatan, 'Terbaru'); assert.notEqual(t.kandidat[0].aktif, false);
});
test('gabungan mengikuti rantai: tujuan tetap ikut induknya, dan rantai tidak pernah berputar', () => {
  const o = (id, koalisi) => ({ id, lembaga: 'SA', unit: id, koalisi, pilihan: null, hadir: true }), s = { kandidat: ['p', 'q', 'r', 't'].map((id) => ({ id })), koalisi: [kl('a'), kl('b', [], 'c'), kl('c', ['p'])], orang: [o('1', 'a'), o('2', 'b'), o('3', 'c')] };
  const t = gabungkan(s, 'a', 'b'); assert.equal(hitungSA(t).kandidat.find((k) => k.id === 'p').suara, 3);
  assert.equal(sampai({ koalisi: [kl('a', [], 'b'), kl('b', [], 'c'), kl('c')] }, 'a', 'c'), true); assert.equal(sampai(s, 'c', 'b'), false);
  const u = gabungkan({ ...s, koalisi: [kl('a', [], 'b'), kl('b', [], 'c'), kl('c', ['p'])] }, 'c', 'a'); assert.equal(sampai(u, 'c', 'c'), false); // C ikut A, A berhenti ikut
});
test('anggota berkoalisi bisa ditandai belum menentukan pilihan', () => {
  const s = { kandidat: [{ id: 'p' }], koalisi: [kl('a', ['p'])], orang: [{ id: '1', lembaga: 'SA', unit: 'U', koalisi: 'a', pilihan: [null, null, null], kosong: true, hadir: true }] };
  assert.deepEqual(pilihanOrang(s, s.orang[0]), { pilihan: [null, null, null], sumber: 'pribadi' }); assert.equal(hitungSA(s).belumMemilih, 1); assert.equal(ambilSkenario(s).anggota['1'].kosong, true);
  const lama = ambilSkenario(s); delete lama.anggota['1'].kosong; assert.equal(terapkanSkenario(s, lama).orang[0].kosong, false);
});
test('nomor anggota baru melewati nomor yang fotonya masih tersimpan', () => { const t = tambahOrang(isian(), { lembaga: 'SA', nama: 'Baru', unit: 'Fak 2' }, ['sa30', 'mwa40']); assert.equal(t.orang.find((o) => o.nama === 'Baru').id, 'sa31'); assert.equal(t.idLama, undefined); });
test('menghapus anggota menyerahkan data terbarunya ke calon', () => { const s = isian(); Object.assign(s.orang.find((o) => o.id === 'sa02'), { jabatan: 'Dekan', catatan: 'c', fakultas: 'F baru' }); s.kandidat[0].fakultas = 'F lama'; const k = hapusOrang(s, 'sa02').kandidat[0]; assert.deepEqual([k.jabatan, k.catatan, k.fakultas], ['Dekan', 'c', 'F baru']); });
test('daftar tempat untuk pencarian sama dengan tempat yang digambar', () => { const t = readFileSync(new URL('./ikon.js', import.meta.url), 'utf8'), a = [...t.matchAll(/(?:T\(|kunci: )'([a-z]+)'(?:, nama:|,) ?'([^']+)'/g)].map((x) => x[1]).sort(); assert.deepEqual(TEMPAT.map((x) => x[0]).sort(), a); });

// ---- Tampilan per calon
const suaraContoh = () => ({ kandidat: K, koalisi: [kl('x', ['A', 'B', 'C']), kl('y')], finalis: ['A', 'B', 'C'], orang: [...sa(4, 'x'), ...sa(2, 'y'), ...mwa({ menteri: 'x', anggota: { x: 2, y: 1 } })] });
test('per calon: setiap anggota ada di tepat satu kelompok, sesuai urutan pilihannya', () => {
  const s = suaraContoh(); s.orang[0].pilihan = ['B', null, 'A'];
  const g = (l, n) => Object.fromEntries(kelompokSuara(s, l, n).map((x) => [x.id ?? '-', x.orang.length]));
  assert.deepEqual(g('SA', 0), { A: 3, B: 1, C: 0, D: 0, E: 0, '-': 2 }); assert.deepEqual(g('SA', 1), { A: 0, B: 3, C: 0, D: 0, E: 0, '-': 3 }); assert.deepEqual(g('SA', 2), { A: 1, B: 0, C: 3, D: 0, E: 0, '-': 2 });
  assert.deepEqual(g('MWA', 0), { A: 3, B: 0, C: 0, '-': 1, rektor: 1 }); // hanya tiga nama yang dipilih di MWA, Rektor di tempat sendiri
});
test('per calon: memindahkan anggota mengubah pilihannya, tidak pernah dobel, dan bisa dikosongkan', () => {
  const s = suaraContoh(), id = s.orang[0].id, p = (t, i = id) => pilihanOrang(t, t.orang.find((o) => o.id === i)).pilihan;
  let t = pindahSuara(s, id, 'D', 0); assert.deepEqual(p(t), ['D', 'B', 'C']); assert.deepEqual(p(s), ['A', 'B', 'C']); // data lama tidak ikut berubah
  t = pindahSuara(s, id, 'B', 0); assert.deepEqual(p(t), ['B', 'A', 'C']); t = pindahSuara(s, id, null, 0); assert.deepEqual(p(t), [null, 'B', 'C']);
  for (let i = 0; i < 3; i++) t = pindahSuara(t, id, null, i); assert.deepEqual(p(t), [null, null, null]); assert.ok(kelompokSuara(t, 'SA', 0).at(-1).orang.includes(id));
});
test('per calon di MWA: pilihan yang masuk tiga nama yang dihitung, dan Rektor tidak bisa diberi suara', () => {
  const s = suaraContoh(); s.finalis = ['B', 'C']; const di = (t, i) => kelompokSuara(t, 'MWA', 0).find((g) => g.orang.includes(i)).id; assert.equal(di(s, 'mx0'), 'B');
  assert.equal(di(pindahSuara(s, 'mx0', 'C', 0), 'mx0'), 'C'); assert.equal(di(pindahSuara(s, 'mx0', null, 0), 'mx0'), null); assert.equal(pindahSuara(s, 'mr', 'B', 0), s);
});
test('tempat per calon: tidak ada anggota atau pelataran yang bertumpuk, juga saat kosong', () => {
  for (const n of [[34, 6, 0, 0, 0, 0, 0, 50], [90, 0, 0, 0], [0, 0, 1], [18, 1], [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 2, 1], [0]]) {
    for (const [rasio, lega] of [[2], [3.5], [4, true]]) { const z = susunSuara(n, rasio, lega); assert.deepEqual(z.map((q) => q.orang.length), n); const k = z.flatMap((q) => q.orang);
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) assert.ok(Math.hypot(k[i].x - k[j].x, k[i].z - k[j].z) > 0.8);
    for (let i = 0; i < z.length; i++) { for (const o of z[i].orang) assert.ok(Math.abs(o.x - z[i].x) < z[i].l / 2 - 0.4 && Math.abs(o.z - z[i].z) < z[i].d / 2 - 0.4); for (let j = i + 1; j < z.length; j++) assert.ok(Math.abs(z[i].x - z[j].x) >= (z[i].l + z[j].l) / 2 + 0.5 || Math.abs(z[i].z - z[j].z) >= (z[i].d + z[j].d) / 2 + 0.5); } }
  } assert.deepEqual(susunSuara([]), []);
});
test('melepas orang di calon yang sama tidak memutusnya dari paket koalisi', () => {
  const s = suaraContoh(); for (const l of ['SA', 'MWA']) for (const n of [0, 1, 2]) for (const g of kelompokSuara(s, l, n)) for (const i of g.orang) assert.equal(pindahSuara(s, i, g.id === 'rektor' ? 'A' : g.id, n), s);
});
test('rupa avatar ikut disalin ke calon ketika anggotanya dihapus', () => {
  const s = suaraContoh(), o = s.orang.find((x) => x.lembaga === 'SA'); o.rupa = 'kerudung'; s.kandidat[0].orangId = o.id; assert.equal(hapusOrang(s, o.id).kandidat[0].rupa, 'kerudung');
});
