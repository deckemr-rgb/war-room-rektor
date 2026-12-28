# Prompt: War Room Pemilihan Rektor UGM

Aplikasi localhost untuk tim pemenangan satu bakal calon Rektor Universitas Gadjah Mada. Isinya peta dukungan di Senat Akademik (SA) dan Majelis Wali Amanat (MWA), simulasi suara kedua tahap, ruang rapat 3D berisi avatar semua anggota, dan program kerja yang bisa dijelajahi.

Disusun 23 Desember 2026. Prompt ini sengaja tidak memuat nama anggota, nama kandidat, atau arah dukungan siapa pun, selain nama pejabat lama di tautan berita publik (§16). Data anggota masuk lewat impor Excel di laptop pemilik.

## Bagian 0 · Untuk pemilik proyek (agent mengabaikan bagian ini)

### 0.1 Siapkan folder

War Room dibuat sebagai proyek terpisah dari Satu Kampus. Satu Kampus melarang data per orang dan ditujukan bagi pimpinan UGM yang sedang menjabat, sedangkan War Room berisi perkiraan sikap per orang.

Jalankan dari folder yang berisi `PROMPT.md` ini:

```powershell
New-Item -ItemType Directory -Force E:\war-room-rektor\docs\acuan | Out-Null
Copy-Item .\PROMPT.md, .\PROMPT.html E:\war-room-rektor\docs\
Copy-Item .\acuan\ruang-rapat.webp E:\war-room-rektor\docs\acuan\
Set-Location E:\war-room-rektor
git init -b main
```

Node 24 yang dibutuhkan sudah ada di proyek Satu Kampus. Agent memakainya sendiri sesuai §11.1, jadi Anda tidak perlu mengatur apa pun.

### 0.2 Jaga berkas rahasia

- Jangan salin Excel asli ke folder proyek dan jangan lampirkan ke percakapan agent. Agent bekerja dengan Excel tiruan yang bentuknya sama.
- Setelah tahap W1 selesai, buka aplikasi dengan klik dua kali `warroom.cmd`, lalu impor berkas asli lewat menu **Data dan Aturan**. Data asli tersimpan di `E:\war-room-data`, terpisah dari folder proyek.
- Setelah impor data asli dan di akhir setiap tahap, klik dua kali `periksa-rahasia.cmd`. Hasilnya harus 0 temuan.
- Tutup aplikasi itu sebelum mengirim pesan tahap berikutnya kepada agent.
- Pastikan `E:\war-room-rektor` dan `E:\war-room-data` tidak ikut tersinkron ke OneDrive atau Google Drive.
- Nyalakan **Pengaturan > Privasi & keamanan > Enkripsi perangkat** dan pastikan drive E: ikut terenkripsi. Windows Home tidak punya pengaturan BitLocker lengkap. Bila menu itu tidak ada, tunda impor data asli sampai disk terenkripsi dengan cara lain.

### 0.3 Cara menjalankan

Buka folder `E:\war-room-rektor` di Claude Code atau Codex, lalu kirim pesan tahap W0 dari §14. Agent berhenti di akhir setiap tahap. Baca laporannya, coba hasilnya, lalu kirim pesan tahap berikutnya. Pakai satu percakapan per tahap.

Mulai W1, `warroom.cmd` membuka aplikasi dengan data asli Anda. Untuk mematikan aplikasi, tutup jendela hitam (konsol) yang terbuka bersamanya. Menutup browser saja tidak cukup.

### 0.4 Keputusan bawaan

Bila ada yang tidak cocok, tulis perubahannya di baris "Perubahan keputusan" pada pesan W0. Mengubah tabel ini saja tidak berpengaruh karena agent tidak membacanya.

| # | Hal | Bawaan |
|---|---|---|
| 1 | Tempat berjalan | Satu laptop, `127.0.0.1`, tanpa internet saat dipakai |
| 2 | Pengguna | Satu operator mengisi data, tim melihat di layar rapat |
| 3 | Stack | Sama dengan Satu Kampus, ditambah pustaka 3D |
| 4 | Aturan SA | "Satu orang tiga suara" sebagai bawaan, penilaian lima kriteria tersedia |
| 5 | Aturan MWA | Menteri 35%, sisanya dibagi rata, Rektor tanpa suara |
| 6 | Avatar | Figur bergaya dengan inisial, tanpa meniru wajah asli |
| 7 | Identitas | Tanpa logo resmi UGM, penanda "Dokumen internal tim · simulasi" di setiap layar kecuali mode pemaparan |

### 0.5 Yang perlu Anda pastikan

1. **Aturan resmi periode 2027–2032.** Saat prompt ini disusun, aturan dan jadwalnya belum ditemukan. Begitu terbit, sesuaikan di menu Data dan Aturan.
2. **Pilihan ke-2 dan ke-3 setiap anggota SA.** Excel mencatat satu pilihan per orang, sedangkan skema tiga suara memerlukan tiga.
3. **Arti kolom "Status Quo".** Kolom itu bisa berarti kandidat tertentu atau kelompok yang kandidatnya belum jelas. Aplikasi akan menanyakannya saat impor.

---

## 1 · Konteks

Kamu membangun War Room dari nol di folder ini. Folder ini berisi `docs/PROMPT.md`, `docs/PROMPT.html` (salinan untuk dibaca manusia), dan `docs/acuan/ruang-rapat.webp` (foto ruang rapat sebagai acuan suasana 3D).

Pemilihan berjalan dalam dua tahap:

1. **Seleksi di SA.** Sekitar 90 anggota memilih dari semua bakal calon. Tiga nama lolos.
2. **Pemilihan di MWA.** 19 anggota memilih satu dari tiga nama. Menteri memegang 35% suara dan Rektor yang menjabat tidak memilih.

Kedua tahap menuntut strategi berbeda. Di SA, menjadi pilihan kedua atau ketiga bagi banyak orang sudah cukup. Di MWA, yang menentukan adalah mayoritas dan posisi Menteri.

War Room harus menjawab empat pertanyaan ini dalam satu rapat:

- Seberapa besar peluang kandidat utama lolos tiga besar, lalu terpilih?
- Kombinasi suara mana saja yang cukup untuk menang?
- Siapa yang perlu ditemui lebih dulu, dan siapa yang menghubungi?
- Program mana yang paling relevan untuk dibicarakan dengan orang itu?

## 2 · Pengguna, ukuran berhasil, dan anti-tujuan

**Pengguna:** operator (mengisi dan mengimpor data), kandidat utama dan tim inti (membaca di layar rapat), serta PIC (menerima daftar tindak lanjut dari operator).

**Berhasil bila:**

- Operator mengimpor Excel dan melihat peta kedua lembaga dalam waktu paling lama 5 menit, termasuk memetakan kolom.
- Mengubah sikap satu anggota langsung memperbarui hitungan suara, dan peluang hasil simulasi menyusul dalam waktu paling lama 3 detik.
- Setiap angka peluang menampilkan asumsi, jumlah percobaan, dan waktu data terakhir diubah.
- Ruang 3D menampilkan 19 anggota MWA atau 90 anggota SA dengan ≥ 30 fps di laptop pemilik.
- Tidak ada permintaan jaringan keluar saat aplikasi dipakai (dibuktikan dengan tes).

**Anti-tujuan.** Pekerjaan gagal bila salah satu terjadi, walaupun aplikasinya jalan:

- perkiraan sikap terlihat seperti hasil suara resmi;
- peluang ditampilkan sebagai kepastian, atau tanpa asumsinya;
- nama atau sikap anggota muncul di log, commit, tangkapan layar, laporan, atau layar pemaparan;
- sikap, agama, pandangan politik, atau kesehatan seseorang ditebak dari nama, gelar, atau organisasinya;
- ada fitur untuk menekan, mengancam, menjanjikan imbalan, menyebar kabar bohong, atau membongkar pilihan seseorang setelah pemungutan suara rahasia;
- wajah orang sungguhan dibuat atau diubah oleh AI. Foto asli yang dipasang tim sendiri boleh;
- agent membuka Excel asli milik pemilik.

## 3 · Cara kerja

Kamu memegang tiga peran: analis pemilu (hitungan suara harus tahan diperdebatkan), perancang produk, dan lead engineer.

- Kerjakan satu tahap yang diminta (§13), lalu berhenti. Jangan mulai tahap berikutnya.
- Klaim "selesai" disertai bukti: keluaran perintah, angka terukur, atau tangkapan layar dari **data sintetis**. Yang tidak bisa diukur ditulis "belum diukur" beserta alasannya.
- Mesin hitung dikerjakan dengan tes lebih dulu. Tulis tes, jalankan sampai gagal, lalu implementasikan.
- Baca dokumentasi pustaka yang terpasang sebelum memakai API-nya.
- Catat keputusan di `docs/PLAN.md` dan hasil tahap di `docs/laporan/W*.md`.
- Commit kecil per tahap dengan pesan bahasa Indonesia. Jangan push dan jangan membuat repositori jarak jauh.
- Pada W0, buat `AGENTS.md` berisi ringkasan §2 (anti-tujuan), §3, §11, dan §15, serta `CLAUDE.md` yang merujuk ke `AGENTS.md`.

## 4 · Aturan pemilihan

Semua aturan disimpan sebagai **profil aturan** yang bisa diganti di menu Data dan Aturan. Jangan menanam angka aturan di komponen UI.

### 4.1 Dasar yang sudah diperiksa

Sumber: Peraturan MWA UGM Nomor 3 Tahun 2016 dan perubahannya, Nomor 1 Tahun 2022. Perubahan 2022 menyentuh Pasal 3, 5, 8, 14, 15, dan 21. Pasal tentang penilaian SA dan pemungutan suara MWA tidak berubah.

| Hal | Ketentuan | Pasal |
|---|---|---|
| Rapat pleno SA sah | Hadir lebih dari 2/3 anggota. Bila belum terpenuhi, ditunda 2×15 menit lalu dinyatakan sah | 13(2) |
| Penilaian SA | Lima kriteria: komitmen pada nilai dan jati diri UGM, menjaga keutuhan dan keberlanjutan UGM, integritas dan komitmen, kepemimpinan dan kemampuan manajerial, wawasan pendidikan tinggi | 16 |
| Hasil SA | Tiga calon. Bila bakal calon tiga atau kurang, semuanya ditetapkan | 17(1)–(2) |
| Rincian penilaian SA | Ditentukan rapat pleno SA | 17(4) |
| Rapat MWA sah | Hadir lebih dari 2/3 anggota, dengan penundaan yang sama | 19(2) |
| Cara memilih di MWA | Musyawarah dahulu, lalu pemungutan suara bila tidak mufakat | 22 |
| Bobot suara | Menteri 35% dari keseluruhan suara, sisa 65% dibagi rata kepada anggota lain | 23(1)–(3) |
| Rektor | Tidak memiliki hak suara | 23(5) |
| Yang memilih | Anggota MWA yang hadir | 24(1) |
| Putaran 1 | Menghasilkan dua calon teratas. Lebih dari 50% langsung terpilih | 25(1)a, 25(2) |
| Seri di putaran 1 | Pemungutan suara ulang untuk calon yang suaranya sama | 25(3) |
| Putaran 2 | Memilih satu dari dua calon | 25(1)b |

