import { describe, expect, it } from 'vitest';
import { boleh, bolehKoreksi, geser, kekurangan, kosong, salin, type Akun } from './aturan';
import { skemaLkpd, type Lkpd } from './skema';

let n = 0;
const buat = () => `uji-${++n}`;
const akun = (id: string, peran: Akun['peran'] = 'guru', sekolah = 'medina'): Akun => ({ id, nama: id, peran, sekolah });
const a = akun('guru-a'), b = akun('guru-b'), df = akun('guru-c', 'guru', 'df');
const terbit = (): Lkpd => ({ ...kosong(a, buat), status: 'terbit' });

describe('E-LKPD Mandiri', () => {
  it('guru lain hanya melihat dan menyalin', () => {
    const l = terbit();
    expect(['lihat', 'salin', 'ubah', 'hapus'].map(x => boleh(b, l, x as 'lihat'))).toEqual([true, true, false, false]);
    expect(boleh(b, { ...l, status: 'draf' }, 'lihat')).toBe(false);
  });
  it('sekolah lain tidak melihat kecuali dibagikan', () => {
    expect(boleh(df, terbit(), 'lihat')).toBe(false);
    expect(boleh(df, { ...terbit(), dibagikan: true }, 'salin')).toBe(true);
  });
  it('master hanya diubah admin; siswa hanya melihat yang terbit', () => {
    const m = { ...terbit(), master: true, pemilik: '' };
    expect(boleh(a, m, 'ubah')).toBe(false);
    expect(boleh(akun('x', 'admin'), m, 'ubah')).toBe(true);
    expect(boleh(akun('s', 'siswa'), terbit(), 'salin')).toBe(false);
  });
  it('salinan menjadi draf milik penyalin dan tidak terikat aslinya', () => {
    const l = { ...terbit(), k3: [{ id: 'k3-1', teks: 'Pakai sarung tangan' }] };
    const s = salin(b, l, 'Pak A', buat);
    s.k3[0].teks = 'lain';
    expect([s.pemilik, s.status, s.asal?.id, l.k3[0].teks]).toEqual(['guru-b', 'draf', l.id, 'Pakai sarung tangan']);
  });
  it('mengurutkan tanpa mengubah ID', () => {
    const l = { ...terbit(), k3: [{ id: 'k3-a', teks: 'a' }, { id: 'k3-b', teks: 'b' }] };
    expect(geser(l, 'k3', 'k3-b', -1).k3.map(x => x.id)).toEqual(['k3-b', 'k3-a']);
    expect(geser(l, 'k3', 'k3-a', -1)).toBe(l);
  });
  it('cek terbit dan skema', () => {
    expect(kekurangan(kosong(a, buat))).toHaveLength(7);
    const l = { ...kosong(a, buat), k3: [{ id: 'sama', teks: 'a' }], soal: [{ id: 'sama', teks: 'b', skor: 10 }] };
    expect(skemaLkpd.safeParse(l).success).toBe(false);
    expect(skemaLkpd.safeParse(kosong(a, buat)).success).toBe(true);
  });
});

it('koreksi: pemilik, guru kelas, admin', () => {
  const l = { ...terbit(), kelas: 'XI' };
  expect([bolehKoreksi(a, l), bolehKoreksi(b, l), bolehKoreksi(b, l, ['XI']), bolehKoreksi(df, l, ['XI'])]).toEqual([true, false, true, false]);
});
