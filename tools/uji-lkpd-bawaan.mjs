/* LKPD bawaan tampil di daftar admin dan siswa, tidak di daftar guru/staf lain (v229); buatan/salinan tidak terpengaruh. */
import fs from 'node:fs';
import vm from 'node:vm';
const baca = (f) => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const ambil = (f, nama) => baca(f).split('\n').filter((l) => l.startsWith('function ' + nama + '(')).join('\n');
const ctx = vm.createContext({});
vm.runInContext(`var LKPD_DEFAULT_MODULES=[{id:'B1',kelas:'X',status:'published'}],LKPD_MODULES=LKPD_DEFAULT_MODULES.concat([{id:'S1',kelas:'X',status:'published'}]);
var S={user:{id:'u'}},peran='admin';function actRole(){return peran}function schAkunOk(){return true}function lkRefreshModules(){}`, ctx);
vm.runInContext(ambil('lkpd.js', 'lkBuiltin') + '\n' + ambil('lkpd.js', 'lkTampil'), ctx);
vm.runInContext(baca('lkpd-kelas.js').match(/function lkcNum[\s\S]*?\n}\nfunction lkcRecs/)[0].replace(/\nfunction lkcRecs$/, ''), ctx);
let gagal = 0;
for (const [peran, staf, harap] of [['admin', true, 'B1,S1'], ['guru', true, 'S1'], ['siswa', false, 'B1,S1'], ['proktor', false, 'S1']]) {
  const ada = vm.runInContext(`peran='${peran}';lkcModules('X',${staf}).map(m=>m.id).sort().join()`, ctx);
  console.log((ada === harap ? 'ok    ' : 'GAGAL ') + peran + ': ' + ada);
  if (ada !== harap) gagal++;
}
/* Daftar kosong untuk guru: editor LKPD baru tetap terbuka. */
vm.runInContext(`peran='guru';function isStaff(){return true}function lkEditorView(){return 'EDITOR'}var LK={tab:'editor',detail:null,module:''};LKPD_MODULES=LKPD_DEFAULT_MODULES.slice()`, ctx);
vm.runInContext(baca('lkpd.js').match(/\nfunction viewLKPD\(\)[\s\S]*?\n}(?=\n)|\nfunction viewLKPD\(\)[\s\S]*?(?=\n(?:function|var|document|\/\*))/)[0], ctx);
const h = vm.runInContext('viewLKPD()', ctx);
console.log((h === 'EDITOR' ? 'ok    ' : 'GAGAL ') + 'guru tanpa LKPD tampil tetap bisa membuat LKPD');
if (h !== 'EDITOR') gagal++;
process.exit(gagal ? 1 : 0);