### 4.2 Yang belum pasti

- Catatan tim menyebut SA akan memakai **satu orang tiga suara**. Ini berbeda dari penilaian lima kriteria di Pasal 16. Sediakan keduanya dan beri label "Catatan tim, belum terverifikasi" pada profil tiga suara.
- Peraturan tidak menjelaskan pembulatan bobot Menteri. Berita resmi UGM tentang pemilihan 2017 menyebut 25 suara, yaitu 16 anggota masing-masing 1 suara dan wakil Menteri 9 suara. Pemilihan 2022 juga menghasilkan 25 suara. Sediakan dua cara hitung (§6.2).
- Peraturan tidak mengatur seri di putaran 2. Jangan mengundi pemenang. Tampilkan sebagai "seri, belum diatur".
- Peraturan tidak mengatur seri di batas tiga besar SA. Ikuti aturan simulasi di §6.1.
- Peraturan tidak menyebut apakah anggota SA atau MWA yang mencalonkan diri tetap memilih. Sediakan sakelar per anggota "punya hak suara".

### 4.3 Profil aturan bawaan

```ts
type ProfilAturan = {
  id: string; nama: string;
  status: "peraturan" | "catatan-tim" | "kustom";
  sumber: string;
  sa: {
    metode: "tiga-suara" | "lima-kriteria";
    suaraPerOrang: number;             // 3
    jumlahLolos: number;               // 3
    kuorum: { pembilang: 2; penyebut: 3 }; // hadir > 2/3
    skala: { min: number; maks: number };  // dipakai metode lima-kriteria, label Asumsi
    bobotKriteria: number[];           // lima angka, bawaan sama besar, label Asumsi
  };
  mwa: {
    persenMenteri: number;             // 35
    caraBobot: "persen" | "bulat";
    dasarSuara: "hadir" | "berhak";    // lihat §6.2
    kuorum: { pembilang: 2; penyebut: 3 };
  };
};
```

Sediakan dua profil siap pakai: **"Tiga suara (catatan tim)"** sebagai bawaan dan **"PerMWA 3/2016"** dengan metode lima kriteria.

## 5 · Data

### 5.1 Bentuk Excel sumber

Pemilik punya satu berkas `.xlsx`. Bentuknya seperti di bawah, sudah dicocokkan dengan berkas asli. Nama kolom kandidat berbeda-beda antar-sheet, jadi pengimpor membacanya dari berkas dan **tidak boleh** menanam nama apa pun.

| Sheet | Isi | Hal yang perlu ditangani |
|---|---|---|
| `Peta MWA UGM` | 19 anggota. Kolom B–E: nomor, nama, unsur, jabatan atau instansi. Kolom F–H: tanda per kandidat atau kelompok, diisi `1` | Judul di baris 2. Tanda Menteri berupa rumus `=F23*0.33`, dan F23 adalah total yang diketik. Satu total kolom juga diketik, bukan rumus. Rektor tanpa tanda. Kolom I hanya berisi catatan teks. Di bawahnya ada **tabel kedua** (lihat bawah) |
| `Peta Dekan` | 20 fakultas dan sekolah beserta dekan. Kolom E–H: tanda | Bertumpuk dengan baris Dekan di `SA Baru`, dengan gaya penulisan unit yang berbeda |
| `SA Baru` | 90 anggota di baris 3–92. Kolom A nomor, B unit, C jabatan, D–E nama, F–K tanda, L PIC, M catatan | Judul kolom dibaca dari baris 2 karena baris 1 hanya judul umum yang digabung. B digabung ke bawah per unit. C **tidak** digabung: "Senat" hanya ditulis di baris pertamanya, jadi teruskan nilai terakhir selama masih dalam unit yang sama. Letak nama ditentukan dari isi: bila D berupa angka, nama ada di E, dan bila D berupa teks, nama ada di D. Selain Dekan dan Senat ada satu baris Perwakilan. Enam baris pertama berisi jabatan pimpinan universitas tanpa nama. Kolom H, I, J tidak punya judul dan berwarna kuning, tetapi hanya H yang berisi tanda dan I tersembunyi. Dua sel nama punya komentar dan tiga sel nama berwarna kuning. Baris 93–95 berisi total |
| `Rencana Program …` (cari lewat awalan) | Judul di B2. Baris 3–21 bernomor 1–19. Baris 22–35 tanpa nomor | Baris tanpa nomor bercampur: program baru, potongan kalimat, dan butir a–d di bawah baris yang berakhiran titik dua. Sebagian teks diawali karakter tak terlihat U+2060 |
| `Sheet7` | Catatan bebas | **Jangan diimpor.** Tampilkan "dilewati" di laporan impor |

**Tabel kedua di `Peta MWA UGM`** terdiri atas tiga blok bertumpuk mulai baris 25. Setiap blok punya judul bebas, nomor, nama, dan unsur, tanpa kolom kandidat. Satu blok berarti "masih perlu dipastikan". Sebagian anggota tidak tercantum, sebagian nama disingkat, dan Menteri ditulis dengan nama jabatannya.

**Sel gabungan.** exceljs mengulang nilai sel induk di semua sel gabungan. Periksa `cell.isMerged` dan `cell.master`, lalu anggap sel anak kosong, kecuali unit yang memang diteruskan ke bawah. Gabungan yang perlu ditiru di data contoh: `Peta MWA UGM` B22:E23, F23:H23, B25:C25, B31:C31, B42:D42; `SA Baru` D2:E2, G1:K1, C3:E3 sampai C8:E8, A93:E93 sampai A95:E95, F95:K95, serta kolom B per unit; dan baris total `Peta Dekan`.

**Baris anggota** adalah baris yang kolom nomornya berisi angka dan letaknya di atas baris total. **Rumus** dibaca dari `result`. Bila kosong, tampilkan "rumus tanpa hasil", jangan dianggap 0.

Daftar program juga tersedia sebagai Markdown bernomor. Pengimpor program menerima `.xlsx` dan `.md`.

### 5.2 Data sintetis

Buat `scripts/data-contoh.mts` yang menghasilkan `contoh/pemetaan-contoh.xlsx` dengan bentuk persis §5.1, termasuk semua keanehannya. Pakai nama buatan yang jelas fiktif ("Anggota SA 01", "Kandidat Merah"). Sebaran sikapnya buatan sendiri dengan seed tetap. Rumus ditulis beserta `result`-nya. Sertakan juga dua gaya penulisan unit, satu pasangan nama dekan yang berbeda, satu nama jabatan, dan dua nama yang disingkat. Semua tes, tangkapan layar, dan demo memakai berkas ini.

### 5.3 Alur impor

1. **Pilih berkas.** Berkas dibaca di server lokal dari memori dan tidak disalin ke folder proyek.
2. **Petakan kolom.** Kolom tanda adalah kolom di sebelah kanan kolom identitas (nomor, unit, jabatan, nama, unsur, instansi) yang berisi minimal satu angka atau rumus di baris anggota. Aplikasi menampilkan huruf kolom, judul, warna judul, dan jumlah isinya. Operator memilih artinya: kandidat tertentu, *belum pasti*, atau *kelompok tanpa kandidat*. Kandidat bisa dibuat langsung di sini, dan judul dari sheet berbeda bisa menuju kandidat yang sama. Kolom tanda tanpa judul wajib dipetakan. Kolom kosong atau berisi teks dilaporkan "dilewati". Tiga blok di tabel kedua MWA dipetakan dengan pilihan yang sama, tanpa menebak artinya dari judul. Pemetaan disimpan untuk impor berikutnya.
3. **Periksa.** Tampilkan laporan sebelum menyimpan (§5.4).
4. **Simpan.** Impor pertama membuat data. Impor berikutnya menampilkan perbedaan per anggota, dan operator memilih mana yang diterima. Perubahan yang dibuat di aplikasi tidak tertimpa diam-diam.

Anggota tanpa nama tetap disimpan dengan jabatan sebagai nama tampil dan status "nama belum diisi". Pada impor berikutnya, pimpinan dan Dekan dicocokkan lewat lembaga, unit, dan jabatan. Anggota lain dicocokkan lewat nama tanpa gelar dan unit. Bila tidak pasti, operator memilih "orang yang sama" atau "orang baru". Memperbaiki nama tidak memutus riwayat.

Kolom L mengisi `pic`. Isi kolom M dan komentar sel ditampilkan per baris, dan operator memilih mana yang disalin ke `catatan`. Sel nama berwarna dilaporkan alamatnya saja.

Tanda pada kolom kandidat menjadi sikap **mendukung (+2)** terhadap kandidat itu dan **netral (0)** terhadap yang lain. Tanda *belum pasti* menjadi netral terhadap semua. *Kelompok tanpa kandidat* disimpan sebagai label. Sampai dihubungkan ke seorang kandidat, anggotanya dihitung netral dalam simulasi dan ditampilkan terpisah sebagai "kelompok, kandidat belum jelas".

Tanda hanya mengisi sikap, tidak mengisi `pilihan_sa`. Pilihan 1–3 diisi operator dari informasi langsung. Yang belum diketahui berstatus "belum didata". Tampilkan jumlahnya, jangan mengisinya dengan tebakan.

### 5.4 Pemeriksaan saat impor

- Jumlah anggota per sheet, dibandingkan dengan 90 dan 19.
- Jumlah tanda per kolom, dibandingkan dengan baris total di Excel. Angka lebih dari 0 atau rumus dihitung satu tanda. Tanda Menteri dihitung terpisah. Total yang diketik manual dilaporkan dan tidak dipakai sebagai pembanding.
- Anggota tanpa tanda atau dengan lebih dari satu tanda.
- **`Peta Dekan` dan `SA Baru`:** pasangkan berdasarkan unit setelah awalan "Fakultas" dan singkatan dalam kurung dibuang. Bila unit sama tetapi nama atau sikapnya berbeda, operator memilih mana yang benar. Hasilnya tetap satu orang per unit.
- **Dua tabel MWA:** cocokkan berurutan lewat nama persis, nama tanpa gelar, lalu kolom jabatan. Nama yang hanya mirip menjadi usulan. Yang tidak ada di blok mana pun dilaporkan "tidak tercantum", bukan "berbeda". Baris yang tidak cocok tidak dijadikan orang baru tanpa persetujuan operator.
- **Orang yang sama di SA dan MWA:** usulkan penggabungan lewat nama tanpa gelar dan lewat jabatan, lalu minta operator memastikan. Rektor ada di kedua lembaga, tetapi di `SA Baru` hanya tertulis sebagai jabatan.
- **Peran khusus:** `menteri` dan `rektor` dipastikan operator. Jangan menetapkannya hanya dari kata "rektor", karena kata itu juga muncul pada anggota lain. Data MWA bisa disimpan bila ada tepat satu Menteri dan satu Rektor.
- **Bobot Menteri:** bandingkan nilai sel ÷ F23 sebagai persentase dengan `persenMenteri` di profil aktif.

