import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Migrasi, { persen } from './Migrasi';
import { GELOMBANG } from './data';
import { TAHAP_PKL, UKURAN } from './ukuran';

describe('menu React-TS', () => {
  it('menghitung porsi', () => { expect(persen(4438, 31542)).toBe(12); expect(persen(0, 0)).toBe(0); });
  it('membuka tab Rencana lebih dulu dengan semua gelombang', () => {
    const h = renderToStaticMarkup(<Migrasi />);
    expect(h).toContain('Acuan utama migrasi');
    GELOMBANG.forEach(g => expect(h).toContain(g.fokus));
  });
  it('gelombang hanya merujuk modul yang diukur', () => {
    const nama = UKURAN.map(u => u.nama);
    GELOMBANG.flatMap(g => g.modul ?? []).forEach(m => expect(nama).toContain(m));
    GELOMBANG.forEach(g => expect(Boolean(g.modul) !== Boolean(g.status)).toBe(true));
  });
  it('jumlah tahap sama dengan pkl.js', () => {
    expect(Object.values(TAHAP_PKL).reduce((a: number, b) => a + b, 0)).toBe(UKURAN.find(x => x.nama === 'PKL')!.js - 0);
  });
});

import { CATATAN as C_, VERSI as V_ } from './data';
it('Riwayat memuat catatan untuk versi berjalan', () => { expect(C_[0]!.startsWith(`Versi ${V_}:`)).toBe(true); });
