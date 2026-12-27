import { describe, expect, it } from 'vitest';
import { normal, rekap, tanggalRamah, telat } from './inti';

describe('inti absen selfie', () => {
  it('tanggal, nama, telat', () => {
    expect(tanggalRamah('2026-12-07')).toBe('Senin, 7 Desember 2026');
    expect(normal('x tsm-1')).toBe('XTSM1');
    expect(telat('07:01', '07:00')).toBe(true);
    expect(telat('07:00', '07:00')).toBe(false);
  });
  it('rekap: masuk mengalahkan izin, PKL tidak alpa', () => {
    const r = rekap(['a', 'b', 'c'], [
      { sid: 'a', tanggal: '2026-12-07', tipe: 'izin' },
      { sid: 'a', tanggal: '2026-12-07', tipe: 'masuk', telat: true },
    ], '2026-12', (sid) => sid === 'c');
    expect(r.hari).toBe(1);
    expect(r.per.a).toEqual({ H: 1, T: 1, I: 0, S: 0, A: 0 });
    expect(r.per.b!.A).toBe(1);
    expect(r.per.c!.A).toBe(0);
  });
});
