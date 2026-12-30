import { expect, test } from 'vitest';
import { daftarKelola } from './kelolaData';

test('hanya bulan terpilih, digabung per tanggal, terbaru di atas', () => {
  const t = (tanggal: string) => ({ tanggal });
  expect(daftarKelola('2026-12', [t('2026-12-01'), t('2026-11-30')], [t('2026-12-27'), t('2026-12-01'), t('2026-12-01')]))
    .toEqual([{ tgl: '2026-12-27', sesi: 0, selfie: 1 }, { tgl: '2026-12-01', sesi: 1, selfie: 2 }]);
});
