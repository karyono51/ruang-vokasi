import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import * as I from './inti';
import { acak, lama } from './lama';
import { KartuUkk, StatistikUkk, type DataDaftarUkk } from './DaftarUkk';

const rapikan = (h: string) => h.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, '>');
const isiWadah = (html: string, id: string, akhir: string) => {
  const awal = html.indexOf('>', html.indexOf('id="' + id + '"')) + 1;
  return html.slice(awal, html.indexOf(akhir, awal) - '</div>'.length);
};
const TEKS = ['Adi', 'Bu <b>Ani</b>', 'O\'Neil & "Co"', '', 'Rudi', '<img src=x onerror=alert(1)>', undefined];

/** Satu keadaan acak: catatan UKK (dan bukan UKK), rombel, pencarian, peran, kriteria. */
export function keadaan(benih: number) {
  const a = acak(benih);
  const lembarId = Object.keys(lama().OBU.lb);
  // Dengan rombel Akademik (abPilihan) tanpa tingkat, daftar tidak disaring menurut kelas (catatan tanpa kelas ikut tampil).
  const ab = a.ya(0.25), rb = ab ? 'rb1' : a.pilih(['', 'kX', 'kXI', 'kXII', 'kXII', 'kXI']), tingkat = ab ? '' : rb.slice(1);
  const rows = Array.from({ length: a.n(11) }, (_, i) => ({
    id: 'r' + i + a.pilih(['', '"x']), tipe: a.pilih(['ukk', 'ukk', 'ukk', 'ukk', 'ukk', 'guru', 'siswa', undefined]), guru: a.pilih(TEKS),
    kelas: a.ya(0.65) ? tingkat || 'XII' : a.pilih(['X', 'XI', 'XII', undefined]),
    tanggal: a.pilih(['2026-12-21', '2026-11-05', '', 'x']), ts: a.n(1e6), skor: a.pilih([0, 30, 60, 61, 74, 75, 80, 90, 91, 100, '80', undefined, 'abc']),
    pengamat: a.pilih(['Pak Kar', '', undefined, 'Bu <i>Sri</i>']), pengamatId: a.pilih(['u1', 'u1', 'u2']),
    payload: a.pilih(['{}', '', 'rusak', JSON.stringify({ lembar: a.pilih([...lembarId, 'tidak-ada']) })]),
  }));
  const semua = a.ya(), lihat = a.ya(0.3), pengawas = a.ya(0.3), q = a.ya(0.7) ? '' : a.pilih(['adi', 'XI', 'tidak-ada', '<b>', 'pak kar', 'undefined', 'rudi']);
  const kr = a.ya(0.4) ? [a.pilih([50, 61, 65]), a.pilih([70, 75, 80]), a.pilih([85, 91, 95])] : null;
  const L = lama({
    S: { tab: 'observasi-ukk', user: { id: 'u1', nama: 'Penguji' }, users: [], observasi: rows },
    can: (p: string) => p !== 'observasi-semua' || semua, isLihat: () => lihat, actRole: () => (pengawas ? 'pengawassek' : 'guru'), uoUnit: () => true,
    ...(ab ? { abPilihan: () => [{ key: 'rb1', nama: 'Rombel A', tingkat: '-' }] } : {}),
  });
  if (kr) L.setKriteria(kr);
  L.OU.q = q; L.OU.rb = rb;
  if (pengawas) L.setBoleh((r: { pengamatId?: unknown }) => r.pengamatId === 'u1');
  return { L, rows, semua, rb, tingkat, q };
}

describe('daftar Observasi UKK React sama dengan obuListView lama', () => {
  it('3.000 keadaan acak', () => {
    let kartu = 0, kosong = 0, tanpaWadah = 0, ubah = 0, sk = 0;
    for (let k = 1; k <= 3000; k++) {
      const { L, rows, semua, rb, tingkat } = keadaan(k * 104729);
      const html: string = L.obuListView();
      if (!html.includes('id="obu-daftar"')) { // rombel belum dipilih: tidak ada daftar
        expect(rb).toBe('');
        expect(html).not.toContain('id="obu-statistik"');
        tanpaWadah++;
        continue;
      }
      const data: DataDaftarUkk = L.obuReactData();
      expect(data.daftar).toEqual(I.terlihat(rows, 'ukk', { semua, userId: 'u1', tampilNama: () => true }).filter((r) => !tingkat || r.kelas === tingkat));
      expect(rapikan(renderToStaticMarkup(<StatistikUkk {...data} />))).toBe(rapikan(isiWadah(html, 'obu-statistik', '<div class="row obu-act"')));
      const baru = rapikan(renderToStaticMarkup(<KartuUkk {...data} />));
      expect(baru).toBe(rapikan(isiWadah(html, 'obu-daftar', '<p class="note">' + (html.includes('<p class="note">Admin') ? 'Admin' : 'Anda'))));
      if (baru.includes('<article')) kartu++; else kosong++;
      if (baru.includes('obu-edit')) ubah++;
      if (baru.includes('pill ok sk')) sk++;
    }
    expect(kartu).toBeGreaterThan(1000);
    expect(kosong).toBeGreaterThan(300);
    expect(tanpaWadah).toBeGreaterThan(300);
    expect(ubah).toBeGreaterThan(200);
    expect(sk).toBeGreaterThan(100);
  }, 60000); // di runner CI bisa lebih dari 5 detik (batas bawaan Vitest)
});

