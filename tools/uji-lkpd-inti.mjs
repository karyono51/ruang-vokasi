#!/usr/bin/env node
/* Uji perbandingan E1 LKPD: react/src/features/lkpd/kode.ts harus sama dengan js/lkpd-kode.js lama (kode LKPD-<PRODI>-<CP>-<NN>),
   memakai data asli (peta alias dan nama prodi/CP dari akademik-data.js, modul dari lkpd-v2-*.js) dan data sintetis untuk kasus tepi.
   Node 22 membaca berkas .ts langsung (type stripping). Skema Zod diuji di react/src/features/lkpd/skema.test.ts (Vitest). */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { dunia, root } from './_dunia-offline.mjs';

const K = await import('../react/src/features/lkpd/kode.ts');
let lulus = 0, gagal = 0;
const cek = (nama, kondisi, info) => { if (kondisi) lulus++; else { gagal++; console.log('  GAGAL ' + nama + (info !== undefined ? '  -> ' + info : '')); } };
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const j = (x) => JSON.stringify(x);

const w = dunia(), c = w.ctx;
c.document = { addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {}, appendChild() {} }), head: { appendChild() {} } };
const urut = [...baca('index.html').matchAll(/<script src="(js\/[^"?]+)/g)].map((m) => m[1]);
for (const f of ['js/akademik-data.js', 'js/lkpd-modul.js', ...urut.filter((x) => /^js\/lkpd-v2-(x06|x12|x18|xi17|xi18)\.js$/.test(x))]) vm.runInContext(baca(f), c, { filename: f });
vm.runInContext('var LKPD_MODULES=[];' + baca('js/lkpd.js').split('\n').find((l) => l.startsWith('var LKPD_DEFAULT_MODULES=')), c);
vm.runInContext(baca('js/lkpd-kode.js'), c, { filename: 'js/lkpd-kode.js' });

/* Konteks dibangun dari global lama pada saat dipanggil, jadi perubahan data di tengah uji ikut terbaca kedua sisi. */
const kon = () => ({ alias: c.AKD_LKPD_ALIAS, modulBawaan: c.LKPD_DEFAULT_MODULES, modul: c.LKPD_MODULES, prodi: c.AKD_LKPD_PRODI, cp: c.AKD_LKPD_CP });
const sama = (nama, lama, baru) => cek(nama, j(lama) === j(baru), 'lama ' + j(lama) + ' baru ' + j(baru));

const alias = c.AKD_LKPD_ALIAS;
const modul = c.LKPD_DEFAULT_MODULES;
console.log('Data asli: ' + Object.keys(alias).length + ' alias, ' + modul.length + ' modul bawaan, ' + Object.keys(c.AKD_LKPD_PRODI).length + ' prodi');
cek('data asli tidak kosong', Object.keys(alias).length > 0 && modul.length > 0);

const ID = new Set(['', 'X-1', 'LKPD-ZZZ-ZZ-99', 'lkpd-ddo-alt-02', ' LKPD-X-06', 'constructor', '__proto__', 'toString', 'LKPD-DDO-ALT-02 ']);
for (const k of Object.keys(alias)) { ID.add(k); ID.add(alias[k]); }
for (const m of modul) { ID.add(m.id); (m.alias || []).forEach((a) => ID.add(a)); }

console.log('1. kodeBaru, kodeLama, kodeSama, kodeUrai (' + ID.size + ' id + nilai bukan teks)');
for (const id of [...ID, null, undefined, 0, 12, false, true]) {
  sama('kodeBaru ' + j(id), c.lkKodeBaru(id), K.kodeBaru(kon(), id));
  sama('kodeLama ' + j(id), c.lkKodeLama(id), K.kodeLama(kon(), id));
  sama('kodeUrai ' + j(id), c.lkKodeParse(id), K.kodeUrai(id));
}
const pasang = [['LKPD-X-06', 'LKPD-DDO-ALT-02'], ['LKPD-DDO-ALT-02', 'LKPD-DDO-ALT-02'], ['LKPD-X-06', 'LKPD-X-05'], ['', ''], [null, undefined], ['A', 'A']];
for (const [a, b] of pasang) cek('kodeSama ' + j([a, b]), c.lkKodeSama(a, b) === K.kodeSama(kon(), a, b));
for (const s of ['LKPD-TSM-PMT-03', 'LKPD-DDO-K3-01', 'LKPD-TSM-ABCDE-01', 'LKPD-TSM-A-01', 'LKPD-TS-PMT-01', 'LKPD-TSM-PMT-1', 'LKPD-TSM-PMT-001', 'LKPD-X-06']) sama('kodeUrai ' + s, c.lkKodeParse(s), K.kodeUrai(s));
cek('kodeUrai mengurai prodi, cp, nn', j(K.kodeUrai('LKPD-TSM-PMT-03')) === j({ prodi: 'TSM', cp: 'PMT', nn: '03' }));

