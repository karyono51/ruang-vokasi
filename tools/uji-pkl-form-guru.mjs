// Pilihan form PKL untuk guru hanya memuat bimbingannya
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/pkl.js', import.meta.url), 'utf8');
const potong = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const D = { tempat: [{ id: 't1', nama: 'A' }, { id: 't2', nama: 'B' }], nilai: [], kunjungan: [], tugas: [{ id: 'x', sid: 's1', tempatId: 't1', guruId: 'g1', status: 'aktif' }, { id: 'y', sid: 's2', tempatId: 't2', guruId: 'g2', status: 'aktif' }] };
let guru = true;
const c = { S: { user: { id: 'g1' } }, pkList: (k) => D[k], pkHanyaBimbingan: () => guru, pkO: (v, l) => ({ v, l }), pkG: (g, o) => ({ g, o }), pkUrutNama: () => 0, pkPeserta: () => true,
  pkSiswaAll: () => [{ id: 's1', nama: 'Ani' }, { id: 's2', nama: 'Budi' }, { id: 's3', nama: 'Cici' }], pkGuruAll: () => [{ id: 'g1', nama: 'G1' }, { id: 'g2', nama: 'G2' }],
  pkTempatNama: (id) => id, pkTugasSiswa: (s) => D.tugas.find((t) => t.sid === s), pkKunjunganAkhir: () => null, pkHariSejak: () => 0, pkToday: () => '2026-12-18', pkSedangJalan: () => true, pkPksStatus: () => [''], pkUser: () => null,
  pkTempatSaya: () => (guru ? [D.tempat[0]] : null), pkSidSaya: () => (guru ? { s1: 1 } : null) };
vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
vm.runInContext(potong('function pkAktifTugas', 'var PK_NEGERI'), c);
const isi = (L) => L.flatMap((x) => (x.o ? x.o : [x])).map((x) => x.v).filter(Boolean).join();
assert.strictEqual(isi(c.pkOptSiswa('nilai', {})), 's1');
assert.strictEqual(isi(c.pkOptSiswa('tugas', {})), 's3,s1');
assert.strictEqual(isi(c.pkOptTempat('kunjungan', {})), 't1');
assert.strictEqual(isi(c.pkOptTempat('tugas', {})), 't1,t2');
assert.strictEqual(isi(c.pkOptGuru({})), 'g1');
assert.strictEqual(isi(c.pkOptGuru({ guruId: 'g2' })), 'g1,g2'); // catatan lama tetap terbaca
guru = false;
assert.strictEqual(isi(c.pkOptGuru({})), 'g1,g2');
assert.strictEqual(isi(c.pkOptTempat('kunjungan', {})), 't1,t2');
assert.strictEqual(isi(c.pkOptSiswa('nilai', {})).split(',').length, 3);
console.log('uji pilihan form PKL guru: lolos');

// Penempatan hanya Admin dan Wakasek Hubin
let peran = 'guru'; const r = { actRole: () => peran }; vm.createContext(r);
vm.runInContext(potong('function pkBolehTempatkan', 'function pkHanyaBimbingan'), r);
for (const [p, boleh] of [['admin', true], ['hubin', true], ['guru', false], ['kepsek', false], ['siswa', false]]) { peran = p; assert.strictEqual(r.pkBolehTempatkan(), boleh, p); }
console.log('uji hak penempatan: lolos');
