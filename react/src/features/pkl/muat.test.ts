import { describe, expect, it } from 'vitest';
import { bolehInkremental, gabung, hapus } from './muat';

describe('muat dan hapus PKL', () => {
  it('yang belum terkirim tidak ditimpa', () => {
    expect(gabung([{ id: 'a', r: 0 }], [{ id: 'a', r: 1 }], true)[0]?.r).toBe(0);
    expect(gabung([{ id: 'a', r: 1 }, { id: 'b', r: 0 }], [], false).map(x => x.id)).toEqual(['b']);
  });
  it('tanpa tanda harus muat penuh', () => {
    expect(bolehInkremental(null, 'u', 'db', 1, 10, {})).toBe(false);
  });
  it('gagal hapus: kembali ke daftar terbaru', async () => {
    let a = [{ id: 'a', r: 1 }];
    await hapus(() => a, 'a', { server: true, hapusServer: async () => { a = []; return false; }, simpan() {}, pesan() {} });
    expect(a).toHaveLength(1);
  });
});
