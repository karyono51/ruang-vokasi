import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Migrasi, { persen } from './Migrasi';
import { MODUL } from './data';

describe('menu React-TS', () => {
  it('menghitung porsi', () => { expect(persen(4438, 31542)).toBe(12); expect(persen(0, 0)).toBe(0); });
  it('membuka tab Progres dengan semua modul', () => {
    const h = renderToStaticMarkup(<Migrasi />);
    expect(h).toContain('Porsi TypeScript: 12%');
    MODUL.forEach(x => expect(h).toContain(x.nama));
    expect(h).toContain('Rincian PKL');
  });
});
