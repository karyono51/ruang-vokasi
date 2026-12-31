import { describe, expect, it } from 'vitest';
import { bacaTanda, hapusBertahap, statusArsip, hapusCatatan } from './arsip';
import { susunSetelan, susunTautan } from './simpan';

const dasar = { minggu: '2026-12-07', sekolah: 'DF', hariIni: '2026-12-29', muat: 2, tanda: '', arsip: [{ id: 'a', tanggal: '2026-12-08' }], lokal: [] };

describe('arsip dan penyimpanan absen selfie', () => {
  it('status minggu', () => {
    expect(statusArsip(dasar)).toBe('arsip');
    expect(statusArsip({ ...dasar, lokal: [{ id: 'b', tanggal: '2026-12-09' }] })).toBe('ubah');
    expect(statusArsip({ ...dasar, muat: 3, tanda: 'hapus' })).toBe('hapus');
    expect(statusArsip({ ...dasar, minggu: '2026-12-28' })).toBe('berjalan');
    expect(bacaTanda('{"a":"hapus","b":"ubah"}', { a: '', c: 'arsip' })).toEqual({ b: 'ubah', c: 'arsip' });
  });
  it('hapus bertahap melanjutkan sesudah 429', async () => {
    const mulai: number[] = [];
    let n = 0;
    const t = await hapusBertahap({
      panggil: async (m) => { mulai.push(m); n++; if (n === 2) throw new Error('gagal (429)'); return { ids: ['x' + n], lanjut: n === 1 ? 5 : null }; },
      buang: () => {}, lapor: () => {}, tunggu: async () => {},
    }, { d: 0, s: 0, lewat: 0, gagal: 0 });
    expect(mulai).toEqual([0, 5, 5]);
    expect(t.d).toBe(2);
  });
  it('setelan dan link', () => {
    expect(susunSetelan({ lat: '-6,9', lng: '107.6', radius: 5 }).isi).toMatchObject({ lat: -6.9, radius: 30, tolak: 'tandai' });
    expect(susunSetelan({ lat: '-6.9' }).pesan).toMatch(/Lintang/);
    const d = susunTautan({ rb: 'r', rn: 'X', ids: ['s1'], nama: () => 'Ani', kini: 0, durasiHari: 1, oleh: 'g', tanggal: 't' });
    expect(JSON.parse(d.payload)).toMatchObject({ exp: 86400000, ids: [{ id: 's1', nama: 'Ani' }] });
  });
});

describe('hapusCatatan', () => {
  const o = { id: 'k1', sekolah: 'MEDINA', tanggal: '2026-12-29' };
  it('selalu lewat fungsi, juga untuk minggu berjalan', async () => {
    const kirim: Record<string, string>[] = [];
    await hapusCatatan(o, async (isi) => { kirim.push(isi); return { jenis: 'selfie' }; });
    expect(kirim).toEqual([{ action: 'hapus-dok-arsip', jenis: 'selfie', ...o }]);
  });
  it('fungsi lama dianggap gagal', async () => {
    await expect(hapusCatatan(o, async () => ({}))).rejects.toThrow('belum diperbarui');
  });
});
