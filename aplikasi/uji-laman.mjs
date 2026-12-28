// Jalankan: node --test uji-laman.mjs   (hanya memakai data fiktif)
import test from 'node:test';
import assert from 'node:assert/strict';
import { hitungSA, hitungMWA, finalisDipakai, ujiGabungan, gabungkan, ringkas, ambilSkenario } from './mesin.js';
import { lamanUji, alirSuara, tataAlir, ujiSah, gabunganTerbaik, warnaBeda } from './laman-uji.js';

const h = (t) => String(t ?? '').replace(/[&<>"']/g, (x) => `&#${x.charCodeAt(0)};`), ang = (x) => x.toLocaleString('id-ID'), psn = (x, d = 1) => x.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
const W = ['#0e7490', '#a3c614', '#6d2e7c', '#8a5a2b', '#1e3a8a', '#d946ef', '#4d5d0a', '#22b8cf', '#be123c', '#16a34a', '#f9a8d4', '#ea7a0c'], K = ['#e4572e', '#2f6fed', '#f2a81d', '#8b5cf6', '#1fa97a', '#ec4899', '#7c2d12', '#84cc16', '#1e3a8a', '#0891b2'];
export const konteks = (S, T = {}) => {
  const calon = (id) => S.kandidat.find((k) => k.id === id), kol = (id) => S.koalisi.find((k) => k.id === id), t = { mode: 'SA', samar: false, uji: null, ujiTabel: true, ...T };
  const namaO = (o) => (t.samar ? `Calon ${S.kandidat.indexOf(o) + 1}` : o.nama), wc = (id) => W[S.kandidat.findIndex((k) => k.id === id)] ?? '#94a3b8';
  return { S, T: t, h, ang, psn, calon, kol, namaO, wc, wk: (id) => K[S.koalisi.findIndex((k) => k.id === id)] ?? '#94a3b8', ABU: '#94a3b8', lencana: (k) => `<span class="lencana" style="--c:${wc(k.id)}">${h(namaO(k).slice(0, 2))}</span>`,
    utama: () => S.kandidat.find((k) => k.utama && k.aktif !== false) ?? S.kandidat.find((k) => k.aktif !== false),
    hasilMWA: (r) => (r.pemenang ? `${namaO(calon(r.pemenang))} terpilih` : { belum: 'Belum pasti', 'seri-1': 'Seri, diulang', 'seri-2': 'Seri di putaran 2' }[r.hasil] ?? 'Belum ada') };
};
/** Data fiktif: nk koalisi, nc calon. `acak` tetap supaya hasil uji selalu sama. */
export const buat = (nk = 5, nc = 6, { sa = 90, mwa = 19, kosong = false, bebas = 8 } = {}) => {
  let b = 7; const acak = (n) => (b = (b * 48271) % 2147483647) % n, id = (i) => (i < nc ? `c${i}` : null);
  const kandidat = Array.from({ length: nc }, (_, i) => ({ id: `c${i}`, nama: `Calon Contoh ${i + 1}`, aktif: true, utama: i === 0 })), koalisi = Array.from({ length: nk }, (_, i) => ({ id: `k${i}`, nama: `Koalisi ${i + 1}`, ikut: null, pilihan: kosong ? [] : [id((i * 2) % nc), id((i * 2 + 1) % nc), i % 3 ? id((i + 4) % nc) : null] }));
  const o = (lembaga, i, n) => ({ id: `${lembaga}${i}`, lembaga, unit: `Unit ${i % 9}`, nama: `Anggota ${i}`, jabatan: 'Anggota', hadir: i % 17 !== 5, peran: lembaga === 'MWA' ? [null, 'menteri', 'rektor'][i] ?? null : null, koalisi: nk && i >= bebas * (n / 90) ? `k${acak(nk)}` : null, pilihan: !kosong && i % 11 === 3 ? [id(acak(nc)), null, null] : null });
  return { orang: [...Array.from({ length: sa }, (_, i) => o('SA', i, sa)), ...Array.from({ length: mwa }, (_, i) => o('MWA', i, mwa))], koalisi, kandidat, skenario: [], caraBobot: 'persen' };
};
const HAMPA = new Set(['img', 'path', 'br', 'input', 'hr']);
export function periksa(html) {
  assert.doesNotMatch(html, /NaN|undefined|Infinity|\[object|—/); const t = [];
  for (const [, tutup, n, isi] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)((?:"[^"]*"|[^">])*)>/g)) { if (tutup) assert.equal(t.pop(), n); else if (!HAMPA.has(n) || (n === 'path' && !isi.endsWith('/'))) t.push(n); }
  assert.deepEqual(t, []); const f = [...html.matchAll(/data-f="([^"]*)"/g)].map((x) => x[1]); assert.equal(new Set(f).size, f.length, 'data-f harus unik'); return html;
}
const jml = (a) => a.reduce((t, x) => t + x, 0);

