import { describe, expect, it, vi } from 'vitest';
import { kirim, type AlatKirim, type StKirim } from './alurKirim';

const alat = (lain: Partial<AlatKirim> = {}): AlatKirim => ({
  me: { id: 's' }, setelan: {}, hariIni: '2026-12-30', jam: () => '07:00', peran: 'siswa', pkl: false, tercatat: [], geolokasi: null,
  jarak: () => 0, susun: (x) => ({ ...x }), telat: () => false, id: () => 'i', simpan: vi.fn(async () => true),
  pesanHasil: () => 'ok', gambar: vi.fn(), tutup: vi.fn(), muatUlang: vi.fn(), toast: vi.fn(), ...lain,
});
const izin = (): StKirim => ({ f: { tipe: 'izin', cat: 'acara keluarga' } });

describe('alurKirim', () => {
  it('menyimpan lalu menutup layar', async () => {
    const d = alat(), st = izin();
    kirim(st, d);
    expect(d.simpan).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(st.kirim).toBe(0);
    expect(d.tutup).toHaveBeenCalled();
  });
  it('ketuk ganda tidak mengirim dua kali', () => {
    const d = alat(), st = izin();
    kirim(st, d); kirim(st, d);
    expect(d.simpan).toHaveBeenCalledTimes(1);
  });
  it('siswa di luar rombel ditolak', () => {
    const d = alat({ setelan: null }), st = izin();
    kirim(st, d);
    expect(d.simpan).not.toHaveBeenCalled();
    expect(st.msg).toBeTruthy();
  });
});
