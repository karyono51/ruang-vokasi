// Uji hari kerja per bengkel dan pengingat jurnal
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/pkl.js', import.meta.url), 'utf8');
const inti = fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8');
const potong = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const D = { absen: [], jurnal: [] };
const g = { id: 'g', sid: 's', tempatId: 't', status: 'aktif', mulai: '2027-01-04', selesai: '2027-03-31' };
let hari = '123456', kini = '2027-01-09'; // Sabtu
const c = { pkById: () => ({ hari, jam: '08.00-17.00' }), pkList: k => D[k], pkToday: () => kini, pkTugasSiswa: () => g, ymd: t => new Date(t).toLocaleDateString('sv') };
vm.createContext(c);
vm.runInContext(inti + '\n' + potong('var PK_HARI', 'function pkRekap(') + potong('function pkJamPulang', 'function pkIngatHtml') + potong('function pkIcs', 'function pkKalender'), c);
assert.strictEqual(c.pkHariKerja('2027-01-04', '2027-01-10', '123456'), 6);
assert.strictEqual(c.pkHariKerja('2027-01-04', '2027-01-10'), 5);
assert.strictEqual(c.pkPerluJurnal('s'), null, 'belum absen masuk: jurnal belum dibuka, jadi tidak diingatkan');
hari = '12345'; assert.strictEqual(c.pkPerluJurnal('s'), null);
D.absen = [{ sid: 's', tanggal: kini, tipe: 'masuk' }]; assert.ok(c.pkPerluJurnal('s'), 'masuk di hari libur tetap diingatkan');
D.jurnal = [{ sid: 's', tanggal: kini }]; assert.strictEqual(c.pkPerluJurnal('s'), null);
assert.strictEqual(c.pkJamPulang({ jam: '08.00-17.00' }), '17:00');
assert.match(c.pkIcs(g, { jam: '' }, '12345'), /DTSTART:20270111T160000[\s\S]*BYDAY=MO,TU,WE,TH,FR;UNTIL=20270331T235959/);
console.log('uji hari kerja dan pengingat jurnal: lolos');
