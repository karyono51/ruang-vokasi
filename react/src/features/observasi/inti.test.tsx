/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import * as I from './inti';
import { acak, lama } from './lama';
import { KartuObservasi, StatistikObservasi, type DataDaftarObservasi } from './Daftar';
import { periksaObservasi } from './skema';

const SKALA = [undefined, 0, 1, 2, 3, 4, 5, 2.5, -1];
const NILAI = [undefined, 0, 1, 40, 60, 61, 70, 74, 75, 80, 90, 91, 100, 101, 75.5, -1];

describe('inti sama dengan JS lama', () => {
  const L = lama();

  it('butir dan hitungan 1-4', () => {
    const a = acak(1);
    for (const t of ['guru', 'siswa'] as const) {
      expect(I.butir(t)).toEqual(L.obsDef(t).flat);
      for (let k = 0; k < 2000; k++) {
        const nl: Record<string, unknown> = {};
        for (const b of I.butir(t)) if (a.ya(0.9)) nl[b.id] = a.pilih(SKALA);
        expect(I.hitung(nl, t)).toEqual(L.obsHitung(nl, t));
      }
    }
  });

  it('kategori, warna, muatan, tanggal', () => {
    for (let n = 0; n <= 4.01; n += 0.05) expect(I.kategori(n)).toBe(L.obsKat(n));
    for (const k of ['Sangat Baik', 'Baik', 'Cukup', 'Kurang', 'Sangat Kompeten', 'Kompeten', 'Cukup Kompeten', 'Belum Kompeten', '', 'x', undefined]) expect(I.kelasKategori(k)).toBe(L.obsKatCls(k));
    for (const p of ['', '{}', 'rusak', 'null', '{"nilai":{"o1":3}}', '[1]', undefined]) expect(I.muatan(p)).toEqual(L.obsPay({ payload: p }));
    for (const s of ['2026-12-21', '2026-01-01', '', 'x', '2026-1', undefined]) expect(I.tanggalPanjang(s)).toBe(L.obsTgl(s));
  });

  it('LKPD Praktik v2', () => {
    const a = acak(2), O = { aspek: [{ id: 'a', b: 40, stop: true }, { id: 'b', b: 35 }, { id: 'c', b: 25 }], indikator: ['x', 'y'] };
    for (let k = 0; k < 6000; k++) {
      const nl: Record<string, unknown> = {}, baru = a.ya(0.7);
      if (a.ya(0.6)) nl._fi = 2;
      for (const x of ['a', 'b', 'c', 'i0', 'i1']) {
        const sk = a.pilih([1, 2, 3, 4, 0]);
        if (baru && a.ya(0.9)) nl['l_' + x] = sk;
        if (a.ya(0.9)) nl[x] = a.ya(0.7) ? a.pilih([[0, 50], [61, 74], [75, 90], [91, 100]][sk - 1] ?? [1]) : a.pilih(NILAI);
        if (!baru && x.startsWith('i') && a.ya()) nl[x] = 1;
      }
      expect(I.hitungV2(nl, O, 75)).toEqual(L.ob2Hitung(nl, O));
    }
  });

  it('UKK: kriteria, hitungan, dan nilai awal pada lembar asli', () => {
    const a = acak(3);
    for (const kr of [[61, 75, 91], [50, 70, 85], [1, 2, 100]]) {
      L.setKriteria(kr);
      for (let n = 0; n <= 100; n++) expect(I.kategoriUkk(n, kr)).toBe(L.obuKat(n));
      for (const l of [0, 1, 2, 3, 4, 5]) for (const v of NILAI) expect(I.nilaiSah(l, v, kr)).toBe(L.obuValid(l, v));
      for (const lb of L.OBU.lembar) {
        expect(I.nilaiAwal(lb, kr)).toEqual(L.obuAwal(lb.k));
        for (let k = 0; k < 60; k++) {
          const src: any = { v: a.pilih([2, 2, undefined]), nilai: {}, lvl: {} };
          if (a.ya(0.3)) src.sel = 'x';
          if (a.ya(0.3)) src.kr = a.pilih([[61, 75, 91], [40, 60, 80]]);
          for (const i of lb.flat) {
            const sk = a.pilih([1, 2, 3, 4]);
            if (a.ya(0.95)) src.lvl[i.id] = sk;
            if (a.ya(0.95)) src.nilai[i.id] = src.v === 2 ? (a.ya(0.8) ? [30, 65, 80, 95][sk - 1] : a.pilih(NILAI)) : a.pilih([0, 1, 1, 2]);
          }
          expect(I.hitungUkk(src, lb, kr)).toEqual(L.obuHitung(src, lb.k));
        }
      }
    }
    for (const b of [[61, 75, 91], [0, 1, 2], [5, 5, 6], [1, 2, 101], [1.5, 2, 3], [1, 2], null, ['1', 2, 3], [1, 2, Infinity]]) expect(I.galatKriteria(b)).toBe(L.obuKriOk(b));
  });

  it('rekap nilai UKK', () => {
    const a = acak(4);
    for (let k = 0; k < 300; k++) {
      const siswa = Array.from({ length: a.n(5) }, (_, i) => ({ id: 's' + i, nama: a.pilih(['Adi', 'Budi', 'Cici']) + (i % 2), nis: a.pilih(['', '10', '9', '2024-01']), kelas: a.pilih(['XI', 'XII']), contoh: a.ya(0.1) }));
      const rows = Array.from({ length: a.n(9) }, (_, i) => ({ id: 'r' + i, tipe: 'ukk', guruId: a.ya(0.6) ? 's' + a.n(6) : '', guru: a.pilih(['Adi0', ' budi1 ', 'Dodi']), kelas: a.pilih(['XI', 'XII']), tanggal: a.pilih(['2026-12-01', '2026-12-02']), ts: a.n(1000), skor: a.pilih([0, 55, 70, 80, 95]), pengamatId: 'u1', payload: JSON.stringify({ lembar: a.pilih(['vario', 'cvt', 'rem', 'tidak-ada']), nis: a.pilih(['', '77']) }) }));
      const kelas = a.pilih(['', 'XII']), utuh = a.ya(), semua = a.ya();
      const contohNama = (n: unknown) => n === 'Dodi';
      const M = lama({
        S: { tab: 'observasi-ukk', user: { id: 'u1' }, users: [], observasi: rows },
        abSiswa: () => siswa, abSiswaAll: () => siswa, akNis: (u: any) => u.nis, akunContoh: (u: any) => u.contoh, akunContohByNama: contohNama,
      });
      const hasilLama = M.obuRekapData(kelas, utuh, semua);
      // Masukan untuk TypeScript disaring seperti obuRekapSumber dan obuRoster.
      const baru = I.rekap(rows.filter((r) => !kelas || r.kelas === kelas), { kelas, utuh, semua, siswa: siswa.filter((u) => !kelas || u.kelas === kelas), lembarDari: (r) => M.obuKey(r), namaContoh: contohNama });
      const ringkas = (x: any[]) => x.map((o) => ({ ...o, c: !!o.c, per: Object.fromEntries(Object.entries<any>(o.per).map(([key, v]) => [key, { id: v.id ?? v.r.id, nilai: v.nilai, kat: v.kat }])) }));
      expect(ringkas(baru)).toEqual(ringkas(hasilLama));
    }
  });
});

