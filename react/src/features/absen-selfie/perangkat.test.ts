import { describe, expect, it } from 'vitest';
import { bacaLokasi, fotoTerlaluLama, perluBacaUlang, type Geo } from './perangkat';

describe('GPS dan foto selfie', () => {
  it('membaca titik dan membulatkan akurasi', () => {
    const geo: Geo = { getCurrentPosition: (ok) => ok({ coords: { latitude: 1, longitude: 2, accuracy: 9.6 } }) };
    let hasil: unknown;
    bacaLokasi(geo, 0, (t) => (hasil = t), () => 5);
    expect(hasil).toEqual({ lat: 1, lng: 2, acc: 10, t: 5 });
  });
  it('gagal menghasilkan null', () => {
    const geo: Geo = { getCurrentPosition: (_ok, gagal) => gagal() };
    let hasil: unknown = 0;
    bacaLokasi(geo, 0, (t) => (hasil = t));
    expect(hasil).toBeNull();
  });
  it('titik basi dan foto lama', () => {
    expect(perluBacaUlang(null, 0)).toBe(true);
    expect(perluBacaUlang({ lat: 0, lng: 0, acc: 1, t: 1000 }, 91001)).toBe(true);
    expect(perluBacaUlang({ lat: 0, lng: 0, acc: 1, t: 1000 }, 91000)).toBe(false);
    expect(fotoTerlaluLama('masuk', 0, 600001)).toBe(true);
    expect(fotoTerlaluLama('masuk', 1, 600001)).toBe(false);
    expect(fotoTerlaluLama('sakit', 0, 9e9)).toBe(false);
  });
});