### 5.5 Tabel

SQLite lewat Drizzle, dengan **dua basis data terpisah**:

| Basis data | Letak | Dibuka oleh |
|---|---|---|
| Contoh | `data/contoh.db`, dibuat dari Excel contoh | `npm run dev`, `npm run demo` (hasil build), semua tes, dan tangkapan layar |
| Asli | `E:\war-room-data\warroom.db`, di luar proyek, diatur lewat `WARROOM_DATA` | Hanya pemilik, lewat `warroom.cmd` (menjalankan `npm run warroom`, hasil build) dan `periksa-rahasia.cmd` (baca saja) |

Agent tidak pernah menjalankan kedua berkas `.cmd` itu atau `npm run warroom`, dan tidak membuka folder data asli. Tes berhenti dengan galat bila jalurnya bukan `contoh.db`. Setiap layar kecuali `/paparan` menampilkan "DATA CONTOH" atau "DATA ASLI". Perubahan skema memakai migrasi yang diuji pada `contoh.db`, dan `npm run warroom` membuat salinan di folder data asli sebelum migrasi.

- `orang`: id, nama, nama tampil, inisial, kode samaran acak, tampilan avatar (boleh kosong).
- `keanggotaan`: orang, lembaga (`SA`/`MWA`), jabatan, unit (SA) atau unsur (MWA), peran khusus (`menteri`/`rektor`/`ketua`/`sekretaris`/kosong), kelompok (boleh kosong), punya hak suara, peluang hadir (bawaan 100%), nomor kursi, `pic`, `catatan`.
- `kelompok` (tampil sebagai **koalisi**): id, nama, warna, paket tiga kandidat berurutan (boleh kosong), dan koalisi yang diikuti bila bergabung.
- `riwayat_jabatan`: orang, kategori (`universitas`/`kementerian`/`organisasi`/`lain`), jabatan, lembaga, tahun mulai dan selesai (boleh kosong), tautan sumber (wajib), keterangan, sudah diperiksa atau belum.
- `era_rektor`: nama, tahun mulai, tahun selesai, sumber.
- `kandidat`: id, nama, nama pendek, warna, `utama` (tepat satu), aktif.
- `sikap`: orang, lembaga, kandidat, tingkat (−2 sampai +2), terkunci (hanya untuk +2 atau −2), sumber informasi (`langsung`/`pihak ketiga`/`perkiraan`), tanggal, dicatat oleh. Untuk orang yang duduk di SA dan MWA, sikap berlaku di keduanya secara bawaan. Operator bisa memisahkannya, dan perbedaannya diberi tanda.
- `pilihan_sa`: orang, urutan 1–3, kandidat atau kosong.
- `riwayat`: setiap perubahan sikap, nilai lama dan baru, waktu, alasan, dicatat oleh.
- `tindak_lanjut`: orang, PIC, tujuan, tenggat, status, hasil, program terkait.
- `program`, `klaster`, `program_kriteria`, `program_unit`, `program_ketergantungan` (§9).
- `skenario`: nama, profil aturan, asumsi, perubahan sikap terhadap data utama, hasil terakhir, seed.
- `profil_aturan`, `pemetaan_impor`, `pengaturan`.

Semua isian bebas (catatan, alasan, tujuan, hasil, label kelompok) dibatasi 280 karakter dengan petunjuk: "Tulis fakta yang relevan untuk pertemuan. Jangan menulis agama, pandangan atau afiliasi politik, kesehatan, urusan pribadi, atau janji imbalan."

## 6 · Mesin hitung

Fungsi murni di `src/lib/mesin/`, tanpa React, tanpa basis data, dan tanpa `Math.random`. Semua keacakan memakai pembangkit berseed.

Setiap percobaan punya aliran acak sendiri yang diturunkan dari seed dan nomor percobaan. Kehadiran, guncangan, dan galat setiap pasangan anggota–kandidat selalu diambil dalam urutan tetap, walaupun anggota absen atau pilihannya sudah didata. Pemungutan ulang memakai aliran terpisah. Dengan begitu, mengubah satu anggota tidak menggeser angka acak anggota lain.

### 6.1 Tahap SA

**Metode tiga suara.** Setiap anggota yang hadir memberi satu suara kepada tiga kandidat berbeda. Tiga perolehan tertinggi lolos.

Ambang aman, yaitu jumlah suara yang pasti lolos apa pun pilihan orang lain:

```
ambang(n, v, s) = floor(v × n / (s + 1)) + 1
n = pemilih yang hadir, v = suara per orang, s = jumlah yang lolos
```

Rumus ini berlaku bila kandidat lebih dari `s`. Bila hasilnya lebih dari `n`, tampilkan "tidak ada ambang aman". Sebut "ambang aman", bukan "syarat menang", karena kandidat bisa lolos dengan suara lebih sedikit.

**Kepastian lolos saat sebagian suara sudah diketahui.** Kandidat pasti lolos bila tiga lawan mustahil sama-sama menyamai suaranya. Untuk setiap lawan, hitung kekurangannya. Lawan yang kekurangannya melebihi jumlah anggota yang masih bisa memberinya suara diabaikan. Bila lawan tersisa kurang dari tiga, atau jumlah tiga kekurangan terkecil melebihi sisa suara, hasilnya "pasti lolos". Syarat ini cukup tetapi tidak perlu, jadi selain itu tulis "belum pasti". Tanpa suara yang diketahui dan 90 hadir, suara yang dibutuhkan harus 68.

**Metode lima kriteria.** Setiap anggota menilai setiap kandidat pada lima kriteria. Skor kandidat adalah rata-rata berbobot dari semua anggota yang hadir. Skala dan bobot berlabel Asumsi karena ditentukan rapat pleno SA. Dalam simulasi, nilai seseorang berasal dari tingkat sikapnya melalui tabel yang bisa diubah (bawaan: −2 → 20%, −1 → 40%, 0 → 60%, +1 → 75%, +2 → 90% dari rentang skala) ditambah galat acak dengan simpangan baku 8% dari rentang, lalu dipotong pada batas skala. Galat 8% diambil terpisah untuk setiap anggota, kandidat, dan kriteria. Kedua guncangan di §6.4 ikut ditambahkan dengan simpangan baku σ × 20% dari rentang. Sikap terkunci memakai nilai tabel tanpa galat pribadi. `pilihan_sa` tidak dipakai pada metode ini.

**Seri di batas tiga besar.** Sisa kursi diundi berseed di antara kandidat yang seri supaya percobaan bisa lanjut ke MWA (label Asumsi). Undian memakai satu angka acak per kandidat per percobaan. Tampilkan juga berapa persen percobaan yang memerlukan undian.

**Tiga kandidat atau kurang.** Tahap SA dilewati dan semuanya lolos (Pasal 17(2)). Tampilkan "ditetapkan tanpa seleksi" sebagai pengganti peluang, dan sembunyikan ambang.

### 6.2 Tahap MWA

`n` adalah jumlah anggota yang memilih selain Menteri. Pakai bilangan bulat supaya batas 50% tidak rusak oleh pembulatan pecahan.

| Cara | Bobot anggota lain | Bobot Menteri | Total |
|---|---|---|---|
| `persen` (bawaan, Pasal 23) | 65 | 35 × n | 100 × n |
| `bulat` (cocok dengan 25 suara pada 2017) | 1 | pembulatan terdekat dari n × 35/65 | n + bobot Menteri |

Untuk `persenMenteri = p`, gantikan 35 dengan p dan 65 dengan 100 − p. Bila Menteri atau wakilnya tidak memilih, semua anggota lain berbobot sama dan bobot Menteri 0.

Bawaan memakai `n` dari anggota yang **hadir**. Ini tafsir dari Pasal 24(1) dan angka 2017, jadi beri label "Tafsir". Sediakan sakelar untuk memakai seluruh anggota yang berhak. Pada pilihan itu, bobot orang yang absen hangus dan mayoritas dihitung dari suara yang masuk.

Kuorum menghitung semua anggota yang hadir, termasuk Rektor. Bobot dan mayoritas hanya menghitung pemilih.

**Alur putaran:**

1. Bila ada calon dengan `2 × suara > total suara masuk`, ia terpilih.
2. Bila tidak, dua teratas maju. Seri yang menentukan siapa masuk dua besar diselesaikan dengan pemungutan suara ulang antara yang seri. Pemungutan ulang ini hanya menentukan siapa yang maju, jadi suara di atas 50% di sini belum membuat calon terpilih. Bila ketiganya seri, putaran 1 diulang seluruhnya (label Tafsir).
3. Putaran 2 memilih suara terbanyak. Seri ditampilkan "seri, belum diatur".

Dengan dua calon, putaran 1 langsung menentukan, dan seri diselesaikan dengan pemungutan ulang. Dengan satu calon, tampilkan "calon tunggal, belum diatur" tanpa simulasi. Tanpa kandidat aktif, tampilkan keadaan kosong.

**Koalisi pemenang.** Hitung dan tampilkan jumlah minimal anggota yang diperlukan dengan dan tanpa Menteri. Tampilkan juga persentasenya, karena beberapa kombinasi menang atau kalah dengan selisih di bawah 1%.

### 6.3 Nilai acuan wajib

Semua nilai di bawah sudah dihitung dengan skrip terpisah. Jadikan tes.

**Ambang aman SA (v = 3, s = 3):**

| Hadir | Total suara | Ambang aman |
|---|---|---|
| 90 | 270 | 68 |
| 80 | 240 | 61 |
| 61 | 183 | 46 |

Nilai uji tambahan: n = 90, v = 2, s = 3 menghasilkan 46.

Kuorum: 61 dari 90 anggota SA, 13 dari 19 anggota MWA.

**Koalisi MWA:**

