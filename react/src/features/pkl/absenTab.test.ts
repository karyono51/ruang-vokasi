import { describe, expect, it } from 'vitest';
import { belum, bulanan, koord } from './absenTab';

const A = { nama: (g: { nama?: string }) => g.nama || '', kelas: () => '', namaTempat: () => '', hariTempat: () => '12345' };

describe('data tab absensi PKL', () => {
  it('absen uji admin tidak menandai siswa sudah absen', () => {
    expect(belum([{ sid: 's' }], [{ sid: 's', tipe: 'masuk', uji: true }], '2026-12-01', () => true)).toHaveLength(1);
  });
  it('izin menimpa hadir pada tanggal yang sama', () => {
    const r = bulanan([{ sid: 's', tipe: 'masuk', tanggal: 'd' }, { sid: 's', tipe: 'izin', tanggal: 'd' }], [{ sid: 's' }], A);
    expect(r[0].catat).toEqual({ d: 'I' });
  });
  it('tanpa bengkel yang kurang koordinat tidak ada ajakan', () => { expect(koord(0, 3, false, '')).toBeNull(); });
});
