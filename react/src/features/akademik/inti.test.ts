import { describe, expect, it } from 'vitest';
import { lama, okTiruan } from './lama';
import * as I from './inti';
import type { Rekaman } from './inti';

const R = (o: Partial<Rekaman> & { id: string }): Rekaman => ({ ...o });
const salin = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const ids = (a: Rekaman[]) => a.map((x) => x.id);

const tahun = [R({ id: 'th1', nama: '2025/2026', aktif: false }), R({ id: 'th2', nama: '2026/2027', aktif: true })];
const kelas = [
  R({ id: 'k3', nama: 'XII TSM-2', tingkat: 'XII', tahunId: 'th2', sekolah: 'MEDINA', anggota: ['s5'] }),
  R({ id: 'k1', nama: 'X TSM-10', tingkat: 'X', tahunId: 'th2', sekolah: 'MEDINA', anggota: ['s1', 's2'] }),
  R({ id: 'k2', nama: 'X TSM-2', tingkat: 'X', tahunId: 'th2', sekolah: 'MEDINA', anggota: ['s3'] }),
  R({ id: 'k4', nama: 'XI TSM-1', tingkat: 'XI', tahunId: 'th1', sekolah: 'MEDINA', anggota: ['s4'] }),
  R({ id: 'k5', nama: 'X TSM-1', tingkat: 'X', tahunId: 'th2', sekolah: 'DF', anggota: ['s9'] }),
  R({ id: 'k6', nama: 'XI TSM-9', tingkat: 'XI', tahunId: 'th2', sekolah: 'MEDINA', aktif: false, anggota: ['s1'] }),
];
const mapel = [
  R({ id: 'm_tsm', kode: 'KK-01', nama: 'Teknik Sepeda Motor', kelompok: 'kejuruan', komponen: 'Konsentrasi Keahlian' }),
  R({ id: 'm_tsm_1', kode: 'KK-01.2', nama: 'Elemen B', induk: 'm_tsm', urut: 2 }),
  R({ id: 'm_tsm_2', kode: 'KK-01.10', nama: 'Elemen A', induk: 'm_tsm', urut: 1 }),
  R({ id: 'm_pabp', kode: 'U-01', nama: 'Pendidikan Agama', kelompok: 'umum' }),
  R({ id: 'm_ddo', kode: 'DP-01', nama: 'Dasar-Dasar Teknik Otomotif', kelompok: 'kejuruan', komponen: 'Dasar-Dasar Program Keahlian' }),
  R({ id: 'm_pil', kode: 'P-01', nama: 'Mapel Pilihan', kelompok: 'pilihan' }),
  R({ id: 'm_x', nama: 'LKPD Baterai', kelompok: 'kejuruan' }),
  R({ id: 'm_y', nama: '  UKK Rem', kelompok: 'umum' }),
  R({ id: 'm_z', nama: 'Uji Kompetensi Keahlian Kelistrikan' }),
  R({ id: 'm_baru', kode: 'KJ-9', nama: 'Mapel Baru' }),
  R({ id: 'm_df', kode: 'KJ-0', nama: 'Mapel DF', sekolah: 'DF', kelompok: 'umum' }),
  R({ id: 'm_pro', nama: 'Dengan Penanda', produktif: true }),
  R({ id: 'm_non', nama: 'Tanpa Penanda', produktif: false, komponen: 'Konsentrasi Keahlian' }),
  R({ id: 'm_pkl', kode: 'KJ-06', nama: 'Praktik Kerja Lapangan', kelompok: 'kejuruan' }),
  R({ id: 'm_pkl_1', nama: 'Elemen PKL', induk: 'm_pkl' }),
  R({ id: 'm_tanpa_kel', nama: 'Tanpa kelompok', kelompok: 'aneh' }),
];
const tugas = [
  R({ id: 't1', guruId: 'g1', mapelId: 'm_tsm', kelasId: 'k1', jp: 4, tahunId: 'th2' }),
  R({ id: 't2', guruId: 'g1', mapelId: 'm_tsm', kelasId: 'k2', jp: '6' }),
  R({ id: 't3', guruId: 'g1', mapelId: 'm_ddo', kelasId: 'k4', jp: 2 }),
  R({ id: 't4', guruId: 'g1', mapelId: 'm_ddo', kelasId: 'k6', jp: 3 }),
  R({ id: 't5', guruId: 'g2', mapelId: 'm_tsm', kelasId: 'k3', jp: 'x' }),
  R({ id: 't6', guruId: 'g1', mapelId: 'm_pkl', kelasId: 'hilang', jp: 9 }),
  R({ id: 't7', guruId: 'g1', mapelId: 'm_pkl', kelasId: 'k1', jp: 5, tahunId: 'th1' }),
];

