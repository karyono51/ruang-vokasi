/* Pembanding aturan jurnal: jurnal.ts (lewat js/pkl-inti.js) lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LAMA = "function lama(sid,tgl){\n var tg=pkTugasSiswa(sid),t=pkToday();tgl=tgl||t;\n if(!tg)return 'Anda belum ditempatkan di tempat PKL.';\n if(tg.mulai&&tgl<tg.mulai)return 'Jurnal dibuka mulai '+tg.mulai+'.';\n if(tgl===t&&!pkSedangPkl(sid,t)&&!pkMasukMalam(sid))return 'PKL sudah selesai, jurnal baru ditutup.';\n if(pkList('absen').some(function(x){return x.sid===sid&&x.tanggal===tgl&&x.tipe==='masuk'&&!x.uji}))return '';\n if(tgl===t&&pkMasukMalam(sid))return '';\n return 'Tulis jurnal dibuka setelah absen masuk'+(tgl===t?' hari ini':' pada '+tgl)+'.';\n}\n";
const src = pklSemua(), i = src.indexOf('function pkBolehJurnal(');
let k;
const c = { pkTugasSiswa: () => k.tg, pkToday: () => '2026-12-23', pkSedangPkl: () => k.sedang, pkMasukMalam: () => k.malam, pkList: () => k.absen };
vm.createContext(c); vm.runInContext([baca('../js/pkl-inti.js'), src.slice(i, src.indexOf('\n}\n', i) + 3), LAMA].join('\n'), c);
let n = 0;
for (const tg of [null, {}, { mulai: '2026-12-01' }, { mulai: '2026-12-30' }])
for (const sedang of [true, false]) for (const malam of [true, false])
for (const tgl of [undefined, '2026-12-23', '2026-12-10'])
for (const absen of [[], [{ sid: 's', tanggal: '2026-12-23', tipe: 'masuk' }], [{ sid: 's', tanggal: '2026-12-10', tipe: 'masuk', uji: 1 }]]) {
  k = { tg, sedang, malam, absen }; assert.strictEqual(c.pkBolehJurnal('s', tgl), c.lama('s', tgl)); n++;
}
console.log('OK', n, 'keadaan aturan jurnal sama');
