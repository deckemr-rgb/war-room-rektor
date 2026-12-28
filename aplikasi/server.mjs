// Server lokal War Room. Hanya menerima sambungan dari laptop ini, tanpa paket tambahan.
// Jalankan: node aplikasi/server.mjs
import http from 'node:http';
import { readFile, writeFile, rename, mkdir, copyFile, unlink, readdir, stat, constants } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const AKAR = path.dirname(fileURLToPath(import.meta.url));
const DATA = process.env.WARROOM_DATA ?? path.join(AKAR, 'data');
const PORT = Number(process.env.PORT ?? 4717);
const HOST = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);
const BERKAS = { '/': 'index.html', '/gaya.css': 'gaya.css', '/app.js': 'app.js', '/gaya-anggota.css': 'gaya-anggota.css', '/gaya-uji.css': 'gaya-uji.css', '/ruang.js': 'ruang.js', '/suara.js': 'suara.js', '/avatar.js': 'avatar.js', '/laman-anggota.js': 'laman-anggota.js', '/laman-uji.js': 'laman-uji.js', '/mesin.js': 'mesin.js', '/kursi.js': 'kursi.js', '/bentuk.js': 'bentuk.js', '/tiga.js': 'tiga.js', '/kampus.js': 'kampus.js', '/ikon.js': 'ikon.js', '/tempat.js': 'tempat.js', '/kampus.json': 'kampus.json' };
// Three.js disimpan di folder aplikasi supaya tidak perlu internet. Hanya berkas dalam daftar ini yang dilayani.
for (const n of ['three.webgpu.js', 'three.core.js', 'three.nodes.js', 'three.tsl.js', 'GTAONode.js', 'depthAwareBlur.js']) BERKAS['/tiga-188/' + n] = 'tiga-188/' + n;
const JENIS = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8', webp: 'image/webp' };
const UTAMA = path.join(DATA, 'warroom.json');
const SUMBER = path.join(DATA, 'foto', 'sumber.json');
let antre = Promise.resolve();
const revisi = (b) => createHash('sha256').update(b).digest('hex').slice(0, 24); // penanda isi berkas, supaya dua tab tidak saling menimpa
const hariIni = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };
const bacaSumber = async () => { try { return JSON.parse(await readFile(SUMBER, 'utf8')); } catch { return {}; } };
// Foto yang diganti atau dihapus tim tidak lagi memakai keterangan sumber yang lama.
const lepasSumber = async (id) => { const s = await bacaSumber(); if (s[id]) { delete s[id]; await writeFile(SUMBER, JSON.stringify(s, null, 1)); } };

const kepala = {
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; form-action 'none'; base-uri 'none'",
};
const kirim = (res, kode, isi = '', jenis = 'json', simpan, rev) => { res.writeHead(kode, { ...kepala, ...(rev && { 'X-Revisi': rev }), ...(simpan && { 'Cache-Control': 'max-age=86400' }), 'Content-Type': JENIS[jenis] }); res.end(isi); };
const badan = (req, batas) => new Promise((ok, gagal) => {
  const b = []; let n = 0;
  req.on('data', (d) => { n += d.length; if (n > batas) { gagal(Object.assign(new Error('terlalu besar'), { kode: 413 })); req.destroy(); } else b.push(d); });
  req.on('end', () => ok(Buffer.concat(b))); req.on('error', gagal);
});

http.createServer(async (req, res) => {
  try {
    if (!HOST.has(req.headers.host ?? '')) return kirim(res, 403, '{"galat":"alamat ditolak"}');
    const tulis = req.method !== 'GET';
    if (tulis && req.headers.origin !== `http://${req.headers.host}`) return kirim(res, 403, '{"galat":"asal ditolak"}');
    const jalur = new URL(req.url, 'http://localhost').pathname;
    if (!tulis && BERKAS[jalur]) return kirim(res, 200, await readFile(path.join(AKAR, BERKAS[jalur])), BERKAS[jalur].split('.').pop(), jalur.startsWith('/tiga-188/'));
    if (jalur === '/api/data') {
      if (!tulis) { const b = await readFile(UTAMA); return kirim(res, 200, b, 'json', false, revisi(b)); }
      if (req.method !== 'PUT') return kirim(res, 405);
      const isi = await badan(req, 8e6);
      const d = JSON.parse(isi);
      if (!Array.isArray(d.orang) || !Array.isArray(d.kandidat) || !Array.isArray(d.koalisi)) return kirim(res, 400, '{"galat":"bentuk data salah"}');
      const giliran = antre.catch(() => {}).then(async () => {
        const kini = await readFile(UTAMA); if (kini.equals(isi)) return true;
        if (req.headers['x-revisi'] !== revisi(kini)) return false;
        await writeFile(UTAMA + '.baru', isi);
        // Cadangan harian menyimpan keadaan di awal hari. Cadangan terakhir menyimpan keadaan sebelum perubahan ini.
        await copyFile(UTAMA, path.join(DATA, `cadangan-${hariIni()}.json`), constants.COPYFILE_EXCL).catch((e) => { if (e.code !== 'EEXIST') throw e; });
        await copyFile(UTAMA, path.join(DATA, 'cadangan-terakhir.json'));
        await rename(UTAMA + '.baru', UTAMA); return true;
      });
      antre = giliran;
      return (await giliran) ? kirim(res, 200, '{"tersimpan":true}', 'json', false, revisi(isi)) : kirim(res, 409, '{"galat":"data sudah berubah di tab lain"}');
    }
    if (jalur === '/api/foto' && !tulis) {
      const s = await bacaSumber(), ada = {};
      for (const n of await readdir(path.join(DATA, 'foto')).catch(() => [])) if (n.endsWith('.webp')) { const id = n.slice(0, -5); ada[id] = { v: Math.round((await stat(path.join(DATA, 'foto', n))).mtimeMs), laman: s[id]?.laman ?? '' }; }
      return kirim(res, 200, JSON.stringify(ada));
    }
    const foto = /^\/foto\/([a-z0-9-]{1,40})\.webp$/.exec(jalur);
    if (foto) {
      const p = path.join(DATA, 'foto', `${foto[1]}.webp`);
      if (!tulis) return kirim(res, 200, await readFile(p), 'webp');
      if (req.method === 'DELETE') { await unlink(p); await lepasSumber(foto[1]); return kirim(res, 200, '{}'); }
      if (req.method !== 'PUT') return kirim(res, 405);
      const b = await badan(req, 2e6);
      if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return kirim(res, 400, '{"galat":"bukan gambar WebP"}');
      await mkdir(path.dirname(p), { recursive: true });
      await writeFile(p, b); await lepasSumber(foto[1]);
      return kirim(res, 200, '{}');
    }
    kirim(res, 404, '{"galat":"tidak ada"}');
  } catch (e) {
    if (!res.headersSent && !res.destroyed) kirim(res, e.kode ?? (e.code === 'ENOENT' ? 404 : e instanceof SyntaxError ? 400 : 500), JSON.stringify({ galat: e.code ?? 'gagal' }));
  }
}).on('error', (e) => { console.log(e.code === 'EADDRINUSE' ? `War Room sudah berjalan. Buka http://localhost:${PORT}` : `Server gagal dijalankan: ${e.code}`); process.exitCode = 1; }).listen(PORT, '127.0.0.1', () => console.log(`War Room siap di http://localhost:${PORT}`));