console.log('2. Nama dan daftar prodi/CP (data asli, lalu tanpa data)');
for (const keadaan of ['asli', 'kosong']) {
  if (keadaan === 'kosong') { c.AKD_LKPD_PRODI = null; c.AKD_LKPD_CP = undefined; }
  const P = keadaan === 'asli' ? Object.keys(c.AKD_LKPD_PRODI) : [];
  sama('daftarProdi (' + keadaan + ')', c.lkKodeProdiList(), K.daftarProdi(kon()));
  for (const p of [...P, 'TKR', 'XXX', '']) {
    sama('namaProdi ' + p + ' (' + keadaan + ')', c.lkKodeProdiNama(p), K.namaProdi(kon(), p));
    sama('daftarCp ' + p + ' (' + keadaan + ')', c.lkKodeCpList(p), K.daftarCp(kon(), p));
    const cps = keadaan === 'asli' && c.AKD_LKPD_CP[p] ? Object.keys(c.AKD_LKPD_CP[p]) : [];
    for (const cp of [...cps, 'ZZZ', '']) sama('namaCp ' + p + '/' + cp + ' (' + keadaan + ')', c.lkKodeCpNama(p, cp), K.namaCp(kon(), p, cp));
  }
}
const asli = baca('js/akademik-data.js');
vm.runInContext(asli.split('\n').filter((l) => /^var AKD_LKPD_(PRODI|CP)=/.test(l)).join('\n'), c);
cek('data prodi dan CP dikembalikan', Object.keys(c.AKD_LKPD_PRODI).length > 0 && Object.keys(c.AKD_LKPD_CP).length > 0);

console.log('3. kodeBerikut');
for (const p of Object.keys(c.AKD_LKPD_CP)) for (const cp of [...Object.keys(c.AKD_LKPD_CP[p]), 'ZZZ']) sama('kodeBerikut ' + p + '-' + cp, c.lkKodeBerikut(p, cp), K.kodeBerikut(kon(), p, cp));
sama('kodeBerikut prodi tidak dikenal', c.lkKodeBerikut('XXX', 'YY'), K.kodeBerikut(kon(), 'XXX', 'YY'));
{
  /* modul terkelola ikut dihitung; angka 09 -> 10; nomor bukan angka diabaikan */
  const asal = c.LKPD_MODULES;
  c.LKPD_MODULES = asal.concat([{ id: 'LKPD-TSM-PMT-09' }, { id: 'LKPD-TSM-PMT-ab' }, { id: 'LKPD-TSM-PMT-3' }, { id: null }, { id: 'LKPD-TKR-ENG-01' }]);
  sama('kodeBerikut dengan modul terkelola', c.lkKodeBerikut('TSM', 'PMT'), K.kodeBerikut(kon(), 'TSM', 'PMT'));
  cek('kodeBerikut 09 menjadi 10', K.kodeBerikut(kon(), 'TSM', 'PMT') === 'LKPD-TSM-PMT-10', K.kodeBerikut(kon(), 'TSM', 'PMT'));
  sama('kodeBerikut TKR-ENG', c.lkKodeBerikut('TKR', 'ENG'), K.kodeBerikut(kon(), 'TKR', 'ENG'));
  c.LKPD_MODULES = asal;
}

