// Uji aksi pkl-nilai (Appwrite tiruan): izin per pembimbing, hak tulis, dan kesamaan dengan izin-sekolah
import assert from 'node:assert';
import { nilaiPkl } from '../functions/foto-drive/src/nilai.js';
class Fail extends Error { constructor(m, s) { super(m); this.status = s; } }
const akun = { g1: { $id: 'g1', email: 'g1@x', sekolah: 'DF' }, g2: { $id: 'g2', email: 'g2@x', sekolah: 'DF' }, gm: { $id: 'gm', email: 'gm@x', sekolah: 'MEDINA' }, s1: { $id: 's1', email: 's1@x', sekolah: 'DF' } };
const users = { U1: { email: 'g1@x', labels: ['guru', 'darulfatwa', 'pbg1'] }, U2: { email: 'g2@x', labels: ['guru', 'darulfatwa', 'pbg2'] }, UM: { email: 'gm@x', labels: ['guru', 'medina'] }, UH: { email: 'g2@x', labels: ['guru', 'hubindarulfatwa'] }, UA: { email: 'admin@x', labels: ['admin'] }, US: { email: 's1@x', labels: [] } };
const tugas = [{ sid: 's1', jenis: 'tugas', payload: JSON.stringify({ guruId: 'g1', tempatId: 't1', status: 'aktif' }) }];
const docs = {};
const h = {
  Fail,
  aw: async (p) => {
    const [path] = p.split('?'), id = decodeURIComponent(path.split('/').pop());
    if (path.startsWith('/users/')) return users[id];
    if (path.includes('/akun/documents/')) return akun[id];
    if (path.endsWith('/akun/documents')) { const e = JSON.parse(decodeURIComponent(p.split('queries[]=')[1])).values[0]; return { documents: Object.values(akun).filter((a) => a.email === e) }; }
    if (path.includes('/pkl_tugas/')) return { documents: tugas };
    if (docs[id]) return docs[id];
    throw new Error('gagal (404)');
  },
  kirim: async (m, p, a, b) => { const id = b.documentId || decodeURIComponent(p.split('/').pop()); docs[id] = { ...b.data, $permissions: b.permissions }; }
};
const kirim = (u, id, jenis, isi = {}) => nilaiPkl(u, { id, data: { jenis, sekolah: 'DF', payload: JSON.stringify({ sid: jenis === 'kunjungan' ? '' : 's1', ...isi }) } }, 'k', h);
const tolak = (p) => assert.rejects(p, (e) => e.status === 403);
const baca = (id) => docs[id].$permissions.filter((x) => x.startsWith('read'));

await tolak(kirim('U2', 'n1', 'nilai'));                 // bukan pembimbing
await tolak(kirim('UM', 'n1', 'nilai'));                 // sekolah lain
await tolak(kirim('US', 'n1', 'nilai'));                 // siswa
await kirim('U1', 'n1', 'nilai', { tp1: 80 });
assert.deepStrictEqual(baca('n1'), ['read("user:U1")', 'read("label:pbg1")', 'read("label:hubindarulfatwa")']);
await tolak(kirim('U2', 'n1', 'nilai', { tp1: 10 }));    // tidak bisa menimpa
assert.strictEqual(JSON.parse(docs.n1.payload).tp1, 80);
await kirim('UH', 'n1', 'nilai', { tp1: 85 });           // hubin boleh
await kirim('UA', 'c1', 'cek');                          // admin: pembimbing tetap bisa membaca
assert.ok(baca('c1').includes('read("label:pbg1")'));
await kirim('U1', 'k1', 'kunjungan', { tempatId: 't1', guruId: 'g1' });
assert.ok(!baca('k1').some((x) => /label:(darulfatwa|guru)"/.test(x)));
await assert.rejects(kirim('U1', 'n1', 'cek'), (e) => e.status === 400);   // jenis tidak boleh berubah
/* pembimbing diganti: simpan berikutnya memindahkan izin */
tugas[0].payload = JSON.stringify({ guruId: 'g2', status: 'aktif' });
await kirim('UA', 'n1', 'nilai', { tp1: 90 });
assert.ok(baca('n1').includes('read("label:pbg2")') && !baca('n1').includes('read("label:pbg1")'));
console.log('uji pkl-nilai server: lolos');

/* klien: staf menyimpan nilai lewat server; Function lama jatuh ke jalur langsung */
const fs = await import('node:fs'), vm = await import('node:vm');
const c = { console }; vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
const log = [], L = { db: 'd', staf: () => true, norm: () => 'DF', cloud: { db: { createDocument: async () => log.push('langsung') } }, appwrite: () => ({ Permission: { read: String, update: String, delete: String }, Role: { label: String } }), timpa: async () => log.push('timpa') };
L.server = async (p) => log.push(p.action);
await c.PklInti.repoBaru(L, 'pkl_nilai', 'n', { jenis: 'nilai' });
await c.PklInti.repoUbah(L, 'pkl_nilai', 'n', { jenis: 'kunjungan' });
await c.PklInti.repoBaru(L, 'pkl_nilai', 't', { jenis: 'tautan' });
L.server = async () => { throw new Error('Aksi tidak dikenal.'); };
await c.PklInti.repoUbah(L, 'pkl_nilai', 'n', { jenis: 'cek' });
assert.deepStrictEqual(log, ['pkl-nilai', 'pkl-nilai', 'langsung', 'timpa']);
L.server = async () => { throw new Error('Hanya guru pembimbing, Hubin, atau admin.'); };
await assert.rejects(c.PklInti.repoBaru(L, 'pkl_nilai', 'n', { jenis: 'nilai' }));
console.log('uji pkl-nilai klien: lolos');
