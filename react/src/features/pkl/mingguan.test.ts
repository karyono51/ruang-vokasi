import { describe, expect, it } from 'vitest';
import { barisMinggu } from './mingguan';

const HARI = [11, 12, 13, 14, 15, 16, 17].map((d) => '2027-01-' + d);

describe('baris jurnal mingguan', () => {
  it('minggu kosong mengikuti jumlah pilihan', () => {
    for (const n of [5, 6, 7]) expect(barisMinggu(HARI, String(n), [], [])).toHaveLength(n);
  });
  it('dua jurnal sehari menambah baris', () => {
    const j = { tanggal: HARI[0], uraian: 'x' };
    expect(barisMinggu(HARI, '5', [j, j], [])).toHaveLength(6);
  });
  it('jurnal di luar jumlah pilihan tetap tercetak', () => {
    const R = barisMinggu(HARI, '5', [{ tanggal: HARI[6], uraian: 'lembur' }], []);
    expect(R).toHaveLength(6);
    expect(R[5].tgl).toBe(HARI[6]);
  });
});
