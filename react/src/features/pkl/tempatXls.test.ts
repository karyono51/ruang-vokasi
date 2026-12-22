import { describe, expect, it } from 'vitest';
import { judul, lebar, tgl, urai } from './tempatXls';

describe('Excel Tempat PKL', () => {
  it('tanggal hari lebih dulu', () => { expect(tgl('30/06/2027', null)).toBe('2027-06-30'); expect(tgl('31/02/2027', null)).toBeNull(); });
  it('urai baris baru dan contoh', () => {
    const h = urai([{ Nama: 'PT A', Kuota: '3' }, { Nama: '(CONTOH) B' }], [], [['12345', 'Senin - Jumat']], null);
    expect(h.ok[0].p).toEqual({ nama: 'PT A', kuota: 3 });
    expect(h.contoh).toBe(1);
  });
  it('lebar mengikuti jumlah kolom', () => { expect(lebar(false)).toHaveLength(judul().length); });
});
