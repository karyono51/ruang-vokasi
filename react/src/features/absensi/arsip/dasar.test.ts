import { describe, expect, it } from 'vitest';
import { hitungKosong, pesanHapus, tambahHitung } from './dasar';
import { kosong, sah } from '../penguncian';

describe('arsip dan penguncian absen', () => {
  it('menjumlah hasil hapus, termasuk dari server lama', () => {
    const t = tambahHitung(tambahHitung(hitungKosong(), { ids: ['a', 'b'] }), { dihapus: 1, sudah: 2, gagal: 1, ids: [] });
    expect(t).toEqual({ d: 3, s: 2, lewat: 0, gagal: 1 });
    expect(pesanHapus('DF', 'sesi', t)).toContain('1 GAGAL');
  });
  it('mengabaikan isian cara lama sesudah batas', () => {
    expect(sah({ tipe: 'absen', $createdAt: '2027-01-12T01:00:00Z' })).toBe(false);
    expect(sah({ tipe: 'absen', $createdAt: '2027-01-08T01:00:00Z' })).toBe(true);
  });
  it('mengenali sesi kosong', () => {
    expect(kosong('{"rows":{}}')).toBe(true);
    expect(kosong('rusak')).toBe(false);
  });
});
