import { describe, expect, it } from 'vitest';
import { alamatDikunci, bersih, idDari, namaHalaman, slugDari, type DaftarMenu } from './alamat';

const menu: DaftarMenu = { rekap: ['rekap-nilai', 'Rekap nilai'] };

describe('alamat router', () => {
  it('menerjemahkan dua arah', () => {
    expect(slugDari(menu, 'rekap')).toBe('rekap-nilai');
    expect(idDari(menu, 'rekap-nilai')).toBe('rekap');
    expect(slugDari(menu, 'kelas:XI')).toBe('ukk-kelas-xi');
    expect(idDari(menu, 'lkpd-kelas-x')).toBe('lkpd:X');
    expect(namaHalaman(menu, 'lkpd:X')).toBe('LKPD Kelas X');
  });
  it('mengabaikan alamat tak dikenal', () => {
    expect(bersih(menu, '#ngawur')).toBe('');
    expect(bersih(menu, 'https://a/#Rekap-Nilai')).toBe('rekap-nilai');
    expect(bersih(menu, '#beranda')).toBe('beranda');
    expect(idDari(menu, '')).toBe('');
  });
  it('mengunci alamat di peramban ujian', () => {
    expect(alamatDikunci('Mozilla SEB/3', 'SEB/,TBSM-EXAM')).toBe(true);
    expect(alamatDikunci('Mozilla Chrome', 'SEB/, ,TBSM-EXAM')).toBe(false);
  });
});
