import fs from 'node:fs'; import vm from 'node:vm';
let gagal = 0; const T = (n, c) => { console.log((c ? '  ok   ' : '  GAGAL ') + n); if (!c) gagal++; };
const log = []; let jawab = { ok: true };
const db = { createDocument: async (d, c) => log.push('buat:' + c), updateDocument: async (d, c) => log.push('ubah:' + c), deleteDocument: async (d, c) => log.push('hapus:' + c) };
const lama = []; const Cloud = { on: true, acc: { client: {} }, db, init() {}, lcBersih() {}, list: async (c) => c === 'observasi' ? lama.concat([{ $id: 'a', v: 1 }, { $id: 'b' }]) : [{ $id: 'a', v: 2 }],
  remove: async (c) => { log.push('remove:' + c); return true; } };
const x = { Cloud, CFG: { DB: 'x' }, S: { observasi: [{ id: 's', tipe: 'absen' }] }, toast() {}, localStorage: { setItem() {} },
  Appwrite: { Functions: class { async createExecution(f, b) { log.push(JSON.parse(b).action); return { responseBody: JSON.stringify(jawab), responseStatusCode: jawab.ok ? 200 : 403 }; } } } };
vm.runInNewContext(fs.readFileSync(new URL('../js/kunci-absen.js', import.meta.url), 'utf8'), x);
const absen = (rows) => ({ tipe: 'absen', payload: JSON.stringify({ rows }) });
const jalan = async (f) => { log.length = 0; await f(); return log.join(); };
T('simpan absen lewat fungsi', await jalan(() => db.createDocument('x', 'observasi', 's', absen({ a: 1 }))) === 'absenSimpan');
T('observasi biasa tidak berubah', await jalan(() => db.updateDocument('x', 'observasi', 'o', { tipe: 'guru' })) === 'ubah:observasi');
T('sesi kosong dihapus', await jalan(() => db.updateDocument('x', 'observasi', 's', absen({}))) === 'absenHapus,hapus:observasi');
T('hapus sesi', await jalan(() => Cloud.remove('observasi', 's')) === 'absenHapus,remove:observasi');
const L = await Cloud.list('observasi'); T('bacaan digabung, koleksi baru diutamakan', L.length === 2 && L[0].v === 2);
lama.push({ $id: 'baru', tipe: 'absen', $createdAt: '2027-01-12T01:00:00Z' }, { $id: 'lalu', tipe: 'absen', $createdAt: '2027-01-08T01:00:00Z' });
const L2 = (await Cloud.list('observasi')).map((d) => d.$id);
T('cara lama sesudah batas diabaikan', !L2.includes('baru') && L2.includes('lalu'));
jawab = { ok: false, error: 'tidak berhak' };
T('penolakan server tidak ditelan', await db.createDocument('x', 'observasi', 's', absen({ a: 1 })).then(() => false, (e) => e.code === 403));
process.exit(gagal ? 1 : 0);
