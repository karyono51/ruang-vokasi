/* Uji tools/cek-izin-guru.mjs terhadap server Appwrite tiruan (sesi cookie, daftar dokumen yang terbaca). */
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const alat = fileURLToPath(new URL('./cek-izin-guru.mjs', import.meta.url));
const pl = (o) => JSON.stringify(o);
const dok = {
  pkl_tugas: [{ jenis: 'tugas', sid: 's1', payload: pl({ guruId: 'g1', status: 'aktif' }) }, { jenis: 'tugas', sid: 's2', payload: pl({ guruId: 'g2', status: 'aktif' }) }],
  pkl_catat: [{ $id: 'a', jenis: 'absen', sid: 's1' }, { $id: 'b', jenis: 'absenkelas', sid: 's2' }],
  pkl_nilai: [{ $id: 'n', jenis: 'nilai', sid: 's1' }],
};
let labels = ['guru'];
const srv = http.createServer((req, res) => {
  res.setHeader('content-type', 'application/json');
  if (req.method === 'POST') { res.setHeader('set-cookie', 'a_session_p=abc; Path=/; HttpOnly'); res.end('{}'); return; }
  if (!/a_session_p=abc/.test(req.headers.cookie || '')) { res.statusCode = 401; res.end('{"message":"no"}'); return; }
  if (req.url === '/account') { res.end(JSON.stringify({ labels })); return; }
  const c = req.url.split('?')[0].split('/')[4];
  res.end(JSON.stringify({ documents: dok[c] || [] }));
});
await new Promise((r) => srv.listen(0, r));
const jalan = (...a) => new Promise((ok) => execFile('node', [alat, '--email=g@x.id', ...a], { env: { ...process.env, APPWRITE_ENDPOINT: 'http://127.0.0.1:' + srv.address().port, APPWRITE_PROJECT: 'p', CEK_SANDI: 'x' } }, (e, out) => ok({ kode: e ? e.code : 0, out })));
let r = await jalan('--akun=g1');
assert.equal(r.kode, 0, r.out);
assert.match(r.out, /Tidak ada dokumen PKL siswa lain/);
dok.pkl_nilai.push({ $id: 'n2', jenis: 'nilai', sid: 's2' });
r = await jalan('--akun=g1');
assert.equal(r.kode, 2, 'kebocoran terdeteksi');
assert.match(r.out, /KEBOCORAN: 1 dokumen/);
/* hubin: siswa lain di sekolahnya bukan kebocoran; sekolah lain tetap kebocoran */
labels = ['guru', 'hubindarulfatwa'];
for (const d of [...dok.pkl_catat, ...dok.pkl_nilai]) d.sekolah = 'DF';
r = await jalan('--akun=g1');
assert.equal(r.kode, 0, r.out); assert.match(r.out, /HUBIN/); assert.match(r.out, /Sesuai/);
dok.pkl_nilai.push({ $id: 'n3', jenis: 'nilai', sid: 's3', sekolah: 'MEDINA' });
r = await jalan('--akun=g1');
assert.equal(r.kode, 2, r.out); assert.match(r.out, /KEBOCORAN: 1 dokumen/);
labels = ['admin'];
r = await jalan('--akun=g1'); assert.equal(r.kode, 0, r.out); assert.match(r.out, /ADMIN/);
srv.close();
console.log('uji-cek-izin-guru: lolos');
