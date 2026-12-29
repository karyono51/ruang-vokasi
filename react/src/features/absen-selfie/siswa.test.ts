import { describe, expect, it } from 'vitest';
import { awal, catatan, fotoSetelahGanti, layar, pesanHasil } from './siswa';

describe('absen selfie siswa', () => {
  it('jenis awal dan foto saat ganti jenis', () => {
    expect(awal(['masuk']).tipe).toBe('pulang');
    expect(awal(['masuk', 'pulang']).tipe).toBe('masuk');
    expect(fotoSetelahGanti('masuk', 'pulang', 'x')).toBe('');
    expect(fotoSetelahGanti('izin', 'sakit', 'x')).toBe('x');
  });
  it('data layar tanpa Alpa', () => {
    const d = layar({ label: { alpa: 'Alpa', masuk: 'Masuk' }, rn: 'X', tanggal: 't', jam: '07:00', tercatat: [{ tipe: 'masuk', jam: '06:50' }], f: { tipe: 'masuk' }, kirim: false, gps: '', pesan: '', ikon: '' });
    expect(d.jenis.map(j => j.k)).toEqual(['masuk']);
    expect(d.sudah).toBe(true);
  });
  it('catatan tanpa GPS dan pesan hasil', () => {
    const o = catatan({ id: 'i', me: { id: 's', nama: 'A' }, st: { rb: 'r' }, tanggal: 't', jam: 'j', tipe: 'masuk', f: { cat: ' a ' }, gps: null, jarak: null, lokasi: 'tidak', telat: true });
    expect([o.lat, o.cat]).toEqual([null, 'a']);
    expect(pesanHasil('Masuk', o, true)).toBe('Absen masuk tercatat. Kamu tercatat terlambat. Lokasi di luar zona sekolah, absen ditandai.');
  });
});
