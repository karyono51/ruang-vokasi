/* Uji tools/izin-sekolah.mjs --pkl-bimbing terhadap server Appwrite tiruan (izin PKL per guru pembimbing). */
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const alat = fileURLToPath(new URL('./izin-sekolah.mjs', import.meta.url));
const awal = 'read("user:u1")';
const pl = (o) => JSON.stringify(o);
const data = {
  akun: [
    { $id: 'xga', nama: 'Guru A', email: 'a@x.id', sekolah: 'MEDINA' }, { $id: 'xgb', nama: 'Guru B', email: 'b@x.id', sekolah: 'MEDINA' },
    { $id: 's1', nama: 'Ani', email: 'ani@x.id', sekolah: 'MEDINA' }, { $id: 's2', nama: 'Budi', email: 'budi@x.id', sekolah: 'DF' }],
  pkl_tugas: [
    { $id: 't1', jenis: 'tugas', sid: 's1', payload: pl({ guruId: 'xga', status: 'selesai', tempatId: 'tp1' }) },
    { $id: 't2', jenis: 'tugas', sid: 's1', payload: pl({ guruId: 'xgb', status: 'aktif', tempatId: 'tp2' }) },
    { $id: 't3', jenis: 'tugas', sid: 's1', payload: pl({ guruId: 'xgz', status: 'dibatalkan', tempatId: 'tp3' }) },
    { $id: 'tp', jenis: 'tempat', sid: '', payload: '{}' }],
  pkl_catat: [
    { $id: 'a1', jenis: 'absen', sid: 's1', sekolah: 'MEDINA', payload: '{}', $permissions: [awal, 'read("label:medina")', 'update("label:medina")', 'delete("label:medina")'] },
    { $id: 'j1', jenis: 'jurnal', sid: 's1', sekolah: '', payload: '{}', $permissions: [awal] },
    { $id: 'k1', jenis: 'absenkelas', sid: 's1', sekolah: 'MEDINA', payload: '{}', $permissions: [awal, 'read("label:medina")'] },
    { $id: 'a2', jenis: 'absen', sid: 's2', sekolah: 'DF', payload: '{}', $permissions: [awal] },
    { $id: 'a3', jenis: 'absen', sid: 'sx', sekolah: '', payload: '{}', $permissions: [awal] }],
  pkl_nilai: [
    { $id: 'n1', jenis: 'nilai', sid: 's1', sekolah: 'MEDINA', payload: '{}', $permissions: ['read("label:medina")'] },
    { $id: 'v1', jenis: 'kunjungan', sid: '', sekolah: 'MEDINA', payload: pl({ guruId: 'xga', tempatId: 'tp2' }), $permissions: [] }],
};
const users = [{ $id: 'ua', email: 'a@x.id', labels: ['guru', 'medina', 'pbxga'] }, { $id: 'ub', email: 'b@x.id', labels: ['guru', 'medina'] }];
let tulis = 0;
const srv = http.createServer((req, res) => {
  let b = ''; req.on('data', (x) => (b += x)); req.on('end', () => {
    const [, , , , c, , id] = req.url.split('?')[0].split('/');
    if (req.method !== 'GET') { tulis++; data[c].find((d) => d.$id === id).$permissions = JSON.parse(b).permissions; }
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(req.url.startsWith('/users') ? { users } : { documents: data[c] || [] }));
  });
});
await new Promise((r) => srv.listen(0, r));
const jalan = (...a) => new Promise((ok, no) => execFile('node', [alat, ...a], { env: { ...process.env, APPWRITE_ENDPOINT: 'http://127.0.0.1:' + srv.address().port, APPWRITE_API_KEY: 'uji' } }, (e, out) => (e ? no(e) : ok(out))));
const lab = (c, i) => data[c].find((d) => d.$id === i).$permissions.filter((p) => p.includes('label:')).map((p) => p.replace(/^(read|update|delete)\("label:|"\)$/g, '')).filter((v, i2, a) => a.indexOf(v) === i2).join();
const laporan = await jalan('--pkl-bimbing');
assert.equal(tulis, 0, 'laporan tidak menulis');
assert.match(laporan, /Guru B \(belum berlabel pbxgb\)/, 'peringatan guru tanpa label pembimbing');
await jalan('--pkl-bimbing', '--terapkan');
assert.equal(lab('pkl_catat', 'a1'), 'pbxga,pbxgb,hubinmedina', 'absen: semua pembimbing (lama dan baru) + hubin; label sekolah lepas');
assert.ok(data.pkl_catat[0].$permissions.includes(awal), 'izin pemilik tidak disentuh');
assert.equal(lab('pkl_catat', 'j1'), 'pbxga,pbxgb,hubinmedina', 'sekolah diambil dari akun siswa bila kolom kosong');
assert.equal(lab('pkl_catat', 'k1'), 'medina', 'absenkelas tetap izin sekolah');
assert.equal(lab('pkl_catat', 'a2'), 'darulfatwa,hubindarulfatwa', 'tanpa pembimbing: sekolah + hubin');
assert.deepEqual(data.pkl_catat[4].$permissions, [awal], 'tanpa sekolah jelas tidak diubah');
assert.equal(lab('pkl_nilai', 'n1'), 'pbxga,pbxgb,hubinmedina', 'nilai mengikuti pembimbing siswa');
assert.equal(lab('pkl_nilai', 'v1'), 'pbxga,pbxgb,hubinmedina', 'kunjungan: guru kunjungan + guru di tempat itu');
assert.ok(!JSON.stringify([data.pkl_catat, data.pkl_nilai]).includes('pbxgz'), 'penempatan dibatalkan tidak diikutkan');
const n = tulis;
await jalan('--pkl-bimbing', '--terapkan');
assert.equal(tulis, n, 'diulang tidak menulis lagi');
await jalan('--pkl-bimbing', '--cabut');
assert.equal(lab('pkl_catat', 'a1'), 'medina', 'cabut: kembali ke izin sekolah');
assert.equal(lab('pkl_nilai', 'v1'), 'medina');
srv.close();
console.log('uji-izin-bimbing: lolos');
