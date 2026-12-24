import { describe, expect, it, vi } from 'vitest';
import { buka, tolak, type Env } from './sesiForm';

describe('sesi formulir', () => {
  it('tombol ditolak sesuai peran', () => {
    const p = { lihat: false, admin: false, bolehTempatkan: () => false };
    expect(tolak('pkl-del', 'absen', p)).toContain('Hanya admin');
    expect(tolak('pkl-edit', 'tugas', p)).toContain('Penempatan');
    expect(tolak('pkl-save', 'tempat', { ...p, lihat: true })).toContain('melihat');
    expect(tolak('pkl-new', 'tempat', p)).toBe('');
  });
  it('koordinat 0,0 dikosongkan', () => {
    const PK: Record<string, unknown> = {};
    buka({ pk: () => PK, render: vi.fn(), cari: () => null, awal: () => ({ lat: 0, lng: 0 }) } as unknown as Env, 'tempat');
    expect(PK.f).toEqual({ lat: '', lng: '' });
    expect(PK.mode).toBe('form');
  });
});