| Cara | n | Bobot Menteri / total | Dengan Menteri | Tanpa Menteri |
|---|---|---|---|---|
| persen | 17 | 595 / 1700 | 4 (50,29%); 3 kalah (46,47%) | 14; 13 kalah (49,71%) |
| persen | 16 | 560 / 1600 | 4 (51,25%); 3 kalah (47,19%) | 13; 12 kalah (48,75%) |
| persen | 15 | 525 / 1500 | 4 (52,33%); 3 kalah (48,00%) | 12; 11 kalah (47,67%) |
| bulat | 17 | 9 / 26 | 5 (53,85%); **4 seri (50,00%)** | 14; **13 seri (50,00%)** |
| bulat | 16 | 9 / 25 | 4 (52,00%); 3 kalah (48,00%) | 13; 12 kalah (48,00%) |
| bulat | 15 | 8 / 23 | 4 (52,17%); 3 kalah (47,83%) | 12; 11 kalah (47,83%) |

"Dengan Menteri" adalah jumlah anggota lain yang dibutuhkan selain Menteri. Kolom "Tanpa Menteri" berarti Menteri memilih calon lain.

Bila Menteri tidak memilih sama sekali: n = 17 perlu 9; n = 16 perlu 9, dan 8 seri; n = 15 perlu 8.

**Alur putaran, dari pemilihan 2017 (cara bulat, total 25):** putaran 1 menghasilkan 11, 7, 7. Dua calon yang seri dipilih ulang dengan hasil 13 dan 12. Putaran akhir menghasilkan 15 dan 10. Mesin harus menghasilkan urutan keputusan yang sama dari masukan ini.

### 6.4 Simulasi peluang

Model utilitas di bawah dipakai untuk SA metode tiga suara dan untuk MWA. SA metode lima kriteria memakai model nilai di §6.1, lalu tiga nama yang lolos diteruskan ke model MWA.

1. Setiap tingkat sikap punya bobot dasar yang bisa diubah: +2 → 20, +1 → 4, 0 → 1, −1 → 0,25, −2 → 0,05. Sikap terkunci +2 memakai 200 dan terkunci −2 memakai 0,005. Semua berlabel Asumsi.
2. Untuk setiap anggota dan kandidat, `utilitas = ln(bobot) + galat Gumbel(0,1) + guncangan umum + guncangan unit`.
3. Kedua guncangan diambil sekali per percobaan dari distribusi normal. **Guncangan umum** per kandidat berlaku untuk semua anggota SA dan MWA (`σ_umum`, bawaan 0,5). **Guncangan unit** per pasangan unit–kandidat membuat anggota satu unit cenderung bergerak bersama (`σ_unit`, bawaan 0,5). Di MWA, unsur dipakai sebagai unit. Orang di dua lembaga memakai unit SA-nya di kedua tahap. Keduanya berlabel Asumsi. Tanpa guncangan umum, simulasi terlalu percaya diri karena salah perkiraan yang searah tidak terwakili.
4. Urutan utilitas menjadi urutan pilihan. SA memakai tiga teratas. MWA putaran 1 memakai yang tertinggi di antara calon yang lolos SA, dan putaran 2 yang lebih tinggi di antara dua calon tersisa.
5. Pilihan SA yang sudah didata mengalahkan hasil acak. Urutan yang masih kosong diisi dari utilitas tertinggi di antara kandidat yang belum terpakai. Bila sikap dan pilihan yang didata bertentangan, tampilkan peringatan.
6. Kehadiran diambil dari peluang hadir. Bila kuorum tidak tercapai, percobaan tetap dihitung karena rapat sah setelah penundaan, dan jumlah kejadiannya dilaporkan.
7. Pada pemungutan ulang di putaran 1 MWA, galat diambil ulang, paling banyak lima kali. Galat baru hanya berlaku untuk pemungutan ulang itu, dan putaran 2 memakai utilitas awal. Bila masih seri, atau putaran 2 seri, percobaan dicatat "seri tidak terselesaikan". Percobaan itu tetap masuk penyebut dan tidak dihitung menang.

Peluang terpilih dihitung **berantai**: kandidat harus lolos SA dulu, lalu menang di MWA melawan dua lawan yang lolos pada percobaan yang sama. Tampilkan tiga angka: peluang lolos SA, peluang menang MWA bila lolos, dan peluang keseluruhan.

Bawaan 10.000 percobaan di Web Worker. Tampilkan galat Monte Carlo (`√(p(1−p)/N)`) dan persentase "seri tidak terselesaikan". Bulatkan peluang ke persen utuh, tetapi tulis "<1%" dan ">99%" di ujungnya. Hasil simulasi tidak pernah ditampilkan sebagai 0% atau 100%. Untuk "menang MWA bila lolos", N adalah jumlah percobaan yang lolos SA. Bila kurang dari 200, tampilkan "data percobaan terlalu sedikit".

**Putar ulang.** Sediakan `putarUlang(seed, nomorPercobaan)` yang mengembalikan jejak satu percobaan: siapa yang hadir, pilihan setiap anggota di setiap putaran dan pemungutan ulang, serta hasilnya. Hasilnya harus sama dengan percobaan bernomor sama di simulasi massal. "Hasil paling umum" berarti gabungan tiga nama yang lolos dan pemenang MWA yang paling sering muncul, diwakili percobaan bernomor terkecil dengan gabungan itu.

### 6.5 Pengaruh per anggota

Untuk setiap anggota, hitung kenaikan **peluang keseluruhan** kandidat utama bila sikapnya naik satu tingkat. Pakai angka acak yang sama untuk kedua keadaan, dan hitung ulang hanya suara anggota itu supaya cepat. Untuk orang yang duduk di dua lembaga, sikap dinaikkan di keduanya dan hasilnya satu baris. Tampilkan juga kenaikan peluang lolos SA atau menang MWA sesuai lembaganya.

Hasilnya menjadi urutan **prioritas silaturahmi**. Anggota yang sudah +2, terkunci, atau ketiga pilihannya sudah didata tampil di daftar terpisah "dijaga". Anggota tanpa hak suara tidak dihitung.

Galat beda dihitung dari pasangan percobaan: simpangan baku selisih per percobaan dibagi √N. Beda yang kurang dari dua kali galat itu ditandai "tidak terbedakan". Perhitungan ini berjalan di latar setelah peluang utama tampil.

### 6.6 Sifat yang harus selalu benar

- Pada metode tiga suara, total suara SA sama dengan 3 × jumlah pemilih yang hadir, dan tidak ada kandidat menerima lebih dari satu suara per orang.
- Total bobot MWA di setiap putaran sama dengan jumlah bobot anggota yang benar-benar memilih. Nilainya sama dengan tabel §6.2 bila Menteri memilih dan tidak ada bobot yang hangus.
- Kandidat dengan suara ≥ ambang aman selalu lolos (uji dengan ribuan susunan suara acak).
- Menaikkan sikap terhadap satu kandidat tidak pernah menurunkan peluang lolos SA kandidat itu pada seed yang sama.
- Tujuh kandidat dengan sikap netral semua dan kedua σ = 0 memberi peluang lolos sekitar 3/7 setelah seri diundi.
- Rektor tidak pernah menyumbang suara di MWA.
- Seed yang sama menghasilkan angka yang sama persis.
- Nol sampai empat kandidat aktif tidak menimbulkan galat dan mengikuti aturan §6.1 dan §6.2.

## 7 · Layar

Navigasi kiri dengan tujuh menu. Setiap layar kecuali `/paparan` menampilkan penanda "Dokumen internal tim · simulasi", waktu data terakhir diubah, profil aturan aktif, dan skenario aktif.

| Rute | Isi |
|---|---|
| `/` **Ringkasan** | Alur Bakal calon → SA → 3 nama → MWA → Rektor. Tiga peluang dari §6.4, posisi terhadap ambang, lima prioritas teratas, dan tenggat terdekat |
| `/senat` **Senat Akademik** | Peta 90 anggota per unit |
| `/mwa` **Majelis Wali Amanat** | Peta 19 anggota dengan ukuran sesuai bobot suara |
| `/simulasi` **Simulasi** | Skenario dan perbandingan |
| `/ruang` **Ruang Rapat 3D** | §8 |
| `/program` **Program** | §9 |
| `/data` **Data dan Aturan** | Impor, kandidat, profil aturan, asumsi, cadangan |

### 7.1 Peta Senat Akademik

- Tampilan utama berupa petak per unit. Setiap anggota satu titik, dengan warna kandidat yang paling didukung, dan arsiran untuk belum pasti. Klik membuka panel anggota.
- Bilah **pilihan pertama** per kandidat, tanpa garis ambang. Sumbernya `pilihan_sa` urutan 1. Bila kosong, pakai satu-satunya kandidat dengan sikap positif tertinggi dan beri label "dari sikap". Selain itu anggota dihitung belum pasti.
- Bilah **perkiraan total suara** dari simulasi (median dan rentang 80%), dengan garis ambang aman sesuai jumlah hadir. Kedua bilah dipisah karena ambang berlaku untuk total suara, bukan untuk pilihan pertama. Pakai aturan yang sama di Ringkasan.
- **Kelengkapan pilihan ke-2 dan ke-3** ("12 dari 90 sudah didata").
- Bila profil aktif memakai lima kriteria, kedua bilah diganti skor rata-rata per kandidat beserta jaraknya ke peringkat ketiga dan keempat. Ambang dan kelengkapan pilihan disembunyikan.
- **Penghitung tiga suara.** Operator memilih kandidat, lalu menandai anggota atau satu unit sekaligus yang diasumsikan memberinya suara, paling banyak tiga kandidat per orang. Tampilkan peringkat, garis batas tiga besar, sisa suara, dan jumlah suara tambahan yang menjamin kandidat utama lolos. Penandaan ini tersimpan sebagai skenario dan tidak mengubah data utama. Contoh perilakunya ada di `docs/PROMPT.html`, bagian "Hitung suara Senat Akademik".
- Filter: unit, sikap, PIC, belum ada PIC, tanpa kontak dalam 14 hari.
- Tampilan tabel untuk mengisi cepat dengan papan ketik.

### 7.2 Peta MWA

- Diagram setengah lingkaran dengan lebar busur sesuai bobot. Menteri terlihat jelas sebagai satu busur 35%. Rektor ditampilkan terpisah dengan label "tanpa hak suara".
- Panel **Jalan menuju menang**: jumlah minimal anggota dengan dan tanpa Menteri, yang sudah mendukung, dan kekurangannya.
- Operator bisa menandai siapa yang diasumsikan mendukung dan melihat apakah kombinasi itu cukup pada kedua cara bobot. Bila hasil kedua cara berbeda, tampilkan peringatan.
- Pemilih tiga nama yang lolos dari SA, atau pakai hasil simulasi SA.

### 7.3 Panel anggota

