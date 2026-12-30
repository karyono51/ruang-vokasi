import { describe, expect, it } from 'vitest';
import { catatSegar, gabung, isiFoto, muatHari, perluMuat } from './muatData';

describe('muatData', () => {
  it('gabung mempertahankan yang belum terkirim dan yang baru dibuat', () => {
    const lokal = [{ id: 'a', r: 1 }, { id: 'b', r: 0 }, { id: 'c', r: 1, ts: 100000 }, { id: 's', r: 0 }];
    expect(gabung([{ id: 's' }], lokal, 100000).map((x) => x.id)).toEqual(['s', 'b', 'c']);
  });
  it('jeda muat siswa', () => {
    expect([perluMuat({ hari: 'h', t: 0 }, 'h', 1, 10), perluMuat({ hari: 'x', t: 0 }, 'h', 1, 10), perluMuat({ hari: 'h', t: 0 }, 'h', 10, 10)]).toEqual([false, true, true]);
  });
  it('gagal membaca hari dicatat', async () => {
    const st: { hariErr?: string; hariN?: unknown } = {};
    await muatHari('t', st, { baca: async () => { throw new Error('putus'); }, akun: 'a', lokal: () => [], pasang: () => {} });
    expect([st.hariN, st.hariErr?.includes('putus')]).toEqual([null, true]);
  });
  it('keterangan offline dan foto tertunda', () => {
    const st: { segarMsg?: string } = {};
    catatSegar(st, ['Offline']);
    expect(st.segarMsg).toContain('Offline');
    const im = { getAttribute: (n: string) => (n === 'src' ? null : '1'), setAttribute: () => {} };
    expect(isiFoto([im], () => ({}), () => '')).toBe(1);
  });
});
