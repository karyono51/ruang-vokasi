import assert from 'node:assert/strict';
import { petaAkun, sekolahDokumen, hitung } from './cek-sekolah.mjs';

const p = petaAkun([
  { $id: 'a', nama: 'Budi', kelas: 'X', sekolah: 'MEDINA', email: 'B@x.id' },
  { $id: 'b', nama: 'Budi', kelas: 'X', sekolah: 'DF' },
  { $id: 'c', nama: 'Sari', kelas: 'XI', sekolah: 'DF' },
  { $id: 'd', nama: 'Admin', sekolah: 'ALL' },
]);
assert.equal(sekolahDokumen({ sekolah: 'df' }, p), 'DF');
assert.equal(sekolahDokumen({ sid: 'a' }, p), 'MEDINA');
assert.equal(sekolahDokumen({ email: 'b@x.id' }, p), 'MEDINA');
assert.equal(sekolahDokumen({ siswa: 'sari', kelas: 'XI' }, p), 'DF');
assert.equal(sekolahDokumen({ siswa: 'Budi', kelas: 'X' }, p), '');
assert.equal(sekolahDokumen({ sid: 'd' }, p), '');
assert.deepEqual(hitung([{ $id: '1', sid: 'c' }, { $id: '2' }], p), { MEDINA: 0, DF: 1, belumPasti: 1, contoh: ['2'] });
console.log('uji-cek-sekolah: lolos');
