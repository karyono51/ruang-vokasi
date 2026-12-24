import { describe, expect, it, vi } from 'vitest';
import { lokIsi, susunIsian, suratUnggah } from './tombolForm';

describe('tombol formulir', () => {
  it('koordinat 6 desimal', () => {
    const PK = { f: {} as Record<string, unknown>, lokMsg: '' };
    lokIsi({ pk: () => PK, render: vi.fn(), toast: vi.fn(), galat: () => '' }, -6.9, '107.6');
    expect(PK.f).toEqual({ lat: '-6.900000', lng: '107.600000' });
  });
  it('blok lokasi dan surat hanya di Tempat', () => {
    const s = [{ k: 'lng' }, { k: 'pksSelesai' }];
    expect(susunIsian('tempat', s, f => f.k, () => 'L', () => 'S')).toEqual(['lng', 'L', 'pksSelesai', 'S']);
    expect(susunIsian('nilai', s, f => f.k, () => 'L', () => 'S')).toEqual(['lng', 'pksSelesai']);
  });
  it('bukan PDF ditolak', () => {
    const toast = vi.fn();
    suratUnggah({ pk: () => ({ f: {} }), render: vi.fn(), toast, lihat: () => false, kirim: null }, { name: 'a.jpg', type: 'image/jpeg', size: 1 } as File);
    expect(toast).toHaveBeenCalledWith('Pilih berkas PDF.');
  });
});
