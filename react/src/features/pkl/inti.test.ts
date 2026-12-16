import { describe, expect, it } from 'vitest';
import { jarak, lokTempel, perluJurnal } from './inti';

describe('inti PKL', () => {
  it('jarak', () => { expect(jarak(-6.9, 107.6, -6.9, 107.6)).toBe(0); expect(jarak(0, 0, 0, 1)).toBeGreaterThan(111000); });
  it('koordinat', () => {
    expect(lokTempel('-6,9175 107,6191')).toEqual([-6.9175, 107.6191]);
    expect(lokTempel('https://www.google.com/maps/@-6.9,107.6,17z')).toEqual([-6.9, 107.6]);
    expect(lokTempel('95, 107')).toBeNull();
  });
  it('pengingat jurnal', () => {
    const g = { status: 'aktif', mulai: '2026-11-02' };
    expect(perluJurnal(g, '2026-12-16', ['masuk'], false)).toBe(true);
    expect(perluJurnal(g, '2026-12-16', ['masuk'], true)).toBe(false);
    expect(perluJurnal(g, '2026-12-16', ['sakit'], false)).toBe(false);
  });
});
