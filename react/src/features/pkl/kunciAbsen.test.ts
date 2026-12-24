import { describe, expect, it } from 'vitest';
import { absen, type IsianKunci } from './kunciAbsen';

const D: IsianKunci = { hariIni: '2026-12-02', tugas: { status: 'aktif' }, malam: null, absen: [], sedangPkl: () => true, label: { masuk: 'Masuk', pulang: 'Pulang' } };

describe('kunci tombol absen PKL', () => {
  it('awal hari hanya Pulang yang terkunci', () => {
    expect(absen(D)).toEqual({ masuk: '', pulang: 'Absen masuk belum tercatat.', izin: '', sakit: '', mulai: '' });
  });
  it('masuk semalam membuka Pulang', () => {
    expect(absen({ ...D, malam: { tanggal: '2026-12-01' }, absen: [{ tanggal: '2026-12-01', tipe: 'masuk' }] }).pulang).toBe('');
  });
  it('sebelum tanggal mulai semua terkunci', () => {
    const K = absen({ ...D, tugas: { status: 'aktif', mulai: '2027-01-01' }, sedangPkl: () => false });
    expect([K.masuk, K.pulang, K.izin, K.sakit].every((x) => x === K.mulai && x.includes('2027-01-01'))).toBe(true);
  });
});
