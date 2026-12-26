import { describe, expect, it } from 'vitest';
import { hariSebulan, jumlah, kode } from './hitung';
import type { Baris } from './Rekap';

const s: Baris = { id: '1', nama: 'A', kelas: 'XI', tempat: 'B', mulai: '2026-12-07', selesai: '2026-12-18', hari: '123456', libur: ['2026-12-09'], catat: { '2026-12-08': 'H' } };
const h = (tgl: string) => hariSebulan('2026-12').find(x => x.tgl === tgl)!;
const k = (tgl: string, x = s) => kode(x, h(tgl), '2026-12-15');

describe('rekap PKL', () => {
  it('jumlah hari mengikuti kalender', () => {
    expect(hariSebulan('2028-02')).toHaveLength(29);
    expect(hariSebulan('2026-12')).toHaveLength(31);
  });
  it('alpa hanya pada hari kerja dalam masa PKL sampai hari ini', () => {
    expect(k('2026-12-07')).toBe('A');
    expect(k('2026-12-08')).toBe('H');
    expect(k('2026-12-09')).toBe(''); // libur
    expect(k('2026-12-13')).toBe(''); // Minggu
    expect(k('2026-12-04')).toBe(''); // sebelum mulai
    expect(k('2026-12-16')).toBe(''); // belum terjadi
    expect(k('2026-12-14', { ...s, selesai: '2026-12-11' })).toBe('');
  });
  it('hari ini belum dihitung tanpa keterangan', () => {
    expect(k('2026-12-15')).toBe('');
    expect(k('2026-12-14')).toBe('A');
  });
  it('hadir di luar lokasi tetap dihitung hadir', () => {
    expect(jumlah(['H', 'L', 'I', 'S', 'A', ''])).toEqual({ H: 2, I: 1, S: 1, A: 1 });
  });
});
