/* Uji izin per sekolah: penulisan staf di klien dan penulisan siswa lewat fungsi. */
import fs from 'node:fs';
import vm from 'node:vm';
import { nilaiSimpan } from '../functions/akun-admin/src/nilai.js';
let gagal = 0;
const cek = (t, v) => { console.log((v ? 'ok ' : 'GAGAL ') + t); if (!v) gagal++; };
const src = fs.readFileSync(new URL('../js/hasil-izin.js', import.meta.url), 'utf8');
const blok = src.slice(src.indexOf('/* Tahap 5: hasil dan LKPD'));
let kirim = [], tolak = false;
const db = { createDocument: async (...a) => { if (tolak && a[4]) { const e = new Error('x'); e.code = 401; throw e; } kirim.push(a); return {}; } };
const ctx = {
  S: { user: { id: 'g' }, users: [{ id: 's', sekolah: 'DF' }] }, isStaff: () => true, schNorm: (v) => v,
  Appwrite: { Role: { label: (l) => 'label:' + l }, Permission: { read: (r) => `read("${r}")`, update: (r) => `update("${r}")` } },
  createOwned: async (d, col, o) => d.createDocument('tbsm', col, o.id, {}), console,
};
vm.createContext(ctx); vm.runInContext(blok, ctx);
await ctx.createOwned(db, 'hasil', { id: '1', sid: 's' }, []);
cek('tulisan staf berlabel sekolah siswa', (kirim[0][4] || []).join() === 'read("label:darulfatwa"),update("label:darulfatwa")');
tolak = true; await ctx.createOwned(db, 'lkpd', { id: '2', sid: 's' }, []);
cek('login tanpa label: data tetap tersimpan', kirim.length === 2);
let izin;
await nilaiSimpan({ res: { json: (j) => j }, body: { col: 'hasil', id: 'a1', data: { tipe: 'Latihan', score: 80 } }, callerId: 'u1', caller: { email: 's@x.id' }, DB: 'tbsm', Query: { equal() {}, limit() {} },
  db: { listDocuments: async () => ({ documents: [{ $id: 's', sekolah: 'MEDINA' }] }), createDocument: async (...a) => { izin = a[4]; } } });
cek('tulisan siswa lewat fungsi berlabel sekolahnya', izin.join() === 'read("user:u1"),read("label:medina"),update("label:medina")');
process.exit(gagal ? 1 : 0);
