import assert from 'node:assert';
import { nilaiSimpan } from '../functions/akun-admin/src/nilai.js';
const docs = {};
const db = {
  listDocuments: async () => ({ documents: [{ $id: 's1', nama: 'Budi', username: 'budi', aktif: true }] }),
  createDocument: async (_d, c, id, data, perm) => { if (docs[c + id]) throw Object.assign(new Error('ada'), { code: 409 }); docs[c + id] = { ...data, perm }; },
  getDocument: async (_d, c, id) => docs[c + id]
};
const Query = { equal: () => '', limit: () => '' };
const kirim = (col, id, data) => nilaiSimpan({ res: { json: (j, s = 200) => ({ ...j, s }) }, body: { col, id, data }, callerId: 'u1', caller: { email: 'b@x.id' }, db, DB: 'tbsm', Query });

assert((await kirim('hasil', 'h1', { sid: 'lain', siswa: 'Lain', tipe: 'Latihan', score: 80, jobId: 'J1' })).ok);
assert.equal(docs.hasilh1.sid, 's1'); assert.equal(docs.hasilh1.siswa, 'Budi'); assert.deepEqual(docs.hasilh1.perm, ['read("user:u1")']);
assert((await kirim('hasil', 'h1', { tipe: 'Latihan', score: 80 })).ok, 'kirim ulang aman');
assert.equal((await kirim('hasil', 'h2', { tipe: 'Penilaian', score: 90, jobId: 'J1' })).s, 403);
assert((await kirim('hasil', 'h3', { tipe: 'Penilaian', score: 90, jobId: 'UKK-1' })).ok);
assert.equal((await kirim('hasil', 'h4', { tipe: 'Latihan', score: 101 })).s, 400);
assert.equal((await kirim('akun', 'a1', {})).s, 400);
assert((await kirim('lkpd', 'l1', { score: 70, verifOleh: 'x', koreksi: 100, payload: JSON.stringify({ v2: { verif: { n: 100 } } }) })).ok);
assert.equal(docs.lkpdl1.verifOleh, undefined); assert.equal(docs.lkpdl1.koreksi, undefined); assert.equal(docs.lkpdl1.payload, '{"v2":{}}');
docs.hasilh9 = { sid: 'orang' };
assert.equal((await kirim('hasil', 'h9', { tipe: 'Latihan', score: 1 })).s, 400);
console.log('lolos nilai server');
