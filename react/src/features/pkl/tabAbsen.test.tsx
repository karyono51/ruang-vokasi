import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import TabAbsen, { type DataTabAbsen } from './TabAbsen';

const dasar: DataTabAbsen = {
  uji: null, tanggal: '2026-12-22', koreksi: { boleh: false, baris: [] }, tombol: [],
  saring: { item: [], buka: false, aktif: 0, tampil: 0, total: 0, satuan: 'catatan' },
  absen: { harian: [], ringkas: '', catatan: [], kosong: 'Kosong' },
};
const gambar = (d: Partial<DataTabAbsen>) => renderToStaticMarkup(<TabAbsen {...dasar} {...d} />);

describe('bingkai tab absensi', () => {
  it('menyembunyikan uji coba dari selain admin', () => { expect(gambar({})).not.toContain('pkuji'); });
  it('mematikan tombol uji bila tidak ada siswa', () => {
    expect(gambar({ uji: { siswa: [], hari: '2026-12-22' } })).toMatch(/data-act="pkl-uji" disabled=""/);
  });
  it('memuat keterangan saringan aktif dan tombol setel ulang', () => {
    const h = gambar({ saring: { item: [{ kunci: 'kelas', label: 'Kelas', judul: 'Saring: Kelas', cur: 'XII', opsi: [{ v: 'XII', l: 'XII', ket: '' }] }], buka: true, aktif: 1, tampil: 2, total: 5, satuan: 'catatan' } });
    expect(h).toContain('data-pksar="absen" open=""');
    expect(h).toContain('data-act="pkl-flt-reset"');
  });
});
