// Uji antrean pkl: catatan belum terkirim hanya dikirim pemiliknya; label "Menunggu catatan" hilang setelah catatan guru terisi
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/pkl.js', import.meta.url), 'utf8');
const potong = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const dikirim = [];
let me = { id: 'g1' }, peran = 'guru';
const PK = { D: { absen: [], absenkelas: [], jurnal: [], refleksi: [] } };
const c = {
  PKC: {}, pkUploadFoto() {}, pkRepoAmbil() {}, pkRepoTimpa() {}, pkRepoBaru() {}, pkRepoUbah() {}, pkParse() {}, pkPack() {},
  S: { get user() { return me; } }, actRole: () => peran, PK,
  pkRemote: async (k, o) => { dikirim.push(o.id); o.r = 1; o.d = 0; },
  pkSaveLocal() {}, Cloud: { on: false }, isStaff: () => peran !== 'siswa', schKode: () => 'DF', pkList: k => PK.D[k]
};
vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
vm.runInContext(potong('function pkAlur(', 'function pkFlush(') + potong('function pkPut(', 'async function pkDel(') + potong('/* Antrean hanya dikirim', 'var PK_PENUH'), c);

// 1. pm dicatat saat siswa membuat catatan baru
me = { id: 's1' }; peran = 'siswa'; c.Cloud.on = true;
c.pkRemote = async () => false; // offline: tetap antre
await c.pkPut('jurnal', { id: 'j1', sid: 's1' });
assert.strictEqual(PK.D.jurnal[0].pm, 's1', 'pm = pembuat');
assert.ok(!PK.D.jurnal[0].r, 'belum terkirim');

// 2. guru di HP yang sama tidak mengirim antrean siswa
c.pkRemote = async (k, o) => { dikirim.push(o.id); o.r = 1; o.d = 0; };
me = { id: 'g1' }; peran = 'guru';
await c.pkFlush();
assert.deepStrictEqual(dikirim, [], 'guru tidak mengirim jurnal siswa');
assert.ok(!PK.D.jurnal[0].r, 'tetap antre untuk siswanya');

// 3. siswa lain di HP yang sama juga tidak
me = { id: 's2' }; peran = 'siswa';
await c.pkFlush();
assert.deepStrictEqual(dikirim, [], 'siswa lain tidak mengirim');

// 4. pemilik mengirim
me = { id: 's1' }; peran = 'siswa';
await c.pkFlush();
assert.deepStrictEqual(dikirim, ['j1'], 'pemilik mengirim');

// 5. catatan lama tanpa pm: guru tidak mengirim, tapi koreksi kr_ buatan staf tetap dikirim; catatan guru yang diubah (sudah r) tetap dikirim
dikirim.length = 0;
PK.D.jurnal = [{ id: 'lama', sid: 's1' }]; PK.D.absen = [{ id: 'kr_20270105s1', sid: 's1', koreksi: 1 }];
PK.D.absenkelas = []; PK.D.refleksi = [];
const edit = { id: 'je', sid: 's1', r: 1, d: 1, cat: 'bagus' }; PK.D.refleksi = [edit];
me = { id: 'g1' }; peran = 'guru';
await c.pkFlush();
assert.deepStrictEqual(dikirim.sort(), ['je', 'kr_20270105s1'], 'guru: koreksi dan catatan sendiri terkirim, antrean lama siswa tidak');
// admin (data uji) tidak dibatasi pada catatan lama tanpa pm
dikirim.length = 0; peran = 'admin'; me = { id: 'a1' };
await c.pkFlush();
assert.ok(dikirim.includes('lama'), 'admin tetap bisa mengirim data uji lama');

// 6. pm tidak ikut ke server
assert.ok(!c.PklInti.antrean.kemas('jurnal', { pm: 's1' }, 's1').payload.includes('pm'), 'pm dikeluarkan dari payload');

// 7. label Menunggu catatan
const jurnalTsx = fs.readFileSync(new URL('../react/src/features/pkl/Jurnal.tsx', import.meta.url), 'utf8');
assert.match(jurnalTsx, /!j\.cat && <>.*Menunggu catatan/, 'label hilang bila catatan terisi (daftar jurnal guru, Jurnal.tsx)');
console.log('uji antrean pkl dan label catatan: lolos');
