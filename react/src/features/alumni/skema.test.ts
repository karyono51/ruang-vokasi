import { describe, expect, it } from 'vitest';
import { periksaAlumni } from './skema';

const ok = { $id: 'a1', nisn: '0061234567', nama: 'Budi', tahun: 2024, status: 'kuliah', payload: '{"t":{}}' };

describe('skema alumni', () => {
  it('dokumen sah lolos', () => {
    expect(periksaAlumni([ok, { ...ok, $id: 'a2', tahun: '', status: '', payload: undefined }])).toEqual([]);
  });
  it('melaporkan kolom yang salah tanpa mengubah data', () => {
    const buruk = { ...ok, $id: 'a3', nisn: '123', status: 'aneh', payload: '{rusak' };
    const salinan = JSON.stringify(buruk);
    const m = periksaAlumni([ok, buruk]);
    expect(m).toHaveLength(1);
    expect(m[0].id).toBe('a3');
    expect(m[0].kolom.sort()).toEqual(['nisn', 'payload', 'status']);
    expect(JSON.stringify(buruk)).toBe(salinan);
  });
});
