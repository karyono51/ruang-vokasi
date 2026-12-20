import { describe, expect, it } from 'vitest';
import { konfigBerlaku } from './daftar';
import type { ModulDaftar } from './daftar';
import { fotoWajibKosong, fotoWajibSemua, kesalahanJadwal, kosongkanJadwal, pengaturanAwal, pesanSimpan, pilihMode, rencanaSimpan, ringkasanSiswa, terapkanPaket, terapkanPengaturan, ubahFotoWajib, ubahIsian } from './pengaturan';

const modul = (o: Partial<ModulDaftar> = {}): ModulDaftar => ({ id: 'M', title: 'LKPD M', kelas: 'X', status: 'published', active: true, steps: [1], quiz: [1], checks: [['A', 'a'], ['B', 'b'], ['C', 'c']], ...o });

describe('draf awal', () => {
  it('bawaan: Ujian, tampil, kunci aktif, tanpa jadwal', () => {
    expect(pengaturanAwal(modul(), konfigBerlaku(modul(), true, null))).toEqual({
      tampil: true, mode: 'ujian', maxTry: 0, showKey: true, hideTeori: true, hideLangkah: true, hidePetunjuk: true, tahap: false, gKali: 1, fotoUjian: false, pandu: true,
      buka: '', tutup: '', semua: false, fotoWajib: [], kunci: true, pertBuka: 0,
    });
  });
  it('mengikuti modul: draft tersembunyi, tahap, foto wajib, kunci dimatikan', () => {
    const m = modul({ status: 'draft', mode: 'latihan', tahap: true, gKali: '2', fotoWajib: [2, 0], kunci: false, pertBuka: '3', buka: '2026-12-20T07:00' });
    const d = pengaturanAwal(m, konfigBerlaku(m, true, null));
    expect(d).toMatchObject({ tampil: false, mode: 'latihan', tahap: true, gKali: 2, fotoWajib: [2, 0], kunci: false, pertBuka: 3, buka: '2026-12-20T07:00' });
    expect(d.fotoWajib).not.toBe(m.fotoWajib);
  });
});

describe('paket cepat', () => {
  it('Latihan: tanpa batas, kunci dan panduan tampil, tanpa tahap; jadwal tak berubah', () => {
    const d = terapkanPaket({ mode: 'ujian', maxTry: 2, showKey: false, pandu: false, fotoUjian: true, tahap: true, gKali: 2, buka: 'B', tampil: true }, 'latihan');
    expect(d).toMatchObject({ mode: 'latihan', maxTry: 0, showKey: true, pandu: true, fotoUjian: false, tahap: false, gKali: 1, buka: 'B', tampil: true });
  });
  it('Ujian: 1 kesempatan, semua disembunyikan, foto wajib; gKali bawaan 1 hanya bila kosong', () => {
    expect(terapkanPaket({ gKali: undefined }, 'ujian')).toMatchObject({ mode: 'ujian', maxTry: 1, showKey: false, hideTeori: true, hideLangkah: true, hidePetunjuk: true, fotoUjian: true, gKali: 1 });
    expect(terapkanPaket({ gKali: 2 }, 'ujian').gKali).toBe(2);
  });
  it('draf asli tidak diubah', () => {
    const d = { mode: 'ujian', maxTry: 3 };
    terapkanPaket(d, 'latihan');
    expect(d).toEqual({ mode: 'ujian', maxTry: 3 });
  });
});

describe('ringkasan untuk siswa', () => {
  const m = { checks: [1, 2, 3] };
  it('Latihan', () => {
    expect(ringkasanSiswa(m, { mode: 'latihan', showKey: true, pandu: false, tampil: true })).toEqual([
      'Boleh diulang tanpa batas; nilai <b>tidak masuk</b> Rekap nilai',
      'Kunci dan pembahasan: <b>tampil</b>',
      'Panduan bertahap dan Bantuan angka acuan: <b>mati</b>',
      'Prasyarat masuk soal: <b>tampil</b>; Evaluasi: <b>tidak tampil</b> (hanya di Ujian)',
      'Status: <b>tampil ke siswa</b>',
    ]);
  });
  it('Ujian: kesempatan, yang disembunyikan, foto, alur, jadwal', () => {
    const li = ringkasanSiswa(m, { mode: 'ujian', maxTry: '2', hideTeori: true, hidePetunjuk: true, fotoUjian: true, tahap: true, gKali: '2', tampil: false, tutup: '2026-12-31T10:00' });
    expect(li[0]).toBe('Kesempatan mengirim: <b>2 kali</b>; nilai <b>masuk</b> Rekap nilai dan dikoreksi guru');
    expect(li[1]).toBe('Disembunyikan: <b>teori, petunjuk komponen, angka acuan</b>');
    expect(li[3]).toBe('Foto bukti: <b>wajib pada semua 3 komponen</b>');
    expect(li[4]).toBe('Alur: <b>Latihan dulu (KKM 2 kali berturut-turut), lalu otomatis Ujian di LKPD ini</b>');
    expect(li[5]).toBe('Status: <b>draft (disembunyikan)</b>; terjadwal');
  });
  it('Ujian tanpa batas, foto sebagian atau opsional', () => {
    expect(ringkasanSiswa(m, { mode: 'ujian', maxTry: 0 })[0]).toContain('tidak terbatas');
    expect(ringkasanSiswa(m, { mode: 'ujian', fotoWajib: [0, 2] })[3]).toBe('Foto bukti: <b>wajib pada 2 komponen</b>');
    expect(ringkasanSiswa(m, { mode: 'ujian' })[3]).toBe('Foto bukti: <b>opsional</b>');
  });
});

