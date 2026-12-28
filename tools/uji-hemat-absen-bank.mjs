/* v144: absenBaca tidak membaca rombel/PKL tanpa keperluan; hak baca tetap sama. */
import assert from 'node:assert';
import { absenBaca } from '../functions/akun-admin/src/absen.js';
let kelas, baca = [];
const Query = { limit: () => 'l', equal: () => 'e', greaterThan: () => 'g', cursorAfter: () => 'c' };
const db = { listDocuments: async (d, col) => { baca.push(col);
  if (col === 'akun') return { documents: [{ $id: 'g1', peran: 'guru,hubin', aktif: true }] };
  if (col === 'akademik') return { documents: [{ $id: 'k1', payload: JSON.stringify({ waliId: 'g1' }) }] };
  if (col === 'pkl_tugas') return { documents: [] };
  return { documents: kelas }; } };
const jalan = async () => { baca = []; return absenBaca({ res: { json: (x) => x }, body: {}, caller: { email: 'a@x.id' }, db, DB: 'd', Query }); };
const sesi = (id, oleh, rb) => ({ $id: id, pengamatId: oleh, kategori: 'hadir', tanggal: '2026-12-28', payload: JSON.stringify({ rb, rows: { s: { s: 'H' } } }) });
kelas = []; await jalan(); assert.deepEqual(baca, ['akun', 'absen_kelas']);
kelas = [sesi('a', 'g1', 'k9')]; let r = await jalan(); assert.equal(r.docs.length, 1); assert.deepEqual(baca, ['akun', 'absen_kelas']);
kelas = [sesi('b', 'lain', 'k1'), sesi('c', 'lain', 'k9')]; r = await jalan(); assert.deepEqual(r.docs.map((x) => x.$id), ['b']); assert.ok(baca.includes('akademik') && baca.includes('pkl_tugas'));
console.log('LULUS uji-hemat-absen-bank');

/* bank soal: tanpa perubahan 1 baca + 1 hitung; penghapusan di perangkat lain terdeteksi */
import fs from 'node:fs'; import vm from 'node:vm';
const s = (f) => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
let jam = Date.parse('2026-12-28T06:00:00Z'), server = [1, 2, 3].map((i) => ({ $id: 's' + i, $updatedAt: '2026-12-27T01:00:00.000Z' })), n = 0; const st = {};
class D extends Date { constructor(...a) { a.length ? super(...a) : super(jam); } static now() { return jam; } }
const ctx = { Date: D, JSON, Math, Object, console, CFG: { DB: 'd' }, window: {}, S: { user: { id: 'g' } }, isStaff: () => true, BS: { D: { soal: [] } }, BSC: { soal: 'banksoal' },
  localStorage: { getItem: (k) => st[k] ?? null, setItem: (k, v) => { st[k] = v; } },
  Appwrite: { Query: { greaterThan: (a, v) => ({ gt: v }), limit: () => ({}) } },
  Cloud: { list: async (c, q) => { const r = server.filter((d) => q.every((x) => !x.gt || d.$updatedAt > x.gt)); n += Math.max(1, r.length); return r; }, db: { listDocuments: async () => { n++; return { total: server.length }; } } } };
vm.createContext(ctx);
const core = s('core.js'), bank = s('banksoal.js');
vm.runInContext(core.slice(core.indexOf('var INC_V='), core.indexOf('var Cloud={')), ctx);
vm.runInContext(bank.slice(bank.indexOf('var BS_FULL_MS_STAF'), bank.indexOf('/* ---------- Akses latihan')), ctx);
const muat = async () => { n = 0; jam += 300000; const r = await ctx.bsBacaInc('soal'); if (r.full) ctx.BS.D.soal = r.docs.map((d) => ({ id: d.$id, r: 1 })); return r; };
await muat(); await muat(); await muat(); assert.equal(n, 2);
jam += 8 * 3600000; await muat(); assert.equal(n, 2, 'lewat 6 jam tetap hemat');
server = server.slice(1); const h = await muat(); assert.ok(h.full); assert.equal(ctx.BS.D.soal.length, 2);
console.log('LULUS bank soal');
