import { describe, expect, it } from 'vitest';
import { gerbangTahap, halamanDaftar, infoKelas, kartuLkpd, kelasAktif, konfigBerlaku, konfigDasar, kunciJadwal, labelWaktu, modulKelas, modeRekam, nilaiRekam, nomorLkpd, urutkanElemen } from './daftar';
import type { KonteksKartu, ModulDaftar, RekamDaftar } from './daftar';

const modul = (id: string, o: Partial<ModulDaftar> = {}): ModulDaftar => ({ id, title: 'LKPD ' + id, unit: 'U', kelas: 'X', status: 'published', active: true, duration: 90, steps: [1, 2, 3], quiz: [1, 2], ...o });
const rek = (ts: number, score: number, mode: 'ujian' | 'latihan', o: Partial<RekamDaftar> = {}): RekamDaftar => ({ moduleId: 'M', sid: 'u1', ts, score, payload: JSON.stringify({ mode }), ...o });
const SEKARANG = new Date('2026-12-20T10:00:00').getTime();
const kn = (o: Partial<KonteksKartu> = {}): KonteksKartu => ({ staf: false, rekam: [], sid: 'u1', kkm: 75, sekarang: SEKARANG, ...o });

describe('konfigurasi dan kiriman', () => {
  it('bawaan: Ujian, tanpa batas kesempatan, semua penyembunyian aktif', () => {
    expect(konfigDasar({})).toMatchObject({ mode: 'ujian', maxTry: 0, showKey: true, hideTeori: true, tahap: false, gKali: 1, pandu: true });
    expect(konfigDasar({ mode: 'latihan', maxTry: '3', gKali: '2' })).toMatchObject({ mode: 'latihan', maxTry: 3, gKali: 2 });
    expect(konfigDasar({ maxTry: -4 }).maxTry).toBe(0);
  });
  it('nilai memakai koreksi guru bila ada; mode kiriman dari payload', () => {
    expect(nilaiRekam({ ts: 1, score: 60, koreksi: 80 })).toBe(80);
    expect(nilaiRekam({ ts: 1, score: 60, koreksi: '' })).toBe(60);
    expect(modeRekam({ payload: JSON.stringify({ mode: 'latihan' }) })).toBe('latihan');
    expect(modeRekam({ payload: '{rusak' })).toBe('ujian');
    expect(modeRekam({ payload: { mode: 'latihan' } })).toBe('latihan');
  });
});

describe('tahap Latihan sebelum Ujian', () => {
  const m = modul('M', { tahap: true, gKali: 2 });
  it('tanpa tahap atau mode Latihan: tidak ada gerbang', () => {
    expect(gerbangTahap(modul('M'), [], 75)).toBe(null);
    expect(gerbangTahap(modul('M', { tahap: true, mode: 'latihan' }), [], 75)).toBe(null);
  });
  it('butuh dua latihan lulus berturut-turut', () => {
    expect(gerbangTahap(m, [rek(1, 90, 'latihan')], 75)).toMatchObject({ need: 2, run: 1, ok: false, remedial: false });
    expect(gerbangTahap(m, [rek(1, 90, 'latihan'), rek(2, 80, 'latihan')], 75)).toMatchObject({ run: 2, ok: true });
    expect(gerbangTahap(m, [rek(1, 90, 'latihan'), rek(2, 40, 'latihan'), rek(3, 90, 'latihan')], 75)).toMatchObject({ run: 1, ok: false });
  });
  it('Ujian gagal membuat remedial: hanya latihan sesudahnya dihitung; waktu yang sama tidak dihitung', () => {
    expect(gerbangTahap(m, [rek(1000, 50, 'ujian'), rek(1000, 90, 'latihan')], 75)).toMatchObject({ run: 0, remedial: true });
    expect(gerbangTahap(m, [rek(1000, 50, 'ujian'), rek(1001, 90, 'latihan'), rek(1002, 90, 'latihan')], 75)).toMatchObject({ run: 2, ok: true, remedial: true });
  });
  it('jatah Ujian habis: gerbang null', () => {
    expect(gerbangTahap(modul('M', { tahap: true, maxTry: 1 }), [rek(1, 50, 'ujian')], 75)).toBe(null);
  });
  it('siswa yang belum lulus tahap melihat LKPD sebagai Latihan; guru tidak', () => {
    const g = gerbangTahap(m, [], 75);
    expect(konfigBerlaku(m, false, g)).toMatchObject({ mode: 'latihan', maxTry: 0, showKey: true });
    expect(konfigBerlaku(m, true, null).mode).toBe('ujian');
  });
});

