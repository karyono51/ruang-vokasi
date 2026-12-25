// Uji data kehadiran bulanan dan penempatan cepat
import { pklSemua, fungsiPkl } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = pklSemua();
const D = { absen: [{ sid: 's1', tanggal: 'd', tipe: 'masuk', lokasi: 'tidak' }, { sid: 's1', tanggal: 'e', tipe: 'sakit' }], tugas: [{ id: 'g', sid: 's1', tempatId: 't', status: 'aktif' }] };
const tp = { id: 't', nama: 'A', kuota: 2 }; const put = [];
const c = { pkHariTempat: () => '12345', S: { user: { id: 'x' } }, pkList: k => D[k], pkTempatSaya: () => null, pkNm: g => g.sid, pkKl: () => 'XII', pkTempatNama: () => 'A', pkToday: () => 'd', pkAkunUmum: () => false, akunTampilNama: () => true, akunTampil: () => true,
  isStaff: () => true, pkBolehTempatkan: () => true, isLihat: () => false, pkById: () => tp, pkAktifTugas: s => D.tugas.find(g => g.sid === s), pkTerisi: () => D.tugas.length, pkUser: () => null, uid: () => 'u', render() {},
  pkPut: async (k, o) => { put.push(o); return true; } };
vm.createContext(c); vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c); vm.runInContext(src.slice(src.indexOf('var PK_REACT'), src.indexOf('/* Pengingat, koreksi, dan foto absen:')) + ['pkBulananData', 'pkCepatData', 'pkCepatSimpan'].map(n => fungsiPkl(src, n)).join(''), c);
assert.strictEqual(JSON.stringify(c.pkBulananData().siswa[0].catat), '{"d":"L","e":"S"}');
assert.match(await c.pkCepatSimpan(['s2', 's3'], 't', '', '2027-01-04', '2027-03-31'), /kuota/);
assert.match(await c.pkCepatSimpan(['s2'], 't', '', '2027-03-31', '2027-01-04'), /lebih awal/);
await c.pkCepatSimpan(['s1', 's2'], 't', '', '2027-01-04', '2027-03-31');
assert.strictEqual(put.map(o => o.sid).join(), 's2'); // yang sudah aktif dilewati
console.log('uji kehadiran bulanan dan penempatan cepat: lolos');
