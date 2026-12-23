import { describe, expect, it } from 'vitest';
import { absen, cek, rekap, type AlatTab } from './susunTab';

const A = { nama: (o: { nama?: string }) => o.nama || '', namaTempat: (id: string) => 'Bengkel ' + id, cek: [['a', 'A'], ['b', 'B']], cekSiswa: () => null } as unknown as AlatTab;

describe('susunan baris tab PKL', () => {
  it('kelengkapan tanpa data berarti semua belum', () => {
    expect(cek(A, [{ sid: 's', nama: 'Ani', tempatId: '1' }])[0].items).toEqual([false, false]);
  });
  it('rekap siswa belum ditempatkan memakai tanda strip', () => {
    const r = { g: { sid: 's', stub: true }, r: { hadir: 0, izin: 0, sakit: 0, alpa: 0, luar: 0 }, jurnal: 0, cek: 0, nilai: null };
    expect(rekap(A, [r])[0]).toMatchObject({ tempat: '-', nis: '-', angka: [0, 0, 0, 0, 0, 0, '0/2', '-'] });
  });
  it('ringkasan absen menyebut siswa yang belum absen', () => {
    expect(absen(A, { A: [], blm: [{ nama: 'Budi' }], total: 0 }, [], true, false).ringkas).toBe('0 catatan · 1 siswa belum absen: Budi');
  });
});
