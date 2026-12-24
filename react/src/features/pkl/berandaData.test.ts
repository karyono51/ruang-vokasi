import { describe, expect, it } from 'vitest';
import { potong, siswa, staf, type AlatBeranda } from './berandaData';

const A = { nama: (o: { sid: string }) => o.sid, kelas: () => '', namaTempat: () => '', tgl: (t: string) => t, status: (g: { sid: string }) => [g.sid === 'a' ? 'Hadir' : 'Belum absen', ''] } as unknown as AlatBeranda;
const kosong = { tugas: [], absen: [], jurnal: [], tempat: [], info: [] };

describe('beranda PKL pembimbing', () => {
  it('siswa belum absen ditaruh di atas', () => {
    expect(staf({ ...kosong, tugas: [{ sid: 'a' }, { sid: 'b' }] }, 'd', A).baris.map((r) => r.sid)).toEqual(['b', 'a']);
  });
  it('pesan satu kelompok digabung', () => {
    expect(staf({ ...kosong, info: [{ id: '1', grup: 'g' }, { id: '2', grup: 'g' }] }, 'd', A).terkirim).toMatchObject([{ grup: 'g', jml: 2 }]);
  });
  it('teks panjang dipotong', () => { expect(potong('abcdef', 4)).toBe('abc…'); });
});

describe('beranda PKL siswa', () => {
  it('hanya pesan setelah waktu baca yang dihitung baru', () => {
    expect(siswa(false, ['x'], [{ ts: 5 }, { ts: 2 }], [], 2, (t) => t)).toMatchObject({ baru: 1, ringkas: '' });
  });
});