Nama, jabatan, unit, lembaga, sikap terhadap setiap kandidat, pilihan 1–3 untuk SA, sumber informasi, riwayat, PIC, tindak lanjut berikutnya, pengaruh terhadap peluang, dan sampai tiga program yang relevan dengan unitnya. Bila relevansi belum diisi, tampilkan "belum ada program yang ditandai untuk unit ini".

**Latar belakang.** Panel yang sama dipakai untuk kandidat, anggota SA, dan anggota MWA: foto, nama lengkap, fakultas asal, bidang, lalu lima bagian:

1. Muhammadiyah, termasuk organisasi otonom dan perguruan tingginya.
2. Nahdlatul Ulama, termasuk badan otonom dan lembaganya.
3. Kementerian dan lembaga negara.
4. Jabatan di universitas. Nama rektor yang menjabat saat itu dihitung dari tahun jabatan dan tabel `era_rektor`, bukan diketik. Bila tahunnya kosong, era tidak ditampilkan.
5. Organisasi lain dan jabatan lain.

- Isinya hanya **jabatan yang diumumkan secara terbuka dan punya tautan sumber**. Jangan menyimpulkan afiliasi dari nama, gelar, sekolah, kehadiran di acara, atau kedekatan. Bila tidak ada, tulis "Tidak ditemukan jabatan yang diumumkan secara terbuka", dan jelaskan bahwa itu bukan bukti tidak ada.
- Latar belakang tidak pernah mengubah sikap, koalisi, atau peluang secara otomatis.
- Foto dipasang tim dari berkas di laptop, dipotong persegi, dan disimpan lokal. Tanpa foto, tampilkan inisial.
- "Samarkan nama" juga menyembunyikan foto dan seluruh latar belakang.

**Halaman Anggota.** Daftar seluruh anggota disusun per fakultas di SA dan per kategori di MWA:

- Setiap fakultas punya warna tetap dan gambar gedungnya sendiri, dibuat dari data tapak yang sama dengan peta kampus. Kategori MWA memakai ikon.
- Deretan ubin di atas menyaring satu fakultas. Setiap kartu fakultas berisi jumlah anggota, bilah pembagian koalisi, dan berapa yang memilih kandidat utama. Yang dihitung hanya anggota yang hadir.
- Ada pilihan Kartu dan Tabel. Koalisi, tiga pilihan, dan kehadiran bisa diubah langsung di keduanya.
- Warna fakultas tidak boleh sama dengan kuning milik kandidat utama, dan teks di atasnya punya kontras minimal 4,5:1.

### 7.3.1 Kandidat dan koalisi

- Operator bisa menambah, mengubah, menonaktifkan, dan menghapus kandidat, atau mengambilnya dari daftar anggota. Menghapus kandidat membersihkan semua suaranya dan bisa diurungkan. Warna kandidat lain tidak berubah.
- Operator bisa membuat koalisi, memberinya paket tiga kandidat, dan memasukkan anggota SA maupun MWA satu per satu, lewat klik avatar, atau banyak sekaligus dari tabel.
- Anggota memakai paket koalisinya. Pilihan pribadi mengalahkan paket. Satu orang tidak bisa memberi dua suara kepada kandidat yang sama.
- Koalisi bisa bergabung dengan koalisi lain dan memakai paket tujuannya. Rantai yang melingkar tidak boleh membuat hitungan macet.
- Di SA, tampilkan untuk setiap kandidat: jumlah suara, **persen anggota** (suara dibagi anggota hadir), **persen suara** (suara dibagi seluruh suara yang sudah ditentukan), rincian sebagai pilihan 1, 2, dan 3, serta asalnya per koalisi dan per unit.
- Di MWA, urutan pilihan menentukan suara di putaran 2. Suara yang belum ditentukan tidak boleh dianggap abstain, jadi hasilnya "belum pasti".
- **Uji koalisi**: semua kemungkinan dua kelompok bergabung, termasuk kelompok belum pasti. Mencoba satu gabungan tidak mengubah data sampai tombol Terapkan ditekan. Halamannya berisi, berurutan:
  1. satu kalimat kesimpulan,
  2. bagan alur enam langkah: koalisi bergabung, suara di Senat, tiga besar, putaran 1 MWA, putaran 2, rektor terpilih. Langkah yang berubah ditandai, termasuk bila hanya susunan tiga namanya yang berubah,
  3. diagram aliran suara dari koalisi ke kandidat,
  4. kotak silang "siapa bergabung dengan siapa",
  5. grafik sebelum dan sesudah dengan garis ambang aman,
  6. peringkat semua gabungan, dan
  7. perbandingan skenario tersimpan.
  Semua angka diambil dari mesin hitung yang sama, dan tersedia tabel sebagai pengganti gambar.

**Mengubah data di aplikasi.** Operator bisa menambah, mengubah, dan menghapus anggota, mengganti nama unit, memilih gedungnya, dan menulis informasi terbaru per unit. Semua tampilan membaca satu sumber data, jadi perubahan langsung berlaku di ruang rapat, peta, tabel, dan hitungan, serta bisa diurungkan.

- Nomor anggota yang dihapus tidak dipakai lagi, supaya fotonya tidak menempel ke orang lain.
- Kursi Menteri dan Rektor tidak bisa dihapus, hanya diganti orangnya, karena bobot suaranya melekat pada kursi itu.
- Bila aplikasi terbuka di dua tab, tab yang datanya lama ditolak saat menyimpan dan diminta memuat ulang.

Bila folder `aplikasi/` ikut disalin ke proyek ini, isinya purwarupa yang sudah berjalan untuk bagian ini. Pakai `mesin.js` dan `uji.mjs` sebagai acuan perilaku, `tiga.js` (mesin Three.js), `ruang.js`, `suara.js` (susunan per calon), `avatar.js`, `kampus.js`, dan `ikon.js` sebagai acuan tampilan 3D, `laman-anggota.js` dan `laman-uji.js` sebagai acuan halaman, dan jangan membuka `aplikasi/data/`.

### 7.4 Simulasi

- Skenario menyimpan perbedaan terhadap data utama tanpa mengubah data itu.
- Pengaturan: kehadiran, sikap per kelompok ("semua yang belum pasti di unit ini bergeser +1"), posisi Menteri, daftar kandidat, `σ_umum`, `σ_unit`, dan bobot sikap.
- Bandingkan sampai tiga skenario berdampingan, selalu dengan data utama sebagai pembanding.
- Sediakan tiga skenario awal: *Data sekarang*, *Belum pasti condong ke lawan terkuat*, dan *Menteri memilih lawan*.
- Hasil: grafik sebaran suara, tiga peluang, kombinasi tiga nama yang paling sering lolos, dan daftar pengaruh.

### 7.5 Prioritas suara

Satu layar yang menjawab "di mana suara kandidat utama masih bisa bertambah". Semua angka berasal dari mesin hitung, tanpa menebak peluang perorangan.

- **Per koalisi**: tambahan suara SA dan persen MWA bila kandidat utama masuk ke paket koalisi itu, hasil akhirnya, dan nama yang tergeser.
- **Per unit SA**: jumlah anggota yang sudah memilih, yang masih punya pilihan kosong, dan yang pilihannya sudah penuh dengan calon lain. Ketiganya harus berjumlah sama dengan anggota hadir.
- **Per anggota MWA**: bobot suara dan arah suaranya sekarang. Rektor tidak ikut karena tidak punya hak suara.

### 7.6 Tindak lanjut

Daftar kerja di Ringkasan dan panel anggota: siapa menemui siapa, tujuannya, program yang dibawa, tenggat, dan hasil.

Bisa dicetak per PIC. Cetakan hanya memuat nama, unit, tujuan pertemuan, program yang dibawa, dan tenggat untuk anggota yang menjadi tugas PIC itu. Sikap terhadap kandidat mana pun, pilihan 1–3, hasil, sumber informasi, pengaruh, dan catatan tidak ikut tercetak. Beri nama PIC, tanggal cetak, dan tulisan "Jangan difoto atau diteruskan". Cetakan skenario hanya memuat angka gabungan.

## 8 · Ruang rapat 3D

Acuan: `docs/acuan/ruang-rapat.webp`. Tiru suasana dan tata ruangnya, bukan orangnya.

### 8.1 Ruangan

- Ruangnya lapang: Senat sekitar 48 x 30 satuan, MWA sekitar 32 x 24 satuan, dengan lorong yang cukup lebar untuk melihat setiap orang dari dekat.
- Tata ruang mengikuti foto acuan, tetapi warnanya biru petrol supaya foto anggota dan warna koalisi menonjol.
- Lantai kayu yang sedikit memantul, dengan lambang matahari emas di tengah.
- Dinding depan: panel gelap, lambang burung emas yang disederhanakan, dan tulisan ruang yang bisa diubah di pengaturan.
- Dinding kanan: dua baris bingkai potret. Isi bingkai berupa siluet polos, bukan wajah.
- Meja berbentuk U dengan taplak krem dan rumbai terakota, kursi kayu berlapis kulit cokelat, mikrofon meja, map, botol air, dan rangkaian bunga di tengah.
- Dua bendera di sisi kanan: biru dan kuning, tanpa lambang.

### 8.2 Dua susunan tempat duduk

| Mode | Kursi | Susunan |
|---|---|---|
| MWA | 19 | Satu lapis di sisi luar meja U, dikelompokkan per kategori: Guru Besar, Non Guru Besar, Alumni, Tokoh Masyarakat, dan unsur lain. Menteri di tengah deret depan dengan tanda emas. Rektor redup dan bertuliskan "tidak memilih". Jangan menulis persentase bobot di samping nama orang |
| SA | 90 | Tiga lapis U bertingkat dengan jarak antarbaris 1,65 m, satu blok per delegasi fakultas, dengan hologram transparan gedung fakultas itu di belakang barisnya. Hologram diseret ke kartu koalisi untuk memindahkan seluruh fakultas. Dilepas di tempat lain berarti batal dan gedungnya kembali. Hanya lapis pertama yang bermeja. Ruangan melebar dan memanjang otomatis agar muat |

Posisi kursi dihitung oleh fungsi murni `susunKursi(mode, anggota)` yang mengembalikan posisi dan arah. Tes: jumlah kursi tepat, jarak antarkursi ≥ 0,7 m, semua menghadap ke dalam, dan tidak ada yang bertabrakan dengan meja atau dinding. Operator bisa menukar kursi, dan susunannya tersimpan.

Sediakan podium untuk kandidat yang memaparkan.

### 8.3 Avatar

