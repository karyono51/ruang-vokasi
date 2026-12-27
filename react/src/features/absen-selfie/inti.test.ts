import { describe, expect, it } from 'vitest';
import { denganAbsensi, normal, rekap, tanggalRamah, telat } from './inti';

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

describe('isian menu Absensi', () => {
  it('antar guru: koreksi terbaru menang, urutan kiriman tidak berpengaruh', () => {
    const a = { sid: 'a', tanggal: '2026-12-27', s: 'H' as const, t: 10 }, b = { sid: 'a', tanggal: '2026-12-27', s: 'S' as const, t: 20 };
    for (const isi of [[a, b], [b, a]]) expect(denganAbsensi([], isi)).toEqual([{ sid: 'a', tanggal: '2026-12-27', tipe: 'sakit', manual: true }]);
  });
  it('bulan kosong = semua catatan (laporan mingguan lintas bulan)', () => {
    expect(rekap(['a'], [{ sid: 'a', tanggal: '2026-11-30', tipe: 'masuk' }, { sid: 'a', tanggal: '2026-12-01', tipe: 'masuk' }], '').per.a!.H).toBe(2);
  });
  it('Sakit dari guru masuk rekap', () => {
    const r = rekap(['a'], denganAbsensi([], [{ sid: 'a', tanggal: '2026-12-27', s: 'S' }]), '2026-12');
    expect(r.per.a).toEqual({ H: 0, T: 0, I: 0, S: 1, A: 0 });
  });
});
