/* Pembanding data koordinat, absen bulanan, dan tab Absensi: pkl.js baru (+ PklInti.absenTab) lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = pklSemua();
const fungsi = (n) => { const a = js.indexOf('function ' + n + '('); assert(a >= 0, n); return js.slice(a, js.indexOf('\n}\n', a) + 3); };
const baru = ['pkKoordData', 'pkBulananData', 'pkTabAbsenData'].map(fungsi).join(''), lama = baca('./_pkl-bulanan-lama.js');
let biji = 5;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const banyak = (f) => Array.from({ length: acak([0, 1, 3, 8]) }, f);
const rec = () => ({ id: acak(['1', '2']), sid: acak(['a', 'b', 'c']), nama: acak(['Ani', 'budi', 'Édi', '']), tipe: acak(['masuk', 'izin', 'sakit', 'pulang']), lokasi: acak(['ya', 'tidak', '']),
  tanggal: acak(['2026-12-01', '2026-12-02']), jam: acak(['07:00', '08:00', undefined]), uji: acak([0, 0, 1]), status: acak(['aktif', 'selesai', 'dibatalkan']), guruId: acak(['g', 'h']),
  tempatId: acak(['t', 'u']), mulai: acak(['', '2026-12-02']), selesai: acak(['', '2026-12-01']), kelas: 'XII', koord: acak([0, 1]) });
const N = 3000;
for (let n = 0; n < N; n++) {
  const D = { absen: banyak(rec), tugas: banyak(rec) }, L = banyak(rec), ft = acak(['', '2026-12-02']), sy = acak([null, ['t']]), lihat = !!acak([0, 1]), flt = acak([{}, { tempat: { koord: 'belum' } }]);
  const hasil = (kode) => {
    const c = { PK: { ft, flt }, S: { user: { id: 'g' } }, pkToday: () => '2026-12-01', pkTempatSaya: () => sy, pkList: (k) => D[k].slice(), pkListSaya: (k) => D[k].slice(), akunTampilNama: (x) => x !== '',
      pkNm: (g) => g.nama, pkKl: (g) => g.kelas, pkTempatNama: (id) => 'T' + id, pkHariTempat: (id) => (id === 't' ? '12345|2026-12-02,x' : '123456'), pkTempatBerkoordinat: (t) => !!t.koord, isLihat: () => lihat,
      pkSaring: (t, A) => ({ list: A.slice(0, 5), aktif: 1 }), pkContohTersembunyi: (x) => x.id === '2', pkMasukKerja: (d, h) => h !== '123456' || d === '2026-12-01',
      pkUjiData: () => null, pkKoreksiData: () => null, pkAlpaData: () => undefined, pkTombolEkspor: () => [], pkKotakSaring: () => null, pkAbsenData: () => null };
    vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c);
    return JSON.stringify([c.pkKoordData(L), c.pkBulananData(), c.pkTabAbsenData(), c.PK._absen]);
  };
  assert.strictEqual(hasil(baru), hasil(lama), 'beda pada keadaan ' + n);
}
console.log('absen dan koordinat PKL: ' + N + ' keadaan sama dengan kode lama');
