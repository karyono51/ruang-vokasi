import { describe, expect, it } from 'vitest';
import { tglLibur } from './aturan';
import { geserBulan, hapusButir, hapusHari, kotakBulan, tambah, urai } from './libur';

describe('teks hari libur', () => {
  it('tambah satu hari dan rentang, format tetap terbaca aturan lama', () => {
    const a = tambah('2026-12-25', '2027-01-02', '2026-12-31', 'Tahun baru').teks;
    expect(a).toBe('2026-12-25\n2026-12-31 2027-01-02 Tahun baru');
    expect(tglLibur(a)).toEqual(['2026-12-25', '2026-12-31', '2027-01-01', '2027-01-02']);
  });
  it('tidak menggandakan tanggal dan menolak rentang lebih dari 62 hari', () => {
    expect(tambah('2026-12-25', '2026-12-25', '2026-12-25').pesan).toContain('sudah');
    expect(tambah('', '2027-01-01', '2027-03-04').pesan).toContain('62');
    expect(tambah('', '2027-01-01', '2027-03-03').pesan).toBe('');
  });
  it('keterangan tidak bisa menyelipkan tanggal atau baris baru', () => {
    expect(tambah('', '2027-01-01', '2027-01-01', 'a;2027-05-05\nb').teks).toBe('2027-01-01 a b');
  });
  it('membatalkan hari di tengah rentang memecah rentang', () => {
    expect(hapusHari('2027-03-08 sampai 2027-03-10 Libur', '2027-03-09')).toBe('2027-03-08 Libur\n2027-03-10 Libur');
    expect(hapusHari('2027-03-08', '2027-03-08')).toBe('');
  });
  it('baris lain dan baris salah tidak hilang', () => {
    expect(urai('salah ketik\n2027-01-05; 2027-01-09 2027-01-01').salah).toEqual(['salah ketik', '2027-01-09 2027-01-01']);
    expect(hapusButir('2027-01-01\nsalah ketik\n2027-01-05', 0)).toBe('2027-01-05\nsalah ketik');
  });
  it('kotak bulan mulai Senin', () => {
    const k = kotakBulan('2026-12'); // 1 Des 2026 = Selasa
    expect(k.slice(0, 2)).toEqual(['', '2026-12-01']);
    expect(k[k.length - 1]).toBe('2026-12-31');
    expect(geserBulan('2026-12', 1)).toBe('2027-01');
  });
});
