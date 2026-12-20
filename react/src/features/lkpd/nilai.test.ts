import { describe, expect, it } from 'vitest';
import { barisOk, bilangan, format, hasilOtomatis, hitungGerbang, hitungTabel, kkmEvaluasi, kkmGerbang, nilaiEvaluasi, persenTabel, poin, praktikTerverifikasi, skorLkpd, statusSiswa, terjawab, tipeSoal, vonis } from './nilai';
import type { ModulV2, Soal } from './nilai';

const PG: Soal = { q: 'PG', o: ['a', 'b', 'c'], a: 1 };
const KOMPLEKS: Soal = { t: 'kompleks', q: 'K', o: ['a', 'b', 'c', 'd'], a: [0, 2] };
const KATEGORI: Soal = { t: 'kategori', q: 'Kat', rows: [['p1', true], ['p2', false], ['p3', true], ['p4', false]] };
const ISIAN: Soal = { t: 'isian', q: 'Bacaan', kunci: 24.35, tol: 0.02 };

const modul: ModulV2 = {
  steps: ['s0', 's1', 's2', 's3'],
  safety: ['k0', 'k1'],
  checks: ['c0', 'c1'],
  quiz: [PG, ISIAN],
  rubric: { steps: 40, safety: 20, checks: 30, analysis: 10, practiceWeight: 70, theoryWeight: 30 },
  v2: {
    gate: { qs: [PG, KOMPLEKS] },
    tabel: [{ id: 'T', baris: ['A'], kol: [{ k: 'nol' }, { k: 'u1' }, { k: 'u2' }, { k: 'rata', t: 'rata', dari: ['u1', 'u2'] }], dec: 2, nolSekali: true }],
    langkah: [{ i: 1, saksi: true }],
    apd: [0],
    analisis: ['a0', 'a1'],
    cekAuto: { 0: { t: 'T', f: 'nol' }, 1: { t: 'T', f: 'rata' } },
  },
};

describe('angka dan format', () => {
  it('bilangan menerima koma atau titik dan menolak teks lain', () => {
    expect(bilangan('24,35')).toBe(24.35);
    expect(bilangan(' 0.22 ')).toBe(0.22);
    expect(bilangan('-0,02')).toBe(-0.02);
    expect(bilangan('')).toBeNaN();
    expect(bilangan('abc')).toBeNaN();
    expect(bilangan('1,2,3')).toBeNaN();
    expect(bilangan(7)).toBe(7);
  });
  it('format membulatkan dan memakai koma; bukan angka menjadi kosong', () => {
    expect(format(24.35)).toBe('24,35');
    expect(format(0.1 + 0.2)).toBe('0,3');
    expect(format(1 / 3, 2)).toBe('0,33');
    expect(format(NaN)).toBe('');
    expect(format('5')).toBe('');
  });
  it('KKM tidak pernah di bawah 75 dan mengikuti KKM sekolah bila lebih tinggi', () => {
    expect([kkmGerbang(), kkmGerbang(60), kkmGerbang('85'), kkmGerbang('abc')]).toEqual([75, 75, 85, 75]);
    expect([kkmEvaluasi(), kkmEvaluasi(80), kkmEvaluasi(null)]).toEqual([75, 80, 75]);
  });
});

