/* Nama baris tabel data tidak boleh hilang hanya karena judul kolom barisnya kosong (v230). */
import fs from 'node:fs';
import vm from 'node:vm';
const src = fs.readFileSync(new URL('../js/lkpd-v2-struktur.js', import.meta.url), 'utf8');
const ctx = vm.createContext({});
vm.runInContext("function lksCp(x){return JSON.parse(JSON.stringify(x))}function lkeT(v){return String(v==null?'':v).trim()}" + src.match(/function lksCleanT[\s\S]*?\n}/)[0], ctx);
const f = (labelBaris, baris) => ctx.lksCleanT({ k: 1, judul: 'T', dec: 2, labelBaris, baris, kol: [] }).labelBaris;
let gagal = 0;
for (const [nama, hasil, harap] of [['bernama tanpa label', f('', ['Poros']), 'Bagian'], ['label guru dipakai', f('Komponen', ['Poros']), 'Komponen'], ['tanpa nama baris', f('', ['']), '']]) {
  console.log((hasil === harap ? 'ok    ' : 'GAGAL ') + nama); if (hasil !== harap) gagal++;
}
process.exit(gagal ? 1 : 0);
