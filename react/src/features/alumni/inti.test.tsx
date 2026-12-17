import kodeLama from '../../../../js/alumni.js?raw';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Daftar from './Daftar';
import Dasbor from './Dasbor';
import * as I from './inti';

// Menjalankan js/alumni.js yang lama dan membandingkan hasilnya dengan padanan TypeScript (perbandingan regresi).
const esc = (s: unknown) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
/* eslint-disable @typescript-eslint/no-explicit-any */
function lama(): any {
  const ctx: any = {
    console, Math, JSON, Object, Array, Number, String, Date, Promise, parseInt, setTimeout: () => 0, navigator: { onLine: true },
    localStorage: { getItem: () => null, setItem: () => undefined }, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null },
    window: {}, ICO: { chev: '' }, NAVTABS: [], NAVPERM: {}, V: { mode: 'list' }, svg: () => '',
    S: { tab: 'alumni', user: { id: 'u1', nama: 'Guru', sekolah: 'MEDINA' } }, CFG: { DB: 'tbsm' }, Appwrite: { ID: { unique: () => 'x' } },
    can: () => true, isLihat: () => false, schKode: () => 'MEDINA', schLintas: () => false, esc, toast() {}, uid: () => 'u', render() {},
    viewKatalog: () => '', uiConfirm: async () => true, Cloud: { on: false },
  };
  // Kode lama berjalan dengan `ctx` sebagai lingkup global tiruan (tanpa pustaka node).
  new Function('ctx', 'with(ctx){' + kodeLama +
    '\n;ctx.A={ALM,alTurunStatus,alFilter,alTahun,alPct,alHp,alNisn,alSudah,alDariDoc,alKeDoc,alDaftarHtml,viewAlumniDasbor,alKolom,AL_STATUS,AL_DUDI,AL_ASPEK};}')(ctx);
  return ctx.A;
}
const teksDari = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

const t = (o: I.Tracer = {}): I.Tracer => o;
const asp = (n: number): I.Tracer => Object.fromEntries(I.ASPEK.map((_, i) => ['asp' + (i + 1), n]));
const A = (o: Partial<I.Alumni>): I.Alumni => ({
  id: 'a1', r: 1, nisn: '0061234567', nama: 'Budi', prodi: 'TSM', sekolah: 'MEDINA', tahun: '2024', status: '', ts: 1, oleh: '', hp: '', email: '', dudiLink: '', dudiStatus: '', t: {}, ...o,
});
const data: I.Alumni[] = [
  A({ id: '1', nama: 'Citra', nisn: '0000000001', status: 'bekerja', tahun: '2024', hp: '0812-3456', t: t({ kuliah: 'Tidak', kerja: 'Ya', sesuai: 'Sesuai', ...asp(4) }), dudiStatus: 'terisi' }),
  A({ id: '2', nama: 'Andi <b>', nisn: '0000000002', status: 'kuliah', tahun: '2023', prodi: 'TKJ', t: t({ kuliah: 'Ya', kerja: 'Tidak', ...asp(3) }) }),
  A({ id: '3', nama: 'Dewi', nisn: '0000000003', status: 'wirausaha', tahun: '2024', hp: '628111', t: t({ kuliah: 'Tidak', kerja: 'Ya', sesuai: 'Tidak sesuai', asp1: 2, asp2: 0 }) }),
  A({ id: '4', nama: 'Eko', nisn: '0000000004', status: '', tahun: '', dudiStatus: 'diteruskan' }),
  A({ id: '5', nama: 'budi', nisn: '0000000005', status: 'lainnya', tahun: '2023' }),
  A({ id: '6', nama: 'Fajar', nisn: '0000000006', status: 'menganggur', tahun: '2022', hp: '081', t: t({ kuliah: 'Tidak', kerja: 'Tidak' }) }),
];

