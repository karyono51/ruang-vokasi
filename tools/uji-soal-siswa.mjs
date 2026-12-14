#!/usr/bin/env node
/* Uji aksi soalBaca (functions/cbt/src/main.js): siswa membaca bank soal lewat fungsi server, bukan langsung dari koleksi banksoal.
   Tanpa internet dan tanpa akun Appwrite:  node tools/uji-soal-siswa.mjs */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let gagal = 0, lulus = 0;
const cek = (nama, kondisi, info) => { if (kondisi) { lulus++; console.log('  ok   ' + nama); } else { gagal++; console.log('  GAGAL ' + nama + (info !== undefined ? '  -> ' + info : '')); } };
const cols = {}, users = {};
const col = (c) => (cols[c] = cols[c] || new Map());
globalThis.fetch = async (url, opt) => {
  const method = opt.method, m = /\/databases\/[^/]+\/collections\/([^/]+)\/documents(?:\/([^?]+))?/.exec(url), um = /\/users\/([^/?]+)/.exec(url);
  const res = (status, body) => ({ ok: status < 300, status, json: async () => body });
  if (um && !m) { const u = users[decodeURIComponent(um[1])]; return u ? res(200, u) : res(404, { message: 'no user' }); }
  const c = col(m[1]), id = m[2] && decodeURIComponent(m[2]);
  if (method === 'GET' && id) { const d = c.get(id); return d ? res(200, d) : res(404, { message: 'tidak ada' }); }
  if (method === 'GET') {
    let docs = [...c.values()], lim = 25, cur = null;
    for (const q of new URL(url, 'http://x').searchParams.getAll('queries[]').map((x) => JSON.parse(x))) {
      if (q.method === 'equal') docs = docs.filter((d) => (q.attribute === '$id' ? q.values.includes(d.$id) : q.values.includes(d[q.attribute])));
      if (q.method === 'greaterThan') docs = docs.filter((d) => Date.parse(d[q.attribute]) > Date.parse(q.values[0]));
      if (q.method === 'limit') lim = q.values[0];
      if (q.method === 'cursorAfter') cur = q.values[0];
    }
    if (cur) docs = docs.slice(docs.findIndex((d) => d.$id === cur) + 1);
    return res(200, { documents: docs.slice(0, lim), total: docs.length });
  }
  return res(400, { message: 'salah' });
};
process.env.APPWRITE_FUNCTION_API_ENDPOINT = 'http://aw/v1'; process.env.APPWRITE_FUNCTION_PROJECT_ID = 'p';
const mod = await import(pathToFileURL(path.join(root, 'functions/cbt/src/main.js')).href);
async function call(uid, body) {
  const r = { status: 200, body: null, json(b, s) { r.body = b; r.status = s || 200; return r; } };
  await mod.cbtHandle({ req: { headers: { 'x-appwrite-user-id': uid, 'x-appwrite-key': 'k' } }, res: r, error: () => {}, body });
  return r;
}
const iso = (t) => new Date(t).toISOString();
const NOW = Date.now(), HARI = 86400000;
const soal = (id, o, upd) => col('banksoal').set(id, { $id: id, $updatedAt: iso(upd || NOW - HARI), $createdAt: iso(NOW - 2 * HARI), aktif: true, tujuan: 'keduanya', payload: JSON.stringify(Object.assign({ tipe: 'pg', q: 'Soal ' + id, opts: ['a', 'b', 'c', 'd', 'e'], mapel: 'M' }, o || {})) }, o);
function siapkan() {
  Object.keys(cols).forEach((k) => delete cols[k]); mod._uji.semuaReset();
  users.g1 = { $id: 'g1', email: 'guru@x.id', labels: ['guru'] };
  col('akun').set('AG', { $id: 'AG', email: 'guru@x.id', nama: 'Guru', aktif: true });
  users.u1 = { $id: 'u1', email: 's1@x.id', labels: [] };
  col('akun').set('A1', { $id: 'A1', email: 's1@x.id', nama: 'Siswa 1', kelas: 'X', sekolah: 'MEDINA', aktif: true });
  users.u2 = { $id: 'u2', email: 's2@x.id', labels: [] };
  col('akun').set('A2', { $id: 'A2', email: 's2@x.id', nama: 'Siswa 2', kelas: 'XII', sekolah: 'DARUL FATWA', aktif: true });
  soal('lat', {}); soal('uji', {}); soal('mati', {}); col('banksoal').get('mati').aktif = false;
  col('banksoal').get('lat').tujuan = 'latihan'; col('banksoal').get('uji').tujuan = 'ujian';
  soal('lama', { kunci: 2, bahas: 'rahasia', rub: [['x', 2]], kj: 'jawaban', kc: { kunci: 2 } });
  soal('kat', { tipe: 'kategori', opts: undefined, rows: [['p1', true], ['p2', false], ['p3', true]], lab: ['Benar', 'Salah'] });
  soal('xii', {}); col('banksoal').get('xii').kelas = 'XII';
  col('banksoal').set('tka-1', { $id: 'tka-1', $updatedAt: iso(NOW - HARI), aktif: false, tujuan: 'ujian', payload: '{"bawaan":1}' });
}
const sesiLat = (o) => col('soal_sesi').set('L1', Object.assign({ $id: 'L1', aktif: true, kelas: 'X', mulai: 0, selesai: 0, payload: JSON.stringify({ jenis: 'latihan', sekolah: '' }) }, o));
const sesiUji = (id, o) => col('soal_sesi').set(id, Object.assign({ $id: id, aktif: true, kelas: 'X', mulai: 0, selesai: 0, payload: JSON.stringify({ judul: 'UH', sekolah: '' }) }, o));
const ada = (r, id) => r.body.docs.find((d) => d.$id === id);
const isi = (d) => d && JSON.parse(d.payload || '{}').q;