console.log('4. Alias dari modul (bukan dari peta) dan peta kosong');
{
  const m0 = c.LKPD_DEFAULT_MODULES, a0 = c.AKD_LKPD_ALIAS;
  c.LKPD_DEFAULT_MODULES = [{ id: 'LKPD-TSM-PMT-05', alias: ['LKPD-XI-17', 'LKPD-XI-17b'] }, { id: 'LKPD-TSM-PMT-06', alias: [] }, { id: 'LKPD-TSM-PMT-07' }, { id: 'LKPD-TSM-PMT-08', alias: 'LKPD-XI-20' }];
  c.AKD_LKPD_ALIAS = { 'LKPD-X-99': 'LKPD-DDO-ALT-99' };
  for (const id of ['LKPD-XI-17', 'LKPD-XI-17b', 'LKPD-TSM-PMT-05', 'LKPD-TSM-PMT-06', 'LKPD-TSM-PMT-07', 'LKPD-XI-20', 'LKPD-X-99', 'LKPD-DDO-ALT-99', 'tidak-ada']) {
    sama('kodeBaru (alias modul) ' + id, c.lkKodeBaru(id), K.kodeBaru(kon(), id));
    sama('kodeLama (alias modul) ' + id, c.lkKodeLama(id), K.kodeLama(kon(), id));
  }
  cek('kodeLama dari alias modul pertama', K.kodeLama(kon(), 'LKPD-TSM-PMT-05') === 'LKPD-XI-17');
  c.AKD_LKPD_ALIAS = null; c.LKPD_DEFAULT_MODULES = null;
  for (const id of ['LKPD-X-06', 'LKPD-DDO-ALT-02', '']) { sama('kodeBaru (tanpa data) ' + id, c.lkKodeBaru(id), K.kodeBaru(kon(), id)); sama('kodeLama (tanpa data) ' + id, c.lkKodeLama(id), K.kodeLama(kon(), id)); }
  c.LKPD_DEFAULT_MODULES = m0; c.AKD_LKPD_ALIAS = a0;
}

console.log('5. normalisasiKode (data lama dibaca sebagai kode baru, diubah di tempat)');
{
  const data = () => ({
    lkpd: [{ id: 'h1', moduleId: 'LKPD-X-06' }, { id: 'h2', moduleId: 'LKPD-DDO-ALT-02' }, null, { id: 'h3' }, { id: 'h4', moduleId: 'tidak-ada' }],
    lkpdBukti: [{ id: 'b1', moduleId: 'LKPD-X-05' }, undefined],
    lkpdModules: [{ id: 'LKPD-X-06', moduleId: 'LKPD-X-06' }, { id: 'LKPD-DDO-ALT-02' }, { id: '' }, { id: 'LKPD-XI-17' }],
  });
  const a = data(), b = data();
  c.S.lkpd = a.lkpd; c.S.lkpdBukti = a.lkpdBukti; c.S.lkpdModules = a.lkpdModules;
  c.lkKodeNormalisasi();
  const n = K.normalisasiKode(kon(), b);
  sama('hasil normalisasi sama', { lkpd: a.lkpd, lkpdBukti: a.lkpdBukti, lkpdModules: a.lkpdModules }, b);
  const awal = data();
  const beda = (x, y) => ['lkpd', 'lkpdBukti', 'lkpdModules'].reduce((t, k) => t + x[k].reduce((u, o, i) => u + (o && (o.id !== y[k][i].id) ? 1 : 0) + (o && (o.moduleId !== y[k][i].moduleId) ? 1 : 0), 0), 0);
  cek('jumlah id yang diganti sama dengan selisih data awal dan akhir', n === beda(b, awal) && n === 5 && b.lkpdModules[3].id === 'LKPD-TSM-PMT-02', n + ' vs ' + beda(b, awal));
  cek('modul bawaan X-06 dan X-05 menjadi kode baru di semua koleksi', b.lkpd[0].moduleId === 'LKPD-DDO-ALT-02' && b.lkpdBukti[0].moduleId === 'LKPD-DDO-ALT-01' && b.lkpdModules[0].id === 'LKPD-DDO-ALT-02' && b.lkpdModules[0].moduleId === 'LKPD-DDO-ALT-02', j(b));
  cek('data tanpa perubahan tidak dihitung', K.normalisasiKode(kon(), b) === 0);
  cek('daftar kosong atau hilang tidak membuat galat', K.normalisasiKode(kon(), {}) === 0 && K.normalisasiKode(kon(), { lkpd: [] }) === 0);
}

console.log('\n' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
