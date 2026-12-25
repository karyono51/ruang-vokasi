import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Migrasi, { persen } from './Migrasi';
import { RENCANA } from './data';
import { TAHAP_PKL, UKURAN } from './ukuran';

describe('menu React-TS', () => {
  it('menghitung porsi', () => { expect(persen(4438, 31542)).toBe(12); expect(persen(0, 0)).toBe(0); });
  it('membuka tab Progres dengan semua modul dan tahap', () => {
    const h = renderToStaticMarkup(<Migrasi />);
    expect(h).toContain('Target: PKL 100% React-TS');
    [...UKURAN, ...RENCANA].forEach(x => expect(h).toContain(x.nama));
  });
  it('jumlah tahap sama dengan pkl.js', () => {
    expect(Object.values(TAHAP_PKL).reduce((a: number, b) => a + b, 0)).toBe(UKURAN.find(x => x.nama === 'PKL')!.js - 0);
  });
});