describe('akademik: inti TypeScript sama dengan js/akademik.js', () => {
  const L = lama();
  const pasang = (d: { tahun?: Rekaman[]; kelas?: Rekaman[]; mapel?: Rekaman[]; tugas?: Rekaman[] }) => {
    L.AKD.D.tahun = salin(d.tahun || []); L.AKD.D.kelas = salin(d.kelas || []); L.AKD.D.mapel = salin(d.mapel || []); L.AKD.D.tugas = salin(d.tugas || []);
  };

  it('konstanta sama', () => {
    expect([...I.KOLOM_KOLEKSI]).toEqual(L.AKX); expect([...I.TINGKAT]).toEqual(L.AKTK); expect([...I.URUT_MAPEL]).toEqual(L.AK_URUT);
    expect(I.GRUP.map((x) => [...x])).toEqual(L.AK_GRUP); expect([...I.PRODUKTIF_ID]).toEqual(L.AKD_PRODUKTIF_ID); expect(I.JEDA_MUAT_PENUH_MS).toBe(L.AK_FULL_MS);
  });
  it('layakUlang', () => {
    for (const e of [null, undefined, {}, { code: 0 }, { code: 401 }, { code: 403 }, { code: 404 }, { code: 408 }, { code: 409 }, { code: 425 }, { code: 429 }, { code: 499 }, { code: 500 }, { code: 503 }, new Error('x'), 'galat', 0])
      expect(I.layakUlang(e)).toBe(L.akRetry(e));
  });
  it('urai sama dengan akParse (payload sah, rusak, kosong, bukan objek)', () => {
    for (const p of ['{"a":1,"nama":"B"}', '{rusak', '', undefined, 'null', '5', 'true', '"ab"', '[7,8]', '{"payload":"x"}', '{"id":"timpa"}'] as (string | undefined)[]) {
      const a: Rekaman = { id: 'a', nama: 'A', payload: p }, b: Rekaman = { id: 'a', nama: 'A', payload: p };
      expect(JSON.stringify(I.urai(a))).toBe(JSON.stringify(L.akParse(b)));
    }
    const tanpa: Rekaman = { id: 'a', payload: undefined };
    expect(I.urai(tanpa)).toBe(tanpa);
  });
  it('kemas sama dengan akPack', () => {
    for (const o of [{ id: 'a', r: 1, d: 0, nama: 'N', ts: 5, tingkat: 'X', anggota: ['s1'] }, { id: 'b' }, { id: 'c', jenis: 'lain', payload: 'lama', extra: { x: 1 }, bad: 1, err: 'e', oleh: 'u', sekolah: 'DF' }]) {
      const a = salin(o) as Rekaman, b = salin(o);
      I.kemas('kelas', a); L.akPack('kelas', b);
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    }
  });
  it('kemas lalu urai mengembalikan isi rekaman', () => {
    const o: Rekaman = { id: 'a', nama: 'N', tingkat: 'XI', anggota: ['s1', 's2'], aktif: true };
    const p = I.kemas('kelas', salin(o));
    const d = { $id: p.id, $updatedAt: 'x', jenis: p.jenis, nama: p.nama, payload: p.payload };
    const balik = I.dariDokumen(d);
    expect(balik).toMatchObject({ id: 'a', nama: 'N', tingkat: 'XI', anggota: ['s1', 's2'], aktif: true, r: 1, jenis: 'kelas' });
    expect('$updatedAt' in balik).toBe(false);
  });
  it('mundurIso dan terbaruIso', () => {
    for (const iso of ['2026-12-19T08:00:00.000Z', '2026-12-19T00:00:01.500+00:00', 'bukan tanggal', '']) expect(I.mundurIso(iso)).toBe(L.akIncIso(iso));
    const docs = [{ $updatedAt: '2026-12-01T00:00:00.000Z' }, { $updatedAt: '2026-12-19T00:00:00.000Z' }, {}, { $updatedAt: '2026-11-01T00:00:00.000Z' }];
    for (const [d, dasar] of [[docs, ''], [docs, undefined], [docs, '2027-01-01T00:00:00.000Z'], [[], 'x'], [null, 'y'], [undefined, undefined]] as [typeof docs | null | undefined, string | undefined][])
      expect(I.terbaruIso(d, dasar)).toBe(L.akIncMax(d, dasar));
  });
  it('aktif, tahunAktif, tahunNama, cariId', () => {
    pasang({ tahun, kelas, mapel });
    expect(ids(I.aktif(kelas))).toEqual(ids(L.akAktif(kelas)));
    expect(I.tahunAktif(tahun)?.id).toBe(L.akTahunAktif().id);
    for (const id of ['th1', 'th2', 'hilang', undefined]) expect(I.tahunNama(tahun, id)).toBe(L.akTahunNama(id));
    for (const id of ['k1', 'hilang']) expect(I.cariId(kelas, id)?.id ?? null).toBe(L.akById('kelas', id)?.id ?? null);
    pasang({ tahun: [] }); expect(I.tahunAktif([])).toBe(null); expect(L.akTahunAktif()).toBe(null);
  });
  it('grupTampil, grupKunci, bukanMapel, produktif untuk semua mapel contoh', () => {
    for (const m of mapel) {
      expect(I.grupTampil(m)).toBe(L.akGrupTampil(m)); expect(I.grupKunci(m)).toBe(L.akGrupKey(m));
      expect(I.bukanMapel(m)).toBe(L.akBukanMapel(m)); expect(I.produktif(m)).toBe(L.akProduktif(m));
    }
    for (const m of [null, undefined]) { expect(I.grupTampil(m)).toBe(L.akGrupTampil(m)); expect(I.bukanMapel(m)).toBe(L.akBukanMapel(m)); expect(I.produktif(m)).toBe(L.akProduktif(m)); }
  });
  it('mapelUrut dan kelasUrut', () => {
    pasang({ tahun, kelas, mapel });
    expect(ids(I.mapelUrut(mapel, okTiruan))).toEqual(ids(L.akMapelAll()));
    expect(ids(I.kelasUrut(kelas, okTiruan))).toEqual(ids(L.akKelasAll()));
    expect(ids(I.mapelUrut(mapel, okTiruan))).toContain('m_tsm_2'); // elemen CP ikut induknya
    expect(ids(I.mapelUrut(mapel, okTiruan))).not.toContain('m_x');  // judul LKPD bukan mapel
    pasang({}); expect(I.mapelUrut([], okTiruan)).toEqual(L.akMapelAll()); expect(I.kelasUrut([], okTiruan)).toEqual(L.akKelasAll());
  });
  it('tugas per guru, mapel, kelas', () => {
    pasang({ tahun, kelas, mapel, tugas });
    for (const id of ['g1', 'g2', 'g9']) expect(ids(I.tugasGuru(tugas, id))).toEqual(ids(L.akTugasGuru(id)));
    for (const id of ['m_tsm', 'm_ddo', 'm_pkl', 'x']) expect(ids(I.tugasMapel(tugas, id))).toEqual(ids(L.akTugasMapel(id)));
    for (const id of ['k1', 'k2', 'hilang']) expect(ids(I.tugasKelas(tugas, id))).toEqual(ids(L.akTugasKelas(id)));
  });
  it('berlaku, tugasGuruAktif, tugasMapelAktif, jp (dengan dan tanpa tahun aktif)', () => {
    for (const th of [tahun, [], [R({ id: 'th1', nama: '2025/2026', aktif: false })]]) {
      pasang({ tahun: th, kelas, mapel, tugas });
      const d = { tahun: th, kelas, tugas };
      for (const t of tugas) expect(I.berlaku(t, d)).toBe(L.akBerlaku(t));
      for (const g of ['g1', 'g2', 'g9']) { expect(ids(I.tugasGuruAktif(d, g))).toEqual(ids(L.akTugasGuruAktif(g))); expect(I.jp(d, g)).toBe(L.akJp(g)); }
      for (const m of ['m_tsm', 'm_ddo', 'm_pkl']) expect(ids(I.tugasMapelAktif(d, m))).toEqual(ids(L.akTugasMapelAktif(m)));
    }
    pasang({ tahun, kelas, mapel, tugas });
    expect(I.jp({ tahun, kelas, tugas }, 'g1')).toBe(10); // t1 (4) + t2 ('6'); t3 tahun lain, t4 rombel nonaktif, t6 tanpa rombel, t7 tahun lain
  });
  it('anggotaPeta dan daun', () => {
    pasang({ kelas, mapel });
    expect(I.anggotaPeta(kelas)).toEqual(L.akAnggotaPeta());
    for (const m of mapel) expect(I.daun(mapel, m)).toBe(L.akLeaf(m));
  });
  it('norm dan kataCocok', () => {
    for (const s of ['Rem CVT, ABS!', '  Banyak   spasi ', null, undefined, 0, 'ÉÀ ñ k3', 'EV-Baterai/12V']) expect(I.norm(s)).toBe(L.akNorm(s));
    const teks = ' ' + I.norm('evaluasi bank sistem rem ev pendinginan k3 ecu') + ' ';
    for (const k of ['ev', 'ban', 'bank', 'rem', 'pendingin', 'k3', 'ecu', 'cvt', 'sistem', 'evalu', 'si']) expect(I.kataCocok(teks, k)).toBe(L.akKataCocok(teks, k));
    expect(I.kataCocok(' evaluasi ', 'ev')).toBe(false);
  });
});