/* ---------- Markup daftar ---------- */
const rapikan = (h: string) => h.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, '>');
const isiWadah = (html: string, id: string, akhir: string) => {
  const awal = html.indexOf('>', html.indexOf('id="' + id + '"')) + 1;
  return html.slice(awal, html.indexOf(akhir, awal) - '</div>'.length);
};

export function keadaan(benih: number) {
  const a = acak(benih), tipe = a.pilih(['guru', 'siswa'] as const);
  const teks = ['Adi', 'Bu <b>Ani</b>', 'O\'Neil & "Co"', '', 'Rem cakram', '<img src=x onerror=alert(1)>'];
  const rows = Array.from({ length: a.n(7) }, (_, i) => ({
    id: 'r' + i + a.pilih(['', '"x']), tipe: a.pilih(['guru', 'siswa', 'ukk', undefined]), guru: a.pilih(teks), mapel: a.pilih(teks), kelas: a.pilih(['X', 'XI', 'XII']),
    tanggal: a.pilih(['2026-12-21', '2026-11-05', '']), ts: a.n(1e6), skor: a.pilih([0, 25, 63, 100, '80', undefined]), kategori: a.pilih(['Sangat Baik', 'Cukup', 'Kompeten', 'Cukup Kompeten', 'Kurang']),
    pengamat: a.pilih(['Pak Kar', '', undefined]), pengamatId: a.pilih(['u1', 'u2']), payload: '{}',
  }));
  const semua = a.ya(), lihat = a.ya(0.3), pengawas = a.ya(0.3), q = a.pilih(['', '', 'adi', 'XI', 'tidak-ada', '<b>', 'pak kar']);
  const L = lama({ S: { tab: tipe === 'siswa' ? 'observasi-siswa' : 'observasi', user: { id: 'u1' }, users: [], observasi: rows }, can: (p: string) => p !== 'observasi-semua' || semua, isLihat: () => lihat, actRole: () => (pengawas ? 'pengawassek' : 'guru') });
  L.OB.tipe = tipe; L.OB.q = q;
  // Seperti js/peran-ukk.js: Pengawas melihat semua tetapi hanya mengubah miliknya.
  if (pengawas) L.setBoleh((r: { pengamatId?: unknown }) => r.pengamatId === 'u1');
  const data: DataDaftarObservasi = L.obsReactData();
  return { L, rows, tipe, semua, data };
}

