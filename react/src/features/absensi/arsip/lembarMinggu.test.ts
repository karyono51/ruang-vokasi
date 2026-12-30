import { describe, expect, it } from 'vitest';
import { lembarMinggu, tanggalMinggu } from './lembarMinggu';

describe('Excel mingguan', () => {
  it('kolom per tanggal, satu lembar per kelas, siswa tanpa data tetap ada', () => {
    const tgl = tanggalMinggu('2026-12-28', () => false);
    expect(tgl).toHaveLength(6);
    const L = lembarMinggu([{ id: 'a', nis: '1', nama: 'A', kelas: 'X TSM-1' }, { id: 'b', nis: '2', nama: 'B', kelas: 'X TSM-1' }],
      tgl, (sid, t) => (sid === 'a' && t === '2026-12-28' ? 'H' : '–'), (t) => t, true);
    expect(L).toHaveLength(1);
    expect(L[0]!.isi).toHaveLength(3);
    expect(L[0]!.isi[1]).toEqual([1, '1', 'A', 'X TSM-1', 'H', '–', '–', '–', '–', '–', 1, 0, 0, 0]);
  });
});
