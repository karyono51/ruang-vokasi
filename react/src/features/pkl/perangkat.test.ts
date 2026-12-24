import { describe, expect, it } from 'vitest';
import { gps, gpsSegar, pilihBuka, type AlatGps } from './perangkat';

const alat = (geo?: Partial<Geolocation>, absen = true) => {
  const log: unknown[] = [];
  const a: AlatGps = { geo: geo as Geolocation, isi: (g, p) => log.push([g && g.acc, p]), gambar: () => log.push('gambar'), diAbsen: () => absen };
  return { a, log };
};
const berhasil = { getCurrentPosition: (ok: PositionCallback) => ok({ coords: { latitude: 1, longitude: 2, accuracy: 4.6 } } as GeolocationPosition) };

describe('perangkat absen', () => {
  it('membaca GPS dan menggambar hanya di layar absen', () => {
    const x = alat(berhasil); gps(x.a);
    expect(x.log).toEqual([[null, 'Mengambil lokasi…'], [5, ''], 'gambar']);
    const y = alat(berhasil, false); gps(y.a);
    expect(y.log).not.toContain('gambar');
  });
  it('tetap melanjutkan tanpa dukungan lokasi', () => {
    let n = 0; gpsSegar(alat().a, () => n++);
    expect(n).toBe(1);
  });
  it('memilih jenis absen', () => {
    const c = [{ sid: 's', tanggal: 'd', tipe: 'masuk' }];
    expect(pilihBuka('s', 'd', {}, [], () => false)).toEqual({ tipe: 'masuk' });
    expect(pilihBuka('s', 'd', {}, c, () => false)).toEqual({ tipe: 'pulang' });
    expect(pilihBuka('s', 'd', { masuk: 'x' }, [], () => false)).toEqual({ tipe: 'pulang' });
    expect(pilihBuka('s', 'd', { mulai: 'Belum' }, [], () => false)).toEqual({ pesan: 'Belum' });
  });
});
