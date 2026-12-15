/* Uji tools/izin-sekolah.mjs --pkl terhadap server Appwrite tiruan. */
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const alat = fileURLToPath(new URL('./izin-sekolah.mjs', import.meta.url));
const awal = 'read("user:abc")';
const data = {
  akun: [{ $id: 'm', sekolah: 'MEDINA' }],
  pkl_catat: [{ $id: '1', sid: 'x', sekolah: 'DF', $permissions: [awal] }, { $id: '2', sid: 'm', sekolah: '', $permissions: [] }, { $id: '3', sid: 'x', sekolah: '', $permissions: [awal] }],
  pkl_nilai: [], hasil: [{ $id: 'h', sid: 'm', $permissions: [] }],
};
let tulis = 0;
const srv = http.createServer((req, res) => {
  let b = ''; req.on('data', (x) => (b += x)); req.on('end', () => {
    const [, , , , c, , id] = req.url.split('?')[0].split('/');
    if (req.method !== 'GET') { tulis++; data[c].find((d) => d.$id === id).$permissions = JSON.parse(b).permissions; }
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ documents: data[c] || [] }));
  });
});
await new Promise((r) => srv.listen(0, r));
const jalan = (...a) => new Promise((ok, no) => execFile('node', [alat, ...a], { env: { ...process.env, APPWRITE_ENDPOINT: 'http://127.0.0.1:' + srv.address().port, APPWRITE_API_KEY: 'uji' } }, (e, out) => (e ? no(e) : ok(out))));
await jalan('--pkl');
assert.equal(tulis, 0);
await jalan('--pkl', '--terapkan');
assert.deepEqual(data.pkl_catat[0].$permissions, [awal, 'read("label:darulfatwa")', 'update("label:darulfatwa")', 'delete("label:darulfatwa")']);
assert.ok(data.pkl_catat[1].$permissions.includes('read("label:medina")'));
assert.deepEqual(data.pkl_catat[2].$permissions, [awal]);
assert.deepEqual(data.hasil[0].$permissions, []);
const n = tulis;
await jalan('--pkl', '--terapkan');
assert.equal(tulis, n);
await jalan('--pkl', '--cabut');
assert.deepEqual(data.pkl_catat[0].$permissions, [awal]);
srv.close();
console.log('uji-izin-pkl: lolos');
