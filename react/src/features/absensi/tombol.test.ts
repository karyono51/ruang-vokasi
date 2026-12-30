import { describe, expect, it, vi } from 'vitest';
import { klik, ubah } from './tombol';
import { barisIsi, geser, hariIndo, sisipTombolAkun } from './layar';

function konteks(rows: Record<string, unknown> = {}) {
  const AB = { rb: 'r1', tgl: '2026-12-30', j: 'h', f: 'all', sheet: null as unknown, rk: {}, tab: 'sesi', log: [] };
  return { AB, render: vi.fn(), toast: vi.fn(), set: vi.fn(() => true), konfirmasi: vi.fn(async () => true),
    siswa: () => [{ id: 'a' }, { id: 'b' }], baris: () => rows, tanda: (id: string) => id === 'b' };
}

describe('tombol absensi', () => {
  it('massal melewati siswa PKL', async () => {
    const k = konteks();
    await klik('abhadir', '', k);
    expect(k.set).toHaveBeenCalledTimes(1);
    expect(k.toast).toHaveBeenCalledWith('1 siswa ditandai Hadir');
  });
  it('isian guru lain tidak dihapus oleh ketukan status yang sama', async () => {
    const k = konteks({ a: { s: 'H', oleh: 'Pak B' } });
    await klik('abst', 'a|H', k);
    expect(k.set).not.toHaveBeenCalled();
  });
  it('simpan lembar tanpa status ditolak; ganti tanggal mengosongkan pilihan', async () => {
    const k = konteks();
    k.AB.sheet = { sid: 'a', rb: 'r1', tgl: 't', j: 'h', pilih: 'S' };
    ubah('stgl', '2026-12-01', k);
    await klik('absimpan', '', k);
    expect(k.toast).toHaveBeenCalledWith('Pilih status dulu');
  });
});
describe('layar absensi', () => {
  it('tanggal, daftar, dan tombol akun', () => {
    expect(geser('2026-12-31', 1)).toBe('2027-01-01');
    expect(hariIndo('2026-12-30', '2026-12-30')).toBe('Rabu, 30 Des 2026 · hari ini');
    const L = [{ id: 'a', nama: 'A' }, { id: 'b', nama: 'B' }];
    expect(barisIsi(L, { a: { s: 'H', m: 'f', jam: '07.00' } }, 'B', () => false, () => '1').map((x) => x.no)).toEqual([2]);
    expect(sisipTombolAkun('<button type="button" class="btn small" data-act="akunedit" data-v="s1">', (id) => `[${id}]`)).toContain('[s1]<button');
  });
});
