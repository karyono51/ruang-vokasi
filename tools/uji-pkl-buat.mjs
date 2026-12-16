/* Uji pkBuat (js/pkl.js): izin dokumen yang dibuat staf dari aplikasi. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = (fs.readFileSync(new URL('../js/pkl-repo.js', import.meta.url), 'utf8') + '/* pkl.js-mulai */');
const blok = src.slice(src.indexOf('async function pkBuat('), src.indexOf('/* pkl.js-mulai */'));
const ar = (x) => JSON.parse(JSON.stringify(x));
let panggil = [], tolakDenganLabel = false, tolakSemua = false;
const R = { label: (l) => 'label:' + l, user: (u) => 'user:' + u };
const P = { read: (r) => `read("${r}")`, update: (r) => `update("${r}")`, delete: (r) => `delete("${r}")` };
const c = { isStaff: () => true, schNorm: (v) => v, CFG: { DB: 'tbsm' }, Appwrite: { Role: R, Permission: P }, Cloud: { authId: 'ag', db: { createDocument: async (d, col, id, data, perm) => {
  panggil.push(perm || []);
  const label = (perm || []).some((x) => x.includes('label:'));
  if (perm && perm.length && (tolakSemua || (tolakDenganLabel && label))) { const e = new Error('x'); e.code = 401; throw e; }
  return {};
} } } };
vm.createContext(c); vm.runInContext(blok, c);
await c.pkBuat('pkl_nilai', 'n1', { sekolah: 'MEDINA' });
assert.deepStrictEqual(ar(panggil[0]), ['read("label:medina")', 'update("label:medina")', 'delete("label:medina")', 'read("user:ag")', 'update("user:ag")', 'delete("user:ag")'], 'label sekolah + pembuat');
panggil = []; tolakDenganLabel = true;
await c.pkBuat('pkl_nilai', 'n2', { sekolah: 'DF' });
assert.strictEqual(panggil.length, 2, 'login tanpa label sekolah: coba lagi dengan izin pembuat saja');
assert.deepStrictEqual(ar(panggil[1]), ['read("user:ag")', 'update("user:ag")', 'delete("user:ag")']);
panggil = []; tolakSemua = true;
await c.pkBuat('pkl_catat', 'n3', { sekolah: 'DF' });
assert.deepStrictEqual(ar(panggil[panggil.length - 1]), [], 'bila semua ditolak 401: simpan tanpa izin tambahan, data tidak hilang');
panggil = []; tolakSemua = false; tolakDenganLabel = false;
await c.pkBuat('pkl', 't1', { sekolah: 'MEDINA' });
assert.deepStrictEqual(ar(panggil[0]), [], 'koleksi pkl tidak diberi izin tambahan');
c.isStaff = () => false;
panggil = []; await c.pkBuat('pkl_catat', 'a1', { sekolah: 'MEDINA' });
assert.deepStrictEqual(ar(panggil[0]), [], 'siswa: tanpa izin tambahan (siswa menulis lewat fungsi)');
console.log('uji-pkl-buat: lolos');
