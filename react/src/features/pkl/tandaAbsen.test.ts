import { describe, expect, it } from 'vitest';
import { peringatan } from './tandaAbsen';

const ts = Date.parse('2026-12-01T01:00:00Z');
const catatan = (menit: number) => ({ tanggal: '2026-12-01', ts, dibuat: new Date(ts + menit * 60000).toISOString() });

describe('peringatan absen PKL', () => {
  it('batas toleransi tidak ditandai', () => { expect([peringatan(catatan(15)), peringatan(catatan(-5))]).toEqual([null, null]); });
  it('lewat batas ditandai', () => {
    expect(peringatan(catatan(16))?.[0]).toBe('Terkirim terlambat');
    expect(peringatan(catatan(-6))?.[0]).toBe('Jam HP maju');
  });
});
