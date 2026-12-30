import { describe, expect, it, vi } from 'vitest';
import { catat, proses } from './pemindai';

function konteks(rows: Record<string, unknown> = {}) {
  const AB = { rb: 'r1', tgl: 't', j: 'h', log: [] as unknown[] };
  return { AB, cam: {}, urai: (x: string) => (x === 'qr' ? 'a' : null), user: () => ({ id: 'a', nama: 'Andi' }),
    siswaSekolah: () => true, boleh: () => true, siswa: () => [{ id: 'a' }], baris: () => rows, set: vi.fn(() => true) };
}

describe('pemindai barcode', () => {
  it('mencatat hadir sekali dan menolak kode asing', () => {
    const k = konteks();
    expect(proses('asing', k).ok).toBe(false);
    expect(proses('qr', k).msg).toBe('Andi hadir');
    expect(k.set).toHaveBeenCalledWith('r1', 't', 'h', 'a', 'H', { m: 's' });
    const k2 = konteks({ a: { s: 'H', m: 'f', jam: '07.00' } });
    expect(proses('qr', k2)).toMatchObject({ ok: true, dup: true });
    expect(k2.set).not.toHaveBeenCalled();
  });
  it('riwayat dibatasi 12', () => {
    const AB = { log: [] as unknown[] };
    for (let i = 0; i < 20; i++) catat(AB, { ok: true, msg: String(i) });
    expect(AB.log).toHaveLength(12);
  });
});
