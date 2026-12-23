import { describe, expect, it } from 'vitest';
import { periksaKoreksi, periksaPenempatan } from './formulir';

const ada = [{ id: '1', sid: 'a', tempatId: 't', status: 'aktif' }];
describe('pemeriksaan formulir PKL', () => {
  it('menolak tanggal terbalik, penempatan ganda, dan kuota penuh', () => {
    expect(periksaPenempatan({ mulai: '2026-12-02', selesai: '2026-12-01' }, [], null)).toContain('lebih awal');
    expect(periksaPenempatan({ sid: 'a', status: 'aktif' }, ada, null)).toContain('sudah punya');
    expect(periksaPenempatan({ sid: 'b', tempatId: 't', status: 'aktif' }, ada, { kuota: 1 })).toContain('penuh');
  });
  it('meloloskan ubahan sendiri dan status selesai', () => {
    expect(periksaPenempatan({ id: '1', sid: 'a', tempatId: 't', status: 'aktif' }, ada, { kuota: 1 })).toBe('');
    expect(periksaPenempatan({ sid: 'a', status: 'selesai' }, ada, null)).toBe('');
  });
  it('memeriksa koreksi absen', () => {
    expect(periksaKoreksi(false, '2026-12-01', '2026-12-23')).toContain('Pilih siswa');
    expect(periksaKoreksi(true, '2026-12-24', '2026-12-23')).toContain('belum lewat');
    expect(periksaKoreksi(true, '2026-12-23', '2026-12-23')).toBe('');
  });
});
