/* Uji tools/izin-sekolah.mjs terhadap server Appwrite tiruan. */
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const alat = fileURLToPath(new URL('./izin-sekolah.mjs', import.meta.url));
const awal = 'read("user:abc")';
const akun = [{ $id: 'm', sekolah: 'MEDINA' }, { $id: 'd', sekolah: 'DF' }];
const hasil = [{ $id: '1', sid: 'm', $permissions: [awal] }, { $id: '2', sid: 'd', $permissions: [] }, { $id: '3', sid: 'x', $permissions: [awal] }];
let n = 0;
const srv = http.createServer((req, res) => {
  let b = ''; req.on('data', (x) => (b += x)); req.on('end', () => {
    const p = req.url.split('?')[0];
    if (req.method !== 'GET') { n++; hasil.find((d) => p.endsWith('/' + d.$id)).$permissions = JSON.parse(b).permissions; }
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ documents: p.includes('/akun/') ? akun : p.includes('/hasil/') ? hasil : [] }));
  });
});
await new Promise((r) => srv.listen(0, r));
const jalan = (...a) => new Promise((ok, no) => execFile('node', [alat, ...a], { env: { ...process.env, APPWRITE_ENDPOINT: 'http://127.0.0.1:' + srv.address().port, APPWRITE_API_KEY: 'uji' } }, (e, out) => (e ? no(e) : ok(out))));
let gagal = 0;
const cek = (t, v) => { console.log((v ? 'ok ' : 'GAGAL ') + t); if (!v) gagal++; };
await jalan(); cek('laporan tidak menulis', n === 0);
await jalan('--terapkan');
cek('Medina dapat izin medina, izin siswa tetap', hasil[0].$permissions.join() === `${awal},read("label:medina"),update("label:medina")`);
cek('DF dapat izin darulfatwa', hasil[1].$permissions.includes('read("label:darulfatwa")') && !hasil[1].$permissions.join().includes('medina'));
cek('tanpa sekolah tidak diubah', hasil[2].$permissions.join() === awal);
n = 0; await jalan('--terapkan'); cek('diulang tidak menulis', n === 0);
await jalan('--cabut'); cek('cabut mengembalikan', hasil[0].$permissions.join() === awal && hasil[1].$permissions.length === 0);
srv.close(); process.exit(gagal ? 1 : 0);