describe('alumni: inti TypeScript sama dengan js/alumni.js', () => {
  const L = lama();
  it('daftar konstanta sama', () => {
    expect(I.STATUS).toEqual(L.AL_STATUS); expect(I.DUDI).toEqual(L.AL_DUDI); expect(I.ASPEK).toEqual(L.AL_ASPEK);
  });
  it('turunStatus', () => {
    for (const x of [t(), t({ kerja: 'Ya', jenisKerja: 'Buruh' }), t({ kerja: 'Ya', jenisKerja: 'Berwirausaha sendiri' }), t({ kerja: 'Ya', jenisKerja: 'Membantu usaha' }), t({ kuliah: 'Ya' }), t({ kerja: 'Tidak' }), t({ kerja: 'Tidak', kuliah: 'Ya' })])
      expect(I.turunStatus(x)).toBe(L.alTurunStatus(x));
  });
  it('nisn, hp, pct, sudah', () => {
    for (const x of ['0812-345 678', '', null, '62 81', '8123', '00 61-23']) { expect(I.hp(x)).toBe(L.alHp(x)); expect(I.nisn(x)).toBe(L.alNisn(x)); }
    for (const [n, tt] of [[0, 0], [1, 3], [2, 3], [5, 7]]) expect(I.pct(n, tt)).toBe(L.alPct(n, tt));
    for (const r of data) expect(I.sudah(r)).toBe(L.alSudah(r));
  });
  it('saring dan daftarTahun', () => {
    L.ALM.rows = data.map((r) => ({ ...r }));
    expect(I.daftarTahun(data)).toEqual(L.alTahun(data));
    for (const f of [{ q: '', th: '', pr: '', st: '' }, { q: 'budi', th: '', pr: '', st: '' }, { q: '0000000003', th: '', pr: '', st: '' }, { q: '', th: '2024', pr: '', st: '' }, { q: '', th: '', pr: 'TKJ', st: '' }, { q: '', th: '', pr: '', st: 'belum' }, { q: '', th: '2023', pr: '', st: 'kuliah' }, { q: 'zzz', th: '', pr: '', st: '' }]) {
      Object.assign(L.ALM, f);
      expect(I.saring(data, f).map((r) => r.id)).toEqual(L.alFilter(L.alKolom()).map((r: I.Alumni) => r.id));
    }
  });
  it('dariDoc dan keDoc', () => {
    const doc = { $id: 'd1', nisn: '1', nama: 'X', tahun: 2024, status: 'kuliah', ts: 5, oleh: 'g', payload: JSON.stringify({ hp: '08', email: 'e@x', dudiLink: 'https://a', dudiStatus: 'terisi', t: { kuliah: 'Ya' } }) };
    expect(I.dariDoc(doc)).toEqual(L.alDariDoc(doc));
    // payload rusak: kode lama tidak mengisi hp/email/dudi (undefined); versi TypeScript selalu memberi teks kosong
    expect(I.dariDoc({ $id: 'd2', payload: '{rusak' })).toEqual({ ...L.alDariDoc({ $id: 'd2', payload: '{rusak' }), hp: '', email: '', dudiLink: '', dudiStatus: '' });
    expect(I.dariDoc({})).toEqual({ ...L.alDariDoc({}), id: '' }); // id tak ada: lama undefined, baru ''
    const r = I.dariDoc(doc);
    expect(I.keDoc(r, 99)).toEqual(L.alKeDoc(r));
    expect(I.keDoc({ ...r, ts: 0, tahun: 'abc', oleh: 'x'.repeat(80) }, 99)).toEqual({ ...L.alKeDoc({ ...r, ts: 99, tahun: 'abc', oleh: 'x'.repeat(80) }) });
  });
  it('tampilan Daftar: teks sama dengan alDaftarHtml', () => {
    for (const f of [{ q: '', th: '', pr: '', st: '' }, { q: 'budi', th: '', pr: '', st: '' }, { q: 'zzz', th: '', pr: '', st: '' }]) {
      L.ALM.rows = data.map((r) => ({ ...r })); Object.assign(L.ALM, f);
      const baru = html(<Daftar semua={data} tampil={I.saring(data, f)} boleh />);
      expect(teksDari(baru)).toBe(teksDari(L.alDaftarHtml()));
    }
    L.ALM.rows = []; Object.assign(L.ALM, { q: '', th: '', pr: '', st: '' });
    expect(teksDari(html(<Daftar semua={[]} tampil={[]} boleh />))).toBe(teksDari(L.alDaftarHtml()));
  });
  it('tampilan Dasbor: teks sama dengan viewAlumniDasbor (tanpa kartu filter tahun)', () => {
    for (const th of ['', '2024', '2023']) {
      L.ALM.rows = data.map((r) => ({ ...r })); Object.assign(L.ALM, { q: '', th, pr: '', st: '' });
      const lamaHtml: string = L.viewAlumniDasbor().replace(/^<section class="card">.*?<\/section>/s, '').replace(/^<div id="al-dasbor">/, '').replace(/<\/div>$/, '');
      expect(teksDari(html(<Dasbor d={I.ringkasDasbor(data, th)} />))).toBe(teksDari(lamaHtml));
    }
  });
});
