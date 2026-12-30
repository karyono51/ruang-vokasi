import { describe, expect, it } from 'vitest';
import { barisData, barisHarian, rekapBulan, sesiBulan } from './rekap';
import { anggota, namaRombel, rombelSelfie, susunPilihan } from './rombel';
import { catatPkl, catatSelfie, perluSelfie } from './muat';

const obs = [
  { tipe: 'absen', kategori: 'hadir', tanggal: '2026-11-02', pengamatId: 'g1', guru: 'Pak A', payload: '{"rb":"r1","rows":{"a":{"s":"H","m":"s","t":1}}}' },
  { tipe: 'absen', kategori: 'praktik', tanggal: '2026-11-03', pengamatId: 'g2', payload: '{"rb":"r1","rows":{"a":{"s":"A"}}}' },
  { tipe: 'absen', kategori: 'praktik', tanggal: '2026-11-01', pengamatId: 'g1', kelas: 'X', payload: '{"rows":{"a":{"s":"H"}}}' },
];
const f = { bulan: '2026-11', jenis: 'h', semua: false, akun: 'g1', bolehKelas: false };

describe('rekap absensi', () => {
  it('menyaring jenis, bulan, dan pemilik', () => {
    expect(sesiBulan(obs, f)).toHaveLength(1);
    expect(sesiBulan(obs, { ...f, jenis: 'p' }).map((r) => r.tanggal)).toEqual(['2026-11-01']);
    expect(sesiBulan(obs, { ...f, bulan: '2026-12' })).toHaveLength(0);
  });
  it('kehadiran menggabung selfie; praktik lama cocok lewat k+kelas', () => {
    const selfie = [{ sid: 'b', tanggal: '2026-11-04', tipe: 'masuk', jam: '07.00' }];
    const h = rekapBulan({ siswa: [{ id: 'a' }, { id: 'b' }], rombel: 'r1', sesi: sesiBulan(obs, f), jenis: 'h', selfie, dihitung: () => true });
    expect(h.sess).toHaveLength(2);
    expect(h.rec[1]!.dari.f).toBe(1);
    const p = rekapBulan({ siswa: [{ id: 'a' }], rombel: 'kX', sesi: sesiBulan(obs, { ...f, jenis: 'p' }), jenis: 'p', selfie, dihitung: () => true });
    expect(p.rec[0]!.c.H).toBe(1);
    const orang = () => ({ nis: '1', nama: 'A', kelas: 'X' });
    expect(barisHarian(h.sess, h.rec, orang, (t) => t, () => true)[1]).toContain('PKL');
    expect(barisData(h.sess, [{ id: 'a', nama: 'A' }], () => '1', () => '08.00')[1]).toContain('Scan barcode');
  });
});
describe('rombel dan muat', () => {
  it('anggota, tanpa rombel, dan cadangan tingkat', () => {
    const s = [{ id: 'a', kelas: 'X' }, { id: 'b', kelas: 'X' }];
    const op = susunPilihan([{ id: 'r1', nama: 'X 1', anggota: ['a'] }], () => s, ['X']);
    expect(op.map((o) => o.key)).toEqual(['r1', 'tanpa']);
    expect(anggota(op[1]!, s).map((u) => u.id)).toEqual(['b']);
    expect(namaRombel(susunPilihan([], () => s, ['X']), s[0]!)).toBe('Kelas X');
    expect(rombelSelfie([{ rn: 'X 2', ids: [{ id: 'b' }] }], 'b')).toBe('X 2');
  });
  it('jeda baca ulang', () => {
    expect(perluSelfie(false, 1000, 2000)).toBe(false);
    expect(perluSelfie(true, 1000, 2000)).toBe(true);
    expect(perluSelfie(false, catatSelfie(false, 1e6), 1e6 + 60000)).toBe(true);
    expect(catatPkl(false, true, 1e6)).toBe(1e6 - 240000);
  });
});
