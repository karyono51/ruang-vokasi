import { expect, test, vi } from 'vitest';
import { klik, type AlatPeristiwa } from './peristiwa';

const alat = (staf: boolean) => ({ staf: () => staf, siswa: () => false, guru: vi.fn(), muatUlang: vi.fn(), tindakan: { 'aks-ghapus': vi.fn(), 'aks-staf': vi.fn() } });

test('tombol admin hanya jalan untuk staf', () => {
  const s = alat(false), g = alat(true), el = {} as HTMLElement;
  for (const d of [s, g]) klik('aks-ghapus', '', el, d as unknown as AlatPeristiwa);
  expect(s.tindakan['aks-ghapus']).not.toHaveBeenCalled();
  expect(g.tindakan['aks-ghapus']).toHaveBeenCalledOnce();
});
