import assert from 'node:assert/strict';
import { petaAkun, sekolahDokumen, hitung, alasan } from './cek-sekolah.mjs';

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
assert.deepEqual(hitung([{ $id: '1', sid: 'c' }, { $id: '2' }], p), { MEDINA: 0, DF: 1, belumPasti: 1, contoh: ['2'], sebab: { 'tanpa ID akun': 1 } });
assert.equal(sekolahDokumen({ guruId: 'c', pengamatId: 'a' }, p), 'DF');
assert.equal(sekolahDokumen({ guru: 'Sari', kelas: 'XI' }, p), 'DF');
assert.equal(alasan({ sid: 'd' }, p), 'akun belum diisi sekolah');
assert.equal(alasan({ guruId: 'hilang' }, p), 'akun sudah tidak ada');
console.log('uji-cek-sekolah: lolos');
