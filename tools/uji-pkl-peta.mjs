// Uji penyusun data Peta Pantau PKL: status, cakupan guru, data uji diabaikan
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/pkl.js', import.meta.url), 'utf8');
const blok = src.slice(src.indexOf('function pkPetaData'), src.indexOf('function pkTabPeta'));
const D = { tempat: [{ id: 't1', nama: 'A', lat: '-6.9', lng: '107.6' }, { id: 't2', nama: 'B' }],
  tugas: ['s1', 's2', 's3'].map((sid, i) => ({ sid, tempatId: i < 2 ? 't1' : 't2', status: 'aktif', guruId: i < 2 ? 'g1' : 'g2' })),
  absen: [{ sid: 's1', tanggal: 'd', tipe: 'masuk', lokasi: 'tidak', jam: '07:00' }, { sid: 's2', tanggal: 'd', tipe: 'masuk', uji: 1 }] };
let saya = null;
const c = { pkHariTempat: () => '12345', pkMasukKerja: () => true, PK: { ft: 'd' }, S: { user: { id: 'g1' } }, pkList: k => D[k], pkToday: () => 'd', pkTempatSaya: () => saya, pkUser: () => null, pkNm: g => g.sid, pkKl: () => 'X', pkContohTersembunyi: () => false };
vm.createContext(c); vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8') + '\n' + blok, c);
let r = c.pkPetaData();
assert.deepStrictEqual(r.bengkel.flatMap(b => b.siswa.map(s => s.status)).join(), 'luar,belum,belum');
assert.strictEqual(r.bengkel[1].lat, null);
saya = [D.tempat[0]]; r = c.pkPetaData();
assert.strictEqual(r.bengkel.length, 1);
console.log('uji peta PKL: lolos');
