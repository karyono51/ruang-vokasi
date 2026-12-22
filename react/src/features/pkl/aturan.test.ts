import { describe, expect, it } from 'vitest';
import { hariKerja, nilaiAkhir, predikat, rekap, tglLibur } from './aturan';

describe('aturan hitung PKL', () => {
  it('hari kerja dan libur', () => {
    expect(hariKerja('2026-11-02', '2026-11-08')).toBe(5);
    expect(hariKerja('2026-11-02', '2026-11-08', '123456|2026-11-04')).toBe(5);
    expect(tglLibur('2026-12-31 sampai 2027-01-02')).toEqual(['2026-12-31', '2027-01-01', '2027-01-02']);
  });
  it('tanpa keterangan dihitung sampai kemarin', () => {
    const r = rekap({ mulai: '2026-11-23' }, [{ tanggal: '2026-11-24', tipe: 'masuk', lokasi: 'tidak' }, { tanggal: '2026-11-25', tipe: 'izin' }], '2026-11-27', '12345');
    expect(r).toEqual({ hadir: 1, izin: 1, sakit: 0, alpa: 2, hk: 5, luar: 1 });
  });
  it('nilai akhir dan predikat', () => {
    expect(nilaiAkhir({ tp1: 80, tp2: 90, tp3: '', tp4: 70 })).toBe(80);
    expect(nilaiAkhir({ tp1: '' })).toBeNull();
    expect([90, 75, 60, 59.9, null].map(predikat)).toEqual(['Sangat baik', 'Baik', 'Cukup', 'Perlu bimbingan', '']);
  });
});
