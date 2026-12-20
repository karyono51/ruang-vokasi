import { describe, expect, it } from 'vitest';
import { periksaLkpd } from './skema';

const hasil = { $id: 'a1', ts: 1766000000000, moduleId: 'LKPD-DDO-ALT-02', moduleTitle: 'Alat ukur', kelas: 'X', siswa: 'Siswa Satu', sid: 's1', score: 80, practice: 80, theory: 80, kompeten: true, payload: '{"a":1}', oleh: null, koreksi: null, umpan: null, verifOleh: null, verifTs: null };
const modul = { $id: 'LKPD-DDO-ALT-02', moduleId: 'LKPD-DDO-ALT-02', title: 'Alat ukur', kelas: 'X', fase: 'E', duration: 45, status: 'draft', active: true, payload: '{"steps":[]}', updatedAt: 1766000000000, updatedBy: null };
const bukti = { $id: 'b1', lkpdId: 'a1', sid: 's1', moduleId: 'LKPD-DDO-ALT-02', ts: 1766000000000, label: null, data: 'data:image/jpeg;base64,AAAA' };

describe('skema LKPD', () => {
  it('dokumen sah lolos di tiga koleksi (atribut opsional boleh null)', () => {
    expect(periksaLkpd('lkpd', [hasil, { ...hasil, $id: 'a2', koreksi: 90, umpan: 'baik', oleh: 'u1', verifOleh: 'g1', verifTs: 5 }])).toEqual([]);
    expect(periksaLkpd('lkpd_modules', [modul])).toEqual([]);
    expect(periksaLkpd('lkpd_bukti', [bukti, { ...bukti, label: 'Foto 1' }])).toEqual([]);
  });
  it('lkpd: melaporkan kolom yang salah tanpa mengubah data', () => {
    const buruk = { ...hasil, $id: 'a9', score: 101, kelas: 'XIIXIIXII', kompeten: 'ya', payload: '[1]', umpan: 'x'.repeat(1001), koreksi: -1 };
    const salinan = JSON.stringify(buruk);
    const m = periksaLkpd('lkpd', [hasil, buruk]);
    expect(m.length).toBe(1);
    expect(m[0].id).toBe('a9');
    expect(m[0].kolom.sort()).toEqual(['kelas', 'kompeten', 'koreksi', 'payload', 'score', 'umpan']);
    expect(JSON.stringify(buruk)).toBe(salinan);
  });
  it('payload harus objek JSON (daftar, angka, teks, null, rusak dilaporkan)', () => {
    for (const p of ['[1]', '5', '"a"', 'null', '{rusak']) {
      expect(periksaLkpd('lkpd', [{ ...hasil, payload: p }])[0]?.kolom).toEqual(['payload']);
      expect(periksaLkpd('lkpd_modules', [{ ...modul, payload: p }])[0]?.kolom).toEqual(['payload']);
    }
  });
  it('lkpd_modules: batas durasi 1 sampai 600, active boolean, kelas maksimal 16', () => {
    for (const duration of [0, 601, 1.5]) expect(periksaLkpd('lkpd_modules', [{ ...modul, duration }])[0]?.kolom).toEqual(['duration']);
    expect(periksaLkpd('lkpd_modules', [{ ...modul, duration: 600 }, { ...modul, duration: 1 }])).toEqual([]);
    expect(periksaLkpd('lkpd_modules', [{ ...modul, active: 1 }])[0]?.kolom).toEqual(['active']);
    expect(periksaLkpd('lkpd_modules', [{ ...modul, kelas: 'k'.repeat(17) }])[0]?.kolom).toEqual(['kelas']);
  });
  it('lkpd_bukti: lkpdId, sid, moduleId wajib terisi; data maksimal 300000', () => {
    expect(periksaLkpd('lkpd_bukti', [{ ...bukti, lkpdId: '' }])[0]?.kolom).toEqual(['lkpdId']);
    expect(periksaLkpd('lkpd_bukti', [{ ...bukti, sid: 's'.repeat(37) }])[0]?.kolom).toEqual(['sid']);
    expect(periksaLkpd('lkpd_bukti', [{ ...bukti, data: 'x'.repeat(300001) }])[0]?.kolom).toEqual(['data']);
  });
  it('dokumen tanpa $id, dan bukan objek: dilaporkan, tidak melempar galat', () => {
    expect(periksaLkpd('lkpd', [{ ...hasil, $id: '' }])[0]?.kolom).toEqual(['$id']);
    expect(periksaLkpd('lkpd', [null, 5, 'x'] as unknown[]).length).toBe(3);
  });
  it('angka nilai harus bilangan bulat 0 sampai 100', () => {
    for (const score of [1.5, '80', null, undefined, -1]) expect(periksaLkpd('lkpd', [{ ...hasil, score }])[0]?.kolom).toEqual(['score']);
    expect(periksaLkpd('lkpd', [{ ...hasil, score: 0 }, { ...hasil, score: 100 }])).toEqual([]);
  });
});
