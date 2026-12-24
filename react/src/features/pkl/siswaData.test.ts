import { describe, expect, it } from 'vitest';
import { jurnalSaya, luarPeriode } from './siswaData';

describe('layar PKL siswa', () => {
  it('jurnal terkunci setelah 7 hari atau setelah diberi catatan', () => {
    const hari = 86400000;
    const r = jurnalSaya([{ ts: 0 }, { ts: 2 * hari }, { ts: 6 * hari, verif: 'guru' }], () => '', 8 * hari);
    expect(r.map((j) => j.bolehUbah)).toEqual([false, true, false]);
  });
  it('data uji tidak ditandai di luar periode', () => {
    expect(luarPeriode({ tanggal: '2026-01-01', uji: true }, '2026-02-01', '')).toBe(false);
  });
});
