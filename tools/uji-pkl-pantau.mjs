/* Pembanding status harian: pantau.ts lawan salinan beku JS lama. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
let kerja;
const c = { pkMasukKerja: () => kerja };
vm.createContext(c); vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8') + '\n' + "function lama(g,tgl,A,hr){\n if(g.mulai&&tgl<g.mulai)return ['Belum mulai','plain'];\n if(g.selesai&&tgl>g.selesai)return ['Selesai','plain'];\n var ada=function(t){return A.some(function(x){return x.tipe===t})};\n if(ada('izin'))return ['Izin','warn'];\n if(ada('sakit'))return ['Sakit','warn'];\n if(ada('masuk'))return ['Hadir','ok'];\n return pkMasukKerja(tgl,hr)?['Belum absen','warn']:['Libur','plain'];\n}\n", c);
let n = 0;
for (const g of [{}, { mulai: '2026-12-30' }, { selesai: '2026-12-01' }, { mulai: '2026-12-01', selesai: '2026-12-31' }])
for (const t of [[], ['masuk'], ['izin'], ['sakit'], ['masuk', 'izin'], ['sakit', 'izin'], ['pulang']])
for (const k of [true, false]) {
  kerja = k;
  assert.strictEqual(JSON.stringify(c.PklInti.statusHari(g, '2026-12-23', t, () => k)), JSON.stringify(c.lama(g, '2026-12-23', t.map((tipe) => ({ tipe }))))); n++;
}
console.log('OK', n, 'keadaan status harian sama');
