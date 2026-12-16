import { describe, expect, it } from 'vitest';
import { periksa } from './skema';

describe('periksa', () => {
  it('meloloskan data lama yang sah', () => {
    expect(periksa({
      tempat: [{ id: 't', nama: 'Bengkel', radius: '200', lat: '', lng: null }],
      absen: [{ id: 'a', sid: 's', tanggal: '2026-12-16', tipe: 'masuk', tambahan: 1 }],
      setelan: [{}],
    })).toEqual([]);
  });
  it('melaporkan dokumen rusak', () => {
    expect(periksa({ absen: [{ id: 'a', sid: '', tanggal: '16/12/2026', tipe: 'masuk' }] }))
      .toEqual([{ jenis: 'absen', id: 'a', kolom: ['sid', 'tanggal'] }]);
  });
});
