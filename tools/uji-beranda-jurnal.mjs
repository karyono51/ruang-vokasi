/* Beranda siswa mengambil jurnal hari ini: pengingat tidak muncul bila jurnal sudah ada di server. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/absen-selfie.js', import.meta.url), 'utf8');
/* daftar bacaan siswa pindah ke React-TS */
const muat = fs.readFileSync(new URL('../react/src/features/absen-selfie/muat.ts', import.meta.url), 'utf8');
assert.ok(muat.includes("milik(['absen', 'jurnal', 'koreksi'], true)"));
assert.ok(src.includes('PklInti.muatAbsen.bacaSiswa('));
const i = src.indexOf('function aksGabungJurnal(');
const c = { pkParse: (d) => ({ ...d, r: 1 }), PK: { D: { jurnal: [] } } };
c.window = c; vm.createContext(c); vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c); vm.runInContext(src.slice(i, src.indexOf('\n    }\n', i) + 7), c);
const ids = () => c.PK.D.jurnal.map((x) => x.id).sort().join();
c.PK.D.jurnal = [{ id: 'lama', sid: 's', tanggal: '2026-12-22', r: 1 }, { id: 'dihapus', sid: 's', tanggal: '2026-12-23', r: 1 }, { id: 'tunda', sid: 's', tanggal: '2026-12-23', d: 1 }];
c.aksGabungJurnal([{ id: 'server', sid: 's', tanggal: '2026-12-23' }], 's', '2026-12-23', 1e12);
assert.strictEqual(ids(), 'lama,server,tunda');
console.log('OK beranda jurnal');
