/* Jurnal akun contoh: tersembunyi dari guru, tampil di admin bersaklar, siswa tetap melihat miliknya. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/pkl.js', import.meta.url), 'utf8');
const i = src.indexOf('function pkListSaya(');
let staf, tampil;
const c = { isStaff: () => staf, akunTampilNama: (n) => n !== 'Contoh' || tampil, pkHanyaBimbingan: () => false,
  pkList: () => [{ nama: 'Contoh' }, { nama: 'Asli' }] };
vm.createContext(c); vm.runInContext(src.slice(i, src.indexOf('\n}\n', i) + 3), c);
for (const [s, t, n] of [[true, false, 1], [true, true, 2], [false, false, 2]]) {
  staf = s; tampil = t; assert.strictEqual(c.pkListSaya('jurnal').length, n);
}
console.log('OK jurnal contoh');
