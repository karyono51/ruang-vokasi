/* Akun contoh tidak ikut diekspor di tab apa pun, tempat tidak tersaring. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const s = fs.readFileSync(new URL('../js/pkl-io.js', import.meta.url), 'utf8');
const i = s.indexOf('function pkoList('), j = s.indexOf('function pkoListSemua(');
const c = { akunContohByNama: (n) => n === 'Contoh', pkoListSemua: (t) => (t === 'rekap' ? [{ g: { nama: 'Contoh' } }, { g: { nama: 'A' } }] : [{ nama: 'Contoh' }, { nama: 'A' }]) };
vm.createContext(c); vm.runInContext(s.slice(i, j), c);
for (const t of ['absen', 'tugas', 'jurnal', 'nilai', 'cek', 'rekap']) assert.strictEqual(c.pkoList(t).length, 1, t);
assert.strictEqual(c.pkoList('tempat').length, 2);
console.log('OK ekspor tanpa akun contoh');
