/* Pembanding tombol ekspor dan kotak saringan PKL: JS baru (+ PklInti.tombol) lawan salinan beku JS lama, semua kombinasi. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
import { layar } from './_layar.mjs';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const fungsi = (file, n) => { const js = file === 'pkl-layar-react.js' ? layar() : baca('../js/' + file), a = js.indexOf('function ' + n + '('), s = js.slice(a); assert(a >= 0, n); return s.slice(0, s.indexOf('\n}\n') + 3); };
const baru = fungsi('pkl-layar-react.js', 'pkoTombol') + fungsi('pkl-layar-react.js', 'pkxLihat') + fungsi('pkl-layar-react.js', 'pkxTombol') + fungsi('pkl-layar-react.js', 'pkKotakSaring');
const lama = baca('./_pkl-tombol-lama.js');
const AKSI = [[], ['imp'], ['tpl', 'xls'], ['xls', 'pdf'], ['imp', 'tpl', 'xls', 'pdf']];
let n = 0;
for (const tab of ['tugas', 'nilai', 'rekap', 'x']) for (const aksi of AKSI) for (const kepsek of [false, true]) for (const boleh of [false, true]) for (const aktif of [0, 2]) {
  const hasil = (kode) => {
    const c = { PKO_AKSI: { [tab]: aksi }, PKO_PDFLABEL: { nilai: 'PDF rekap nilai' }, pkoKepsek: () => kepsek, pkBolehTempatkan: () => boleh, isLihat: () => kepsek,
      PK: aktif ? { sar: { [tab]: [{ k: 1 }] }, sarBuka: { [tab]: 1 } } : {}, PK_SATUAN: { nilai: 'nilai' } };
    vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c);
    return JSON.stringify([c.pkoTombol(tab), c.pkxTombol(), c.pkKotakSaring(tab, { aktif, list: [1] }, 3)]);
  };
  assert.strictEqual(hasil(baru), hasil(lama), [tab, aksi, kepsek, boleh, aktif].join(' ')); n++;
}
console.log('tombol PKL: ' + n + ' kombinasi sama dengan kode lama');
