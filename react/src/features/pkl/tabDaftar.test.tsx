import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TabNilai, type DataTabNilai } from './TabDaftar';

const d: DataTabNilai = { jumlah: '0', semua: '', tombol: [], saring: { item: [], buka: false, aktif: 0, tampil: 0, total: 0, satuan: 'nilai' }, daftar: { nilai: [], kosong: 'Belum ada nilai.' } };

describe('bingkai tab Nilai', () => {
  it('tanpa nilai: hanya tombol tambah', () => {
    const h = renderToStaticMarkup(<TabNilai {...d} />);
    expect(h).toContain('data-act="pkl-new" data-k="nilai"');
    expect(h).not.toContain('pkl-pdf-nilai');
  });
  it('ada nilai: tombol PDF semua', () => {
    expect(renderToStaticMarkup(<TabNilai {...d} semua="PDF semua nilai" />)).toContain('data-act="pkl-pdf-nilai" data-v="semua"');
  });
});
