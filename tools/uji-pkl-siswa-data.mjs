/* Pembanding ringkasan dan layar PKL siswa: pkl.js baru (+ PklInti.siswaData) lawan salinan beku JS lama, data acak berbiji tetap. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = pklSemua();
const fungsi = (n) => { const a = js.indexOf('function ' + n + '(){'); assert(a >= 0, n); return js.slice(a, js.indexOf('\n}\n', a) + 3); };
const baru = ['pkRingkasData', 'pkSiswaData'].map(fungsi).join(''), lama = baca('./_pkl-siswa-lama.js');
let biji = 23;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const banyak = () => Array.from({ length: acak([0, 1, 3, 20]) }, () => ({ id: acak(['t', 'u']), sid: acak(['me', 'x']), tempatId: acak(['t', 'u', '']), tanggal: acak(['2026-11-01', '2026-12-01', '']),
  ts: acak([1, 5e8, 9e8]), jam: acak(['07:00', '']), tipe: acak(['masuk', 'izin', 'lain']), uji: acak([0, 0, 1]), lokasi: acak(['ya', 'tidak', '']), jarak: acak([null, 0, 30]), status: acak(['aktif', 'selesai']),
  verif: acak(['', 'guru', 'keduanya', 'z']), r: acak([0, 1]), foto: acak(['', 'f']), fotoAda: acak([0, 1]), cat: acak(['', 'c']), nama: acak(['', 'n']), unit: 'u', uraian: acak(['', 'r']), kendala: '',
  mulai: acak(['', '2026-11-15']), selesai: acak(['', '2026-11-20']), guruId: acak(['', 'g']) }));
const N = 3000;
for (let n = 0; n < N; n++) {
  const D = { tempat: banyak(), tugas: banyak(), absen: banyak(), jurnal: banyak(), nilai: banyak() }, tg = acak([null, D.tugas[0]]), tp = acak([null, { nama: 'B', hari: acak(['', '123456']) }]);
  const bim = !!acak([0, 1]), kunci = acak(['', 'terkunci']), buka = acak([[], [1]]), tolak = acak(['', 'tidak boleh']);
  const hasil = (kode) => {
    const salin = (k) => D[k].map((x) => ({ ...x }));
    const c = { Date: { now: () => 1e9 }, S: { user: { id: 'me' } }, pkToday: () => '2026-12-01', pkList: salin, pkListSaya: salin, pkContohTersembunyi: (x) => x.id === 'u', pkHanyaBimbingan: () => bim,
      pkSiswaAll: () => [{ id: 'me' }, { id: 'y' }], pkPeserta: () => true, pkTugasSiswa: () => tg, pkKunjunganAkhir: (id) => (id === 't' ? { tanggal: '40' } : null), pkHariSejak: (t) => +t,
      pkSedangJalan: (g) => g.status === 'aktif', pkMasukKerja: (t, h) => h === 't', pkHariTempat: (id) => id, pkById: () => tp, pkUser: () => null, svg: () => '', ICO: {}, pkSet: () => ({}),
      PK_HARI: [['12345', 'a'], ['123456', 'b']], PK_TIPE: { masuk: 'Masuk', izin: 'Izin' }, pkPeriodeTeks: () => 'p', pkRekap: () => ({ hadir: 1, izin: 2, sakit: 3, alpa: 4 }), pkAlpa: () => [],
      pkAbsenKunci: () => ({ mulai: kunci }), pkAbsenTerbuka: () => buka, pkBolehJurnal: () => tolak, pkFotoSrc: (o) => o.foto };
    vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c);
    return JSON.stringify([c.pkRingkasData(), c.pkSiswaData()]);
  };
  assert.strictEqual(hasil(baru), hasil(lama), 'beda pada keadaan ' + n);
}
console.log('ringkasan dan layar siswa PKL: ' + N + ' keadaan sama dengan kode lama');
