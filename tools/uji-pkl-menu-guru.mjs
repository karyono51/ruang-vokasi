// Menu PKL tersembunyi hanya untuk guru yang bukan pembimbing
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/pkl.js', import.meta.url), 'utf8');
const kode = src.slice(src.indexOf('var PKB='), src.indexOf('var _renderP=render;'));
let peran = 'guru', server = [], gagal = false, gambar = 0, muat = 0; const simpan = {};
const c = { S: { user: { id: 'g1' }, tab: 'beranda' }, PK: { D: { tugas: [] }, err: [], loading: false }, Cloud: { on: true }, navigator: { onLine: true }, actRole: () => peran,
  localStorage: { getItem: (k) => simpan[k] ?? null, setItem: (k, v) => { simpan[k] = v; } }, render: () => { gambar++; },
  pkList: (k) => c.PK.D[k], pkLoad: async () => { muat++; c.PK.err = gagal ? ['pkl: down'] : []; if (!gagal) c.PK.D.tugas = server; c.pkCatatBimbingan(); } };
vm.createContext(c); vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8') + kode, c);
const ulang = async () => { vm.runInContext("PKB.id=''", c); c.pkCekBimbingan(); await new Promise((r) => setImmediate(r)); };
assert.strictEqual(c.pkSembunyi(), false, 'belum diketahui: tampil');
gagal = true; await ulang(); assert.strictEqual(c.pkSembunyi(), false, 'gagal muat: tidak disembunyikan');
gagal = false; await ulang(); assert.strictEqual(c.pkSembunyi(), true); assert.strictEqual(gambar, 1);
peran = 'admin'; assert.strictEqual(c.pkSembunyi(), false); peran = 'hubin'; assert.strictEqual(c.pkSembunyi(), false); peran = 'guru';
server = [{ guruId: 'g1', status: 'dibatalkan' }]; await ulang(); assert.strictEqual(c.pkSembunyi(), true);
server = [{ guruId: 'g1', status: 'selesai' }]; await ulang(); assert.strictEqual(c.pkSembunyi(), false);
const n = muat; c.pkCekBimbingan(); assert.strictEqual(muat, n, 'hanya sekali per akun');
console.log('uji menu PKL guru: lolos');