- Figur setengah realistis: kepala berwajah sederhana, rambut, tangan, jas berkerah, kemeja, dan dasi, dalam pose duduk dan berdiri. Paling banyak 2.600 segitiga per orang. Warna kulit dan rambut dipilih dari `id` secara tetap, bukan ditebak dari data orangnya.
- Jangan menebak jenis kelamin, usia, atau agama dari nama. Rupa avatar (rambut pendek, rambut panjang, kerudung, atau peci) hanya diatur manual oleh operator, untuk anggota maupun kandidat.
- Foto melayang di atas kepala bila tim sudah memasangnya, selain itu inisial. Warna jas mengikuti koalisi, dan titik di atas kepala menunjukkan kandidat yang dipilih: tiga di SA, satu di MWA.
- Kandidat berdiri di panggung depan. Tinggi panggungnya mengikuti jumlah suara.
- Papan nama berisi inisial, di meja atau di sandaran kursi bagi yang tidak bermeja. Nama lengkap muncul saat ditunjuk.
- Warna sikap tampil sebagai cincin di lantai dan pin kecil, disertai bentuk berbeda per kandidat supaya tidak hanya mengandalkan warna.
- Menteri diberi cincin lebih besar sesuai bobot. Rektor diberi cincin abu-abu bertanda "tanpa hak suara".
- Animasi ringan selama sidang: bernapas, menoleh ke pembicara, dan mengangkat kartu suara.

### 8.4 Simulasi pemungutan suara

Tombol **Jalankan sidang** memutar satu percobaan lewat `putarUlang` (§6.4) langkah demi langkah:

1. Anggota yang hadir muncul di kursinya, tanpa animasi berjalan. Kursi yang absen kosong.
2. Kandidat bergiliran ke podium. Saat kandidat utama tampil, layar dinding menampilkan judul programnya. Untuk kandidat lain, hanya namanya.
3. Anggota mengangkat kartu: tiga pada SA, satu pada MWA. Pada metode lima kriteria, anggota mengangkat satu lembar penilaian.
4. Papan hitung di dinding depan bertambah sesuai bobot, dengan garis ambang atau garis 50%. Pada metode lima kriteria, papan menampilkan skor rata-rata tanpa garis.
5. Hasil putaran, pemungutan ulang, atau putaran 2, lalu hasil akhir.

Kontrol: putar, jeda, maju selangkah, kecepatan 1×/2×/4×, ulangi dengan percobaan lain, dan pilih "hasil paling umum". Teks tetap di layar: **"Ilustrasi satu kemungkinan. Pemungutan suara sebenarnya bersifat rahasia."**

Purwarupa punya versi sederhananya, **Putar penghitungan**: suara dari data sekarang dibuka satu per satu menurut urutan duduk, panggung kandidat naik, dan hasil akhirnya harus sama persis dengan panel hasil. Di MWA, putaran 2 berjalan otomatis bila tidak ada yang melewati 50% dan semua suara sudah ditentukan.

### 8.5 Kamera dan interaksi

- Kamera bergerak bebas seperti di peta kampus: seret untuk menggeser, klik kanan atau Shift + seret untuk memutar, roda untuk memperbesar ke arah yang ditunjuk. Kamera tidak boleh menembus dinding depan.
- Gedung atau orang diangkat dengan menahannya sebentar, supaya menggeser pandangan tidak memindahkan siapa pun.
- Sudut siap pakai: Pintu masuk (seperti foto acuan), Kepala meja, Podium, Dari atas.
- Klik avatar membuka panel anggota §7.3. Ubah sikap di panel, dan cincinnya langsung berubah.
- Filter meredupkan avatar yang tidak cocok, misalnya "tampilkan yang belum pasti".

### 8.5.1 Susunan per calon

Tampilan kedua di ruang Senat dan MWA. Setiap kandidat berdiri di pelatarannya sendiri, dan anggota yang memilihnya berkumpul di depannya. Ada pelataran "Belum ditentukan", dan di MWA pelataran "Rektor, tidak memilih".

- Di SA tersedia pilihan pertama, kedua, atau ketiga. Di MWA yang dipakai suara putaran 1 dengan tiga nama saat ini.
- Pilihan diubah dengan menyeret orangnya ke pelataran atau kartu kandidat lain, atau dengan alat "Beri suara". Di MWA alat itu hanya menawarkan tiga nama yang lolos.
- Melepas orang di kandidat yang sama, atau menahannya tanpa memindahkan, tidak mengubah apa pun, sehingga orang itu tetap mengikuti paket koalisinya.
- Warna jas tetap menunjukkan koalisi, jadi terlihat koalisi mana yang suaranya terpecah.
- Perubahan langsung berlaku di semua tampilan dan bisa diurungkan.

### 8.6 Kinerja dan alternatif

- Pakai `InstancedMesh` untuk avatar, kursi, dan bingkai. Susun avatar dari beberapa `InstancedMesh` per bagian (badan, kepala, rambut, lengan, kartu, cincin, pin) dan gerakkan matriks bagiannya. Motif batik memakai satu tekstur atlas. Target ≤ 150 draw call dan ≤ 300 ribu segitiga pada mode SA.
- Di luar sidang, avatar diam dan render berhenti (`frameloop="demand"`). Batasi `dpr` ke `[1, 1.5]`.
- Ukur fps saat sidang diputar di jendela browser biasa 1920×1080 dengan GPU aktif, dan catat nama GPU-nya. Jangan memakai fps dari Playwright headless. Batas draw call berlaku untuk satu frame penuh, termasuk bayangan dan pantulan: matikan `renderer.info.autoReset` dan reset manual sekali per frame.
- Semua geometri dan tekstur dibuat dari kode atau disimpan lokal. Tidak ada unduhan saat berjalan.
- Beberapa komponen drei mengunduh dari CDN secara bawaan: `Environment` dengan `preset`, `MatcapTexture`, `NormalTexture`, `Cloud`, `useDetectGPU`, model Draco atau KTX2, dan `Text` tanpa font lokal. Jangan memakainya. Inisial digambar ke satu tekstur atlas. Nama lengkap saat ditunjuk memakai satu elemen HTML.
- Sediakan **denah 2D** SVG dengan data dan interaksi yang sama. Denah ini tampil otomatis bila WebGL tidak tersedia, dan bisa dipilih kapan saja. Denah harus bisa dipakai dengan papan ketik dan pembaca layar.
- Hormati `prefers-reduced-motion`: tanpa gerak kamera otomatis dan tanpa animasi avatar.

### 8.7 Kampus 3D: Senat Akademik per fakultas dan sekolah

Tampilan kedua untuk tahap SA. Setiap unit asal anggota (18 fakultas, 2 sekolah, perpustakaan, dan pimpinan universitas) diwakili gedungnya sendiri, dengan anggotanya berdiri di depan.

- **Denah**: tapak gedung, jalan, sungai, danau, dan taman dari OpenStreetMap, disimpan lokal di `kampus.json`. Tulisan "© kontributor OpenStreetMap" wajib tampil. Atap, warna dinding, jumlah lantai, dan ciri khas dicatat bersama sumber dan tingkat keyakinannya. Bagian yang diperkirakan harus disebut perkiraan di panel unit.
- **Kampus UGM** (tampilan awal): maket kampus dengan letak sebenarnya. Atap gedung unit sewarna koalisinya, bangunan lain biru pucat, dan pepohonan hijau mint supaya kampusnya terang dan tidak mengganggu.
- **Bangunan dan tempat ikonik** dimodelkan khusus: Grha Sabha Pramana beserta Lapangan Pancasila, Masjid Kampus dan menaranya, GIK, gerbang dan Bundaran UGM, Wisma KAGAMA, University Club, Stadion Pancasila, GOR Nusantara. Danau Lembah, Selokan Mataram, dan Kali Code cukup diberi label. Semuanya tidak ikut hitungan suara.
- **Menjelajah**: cari gedung atau tempat dari daftar, putar, perbesar, lihat dari atas, dan kompas yang mengembalikan utara ke atas. Label yang bertabrakan disembunyikan mulai dari yang kurang penting.
- **Menurut koalisi**: gedung berpindah dan berkumpul di area koalisinya. Koalisi yang bergabung ditaruh bersebelahan.
- **Aturan kelompok**: gedung ikut koalisi yang anggotanya terbanyak di unit itu. Bila dua koalisi seimbang, atau yang belum pasti lebih banyak, gedung ditaruh di "Belum pasti". Warna baju tetap mengikuti koalisi tiap anggota, supaya unit yang terbelah terlihat.
- **Memindahkan**: di peta, seret biasa menggeser peta dengan titik yang dipegang tetap di bawah kursor. Gedung diangkat dengan menahannya sebentar atau lewat alat "Pindahkan", lalu dilepas di kartu koalisi. Di tata letak koalisi, gedung langsung bisa diseret antararea. Selalu bisa diurungkan.
- **Warna suara**: gedung bisa diwarnai menurut bagian anggotanya yang memilih seorang kandidat.
- **Kelancaran**: sasarannya sama dengan §8.6. Ukur bergantian dengan halaman tanpa 3D di browser biasa, karena beban program lain di laptop ikut menurunkan angkanya.

## 9 · Program kerja interaktif

### 9.1 Data program

Setiap program punya: judul singkat, masalah, usulan, penerima manfaat, klaster, horizon (100 hari / 1 tahun / 5 tahun), kebutuhan biaya (belum dihitung / rendah / sedang / tinggi), dampak (rendah / sedang / tinggi), tingkat kesulitan, program lain yang menjadi prasyarat, pihak yang terlibat, ukuran keberhasilan, risiko, status (gagasan / dimatangkan / siap dipaparkan), dan tanda **internal** atau **boleh dipaparkan**.

Sebelum disimpan, operator menentukan setiap baris tanpa nomor: program baru, subbutir dari baris di atas, catatan, atau lewati. Sumber tidak punya kolom judul, jadi usulkan judul paling panjang 80 karakter dari awal teks. Operator bisa mengubahnya, dan teks asli tetap disimpan utuh.

Impor hanya mengisi teks asli dan judul. Kolom lain berstatus "belum diisi" sampai tim mengisinya. Jangan mengarang biaya, target, atau mitra. Semua program hasil impor bertanda **internal**.

Usulan klaster awal, bisa diubah. Operator yang menempatkan program ke klaster: Kesejahteraan dosen dan tendik · Karier dan beban kerja · Mahasiswa dan inklusi · Riset dan kolaborasi ilmu · Pendanaan dan badan usaha · Aset dan infrastruktur · Organisasi dan layanan digital · Reputasi dan kemitraan.

### 9.2 Tampilan

1. **Peta gagasan.** Jaringan program yang mengelompok per klaster. Garis menghubungkan program yang saling bergantung. Klik membuka kartu program.
2. **Matriks dampak dan kesulitan.** Kartu bisa digeser. Posisinya tersimpan sebagai penilaian tim.
3. **Garis waktu.** 100 hari, 1 tahun, dan 5 tahun. Program yang bergantung pada program lain tidak bisa ditaruh lebih awal tanpa peringatan.
4. **Kecocokan dengan kriteria SA.** Tabel program × lima kriteria Pasal 16. Kriteria yang belum didukung program apa pun terlihat jelas.
5. **Relevansi per unit.** Program mana yang menyentuh fakultas atau unsur tertentu, diisi oleh tim. Ini yang mengisi saran program di panel anggota.

