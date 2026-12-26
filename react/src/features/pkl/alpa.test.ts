import { describe, expect, it } from 'vitest';
import { rekap, tanggalAlpa } from './aturan';
import { alpaPerTanggal, koreksiBelumDisalin, salinanKoreksi } from './lain';

const tugas = { mulai: '2026-12-14', selesai: '2027-02-26' };

describe('tanpa keterangan', () => {
  it('daftar tanggalnya sama banyak dengan hitungan rekap', () => {
    const absen = [{ tanggal: '2026-12-15', tipe: 'masuk' }, { tanggal: '2026-12-16', tipe: 'izin' }, { tanggal: '2026-12-17', tipe: 'pulang' }];
    const L = tanggalAlpa(tugas, absen, '2026-12-22', '12345|2026-12-18');
    expect(L).toEqual(['2026-12-14', '2026-12-17', '2026-12-21']);
    expect(rekap(tugas, absen, '2026-12-22', '12345|2026-12-18').alpa).toBe(L.length);
  });
  it('berhenti di akhir PKL dan kosong tanpa tanggal mulai', () => {
    expect(tanggalAlpa({ mulai: '2026-12-14', selesai: '2026-12-15' }, [], '2026-12-22', '12345')).toEqual(['2026-12-14', '2026-12-15']);
    expect(tanggalAlpa(null, [], '2026-12-22', '12345')).toEqual([]);
  });
  it('dikelompokkan per tanggal, terbaru dulu, nama urut', () => {
    const h = alpaPerTanggal([{ sid: 'b', nama: 'Budi', tanggal: ['2026-12-14', '2026-12-15'] }, { sid: 'a', nama: 'Ani', tanggal: ['2026-12-15'] }]);
    expect(h.map(x => x.tanggal)).toEqual(['2026-12-15', '2026-12-14']);
    expect(h[0]!.siswa.map(x => x.nama)).toEqual(['Ani', 'Budi']);
  });
  it('salinan untuk siswa tanpa nama dan alasan, disalin ulang hanya bila berubah', () => {
    const k = { id: 'k1', sid: 's', nama: 'Ani', tanggal: '2026-12-14', tipe: 'sakit', cat: 'demam', oleh: 'Guru', sekolah: 'MEDINA' };
    const s = salinanKoreksi(k);
    expect(Object.keys(s).sort()).toEqual(['id', 'sekolah', 'sid', 'tanggal', 'tipe']);
    expect(koreksiBelumDisalin([k], [{ ...s, r: 1 }])).toEqual([]);
    expect(koreksiBelumDisalin([k], [s])).toHaveLength(1);
    expect(koreksiBelumDisalin([{ ...k, tipe: 'masuk' }], [s])).toHaveLength(1);
  });
});
