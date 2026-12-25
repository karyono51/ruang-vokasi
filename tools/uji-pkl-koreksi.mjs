// Uji libur, koreksi absen guru, dan shift malam
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = pklSemua();
const potong = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const D = { absen: [] };
const c = { pkById: () => ({ hari: '12345', libur: '2027-02-10' }), pkSet: () => ({ libur: '2027-01-01 Tahun Baru\n2027-03-08 2027-03-09' }),
  ymd: t => new Date(t).toLocaleDateString('sv'), pkList: k => D[k], pkToday: () => '2027-01-06' };
vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
vm.runInContext(potong('var PK_HARI', 'function pkRekap(') + potong('function pkMasukMalam', 'function pkAbsenBuka') + potong('function pkTerapkanKoreksi', '/* Pengingat, koreksi, dan foto absen:'), c);
const j = c.pkHariTempat('t');
assert.strictEqual(c.pkMasukKerja('2027-01-01', j), false);
assert.strictEqual(c.pkHariKerja('2027-03-08', '2027-03-12', j), 3);
assert.strictEqual(c.pkMasukKerja('2027-02-10', j), false);
const A = [{ id: 'a', sid: 's', tanggal: 'd', tipe: 'masuk' }, { id: 'b', sid: 's', tanggal: 'e', tipe: 'masuk' }];
const R = c.pkTerapkanKoreksi(A, [{ id: 'k', sid: 's', tanggal: 'd', tipe: 'sakit' }, { id: 'l', sid: 's', tanggal: 'e', tipe: 'alpa' }]);
assert.strictEqual(R.map(x => x.id + x.tipe).join(), 'ksakit');
D.absen = [{ sid: 's', tanggal: '2027-01-05', tipe: 'masuk', ts: Date.now() - 8 * 3600000 }];
assert.strictEqual(c.pkMasukMalam('s').tanggal, '2027-01-05');
D.absen[0].ts = Date.now() - 20 * 3600000; assert.strictEqual(c.pkMasukMalam('s'), null);
console.log('uji libur, koreksi, shift malam: lolos');
