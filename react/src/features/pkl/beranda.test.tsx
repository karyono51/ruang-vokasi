import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import Beranda, { type DataBerandaSiswa, type DataBerandaStaf } from './Beranda';

const siswa: DataBerandaSiswa = {
  peran: 'siswa', ditempatkan: true, ringkas: 'Minggu ke-2 · CV Maju', baru: 1,
  kontak: [{ label: 'Guru pembimbing', nama: 'Pak Budi', wa: '6281234567890', tel: '' }, { label: 'Kantor/bengkel', nama: 'CV Maju', wa: '', tel: '' }],
  templat: [{ label: 'Izin', href: 'https://wa.me/6281234567890?text=a' }, { label: 'Jahat', href: 'javascript:alert(1)' }],
  pesan: [{ id: 'p1', judul: '<b>Besok</b> kunjungan', isi: 'Bawa jurnal', dari: 'Pak Budi', tanggal: '2026-12-17', penting: true, baru: true }],
  catatan: [{ tanggal: '2026-12-16', cat: 'Rapikan tulisan', dari: 'Pak Budi' }],
};
const staf: DataBerandaStaf = {
  peran: 'staf', tanggal: '2026-12-17', boleh: true, hp: '0812',
  ringkas: { siswa: 2, hadir: 1, belum: 1, menunggu: 1, kendala: 1 },
  perhatian: [{ kunci: 'kendala', teks: '1 siswa menulis kendala', item: [{ id: 'j1', nama: 'Ani', ket: 'oli bocor' }] }],
  baris: [{ sid: 's1', nama: 'Ani', kelas: 'XII TBSM 1', tempat: 'CV Maju', status: 'Belum absen', tone: 'warn', jurnal: '', menunggu: 0 }],
  sisa: 0, terkirim: [{ grup: 'g1', judul: 'Jadwal', untuk: 'Semua siswa bimbingan', tanggal: '2026-12-17', penting: false, jml: 2 }], kosong: '',
};

describe('Beranda PKL', () => {
  it('siswa: pesan di-escape, tautan hanya wa.me, penanda Baru dan Penting', () => {
    const h = renderToStaticMarkup(<Beranda {...siswa} />);
    expect(h).toContain('&lt;b&gt;Besok&lt;/b&gt;');
    expect(h).toContain('href="https://wa.me/6281234567890"');
    expect(h).not.toContain('javascript:');
    expect(h).toContain('pk-bd-msg penting baru');
    expect(h).toContain('kontak belum tersedia');
  });
  it('staf: tombol memakai data-act yang ditangani pkl.js', () => {
    const h = renderToStaticMarkup(<Beranda {...staf} />);
    expect(h).toContain('data-act="pkl-pesan-baru"');
    expect(h).toContain('data-act="pkl-edit" data-k="jurnalcat" data-v="j1"');
    expect(h).toContain('data-act="pkl-pesan-siswa" data-v="s1"');
    expect(h).toContain('data-act="pkl-pesan-hapus" data-v="g1"');
  });
  it('staf tanpa hak kirim (hanya lihat): tidak ada tombol pesan', () => {
    const h = renderToStaticMarkup(<Beranda {...staf} boleh={false} />);
    expect(h).not.toContain('pkl-pesan-');
  });
});
