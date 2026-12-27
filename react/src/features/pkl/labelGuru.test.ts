import { describe, expect, it, vi } from 'vitest';
import { repoBaru, repoUbah, type Lingkungan } from './repo';

const env = (server: Lingkungan['server'], staf = true) => ({
  db: 'd', staf: () => staf, norm: () => '', server, timpa: vi.fn(async () => ({})),
  cloud: { db: { createDocument: vi.fn(async () => ({})) }, remove: vi.fn() }, appwrite: vi.fn(),
}) as unknown as Lingkungan;
const tugas = (guruId: string) => ({ jenis: 'tugas', payload: JSON.stringify({ guruId }) });

describe('label pembimbing saat penempatan disimpan', () => {
  it('dipanggil sekali per guru', async () => {
    const s = vi.fn(async () => ({})), L = env(s);
    await repoBaru(L, 'pkl_tugas', 't1', tugas('a'));
    await repoUbah(L, 'pkl_tugas', 't1', tugas('a'));
    expect(s.mock.calls).toEqual([[{ action: 'label-pembimbing', guruIds: ['a'] }]]);
  });
  it('gagal tidak menggagalkan simpan dan dicoba lagi', async () => {
    const s = vi.fn(async () => { throw new Error('x'); }), L = env(s);
    await repoBaru(L, 'pkl_tugas', 't2', tugas('b'));
    await Promise.resolve();
    await repoBaru(L, 'pkl_tugas', 't3', tugas('b'));
    expect(s).toHaveBeenCalledTimes(2);
  });
  it('tidak dipanggil untuk siswa atau tanpa guru', async () => {
    const s = vi.fn(async () => ({}));
    await repoUbah(env(s, false), 'pkl_tugas', 't', tugas('c'));
    await repoUbah(env(s), 'pkl_tugas', 't', tugas(''));
    expect(s).not.toHaveBeenCalled();
  });
});