describe('penilai soal', () => {
  it('PG 1 atau 0', () => {
    expect(poin(PG, 1)).toBe(1);
    expect(poin(PG, 2)).toBe(0);
    expect(terjawab(PG, 0)).toBe(true);
    expect(terjawab(PG, undefined)).toBe(false);
  });
  it('kompleks: benar terpilih dikurangi salah terpilih, minimal 0', () => {
    expect(poin(KOMPLEKS, [0, 2])).toBe(1);
    expect(poin(KOMPLEKS, [0])).toBe(0.5);
    expect(poin(KOMPLEKS, [0, 1])).toBe(0);
    expect(poin(KOMPLEKS, [1, 3])).toBe(0);
    expect(terjawab(KOMPLEKS, [])).toBe(false);
  });
  it('kategori: pernyataan tepat dibagi jumlah pernyataan', () => {
    expect(poin(KATEGORI, { 0: true, 1: false, 2: true, 3: false })).toBe(1);
    expect(poin(KATEGORI, { 0: true, 1: true, 2: true, 3: false })).toBe(0.75);
    expect(terjawab(KATEGORI, { 0: true })).toBe(false);
  });
  it('isian: koma atau titik, toleransi, dan bawaan 0,001', () => {
    expect(poin(ISIAN, '24,36')).toBe(1);
    expect(poin(ISIAN, '24.40')).toBe(0);
    expect(poin({ t: 'isian', kunci: 5 }, '5,001')).toBe(1);
    expect(poin({ t: 'isian', kunci: 5 }, '5,01')).toBe(0);
    expect(terjawab(ISIAN, '  ')).toBe(false);
    expect(tipeSoal(ISIAN)).toBe('isian');
  });
  it('vonis', () => {
    expect(vonis(PG, undefined)).toEqual(['warn', 'Belum dijawab']);
    expect(vonis(PG, 1)).toEqual(['ok', 'Benar']);
    expect(vonis(KOMPLEKS, [0])).toEqual(['warn', 'Sebagian benar']);
    expect(vonis(PG, 0)).toEqual(['bad', 'Salah']);
  });
});

describe('tabel', () => {
  const d = { t_T_0_nol: '0,02', t_T_0_u1: '24,00', t_T_0_u2: '24,10' };
  it('rata-rata dikurangi nol alat dan dibulatkan sesuai dec', () => {
    expect(hitungTabel(modul, d).T[0].rata).toBeCloseTo(24.03, 10);
  });
  it('rata-rata NaN bila ada ulangan yang bukan angka', () => {
    expect(hitungTabel(modul, { ...d, t_T_0_u2: 'x' }).T[0].rata).toBeNaN();
  });
  it('hasil otomatis: nol alat dan rata-rata', () => {
    expect(hasilOtomatis(modul, 0, d)).toBe('0,02 mm');
    expect(hasilOtomatis(modul, 1, d)).toBe('24,03 mm');
    expect(hasilOtomatis(modul, 0, {})).toBe('');
    expect(hasilOtomatis({ v2: { ...modul.v2, cekAuto: {} } }, 0, d)).toBe(null);
  });
  it('kelengkapan: kolom hitung tidak dihitung, nol sekali hanya baris pertama', () => {
    expect(persenTabel(modul, {})).toBe(0);
    expect(persenTabel(modul, d)).toBe(1);
    expect(persenTabel({ v2: { ...modul.v2, tabel: [] } }, d)).toBe(null);
  });
  it('baris pemeriksaan terisi bila hasil ada dan status dipilih', () => {
    expect(barisOk({ actual0: '1', status0: 'Baik' }, 0)).toBe(true);
    expect(barisOk({ actual0: '1', status0: 'Belum diperiksa' }, 0)).toBe(false);
    expect(barisOk({ actual0: ' ', status0: 'Baik' }, 0)).toBe(false);
  });
});

describe('gerbang prasyarat', () => {
  it('semua benar: nilai 100 dan lulus', () => {
    const g = hitungGerbang(modul, { q100: 1, q101: [0, 2] }, 75);
    expect(g).toMatchObject({ n: 2, total: 2, auto: true, nilai: 100, lulus: true, kkm: 75 });
  });
  it('separuh poin: nilai 75 lulus pada KKM 75 tetapi tidak pada KKM 80', () => {
    const d = { q100: 1, q101: [0] };
    expect(hitungGerbang(modul, d, 75)).toMatchObject({ poin: 1.5, nilai: 75, lulus: true });
    expect(hitungGerbang(modul, d, 80).lulus).toBe(false);
  });
  it('kosong: nilai 0 dan terkunci', () => {
    expect(hitungGerbang(modul, {}, 75)).toMatchObject({ n: 0, nilai: 0, lulus: false });
  });
  it('prasyarat lama (isian teks): lulus bila semua terjawab minimal tiga huruf', () => {
    const lama = { v2: { ...modul.v2, gate: { qs: [{ q: 'a' }, { q: 'b' }] } } };
    expect(hitungGerbang(lama, { gate0: 'abc', gate1: 'xyz' }, 75).lulus).toBe(true);
    expect(hitungGerbang(lama, { gate0: 'abc', gate1: 'xy' }, 75).lulus).toBe(false);
  });
});

