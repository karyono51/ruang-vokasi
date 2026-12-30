import { describe, expect, it, vi } from 'vitest';
import { gabungJurnal, muatArsip, segarkan, tambahArsip, type WadahArsip } from './muat';
import { hariPkl } from './siswa';

describe('data layar selfie', () => {
  it('jurnal belum terkirim tidak tertimpa', () => {
    const lokal = [{ id: 'a', r: 0, v: 'hp' }, { id: 'b', r: 1, sid: 's', tanggal: 't', ts: 1 }];
    const r = gabungJurnal([{ id: 'a', v: 'server' }], lokal, 's', 't', 100000);
    expect(r).toEqual([lokal[0]]);
  });
  it('catatan server diutamakan atas arsip', () => {
    expect(tambahArsip([{ id: 'a' }], [{ id: 'a' }, { id: 'b' }]).map((x) => x.id)).toEqual(['a', 'b']);
  });
  it('arsip dibaca bertahap', async () => {
    const X: WadahArsip = { st: 0, L: [], pesan: '' };
    await muatArsip(X, {
      panggil: async (m) => (m ? { dokumen: [{ id: 2 }] } : { dokumen: [{ id: 1 }], lanjut: 1 }),
      urai: (d) => d, masihSama: () => true, gambar: () => {},
    });
    expect([X.st, X.L.length]).toEqual([2, 2]);
  });
  it('segarkan ditahan bila baru diperbarui', async () => {
    const muatSemua = vi.fn(), toast = vi.fn();
    await segarkan({ segarT: Date.now() }, {
      sedangMuat: false, hariIni: '', muatSemua, catatGalat: () => {}, muatHari: async () => 0,
      catatSegar: () => {}, gambar: () => {}, toast,
    });
    expect(muatSemua).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalled();
  });
  it('ringkasan hari PKL', () => {
    expect(hariPkl([{ tipe: 'sakit' }]).izin?.tipe).toBe('sakit');
  });
});
