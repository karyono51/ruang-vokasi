import { describe, expect, it } from 'vitest';
import { formSinkron, rekap, rombelAktif, senin, telat } from './guruAturan';

describe('guruAturan', () => {
  it('rekap: hadir, terlambat, izin, alpa, libur', () => {
    const r = (sid: string, tanggal: string, tipe: string, t = false) => ({ sid, tanggal, tipe, telat: t });
    const R = rekap(['a', 'b', 'c'], [r('a', '2026-12-01', 'masuk', true), r('b', '2026-12-01', 'izin'), r('a', '2026-12-02', 'masuk'), r('c', '2026-11-30', 'masuk')],
      '2026-12', (i, t) => i === 'c' && t === '2026-12-01');
    expect(R.hari).toBe(2);
    expect(R.per.a).toEqual({ H: 2, T: 1, I: 0, S: 0, A: 0 });
    expect(R.per.b).toEqual({ H: 0, T: 0, I: 1, S: 0, A: 1 });
    expect(R.per.c!.A).toBe(1);
  });
  it('terlambat, Senin, rombel', () => {
    expect([telat('07:01', '07:00'), telat('07:00', '07:00'), telat('x', '07:00')]).toEqual([true, false, false]);
    expect([senin('2026-12-30'), senin('2027-01-03', true)]).toEqual(['2026-12-28', '2026-12-21']);
    expect(rombelAktif([{ key: '1', nama: 'XI' }, { key: '2', nama: 'X TSM' }], 'z', 'XTSM')).toBe('2');
  });
  it('isian yang diubah tidak tertimpa', () => {
    const st = { dirty: 1, formSig: 'lama', form: { jamMasuk: '08:00' } };
    expect(formSinkron(st, 'r', { jamMasuk: '07:00' }).jamMasuk).toBe('08:00');
  });
});
