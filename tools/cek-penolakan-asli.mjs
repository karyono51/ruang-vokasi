#!/usr/bin/env node
/* Coba PENOLAKAN fungsi foto-drive di server asli.
   Akun SISWA: ID fiktif, tidak mengubah data.
   Akun GURU bukan pembimbing: memakai satu siswa contoh yang dibimbing guru lain. Bila server salah menerima, tersimpan catatan
   uji bertanggal 2000-01-01. Jalankan hanya setelah foto-drive v116 di-deploy.
   Pakai:  node tools/cek-penolakan-asli.mjs      (sandi tidak ditampilkan dan tidak disimpan) */
import fs from 'node:fs';
import readline from 'node:readline';
import { Writable } from 'node:stream';

const cfg = fs.readFileSync(new URL('../js/config.js', import.meta.url), 'utf8');
const pick = (k) => (cfg.match(new RegExp(k + "\\s*:\\s*'([^']*)'")) || [])[1] || '';
const ENDPOINT = process.env.APPWRITE_ENDPOINT || pick('APPWRITE_ENDPOINT');
const PROJECT = process.env.APPWRITE_PROJECT || pick('APPWRITE_PROJECT');
const FN = pick('FN_FOTO') || 'foto-drive';
let diam = false;
const layar = new Writable({ write(c, e, cb) { if (!diam) process.stdout.write(c); cb(); } });
const rl = readline.createInterface({ input: process.stdin, output: layar, terminal: !!process.stdin.isTTY });
const antre = rl[Symbol.asyncIterator]();
const tanya = async (t, rahasia) => { process.stdout.write(t); diam = !!rahasia; const v = (await antre.next()).value || ''; diam = false; if (rahasia) process.stdout.write('\n'); return v.trim(); };
const email = (await tanya('Email login (siswa, atau guru bukan pembimbing): ')).toLowerCase();
const sandi = await tanya('Sandi (tidak ditampilkan): ', true);

const dasar = { 'X-Appwrite-Project': PROJECT, 'content-type': 'application/json' };
const masuk = await fetch(ENDPOINT + '/account/sessions/email', { method: 'POST', headers: dasar, body: JSON.stringify({ email, password: sandi }) });
if (!masuk.ok) { console.error('Gagal masuk: ' + masuk.status); process.exit(1); }
const Cookie = masuk.headers.getSetCookie().map((c) => c.split(';')[0]).filter((c) => /^a_session_/.test(c)).join('; ');
const saya = await (await fetch(ENDPOINT + '/account', { headers: { ...dasar, Cookie } })).json();
let gagal = 0;
const DB = pick('DB') || 'tbsm';
const dok = async (col, attr, v) => {
  const q = [{ method: 'equal', attribute: attr, values: [v] }, { method: 'limit', values: [100] }].map((x, i) => `queries[${i}]=` + encodeURIComponent(JSON.stringify(x))).join('&');
  const r = await fetch(`${ENDPOINT}/databases/${DB}/collections/${col}/documents?${q}`, { headers: { ...dasar, Cookie } });
  if (!r.ok) throw new Error(col + ' tidak terbaca (' + r.status + ')');
  return (await r.json()).documents;
};
async function coba(kasus) {
  for (const [aksi, isi] of kasus) {
    const r = await fetch(ENDPOINT + '/functions/' + FN + '/executions', { method: 'POST', headers: { ...dasar, Cookie }, body: JSON.stringify({ body: JSON.stringify({ action: aksi, ...isi }), async: false }) });
    const j = await r.json().catch(() => ({}));
    const kode = r.ok ? j.responseStatusCode : 0;
    let pesan = j.message || '';
    try { pesan = JSON.parse(j.responseBody).error || pesan; } catch (e) { /* bukan JSON */ }
    if (kode !== 403) gagal++;
    console.log(`${kode === 403 ? 'DITOLAK (benar)' : 'PERIKSA        '}  ${aksi}: ${kode || r.status} ${pesan}`);
  }
  console.log(gagal ? `\n${gagal} aksi perlu diperiksa. Kirim hasil ini.` : '\nSemua ditolak. Lolos.');
}
const isiData = (sid, jenis) => ({ jenis, payload: JSON.stringify({ sid, tanggal: '2000-01-01', tipe: 'izin' }) });
try {
  const labels = saya.labels;
  if (!Array.isArray(labels) || labels.some((l) => /^(admin|proktor|hubin)/.test(l))) throw new Error('Pakai akun siswa, atau guru yang bukan admin dan bukan Hubin.');
  if (!labels.includes('guru')) {
    const data = isiData('uji_tidak_ada', 'nilai');
    await coba([
      ['pkl-nilai', { id: 'uji_tolak', data }],
      ['koreksi', { id: 'kr_uji_tolak', data }],
      ['label-pembimbing', { guruIds: ['uji_tidak_ada'] }],
      ['cadangan-info', {}],
      ['hapus-dok-arsip', { id: 'uji_tolak', tanggal: '2000-01-01' }],
      ['peta', { url: '' }],
    ]);
  } else {
    const siswaEmail = (await tanya('Email siswa contoh yang dibimbing guru LAIN: ')).toLowerCase();
    const siswa = (await dok('akun', 'email', siswaEmail))[0], guru = (await dok('akun', 'email', email))[0];
    if (!siswa || !guru) throw new Error('Akun siswa atau guru tidak ada di daftar akun.');
    if (siswa.sekolah !== guru.sekolah) throw new Error('Pilih siswa satu sekolah dengan guru ini.');
    const pb = (await dok('pkl_tugas', 'sid', siswa.$id)).filter((t) => t.jenis === 'tugas').map((t) => JSON.parse(t.payload || '{}')).filter((t) => t.status !== 'dibatalkan' && t.guruId).map((t) => t.guruId);
    if (!pb.length || pb.includes(guru.$id)) throw new Error('Siswa ini harus punya pembimbing, dan pembimbingnya bukan guru ini.');
    await coba([
      ['koreksi', { id: 'kr_uji_tolak_guru', data: isiData(siswa.$id, 'koreksi') }],
      ['pkl-nilai', { id: 'uji_tolak_guru', data: isiData(siswa.$id, 'nilai') }],
    ]);
  }
} catch (e) {
  console.error(e.message);
  gagal++;
} finally {
  rl.close();
  await fetch(ENDPOINT + '/account/sessions/current', { method: 'DELETE', headers: { ...dasar, Cookie } }).catch(() => {});
}
process.exitCode = gagal ? 2 : 0;
