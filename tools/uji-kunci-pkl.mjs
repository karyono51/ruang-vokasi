/* Uji tools/kunci-pkl.mjs terhadap server Appwrite tiruan. */
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const alat = fileURLToPath(new URL('./kunci-pkl.mjs', import.meta.url));
const kol = {
  pkl_catat: { $id: 'pkl_catat', name: 'pkl_catat', enabled: true, documentSecurity: true, $permissions: ['create("label:guru")', 'read("label:guru")', 'update("label:guru")', 'delete("label:guru")', 'read("label:admin")'] },
  pkl_nilai: { $id: 'pkl_nilai', name: 'pkl_nilai', enabled: true, documentSecurity: false, $permissions: ['create("label:guru")', 'read("label:guru")', 'read("label:admin")'] },
};
const dok = { pkl_catat: [{ $id: '1', $permissions: ['read("label:pbxga")'] }], pkl_nilai: [{ $id: '2', $permissions: [] }] };
let put = 0;
const srv = http.createServer((req, res) => {
  let b = ''; req.on('data', (x) => (b += x)); req.on('end', () => {
    const [, , , , c, , ] = req.url.split('?')[0].split('/');
    res.setHeader('content-type', 'application/json');
    if (req.method === 'PUT') { put++; const j = JSON.parse(b); Object.assign(kol[c], { $permissions: j.permissions, documentSecurity: j.documentSecurity }); res.end('{}'); return; }
    res.end(JSON.stringify(req.url.includes('/documents') ? { documents: dok[c] } : kol[c]));
  });
});
await new Promise((r) => srv.listen(0, r));
const jalan = (...a) => new Promise((ok, no) => execFile('node', [alat, ...a], { env: { ...process.env, APPWRITE_ENDPOINT: 'http://127.0.0.1:' + srv.address().port, APPWRITE_API_KEY: 'uji' } }, (e, out) => (e ? no(Object.assign(e, { out })) : ok(out))));
const lap = await jalan();
assert.equal(put, 0, 'laporan tidak menulis');
assert.match(lap, /izin koleksi saat ini: create\("label:guru"\)/);
assert.match(lap, /pkl_nilai: 1 dokumen, tanpa izin label.* 1;/);
await assert.rejects(jalan('--terapkan'), (e) => /DITOLAK: 1 dokumen/.test(e.out), 'ditolak bila ada dokumen tanpa izin label');
assert.equal(put, 0);
dok.pkl_nilai[0].$permissions = ['read("label:hubinmedina")'];
await jalan('--terapkan');
assert.ok(!kol.pkl_catat.$permissions.some((p) => /label:guru"/.test(p) && !p.startsWith('create')), 'izin baca/ubah/hapus guru dicabut');
assert.ok(kol.pkl_catat.$permissions.includes('create("label:guru")') && kol.pkl_catat.$permissions.includes('read("label:admin")'), 'create guru dan izin admin tetap');
assert.equal(kol.pkl_nilai.documentSecurity, true, 'documentSecurity aktif');
await jalan('--cabut');
assert.ok(kol.pkl_catat.$permissions.includes('read("label:guru")') && kol.pkl_nilai.$permissions.includes('delete("label:guru")'), 'cabut memulihkan izin guru');
srv.close();
console.log('uji-kunci-pkl: lolos');
