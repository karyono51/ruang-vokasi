import { describe, expect, it } from 'vitest';
import { satuData, satuPerHari, sumber } from './harian';

const sesi = (tanggal: string, guru: string, rows: Record<string, { s: string; t?: number }>) => ({ r: { tanggal, guru }, rows });

describe('satu kehadiran per hari', () => {
  it('menggabung dua guru; yang terbaru menang, apa pun urutan sesinya', () => {
    const a = sesi('2026-11-26', 'Ani S', { s1: { s: 'H', t: 1 } });
    const b = sesi('2026-11-26', 'Budi', { s1: { s: 'S', t: 2 }, s2: { s: 'H', t: 2 } });
    for (const L of [[a, b], [b, a]]) {
      const [h, ...lain] = satuPerHari(L);
      expect(lain).toEqual([]);
      expect(h!.rows.s1!.s).toBe('S');
      expect(h!.rows.s2!.s).toBe('H');
    }
    expect(satuPerHari([a, b])[0]!.r.guru).toBe('Ani/Budi');
  });
  it('waktu sama: H di atas I, S, A; status kosong diabaikan; tanggal terurut', () => {
    const L = satuPerHari([sesi('2026-11-27', 'A', { s1: { s: 'A', t: 5 } }), sesi('2026-11-27', 'B', { s1: { s: 'H', t: 5 } }), sesi('2026-11-26', 'A', { s1: { s: '', t: 9 } })]);
    expect(L.map((x) => x.r.tanggal)).toEqual(['2026-11-26', '2026-11-27']);
    expect(L[0]!.rows).toEqual({});
    expect(L[1]!.rows.s1!.s).toBe('H');
  });
});

describe('satu data dari tiga sumber', () => {
  const L = satuData(
    [sesi('2026-11-26', 'Ani', { s1: { s: 'S', t: 1 }, s2: { s: 'H', t: 1 }, x: { s: 'H', t: 1 } })],
    [
      { sid: 's1', tanggal: '2026-11-26', tipe: 'masuk', jam: '06:50' },
      { sid: 's2', tanggal: '2026-11-26', tipe: 'masuk', jam: '07:20', telat: true },
      { sid: 's3', tanggal: '2026-11-27', tipe: 'sakit' },
      { sid: 's3', tanggal: '2026-11-27', tipe: 'pulang' },
      { sid: 'x', tanggal: '2026-11-28', tipe: 'masuk' },
    ],
    (id) => id !== 'x',
  );
  it('isian guru diutamakan, selfie mengisi yang kosong, siswa luar dibuang', () => {
    expect(L.map((h) => h.r.tanggal)).toEqual(['2026-11-26', '2026-11-27']);
    expect(L[0]!.rows.s1!.s).toBe('S');
    expect(L[0]!.rows.s2).toMatchObject({ s: 'H', jam: '07:20', tl: true, oleh: 'Ani' });
    expect(L[0]!.rows.x).toBeUndefined();
    expect(L[1]!.rows.s3).toMatchObject({ s: 'S', m: 'f' });
    expect(L[1]!.r.virtual).toBe(1);
  });
  it('menamai sumber', () => {
    expect([{ s: 'H', m: 's' }, { s: 'H', m: 'm' }, { s: 'H', m: 'f' }].map(sumber)).toEqual(['Scan barcode', 'Manual guru', 'Absen selfie']);
  });
});