### 9.3 Mode pemaparan

Rute `/paparan` menampilkan program sebagai rangkaian layar penuh untuk disajikan kepada SA, MWA, atau forum terbuka.

- Hanya memuat program bertanda **boleh dipaparkan** dan berstatus **siap dipaparkan**.
- Rute ini **tidak pernah** mengambil data orang, sikap, skenario, atau tindak lanjut. Pisahkan modul kuerinya, dan uji bahwa responsnya tidak memuat satu pun nama anggota.
- Memakai tata letak sendiri tanpa navigasi, penanda internal, profil aturan, atau nama skenario, termasuk di judul tab dan PDF. Kolom risiko, pihak yang terlibat, dan teks asli impor tidak dikirim ke halaman ini.
- `Esc` keluar dari layar penuh (kenali lewat `fullscreenchange`) dan menampilkan layar kosong "Paparan selesai" dengan tautan kembali. War Room tidak pernah muncul langsung di depan audiens, dan dibuka dengan samarkan nama aktif.
- Bisa diekspor menjadi PDF.

## 10 · Tampilan

- Pemandangan 3D memenuhi layar. Kartu putih mengambang di atasnya: tiga angka utama di kiri atas, hasil di kanan, kartu koalisi di bawah, dan bilah alat kecil. Semua kartu bisa disembunyikan.
- Bilah atas dan ruang rapat biru petrol. Kuning hanya untuk kandidat yang didukung, ambang, dan Menteri. Hindari kesan pusat komando militer, neon, dan angka berkedip.
- Satu kotak pencarian untuk orang, fakultas, dan tempat. Kontras teks minimal 4,5:1.
- Warna kandidat dipilih dari palet yang aman bagi buta warna, dan selalu disertai bentuk atau label. Jangan memakai hijau untuk kandidat utama dan merah untuk lawan.
- Font disimpan lokal. Angka memakai lebar tetap dan format `id-ID`.
- Bahasa Indonesia sehari-hari. Pakai "mendukung", "condong", "belum pasti", "kurang mendukung", "tidak mendukung". Hindari istilah perang untuk orang.
- Ukuran utama 1920×1080 di layar rapat dan 1366×768 di laptop. Pengisian data tetap bisa dipakai di lebar 768 px.
- **Samarkan nama** (`Ctrl+Shift+H`): nama dan inisial diganti kode seperti "SA-27" yang tidak mengikuti urutan Excel. Jabatan, instansi, dan catatan disembunyikan. Berlaku di seluruh aplikasi, termasuk judul tab dan ruang 3D, kecuali cetakan per PIC (§7.5) yang memuat nama setelah operator mengonfirmasi. Aktif secara bawaan setiap aplikasi dibuka. Di sebelah sakelarnya tampil peringatan: "Unit dan posisi kursi masih bisa menunjukkan orangnya. Jangan bagikan tangkapan layar."

## 11 · Teknis dan keamanan

### 11.1 Stack

Patok versi persis di `package.json`.

- Node 24.22.x, Next.js 16.4.6 (App Router), React 19.3.1, TypeScript 6.0.3, Tailwind 4.3.5, shadcn/ui.
- better-sqlite3 13.2.0, drizzle-orm 0.45.4, zod 4.6.7.
- three 0.188.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9. Fiber versi ini membatasi React di bawah 19.4, jadi jangan menaikkan React.
- exceljs 4.4.0 (baca dan tulis `.xlsx`), d3-force, d3-scale, d3-shape, pdf-lib.
- Vitest 5.1.2, Playwright 1.65.1 (Chromium), @axe-core/playwright, Biome 2.6.9.

Paket pendukung yang boleh dipasang tanpa bertanya: drizzle-kit, tsx, plugin build Tailwind, paket `@types/*` untuk pustaka di atas (termasuk `@types/three` 0.188.0), dan paket yang dipasang shadcn/ui. Patok versi yang belum tertulis saat W1 dan catat di `docs/PLAN.md`.

**Node.** Versi 24.22.3 ada di `E:\satu-kampus\.local\node-v24.22.3-win-x64`. Node bawaan laptop versi lain (26). Taruh folder itu di depan PATH pada setiap perintah `npm` dan `node`, dan pastikan `node -v` cocok sebelum memasang paket. Jangan mengubah isi folder Satu Kampus. Pada W1, buat `warroom.cmd` yang mengatur PATH yang sama, menjalankan `npm run warroom` di jendela konsol itu, dan membuka browser otomatis setelah server siap. Menutup jendela konsol mematikan server. Buat juga `periksa-rahasia.cmd` dengan PATH yang sama.

Windows 11 dengan PowerShell 5.1: tidak ada `&&`. Skrip npm harus lintas platform. Bila `npm` diblokir execution policy, pakai `npm.cmd`.

### 11.2 Susunan kode

```
src/app/            rute
src/fitur/          senat, mwa, simulasi, ruang, program, paparan, data
src/lib/mesin/      aturan, sa, mwa, simulasi, pengaruh, acak
src/lib/kursi/      susunKursi
src/lib/impor/      baca-xlsx, pemetaan, pemeriksaan, perbandingan
src/db/             skema, kueri, kueri-paparan (terpisah)
scripts/            data-contoh, periksa-rahasia, cadangan
contoh/             pemetaan-contoh.xlsx
```

### 11.3 Keamanan localhost

- Server hanya mendengar di `127.0.0.1`. Tolak permintaan dengan header `Host` selain `127.0.0.1:<port>` dan `localhost:<port>`, serta permintaan yang mengubah data dengan `Origin` asing. Ini mencegah situs lain di browser membaca data lewat localhost.
- Content Security Policy tanpa sumber luar, dipasang lewat `proxy.ts` dengan nonce per permintaan. Semua halaman dirender dinamis, dan `cacheComponents` tidak dipakai. Izinkan `style-src-attr 'unsafe-inline'` dan `worker-src 'self' blob:`. `'unsafe-eval'` hanya untuk mode pengembangan. Uji CSP pada hasil build.
- Tidak ada CDN, font daring, analitik, atau telemetri (`NEXT_TELEMETRY_DISABLED=1`).
- Tidak ada fitur AI saat aplikasi berjalan. Data anggota tidak boleh keluar dari laptop.
- Data asli selalu dibuka dari hasil `next build`, bukan `next dev`. Respons berisi data anggota memakai `Cache-Control: no-store` dan tidak masuk cache Next. Data anggota tidak disimpan di `localStorage` atau `sessionStorage`, dan URL hanya memuat id. Halaman bertanda `translate="no"` dan formulir memakai `autocomplete="off"`, supaya nama tidak terkirim ke layanan terjemahan atau tersimpan di browser.
- `.gitignore`: `node_modules/`, `.next/`, `data/`, `cadangan/`, `*.db*`, `*.log`, `*.xlsx` kecuali `contoh/pemetaan-contoh.xlsx`, `.env*`, `test-results/`, `playwright-report/`.
- Kait pre-commit menolak `.xlsx` selain berkas contoh, semua `.db*`, dan berkas di `data/` atau `cadangan/`. Simpan di `.githooks/` dan pasang lewat `git config core.hooksPath .githooks`. Jangan memakai `--no-verify`.
- Log hanya memuat id, bukan nama atau sikap.
- Cadangan dienkripsi dengan kata sandi pilihan operator (AES-256-GCM, kunci dari scrypt, memakai `node:crypto`). Kata sandi tidak disimpan. Ambil salinan dengan `db.serialize()` di memori lalu enkripsi, tanpa menulis salinan terbuka ke disk. Pemulihan memeriksa kata sandi dan keutuhan data dulu, menutup koneksi, menghapus `-wal` dan `-shm`, baru mengganti berkas. Sediakan tes bolak-baliknya.
- Tombol **Hapus semua data** dengan konfirmasi ketik, untuk dipakai setelah pemilihan selesai. Tombol ini menutup koneksi, menghapus basis data beserta `-wal`, `-shm`, dan salinan sebelum migrasi, lalu menanyakan apakah cadangan ikut dihapus. Setelah itu tampilkan yang harus dihapus sendiri: Excel asli, cadangan di tempat lain, PDF, dan kertas cetakan.

### 11.4 Bila nanti dipakai tim

Jangan membangun login sekarang. Cukup jaga agar mudah ditambahkan: semua akses data lewat `src/db/kueri`, setiap perubahan mencatat `dicatat_oleh`, dan tidak ada data anggota di kode sisi browser selain yang sedang ditampilkan. Membuka aplikasi ke jaringan lain adalah keputusan §15.

## 12 · Gerbang mutu

| Gerbang | Lulus bila |
|---|---|
| Tipe dan lint | `tsc --noEmit` dan `biome check` bersih |
| Mesin | Semua nilai §6.3 dan sifat §6.6 lulus |
| Impor | Excel contoh terbaca penuh. Setiap keanehan §5.1 dan pemeriksaan §5.4 punya tes |
| Simulasi | 10.000 percobaan berantai ≤ 3 detik di laptop pemilik, dan UI tetap responsif |
| 3D | Mode SA ≥ 30 fps dan memenuhi batas §8.6, diukur di laptop pemilik |
| Denah 2D | Semua tindakan di 3D bisa dilakukan di denah dengan papan ketik |
| Aksesibilitas | axe tanpa temuan serious atau critical di setiap rute, kedua tema |
| Jaringan | Tes Playwright membuka setiap rute, termasuk `/ruang` dalam kedua mode, dan mencatat nol permintaan ke luar `127.0.0.1` serta nol pelanggaran CSP ke alamat luar. Periksa peristiwa `securitypolicyviolation`, karena permintaan yang diblokir CSP tidak muncul di daftar permintaan |
| Paparan | Respons `/paparan` tidak memuat nama anggota, sikap, atau program internal |
| Cetakan | Cetakan per PIC tidak memuat sikap, hasil, atau catatan |
| Rahasia | Di folder proyek, satu-satunya `.xlsx` adalah berkas contoh dan satu-satunya basis data adalah `data/contoh.db`. Riwayat git tidak memuat `.xlsx` lain, `.db`, atau isi `data/` dan `cadangan/`. Nama asli diperiksa pemilik dengan `periksa-rahasia.cmd`, yang membandingkan nama di basis data asli dengan isi folder dan riwayat git, lalu hanya mencetak jumlah dan letak temuan. Agent menguji skrip itu dengan data contoh dan menulis "menunggu pemeriksaan pemilik" |
| Alur rapat | Impor → peta → skenario → sidang 3D → cetak tindak lanjut selesai ≤ 15 menit dengan data contoh |