describe('menyimpan', () => {
  const draf = { mode: 'ujian', maxTry: '2', showKey: 0, hideTeori: 1, hideLangkah: 0, hidePetunjuk: 1, fotoUjian: true, pandu: undefined, tahap: true, gKali: '2', kunci: false, pertBuka: '4', fotoWajib: [2, 9, 0], tampil: true, buka: '2026-12-20T07:00', tutup: '' };
  it('penuh: semua bidang, foto wajib disaring dan diurut, jadwal kosong dihapus', () => {
    const src = { ...modul(), r: 1, d: 2, gerbang: { a: 1 }, tutup: 'lama' };
    const cp = terapkanPengaturan(src, draf, true);
    expect(cp).toMatchObject({ mode: 'ujian', maxTry: 2, showKey: false, hideTeori: true, hideLangkah: false, hidePetunjuk: true, fotoUjian: true, pandu: true, tahap: true, gKali: 2, kunci: false, pertBuka: 4, fotoWajib: [0, 2], status: 'published', active: true, buka: '2026-12-20T07:00' });
    expect('tutup' in cp || 'gerbang' in cp || 'r' in cp || 'd' in cp).toBe(false);
    expect('gerbang' in src && 'r' in src).toBe(true);
  });
  it('tanpa tahap: tahap dan gKali dihapus; mode Latihan juga menghapusnya', () => {
    expect('tahap' in terapkanPengaturan({ ...modul(), tahap: true, gKali: 2 }, { ...draf, tahap: false }, true)).toBe(false);
    expect('gKali' in terapkanPengaturan({ ...modul(), tahap: true, gKali: 2 }, { ...draf, mode: 'latihan' }, true)).toBe(false);
  });
  it('tidak penuh (terapkan ke semua): hanya mode, kesempatan, pembahasan, dan foto Ujian', () => {
    const src = { ...modul(), status: 'draft', tahap: true, buka: 'x', fotoWajib: [1] };
    const cp = terapkanPengaturan(src, draf, false);
    expect(cp).toMatchObject({ status: 'draft', tahap: true, buka: 'x', fotoWajib: [1], mode: 'ujian', maxTry: 2, fotoUjian: true });
    expect('kunci' in cp).toBe(false);
  });
  it('rencana: yang diedit penuh lebih dulu, lainnya hanya bila "terapkan ke semua"', () => {
    const kelas = [{ id: 'A' }, { id: 'B' }, { id: 'C' }];
    expect(rencanaSimpan('B', kelas, false)).toEqual([{ id: 'B', penuh: true }]);
    expect(rencanaSimpan('B', kelas, true)).toEqual([{ id: 'B', penuh: true }, { id: 'A', penuh: false }, { id: 'C', penuh: false }]);
    expect(pesanSimpan(1)).toBe('Pengaturan tersimpan');
    expect(pesanSimpan(3)).toBe('Pengaturan diterapkan ke 3 LKPD');
  });
  it('jadwal: tutup harus sesudah buka', () => {
    expect(kesalahanJadwal({ buka: '2026-12-20T10:00', tutup: '2026-12-20T10:00' })).toBe('Waktu tutup harus setelah waktu buka');
    expect(kesalahanJadwal({ buka: '2026-12-20T10:00', tutup: '2026-12-20T10:01' })).toBe('');
    expect(kesalahanJadwal({ buka: '', tutup: '2026-12-20T10:00' })).toBe('');
    expect(kesalahanJadwal({ buka: 'bukan tanggal', tutup: '2026-12-20T10:00' })).toBe('');
  });
});

describe('perubahan kecil pada draf', () => {
  it('isian, mode, jadwal, dan foto wajib; draf asli utuh', () => {
    const d = { mode: 'latihan', buka: 'B', tutup: 'T', fotoWajib: [1] };
    expect(ubahIsian(d, 'maxTry', '3').maxTry).toBe('3');
    expect(pilihMode(d, 'ujian').mode).toBe('ujian');
    expect(kosongkanJadwal(d)).toMatchObject({ buka: '', tutup: '' });
    expect(ubahFotoWajib(d, 0, true).fotoWajib).toEqual([1, 0]);
    expect(ubahFotoWajib(d, 1, false).fotoWajib).toEqual([]);
    expect(ubahFotoWajib({ fotoWajib: [1, 1] }, 1, true).fotoWajib).toEqual([1]);
    expect(fotoWajibSemua(d, [0, 0, 0]).fotoWajib).toEqual([0, 1, 2]);
    expect(fotoWajibKosong(d).fotoWajib).toEqual([]);
    expect(d).toEqual({ mode: 'latihan', buka: 'B', tutup: 'T', fotoWajib: [1] });
  });
});
