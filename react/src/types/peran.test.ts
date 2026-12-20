import { describe, expect, it } from 'vitest';
import { PERAN, URUTAN_PERAN, DAFTAR_IZIN, bisa, labelPeran, labelServerUntuk, uraiPeran } from './peran';

describe('daftar peran', () => {
  it('memuat 9 peran dan tiap peran punya definisi', () => {
    expect(URUTAN_PERAN.length).toBe(9);
    for (const p of URUTAN_PERAN) expect(PERAN[p].label.length > 0).toBe(true);
  });
  it('izin tiap peran hanya berisi izin yang dikenal', () => {
    for (const p of URUTAN_PERAN) for (const i of PERAN[p].izin) expect(DAFTAR_IZIN.includes(i)).toBe(true);
  });
  it('uraiPeran: urut, buang yang tidak dikenal, kosong menjadi siswa', () => {
    expect(uraiPeran('guru,admin')).toEqual(['admin', 'guru']);
    expect(uraiPeran('admin-palsu')).toEqual(['siswa']);
    expect(uraiPeran('')).toEqual(['siswa']);
    expect(uraiPeran(null)).toEqual(['siswa']);
    expect(uraiPeran('hubin guru')).toEqual(['guru', 'hubin']);
  });
  it('labelPeran menggabung label dengan plus', () => {
    expect(labelPeran('guru,kepsek')).toBe('Kepala Sekolah + Guru');
  });
  it('bisa: admin boleh akun, guru tidak; proktor hanya pantau', () => {
    expect(bisa('admin', 'akun')).toBe(true);
    expect(bisa('guru', 'akun')).toBe(false);
    expect(bisa('proktor', 'pantau')).toBe(true);
    expect(bisa('proktor', 'nilai')).toBe(false);
  });
  it('labelServerUntuk: peran tambahan butuh label guru, proktor tidak', () => {
    for (const p of ['kepsek', 'pengawassek', 'hubin', 'penguji', 'pengujiin'] as const) expect(labelServerUntuk([p])).toEqual(['guru']);
    expect(labelServerUntuk(['proktor'])).toEqual(['proktor']);
    expect(labelServerUntuk(['siswa'])).toEqual([]);
    expect(labelServerUntuk(['admin', 'guru'])).toEqual(['admin', 'guru']);
  });
});
