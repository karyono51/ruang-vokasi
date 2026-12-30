import { describe, expect, it } from 'vitest';
import { kartuKelas, kartuPkl } from './kartu';

const h = { judul: '', kamera: '', barcode: '', tanggal: '30 Des', tipe: { masuk: 'Masuk', pulang: 'Pulang', izin: 'Izin' } };

describe('kartu siswa', () => {
  it('belum absen: tombol aktif, nama rombel di-escape', () => {
    const k = kartuKelas(h, '<b>X</b>', [], () => '');
    expect(k).toContain('Belum absen hari ini');
    expect(k).not.toContain('<b>X</b>');
    expect(k).not.toContain('disabled');
  });
  it('lengkap: tombol terkunci dan terlambat ditandai', () => {
    const k = kartuKelas(h, 'X', [{ id: '1', tipe: 'masuk', jam: '07:10', telat: 1 }, { id: '2', tipe: 'pulang', jam: '14:00' }], () => '');
    expect(k).toContain('terlambat');
    expect(k).toContain('disabled');
  });
  it('PKL dengan pengingat jurnal', () => {
    expect(kartuPkl(h, undefined, [], true)).toContain('Isi jurnal');
  });
});
