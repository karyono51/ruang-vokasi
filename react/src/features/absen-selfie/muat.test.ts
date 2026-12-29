import { describe, expect, it } from 'vitest';
import { bacaSiswa, infoSegar, jeda, uraiTautan } from './muat';
import { bacaTitik } from './petaSekolah';

describe('pemuatan data dan titik sekolah', () => {
  it('jeda jam padat dan keterangan segar', () => {
    expect([jeda('06:45'), jeda('09:00')]).toEqual([120000, 600000]);
    expect(infoSegar({ sibuk: 0, pesan: 'Offline.', t: 1, jam: () => '07:00' })).toBe('Offline. Terakhir berhasil pukul 07:00.');
    expect(uraiTautan([{ $id: 'a', ts: 1, payload: '{rusak' }])).toEqual([{ id: 'a', ts: 1 }]);
  });
  it('siswa: data PKL gagal tidak membatalkan absen', async () => {
    const digabung: string[] = [];
    await bacaSiswa({
      daftar: async (k) => { if (k === 'pkl_tugas') throw new Error('x'); return []; },
      saya: 's', hariIni: () => 't', urai: (d) => d,
      gabung: (k) => digabung.push(k), tambah: () => {}, gabungKoreksi: () => {}, gabungJurnal: () => {},
    });
    expect(digabung).toEqual(['selfiekelas', 'absenkelas']);
  });
  it('titik dari teks', () => {
    expect(bacaTitik('-6,9 107,6')).toEqual([-6.9, 107.6]);
    expect(bacaTitik('95, 10')).toBeNull();
  });
});
