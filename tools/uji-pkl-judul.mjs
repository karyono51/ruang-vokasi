/* Pembanding judul dan pesan kosong tab PKL: pkl.js baru (+ PklInti.judul) lawan salinan beku JS lama, semua kombinasi. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = pklSemua();
const fungsi = (n) => { const a = js.indexOf('function ' + n + '(){'); assert(a >= 0, n); return js.slice(a, js.indexOf('\n}\n', a) + 3); };
const NAMA = ['pkTabTempatData', 'pkTabTugasData', 'pkTabJurnalData', 'pkTabKunjunganData', 'pkTabNilaiData', 'pkTabCekData', 'pkTabRekapData'];
const isi = (n) => Array.from({ length: n }, (_, i) => ({ id: 'i' + i, sid: 's' + i, nama: 'N' + i, tempatId: 't', tanggal: '2026-01-01' }));
function jalan(kode, total, tampil, aktif, bimbingan) {
  const saring = (tab, L) => ({ list: L.slice(0, tampil), aktif });
  const c = {
    PK: { vis: {} }, pkSaring: saring, pkList: () => isi(total), pkListSaya: () => isi(total), pkRekapBaris: () => isi(total),
    pkTempatSaya: () => (bimbingan ? isi(total) : null), pkHanyaBimbingan: () => bimbingan, pkSiswaAll: () => [], pkPeserta: () => true, pkTugasSiswa: () => null,
    pkTempatNama: () => 't', pkNm: (o) => o.nama, pkBolehTempatkan: () => false, pkTombolEkspor: () => [], pkKotakSaring: () => null, pkKoordData: () => null,
    pkTempatData: () => null, pkTugasData: () => null, pkJurnalData: () => null, pkKunjunganData: () => null, pkNilaiData: () => null, pkCekData: () => null, pkRekapData: () => null, pkBulananData: () => null,
  };
  vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c);
  return NAMA.map((f) => JSON.stringify([c[f](), c.PK]));
}
const lama = baca('./_pkl-judul-lama.js'), baru = NAMA.map(fungsi).join('');
let n = 0;
for (const total of [0, 1, 5, 70]) for (const tampil of [0, 1, total]) for (const aktif of [0, 1, 3]) for (const bim of [false, true]) {
  if (tampil > total) continue;
  const A = jalan(baru, total, tampil, aktif, bim), B = jalan(lama, total, tampil, aktif, bim);
  NAMA.forEach((f, i) => assert.strictEqual(A[i], B[i], 'beda ' + f + ' ' + [total, tampil, aktif, bim])); n++;
}
console.log('judul tab PKL: ' + n + ' kombinasi sama dengan kode lama');
