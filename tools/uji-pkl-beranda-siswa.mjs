/* Pembanding Beranda PKL siswa: pkl-beranda.js baru (+ PklInti.beranda) lawan salinan beku JS lama, data acak berbiji tetap. */
import sumber from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = sumber('beranda');
const a = js.indexOf('function pkbSiswaData('); assert(a >= 0);
const baru = js.slice(a, js.indexOf('\n}\n', a) + 3), lama = baca('./_pkl-beranda-siswa-lama.js');
let biji = 41;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const banyak = () => Array.from({ length: acak([0, 1, 4, 14]) }, () => ({ id: acak(['1', '2']), sid: acak(['me', 'x']), ts: acak([undefined, 0, 1, 5, 9]), tanggal: acak(['', '2026-11-01', '2026-12-01']),
  cat: acak(['', 'c']), diberi: acak(['', 'Pak']), judul: acak(['', 'J']), isi: acak(['', 'i']), dariNama: acak(['', 'Bu']), penting: acak([0, 1]) }));
const N = 2000;
for (let n = 0; n < N; n++) {
  const P = banyak(), J = banyak(), tg = acak([null, { tempatId: 't' }]), tp = acak([null, { nama: 'B' }, { nama: '' }]), dibaca = acak([0, 3]), ada = !!acak([0, 1]);
  const hasil = (kode) => {
    const c = { S: { user: { id: 'me' } }, pkTugasSiswa: () => tg, pkById: () => tp, pkbPesanSaya: () => P.map((x) => ({ ...x })), pkbBaca: () => dibaca, pkList: () => J.map((x) => ({ ...x })),
      pkToday: () => '2026-12-01', pkbTgl: (s) => (s ? 'tgl ' + s : '') };
    if (ada) { c.pkmgNomor = () => 3; c.pkmgSenin = (d) => d; }
    vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c);
    return JSON.stringify(c.pkbSiswaData());
  };
  assert.strictEqual(hasil(baru), hasil(lama), 'beda pada keadaan ' + n);
}
console.log('beranda PKL siswa: ' + N + ' keadaan sama dengan kode lama');
