import { hitungSA, hitungMWA, finalisDipakai, pilihanOrang, koalisiEfektif, gabungkan, ambilSkenario, terapkanSkenario, hapusKandidat, hapusKoalisi, eraRektor, kelompokUnit, pindahUnit, bukaSuara, jumlahkan, prioritas, tambahOrang, ubahOrang, hapusOrang, gantiNamaUnit, urutDelegasi, kelompokMWA, rapikan, sampai, kelompokSuara, pindahSuara, aturPilihan } from './mesin.js';
import { TEMPAT } from './tempat.js';
import { buatMesin } from './tiga.js';
import { buatRuang } from './ruang.js';
import { buatSuara } from './suara.js';
import { RUPA } from './avatar.js';
import { lamanAnggota } from './laman-anggota.js';
import { lamanUji } from './laman-uji.js';
import { buatKampus, bentukHolo, kunciUnit } from './kampus.js';

const $ = (q) => document.querySelector(q);
const h = (t) => String(t ?? '').replace(/[&<>"']/g, (x) => `&#${x.charCodeAt(0)};`);
const WC = ['#0e7490', '#a3c614', '#6d2e7c', '#8a5a2b', '#1e3a8a', '#d946ef', '#4d5d0a', '#22b8cf', '#be123c', '#16a34a', '#f9a8d4', '#ea7a0c'];
const WK = ['#e4572e', '#2f6fed', '#f2a81d', '#8b5cf6', '#1fa97a', '#ec4899', '#7c2d12', '#84cc16', '#1e3a8a', '#0891b2', '#86198f', '#365314'];
const ABU = '#94a3b8', NOMAKS = 12;
const ang = (x) => x.toLocaleString('id-ID'), psn = (x, d = 1) => x.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';

let S, mundur = [], waktu, FOTO = {};
const muatFoto = async () => { try { const r = await fetch('/api/foto'); if (r.ok) FOTO = await r.json(); } catch { /* tanpa foto, inisial tetap tampil */ } };
const T = { mode: 'SA', tab: 'ruang', tampil: 'duduk', urutan: 0, susunan: 'koalisi', lapang: false, alat: { jenis: 'profil', id: null }, samar: false, profil: null, pilih: new Set(), cari: '', unit: '', kol: '', tata: 'peta', warna: '', putar: null };

// ---- Nama tampilan
const GELAR = /^(prof|drs?|dra|ir|drg|drh|dr|apt|h|hj|k\.?h|phil|eng|ing|rer|nat|dr\.-ing|dr\.eng|dr\.rer\.nat|s\.?t|dr\.phil|rr)\.?$/i;
const pendek = (n) => { const a = String(n).split(',')[0].replace(/\(.*?\)/g, '').trim().split(/\s+/); while (a.length > 1 && (GELAR.test(a[0]) || /^(Dr|dr)\.-?(Ing|Eng|rer\.nat|phil)\.?$/i.test(a[0]))) a.shift(); return a.join(' '); };
const inisial = (n) => { const a = pendek(n).split(' ').filter((x) => /^[A-Za-z]/.test(x)); return ((a[0]?.[0] ?? '?') + (a.length > 1 ? a.at(-1)[0] : '')).toUpperCase(); };
const kode = (o) => (o.lembaga ? `${o.lembaga}-${o.id.replace(/\D/g, '')}` : `Calon ${S.kandidat.indexOf(o) + 1}`);
const namaO = (o) => (T.samar ? kode(o) : o.nama ? pendek(o.nama) : o.jabatan.replace(' (ex officio)', '').replace(/ Bidang.*/, (m) => m.split(',')[0]));
const iniO = (o) => (T.samar ? (o.lembaga ? o.id.replace(/\D/g, '') : String(S.kandidat.indexOf(o) + 1)) : o.nama ? inisial(o.nama) : 'WR');
const calon = (id) => S.kandidat.find((k) => k.id === id);
const kol = (id) => S.koalisi.find((k) => k.id === id);
const orang = (id) => S.orang.find((o) => o.id === id);
const wc = (id) => { const i = S.kandidat.findIndex((k) => k.id === id); return S.kandidat[i]?.warna ?? WC[i] ?? ABU; };
const wk = (id) => { const k = kol(id); return k ? (typeof k.warna === 'string' ? k.warna : WK[k.warna] ?? ABU) : ABU; };
const utama = () => S.kandidat.find((k) => k.utama && k.aktif !== false) ?? S.kandidat.find((k) => k.aktif !== false);
const idFoto = (o) => o.orangId ?? o.id; // tetap berlaku walau anggota yang menjadi calon sudah dihapus dari daftar
const urlFoto = (o) => { const id = idFoto(o); return FOTO[id] && !T.samar ? `/foto/${id}.webp?v=${FOTO[id].v}` : null; };
// Setiap unit punya satu kunci: gedungnya di peta, atau nama unit itu sendiri bila belum punya gedung
let KU = new Map(); const punya = (u) => Object.hasOwn(S.petaUnit ?? {}, u);
function hitungKunci() { KU = new Map(); const pakai = new Set(), un = kelompokUnit(S).map((u) => u.unit); for (const [ke, u] of [...un.filter(punya).map((u) => [S.petaUnit[u], u]), ...un.filter((u) => !punya(u)).map((u) => [kunciUnit(u), u])]) { const k = ke && !pakai.has(ke) ? ke : 'unit:' + u; pakai.add(k); KU.set(u, k); } }
const kU = (u) => KU.get(u) ?? 'unit:' + u, unitDari = (kunci) => kelompokUnit(S).find((u) => kU(u.unit) === kunci), gedungU = (kunci) => KD?.unit.find((x) => x.kunci === kunci);
const singkatU = (u) => { const d = !punya(u) && gedungU(kU(u)); if (d) return d.singkatan; const n = u.replace(/^(fakultas|sekolah|unsur)\s+/i, ''); return n.length > 16 ? n.slice(0, 15).trim() + '…' : n; };
const daftar = () => S.orang.filter((o) => o.lembaga === T.mode);

// ---- Simpan dan urungkan
function ubah(fn, pesan) {
  henti();
  const lama = JSON.stringify(S);
  const b = fn(S); if (b) S = b;
  mundur.push(lama); if (mundur.length > 40) mundur.shift();
  simpan(); hitungKunci(); if (pesan) kabar(pesan);
  // Tombol yang sedang ditekan tidak boleh diganti di tengah klik, dan Tab harus sempat pindah ke isian berikutnya
  if (ditekan) tunda = true; else if (mengetik) setTimeout(gambar); else gambar();
}
let ditekan = false, tunda = false, mengetik = false;
const lepasTekan = () => { ditekan = false; if (tunda) { tunda = false; setTimeout(gambar); } };
addEventListener('pointerdown', () => { ditekan = true; }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, lepasTekan, true);
addEventListener('pointermove', (e) => { if (ditekan && !e.buttons) lepasTekan(); }, true);
let REV = '', nomor = 0, tersimpan = 0, mengirim = false, bentrok = false;
function simpan() { nomor++; clearTimeout(waktu); if (bentrok) return kabarBentrok(); status('Menyimpan'); waktu = setTimeout(kirim, 350); }
async function kirim() {
  if (mengirim || bentrok) return; mengirim = true; const n = nomor; let r;
  try {
    r = await fetch('/api/data', { method: 'PUT', headers: { 'X-Revisi': REV }, body: JSON.stringify(S) }); if (r.status === 409) { bentrok = true; kabarBentrok(); return; } if (!r.ok) throw 0;
    REV = r.headers.get('X-Revisi') ?? REV; tersimpan = n; if (n === nomor) status('Tersimpan'); else { clearTimeout(waktu); waktu = setTimeout(kirim, 60); }
  } catch { if (!$('#simpan')?.classList.contains('gagal')) kabar('Perubahan belum tersimpan. Pastikan jendela server War Room masih terbuka. Aplikasi terus mencoba lagi.'); status('Belum tersimpan', true); clearTimeout(waktu); waktu = setTimeout(kirim, 4000); }
  finally { mengirim = false; }
}
function kabarBentrok() { status('Tidak tersimpan', true); if (!$('#dialog').open) tanya('Data sudah diubah di tab lain', '<p>War Room sedang terbuka di lebih dari satu tab, dan tab lain sudah menyimpan perubahan yang lebih baru. Perubahan terakhir di tab ini tidak disimpan supaya tidak menimpanya.</p><p>Muat ulang, lalu ulangi perubahan terakhir Anda.</p>', 'Muat ulang', () => { tersimpan = nomor; location.reload(); }); }
addEventListener('beforeunload', (e) => { if (tersimpan !== nomor) e.preventDefault(); });
const status = (t, g) => { const e = $('#simpan'); if (e) { e.textContent = t; e.classList.toggle('gagal', !!g); } };
let tk; const kabar = (t) => { const k = $('#kabar'); k.textContent = t; k.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => k.classList.remove('ada'), 3600); };
function urungkan() { henti(); const l = mundur.pop(); if (!l) return; S = JSON.parse(l); simpan(); gambar(); kabar('Perubahan terakhir dibatalkan.'); }

// ---- Potongan tampilan
const opsi = (a, v, kosong) => (kosong === undefined ? '' : `<option value="">${h(kosong)}</option>`) + a.map(([i, t]) => `<option value="${h(i)}"${i === v ? ' selected' : ''}>${h(t)}</option>`).join('');
const opsiCalon = (v, kosong = 'Belum ditentukan') => opsi(S.kandidat.filter((k) => k.aktif !== false || k.id === v).map((k) => [k.id, namaO(k)]), v, kosong);
const lencana = (k) => { const f = urlFoto(k); return `<span class="lencana" style="--c:${wc(k.id)}">${f ? `<img src="${f}" alt="">` : h(iniO(k))}</span>`; };
const GARIS = {
  ruang: '<path d="M4 20v-7a8 8 0 0 1 16 0v7M8 20v-6a4 4 0 0 1 8 0v6M3 20h18"/>', kampus: '<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6M3 20h18"/>', daftar: '<circle cx="9" cy="8" r="3.4"/><path d="M3 20c0-3.6 2.6-6 6-6s6 2.4 6 6M16 5a3.4 3.4 0 0 1 0 6.4M18 14.6c2 .9 3 2.8 3 5.4"/>', hitungan: '<path d="M5 20V11M12 20V4M19 20v-6"/>', uji: '<circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/>', prioritas: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.4"/>',
  cari: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', urung: '<path d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3"/>', samar: '<path d="M3 12s3.4-6 9-6 9 6 9 6-3.4 6-9 6-9-6-9-6ZM4 20 20 4"/>', simpan: '<path d="M6 4h12v16l-6-4-6 4Z"/>', tambah: '<path d="M12 5v14M5 12h14"/>', kurang: '<path d="M5 12h14"/>', kiri: '<path d="M8 5 4 9l4 4M4 9h9a7 7 0 1 1-6.5 9.6"/>', kanan: '<path d="m16 5 4 4-4 4M20 9h-9a7 7 0 1 0 6.5 9.6"/>', rumah: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"/>', atas: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 12h16M12 4v16"/>', calon: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.4-4 3.2-6 7-6s6.600 2 7 6"/>', samping: '<path d="M4 17 12 21l8-4V8l-8-4-8 4ZM12 12v9M4 8l8 4 8-4"/>', dekat: '<path d="M3 19h18M6 19V9h5v10M13 19v-6h5v6"/>', lapang: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',
  suara: '<path d="M4 12.500 9 17.500 20 6.500"/>', batas: '<path d="M5 21V4M5 5h12l-2.500 4L17 13H5"/>', orang: '<circle cx="12" cy="8" r="3.600"/><path d="M5 20c.4-4 3.200-6 7-6s6.600 2 7 6"/>', tutup: '<path d="m6 6 12 12M18 6 6 18"/>', putar: '<path d="M8 5v14l11-7Z"/>', ubah: '<path d="m4 20 1-4L16 5l3 3L8 19ZM14 7l3 3"/>', panah: '<path d="m9 6 6 6-6 6"/>',
};
const ik = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${GARIS[n]}</svg>`;
const ruas = (p, w, garis) => `<div class="ruas" style="--c:${w}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i>${garis != null ? `<u style="left:${garis}%"></u>` : ''}</div>`;

const HALAMAN = [['ruang', 'Ruang Senat'], ['kampus', 'Kampus'], ['daftar', 'Anggota'], ['hitungan', 'Hitungan'], ['uji', 'Uji koalisi'], ['prioritas', 'Prioritas']], TIGA_D = ['ruang', 'kampus'];
function gAtas() {
  const st = $('#simpan'), t = st?.textContent ?? 'Tersimpan', gl = st?.classList.contains('gagal');
  $('#atas').innerHTML = `<h1><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 26 11 8h5L9 26ZM13 26 20 8h5l-7 18Z" fill="#fff"/><circle cx="26" cy="23" r="3.200" fill="#ffc93c"/></svg>War Room</h1>
  <nav id="tab" aria-label="Halaman">${HALAMAN.filter(([i]) => i !== 'kampus' || T.mode === 'SA').map(([i, n]) => `<button data-a="tab" data-i="${i}" ${T.tab === i ? 'aria-current="page"' : ''}>${ik(i)}<span>${i === 'ruang' && T.mode === 'MWA' ? 'Ruang MWA' : n}</span></button>`).join('')}</nav>
  <div class="tahap" role="group" aria-label="Tahap pemilihan">${[['SA', 'Senat'], ['MWA', 'MWA']].map(([i, n]) => `<button data-a="mode" data-i="${i}" aria-pressed="${T.mode === i}" title="${i === 'SA' ? 'Tahap 1: seleksi di Senat Akademik' : 'Tahap 2: pemilihan di MWA'}">${n}</button>`).join('')}</div>
  <div class="cari">${ik('cari')}<input type="search" id="cari-semua" placeholder="Cari orang, fakultas, tempat" aria-label="Cari orang, fakultas, atau tempat" autocomplete="off"><div id="temuan" hidden></div></div>
  <div class="kanan"><span id="simpan" class="${gl ? 'gagal' : ''}">${h(t)}</span><button class="bulat" data-a="urung" ${mundur.length ? '' : 'disabled'} title="Urungkan perubahan terakhir" aria-label="Urungkan">${ik('urung')}</button><button class="bulat" data-a="samar" aria-pressed="${T.samar}" title="Samarkan nama" aria-label="Samarkan nama">${ik('samar')}</button><button class="bulat" data-a="skenario-baru" title="Simpan skenario" aria-label="Simpan skenario">${ik('simpan')}</button></div>`;
}

/** Tiga kartu angka di kiri atas. */
function gAngka(sa) {
  const u = utama(), k = (i, j, n, t) => `<div class="kpi"><span class="ikon">${ik(i)}</span><div><small>${j}</small><b>${n}</b><small>${t}</small></div></div>`; let x;
  if (T.mode === 'SA') { const r = sa.kandidat.findIndex((y) => y.id === u?.id); x = [u ? k('suara', `Suara ${h(namaO(u))}`, sa.kandidat[r]?.suara ?? 0, r < 0 ? 'tidak ikut dihitung' : `peringkat ${r + 1} dari ${sa.kandidat.length}`) : '', k('batas', 'Ambang aman', sa.ambang, `suara dari ${sa.hadir} hadir`), k('orang', 'Pilihan terisi', psn((100 * sa.suaraMasuk) / Math.max(1, 3 * sa.hadir), 0), `${sa.suaraMasuk} dari ${3 * sa.hadir} suara`)]; }
  else { const f = finalisDipakai(S, sa).finalis, m = hitungMWA(S, f); x = [u ? k('suara', `Putaran 1 ${h(namaO(u))}`, f.includes(u.id) && m.total ? psn((100 * m.putaran1[u.id]) / m.total) : '0%', f.includes(u.id) ? 'perlu lebih dari 50%' : 'belum masuk tiga nama') : '', k('batas', 'Belum ditentukan', m.total ? psn((100 * m.belum) / m.total) : '0%', 'dari seluruh bobot suara'), k('orang', 'Hadir', `${m.hadir}`, `kuorum ${m.kuorum} dari ${m.anggota}`)]; }
  $('#angka').innerHTML = x.join('');
}

/** Kartu koalisi. Selama gedung atau anggota diseret, kartu yang sama menjadi tempat melepasnya. */
const perCalon = () => T.tab === 'ruang' && T.tampil === 'calon', URUT = [['0', 'pertama'], ['1', 'kedua'], ['2', 'ketiga']];
const jumlahHadir = (ids) => ids.filter((i) => orang(i).hadir !== false).length;
/** Kartu calon untuk tampilan per calon. Anggota yang diseret ke kartu ini memilih calon itu. */
function gKartuCalon() {
  const g = kelompokSuara(S, T.mode, T.urutan).filter((x) => x.id !== 'rektor').map((x) => ({ ...x, n: jumlahHadir(x.orang) })), m = T.mode === 'MWA' ? hitungMWA(S, finalisDipakai(S).finalis) : null, maks = Math.max(1, ...g.map((x) => x.n));
  $('#koalisi').innerHTML = `<div class="kepala"><h2>Pemilih setiap calon</h2><span id="legenda"></span><button class="kecil" data-a="calon-baru">${ik('tambah')}Tambah</button></div><div class="dok rapat">${g.map(({ id, orang: o, n: j }) => { const k = calon(id), w = k ? wc(id) : ABU, n = k ? namaO(k) : 'Belum ditentukan'; return `<button class="kk" data-a="${k ? 'profil' : 'tab'}" data-i="${k ? id : 'daftar'}" data-tuju="${k ? id : ''}" style="--c:${w}" title="${h(n)}"><span class="kn"><i></i><span>${h(n)}</span></span><span class="ka"><b>${j}</b> anggota${o.length > j ? `, ${o.length - j} absen` : ''}</span>${k && m ? `<span class="kc">${psn(m.total ? (100 * (m.putaran1[id] ?? 0)) / m.total : 0)}</span>` : ''}${ruas((100 * j) / maks, w)}</button>`; }).join('')}</div>`;
}
function gKoalisi() {
  if (perCalon()) return gKartuCalon();
  const l = T.mode, n = (id) => S.orang.filter((o) => (o.koalisi ?? null) === id && o.lembaga === l && o.peran !== 'rektor').length, un = kelompokUnit(S), g = (id) => un.filter((u) => u.kelompok === id).length, maks = Math.max(1, ...S.koalisi.map((k) => n(k.id)), n(null));
  const kartuK = (id, nama, w, isi) => `<button class="kk" data-a="${id ? 'profil' : 'tab'}" data-i="${id ? 'k:' + id : 'daftar'}" data-tuju="${id ?? ''}" style="--c:${w}" title="${h(nama)}"><span class="kn"><i></i><span>${h(nama)}</span></span><span class="ka"><b>${n(id)}</b> ${l === 'SA' ? `anggota, ${g(id)} unit` : 'anggota MWA'}</span>${isi}${ruas((100 * n(id)) / maks, w)}</button>`;
  $('#koalisi').innerHTML = `<div class="kepala"><h2>Koalisi</h2><span id="legenda"></span><button class="kecil" data-a="kol-baru">${ik('tambah')}Tambah</button></div><div class="dok">${S.koalisi.map((k) => { const e = koalisiEfektif(S, k.id); return kartuK(k.id, k.nama, wk(k.id), `<span class="kc">${e.id !== k.id ? `Ikut ${h(e.nama)}` : k.pilihan.some(Boolean) ? k.pilihan.filter((x) => calon(x)).map((x) => lencana(calon(x))).join('') : 'Paket belum diisi'}</span>`); }).join('')}${kartuK(null, 'Belum pasti', ABU, '<span class="kc">Belum memihak</span>')}</div>`;
}
function gProfilKoalisi(e, id) {
  const k = kol(id); e.hidden = !k; if (!k) return; const ef = koalisiEfektif(S, id), un = kelompokUnit(S).filter((u) => u.kelompok === id), n = (l) => S.orang.filter((o) => o.koalisi === id && o.lembaga === l && o.peran !== 'rektor').length;
  e.innerHTML = `<div class="kepala"><span class="jenis">Koalisi</span><button class="bulat" data-a="profil-tutup" aria-label="Tutup">${ik('tutup')}</button></div>
  <div class="namawarna"><input type="color" data-c="kol-warna" data-i="${id}" value="${wk(id)}" aria-label="Warna koalisi"><input class="besar" data-c="kol-nama" data-i="${id}" value="${h(k.nama)}" aria-label="Nama koalisi" maxlength="40"></div>
  <div class="dua"><div class="petak"><small>Senat Akademik</small><b>${n('SA')}</b></div><div class="petak"><small>MWA</small><b>${n('MWA')}</b></div></div>
  <div class="blok"><h3>Paket tiga calon</h3>${ef.id !== id ? `<p class="ket">Memakai paket ${h(ef.nama)}.</p>` : `${[0, 1, 2].map((i) => `<label class="medan baris"><span>Pilihan ${i + 1}</span><select data-c="kol-pilih" data-i="${id}" data-n="${i}" data-f="kp${i}">${opsiCalon(k.pilihan[i])}</select></label>`).join('')}<p class="ket">Anggota mengikuti paket ini, kecuali punya pilihan pribadi. Di MWA urutannya berarti: bila pilihan 1 gugur, suara pindah ke pilihan berikutnya.</p>`}
  ${S.koalisi.length > 1 ? `<label class="medan baris"><span>Bergabung</span><select data-c="kol-ikut" data-i="${id}">${opsi(S.koalisi.filter((x) => x.id !== id).map((x) => [x.id, 'dengan ' + x.nama]), k.ikut, 'Berdiri sendiri')}</select></label>` : ''}</div>
  <div class="blok"><h3>Unit di koalisi ini</h3>${un.length ? `<ul class="daftar">${un.map((u) => `<li><button data-a="unit" data-i="${h(kU(u.unit))}"><span>${h(u.unit)}</span><small>${u.jumlah[id]} dari ${u.orang.length} anggota</small>${ik('panah')}</button></li>`).join('')}</ul>` : '<p class="ket">Belum ada. Seret gedung fakultas ke kartu koalisi ini.</p>'}</div>
  <button class="teks bahaya" data-a="kol-hapus" data-i="${id}">Hapus koalisi</button>`;
}

const VM = { kosong: 'Belum ada calon atau pemilih.', belum: 'Belum bisa dipastikan karena masih ada suara yang belum ditentukan.', 'seri-1': 'Seri di posisi dua besar. Pemungutan suara diulang.', 'seri-2': 'Seri di putaran 2. Peraturan belum mengatur penyelesaiannya.', tunggal: 'Calon tunggal belum melewati 50%.' };
function barisCalon(k, angka, ket, lebar, garis, batas) {
  return `<li class="${batas ? 'batas' : ''}"><button class="calon${k.id === utama()?.id ? ' kami' : ''}" data-a="profil" data-i="${k.id}">${lencana(k)}<span class="n"><b>${h(namaO(k))}</b><span>${ket}</span></span><span class="a">${angka}</span></button>${ruas(lebar, wc(k.id), garis)}</li>`;
}
function gHasil(sa) {
  const u = utama();
  if (T.mode === 'SA') {
    const j = u ? sa.jaminan(u.id) : null, nm = u ? namaO(u) : '';
    const kursi = sa.lolos.includes(u?.id), v = !u ? 'Tambahkan calon dulu.' : sa.tanpaSeleksi ? 'Calon tiga orang atau kurang, jadi semuanya diteruskan ke MWA.' : j.perlu === 0 ? `${nm} pasti masuk tiga besar.` : j.mustahil ? `${nm} tidak bisa lagi masuk tiga besar.` : sa.seri.includes(u.id) ? `${nm} seri di batas tiga besar.` : `${nm} ${kursi ? 'sementara masuk' : 'belum masuk'} tiga besar.`;
    const t = j && j.perlu > 0 && !j.mustahil && sa.sisa ? ` ${j.perlu} suara tambahan akan memastikannya lolos.` : j && j.perlu === null && sa.sisa ? ' Suara yang tersisa belum cukup untuk memastikannya lolos.' : '';
    return `<div class="putusan"><small>Hasil seleksi sementara</small><p class="vonis">${h(v)}</p><p>${h(t.trim() || 'Perbarui pilihan anggota untuk melihat perubahannya.')}</p></div><div class="kepala"><h2>Calon rektor</h2><button class="kecil" data-a="calon-baru">${ik('tambah')}Tambah</button></div>
    <ol class="urut">${sa.kandidat.map((x, i) => barisCalon(calon(x.id), ang(x.suara), `${psn(x.persenAnggota)} anggota, ${psn(x.persenSuara)} suara${sa.seri.includes(x.id) ? ', seri' : ''}`, x.persenAnggota, sa.tanpaSeleksi ? null : (100 * sa.ambang) / Math.max(1, sa.hadir), i === 3 && sa.kandidat[2].suara > 0)).join('')}</ol>
    <dl class="fakta"><dt>Anggota hadir</dt><dd>${sa.hadir} dari ${sa.anggota}</dd><dt>Kuorum ${sa.kuorum}</dt><dd>${sa.hadir >= sa.kuorum ? 'terpenuhi' : 'belum terpenuhi'}</dd><dt>Suara yang sudah ditentukan</dt><dd>${sa.suaraMasuk} dari ${3 * sa.hadir}</dd><dt>Anggota tanpa pilihan</dt><dd>${sa.belumMemilih}</dd><dt>Ambang aman (garis tegak)</dt><dd>${sa.ambang} suara</dd></dl>
    <p class="ket">Skema satu orang tiga suara berasal dari catatan tim. Peraturan 2016 memakai penilaian lima kriteria.</p>`;
  }
  const f = finalisDipakai(S, sa), m = hitungMWA(S, f.finalis);
  const baris = (p, d) => [...d].sort((a, b) => p[b] - p[a]).map((id) => barisCalon(calon(id), m.total ? psn((100 * p[id]) / m.total) : '0%', `${ang(p[id])} dari ${ang(m.total)} bobot suara`, m.total ? (100 * p[id]) / m.total : 0, 50)).join('');
  const v = m.pemenang ? `${namaO(calon(m.pemenang))} terpilih di putaran ${m.hasil.slice(-1)}.` : VM[m.hasil];
  const p = (i) => `<select data-c="finalis" data-n="${i}" aria-label="Finalis ${i + 1}">${opsiCalon(f.finalis[i], 'Kosong')}</select>`;
  return `<div class="putusan"><small>Hasil pemilihan sementara</small><p class="vonis">${h(v)}</p><p>Menang bila melewati 50% bobot suara.</p></div>
  <div class="kepala"><h2>Putaran 1</h2><button class="kecil" data-a="calon-baru">${ik('tambah')}Tambah calon</button></div><ol class="urut">${baris(m.putaran1, f.finalis)}</ol><p class="ket">Belum ditentukan: ${m.total ? psn((100 * m.belum) / m.total) : '0%'} bobot suara. Garis tegak menandai 50%.</p>
  ${m.putaran2 && m.hasil !== 'belum' ? `<h2>Putaran 2</h2><ol class="urut">${baris(m.putaran2, m.duaBesar)}</ol>` : ''}
  <div class="blok"><h3>Tiga nama dari Senat</h3><p class="ket">${{ sa: 'Mengikuti hasil hitungan Senat saat ini.', sementara: 'Hasil Senat masih seri, jadi susunan ini sementara.', manual: 'Dipilih manual.' }[f.asal]}</p><div style="display:grid;gap:6px">${p(0)}${p(1)}${p(2)}</div>${f.asal === 'manual' ? '<button class="teks" data-a="finalis-sa">Pakai hasil Senat</button>' : ''}</div>
  <div class="blok"><h3>Bobot suara Menteri 35%</h3><div class="pil" role="group">${[['persen', 'Persen'], ['bulat', 'Dibulatkan']].map(([i, t]) => `<button data-a="bobot" data-i="${i}" aria-pressed="${S.caraBobot === i}">${t}</button>`).join('')}</div><p class="ket" style="margin-top:6px">${m.menteri ? (S.caraBobot === 'persen' ? 'Menteri tepat 35% dari total suara yang hadir.' : `Menteri setara ${m.menteri} suara, anggota lain 1 suara, seperti pemilihan 2017.`) : 'Menteri tidak hadir atau tidak ada.'}</p></div>
  <dl class="fakta"><dt>Hadir</dt><dd>${m.hadir} dari ${m.anggota}</dd><dt>Kuorum ${m.kuorum}</dt><dd>${m.hadir >= m.kuorum ? 'terpenuhi' : 'belum terpenuhi'}</dd><dt>Rektor</dt><dd>tanpa hak suara</dd></dl>`;
}

function gAlat() {
  const e = $('#alat'), a = T.alat, pil = (l, d, c, v) => `<div class="pil" role="group" aria-label="${l}">${d.map(([i, t]) => `<button data-a="${c}" data-i="${i}" aria-pressed="${v === i}">${t}</button>`).join('')}</div>`; e.hidden = !TIGA_D.includes(T.tab); if (e.hidden) return;
  const tujuan = `<select data-c="alat-id" aria-label="Koalisi tujuan">${opsi(S.koalisi.map((k) => [k.id, 'ke ' + k.nama]), a.id, 'ke Belum pasti')}</select>`;
  if (T.tab === 'kampus') { const pindah = a.jenis === 'koalisi';
    e.innerHTML = pil('Tata letak', [['peta', 'Peta kampus'], ['koalisi', 'Kelompok koalisi']], 'tata', T.tata) + pil('Alat', [['profil', 'Lihat profil'], ['koalisi', 'Pindahkan']], 'alat', pindah ? 'koalisi' : 'profil') + (pindah ? tujuan : '') + `<label><span>Warna</span><select data-c="warna" aria-label="Warna gedung">${opsi(S.kandidat.filter((k) => k.aktif !== false).map((k) => [k.id, 'suara ' + namaO(k)]), T.warna, 'koalisi')}</select></label>`; return; }
  if (T.putar) { e.innerHTML = `<b>${T.putar.nama}</b><span id="hitung-maju">suara ${T.putar.n} dari ${T.putar.b.length}</span><button class="kecil" data-a="putar-jeda">${T.putar.jeda ? 'Lanjut' : 'Jeda'}</button><button class="kecil" data-a="putar-henti">Hentikan</button>`; return; }
  const tampil = pil('Susunan', [['duduk', 'Ruang rapat'], ['calon', 'Per calon']], 'tampil', T.tampil), penerima = perCalon() && T.mode === 'MWA' ? finalisDipakai(S).finalis.map(calon) : S.kandidat.filter((k) => k.aktif !== false); if (a.jenis === 'calon' && !penerima.some((k) => k.id === a.id)) a.id = (penerima.find((k) => k.id === utama()?.id) ?? penerima[0])?.id ?? null; // di MWA hanya tiga nama yang bisa menerima suara
  const beri = `<select data-c="alat-id" aria-label="Calon">${opsi(penerima.map((k) => [k.id, 'untuk ' + namaO(k)]), a.id)}</select>`;
  if (perCalon()) { e.innerHTML = tampil + (T.mode === 'SA' ? `<label><span>Pilihan</span><select data-c="urutan" aria-label="Pilihan ke berapa yang ditampilkan">${opsi(URUT, String(T.urutan))}</select></label>` : '') + pil('Klik untuk', [['profil', 'Lihat profil'], ['calon', 'Beri suara'], ['absen', 'Tandai absen']], 'alat', a.jenis === 'koalisi' ? 'profil' : a.jenis) + (a.jenis === 'calon' ? beri : ''); return; }
  e.innerHTML = tampil + pil('Klik untuk', [['profil', 'Lihat profil'], ['koalisi', 'Pindahkan'], ['calon', 'Beri suara'], ['absen', 'Tandai absen']], 'alat', a.jenis) + (a.jenis === 'koalisi' ? tujuan : a.jenis === 'calon' ? beri : '') + (T.mode === 'SA' ? `<label><span>Kursi</span><select data-c="susunan" aria-label="Susunan kursi">${opsi([['koalisi', 'menurut koalisi'], ['tetap', 'urutan tetap']], T.susunan)}</select></label>` : '') + `<button class="kecil" data-a="putar">${ik('putar')}Putar hitungan</button>`;
}

const saring = () => daftar().filter((o) => (!T.unit || o.unit === T.unit) && (!T.kol || (o.koalisi ?? '-') === T.kol) && (!T.cari || (T.samar ? kode(o) : o.nama + ' ' + o.jabatan).toLowerCase().includes(T.cari.toLowerCase())));

function gRinci(sa) {
  const ks = sa.kandidat.map((x) => calon(x.id));
  const kep = ks.map((k) => `<th class="a"><span class="w b" style="background:${wc(k.id)}"></span> ${h(namaO(k))}</th>`).join('');
  const tabel = (judul, baris, sumber, kunci) => `<div class="kartu"><h2>${judul}</h2><div class="gulir"><table><thead><tr><th>${kunci === '' ? 'Koalisi' : 'Unit'}</th><th class="a">Hadir</th>${kep}</tr></thead><tbody>${baris.map(([i, t]) => { const n = sa.pemilih[kunci + i] ?? 0; return `<tr><td>${t}</td><td class="a">${n}</td>${ks.map((k) => { const x = sumber[i]?.[k.id] ?? 0; return `<td class="a">${x ? `${x} <small class="lunak">${psn((100 * x) / n, 0)}</small>` : '<span class="lunak">0</span>'}</td>`; }).join('')}</tr>`; }).join('')}</tbody></table></div></div>`;
  if (T.mode === 'SA') return `<div class="kartu"><h2>Suara setiap calon</h2><p class="ket">Persen anggota = berapa bagian anggota yang hadir memilih calon itu. Persen suara = bagiannya dari seluruh suara yang sudah ditentukan.</p><div class="gulir"><table><thead><tr><th>Calon</th><th class="a">Suara</th><th class="a">Persen anggota</th><th class="a">Persen suara</th><th class="a">Sebagai pilihan 1</th><th class="a">Pilihan 2</th><th class="a">Pilihan 3</th></tr></thead><tbody>${sa.kandidat.map((x, i) => `<tr class="${x.id === utama()?.id ? 'kami' : ''} ${i === 2 && sa.kandidat.length > 3 ? 'garis' : ''}"><td><span class="w b" style="background:${wc(x.id)}"></span> ${h(namaO(calon(x.id)))}</td><td class="a">${x.suara}</td><td class="a">${psn(x.persenAnggota)}</td><td class="a">${psn(x.persenSuara)}</td>${x.urutan.map((n) => `<td class="a">${n}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`
    + tabel('Asal suara menurut koalisi', [...S.koalisi.map((k) => [k.id, `<span class="w" style="background:${wk(k.id)}"></span> ${h(k.nama)}`]), ['-', `<span class="w" style="background:${ABU}"></span> Belum pasti`]], sa.perKoalisi, '') + tabel('Asal suara menurut unit', Object.keys(sa.perUnit).map((u) => [u, h(u)]), sa.perUnit, 'u:');
  const f = finalisDipakai(S, sa), m = hitungMWA(S, f.finalis);
  return `<div class="kartu"><h2>Arah suara setiap anggota MWA</h2><p class="ket">Bobot dihitung dari anggota yang hadir.</p><div class="gulir"><table><thead><tr><th>Anggota</th><th>Koalisi</th><th class="a">Bobot</th><th>Putaran 1</th><th>Putaran 2</th></tr></thead><tbody>${daftar().filter((o) => m.bobot[o.id]).map((o) => { const p = pilihanOrang(S, o).pilihan, c = (d) => { const i = d && p.find((x) => x && d.includes(x)); return d ? (i ? `<span class="w b" style="background:${wc(i)}"></span> ${h(namaO(calon(i)))}` : '<span class="lunak">Belum ditentukan</span>') : '<span class="lunak">Tidak ada</span>'; }; return `<tr><td>${h(namaO(o))}</td><td><span class="w" style="background:${wk(o.koalisi)}"></span> ${h(kol(o.koalisi)?.nama ?? 'Belum pasti')}</td><td class="a">${psn((100 * m.bobot[o.id]) / m.total, 2)}</td><td>${c(f.finalis)}</td><td>${c(m.duaBesar)}</td></tr>`; }).join('')}</tbody></table></div></div>`;
}

const hasilMWA = (r) => (r.pemenang ? `${namaO(calon(r.pemenang))} terpilih` : { belum: 'Belum pasti', 'seri-1': 'Seri, diulang', 'seri-2': 'Seri di putaran 2' }[r.hasil] ?? 'Belum ada');

// ---- Profil
const MU = /muhammadiyah|aisyiyah/i, NU = /nahdlatul|nahdliyin|\b(PBNU|PWNU|PCNU|ISNU|LPTNU|NU)\b|fatayat|muslimat|ansor|pagar nusa/i;
const tahun = (r) => (!r.mulai && r.selesai ? (r.selesai === 'kini' ? 'masih menjabat' : `sampai ${r.selesai}`) : [r.mulai, r.selesai && r.selesai !== r.mulai ? r.selesai : ''].filter(Boolean).join(' sampai '));
function gProfil() {
  const e = $('#profil'), id = T.profil; if (id?.startsWith('u:')) return gProfilUnit(e, id.slice(2)); if (id?.startsWith('k:')) return gProfilKoalisi(e, id.slice(2)); const o = id && (orang(id) ?? calon(id)); e.hidden = !o; if (!o) return;
  const adalahCalon = !o.lembaga, sumber = (adalahCalon && orang(o.orangId)) || o, w = adalahCalon ? wc(o.id) : wk(o.koalisi), R = (sumber.riwayat ?? []).map((r, i) => ({ ...r, i }));
  const mu = R.filter((r) => MU.test(`${r.lembaga} ${r.jabatan}`)), nu = R.filter((r) => !mu.includes(r) && NU.test(`${r.lembaga} ${r.jabatan}`)), org = R.filter((r) => r.kategori === 'organisasi' && !mu.includes(r) && !nu.includes(r));
  const km = R.filter((r) => r.kategori === 'kementerian'), un = R.filter((r) => r.kategori === 'universitas' && !mu.includes(r) && !nu.includes(r)), ln = R.filter((r) => r.kategori === 'lain' && !mu.includes(r) && !nu.includes(r));
  const li = (r, era) => { const er = era && /gadjah mada|UGM/i.test(r.lembaga) ? eraRektor(S.era, r) : []; return `<li>${h(r.jabatan)}, ${h(r.lembaga)}<small>${[h(tahun(r)) || 'tahun tidak disebut sumber', er.length ? `era ${h(er.map(pendek).join(', '))}` : ''].filter(Boolean).join(', ')}. ${/^https?:/.test(r.sumber) ? `<a href="${h(r.sumber)}" target="_blank" rel="noopener noreferrer">Sumber</a>` : r.sumber ? `Sumber: ${h(r.sumber)}` : ''}${r.ket ? ` (${h(r.ket)})` : ''}${r.manual ? ', diisi tim' : ''} <button class="teks bahaya" data-a="riwayat-hapus" data-n="${r.i}">Hapus</button></small></li>`; };
  const blok = (j, a, kosong, era) => `<div class="blok"><h3>${j}</h3>${a.length ? `<ul>${a.map((r) => li(r, era)).join('')}</ul>` : `<p class="ket" style="margin:0">${kosong}</p>`}</div>`;
  const TA = 'Tidak ditemukan jabatan yang diumumkan secara terbuka.', f = urlFoto(o), p = adalahCalon ? null : pilihanOrang(S, o);
  e.innerHTML = `<div class="kepala"><span class="jenis">${adalahCalon ? 'Calon rektor' : o.lembaga === 'SA' ? 'Anggota Senat Akademik' : 'Anggota MWA'}</span><button class="bulat" data-a="profil-tutup" aria-label="Tutup">${ik('tutup')}</button></div>
  <div class="muka" style="--c:${w}"><div class="foto">${f ? `<img src="${f}" alt="Foto ${h(namaO(o))}">` : h(iniO(o))}</div><div><h2>${h(T.samar ? kode(o) : sumber.nama || namaO(o))}</h2>${T.samar ? '' : `<p>${h(sumber.jabatan === 'Senat' ? 'Anggota Senat Akademik' : sumber.jabatan)}</p>${sumber.bidang ? `<p>Bidang: ${h(sumber.bidang)}</p>` : ''}${sumber.lembaga ? `<p>${sumber.lembaga === 'SA' ? `<button class="teks" data-a="unit" data-i="${h(kU(sumber.unit))}">${h(sumber.unit)}</button>` : h(sumber.unit)}</p>` : ''}`}</div></div>
  <div class="aksi-baris"><button data-a="orang-ubah" data-i="${o.id}">${ik('ubah')}Ubah data</button>${adalahCalon || o.peran ? '' : `<button class="bahaya" data-a="orang-hapus" data-i="${o.id}">Hapus anggota</button>`}</div>
  ${T.samar ? '<p class="ket">Nama sedang disamarkan. Matikan "Samarkan nama" untuk melihat foto dan latar belakang.</p>' : `<p><label class="teks" style="cursor:pointer;color:var(--biru);text-decoration:underline">${f ? 'Ganti foto' : 'Tambah foto'}<input type="file" accept="image/*" data-c="foto" data-i="${idFoto(o)}" style="position:absolute;opacity:0;width:1px;height:1px"></label>${f ? ` &nbsp; <button class="teks bahaya" data-a="foto-hapus" data-i="${idFoto(o)}">Hapus foto</button>` : ''}${f && /^https?:/.test(FOTO[idFoto(o)].laman) ? ` &nbsp; <a href="${h(FOTO[idFoto(o)].laman)}" target="_blank" rel="noopener noreferrer">Sumber foto</a>` : ''}${/^https?:/.test(sumber.profilUrl ?? '') ? ` &nbsp; <a href="${h(sumber.profilUrl)}" target="_blank" rel="noopener noreferrer">Laman profil resmi</a>` : ''}</p><label class="medan"><span>Fakultas asal</span><input data-c="fakultas" value="${h(sumber.fakultas)}" placeholder="Belum ditemukan" maxlength="80"></label>`}
  ${adalahCalon ? `<div class="blok">${T.samar ? '' : `<label class="medan"><span>Nama</span><input data-c="c-nama" data-i="${o.id}" value="${h(o.nama)}"></label>`}<label class="medan baris"><span>Warna</span><input type="color" data-c="c-warna" data-i="${o.id}" value="${wc(o.id)}"></label><label style="display:block"><input type="checkbox" data-c="c-aktif" data-i="${o.id}" ${o.aktif !== false ? 'checked' : ''}> Ikut dihitung</label><label style="display:block;margin-top:4px"><input type="checkbox" data-c="c-utama" data-i="${o.id}" ${o.utama ? 'checked' : ''}> Calon yang kita dukung</label>${o.orangId ? '<p class="ket" style="margin:8px 0 0">Calon ini juga anggota Senat. Apakah calon boleh ikut memberi suara belum ada aturannya, jadi suaranya tetap dihitung sampai ditandai absen.</p>' : ''}<p style="margin:10px 0 0"><button class="bahaya" data-a="calon-hapus" data-i="${o.id}">Hapus calon</button></p></div>` : o.peran === 'rektor' ? '<div class="blok"><p>Rektor tidak punya hak suara dalam pemilihan di MWA.</p></div>' : `<div class="blok"><h3>Suara</h3><div class="tiga"><label class="medan"><span>Koalisi</span><select data-c="o-kol" data-i="${o.id}" data-f="pk">${opsi(S.koalisi.map((k) => [k.id, k.nama]), o.koalisi, 'Belum pasti')}</select></label>${[0, 1, 2].map((i) => `<label class="medan"><span>Pilihan ${i + 1}</span><select data-c="o-pilih" data-i="${o.id}" data-n="${i}" data-f="pp${i}">${opsiCalon(p.pilihan[i])}</select></label>`).join('')}</div>
  <p class="ket" style="margin:0 0 6px">${{ pribadi: 'Memakai pilihan pribadi.', koalisi: `Mengikuti paket ${h(koalisiEfektif(S, o.koalisi)?.nama)}.`, belum: 'Pilihannya belum ditentukan.' }[p.sumber]} ${p.sumber === 'pribadi' ? `<button class="teks" data-a="ikut-koalisi" data-i="${o.id}">Ikuti koalisi lagi</button>` : ''}</p><label><input type="checkbox" data-c="o-hadir" data-i="${o.id}" ${o.hadir !== false ? 'checked' : ''}> Hadir</label></div>`}
  ${T.samar ? '' : `${blok('Muhammadiyah', mu, TA)}${blok('Nahdlatul Ulama', nu, TA)}${blok('Kementerian dan lembaga negara', km, TA)}${blok('Jabatan di universitas dan era rektornya', un, TA, true)}${org.length ? blok('Organisasi lain', org, '') : ''}${ln.length ? blok('Lainnya', ln, '') : ''}
  <p class="ket">Hanya jabatan yang diumumkan secara terbuka. Tidak ditemukan bukan berarti tidak ada, dan kedekatan pribadi tidak ditebak.</p><button data-a="riwayat-baru">Tambah riwayat jabatan</button>${sumber.catatan ? `<div class="blok" style="margin-top:14px"><h3>Catatan tim</h3><p style="margin:0">${h(sumber.catatan)}</p></div>` : ''}`}`;
}

function gProfilUnit(e, kunci) {
  const u = unitDari(kunci), d = gedungU(kunci); e.hidden = !u; if (!u) return;
  const o = u.orang.map(orang), sa = hitungSA(S), v = sa.perUnit[u.unit] ?? {}, n = sa.pemilih['u:' + u.unit] ?? 0, w = u.kelompok ? wk(u.kelompok) : ABU;
  e.innerHTML = `<div class="kepala"><span class="jenis">Unit di Senat Akademik</span><button class="bulat" data-a="profil-tutup" aria-label="Tutup">${ik('tutup')}</button></div>
  <h2 class="judul-unit" style="--c:${w}">${h(u.unit)}</h2>
  <p class="ket">${o.length} anggota. ${u.seri ? 'Koalisinya seimbang, jadi unit ini ditaruh di Belum pasti.' : u.kelompok ? `Ikut ${h(kol(u.kelompok).nama)} karena anggotanya terbanyak di sana${u.terbelah ? ', meski tidak semua' : ''}.` : 'Sebagian besar anggotanya belum pasti.'}</p>
  <div class="aksi-baris"><button data-a="unit-ubah" data-i="${h(u.unit)}">${ik('ubah')}Ubah unit</button><button data-a="orang-baru" data-i="${h(u.unit)}">${ik('tambah')}Tambah anggota</button>${TIGA_D.includes(T.tab) ? `<button data-a="fokus" data-i="${h(kunci)}">Dekatkan</button>` : ''}</div>
  <label class="medan"><span>Pindahkan semua anggota ke</span><select data-c="unit-kol" data-i="${h(u.unit)}">${opsi([...S.koalisi.map((k) => [k.id, k.nama]), ['-', 'Belum pasti']], u.terbelah ? null : u.kelompok ?? '-', u.terbelah ? 'Terbagi, pilih koalisi' : undefined)}</select></label>
  ${T.samar ? '' : `<label class="medan"><span>Informasi terbaru</span><textarea data-c="unit-info" data-i="${h(u.unit)}" rows="3" maxlength="1000" placeholder="Misalnya hasil pertemuan atau perubahan dukungan">${h(S.infoUnit?.[u.unit] ?? '')}</textarea></label>`}
  <div class="blok"><h3>Anggota</h3><ul class="warga">${o.map((x) => { const f = urlFoto(x), p = pilihanOrang(S, x).pilihan; return `<li><button class="kecil" data-a="profil" data-i="${x.id}" style="--c:${wk(x.koalisi)}">${f ? `<img src="${f}" alt="">` : `<i>${h(iniO(x))}</i>`}<span>${h(namaO(x))}${x.hadir === false ? ' (absen)' : ''}</span></button><span class="titik3">${p.map((i) => `<i class="w b" title="${i ? h(namaO(calon(i))) : 'Belum ditentukan'}" style="background:${i ? wc(i) : '#d5dde6'}"></i>`).join('')}</span><select data-c="o-kol" data-i="${x.id}" aria-label="Koalisi ${h(namaO(x))}">${opsi(S.koalisi.map((k) => [k.id, k.nama]), x.koalisi, 'Belum pasti')}</select></li>`; }).join('')}</ul></div>
  <div class="blok"><h3>Suara dari unit ini</h3>${sa.kandidat.some((k) => v[k.id]) ? sa.kandidat.filter((k) => v[k.id]).map((k) => `<p style="margin:4px 0"><span class="w b" style="background:${wc(k.id)}"></span> ${h(namaO(calon(k.id)))}: ${v[k.id]} dari ${n} anggota</p>`).join('') : '<p class="ket" style="margin:0">Belum ada pilihan yang ditentukan.</p>'}</div>
  ${d ? `<div class="blok"><h3>Tentang modelnya</h3><p class="ket">${h(d.uraian ?? '')}</p><p class="ket">Denah dari OpenStreetMap. ${d.yakin === 'tinggi' ? '' : 'Bentuk atap, warna, atau tinggi sebagian gedung adalah perkiraan. '}Gedung utama: ${h(d.gedung[0]?.nama || 'tanpa nama di peta')}.</p>${(d.sumber ?? []).filter((s) => /^https?:/.test(s)).slice(0, 4).map((s, i) => `<a href="${h(s)}" target="_blank" rel="noopener noreferrer">Sumber ${i + 1}</a>`).join(' &nbsp; ')}</div>` : ''}`;
}

// ---- Data gedung: dipakai peta kampus dan hologram di ruang Senat
let kampus, KD, memuat;
async function siapGedung() {
  if (KD || memuat) return; memuat = true;
  try { const r = await fetch('/kampus.json'); if (!r.ok) throw 0; KD = await r.json(); ruang?.pasangHolo(bentukHolo(KD)); gambar(); } catch (e) { console.error(e); kabar('Data gedung belum bisa dibuka. Muat ulang halaman ini.'); } memuat = false;
}
const warnaBaru = (dipakai) => { for (let i = 0; ; i++) { const a = (i * 137.5 + 25) % 360, f = (n) => { const k = (n + a / 30) % 12; return Math.round(255 * (0.45 - 0.29 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }, w = `#${f(0)}${f(8)}${f(4)}`; if (!dipakai.includes(w)) return w; } };
const samarkanWarna = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
function gKampus() {
  const leg = (x) => { $('#legenda').innerHTML = x + ' <span>Peta © kontributor OpenStreetMap</span>'; };
  if (!kampus && KD && M3) kampus = buatKampus(M3, KD); if (!kampus) return leg('<span>Menyiapkan gedung</span>');
  ruang.lepas(); suara?.lepas(); const un = kelompokUnit(S), c = calon(T.warna), dukung = (o) => pilihanOrang(S, o).pilihan.includes(T.warna), n = (id) => S.orang.filter((o) => o.lembaga === 'SA' && (o.koalisi ?? null) === id).length, g = (id) => un.filter((u) => u.kelompok === id).length;
  kampus.atur({ tata: T.tata, pilih: T.gedung, abu: ABU, bisaPindah: T.alat.jenis === 'koalisi', koalisi: S.koalisi.map((k) => ({ id: k.id, nama: k.nama, warna: wk(k.id), ikut: k.ikut })), ketZona: (id) => `${n(id)} anggota, ${g(id)} gedung`,
    unit: un.map((u) => { const o = u.orang.map(orang); return { kunci: kU(u.unit), singkat: singkatU(u.unit), kelompok: u.kelompok, warna: c ? samarkanWarna('#e3e9f3', wc(c.id), o.filter(dukung).length / o.length) : u.kelompok ? wk(u.kelompok) : ABU, orang: o.map((x) => ({ id: x.id, rupa: x.rupa, inisial: iniO(x), foto: urlFoto(x), absen: x.hadir === false, warna: c ? (dukung(x) ? wc(c.id) : '#a9b5c6') : wk(x.koalisi) })) }; }).filter((u) => gedungU(u.kunci)) });
  leg(`<span>${c ? `Makin pekat, makin banyak yang memilih ${h(namaO(c))}.` : T.tata === 'koalisi' ? 'Seret gedung ke koalisi lain untuk memindahkannya.' : T.alat.jenis === 'koalisi' ? 'Seret gedung ke kartu koalisi di bawah ini.' : 'Seret untuk menggeser peta. Tahan gedung sebentar untuk mengangkatnya.'}</span>`);
}
function pindahkan(k, id, seret) { // seluruh unit, atau satu anggota. Berlaku untuk peta, ruang Senat, dan semua daftar
  if (perCalon()) { const o = orang(k.id), baru = pindahSuara(S, k.id, id, T.urutan); if (baru === S) return; return ubah(() => baru, id ? `Pilihan ${T.mode === 'SA' ? URUT[T.urutan][1] + ' ' : ''}${namaO(o)} sekarang ${namaO(calon(id))}.` : `Pilihan ${namaO(o)} dikosongkan.`); }
  const ke = kol(id)?.nama ?? 'Belum pasti';
  if (k.jenis === 'orang') { const o = orang(k.id); return (o.koalisi ?? null) === id ? undefined : ubah(() => { o.koalisi = id; }, `${namaO(o)} dipindahkan ke ${ke}.`); }
  const u = unitDari(k.kunci); if (!u || (u.kelompok === id && (seret || (!u.terbelah && !u.seri)))) return;
  ubah((s) => pindahUnit(s, u.unit, id), `${u.orang.length} anggota ${u.unit} dipindahkan ke ${ke}. Tekan Urungkan untuk kembali.`);
}
const kartu = { // kartu koalisi sebagai tempat melepas
  kotak: [], mulai(k) { if (henti()) gambar(); const n = k.jenis === 'orang' ? namaO(orang(k.id)) : unitDari(k.kunci)?.unit ?? ''; document.body.classList.add('menyeret'); $('#legenda').innerHTML = `<span>Lepas ${h(n)} di salah satu kartu</span>`; this.kotak = [...document.querySelectorAll('[data-tuju]')].map((e) => ({ e, b: e.getBoundingClientRect(), id: e.dataset.tuju || null })); },
  gerak(x, y) { let id; for (const k of this.kotak) { const di = x > k.b.left && x < k.b.right && y > k.b.top && y < k.b.bottom; k.e.classList.toggle('dituju', di); if (di) id = k.id; } return id; },
  selesai() { document.body.classList.remove('menyeret'); for (const k of this.kotak) k.e.classList.remove('dituju'); this.kotak = []; if (T.tab === 'kampus') gKampus(); else gRuang(hitungSA(S)); },
};

// ---- Putar penghitungan: suara dibuka satu per satu menurut urutan duduk
let jamPutar; const henti = () => { clearTimeout(jamPutar); if (T.putar) { T.putar = null; return true; } };
function mulaiPutar(calonIkut, nama) { const sa = hitungSA(S), f = calonIkut ?? (T.mode === 'MWA' ? finalisDipakai(S, sa).finalis : null), b = bukaSuara(S, T.mode, f), d = urutDuduk(); b.sort((x, y) => d.findIndex((o) => o.id === x.id) - d.findIndex((o) => o.id === y.id)); T.putar = { b, n: 0, f, nama: nama ?? (T.mode === 'SA' ? 'Senat' : 'Putaran 1'), jeda: false }; gAlat(); langkahPutar(); }
function langkahPutar() {
  const p = T.putar; if (!p) return; gRuang(hitungSA(S)); const m0 = $('#hitung-maju'); if (m0) m0.textContent = `suara ${p.n} dari ${p.b.length}`; if (p.jeda) return;
  if (p.n < p.b.length) { jamPutar = setTimeout(() => { p.n++; langkahPutar(); }, T.mode === 'SA' ? 190 : 620); return; }
  jamPutar = setTimeout(() => { const m = T.mode === 'MWA' ? hitungMWA(S, finalisDipakai(S).finalis) : null; if (m?.putaran2 && p.nama === 'Putaran 1' && m.hasil !== 'belum') { kabar('Belum ada yang melewati 50%. Lanjut ke putaran 2.'); return mulaiPutar(m.duaBesar, 'Putaran 2'); } henti(); gambar(); kabar($('#hasil .vonis')?.textContent ?? 'Penghitungan selesai.'); }, 1400);
}

// ---- Prioritas suara
function gPrioritas() {
  const u = utama(); if (!u) return '<p>Tambahkan calon dulu.</p>'; const p = prioritas(S, u.id), nm = h(namaO(u)), j = p.jaminan;
  const kal = j.perlu === 0 ? `${nm} sudah pasti masuk tiga besar menurut data ini.` : j.mustahil ? `${nm} tidak bisa lagi masuk tiga besar menurut data ini.` : j.perlu === null ? `Suara yang masih kosong belum cukup untuk memastikan ${nm} lolos.` : `${nm} butuh ${j.perlu} suara lagi di Senat supaya pasti lolos.`;
  const bar = (x) => `<div class="tumpuk" title="${x.dukung} memilih, ${x.terbuka} masih terbuka, ${x.penuh} sudah penuh"><i style="flex:${x.dukung};background:${wc(u.id)}"></i><i style="flex:${x.terbuka};background:#ffc93c"></i><i style="flex:${x.penuh};background:#cbd5e1"></i></div>`;
  const ST = { terbuka: 'Belum ditentukan', cadangan: 'Pilihan cadangan', lain: 'Memilih calon lain', dukung: `Memilih ${nm}` };
  return `<div class="kartu"><p class="vonis">${kal}</p></div>
  <div class="kartu"><h2>Masuk ke paket koalisi</h2><p class="ket">Dampaknya bila ${nm} dimasukkan ke paket tiga nama koalisi itu. Anggota yang punya pilihan pribadi tidak ikut berubah.</p><div class="gulir"><table><thead><tr><th>Koalisi</th><th class="a">Tambahan di Senat</th><th class="a">Tambahan di MWA</th><th>Hasil akhir</th></tr></thead><tbody>${p.koalisi.map((k) => `<tr><td><span class="w" style="background:${wk(k.id)}"></span> ${h(kol(k.id).nama)}</td>${k.sudah ? '<td colspan="3" class="lunak">Sudah ada di paketnya</td>' : `<td class="a">+${k.tambah} suara</td><td class="a">${k.tambahMWA >= 0 ? '+' : ''}${psn(k.tambahMWA)}</td><td>${k.lolos ? 'Masuk tiga besar' : 'Belum masuk tiga besar'}, MWA: ${h(hasilMWA(k))}${k.ganti ? `. Menggantikan ${h(namaO(calon(k.ganti)))}` : ''}</td>`}</tr>`).join('')}</tbody></table></div></div>
  <div class="kartu"><h2>Unit di Senat</h2><p class="ket">Terbuka berarti anggota itu masih punya pilihan kosong. Diurutkan dari yang paling banyak terbuka.</p><p class="ket"><span class="w" style="background:${wc(u.id)}"></span> Memilih ${nm} &nbsp; <span class="w" style="background:#ffc93c"></span> Masih terbuka &nbsp; <span class="w" style="background:#cbd5e1"></span> Sudah penuh dengan calon lain</p><div class="gulir"><table><thead><tr><th>Unit</th><th style="width:32%">Susunan</th><th class="a">Memilih</th><th class="a">Terbuka</th><th class="a">Penuh</th></tr></thead><tbody>${p.unit.sort((a, b) => b.terbuka - a.terbuka || a.dukung - b.dukung).map((x) => `<tr><td><button class="teks" data-a="profil" data-i="u:${h(kU(x.unit))}">${h(x.unit)}</button></td><td>${bar(x)}</td><td class="a">${x.dukung}</td><td class="a">${x.terbuka}</td><td class="a">${x.penuh}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="kartu"><h2>Anggota MWA</h2><p class="ket">${p.finalis.includes(u.id) ? 'Arah suara di putaran 1 dengan tiga nama saat ini.' : `${nm} belum termasuk tiga nama yang diteruskan ke MWA.`}</p><div class="gulir"><table><thead><tr><th>Anggota</th><th class="a">Bobot</th><th>Arah sekarang</th></tr></thead><tbody>${p.mwa.sort((a, b) => ['terbuka', 'cadangan', 'lain', 'dukung'].indexOf(a.status) - ['terbuka', 'cadangan', 'lain', 'dukung'].indexOf(b.status) || b.persen - a.persen).map((o) => `<tr><td><button class="teks" data-a="profil" data-i="${o.id}">${h(namaO(orang(o.id)))}</button></td><td class="a">${psn(o.persen, 2)}</td><td>${ST[o.status]}${o.arah && o.status !== 'dukung' ? `: ${h(namaO(calon(o.arah)))}` : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
}

// ---- Ruang 3D
let M3, ruang, suara;
const urutDuduk = () => (T.mode === 'SA' ? urutDelegasi(S, T.susunan) : kelompokMWA(S)).flatMap((u) => u.orang.map(orang));
function gRuang(sa) {
  if (!ruang) return; kampus?.lepas(); if (perCalon()) return gSuara(sa); suara?.lepas();
  const pt = T.putar, buka = pt && new Set(pt.b.slice(0, pt.n).map((x) => x.id)), jl = pt && jumlahkan(pt.b, pt.n), kini = pt?.b[pt.n - 1]?.id;
  const f = finalisDipakai(S, sa), m = T.mode === 'MWA' ? hitungMWA(S, f.finalis) : null, r2 = !pt && m?.putaran2 && m.hasil !== 'belum' ? m.putaran2 : null; // hasil akhir memakai putaran 2 bila ada
  const ks = T.mode === 'SA' ? sa.kandidat.map((x) => ({ ...x, k: calon(x.id) })) : f.finalis.map((id) => ({ id, k: calon(id) }));
  const urut = S.kandidat.filter((k) => ks.some((x) => x.id === k.id)); // posisi tetap, bukan menurut peringkat
  const maks = Math.max(1, ...sa.kandidat.map((x) => x.suara));
  const d = urutDuduk(), vS = (k, x) => (pt ? jl[k] ?? 0 : m ? (r2 ?? m.putaran1)[k] ?? 0 : x.suara), gugur = (k) => r2 && !m.duaBesar.includes(k);
  const satu = m && new Map(kelompokMWA(S).filter((k) => k.orang.length === 1).map((k) => [k.orang[0], k.peran === 'rektor' ? 'Rektor, tidak memilih' : T.samar && !k.peran ? orang(k.orang[0]).unit : k.nama])); // kategori berisi satu orang ditulis di bawah namanya
  const orangR = d.map((o) => { const p = pilihanOrang(S, o).pilihan, v = pt && !buka.has(o.id) ? p.map(() => null).slice(0, m ? 1 : 3) : m ? [p.find((x) => x && (pt?.f ?? (r2 ? m.duaBesar : f.finalis)).includes(x))] : p; return { rupa: o.rupa, nyala: o.id === kini, redup: o.peran === 'rektor', id: o.id, nama: namaO(o), inisial: iniO(o), warna: o.peran === 'rektor' ? '#7b8c97' : wk(o.koalisi), foto: urlFoto(o), absen: o.hadir === false, pin: o.peran === 'rektor' ? [] : v.map((x) => (x ? wc(x) : null)), cincin: o.peran === 'menteri' ? 1.25 : 0, ket: satu?.get(o.id), label: namaO(o).split(' ').slice(0, 2).join(' ') }; }), cariR = new Map(orangR.map((o) => [o.id, o]));
  ruang.atur({ mode: T.mode, pilih: T.gedung, bisaPindah: T.alat.jenis === 'koalisi', menurutKoalisi: T.susunan === 'koalisi',
    delegasi: T.mode === 'SA' ? urutDelegasi(S, T.susunan).map((u) => ({ kunci: kU(u.unit), singkat: singkatU(u.unit), kelompok: u.kelompok, warna: u.kelompok ? wk(u.kelompok) : ABU, orang: u.orang.map((i) => cariR.get(i)) })) : null,
    kandidat: urut.map((k) => { const x = sa.kandidat.find((y) => y.id === k.id); return { id: k.id, rupa: rupaC(k), nama: namaO(k), inisial: iniO(k), warna: wc(k.id), tepi: wc(k.id), foto: urlFoto(k), bagian: m ? (m.total ? vS(k.id) / m.total : 0) : vS(k.id, x) / maks, angka: gugur(k.id) ? 'Gugur' : m ? psn(m.total ? (100 * vS(k.id)) / m.total : 0) : `${vS(k.id, x)} suara`, redup: gugur(k.id) || (!!pt?.f && !pt.f.includes(k.id)), lolos: pt ? false : m ? m.pemenang === k.id : sa.lolos.includes(k.id) }; }),
    kelompok: T.mode === 'MWA' ? kelompokMWA(S) : null, orang: orangR });
  $('#legenda').innerHTML = `<span>${T.mode === 'SA' ? (T.alat.jenis === 'koalisi' ? 'Seret fakultas atau anggota ke kartu koalisi.' : 'Seret untuk menggeser, klik kanan untuk memutar. Tahan gedung atau orang sebentar untuk mengangkatnya.') : `Angka calon: ${T.putar ? T.putar.nama.toLowerCase() : r2 ? 'putaran 2' : 'putaran 1'}.`} Titik di atas kepala: calon yang dipilih.</span>`;
}
/** Tampilan per calon: setiap anggota berdiri di pelataran calon yang ia pilih. */
function gSuara(sa) {
  ruang.lepas(); suara ??= buatSuara(M3);
  const sm = T.mode === 'SA', m = sm ? null : hitungMWA(S, finalisDipakai(S, sa).finalis), maks = Math.max(1, ...sa.kandidat.map((x) => x.suara)), kat = sm ? null : new Map(kelompokMWA(S).flatMap((g) => g.orang.map((i) => [i, g.nama]))), un = sm ? kelompokUnit(S).map((u) => u.unit) : [];
  const org = (id) => { const o = orang(id), rk = o.peran === 'rektor'; return { id, inisial: iniO(o), foto: urlFoto(o), rupa: o.rupa, absen: o.hadir === false, redup: rk, menteri: o.peran === 'menteri', warna: rk ? '#7b8c97' : wk(o.koalisi), pin: rk ? [] : pilihanOrang(S, o).pilihan.map((x) => (x ? wc(x) : null)), label: namaO(o).split(' ').slice(0, 2).join(' '), ket: sm ? singkatU(o.unit) : o.peran ? kat.get(id) : '' }; };
  suara.atur({ mode: T.mode, kelompok: kelompokSuara(S, T.mode, T.urutan).filter((g) => g.id !== 'rektor' || g.orang.length).map(({ id, orang: ids }) => {
    const k = calon(id), x = k && sa.kandidat.find((y) => y.id === id), n = jumlahHadir(ids), absen = ids.length > n ? `, ${ids.length - n} absen` : '', orangnya = (sm ? [...ids].sort((p, q) => un.indexOf(orang(p).unit) - un.indexOf(orang(q).unit)) : [...ids].sort((p, q) => (orang(q).peran === 'menteri') - (orang(p).peran === 'menteri'))).map(org);
    if (!k) return id ? { id, tutup: true, nama: 'Rektor', angka: 'Tidak memilih', warna: '#7b8c97', orang: orangnya } : { id, nama: 'Belum ditentukan', angka: `${n} anggota`, ket: absen.slice(2), warna: ABU, orang: orangnya };
    return { id, kami: id === utama()?.id, warna: wc(id), nama: namaO(k), orang: orangnya, calon: { inisial: iniO(k), foto: urlFoto(k), rupa: rupaC(k) }, bagian: sm ? x.suara / maks : m.total ? m.putaran1[id] / m.total : 0, lolos: sm ? sa.lolos.includes(id) : m.pemenang === id, angka: sm ? `${n} anggota` : psn(m.total ? (100 * m.putaran1[id]) / m.total : 0), ket: sm ? `${x.suara} suara dari tiga pilihan${absen}` : `${n} anggota${absen}` };
  }) });
  $('#legenda').innerHTML = `<span>${sm ? `Pilihan ${URUT[T.urutan][1]} setiap anggota.` : 'Suara putaran 1.'} Seret orang ke calon lain untuk mengubah pilihannya. Warna jas: koalisi.</span>`;
}
const rupaC = (k) => orang(k.orangId)?.rupa ?? k.rupa;

const SUDUT = { ruang: [['pintu', 'rumah', 'Seluruh ruangan'], ['atas', 'atas', 'Dari atas'], ['calon', 'calon', 'Dekat calon'], ['potret', 'samping', 'Dari samping']], kampus: [['utama', 'rumah', 'Seluruh kampus'], ['atas', 'atas', 'Dari atas'], ['rendah', 'dekat', 'Dari dekat']] };
function gKamera() {
  const e = $('#kamera'); e.hidden = !M3 || !SUDUT[T.tab]; if (e.hidden || e.dataset.tab === T.tab) return; e.dataset.tab = T.tab; const b = (x, i, t) => `<button ${x} title="${t}" aria-label="${t}">${ik(i)}</button>`;
  e.innerHTML = b('data-z="0.8"', 'tambah', 'Perbesar') + b('data-z="1.25"', 'kurang', 'Perkecil') + '<hr>' + b('data-b="-0.6"', 'kiri', 'Putar ke kiri') + b('data-b="0.6"', 'kanan', 'Putar ke kanan') + (T.tab === 'kampus' ? '<button data-u id="kompas" title="Hadapkan ke utara" aria-label="Hadapkan ke utara"><i></i></button>' : '') + '<hr>' + SUDUT[T.tab].map(([i, g, t]) => b(`data-s="${i}"`, g, t)).join('') + '<hr>' + b('data-l', 'lapang', 'Sembunyikan kartu');
}
const JUDUL = { daftar: ['Anggota', 'Pilihan, koalisi, dan kehadiran setiap orang. Perubahan di sini langsung berlaku di peta dan ruang rapat.'], hitungan: ['Rincian hitungan', 'Dari mana setiap suara berasal.'], uji: ['Uji koalisi', 'Coba gabungan koalisi tanpa mengubah susunan sekarang.'], prioritas: ['Prioritas suara', 'Unit dan orang yang pilihannya masih terbuka.'] };
/** Bagian kanvas yang tertutup kartu, supaya pandangan 3D berpusat di bagian yang bebas. */
function bingkai() { document.body.style.setProperty('--bawah', `${$('#koalisi').offsetHeight ? $('#koalisi').offsetHeight + 24 : 24}px`); if (!M3) return; const lebar = innerWidth >= 1100, t = (q) => $(q).offsetHeight; M3.sisipan(!lebar || T.lapang ? { kiri: 0, kanan: lebar ? 60 : 0, atas: 0, bawah: 0 } : { kiri: 0, kanan: $('#hasil').offsetWidth + 24, atas: t('#kiri') + 14, bawah: t('#koalisi') + 14 }); }
function gambar() {
  if (T.alat.jenis === 'koalisi' && T.alat.id && !kol(T.alat.id)) T.alat.id = S.koalisi[0]?.id ?? ''; if (T.alat.jenis === 'calon' && !S.kandidat.some((k) => k.id === T.alat.id && k.aktif !== false)) T.alat.id = utama()?.id ?? null;
  if (T.warna && !(calon(T.warna)?.aktif !== false && calon(T.warna))) T.warna = ''; if (T.kol && T.kol !== '-' && !kol(T.kol)) T.kol = ''; if (T.unit && !daftar().some((o) => o.unit === T.unit)) T.unit = ''; hitungKunci(); for (const i of T.pilih) if (!orang(i)) T.pilih.delete(i);
  const fokus = penunjuk(document.activeElement), pos = document.activeElement?.selectionStart, gul = ['#isi', '.dok', '#hasil', '#profil', '#tab'].map((q) => [q, $(q)?.scrollTop, $(q)?.scrollLeft]);
  const laman = T.tab + T.mode, dalam = () => document.querySelectorAll('#isi .gulir, #isi .an-ubin'), mendatar = T.laman === laman ? [...dalam()].map((e) => e.scrollLeft) : []; T.laman = laman; // tabel lebar tetap di kolom yang sama
  const sa = hitungSA(S), tiga = TIGA_D.includes(T.tab), isi = $('#isi'); document.body.dataset.jenis = tiga ? 'tiga' : 'data'; document.body.dataset.tab = T.tab; document.body.classList.toggle('lapang', T.lapang && tiga);
  gAtas(); gAngka(sa); gKoalisi(); $('#hasil').innerHTML = gHasil(sa); gAlat(); gKamera(); const adg = T.tab + T.mode + T.tata + T.tampil; if (T.adegan !== adg) { T.adegan = adg; T.sudut = T.tab === 'kampus' ? 'utama' : 'pintu'; } $('#panggung').hidden = !tiga; $('#kiri').hidden = !tiga; isi.hidden = tiga; bingkai();
  if (!tiga) isi.innerHTML = `<div class="hero"><h1>${JUDUL[T.tab][0]}</h1><p>${JUDUL[T.tab][1]}</p></div>` + { daftar: () => lamanAnggota(konteks()), hitungan: () => gRinci(sa), uji: () => lamanUji(konteks()), prioritas: gPrioritas }[T.tab](); else { isi.innerHTML = ''; if (T.tab === 'ruang') gRuang(sa); else gKampus(); }
  gProfil(); gul.forEach(([q, y, x]) => { const e = $(q); if (e && y !== undefined) { e.scrollTop = y; e.scrollLeft = x; } }); dalam().forEach((e, i) => { if (mendatar[i]) e.scrollLeft = mendatar[i]; });
  if (fokus) { const x = document.querySelector(fokus); if (x && x !== document.activeElement) { x.focus({ preventScroll: true }); if (pos != null && ['search', 'text'].includes(x.type)) x.setSelectionRange(pos, pos); } }
}
/** Tombol yang baru ditekan hilang setelah digambar ulang, jadi fokus pindah ke tombol penggantinya. */
const fokusVonis = () => { if (document.activeElement === document.body) document.querySelector('#isi .uk-vonis button')?.focus({ preventScroll: true }); };
/** Penunjuk elemen yang sedang difokus, supaya fokus papan ketik kembali ke tempat yang sama setelah layar digambar ulang. */
function penunjuk(e) {
  if (!e || e === document.body || e.closest('dialog')) return null; const d = e.dataset, q = (n) => (d[n] === undefined ? '' : `[data-${n}="${CSS.escape(d[n])}"]`);
  if (d.f) return q('f'); if (e.id) return '#' + e.id; if (!d.a && !d.c) return null; const w = e.parentElement?.closest('[id]'); return `${w ? '#' + w.id + ' ' : ''}${q('a')}${q('c')}${q('i')}${q('n')}`;
}

// ---- Cari di mana saja
function temukan(q) {
  q = q.trim().toLowerCase(); if (q.length < 2) return []; const cocok = (...t) => t.some((x) => String(x ?? '').toLowerCase().includes(q)), tm = KD ? TEMPAT : [];
  return [...S.kandidat.filter((k) => cocok(namaO(k))).map((k) => ['orang', k.id, namaO(k), 'Calon rektor', wc(k.id)]), ...kelompokUnit(S).filter((u) => cocok(u.unit, singkatU(u.unit))).map((u) => ['unit', kU(u.unit), u.unit, `${u.orang.length} anggota Senat`, u.kelompok ? wk(u.kelompok) : ABU]), ...S.orang.filter((o) => cocok(namaO(o), !T.samar && o.jabatan)).map((o) => ['orang', o.id, namaO(o), `${o.lembaga === 'SA' ? 'Senat' : 'MWA'}, ${o.unit}`, wk(o.koalisi)]), ...tm.filter((t) => cocok(t[1])).map((t) => ['tempat', t[0], t[1], 'Tempat di kampus', '#1fa97a'])].slice(0, 9);
}
function gTemuan() { const e = $('#temuan'), i = $('#cari-semua'), a = temukan(i.value); e.hidden = i.value.trim().length < 2; e.innerHTML = a.length ? a.map(([j, id, n, k, w]) => `<button data-a="temu" data-i="${h(id)}" data-n="${j}"><i style="background:${w}"></i><span>${h(n)}<small>${h(k)}</small></span></button>`).join('') : '<p>Tidak ditemukan. Coba nama lain.</p>'; }
const pandangan = () => (T.tab === 'kampus' ? kampus : T.tab === 'ruang' ? (perCalon() ? suara : ruang) : null);

// ---- Dialog
function tanya(judul, isi, tombol, jadi) {
  const d = $('#dialog'), asal = penunjuk(document.activeElement);
  d.innerHTML = `<form method="dialog"><h2>${h(judul)}</h2>${isi}<p class="salah" role="alert"></p><div class="aksi"><button type="button" data-tutup>Batal</button><button class="utama" type="submit">${h(tombol)}</button></div></form>`;
  d.querySelector('[data-tutup]').onclick = () => d.close();
  d.querySelector('form').onsubmit = (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); if (jadi(v) !== false) { d.close(); if (asal && document.activeElement === document.body) document.querySelector(asal)?.focus({ preventScroll: true }); } };
  d.showModal(); d.querySelector('input,select')?.focus();
}
const salah = (t) => { $('#dialog .salah').textContent = t; return false; }; // dialog tetap terbuka, isiannya tidak hilang
const medan = (n, t, x = '') => `<label class="medan"><span>${t}</span><input name="${n}" ${x}></label>`;
const idBaru = (a) => `${a}-${Date.now().toString(36)}`;

const setPilihan = (o, i, v) => { Object.assign(o, aturPilihan(S, o, i, v)); };
/** Bahan bersama untuk halaman yang ditulis di berkas terpisah. */
const konteks = () => ({ S, T, KD, h, ik, opsi, opsiCalon, lencana, ruas, namaO, iniO, urlFoto, kode, wc, wk, kol, calon, orang, utama, psn, ang, kU, unitDari, singkatU, gedungU, daftar, saring, hasilMWA, ABU });
function klikAvatar(k) {
  if (k.jenis === 'tempat') return kampus.fokus(k.kunci);
  if (k.jenis === 'gedung') { T.gedung = k.kunci; pandangan().pilih(k.kunci); if (T.alat.jenis === 'koalisi') return pindahkan(k, T.alat.id || null); T.profil = 'u:' + k.kunci; gProfil(); return; }
  if (T.tab === 'kampus' && T.alat.jenis !== 'koalisi') { T.profil = k.id; gProfil(); return; }
  if (k.jenis === 'calon' || T.alat.jenis === 'profil' || (perCalon() && T.alat.jenis === 'koalisi')) { T.profil = k.id; gProfil(); return; }
  const o = orang(k.id), a = T.alat;
  if (a.jenis === 'absen') return ubah(() => { o.hadir = o.hadir === false; });
  if (o.peran === 'rektor') return kabar('Rektor tidak punya hak suara di MWA.');
  if (a.jenis === 'koalisi') return ubah(() => { o.koalisi = a.id || null; });
  const p = pilihanOrang(S, o).pilihan; if (!calon(a.id)) return kabar('Pilih calon dulu di bilah alat.');
  if (perCalon()) return pindahkan(k, a.id);
  if (T.mode === 'MWA') return ubah(() => setPilihan(o, 0, a.id));
  if (p.includes(a.id)) return ubah(() => setPilihan(o, p.indexOf(a.id), null));
  if (!p.includes(null)) return kabar(`${namaO(o)} sudah memakai tiga suaranya. Batalkan salah satu lewat profilnya.`);
  ubah(() => setPilihan(o, p.indexOf(null), a.id));
}

const AKSI = {
  mode: (i) => { henti(); T.mode = i; if (i === 'MWA' && T.tab === 'kampus') T.tab = 'ruang'; T.pilih.clear(); T.unit = ''; gambar(); }, tab: (i) => { henti(); T.tab = i; gambar(); }, tata: (i) => { T.tata = i; gambar(); }, tampil: (i) => { henti(); T.tampil = i; gambar(); }, 'lihat-anggota': (i) => { T.lihatAnggota = i; gambar(); }, 'pilih-unit': (i) => { T.unit = T.unit === i ? '' : i; gambar(); }, 'uji-pilih': (i, n) => { T.uji = { dari: i || null, ke: n }; gambar(); fokusVonis(); }, 'uji-batal': () => { T.uji = null; gambar(); fokusVonis(); }, 'uji-tabel': () => { T.ujiTabel = !T.ujiTabel; gambar(); }, fokus: (i) => { const p = pandangan(); if (!p) return; if (perCalon()) { T.sudut = null; return p.fokus(unitDari(i)?.orang ?? []); } T.gedung = i; T.sudut = null; p.pilih(i); p.fokus(i); },
  unit: (i) => { T.profil = 'u:' + i; T.gedung = i; pandangan()?.pilih(i); gProfil(); },
  temu: (i, j) => { $('#temuan').hidden = true; $('#cari-semua').value = ''; if (j === 'tempat') { henti(); if (T.mode !== 'SA') { T.mode = 'SA'; T.pilih.clear(); T.unit = ''; } T.tab = 'kampus'; T.tata = 'peta'; T.gedung = null; gambar(); T.sudut = null; return kampus?.fokus(i); } if (j === 'unit') { if (T.mode !== 'SA') AKSI.mode('SA'); AKSI.unit(i); return AKSI.fokus(i); } const o = orang(i); if (o && o.lembaga !== T.mode) AKSI.mode(o.lembaga); T.profil = i; if (o?.lembaga === 'SA') { T.gedung = kU(o.unit); if (!perCalon()) AKSI.fokus(T.gedung); } if (o && perCalon()) { T.sudut = null; suara?.fokus([i]); } gProfil(); },
  putar: () => mulaiPutar(), 'putar-henti': () => { henti(); gambar(); }, 'putar-jeda': () => { if (!T.putar) return; T.putar.jeda = !T.putar.jeda; clearTimeout(jamPutar); gAlat(); langkahPutar(); }, urung: urungkan, samar: () => { T.samar = !T.samar; T.cari = ''; gambar(); },
  alat: (i) => { T.alat = { jenis: i, id: i === 'koalisi' ? S.koalisi[0]?.id ?? '' : i === 'calon' ? utama()?.id : null }; gambar(); },
  profil: (i) => { T.profil = i; gProfil(); $('#profil button').focus(); }, 'profil-tutup': () => { T.profil = null; T.gedung = null; pandangan()?.pilih(null); gProfil(); },
  'kol-baru': () => tanya('Tambah koalisi', medan('nama', 'Nama koalisi', 'required maxlength="40"'), 'Tambah koalisi', (v) => ubah(() => { const dipakai = S.koalisi.map((k) => k.warna); let w = 0; while (dipakai.includes(w) || dipakai.includes(WK[w])) w++; if (w >= WK.length) w = warnaBaru(dipakai); S.koalisi.push({ id: idBaru('ko'), nama: v.nama.trim() || 'Koalisi baru', warna: w, pilihan: [null, null, null], ikut: null }); }, 'Koalisi ditambahkan. Isi paket calonnya, lalu masukkan anggotanya.')),
  'kol-hapus': (i) => { T.profil = null; ubah((s) => hapusKoalisi(s, i), 'Koalisi dihapus. Anggotanya kembali ke Belum pasti.'); },
  'calon-baru': () => { if (S.kandidat.length >= NOMAKS) return kabar(`Paling banyak ${NOMAKS} calon.`); tanya('Tambah calon rektor', `${medan('nama', 'Nama', 'maxlength="80" placeholder="Nama dan gelar"')}${medan('fakultas', 'Fakultas asal', 'maxlength="80"')}${medan('jabatan', 'Jabatan sekarang', 'maxlength="120"')}${pilihRupa()}<label class="medan"><span>Atau ambil dari anggota Senat</span><select name="orang">${opsi(S.orang.filter((o) => o.lembaga === 'SA' && o.nama && !S.kandidat.some((k) => k.orangId === o.id)).map((o) => [o.id, `${namaO(o)} (${o.unit})`]), null, 'Tidak')}</select></label>`, 'Tambah calon', (v) => { const o = orang(v.orang); if (!o && !v.nama.trim()) return salah('Isi nama calon atau pilih anggota Senat.'); const pakai = S.kandidat.map((k) => wc(k.id)), id = idBaru('kd'); ubah(() => { S.kandidat.forEach((k) => { k.warna ??= wc(k.id); }); S.kandidat.push({ id, nama: o?.nama ?? v.nama.trim(), fakultas: o?.fakultas ?? v.fakultas, jabatan: o?.jabatan ?? v.jabatan, rupa: o?.rupa ?? v.rupa, bidang: '', profilUrl: '', orangId: o?.id ?? null, aktif: true, utama: !S.kandidat.length, riwayat: [], warna: WC.find((w) => !pakai.includes(w)) ?? ABU }); }, 'Calon ditambahkan. Masukkan ke paket koalisi supaya mendapat suara.'); }); },
  'calon-hapus': (i) => { T.profil = null; ubah((s) => { s.kandidat.forEach((k) => { k.warna ??= wc(k.id); }); return hapusKandidat(s, i); }, 'Calon dihapus beserta suaranya. Tekan Urungkan untuk mengembalikan.'); },
  bobot: (i) => ubah(() => { S.caraBobot = i; }), 'finalis-sa': () => ubah(() => { S.finalis = null; }), 'bersih-pilih': () => { T.pilih.clear(); gambar(); }, 'ikut-koalisi': (i) => ubah(() => { Object.assign(orang(i), { pilihan: null, kosong: false }); }),
  'orang-baru': (unit) => { const l = unit ? 'SA' : T.mode; tanya('Tambah anggota ' + (l === 'SA' ? 'Senat Akademik' : 'MWA'), isianOrang({ unit }, l) + `<label class="medan"><span>Koalisi</span><select name="koalisi">${opsi(S.koalisi.map((k) => [k.id, k.nama]), unitDari(kU(unit))?.kelompok, 'Belum pasti')}</select></label>`, 'Tambah anggota', (v) => (!v.nama.trim() ? salah('Isi nama anggota.') : ubah((s) => tambahOrang(s, { ...bacaOrang(v), lembaga: l, koalisi: v.koalisi }, Object.keys(FOTO)), `${T.samar ? 'Anggota' : pendek(v.nama)} ditambahkan. Kursi, peta, dan hitungan sudah menyesuaikan.`))); },
  'orang-ubah': (i) => { const c = calon(i), o = orang(i) ?? orang(c?.orangId); if (T.samar) return kabar('Matikan dulu "Samarkan nama" untuk mengubah data.'); if (!o) return tanya('Ubah data calon', medan('nama', 'Nama', `required maxlength="80" value="${h(c.nama)}"`) + medan('jabatan', 'Jabatan sekarang', `maxlength="120" value="${h(c.jabatan)}"`) + medan('bidang', 'Bidang keahlian', `maxlength="120" value="${h(c.bidang)}"`) + pilihRupa(c.rupa), 'Simpan perubahan', (v) => ubah(() => { Object.assign(calon(i), { rupa: v.rupa, nama: v.nama.trim() || c.nama, jabatan: v.jabatan.trim(), bidang: v.bidang.trim() }); }, 'Data calon diperbarui.')); tanya('Ubah data anggota', isianOrang(o, o.lembaga), 'Simpan perubahan', (v) => ubah((s) => ubahOrang(s, o.id, bacaOrang(v)), 'Data anggota diperbarui di semua tampilan.')); },
  'orang-hapus': (i) => { if (orang(i).peran) return kabar('Kursi Menteri dan Rektor tidak bisa dihapus. Pakai Ubah data untuk mengganti orangnya, lalu ganti foto dan riwayatnya.'); const n = namaO(orang(i)); T.profil = null; T.pilih.delete(i); ubah((s) => hapusOrang(s, i), `${n} dihapus dari daftar anggota. Tekan Urungkan untuk mengembalikan.`); },
  'unit-ubah': (unit) => { const k = kU(unit), lain = new Set([...KU].filter(([u]) => u !== unit).map(([, x]) => x)); tanya('Ubah unit', medan('nama', 'Nama unit', `required maxlength="80" value="${h(unit)}"`) + `<label class="medan"><span>Gedung di peta dan ruang Senat</span><select name="gedung">${opsi((KD?.unit ?? []).filter((x) => !lain.has(x.kunci)).map((x) => [x.kunci, x.gedung[0]?.nama ? `${x.singkatan} (${x.gedung[0].nama})` : x.singkatan]), k, 'Belum punya gedung')}</select></label>`, 'Simpan perubahan', (v) => { const n = v.nama.trim(); if (!n) return salah('Isi nama unit.'); if (n !== unit && KU.has(n)) return salah('Nama itu sudah dipakai unit lain.'); T.unit = ''; ubah((s) => gantiNamaUnit(s, unit, n, KD ? v.gedung : k.startsWith('unit:') ? '' : k), 'Unit diperbarui di semua tampilan.'); T.profil = 'u:' + kU(n); T.gedung = kU(n); pandangan()?.pilih(T.gedung); gProfil(); }); },
  gabung: (a, b) => { T.uji = null; ubah((s) => gabungkan(s, a || null, b), 'Gabungan diterapkan. Tekan Urungkan untuk kembali.'); },
  'skenario-baru': () => tanya('Simpan skenario', `${medan('nama', 'Nama skenario', 'required maxlength="60"')}<p class="ket">Menyimpan calon, koalisi, pilihan, dan kehadiran. Bandingkan di tab Uji koalisi.</p>`, 'Simpan skenario', (v) => ubah(() => { S.skenario.push({ nama: v.nama.trim() || 'Tanpa nama', isi: ambilSkenario(S) }); }, 'Skenario disimpan.')),
  'skenario-muat': (_, n) => ubah((s) => terapkanSkenario(s, s.skenario[n].isi), 'Skenario dibuka.'), 'skenario-hapus': (_, n) => ubah(() => { S.skenario.splice(n, 1); }, 'Skenario dihapus.'),
  'foto-hapus': (i) => tanya('Hapus foto ini?', '<p>Foto dihapus dari laptop ini dan avatar kembali memakai inisial. Tindakan ini tidak bisa diurungkan.</p>', 'Hapus foto', async () => { const r = await fetch(`/foto/${i}.webp`, { method: 'DELETE' }).catch(() => null); await muatFoto(); gambar(); kabar(r?.ok ? 'Foto dihapus.' : 'Foto belum terhapus. Pastikan server War Room berjalan.'); }),
  'riwayat-hapus': (_, n) => ubah(() => { pemilikRiwayat().riwayat.splice(n, 1); }, 'Riwayat dihapus.'),
  'riwayat-baru': () => tanya('Tambah riwayat jabatan', `<label class="medan"><span>Jenis</span><select name="kategori">${opsi([['universitas', 'Jabatan di universitas'], ['kementerian', 'Kementerian atau lembaga negara'], ['organisasi', 'Organisasi, termasuk Muhammadiyah dan NU'], ['lain', 'Lainnya']], 'universitas')}</select></label>${medan('jabatan', 'Jabatan', 'required maxlength="120"')}${medan('lembaga', 'Lembaga', 'required maxlength="120"')}<div class="tiga">${medan('mulai', 'Tahun mulai', 'inputmode="numeric" pattern="[0-9]{4}" maxlength="4"')}${medan('selesai', 'Tahun selesai, atau kini', 'pattern="[0-9]{4}|kini" maxlength="4"')}</div>${medan('sumber', 'Tautan sumber', 'type="url" required placeholder="https://"')}`, 'Tambah riwayat', (v) => ubah(() => { const p = pemilikRiwayat(); (p.riwayat ??= []).push({ ...v, manual: true }); }, 'Riwayat ditambahkan.')),
};
const pilihRupa = (r) => `<label class="medan"><span>Rupa avatar</span><select name="rupa">${opsi(RUPA, r ?? 'pendek')}</select></label>`;
const isianOrang = (o, l) => { const un = [...new Set(S.orang.filter((x) => x.lembaga === l).map((x) => x.unit))]; return medan('nama', 'Nama dan gelar', `maxlength="120" ${o.id ? '' : 'required'} value="${h(o.nama)}"`) + medan('jabatan', 'Jabatan', `maxlength="160" value="${h(o.jabatan)}"`) + `<div class="tiga"><label class="medan"><span>${l === 'SA' ? 'Fakultas atau unit' : 'Unsur'}</span><select name="unit">${opsi(un.map((u) => [u, u]), o.unit)}</select></label>${medan('unitBaru', 'Atau tulis yang baru', 'maxlength="80"')}</div>` + medan('bidang', 'Bidang keahlian', `maxlength="120" value="${h(o.bidang)}"`) + `${pilihRupa(o.rupa)}<label class="medan"><span>Catatan tim</span><textarea name="catatan" rows="3" maxlength="2000">${h(o.catatan)}</textarea></label>`; };
const bacaOrang = ({ unitBaru, koalisi, ...v }) => ({ ...v, unit: unitBaru.trim() || v.unit });
const pemilikRiwayat = () => { const o = orang(T.profil) ?? calon(T.profil); return (o.orangId && orang(o.orangId)) || o; };

const GANTI = {
  susunan: (e) => { T.susunan = e.value; gambar(); }, urutan: (e) => { T.urutan = +e.value; gambar(); }, 'unit-info': (e) => ubah(() => { (S.infoUnit ??= {})[e.dataset.i] = e.value.trim(); }, 'Informasi unit disimpan.'), 'kol-warna': (e) => ubah(() => { kol(e.dataset.i).warna = e.value; }), 'c-warna': (e) => ubah(() => { calon(e.dataset.i).warna = e.value; }),
  'kol-nama': (e) => ubah(() => { kol(e.dataset.i).nama = e.value.trim() || 'Tanpa nama'; }),
  'kol-pilih': (e) => ubah(() => { const p = kol(e.dataset.i).pilihan, n = +e.dataset.n, j = e.value ? p.indexOf(e.value) : -1; if (j >= 0) p[j] = p[n]; p[n] = e.value || null; }),
  'kol-ikut': (e) => ubah(() => { const k = kol(e.dataset.i); const t = kol(e.value), putus = t && sampai(S, t.id, k.id); k.ikut = e.value || null; if (putus) t.ikut = null; }),
  'o-kol': (e) => ubah(() => { orang(e.dataset.i).koalisi = e.value || null; }), 'o-pilih': (e) => ubah(() => setPilihan(orang(e.dataset.i), +e.dataset.n, e.value)), 'o-hadir': (e) => ubah(() => { orang(e.dataset.i).hadir = e.checked; }),
  'c-nama': (e) => ubah(() => { const c = calon(e.dataset.i); c.nama = e.value.trim() || c.nama; }), 'c-aktif': (e) => ubah(() => { calon(e.dataset.i).aktif = e.checked; }), 'c-utama': (e) => ubah(() => S.kandidat.forEach((k) => { k.utama = e.checked && k.id === e.dataset.i; })),
  'alat-id': (e) => { T.alat.id = e.value; }, warna: (e) => { T.warna = e.value; gambar(); }, 'unit-kol': (e) => { const v = e.value === '-' ? null : e.value; if (e.value) ubah((s) => pindahUnit(s, e.dataset.i, v), `${e.dataset.i} dipindahkan ke ${kol(v)?.nama ?? 'Belum pasti'}.`); }, 'saring-unit': (e) => { T.unit = e.value; gambar(); }, 'saring-kol': (e) => { T.kol = e.value; gambar(); },
  pilih: (e) => { T.pilih[e.checked ? 'add' : 'delete'](e.dataset.i); gambar(); }, 'pilih-semua': (e) => { saring().forEach((o) => T.pilih[e.checked ? 'add' : 'delete'](o.id)); gambar(); },
  massal: (e) => { const v = e.value === '-' ? null : e.value, n = T.pilih.size; if (!e.value) return; const p = new Set(T.pilih); T.pilih.clear(); ubah(() => S.orang.forEach((o) => { if (p.has(o.id) && o.peran !== 'rektor') o.koalisi = v; }), `${n} anggota dipindahkan ke ${v ? kol(v).nama : 'Belum pasti'}.`); },
  finalis: (e) => { const f = finalisDipakai(S).finalis, n = +e.dataset.n, a = [f[0], f[1], f[2]], j = e.value ? a.indexOf(e.value) : -1; if (j >= 0) a[j] = a[n]; a[n] = e.value; ubah(() => { S.finalis = a.filter(Boolean); }); },
  fakultas: (e) => ubah(() => { pemilikRiwayat().fakultas = e.value.trim(); }),
  foto: async (e) => {
    const b = e.files[0], id = e.dataset.i; if (!b) return;
    try {
      const g = await createImageBitmap(b), s = Math.min(g.width, g.height), k = document.createElement('canvas'); k.width = k.height = 360;
      k.getContext('2d').drawImage(g, (g.width - s) / 2, (g.height - s) * 0.2, s, s, 0, 0, 360, 360);
      const w = await new Promise((r) => k.toBlob(r, 'image/webp', 0.88)), r = await fetch(`/foto/${id}.webp`, { method: 'PUT', body: w }); if (!r.ok) throw 0;
      await muatFoto(); gambar(); kabar('Foto disimpan di laptop ini.');
    } catch { kabar('Foto tidak bisa dibaca. Coba berkas JPG atau PNG.'); }
  },
};

document.addEventListener('click', (e) => { if (!e.target.closest('.cari')) { const t = $('#temuan'); if (t) t.hidden = true; } const b = e.target.closest('[data-a]'); if (b) AKSI[b.dataset.a]?.(b.dataset.i, b.dataset.n); });
document.addEventListener('change', (e) => { const c = e.target.dataset?.c; if (!c || c === 'cari') return; if (e.target.matches('select,[type=checkbox],[type=color],[type=file]')) ditekan = false; else mengetik = true; try { GANTI[c]?.(e.target); } finally { mengetik = false; } });
document.addEventListener('input', (e) => { if (e.target.id === 'cari-semua') gTemuan(); if (e.target.dataset?.c === 'cari') { T.cari = e.target.value; gambar(); } });
document.addEventListener('keydown', (e) => { if (e.target.id === 'cari-semua') { if (e.key === 'Escape') { e.target.value = ''; gTemuan(); e.target.blur(); return; } if (e.key === 'Enter') { $('#temuan button')?.click(); return; } } if (e.key === '/' && !e.target.matches('input,textarea,select') && !$('#dialog').open) { e.preventDefault(); $('#cari-semua').focus(); } if (e.key === 'Escape' && T.profil && !$('#dialog').open) AKSI['profil-tutup'](); if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !$('#dialog').open && !document.body.classList.contains('menyeret') && !e.target.matches('input,textarea')) { e.preventDefault(); urungkan(); } });

const petunjuk = (k, x, y) => {
  const e = $('#petunjuk'); e.hidden = !k; if (!k) return;
  if (k.jenis === 'tempat') e.innerHTML = `<b>${h(k.nama)}</b>${h(k.uraian)}`;
  else if (k.jenis === 'gedung') { const u = unitDari(k.kunci); if (!u) { e.hidden = true; return; } const inf = !T.samar && S.infoUnit?.[u.unit]; e.innerHTML = `<b>${h(u.unit)}</b>${u.orang.length} anggota Senat${inf ? `<br><em>${h(inf.slice(0, 120))}</em>` : ''}<br>${Object.entries(u.jumlah).map(([i, n]) => `${h(kol(i)?.nama ?? 'Belum pasti')}: ${n}`).join('<br>')}`; }
  else if (k.jenis === 'calon') { const c = calon(k.id); e.innerHTML = `<b>${h(namaO(c))}</b>Calon rektor`; }
  else { const o = orang(k.id), p = pilihanOrang(S, o).pilihan.filter(Boolean); e.innerHTML = `<b>${h(namaO(o))}</b>${h(o.unit)}<br>Koalisi: ${h(kol(o.koalisi)?.nama ?? 'Belum pasti')}<br>${o.peran === 'rektor' ? 'Tanpa hak suara' : o.hadir === false ? 'Absen' : p.length ? 'Memilih ' + h(p.map((i) => namaO(calon(i))).join(', ')) : 'Pilihan belum ditentukan'}`; }
  const w = $('#panggung').clientWidth, t = $('#ruang').clientHeight; e.style.left = Math.min(x + 14, w - e.offsetWidth - 8) + 'px'; e.style.top = Math.min(y + 14, t - e.offsetHeight - 8) + 'px';
};

try {
  const r = await fetch('/api/data'); if (!r.ok) throw 0; REV = r.headers.get('X-Revisi') ?? ''; S = rapikan(await r.json()); await muatFoto();
  M3 = await buatMesin($('#ruang'), $('#label'), { klik: klikAvatar, tunjuk: petunjuk, seret: (k, id) => pindahkan(k, id, true), kartu, hilang: () => { $('#panggung').insertAdjacentHTML('beforeend', '<div class="putus"><p>Tampilan 3D terputus dari kartu grafis. Data Anda sudah tersimpan.</p><button class="utama">Muat ulang</button></div>'); $('.putus button').onclick = () => location.reload(); }, kamera: (k) => $('#kompas')?.style.setProperty('--arah', `${k.yaw}rad`) });
  if (M3) ruang = buatRuang(M3); else { $('#ruang').hidden = true; $('#panggung').insertAdjacentHTML('beforeend', '<div class="putus"><p>Browser ini tidak mendukung tampilan 3D (WebGPU atau WebGL2). Pakai Chrome atau Edge terbaru. Halaman Anggota, Hitungan, Uji koalisi, dan Prioritas tetap bisa dipakai.</p></div>'); T.tab = 'daftar'; }
  $('#kamera').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if ('u' in b.dataset) kampus?.utara(); else if ('l' in b.dataset) { T.lapang = !T.lapang; document.body.classList.toggle('lapang', T.lapang); bingkai(); if (T.sudut && !M3.digeser()) pandangan()?.sudut(T.sudut); } else if (b.dataset.b) M3.belok(+b.dataset.b); else if (b.dataset.s) (T.sudut = b.dataset.s, pandangan()?.sudut(b.dataset.s)); else M3.dekat(+b.dataset.z); };
  let jamUkur; addEventListener('resize', () => { bingkai(); clearTimeout(jamUkur); jamUkur = setTimeout(() => { if (T.sudut && !M3.digeser() && !$('#panggung').hidden) pandangan()?.sudut(T.sudut); }, 160); });
  gambar();
  siapGedung();
  if (new URLSearchParams(location.search).has('uji')) window.__uji = { titik: () => pandangan().titik(), zona: () => pandangan().zona(), data: () => S, M: M3, T };
} catch (e) { console.error(e); document.body.innerHTML = '<p style="padding:30px">Data belum bisa dibuka. Pastikan server War Room berjalan dan berkas aplikasi/data/warroom.json ada, lalu muat ulang.</p>'; }
