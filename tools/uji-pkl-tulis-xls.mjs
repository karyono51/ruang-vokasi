/* Pembanding ekspor tempat PKL ke Excel: versi baru lawan salinan beku JS lama. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
import { layar } from './_layar.mjs';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LAMA = "function pkxTulis(wb,nama){\n var ws=XLSX.utils.aoa_to_sheet(wb.data);ws['!cols']=wb.lebar;\n var ps=XLSX.utils.aoa_to_sheet(pkxPetunjuk());ps['!cols']=[{wch:30},{wch:110}];\n var bk=XLSX.utils.book_new();XLSX.utils.book_append_sheet(bk,ws,'Tempat PKL');XLSX.utils.book_append_sheet(bk,ps,'Petunjuk');\n XLSX.writeFile(bk,nama);\n}\nfunction pkxEkspor(){\n if(!needX())return;\n var T=pkList('tempat').slice().sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')});\n if(!T.length){toast('Belum ada tempat PKL untuk diekspor. Pakai Template untuk mengisi data awal.');return}\n var data=[pkxJudul().concat(PKX_INFO)].concat(T.map(function(t){\n  var k=pkKunjunganAkhir(t.id);\n  return pkxBaris(t).concat([pkTerisi(t.id,''),pkPksStatus(t)[1],k?k.tanggal:'']);\n }));\n pkxTulis({data:data,lebar:pkxLebar(true)},'tempat-pkl-'+(typeof schKode==='function'&&schKode()||'semua').toLowerCase()+'-'+pkToday()+'.xlsx');\n}\nfunction pkxTemplate(){\n if(!needX())return;\n var contoh=PklInti.xls.contoh();\n pkxTulis({data:[pkxJudul(),contoh],lebar:pkxLebar(false)},'Template_Impor_Tempat_PKL.xlsx');\n}\n\n";
const js = layar(), i = js.indexOf('function pkxTulis('), j = js.indexOf('function pasangExcelTempat(');
function jalan(kode, T, sch) {
  const log = [];
  const c = { needX: () => true, pkList: () => T, toast: (s) => log.push(s), PKX_INFO: ['Terisi', 'PKS', 'Kunjungan'], pkxJudul: () => ['Nama'], pkxBaris: (t) => [t.nama], pkxPetunjuk: () => [['p']], pkxLebar: (x) => [x],
    pkKunjunganAkhir: (id) => (id === 'a' ? { tanggal: 't' } : null), pkTerisi: () => 1, pkPksStatus: () => ['ok', 'Berlaku'], pkToday: () => '2026-12-23',
    PklInti: null, XLSX: { utils: { aoa_to_sheet: (d) => ({ d }), book_new: () => ({ s: [] }), book_append_sheet: (b, w, n) => b.s.push([n, w]) }, writeFile: (b, n) => log.push(b, n) } };
  if (sch !== undefined) c.schKode = () => sch;
  vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js'), c); vm.runInContext(kode, c); c.pkxEkspor();
  return JSON.stringify(log);
}
let n = 0;
for (const T of [[], [{ id: 'a', nama: 'Z' }, { id: 'b', nama: 'A' }]]) for (const sch of [undefined, '', 'DF']) { assert.strictEqual(jalan(js.slice(i, j), T, sch), jalan(LAMA, T, sch)); n++; }
console.log('OK', n, 'keadaan ekspor tempat sama');
