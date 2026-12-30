import { expect, it } from 'vitest';
import { matriksSelfie } from './matriks';
import { rekap } from './aturan';

it('kode harian sama dengan hitungan rekap', () => {
  const recs = [
    { sid: 'a', tanggal: '2026-12-01', tipe: 'masuk', telat: true },
    { sid: 'b', tanggal: '2026-12-01', tipe: 'izin' },
    { sid: 'a', tanggal: '2026-12-02', tipe: 'masuk' },
  ];
  const M = matriksSelfie(['a', 'b'], recs, '2026-12');
  expect(M.sel('a')).toEqual(['T', 'H']);
  expect(M.sel('b')).toEqual(['I', 'A']);
  expect(rekap(['a', 'b'], recs as never, '2026-12').per.b!.A).toBe(1);
});
