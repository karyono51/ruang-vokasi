import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DaftarKartuLkpd, Kartu, type DataDaftarLkpd } from './DaftarKartu';
import { kartuLkpd, type ModulDaftar, type RekamDaftar } from './daftar';

const modul = (id: string, o: Partial<ModulDaftar> = {}): ModulDaftar => ({ id, title: 'LKPD ' + id, unit: 'Unit', kelas: 'X', status: 'published', active: true, duration: 90, steps: [1, 2, 3], quiz: [1, 2], ...o });
const rek = (ts: number, score: number): RekamDaftar => ({ moduleId: 'M', sid: 'u1', ts, score, payload: JSON.stringify({ mode: 'ujian' }) });
const data = (o: Partial<DataDaftarLkpd> = {}): DataDaftarLkpd => ({ staf: false, modul: [modul('M')], elemen: {}, rekam: [], sid: 'u1', kkm: 75, sekarang: new Date('2026-12-20T10:00:00').getTime(), ...o });

describe('kartu LKPD (React) sama bentuknya dengan HTML lama', () => {
  it('kartu siswa: kelas, judul, penanda, status, tombol dengan data-act dan data-v', () => {
    const h = html(<DaftarKartuLkpd {...data()} />);
    expect(h).toBe(
      '<article class="card job "><div class="row sb"><h3 class="grow">LKPD M</h3></div>' +
        '<div class="meta"><span>Unit</span><span class="mono">90 menit</span><span>3 langkah, 2 soal</span></div>' +
        '<div class="lkm-tags"><span class="pill warn">Ujian</span></div>' +
        '<div class="row sb" style="flex-wrap:wrap;gap:8px"><span class="pill plain">Belum dikerjakan</span></div>' +
        '<button type="button" class="btn primary small" data-act="lkc-open" data-v="M">Mulai praktik</button></article>',
    );
  });
  it('status Kompeten diikuti spasi dan Menunggu guru; kartu berkelas st-ok', () => {
    const h = html(<DaftarKartuLkpd {...data({ rekam: [rek(1, 80)] })} />);
    expect(h).toContain('<article class="card job st-ok">');
    expect(h).toContain('<span class="pill ok">Kompeten · 80</span> <span class="pill plain">Menunggu guru</span>');
    expect(h).toContain('>Buka lagi</button>');
  });
  it('di luar jadwal: pill peringatan menggantikan tombol', () => {
    const h = html(<DaftarKartuLkpd {...data({ modul: [modul('M', { buka: '2027-01-01T07:00:00' })] })} />);
    expect(h).toMatch(/<span class="pill warn">Belum dibuka\. Dibuka [^<]+<\/span><\/article>$/);
    expect(h).not.toContain('<button');
  });
  it('kartu guru: tombol dalam baris, Ekspor lewat data-lkio, urutan tombol', () => {
    const h = html(<DaftarKartuLkpd {...data({ staf: true, ekspor: true, analisis: true })} />);
    expect(h).toContain('<div class="row" style="flex-wrap:wrap;gap:6px">');
    expect([...h.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map((m) => m[1])).toEqual(['Buka LKPD', 'Pratinjau', 'Edit', 'Ekspor', 'Analisis', 'Pengaturan', 'Sembunyikan']);
    expect(h).toContain('<button type="button" class="btn small" data-lkio="exp-one" data-v="M">Ekspor</button>');
    expect(h).toContain('<button type="button" class="btn primary small" data-act="lkc-open" data-v="M">Buka LKPD</button>');
    expect(h).toContain('<span class="pill ok">Tampil</span>');
  });
  it('SKKNI dan Elemen CP dilampirkan sebagai lipatan; kartu bertaut elemen diurutkan dulu', () => {
    const h = html(<DaftarKartuLkpd {...data({ modul: [modul('B-1'), modul('A-2', { skkni: 'SKKNI 1' })], elemen: { 'A-2': { urut: 3, label: 'Elemen 1 · Dasar' } } })} />);
    expect(h.indexOf('LKPD A-2')).toBeLessThan(h.indexOf('LKPD B-1'));
    expect(h).toContain('<details class="lk-elnote"><summary class="note">Kode SKKNI</summary><div class="note mono">SKKNI 1</div></details>');
    expect(h).toContain('<details class="lk-elnote"><summary class="note">Elemen CP</summary><div class="note">Elemen 1 · Dasar</div></details></article>');
  });
  it('daftar kosong: teks sesuai peran', () => {
    expect(html(<DaftarKartuLkpd {...data({ modul: [] })} />)).toBe('<div class="card muted">Belum ada LKPD tampil untuk kelas ini. Hubungi guru.</div>');
    expect(html(<DaftarKartuLkpd {...data({ modul: [], staf: true })} />)).toBe('<div class="card muted">Belum ada LKPD untuk kelas ini.</div>');
  });
  it('teks dari data tidak menjadi HTML', () => {
    const h = html(<DaftarKartuLkpd {...data({ modul: [modul('M', { title: '<img src=x onerror=alert(1)> & "uji"' })] })} />);
    expect(h).not.toContain('<img');
    expect(h).toContain('&lt;img src=x onerror=alert(1)&gt; &amp; &quot;uji&quot;');
  });
  it('Kartu bisa digambar langsung dari model', () => {
    const k = kartuLkpd(modul('M'), { staf: false, rekam: [], sid: 'u1', kkm: 75, sekarang: 0 });
    expect(html(<Kartu k={k} staf={false} />)).toContain('data-act="lkc-open"');
  });
});
