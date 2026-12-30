import { describe, expect, it } from 'vitest';
import { geserBulan, hitungHarian, kotak, namaBulan } from './saring';

describe('saringan absensi', () => {
  it('menghitung siswa per status', () => {
    expect(kotak([{ H: 3, A: 1 }, { H: 2 }], ['all', 'H', 'A'], 'A').map(k => k.jml)).toEqual([2, 2, 1]);
  });
  it('menganggap terlambat sebagai hadir dan tanpa status sebagai belum', () => {
    expect(hitungHarian('Terlambat')).toEqual({ H: 1 });
    expect(hitungHarian('Belum absen')).toEqual({ B: 1 });
  });
  it('menggeser bulan lintas tahun', () => {
    expect(geserBulan('2026-12', 1)).toBe('2027-01');
    expect(namaBulan('2027-01')).toBe('Januari 2027');
  });
});
