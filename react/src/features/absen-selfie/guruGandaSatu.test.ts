import { expect, it, vi } from 'vitest';
import { satu } from './guruGanda';

it('hapus satu catatan: hanya admin, setelah konfirmasi, gagal di server tidak membuang data', async () => {
  const d = { admin: false, online: true, yakin: () => true, buang: vi.fn().mockResolvedValue(false), lepas: vi.fn(() => false),
    simpanLokal: vi.fn(), senin: () => '', tandaiUbah: vi.fn(), muatHari: vi.fn().mockResolvedValue(0), toast: vi.fn(), gambar: vi.fn() };
  const o = { id: 'a', r: 1, tanggal: '2026-12-30', label: 'Masuk' };
  await satu(o, {}, d);
  expect(d.buang).not.toHaveBeenCalled();
  d.admin = true;
  await satu(o, {}, d);
  expect(d.lepas).not.toHaveBeenCalled();
  d.buang.mockResolvedValue(true);
  await satu(o, {}, d);
  expect(d.lepas).toHaveBeenCalledWith('a');
});
