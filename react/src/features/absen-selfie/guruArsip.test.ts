import { describe, expect, it, vi } from 'vitest';
import { aksi, kartu, type AlatArsip, type Arsip } from './guruArsip';

const alat = (X: Arsip, lain: Partial<AlatArsip> = {}): AlatArsip => ({
  kini: () => X, minggu: '2026-12-21', sekolah: 'MDN', namaSekolah: 'Medina', status: () => 'belum',
  muat: async () => true, gambar: vi.fn(), toast: vi.fn(), arsipkan: async () => ({ jumlah: 3 }),
  hapus: async () => ({ ids: ['a'] }), buang: vi.fn(), tunggu: async () => 0, tandai: vi.fn(), yakin: () => true, ...lain,
});
const baru = (): Arsip => ({ st: 2, L: [], pesan: '', mg: '' });

describe('guruArsip', () => {
  it('mengarsipkan lalu menandai minggu', async () => {
    const X = baru(), d = alat(X);
    await aksi('aks-arsip', d);
    expect(d.tandai).toHaveBeenCalledWith('arsip');
    expect(X.sibuk).toBe(false);
    expect(kartu(X, true).status).toContain('3 catatan Medina');
  });
  it('tidak menghapus sebelum diarsipkan', async () => {
    const d = alat(baru(), { hapus: vi.fn() });
    await aksi('aks-arhapus', d);
    expect(d.hapus).not.toHaveBeenCalled();
    expect(d.toast).toHaveBeenCalled();
  });
  it('tidak menghapus sebelum dikonfirmasi atau bila arsip tak terbaca', async () => {
    const hapus = vi.fn();
    await aksi('aks-arhapus', alat(baru(), { status: () => 'arsip', yakin: () => false, hapus }));
    await aksi('aks-arhapus', alat(baru(), { status: () => 'arsip', muat: async () => false, hapus }));
    expect(hapus).not.toHaveBeenCalled();
  });
  it('menghapus lalu mengunci minggu', async () => {
    const d = alat(baru(), { status: () => 'arsip' });
    await aksi('aks-arhapus', d);
    expect(d.buang).toHaveBeenCalled();
    expect(d.tandai).toHaveBeenCalledWith('hapus');
  });
});
