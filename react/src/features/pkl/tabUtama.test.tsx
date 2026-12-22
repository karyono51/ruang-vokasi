import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TabTempat, TabTugas, type DataTabTempat, type DataTabTugas } from './TabUtama';

const saring = { item: [], buka: false, aktif: 0, tampil: 0, total: 0, satuan: 'data' };
const tempat: DataTabTempat = { judul: 'Daftar tempat PKL (0)', bimbingan: false, tombol: [{ impor: true, xls: true, act: '', v: '', label: 'Impor Excel' }, { act: 'pkl-xls-tempat', v: '', label: 'Ekspor Excel' }], saring, koord: { jumlah: 1, total: 2, saringAktif: false }, daftar: { tempat: [], kosong: 'Belum ada tempat PKL.' } };
const tugas: DataTabTugas = { judul: 'Penempatan siswa (0)', tombol: [], saring, cepat: null, belum: null, daftar: { tugas: [], kosong: '-' } };

describe('bingkai tab Tempat dan Penempatan', () => {
  it('memakai penanda impor Tempat dan memuat peringatan koordinat', () => {
    const h = renderToStaticMarkup(<TabTempat {...tempat} />);
    expect(h).toContain('data-pkximp=""');
    expect(h).not.toContain('data-pkoimp');
    expect(h).toContain('1 dari 2 tempat belum berkoordinat.');
    expect(h).toContain('data-act="pkl-koord-belum"');
  });
  it('tanpa hak penempatan: hanya catatan, tanpa tombol tambah', () => {
    const h = renderToStaticMarkup(<TabTugas {...tugas} />);
    expect(h).toContain('Penempatan diatur oleh Admin atau Wakasek Hubin.');
    expect(h).not.toContain('pkl-new');
  });
});
