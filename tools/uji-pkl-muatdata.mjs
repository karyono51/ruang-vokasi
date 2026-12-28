/* Pembanding tahap 6 bagian 6 (muat dan salinan perangkat) lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const inti = baca('../js/pkl-inti.js'), lama = baca('./_pkl-muatdata-lama.js'), src = pklSemua();
const potong = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i >= 0 && j > i, a); return src.slice(i, j); };
const baru = potong('function pkSaveLocal(){', 'function pkPack(') + potong('function pkLoad(){', 'function pkPut(k,o){');
let biji = 3;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const PKC = { tempat: 'pkl', tugas: 'pkl_tugas', absen: 'pkl_catat', nilai: 'pkl_nilai', absenkelas: 'pkl_catat', selfiekelas: 'pkl_catat' };
const catatan = () => ({ id: acak(['a', 'b', 'c']), r: acak([0, 1]), d: acak([0, 1]), foto: acak(['', 'data:x', 'drive:1']), jenis: acak(Object.keys(PKC)) });
const daftarAcak = () => Array.from({ length: acak([0, 0, 1, 2]) }, catatan);
async function jalan(kode, k) {
  const log = [], simpan = { ...k.simpan }, D = {};
  for (const j of Object.keys(PKC)) D[j] = JSON.parse(JSON.stringify(k.D[j]));
  const PK = { D, loading: k.loading, loaded: k.loaded, err: ['lama'] };
  const c = vm.createContext({
    PK, PKC, PKKEY: 'k', PK_INC: 'inc', PK_PENUH: 1000, PK_KOLEKSI: ['pkl', 'pkl_tugas', 'pkl_catat', 'pkl_nilai'], CFG: { DB: 'db' },
    S: { user: k.user, tab: k.tab }, Cloud: { on: k.on, db: k.db }, navigator: { onLine: k.online }, Appwrite: { Query: {} },
    Date: class extends Date { constructor(...a) { super(...(a.length ? a : [5000])); } static now() { return 5000; } },
    localStorage: { getItem: (n) => simpan[n] ?? null, setItem: (n, v) => { if (k.penuh) throw new Error('penuh'); simpan[n] = v; }, removeItem: (n) => { delete simpan[n]; } },
    pkIncBaca: () => k.inc, pkIncTulis: (o) => { const { a, t, ...sisa } = o; log.push(['inc', JSON.stringify(sisa)]); }, pkFlush: async () => { log.push(['kuras']); if (k.galatKuras) throw new Error('kuras'); },
    isStaff: () => k.staf, pkParse: (d) => ({ ...d.o }), render: () => log.push(['gambar']), pkCatatBimbingan: () => log.push(['bimbing']), pkPeriksa: (r) => log.push(['periksa', JSON.stringify(r)]),
    toast: (m) => log.push(['toast', m]),
    pkRepoKueri: (s, me, sejak) => { log.push(['kueri', s, me, JSON.stringify(sejak)]); return ['pkl', 'pkl_tugas', 'pkl_catat', 'pkl_nilai', 'pkl_catat'].map((x) => [x, []]); },
    pkRepoDaftar: async (col) => { if (col === k.galat) throw new Error('mati'); return k.server.filter((d) => PKC[d.o.jenis] === col || d.salah === col); },
  });
  vm.runInContext(inti + kode, c);
  let hasil = 'ok';
  try { await c.pkLoad(); c.pkSaveLocal(); c.pkLoadLocal(); } catch (e) { hasil = e.message; }
  return JSON.stringify([hasil, log, PK, simpan]);
}
const jalur = new Set();
for (let i = 0; i < 4000; i++) {
  const D = {}; for (const j of Object.keys(PKC)) D[j] = daftarAcak();
  const k = { D, loading: acak([false, false, false, true]), loaded: acak([true, false]), user: acak([null, { id: 'u' }, { id: 'u' }, { id: 'u' }]), tab: acak(['pkl', 'x']), on: acak([true, true, false]), db: acak([{}, {}, null]),
    online: acak([true, true, false, undefined]), staf: acak([true, false]), penuh: acak([false, false, true]), galatKuras: acak([false, false, false, true]), galat: acak(['', '', 'pkl', 'pkl_catat']),
    inc: acak([null, { u: 'u', db: 'db', full: 4500, pt: 0, s: { pkl: '2026' } }, { u: 'u', db: 'db', full: 1, s: {} }]),
    server: Array.from({ length: acak([0, 1, 3]) }, () => ({ o: catatan(), $updatedAt: acak([undefined, '2025', '2027']), salah: acak(['', 'pkl']) })),
    simpan: acak([{}, { k: JSON.stringify({ tempat: [{ id: 'z', r: 1 }], tugas: 'bukan daftar' }), inc: '1' }, { k: 'rusak' }]) };
  const x = await jalan(baru, k);
  assert.strictEqual(x, await jalan(lama, k), 'kasus ' + i);
  for (const s of ['["inc"', 'Offline', 'mati', 'fotoAda', '"kuras"]', 'Penyimpanan perangkat penuh']) if (x.includes(s)) jalur.add(s);
}
assert.strictEqual(jalur.size, 6, 'ada jalur yang tidak teruji: ' + [...jalur]);
console.log('uji-pkl-muatdata: 4000 kasus sama');
