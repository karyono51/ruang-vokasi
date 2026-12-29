import { describe, expect, it } from 'vitest';
import { nilaiLokasi, periksa, zonaWajib } from './kirim';

const k = { peran: 'siswa', aktif: true, pkl: false, hariIni: '2026-12-29', tercatat: [] as string[] };
const foto = { tipe: 'masuk', foto: 'x', fotoTgl: '2026-12-29', fotoLangsung: true };
const s = { lat: '-6.9', lng: '107.6', radius: 100, tolak: 'tolak' };
const g = { lat: 0, lng: 0, acc: 50 };

describe('kirim absen selfie', () => {
  it('menerima isian lengkap', () => expect(periksa(foto, k)).toBeNull());
  it('menolak peran, alpa, dan PKL', () => {
    expect(periksa(foto, { ...k, peran: 'guru' })?.pesan).toContain('siswa');
    expect(periksa({ ...foto, tipe: 'alpa' }, k)?.pesan).toContain('Pilih');
    expect(periksa(foto, { ...k, pkl: true })?.pesan).toContain('PKL');
  });
  it('membuang foto galeri atau foto kemarin', () => {
    expect(periksa({ ...foto, fotoLangsung: false }, k)?.buangFoto).toBe(true);
    expect(periksa({ ...foto, fotoTgl: '2026-12-28' }, k)?.buangFoto).toBe(true);
  });
  it('keterangan, ganda, dan urutan', () => {
    expect(periksa({ tipe: 'sakit', cat: ' ' }, k)?.pesan).toBe('Isi keterangan sakit.');
    expect(periksa(foto, { ...k, tercatat: ['masuk'] })?.pesan).toContain('sudah tercatat');
    expect(periksa({ ...foto, tipe: 'pulang' }, k)?.pesan).toContain('belum tercatat');
  });
  it('zona: batas radius ditambah akurasi', () => {
    expect(nilaiLokasi('masuk', s, g, () => 150)).toEqual({ jarak: 150, lokasi: 'ya', tolak: '' });
    expect(nilaiLokasi('masuk', s, g, () => 151).tolak).toContain('ditolak');
    expect(nilaiLokasi('masuk', s, null, () => 0).tolak).toContain('belum terbaca');
    expect(nilaiLokasi('masuk', s, { ...g, acc: 501 }, () => 0).tolak).toContain('Akurasi');
    expect(nilaiLokasi('izin', s, null, () => 0).tolak).toBe('');
    expect(zonaWajib('masuk', { ...s, tolak: 'tandai' })).toBe(false);
  });
});
