import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DaftarKelola, KepalaKelola, saringKelola, type ItemKelola } from './Kelola';

const m = (id: string, x: Partial<ItemKelola> = {}): ItemKelola => ({ id, judul: 'LKPD ' + id, unit: 'Unit', waktu: '90 menit', isi: '5 langkah', mode: 'Ujian', tampil: true, kumpul: 0, koreksi: 0, elemen: '', urut: 0, ...x });

describe('Kelola LKPD', () => {
  const data = [m('a'), m('b', { koreksi: 2 }), m('c', { tampil: false })];
  it('menyaring dan mendahulukan yang perlu dikoreksi', () => {
    expect(saringKelola(data, '', 'semua').map((x) => x.id)).toEqual(['b', 'a', 'c']);
    expect(saringKelola(data, 'lkpd c', 'semua').map((x) => x.id)).toEqual(['c']);
    expect(saringKelola(data, '', 'sembunyi').map((x) => x.id)).toEqual(['c']);
    expect(saringKelola(data, '', 'koreksi').map((x) => x.id)).toEqual(['b']);
  });
  it('memakai data-act lama agar penangan klik tetap bekerja', () => {
    const h = renderToStaticMarkup(<DaftarKelola judul="Kelas X" sub="" tata={false} item={data} />);
    for (const a of ['lkc-new', 'lkc-rekap', 'lks-tata', 'lks-open', 'lk-toggle']) expect(h).toContain(`data-act="${a}"`);
    const k = renderToStaticMarkup(<KepalaKelola id="a" judul="J" info="I" tampil ekspor reset={false} hapus />);
    expect(k).toContain('data-act="lks-hapus"');
    expect(k).not.toContain('lks-reset');
  });
});
