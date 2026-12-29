import { describe, expect, it } from 'vitest';
import { aksi, awal, catatan, fotoSetelahGanti, layar, pesanHasil } from './siswa';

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
  it('tombol: ganti jenis mengosongkan selfie, tombol guru diteruskan', () => {
    let n = 0;
    const d = { buka() {}, kePkl() {}, jurnal() {}, tutup() {}, gambar() { n++; }, gps() {}, kirim() {}, kamera: () => false, pilihBerkas() { n += 10; }, zoom() {} };
    const s = { f: { tipe: 'masuk', foto: 'x' }, msg: 'm' };
    expect(aksi('aks-tipe', 'izin', s, d)).toBe(true);
    expect([s.f.foto, s.f.tipe, s.msg, n]).toEqual(['', 'izin', '', 1]);
    aksi('aks-foto', '', s, d);
    expect(n).toBe(11);
    expect(aksi('aks-simpan', '', s, d)).toBe(false);
  });
});

import { rekap } from './siswa';

it('rekap siswa: selfie dihitung, isian guru diutamakan, akun lain diabaikan', () => {
  const s = [{ tanggal: '2026-12-28', status: 'I', mapel: 'Kehadiran', guru: 'G' }];
  const c = ['2026-12-28', '2026-12-29'].map(tanggal => ({ sid: 'a', tanggal, tipe: 'masuk', jam: '07:00' }));
  const r = rekap(s, [...c, { sid: 'b', tanggal: '2026-12-30', tipe: 'masuk' }], 'a', '2026-12-28', '2027-01-03');
  expect(r.map(x => x.status)).toEqual(['I', 'Selfie', 'H']);
});
