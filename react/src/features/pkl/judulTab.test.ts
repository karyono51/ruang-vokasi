import { describe, expect, it } from 'vitest';
import { jurnal, nilai, tempat } from './judulTab';

describe('judul tab PKL', () => {
  it('menyebut total hanya saat saringan menyala', () => {
    expect(tempat(2, 5, 1, false).judul).toBe('Daftar tempat PKL (2 dari 5)');
    expect(tempat(5, 5, 0, true).judul).toBe('Bengkel bimbingan saya (5)');
  });
  it('jumlah jurnal tanpa saringan adalah seluruh data', () => { expect(jurnal(70, 70, 0).jumlah).toBe('70'); });
  it('tanpa nilai tidak ada tombol PDF', () => { expect(nilai(0, 3, 1)).toMatchObject({ semua: '', kosong: 'Tidak ada nilai yang cocok dengan saringan.' }); });
});