describe('praktik terverifikasi dan status siswa', () => {
  const p = { step0: true, step1: true, step2: true, step3: true, safe0: true, safe1: true, actual0: '1', status0: 'Baik', actual1: '1', status1: 'Baik', t_T_0_nol: '0', t_T_0_u1: '1', t_T_0_u2: '1' };
  it('langkah bersaksi dan APD hanya dihitung bila diverifikasi guru', () => {
    expect(praktikTerverifikasi(modul, p, { s: {}, a: {}, n: 100 }).praktik).toBe(Math.round((3 / 4) * 40 + (1 / 2) * 20 + 30 + 10));
    expect(praktikTerverifikasi(modul, p, { s: { 1: true }, a: { 0: true }, n: 100 }).praktik).toBe(100);
  });
  it('analisis dibatasi 0 sampai 100 dan kosong dihitung 0', () => {
    const v = { s: { 1: true }, a: { 0: true } };
    expect(praktikTerverifikasi(modul, p, { ...v, n: 150 }).ana).toBe(100);
    expect(praktikTerverifikasi(modul, p, { ...v, n: -5 }).ana).toBe(0);
    expect(praktikTerverifikasi(modul, p, { ...v, n: 'x' }).ana).toBe(null);
    expect(praktikTerverifikasi(modul, p, null).praktik).toBe(Math.round((3 / 4) * 40 + (1 / 2) * 20 + 30));
  });
  it('status: Evaluasi terbuka hanya setelah guru memverifikasi dengan nilai di atas KKM', () => {
    const kirim = (praktik: number, evaluasi = false) => ({ moduleId: 'M', sid: 'u1', payload: JSON.stringify({ v2: { evaluasi: evaluasi ? 1 : undefined, verif: { ts: 1, praktik } } }) });
    expect(statusSiswa('M', 'u1', [], 75)).toEqual({ ada: false, verif: false, praktik: null, lulus: false, kkm: 75 });
    expect(statusSiswa('M', 'u1', [{ moduleId: 'M', sid: 'u1', payload: '{}' }], 75)).toMatchObject({ ada: true, verif: false, lulus: false });
    expect(statusSiswa('M', 'u1', [kirim(70), kirim(80)], 75)).toMatchObject({ verif: true, praktik: 80, lulus: true });
    expect(statusSiswa('M', 'u1', [kirim(80)], 85).lulus).toBe(false);
    expect(statusSiswa('M', 'u1', [kirim(99, true)], 75).ada).toBe(false);
    expect(statusSiswa('M', 'u2', [kirim(99)], 75).ada).toBe(false);
    expect(statusSiswa('M', 'u1', [{ moduleId: 'M', sid: 'u1', payload: '{rusak' }], 75).ada).toBe(true);
  });
});

describe('skor otomatis dan nilai Evaluasi', () => {
  it('skor draf: praktik dari isian, teori dari soal, bobot rubrik', () => {
    const d = { step0: true, step1: true, safe0: true, actual0: '1', status0: 'Baik', ana0: 'x'.repeat(15), q0: 1, q1: '24,35', t_T_0_nol: '0', t_T_0_u1: '1', t_T_0_u2: '1' };
    const s = skorLkpd(modul, d);
    expect(s).toMatchObject({ theory: 100, answered: 2, correct: 2, work: 2, safe: 1 });
    expect(s.practice).toBe(Math.round((2 / 4) * 40 + (1 / 2) * 20 + ((1 / 2 + 1) / 2) * 30 + (1 / 2) * 10));
    expect(s.final).toBe(Math.round(s.practice * 0.7 + 100 * 0.3));
  });
  it('nilai Evaluasi: praktik terverifikasi x bobot praktik + teori x bobot teori', () => {
    expect(nilaiEvaluasi(modul, 80, { q0: 1, q1: '24,35' })).toEqual({ teori: 100, akhir: 86, terjawab: 2, benar: 2, kosong: 0 });
    expect(nilaiEvaluasi(modul, 80, { q0: 2 })).toEqual({ teori: 0, akhir: 56, terjawab: 1, benar: 0, kosong: 1 });
  });
});
