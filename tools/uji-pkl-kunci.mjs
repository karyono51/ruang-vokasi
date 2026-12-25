/* Pembanding kunci tombol absen: pkl.js baru (+ PklInti.kunci) lawan salinan beku JS lama, data acak berbiji tetap. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = pklSemua();
const a = js.indexOf('function pkAbsenKunci(sid){'); assert(a >= 0);
const muat = (kode) => { const c = {}; vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c); return c; };
const A = muat(js.slice(a, js.indexOf('\n}\n', a) + 3)), B = muat(baca('./_pkl-kunci-lama.js'));
let biji = 53;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const N = 30000;
for (let n = 0; n < N; n++) {
  const L = Array.from({ length: acak([0, 1, 2, 3, 5]) }, () => ({ sid: acak(['me', 'me', 'x']), tanggal: acak(['2026-12-01', '2026-12-02', '2026-11-30']), tipe: acak(['masuk', 'pulang', 'izin', 'sakit']), jam: acak(['', '07:00', undefined]), uji: acak([0, 1]) }));
  const tg = acak([null, { status: 'aktif' }, { status: 'aktif', mulai: '2027-01-01' }, { status: 'aktif', mulai: '2026-01-01' }, { status: 'selesai', mulai: '2027-01-01' }]);
  const mm = acak([null, { tanggal: '2026-12-01' }]), sedang = acak([true, false]);
  const isi = { PK_TIPE: { masuk: 'Masuk', pulang: 'Pulang', izin: 'Izin', sakit: 'Sakit' }, pkToday: () => '2026-12-02', pkTugasSiswa: () => tg, pkMasukMalam: () => mm, pkList: () => L.map((x) => ({ ...x })), pkSedangPkl: () => sedang };
  Object.assign(A, isi); Object.assign(B, isi);
  assert.strictEqual(JSON.stringify(A.pkAbsenKunci('me')), JSON.stringify(B.pkAbsenKunci('me')), 'beda pada keadaan ' + n);
}
console.log('kunci tombol absen: ' + N + ' keadaan sama dengan kode lama');
