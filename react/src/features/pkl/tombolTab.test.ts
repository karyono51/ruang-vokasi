import { describe, expect, it } from 'vitest';
import { kotak, tab, tempat } from './tombolTab';

describe('tombol dan kotak saringan PKL', () => {
  it('peran yang hanya melihat tidak mendapat impor atau template', () => {
    expect(tab('nilai', ['imp', 'tpl', 'xls'], true).map((t) => t.label)).toEqual(['Ekspor Excel']);
    expect(tempat(true).map((t) => t.label)).toEqual(['Ekspor Excel', 'Cetak PDF']);
  });
  it('tab tanpa satuan memakai "data"', () => { expect(kotak('x', undefined, 0, 0, 0, 0, {})).toMatchObject({ item: [], buka: false, satuan: 'data' }); });
});
