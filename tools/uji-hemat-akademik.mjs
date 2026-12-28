/* v145: akademik bertahan setelah Keluar, antrean tidak hilang, penghapusan terdeteksi. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const s = (f) => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const potong = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b); assert.ok(i >= 0 && j > i, a); return t.slice(i, j); };
let jam = Date.parse('2026-12-28T07:00:00Z'), server = [1, 2, 3].map((i) => ({ $id: 'm' + i, $updatedAt: '2026-12-27T01:00:00.000Z' })), n = 0; const st = {};
class D extends Date { constructor(...a) { a.length ? super(...a) : super(jam); } static now() { return jam; } }
const ls = { getItem: (k) => st[k] ?? null, setItem: (k, v) => { st[k] = String(v); }, removeItem: (k) => { delete st[k]; } };
const ctx = { Date: D, JSON, Math, console, CFG: { DB: 'd' }, AKK: 'tbsm-akd', AKQ: 'tbsm-akd-queue', S: { user: { id: 'g' } }, AKD: { D: { tahun: [], kelas: [], mapel: [], tugas: [], guru: [] } },
  localStorage: new Proxy(ls, { ownKeys: () => Object.keys(st), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) }),
  Appwrite: { Query: { limit: () => ({}) } }, Cloud: { db: { listDocuments: async () => { n++; return { total: server.length }; } } },
  akRepoDaftar: async (c, since) => { const r = server.filter((d) => !since || d.$updatedAt > since); n += Math.max(1, r.length); return r; } };
ctx.Object = Object; vm.createContext(ctx);
const core = s('core.js'), ak = s('akademik.js');
vm.runInContext(potong(core, 'var INC_V=', 'var Cloud={'), ctx);
vm.runInContext(potong(ak, "var AKARS='tbsm-arsip-akd.'", 'function akClear('), ctx);
vm.runInContext(potong(ak, 'var AK_FULL_MS', 'async function akLoad('), ctx);
const muat = async () => { n = 0; jam += 300000; const r = await ctx.akBacaInc('akademik', ['mapel']); if (r.full) ctx.AKD.D.mapel = r.docs.map((d) => ({ id: d.$id, r: 1, jenis: 'mapel' })); ls.setItem('tbsm-akd', JSON.stringify(ctx.AKD.D)); return r; };
await muat(); await muat(); await muat(); assert.equal(n, 2);
ls.setItem('tbsm-akd-queue', '[{"id":"x"}]'); ctx.AKD.D.guru = [{ id: 'rahasia' }]; ls.setItem('tbsm-akd', JSON.stringify(ctx.AKD.D));
ctx.akArsip(); for (const k of ['tbsm-akd', 'tbsm-akd-queue', 'tbsm.inc.ak.akademik.g']) ls.removeItem(k);
ctx.S.user = { id: 'lain' }; ctx.akPulih(); assert.equal(ls.getItem('tbsm-akd'), null, 'akun lain tidak memakai');
ctx.S.user = { id: 'g' }; jam += 9 * 86400000; ctx.akPulih(); assert.ok(ls.getItem('tbsm-akd-queue'), 'antrean tidak hilang');
assert.equal(JSON.parse(ls.getItem('tbsm-akd')).guru.length, 0, 'data guru tidak disimpan');
await muat(); await muat(); await muat(); assert.equal(n, 2);
server = server.slice(1); const h = await muat(); assert.ok(h.full); assert.equal(ctx.AKD.D.mapel.length, 2);
console.log('LULUS uji-hemat-akademik');
