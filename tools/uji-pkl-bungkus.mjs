// Arsip dan koreksi absen dipasang dengan membungkus global pkList (arsip-absen.js, pkl.js). Bundel TypeScript wajib memakai bungkusnya.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const D = { tugas: [{ id: 'g', sid: 's1', tempatId: 't', status: 'aktif', mulai: '2020-01-06', selesai: '2020-01-10' }], tempat: [{ id: 't', nama: 'A' }], absen: [], nilai: [], jurnal: [], koreksi: [] };
const c = { PK: { D: new Proxy(D, { get: (o, k) => o[k] || [] }), flt: {} }, S: { user: { id: 'x' }, users: [] }, console, ymd: () => '2020-01-10' };
c.globalThis = c; vm.createContext(c);
vm.runInContext(baca('pkl-inti.js') + '\n' + baca('pkl-layar-react.js'), c);
const asal = c.pkList;
c.pkOk = () => true;
c.pkList = (k) => k === 'absen' ? asal(k).concat([{ id: 'arsip1', sid: 's1', tanggal: '2020-01-06', tipe: 'masuk', ts: 1 }]) : asal(k);
assert.strictEqual(c.pkRekap('s1').hadir, 1, 'rekap harus menghitung absen dari arsip/koreksi');
console.log('OK bungkus pkList dipakai bundel');