console.log('Tanpa akses');
siapkan();
let r = await call('u1', { action: 'soalBaca' });
cek('tanpa latihan atau ujian: tidak ada akses dan tidak ada soal', r.status === 200 && r.body.akses === false && r.body.docs.length === 0, JSON.stringify(r.body).slice(0, 120));
sesiLat({ aktif: false });
r = await call('u1', { action: 'soalBaca' }); cek('latihan nonaktif: tanpa akses', r.body.akses === false);
sesiLat({ kelas: 'XI' }); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca' }); cek('latihan untuk kelas lain: tanpa akses', r.body.akses === false);
sesiLat({ selesai: NOW - 1000 }); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca' }); cek('latihan sudah berakhir: tanpa akses', r.body.akses === false);
sesiLat({ payload: JSON.stringify({ jenis: 'latihan', sekolah: 'DARUL FATWA' }), sekolah: 'DARUL FATWA' }); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca' }); cek('latihan sekolah lain: tanpa akses', r.body.akses === false);
r = await call('g1', { action: 'soalBaca' }); cek('guru ditolak (membaca langsung)', r.status === 400);
r = await call('tidakada', { action: 'soalBaca' }); cek('akun tak dikenal ditolak', r.status >= 400);

console.log('Latihan dibuka');
siapkan(); sesiLat();
r = await call('u1', { action: 'soalBaca' });
cek('akses diberikan, sig L-', r.body.akses === true && r.body.sig === 'L-' && r.body.full === true, r.body.sig);
cek('soal latihan terbaca', isi(ada(r, 'lat')) === 'Soal lat');
cek('soal keduanya terbaca', isi(ada(r, 'lama')) === 'Soal lama');
cek('soal khusus ujian dikirim sebagai kerangka kosong', ada(r, 'uji').aktif === false && ada(r, 'uji').payload === '{}');
cek('soal nonaktif dikirim sebagai kerangka kosong', ada(r, 'mati').aktif === false && isi(ada(r, 'mati')) === undefined);
cek('soal kelas lain (XII) dikirim sebagai kerangka kosong', ada(r, 'xii').aktif === false && isi(ada(r, 'xii')) === undefined);
cek('pengaturan soal bawaan ikut apa adanya', ada(r, 'tka-1') && ada(r, 'tka-1').aktif === false && ada(r, 'tka-1').payload === '{"bawaan":1}');
const teks = JSON.stringify(r.body);
cek('kunci, pembahasan, rubrik, dan jawaban uraian tidak ikut', !/rahasia|"kunci"|"rub"|"kj"|"bahas"|jawaban/.test(teks), teks.match(/rahasia|"kunci"|"rub"|"kj"|"bahas"|jawaban/));
const kat = JSON.parse(ada(r, 'kat').payload);
cek('PG kategori: pernyataan ikut, kunci benar/salah tidak', kat.rows.length === 3 && kat.rows.every((x) => x.length === 1 && typeof x[0] === 'string'), JSON.stringify(kat.rows));
cek('ditandai ks:1 (kunci terpisah)', kat.ks === 1);