## 13 · Tahap

Berhenti di akhir setiap tahap. Gerbang diuji pada rute dan layar yang sudah ada di tahap itu, lalu diulang penuh di W6. Setiap laporan memuat apa yang jadi, bukti gerbang, yang belum diukur, dan keputusan yang menunggu pemilik.

| Tahap | Hasil | Selesai bila |
|---|---|---|
| **W0** Rancangan | `docs/SPEC.md`, `docs/PLAN.md`, `AGENTS.md`, `CLAUDE.md`, dan satu pratinjau HTML statis berisi Ringkasan, peta MWA, dan sketsa ruang 3D dengan data fiktif | Pemilik menyetujui arah tampilan |
| **W1** Kerangka dan impor | Aplikasi berjalan di `127.0.0.1`, dua basis data, data contoh, alur impor lengkap termasuk program, layar kandidat, samarkan nama, `warroom.cmd`, `periksa-rahasia.cmd`, keamanan §11.3 kecuali cadangan dan hapus semua data | Gerbang impor, jaringan, dan rahasia lulus |
| **W2** Mesin | Semua fungsi §6 dengan tes, termasuk `putarUlang` | Gerbang mesin dan simulasi lulus |
| **W3** Peta dan simulasi | Ringkasan, Senat, MWA, panel anggota, Simulasi, tindak lanjut, serta layar profil aturan dan asumsi di `/data` | Satu skenario bisa dibuat, dibandingkan, dan dicetak. Mengganti profil aturan mengubah hasil di semua layar. Gerbang cetakan lulus |
| **W4** Ruang 3D | Ruang, dua susunan kursi, avatar, sidang, kampus per fakultas (§8.7), denah 2D | Gerbang 3D dan denah lulus |
| **W5** Program | Lima tampilan program dan mode pemaparan | Gerbang paparan lulus |
| **W6** Pemantapan | Cadangan, hapus data, aksesibilitas, uji alur rapat, `docs/PANDUAN.md` untuk operator | Semua gerbang §12 punya hasil |

## 14 · Pesan siap kirim per tahap

Kirim satu pesan per percakapan.

### W0 · Rancangan

```text
Baca docs/PROMPT.md mulai dari "## 1 · Konteks" sampai selesai (abaikan Bagian 0) dan lihat docs/acuan/ruang-rapat.webp.

Kerjakan Tahap W0 saja. Tulis docs/SPEC.md, docs/PLAN.md, AGENTS.md, dan CLAUDE.md. Buat docs/pratinjau/index.html yang bisa dibuka tanpa server: layar Ringkasan, peta MWA dengan bobot Menteri, dan sketsa ruang rapat. Pakai data fiktif.

Perubahan keputusan dari pemilik: tidak ada.
(Ganti baris di atas bila ada. Perubahan ini mengalahkan isi prompt. Catat di docs/SPEC.md dan AGENTS.md beserta bagian yang terpengaruh.)

Sebutkan bagian prompt yang bertentangan atau kurang jelas, beserta usulanmu. Jangan memasang paket. Jangan meminta atau membuka Excel asli. Berhenti setelah laporan docs/laporan/W0.md selesai.
```

### W1 · Kerangka dan impor

```text
Baca AGENTS.md, docs/SPEC.md, docs/PLAN.md, laporan tahap sebelumnya di docs/laporan, dan docs/PROMPT.md dari §1 sampai §15 (abaikan Bagian 0).

Kerjakan Tahap W1 saja, sesuai barisnya di §13. Bagian terpenting: §4, §5, §7, §9.1, §10, §11. Pakai data contoh. Jangan menjalankan npm run warroom.

Mulai dari scripts/data-contoh.mts yang meniru semua keanehan Excel di §5.1, lalu tulis tes impor sampai gagal, baru implementasikan. Pasang penjagaan Host, Origin, dan CSP sejak awal. Uji hanya dengan contoh/pemetaan-contoh.xlsx. Impor program dari .xlsx dan .md termasuk tahap ini.

Di akhir, jelaskan langkah saya membuka warroom.cmd dan mengimpor Excel asli sendiri. Berhenti setelah docs/laporan/W1.md selesai.
```

### W2 · Mesin hitung

```text
Baca AGENTS.md, docs/SPEC.md, docs/PLAN.md, laporan tahap sebelumnya di docs/laporan, dan docs/PROMPT.md dari §1 sampai §15 (abaikan Bagian 0).

Kerjakan Tahap W2 saja, sesuai barisnya di §13. Bagian terpenting: §4, §6, §8.4. Pakai data contoh. Jangan menjalankan npm run warroom.

Ubah setiap baris §6.3 dan setiap sifat §6.6 menjadi tes, tunjukkan tesnya gagal, lalu implementasikan. Pakai bilangan bulat untuk bobot MWA. Semua keacakan berseed.

Laporkan waktu 10.000 percobaan berantai dan tampilkan contoh hasil dari data sintetis. Berhenti setelah docs/laporan/W2.md selesai.
```

### W3 · Peta dan simulasi

```text
Baca AGENTS.md, docs/SPEC.md, docs/PLAN.md, laporan tahap sebelumnya di docs/laporan, dan docs/PROMPT.md dari §1 sampai §15 (abaikan Bagian 0). Lihat juga docs/pratinjau/index.html.

Kerjakan Tahap W3 saja, sesuai barisnya di §13. Bagian terpenting: §5.5, §6, §7, §10. Pakai data contoh. Jangan menjalankan npm run warroom.

Bangun Ringkasan, Senat, MWA, panel anggota, Simulasi, tindak lanjut, serta layar profil aturan dan asumsi. Setiap angka peluang menampilkan asumsi, galat, dan waktu data. Pastikan mode samarkan nama berlaku di semua layar dan judul tab.

Buka aplikasinya di browser dan periksa di 1920×1080, 1366×768, dan 768 px pada kedua tema. Berhenti setelah docs/laporan/W3.md selesai.
```

### W4 · Ruang rapat 3D

```text
Baca AGENTS.md, docs/SPEC.md, docs/PLAN.md, laporan tahap sebelumnya di docs/laporan, dan docs/PROMPT.md dari §1 sampai §15 (abaikan Bagian 0). Lihat juga docs/acuan/ruang-rapat.webp.

Kerjakan Tahap W4 saja, sesuai barisnya di §13. Bagian terpenting: §6.4, §7.3, §8, §10. Pakai data contoh. Jangan menjalankan npm run warroom.

Urutannya: tes dan fungsi susunKursi, denah 2D, ruangan, avatar instanced, kamera, animasi sidang, lalu kampus 3D (§8.7). Animasi memutar hasil dari mesin W2, tidak menghitung sendiri. Avatar tidak meniru wajah siapa pun.

Ukur fps, draw call, dan jumlah segitiga pada mode SA dengan 90 orang. Bandingkan tangkapan layar sudut "Pintu masuk" dengan foto acuan. Berhenti setelah docs/laporan/W4.md selesai.
```

### W5 · Program

```text
Baca AGENTS.md, docs/SPEC.md, docs/PLAN.md, laporan tahap sebelumnya di docs/laporan, dan docs/PROMPT.md dari §1 sampai §15 (abaikan Bagian 0).

Kerjakan Tahap W5 saja, sesuai barisnya di §13. Bagian terpenting: §4.1, §9, §10. Pakai data contoh. Jangan menjalankan npm run warroom.

Bangun lima tampilan program dan rute /paparan di atas data program yang sudah diimpor sejak W1. Kolom yang tidak ada di sumber dibiarkan "belum diisi". Pisahkan kueri paparan dari kueri lain, lalu buktikan dengan tes bahwa /paparan tidak memuat data orang atau program internal.

Berhenti setelah docs/laporan/W5.md selesai.
```

### W6 · Pemantapan

```text
Baca AGENTS.md, docs/SPEC.md, docs/PLAN.md, laporan tahap sebelumnya di docs/laporan, dan docs/PROMPT.md dari §1 sampai §15 (abaikan Bagian 0).

Kerjakan Tahap W6 saja, sesuai barisnya di §13. Bagian terpenting: §11, §12, §15. Pakai data contoh. Jangan menjalankan npm run warroom.

Bangun cadangan terenkripsi, pemulihan, dan hapus semua data. Jalankan semua gerbang §12 dan tulis hasil terukurnya dalam satu tabel. Lakukan alur rapat dari awal sampai akhir dengan data contoh dan catat waktunya.

Tulis docs/PANDUAN.md untuk operator yang bukan programmer. Berhenti setelah docs/laporan/W6.md selesai.
```

## 15 · Berhenti dan tanya pemilik

Berhenti dan minta keputusan sebelum:

- membuka aplikasi ke jaringan selain `127.0.0.1`, memasangnya di server, atau menyambungkannya ke layanan luar;
- mengirim data anggota ke layanan AI mana pun;
- membaca Excel asli, menjalankan `npm run warroom`, atau membuka folder data asli;
- mengubah angka atau tafsir di §4 dan §6;
- memakai logo resmi UGM, atau mengunduh foto orang dari internet;
- menambah pustaka di luar daftar §11.1;
- menghapus data atau riwayat git.

## 16 · Sumber

- [PerMWA UGM Nomor 3 Tahun 2016](https://hukor.ugm.ac.id/wp-content/uploads/sites/42/download-manager-files/1726631382wpdm_PerMWA-3-Tahun-2016-Tata-Cara-Seleksi-Calon-Rektor-dan-Pemilihan-Rektor-UGM.pdf): seluruh pasal di §4.1.
- [PerMWA UGM Nomor 1 Tahun 2022](http://simpan.ugm.ac.id/s/HzwjCDdknuuONBK): perubahan Pasal 3, 5, 8, 14, 15, dan 21.
- [Berita UGM, pemilihan Rektor 2017](https://ugm.ac.id/id/berita/13700-panut-mulyono-terpilih-sebagai-rektor-baru-ugm): 25 suara, bobot wakil Menteri, dan urutan putaran.
- [Berita UGM, seleksi SA 2022](https://ugm.ac.id/id/berita/22496-tiga-calon-rektor-ugm-periode-2022-2027-terseleksi/): penilaian lima kriteria oleh SA.
- [Berita UGM, pemilihan Rektor 2022](https://ugm.ac.id/id/berita/22521-ova-emilia-terpilih-sebagai-rektor-ugm-periode-2022-2027): total 25 suara, Rektor tidak memilih.

Diakses 23 Desember 2026. Catatan "satu orang tiga suara" berasal dari tim dan belum punya sumber resmi.