describe('jadwal dan label', () => {
  it('terkunci sebelum buka dan sesudah tutup', () => {
    const c = { buka: '2026-12-21T07:00:00', tutup: '' };
    expect(kunciJadwal(c, SEKARANG)).toMatch(/^Belum dibuka\. Dibuka /);
    expect(kunciJadwal({ buka: '', tutup: '2026-12-19T17:00:00' }, SEKARANG)).toMatch(/^Sudah ditutup sejak /);
    expect(kunciJadwal({ buka: 'bukan tanggal', tutup: '' }, SEKARANG)).toBe('');
    expect(kunciJadwal({ buka: '', tutup: '' }, SEKARANG)).toBe('');
  });
  it('label waktu: JP dan pertemuan untuk v2, selain itu menit', () => {
    expect(labelWaktu({ duration: 90 })).toBe('90 menit');
    expect(labelWaktu({ duration: 90, v2: { jp: 20, pertemuan: [1, 2, 3, 4, 5] } })).toBe('20 JP · 5 pertemuan');
  });
});

describe('pemilihan dan urutan', () => {
  const semua = [modul('LKPD-A-10'), modul('LKPD-A-2'), modul('LKPD-A-3', { status: 'draft' }), modul('LKPD-B-1', { kelas: 'XI' }), modul('LKPD-A-4', { active: false })];
  it('siswa hanya melihat yang terbit dan aktif; urut menurut nomor akhir', () => {
    expect(modulKelas(semua, 'X', false).map((m) => m.id)).toEqual(['LKPD-A-2', 'LKPD-A-10']);
    expect(modulKelas(semua, 'X', true).map((m) => m.id)).toEqual(['LKPD-A-2', 'LKPD-A-3', 'LKPD-A-4', 'LKPD-A-10']);
    expect(modulKelas(semua, 'X', true, (m) => m.id !== 'LKPD-A-2').length).toBe(3);
    expect(nomorLkpd('abc')).toBe(999);
  });
  it('kelas aktif dan info kelas', () => {
    expect(kelasAktif(['X', 'XI'], 'XII')).toBe('X');
    expect(kelasAktif(['X', 'XI'], 'XI')).toBe('XI');
    expect(infoKelas({}, 'ZZ')).toEqual({ judul: 'Kelas ZZ', sub: '' });
  });
  it('urut Elemen CP: kartu tanpa elemen di akhir, urutan semula dipertahankan', () => {
    const k = (id: string, urut: number | null) => ({ ...kartuLkpd(modul(id), kn()), elemen: urut === null ? null : { urut, label: 'E' + urut } });
    expect(urutkanElemen([k('a', null), k('b', 5), k('c', 1), k('d', 5)]).map((x) => x.id)).toEqual(['c', 'b', 'd', 'a']);
    expect(urutkanElemen([k('a', null), k('b', null)]).map((x) => x.id)).toEqual(['a', 'b']);
  });
});