console.log('Ujian');
siapkan(); sesiUji('U1');
r = await call('u1', { action: 'soalBaca' });
cek('ujian terbuka: akses, sig -U', r.body.akses === true && r.body.sig === '-U');
cek('soal ujian terbaca, soal khusus latihan kosong', isi(ada(r, 'uji')) === 'Soal uji' && ada(r, 'lat').aktif === false);
sesiUji('U1', { mulai: NOW + HARI }); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca' }); cek('ujian terjadwal (belum mulai) tetap memberi akses (sama seperti sebelumnya)', r.body.akses === true);
sesiUji('U1', { selesai: NOW - 1000 }); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca' }); cek('ujian sudah berakhir: tanpa akses', r.body.akses === false);
sesiUji('U1', { kelas: 'XI' }); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca' }); cek('ujian kelas lain: tanpa akses', r.body.akses === false);
sesiUji('U1', { kelas: 'XI', payload: JSON.stringify({ judul: 'UH', pes: ['A1'] }) }); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca' }); cek('daftar peserta tetap: akun terdaftar boleh walau kelas beda', r.body.akses === true);
r = await call('u2', { action: 'soalBaca' }); cek('daftar peserta tetap: akun lain tidak', r.body.akses === false);
sesiUji('U1'); col('soal_run').set('rU1', { $id: 'rU1', sid: 'A1', sesiId: 'U1', done: true }); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca' }); cek('ujian sudah selesai dikerjakan: tanpa akses', r.body.akses === false);
siapkan(); col('soal_run').set('rX', { $id: 'rX', sid: 'A1', sesiId: 'hilang', done: false });
r = await call('u1', { action: 'soalBaca' }); cek('ujian sedang berjalan: akses tetap ada', r.body.akses === true && r.body.sig === '-U');

console.log('Pembacaan bertahap');
siapkan(); sesiLat();
r = await call('u1', { action: 'soalBaca' });
const since = r.body.t0, sig = r.body.sig;
r = await call('u1', { action: 'soalBaca', since, sig });
cek('tanpa perubahan: tidak ada dokumen baru', r.body.full === false && r.body.docs.length === 0, r.body.docs.length);
col('banksoal').get('lat').$updatedAt = iso(Date.now() + 1000);
r = await call('u1', { action: 'soalBaca', since, sig });
cek('soal berubah: hanya itu yang dikirim', r.body.docs.length === 1 && r.body.docs[0].$id === 'lat', r.body.docs.length);
col('banksoal').get('lat').aktif = false; col('banksoal').get('lat').$updatedAt = iso(Date.now() + 2000);
r = await call('u1', { action: 'soalBaca', since, sig });
cek('soal dinonaktifkan: kerangka kosong menimpa salinan lama', r.body.docs[0].aktif === false && r.body.docs[0].payload === '{}');
sesiUji('U1'); mod._uji.semuaReset();
r = await call('u1', { action: 'soalBaca', since, sig });
cek('akses berubah (latihan menjadi latihan+ujian): bacaan penuh', r.body.full === true && r.body.sig === 'LU' && r.body.docs.length >= 6, r.body.sig + '/' + r.body.docs.length);
r = await call('u1', { action: 'soalBaca', since: 'bukan-tanggal', sig: 'LU' });
cek('since tidak valid: bacaan penuh', r.body.full === true);

console.log('\n' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