test('pita Senat sama dengan hitungSA dan berjumlah tiga kali anggota hadir', () => {
  for (const S of [buat(), buat(10, 12), buat(1, 4), buat(5, 6, { kosong: true }), buat(0, 5)]) for (const s of [S, ...(S.koalisi.length > 1 ? [gabungkan(S, 'k1', 'k0'), gabungkan(S, null, 'k1')] : [])]) {
    const a = alirSuara(s, { asal: S }), sa = hitungSA(s);
    for (const k of sa.kandidat) assert.equal(jml(a.pita.filter((p) => p.ke === k.id).map((p) => p.nilai)), k.suara);
    assert.equal(jml(a.pita.filter((p) => p.ke === null).map((p) => p.nilai)), sa.sisa);
    assert.equal(jml(a.pita.map((p) => p.nilai)), 3 * sa.hadir); assert.equal(a.total, 3 * sa.hadir); assert.equal(jml(a.kiri.map((n) => n.orang)), sa.hadir);
    for (const n of a.kiri) assert.equal(jml(a.pita.filter((p) => p.dari === n.id).map((p) => p.nilai)), n.nilai);
  }
});
test('pita MWA sama dengan bobot putaran 1', () => {
  for (const s of [buat(), gabungkan(buat(), 'k2', 'k0'), buat(3, 2)]) {
    const a = alirSuara(s, { mode: 'MWA' }), m = hitungMWA(s, finalisDipakai(s).finalis);
    for (const [id, n] of Object.entries(m.putaran1)) assert.equal(jml(a.pita.filter((p) => p.ke === id).map((p) => p.nilai)), n);
    assert.equal(jml(a.pita.filter((p) => p.ke === null).map((p) => p.nilai)), m.belum); assert.equal(jml(a.kiri.map((n) => n.nilai)), m.total);
  }
});
test('label aliran tidak bertumpuk dan pita menempel pada simpulnya', () => {
  for (const S of [buat(), buat(10, 12), buat(2, 3)]) for (const mode of ['SA', 'MWA']) {
    const t = tataAlir(alirSuara(gabungkan(S, 'k1', 'k0'), { mode, asal: S }));
    for (const [a, min] of [[t.kiri, 54], [t.kanan, 64]]) a.forEach((n, i) => { assert.ok(n.tinggiSlot >= min && n.slot >= -1e-6 && n.slot + n.tinggiSlot <= t.H + 1e-6); if (i) assert.ok(n.slot >= a[i - 1].slot + a[i - 1].tinggiSlot - 1e-6); });
    for (const [a, q, y] of [[t.kiri, 'dari', 'y0'], [t.kanan, 'ke', 'y1']]) for (const n of a) for (const p of t.pita.filter((x) => x[q] === n.id)) assert.ok(p[y] >= n.atas - 1e-6 && p[y] + p.tebal <= n.atas + n.tinggi + 1e-6);
    assert.ok(t.blok.find((b) => b.id === 'k0').gabung);
  }
});
test('angka di kotak dan peringkat sama dengan ujiGabungan', () => {
  const S = buat(), html = periksa(lamanUji(konteks(S))), g = ujiGabungan(S, 'c0'), k = ringkas(S, 'c0').suaraSA; let n = 0;
  for (const x of g) { const m = html.match(new RegExp(`data-f="uji-m-${x.dari ?? ''}-${x.ke}"[^>]*title="[^"]*menjadi (\\d+) suara[^"]*"[^>]*><b>([^<]*)</b>`)); assert.equal(+m[1], x.suaraSA); assert.equal(+m[2].replace('−', '-'), x.suaraSA - k); assert.ok(html.includes(`data-a="gabung" data-i="${x.dari ?? ''}" data-n="${x.ke}"`)); n++; }
  assert.equal(n, (html.match(/data-f="uji-m-/g) ?? []).length);
});
test('pasangan yang sudah tidak ada atau tidak mungkin diabaikan', () => {
  const S = buat(), g = ujiGabungan(S, 'c0'), biasa = lamanUji(konteks(S));
  for (const uji of [{ dari: 'hilang', ke: 'k0' }, { dari: 'k0', ke: 'hilang' }, { dari: 'k0', ke: 'k0' }, { dari: 'k0', ke: null }, {}]) { assert.equal(ujiSah(uji, g), null); assert.equal(lamanUji(konteks(S, { uji })), biasa); }
  assert.equal(ujiSah({ dari: '', ke: 'k0' }, g).dari, null);
});
test('gabungan terbaik mendahulukan yang membuat calon terpilih', () => {
  const x = { suaraSA: 40, persenMWA: 60, lolos: true, pemenang: 'a' }, y = { suaraSA: 50, persenMWA: 30, lolos: true, pemenang: null };
  assert.equal(gabunganTerbaik([y, x], y, 'a'), x); assert.equal(gabunganTerbaik([y], x, 'a'), null); assert.equal(gabunganTerbaik([], x, 'a'), null); assert.equal(gabunganTerbaik([{ ...y }], y, 'a'), null);
});
test('keadaan khusus tetap tergambar utuh', () => {
  const seri = buat(2, 4, { sa: 10 }); seri.orang.forEach((o, i) => { o.koalisi = `k${i % 2}`; o.pilihan = null; o.hadir = true; }); seri.koalisi[0].pilihan = ['c0', 'c1', 'c2']; seri.koalisi[1].pilihan = ['c0', 'c1', 'c3'];
  const absen = buat(); absen.orang.forEach((o) => { o.hadir = false; }); const manual = { ...buat(), finalis: ['c3', 'c4'] }, rantai = buat(); rantai.koalisi[1].ikut = 'k0'; rantai.koalisi[2].ikut = 'k1';
  const jahat = buat(3, 5); jahat.kandidat[0].nama = '<img src=x onerror="a()">'; jahat.koalisi.forEach((k, i) => { k.nama = `<b>"Koalisi' ${i}</b> & kawan yang namanya panjang sekali sampai tidak muat`; }); jahat.skenario = [{ nama: '<script>"x"</script>', isi: ambilSkenario(jahat) }];
  const lama = buat(); lama.skenario = [{ nama: 'Lama', isi: { ...ambilSkenario(lama), kandidat: lama.kandidat.slice(1) } }, { nama: 'Sama', isi: ambilSkenario(lama) }];
  const tanpa = { ...buat(), kandidat: [] };
  for (const [n, S] of Object.entries({ seri, absen, manual, rantai, jahat, lama, tanpa, takAdaKoalisi: buat(0, 5), satu: buat(1, 5), satuTanpaBebas: buat(1, 5, { bebas: 0 }), sepuluh: buat(10, 12), hampa: buat(5, 6, { kosong: true }), dua: buat(3, 2), satuCalon: buat(3, 1), nol: buat(3, 5, { sa: 0, mwa: 0 }) }))
    for (const mode of ['SA', 'MWA']) for (const uji of [null, { dari: 'k1', ke: 'k0' }, { dari: null, ke: 'k0' }]) for (const samar of [false, true]) try { const x = periksa(lamanUji(konteks(S, { mode, uji, samar }))); assert.doesNotMatch(x, /<script|<img|onerror="|<b>&#34;Koalisi|<b>"/); if (n === 'tanpa') assert.match(x, /Tambahkan calon dulu\./); } catch (e) { e.message = `${n} ${mode} ${JSON.stringify(uji)}: ${e.message}`; throw e; }
  assert.match(lamanUji(konteks(seri)), /Seri di batas/); assert.match(lamanUji(konteks(lama)), /tidak dihitung dalam skenario ini/);
});
test('warna kotak: abu-abu di tengah, biru naik, merah turun', () => { assert.equal(warnaBeda(0, 9), '#eef1f3'); assert.equal(warnaBeda(9, 9), '#6fb3ca'); assert.equal(warnaBeda(-9, 9), '#e58f7c'); assert.equal(warnaBeda(1, 9), '#e3f0f5'); });
test('cepat untuk 109 orang dan 5 koalisi', () => { const S = buat(), A = konteks(S, { uji: { dari: 'k1', ke: 'k0' } }); for (let i = 0; i < 5; i++) lamanUji(A); let cepat = 1e9; for (let i = 0; i < 9; i++) { const m = performance.now(); lamanUji(A); cepat = Math.min(cepat, performance.now() - m); } assert.ok(cepat < 60, `${cepat} ms`); });
test('bagan alur memberi tahu bila susunan tiga nama berubah', () => {
  let ada = 0; for (const nk of [3, 4, 5]) for (const nc of [4, 5, 6]) { const S = buat(nk, nc, { bebas: 0 }); for (const x of ujiGabungan(S, 'c0')) { const f = (s) => [...finalisDipakai(s).finalis].sort().join(), beda = f(S) !== f(gabungkan(S, x.dari, x.ke)), html = lamanUji(konteks(S, { uji: { dari: x.dari, ke: x.ke } })), l = html.split('uk-alur')[1].split('<li')[3]; assert.equal(/Tidak berubah/.test(l) && beda, false); if (/Susunan namanya berubah/.test(l)) { ada++; assert.ok(beda); } } } assert.ok(ada > 0);
});