describe('daftar Observasi React sama dengan obsListView lama', () => {
  it('2.000 keadaan acak', () => {
    let kartu = 0, kosong = 0;
    for (let k = 1; k <= 2000; k++) {
      const { L, rows, tipe, semua, data } = keadaan(k * 7919);
      expect(data.daftar).toEqual(I.terlihat(rows, tipe, { semua, userId: 'u1', tampilNama: () => true }));
      const html = L.obsListView();
      expect(rapikan(renderToStaticMarkup(<StatistikObservasi {...data} />))).toBe(rapikan(isiWadah(html, 'obs-statistik', '<div class="row"')));
      const baru = rapikan(renderToStaticMarkup(<KartuObservasi {...data} />));
      expect(baru).toBe(rapikan(isiWadah(html, 'obs-daftar', '<p class="note">' + (html.includes('<p class="note">Admin') ? 'Admin' : 'Anda'))));
      if (baru.includes('<article')) kartu++; else kosong++;
    }
    expect(kartu).toBeGreaterThan(300);
    expect(kosong).toBeGreaterThan(300);
  }, 30000);
});

describe('tombol Ubah dan Hapus', () => {
  // Di aplikasi daftar sudah disaring kepemilikan; komponen tetap tidak boleh memberi tombol ubah untuk catatan orang lain.
  it('hanya untuk pemilik bila tidak melihat semua', () => {
    const h = renderToStaticMarkup(<KartuObservasi daftar={[{ id: 'x', guru: 'A', pengamatId: 'u2' }]} q="" semua bolehUbah={[]} labelPengamat="Pengamat" labelUnit="Guru" ajakBaru />);
    expect(h).toContain('data-act="ob-view"');
    expect(h).not.toContain('ob-edit');
    expect(h).not.toContain('ob-del');
  });
});

describe('skema observasi', () => {
  const sah = { $id: 'a', ts: 1, tipe: null, guru: 'Adi', mapel: 'Rem', kelas: 'XII', tanggal: '2026-12-21', pengamatId: 'u1', skor: 80, kategori: 'Sangat Kompeten', payload: '{}' };
  it('dokumen sah lolos; kolom salah dilaporkan', () => {
    expect(periksaObservasi([sah])).toEqual([]);
    expect(periksaObservasi([{ ...sah, skor: 101, payload: '[1]', guru: '' }, null])).toEqual([{ id: 'a', kolom: ['guru', 'skor', 'payload'] }, { id: '', kolom: ['(dokumen)'] }]);
  });
});
