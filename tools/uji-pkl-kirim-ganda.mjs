// Satu catatan tidak boleh dikirim dua kali bersamaan (pkPut saat pkFlush berjalan)
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = f => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const src = pklSemua(), potong = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
let buat = 0, ubah = 0; const server = new Map(), tunda = () => new Promise(r => setTimeout(r, 5));
const PK = { D: { absen: [] } };
const c = { pkRepoAmbil: async () => ({}), pkParse: d => d, console, setTimeout, PK, S: { user: { id: 's1' } }, Cloud: { on: true, db: {} }, PKC: { absen: 'pkl_catat' },
  isStaff: () => false, actRole: () => 'siswa', schKode: () => 'DF', pkSaveLocal() {}, pkUploadFoto: tunda,
  pkRepoBaru: async (col, id, d) => { buat++; await tunda(); if (server.has(id)) throw Object.assign(new Error('ada'), { code: 409 }); server.set(id, d); },
  pkRepoUbah: async (col, id, d) => { ubah++; server.set(id, d); }, pkRepoTimpa: async (col, id, d) => { server.set(id, d); } };
vm.createContext(c); vm.runInContext(baca('pkl-inti.js'), c);
vm.runInContext(potong('function pkPack(', 'function pkSlug(') + potong('function pkRemote(', 'var PK_PENUH') + potong('function pkPut(', 'async function pkDel('), c);
const o = { id: 'p_20261224ms1', sid: 's1' };
const a = c.pkPut('absen', o), b = c.pkFlush(); await Promise.all([a, b]);
assert.strictEqual(buat, 1, 'dikirim sekali, bukan ' + buat);
assert.ok(PK.D.absen.includes(o) && o.r === 1 && !o.dup, 'catatan tetap ada di perangkat');
// diubah saat masih terkirim: perubahan ikut sampai ke server
PK.D.absen.length = 0; server.clear(); buat = 0; const j = { id: 'x1', sid: 's1', isi: 'lama' };
const p1 = c.pkPut('absen', j); await new Promise(r => setTimeout(r, 7)); j.isi = 'baru';
await new Promise(r => setTimeout(r, 2)); await Promise.all([p1, c.pkPut('absen', j)]);
assert.ok(server.get('x1').payload.includes('baru'), 'perubahan terakhir tersimpan');
console.log('OK kirim ganda');
