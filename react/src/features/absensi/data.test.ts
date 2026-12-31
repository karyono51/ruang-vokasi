import { describe, expect, it } from 'vitest';
import { gabungGuru, isiKode, pakaiSelfie, ubahSesi, uraiKode } from './data';

describe('data absensi', () => {
  it('barcode bolak-balik dan menolak cek palsu', () => {
    expect(uraiKode(isiKode('s1'))).toBe('s1');
    expect(uraiKode('TBSM|s1|0000')).toBeNull();
  });
  it('selfie tidak menimpa isian guru; pulang saja tidak hadir', () => {
    const c = [{ sid: 'a', tanggal: 't', tipe: 'masuk' }, { sid: 'b', tanggal: 't', tipe: 'pulang' }];
    expect(pakaiSelfie({}, [{ id: 'a' }, { id: 'b' }], c, 't').a.s).toBe('H');
    expect(pakaiSelfie({ a: { s: 'A' } }, [{ id: 'a' }, { id: 'b' }], c, 't')).toEqual({ a: { s: 'A' } });
  });
  it('isian terbaru pengisi lain menang; hapus mengurangi hadir', () => {
    const obs = [{ id: 'lain', tipe: 'absen', kategori: 'hadir', tanggal: 't', pengamatId: 'g2', guru: 'G', payload: '{"rows":{"a":{"s":"S","t":2}}}' }];
    expect(gabungGuru({ a: { s: 'H', t: 1 } }, obs, 't', 'ini').a.oleh).toBe('G');
    expect(gabungGuru({}, obs, 't', 'lain').a).toBeUndefined();
    const p = { rows: {} };
    expect(ubahSesi(p, 'a', 'H', { c: ' x ' }, 5).hadir).toBe(1);
    expect(ubahSesi(p, 'a', null, {}, 6).berisi).toBe(false);
  });
});
