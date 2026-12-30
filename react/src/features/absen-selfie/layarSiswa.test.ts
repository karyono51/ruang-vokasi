import { describe, expect, it, vi } from 'vitest';
import { bukaSiswa, idAbsen, muatSiswa, pilihFoto, sisipKartu, tutup } from './layarSiswa';

describe('layar selfie siswa', () => {
  it('ID tetap, acak bila isian tidak sah', () => {
    expect(idAbsen('s1', '2026-12-30', 'masuk', () => 'x')).toBe('k_20261230ms1');
    expect(idAbsen('s 1', '2026-12-30', 'masuk', () => 'x')).toBe('x');
  });
  it('foto lama ditolak, foto baru dipakai', () => {
    const st = { f: { tipe: 'masuk', foto: 'a' } as Record<string, unknown>, msg: '' };
    const o = { kini: () => 3600000, hariIni: () => 't', kompres: (_: unknown, s: (u: string) => void) => s('data'), gambar: vi.fn() };
    const lama = { files: [{ lastModified: 0 }], value: 'x' };
    pilihFoto(st, lama, o);
    expect([st.f.foto, lama.value]).toEqual(['', '']);
    pilihFoto(st, { files: [{ lastModified: 3600000 }], value: '' }, o);
    expect([st.f.foto, st.f.fotoLangsung, st.msg]).toEqual(['data', true, '']);
  });
  it('siswa PKL tidak membuka lembar kelas', () => {
    const o = { pkl: true, aktif: true, tercatat: [], awal: () => ({}), gps: vi.fn(), gambar: vi.fn(), toast: vi.fn() };
    bukaSiswa({}, o);
    expect(o.gambar).not.toHaveBeenCalled();
  });
});

describe('muat dan tutup', () => {
  it('gagal baca tetap membuka kunci; gambar sekali per perubahan', async () => {
    const st: Record<string, unknown> = {};
    const o = { siswa: () => true, perlu: () => true, muatLokal: vi.fn(), daring: () => true, kirimAntre: async () => { throw new Error('x'); },
      baca: vi.fn(), simpanLokal: vi.fn(), hariIni: () => 't', ringkas: () => [1], gambar: vi.fn() };
    await muatSiswa(st, true, o); await muatSiswa(st, true, o);
    expect([st.busy, o.gambar.mock.calls.length]).toEqual([0, 1]);
  });
  it('tutup mengosongkan lembar; kartu disisipkan', () => {
    const remove = vi.fn(); const st: Record<string, unknown> = { ov: { remove }, mode: 'siswa' };
    tutup(st);
    expect([remove.mock.calls.length, st.ov, st.mode]).toEqual([1, null, '']);
    expect(sisipKartu('<section></section>b', 'K')).toBe('<section></section>Kb');
    expect(sisipKartu('b', 'K')).toBe('b');
  });
});