describe('modelDaftarUkk (dihitung dengan tangan)', () => {
  const r = (id: string, skor: unknown, o: Partial<I.Rekaman> = {}): I.Rekaman => ({ id, guru: 'S' + id, kelas: 'X', skor, pengamat: 'P', ...o });
  const o = { q: '', bolehUbah: ['b'], namaLembar: { a: 'Lembar A', b: 'Lembar B' }, kriteria: [61, 75, 91] };

  it('statistik: ambang Kompeten selalu 75, rata-rata dibulatkan, skor bukan angka dihitung 0', () => {
    const m = I.modelDaftarUkk([r('a', 75), r('b', 74), r('c', '90'), r('d', 'abc')], o);
    expect(m.jumlah).toBe(4);
    expect(m.kompeten).toBe(2);
    expect(m.rata).toBe(60); // (75+74+90+0)/4 = 59,75
  });

  it('kategori mengikuti kriteria yang berlaku, bukan kolom kategori tersimpan', () => {
    const k = (kr: number[], skor: number) => I.modelDaftarUkk([r('a', skor, { kategori: 'Sangat Kompeten' })], { ...o, kriteria: kr }).kartu[0];
    expect(k([61, 75, 91], 91)).toMatchObject({ kat: 'Sangat Kompeten', kelasPill: 'ok sk' });
    expect(k([61, 75, 91], 90)).toMatchObject({ kat: 'Kompeten', kelasPill: 'ok' });
    expect(k([61, 75, 91], 61)).toMatchObject({ kat: 'Cukup Kompeten', kelasPill: 'warn' });
    expect(k([61, 75, 91], 60)).toMatchObject({ kat: 'Belum Kompeten', kelasPill: 'bad' });
    expect(k([50, 70, 85], 60)).toMatchObject({ kat: 'Cukup Kompeten' });
    expect(k([50, 70, 85], 85)).toMatchObject({ kat: 'Sangat Kompeten' });
  });

  it('pencarian hanya pada nama, kelas, penguji (tanpa lembar), tidak peka huruf besar; statistik tidak ikut tersaring', () => {
    const d = [r('a', 80, { guru: 'Budi', pengamat: 'Pak Kar' }), r('b', 70, { guru: 'Citra', kelas: 'XI' }), r('c', 60, { guru: undefined, pengamat: undefined })];
    const ids = (q: string) => I.modelDaftarUkk(d, { ...o, q }).kartu.map((x) => x.r.id);
    expect(ids('budi')).toEqual(['a']);
    expect(ids('xi')).toEqual(['b']);
    expect(ids('pak kar')).toEqual(['a']);
    expect(ids('lembar')).toEqual([]);
    expect(ids('undefined')).toEqual(['c']); // sama dengan JS lama: String(undefined)
    expect(I.modelDaftarUkk(d, { ...o, q: 'budi' }).jumlah).toBe(3);
  });

  it('nama lembar dan izin ubah dibaca dari data JS', () => {
    const m = I.modelDaftarUkk([r('a', 80), r('b', 80), r('z', 80)], o);
    expect(m.kartu.map((x) => [x.lembar, x.boleh])).toEqual([['Lembar A', false], ['Lembar B', true], ['', false]]);
  });
});

describe('komponen daftar UKK', () => {
  const dasar: DataDaftarUkk = { daftar: [{ id: 'x', guru: 'A', kelas: 'XII', skor: 80, pengamatId: 'u2' }], q: '', semua: false, bolehUbah: [], namaLembar: { x: 'Lembar X' }, kriteria: [61, 75, 91], ajakBaru: true };

  it('Ubah dan Hapus hanya untuk id yang boleh', () => {
    const tanpa = renderToStaticMarkup(<KartuUkk {...dasar} />);
    expect(tanpa).toContain('data-act="obu-view"');
    expect(tanpa).toContain('data-act="obu-pdf"');
    expect(tanpa).not.toContain('obu-edit');
    expect(tanpa).not.toContain('obu-del');
    const ada = renderToStaticMarkup(<KartuUkk {...dasar} bolehUbah={['x']} />);
    expect(ada).toContain('data-act="obu-edit"');
    expect(ada).toContain('data-act="obu-del"');
  });

  it('label penguji hanya bila melihat semua', () => {
    expect(renderToStaticMarkup(<KartuUkk {...dasar} />)).toContain('Observasi saya');
    expect(renderToStaticMarkup(<KartuUkk {...dasar} semua />)).toContain('Penguji: -');
  });

  it('teks kosong: mengajak membuat baru hanya bila peran boleh membuat', () => {
    expect(renderToStaticMarkup(<KartuUkk {...dasar} daftar={[]} />)).toContain('+ Observasi baru');
    expect(renderToStaticMarkup(<KartuUkk {...dasar} daftar={[]} ajakBaru={false} />)).not.toContain('+ Observasi baru');
    expect(renderToStaticMarkup(<KartuUkk {...dasar} q="tidak-ada" />)).toContain('Tidak ada observasi yang cocok.');
  });
});
