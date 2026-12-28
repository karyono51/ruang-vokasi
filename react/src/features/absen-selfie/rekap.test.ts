import { describe, expect, it } from 'vitest';
import { hitungSesi, rekapSiswa, rombelBoleh, type Sesi } from './rekap';

const R = [{ key: 'a', wali: 'g1', ids: ['s1'] }, { key: 'b', wali: 'g2', ids: ['s2'] }];
const kunci = (peran: string, j = 'h') => rombelBoleh(R, peran, 'g1', j, (id) => id === 's2').map((o) => o.key);

describe('aturan menu Absensi', () => {
  it('membatasi rombel menurut peran', () => {
    expect(kunci('guru')).toEqual(['a']);
    expect(kunci('kepsek')).toEqual(['a']);
    expect(kunci('guru', 'p')).toEqual(['a', 'b']);
    expect(kunci('admin')).toEqual(['a', 'b']);
    expect(kunci('hubin')).toEqual(['b']);
    expect(kunci('hubin', 'p')).toEqual([]);
  });
  it('tidak menagih siswa PKL', () => {
    expect(hitungSesi({ s1: { s: 'H' } }, ['s1', 's2', 's3'], (id) => id === 's2')).toEqual({ H: 1, S: 0, I: 0, A: 0, B: 1, P: 1 });
  });
  it('menghitung persen tanpa hari PKL kosong', () => {
    const sesi: Sesi[] = [{ r: { tanggal: '1' }, rows: { s1: { s: 'H', m: 'f' } } }, { r: { tanggal: '2' }, rows: {} }];
    expect(rekapSiswa('s1', sesi, () => false)).toMatchObject({ tot: 1, pkl: 1, pct: 100, dari: { f: 1 } });
    expect(rekapSiswa('s1', sesi, () => true)).toMatchObject({ tot: 2, pkl: 0, pct: 50 });
  });
});
