/* Admin -> siswa -> admin di HP yang sama: penempatan harus tetap tampil (pkLoad asli dari js/pkl.js, aturannya di muatData.ts). */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/pkl.js', import.meta.url), 'utf8');
const ambil = (a) => { const i = src.indexOf(a); return src.slice(i, src.indexOf('\n}\n', i) + 3); };
const baris = (a) => { const i = src.indexOf(a); return src.slice(i, src.indexOf('\n', i)); };
const toko = new Map(); let staf = true;
const c = { Date, JSON, Object, Promise, navigator: {}, S: { user: { id: 'admin' } }, CFG: { DB: 'd' }, Cloud: { on: true, db: {} }, Appwrite: { Query: {} },
  localStorage: { getItem: (k) => toko.get(k) ?? null, setItem: (k, v) => toko.set(k, v), removeItem: (k) => toko.delete(k) },
  PK: { D: { tugas: [], tempat: [] } }, PKC: { tugas: 'pkl_tugas', tempat: 'pkl' }, PK_KOLEKSI: ['pkl', 'pkl_tugas', 'pkl_catat', 'pkl_nilai'],
  isStaff: () => staf, pkFlush: async () => {}, pkPeriksa: () => {}, pkParse: (d) => ({ ...d }), pkLoadLocal: () => {},
  pkSaveLocal: () => {}, pkRepoKueri: (s, me, sejak) => ['pkl', 'pkl_tugas', 'pkl_catat', 'pkl_nilai'].map((k) => [k, sejak]),
  pkRepoDaftar: async (col, sejak) => sejak ? [] : col === 'pkl' ? [{ id: 't', jenis: 'tempat', r: 1 }] : staf ? [{ id: 'p', jenis: 'tugas', r: 1 }] : [] };
vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
vm.runInContext([baris('var PK_PENUH'), baris('function pkIncBaca'), baris('function pkIncTulis'), ambil('function pkLoad(')].join('\n'), c);
const muat = async (id, s) => { staf = s; c.S.user = { id }; await c.pkLoad(); return c.PK.D.tugas.length; };
assert.strictEqual(await muat('admin', true), 1);
assert.strictEqual(await muat('siswa1', false), 0);
assert.strictEqual(await muat('admin', true), 1, 'penempatan hilang setelah ganti akun');
console.log('OK ganti akun');
