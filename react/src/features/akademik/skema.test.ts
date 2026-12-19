import { describe, expect, it } from 'vitest';
import { periksaAkademik } from './skema';

const ok = { $id: 'k1', jenis: 'kelas', sekolah: 'MEDINA', nama: 'X TSM-1', ts: 1766000000000, oleh: 'u1', payload: '{"tingkat":"X"}' };

describe('skema akademik', () => {
  it('dokumen sah lolos (koleksi akademik dan akademik_sdm)', () => {
    expect(periksaAkademik('akademik', [ok, { ...ok, $id: 't1', jenis: 'tahun', nama: undefined, sekolah: undefined, oleh: undefined, payload: undefined }])).toEqual([]);
    expect(periksaAkademik('akademik_sdm', [{ ...ok, $id: 'g1', jenis: 'guru', payload: '{"nip":"1"}' }])).toEqual([]);
  });
  it('melaporkan kolom yang salah tanpa mengubah data', () => {
    const buruk = { ...ok, $id: 'k2', jenis: 'aneh', ts: -1, nama: 'x'.repeat(201), payload: '{rusak' };
    const salinan = JSON.stringify(buruk);
    const m = periksaAkademik('akademik', [ok, buruk]);
    expect(m).toHaveLength(1);
    expect(m[0].id).toBe('k2');
    expect(m[0].kolom.sort()).toEqual(['jenis', 'nama', 'payload', 'ts']);
    expect(JSON.stringify(buruk)).toBe(salinan);
  });
  it('payload yang bukan objek JSON (daftar, angka, teks) dilaporkan', () => {
    for (const p of ['[1]', '5', '"a"', 'null']) expect(periksaAkademik('akademik', [{ ...ok, payload: p }])[0]?.kolom).toEqual(['payload']);
  });
  it('ts harus bilangan bulat tidak negatif', () => {
    for (const ts of [1.5, '1', null, undefined]) expect(periksaAkademik('akademik', [{ ...ok, ts }])[0]?.kolom).toEqual(['ts']);
    expect(periksaAkademik('akademik', [{ ...ok, ts: 0 }])).toEqual([]);
  });
  it('jenis guru hanya sah di akademik_sdm, jenis lain hanya di akademik', () => {
    expect(periksaAkademik('akademik', [{ ...ok, jenis: 'guru' }])[0]?.kolom).toEqual(['jenis']);
    expect(periksaAkademik('akademik_sdm', [{ ...ok, jenis: 'kelas' }])[0]?.kolom).toEqual(['jenis']);
  });
  it('dokumen tanpa $id dan batas ukuran sekolah, oleh, payload', () => {
    expect(periksaAkademik('akademik', [{ ...ok, $id: '' }])[0]?.kolom).toEqual(['$id']);
    const m = periksaAkademik('akademik', [{ ...ok, sekolah: 'ABCDEFGHI', oleh: 'o'.repeat(65), payload: '{"a":"' + 'x'.repeat(60000) + '"}' }]);
    expect(m[0].kolom.sort()).toEqual(['oleh', 'payload', 'sekolah']);
  });
  it('bukan objek: dilaporkan sebagai dokumen, tidak melempar galat', () => {
    expect(periksaAkademik('akademik', [null, 5, 'x'] as unknown[])).toHaveLength(3);
  });
});