describe('kartu LKPD', () => {
  it('siswa, belum mengerjakan: Ujian, Belum dikerjakan, tombol Mulai praktik', () => {
    const k = kartuLkpd(modul('M'), kn());
    expect(k.tag).toEqual([{ k: 'warn', t: 'Ujian' }]);
    expect(k.status).toEqual([{ k: 'plain', t: 'Belum dikerjakan' }]);
    expect(k.aksi).toEqual([{ act: 'lkc-open', v: 'M', primer: true, label: 'Mulai praktik' }]);
    expect(k.ringkas).toBe('3 langkah, 2 soal');
  });
  it('siswa, nilai Ujian: Kompeten bila nilai >= KKM; Menunggu guru sebelum dikoreksi', () => {
    const baru = kartuLkpd(modul('M'), kn({ rekam: [rek(1, 80, 'ujian')] }));
    expect(baru.status).toEqual([{ k: 'ok', t: 'Kompeten · 80' }, { k: 'plain', t: 'Menunggu guru' }]);
    expect(baru.kelasKartu).toBe('st-ok');
    const koreksi = kartuLkpd(modul('M'), kn({ rekam: [rek(1, 80, 'ujian', { koreksi: 60 })] }));
    expect(koreksi.status).toEqual([{ k: 'bad', t: 'Belum kompeten · 60' }]);
    expect(koreksi.kelasKartu).toBe('st-bad');
    expect(koreksi.aksi[0].label).toBe('Buka lagi');
  });
  it('siswa, kesempatan habis: Lihat materi', () => {
    const k = kartuLkpd(modul('M', { maxTry: 1 }), kn({ rekam: [rek(1, 50, 'ujian')] }));
    expect(k.tag).toContainEqual({ k: 'bad', t: 'Kesempatan 1/1' });
    expect(k.aksi[0].label).toBe('Lihat materi');
  });
  it('siswa, di luar jadwal: tidak ada tombol, ada alasan', () => {
    const k = kartuLkpd(modul('M', { buka: '2027-01-01T07:00:00' }), kn());
    expect(k.kunci).toMatch(/^Belum dibuka/);
    expect(k.aksi).toEqual([]);
  });
  it('siswa, LKPD bertahap: penanda Tahap 1 dengan kemajuan', () => {
    const k = kartuLkpd(modul('M', { tahap: true, gKali: 2 }), kn({ rekam: [rek(1, 90, 'latihan')] }));
    expect(k.tag).toContainEqual({ k: 'warn', t: 'Tahap 1: Latihan 1/2' });
    expect(k.tag[0]).toEqual({ k: 'ok', t: 'Latihan' });
    expect(k.aksi[0].label).toBe('Latihan lagi');
  });
  it('guru: ringkasan pengumpulan, tombol lengkap, penanda Tampil', () => {
    const rekam = [rek(1, 80, 'ujian'), rek(2, 60, 'ujian', { koreksi: 70 }), rek(3, 90, 'latihan'), rek(4, 90, 'ujian', { sid: 'u2' })];
    const k = kartuLkpd(modul('M'), kn({ staf: true, rekam }));
    expect(k.status).toEqual([{ k: 'plain', t: '3 pengumpulan · rata-rata 80 · 2 belum dikoreksi · 1 percobaan latihan' }]);
    expect(k.tampil).toEqual({ k: 'ok', t: 'Tampil' });
    expect(k.aksi.map((a) => a.label)).toEqual(['Buka LKPD', 'Pratinjau', 'Edit', 'Pengaturan', 'Sembunyikan']);
    expect(kartuLkpd(modul('M', { status: 'draft' }), kn({ staf: true })).aksi.pop()?.label).toBe('Tampilkan');
  });
  it('guru: Ekspor setelah Edit dan Analisis sebelum Pengaturan bila pembungkus aktif', () => {
    const k = kartuLkpd(modul('M'), kn({ staf: true, ekspor: true, analisis: true }));
    expect(k.aksi.map((a) => a.label)).toEqual(['Buka LKPD', 'Pratinjau', 'Edit', 'Ekspor', 'Analisis', 'Pengaturan', 'Sembunyikan']);
    expect(k.aksi[3].lewat).toBe('lkio');
  });
  it('guru: penanda bertahap dan foto wajib', () => {
    const k = kartuLkpd(modul('M', { tahap: true, gKali: 2, fotoWajib: [0, 1] }), kn({ staf: true }));
    expect(k.tag.map((t) => t.t)).toEqual(['Ujian', 'Bertahap: Latihan ≥ KKM 2× berturut-turut lalu Ujian', 'Foto wajib 2 item']);
  });
});

describe('halaman daftar', () => {
  it('catatan dan tombol atas mengikuti peran; teks kosong untuk kelas tanpa LKPD', () => {
    const s = halamanDaftar([], { judul: 'Kelas X', sub: 'Fase E' }, 1, kn());
    expect(s.kosong).toBe('Belum ada LKPD tampil untuk kelas ini. Hubungi guru.');
    expect(s.catatan).toMatch(/LKPD di sini khusus kelas kamu\.$/);
    expect(s.tombolAtas.map((a) => a.label)).toEqual(['Riwayat saya']);
    const g = halamanDaftar([modul('M')], { judul: 'Kelas X', sub: '' }, 3, kn({ staf: true }));
    expect(g.catatan).toMatch(/^Mode guru: .*Ganti kelas lewat menu di dasbor\.$/);
    expect(g.tombolAtas.map((a) => a.label)).toEqual(['+ LKPD baru', 'Rekap kelas', 'Tampilkan semua', 'Sembunyikan semua']);
    expect(g.jumlah).toBe(1);
  });
});
