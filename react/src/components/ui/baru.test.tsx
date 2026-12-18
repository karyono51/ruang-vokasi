import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import BarisDaftar from './BarisDaftar';
import Kartu from './Kartu';
import KelompokTombol from './KelompokTombol';
import { KeadaanGalat } from './Keadaan';
import { samaIsi, samaProps } from './bandingkan';
import { Menu } from '../../features/pkl/Rangka';
import Rekap, { type DataRekap } from '../../features/pkl/Rekap';
import Siswa, { type DataSiswa } from '../../features/pkl/Siswa';

describe('komponen bersama baru', () => {
  it('Kartu mengikuti struktur uiCard: card, card-h, card-t, card-a; nada memberi garis kiri', () => {
    expect(html(<Kartu judul="Judul">isi</Kartu>)).toBe('<div class="card"><div class="card-h"><div class="card-t"><b>Judul</b></div></div>isi</div>');
    expect(html(<Kartu judul="J" nada="warn" id="x" aksi={<i>a</i>} />))
      .toBe('<div class="card warn" id="x"><div class="card-h"><div class="card-t"><b>J</b></div><div class="card-a"><i>a</i></div></div></div>');
  });
  it('BarisDaftar dan KelompokTombol memakai kelas baku, tanpa gaya inline', () => {
    expect(html(<BarisDaftar>x</BarisDaftar>)).toBe('<div class="dv">x</div>');
    expect(html(<BarisDaftar rapat>x</BarisDaftar>)).toBe('<div class="dv rapat">x</div>');
    expect(html(<KelompokTombol akhir kelas="pk-aksi">x</KelompokTombol>)).toBe('<div class="btn-row end pk-aksi">x</div>');
  });
  it('KeadaanGalat memakai kelas err (token tema), bukan warna tetap', () => {
    expect(html(<KeadaanGalat>Gagal</KeadaanGalat>)).toBe('<div role="alert" class="err">Gagal</div>');
  });
});

describe('pembanding memo', () => {
  it('samaIsi: objek baru berisi sama dianggap sama; larik dibandingkan satu tingkat', () => {
    expect(samaIsi({ a: 1, b: 'x', c: ['p', 'q'] }, { a: 1, b: 'x', c: ['p', 'q'] })).toBe(true);
    expect(samaIsi({ a: 1 }, { a: 2 })).toBe(false);
    expect(samaIsi({ c: ['p'] }, { c: ['p', 'q'] })).toBe(false);
    expect(samaIsi({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(samaIsi([1, 2], { 0: 1, 1: 2 })).toBe(false);
    expect(samaIsi(null, {})).toBe(false);
  });
  it('samaProps: membandingkan isi tiap prop', () => {
    expect(samaProps({ p: { id: '1', t: 'a' }, boleh: true }, { p: { id: '1', t: 'a' }, boleh: true })).toBe(true);
    expect(samaProps({ p: { id: '1', t: 'a' }, boleh: true }, { p: { id: '1', t: 'b' }, boleh: true })).toBe(false);
  });
});

describe('Menu PKL: pola tablist', () => {
  const daftar = [{ k: 'beranda', l: 'Beranda', ikon: '' }, { k: 'absen', l: 'Absen', ikon: '' }, { k: 'jurnal', l: 'Jurnal', ikon: '' }];
  it('hanya tab terpilih yang masuk urutan Tab; tanpa aria-pressed (tidak valid pada role=tab)', () => {
    const h = html(<Menu tab="absen" daftar={daftar} />);
    expect(h).not.toContain('aria-pressed');
    expect(h.match(/tabindex="0"/g)).toHaveLength(1);
    expect(h.match(/tabindex="-1"/g)).toHaveLength(2);
    expect(h).toMatch(/data-v="absen" aria-selected="true" tabindex="0"/);
  });
  it('tab tak dikenal: tab pertama tetap bisa difokus', () => {
    expect(html(<Menu tab="hilang" daftar={daftar} />)).toMatch(/data-v="beranda" aria-selected="false" tabindex="0"/);
  });
});

describe('Rekap: warna kode lewat kelas token', () => {
  const d: DataRekap = { hariIni: '2026-12-17', siswa: [{ id: 's1', nama: 'Ani', kelas: 'XII', tempat: 'CV', mulai: '2026-12-01', selesai: '', hari: '1,2,3,4,5', libur: [], catat: { '2026-12-01': 'H', '2026-12-02': 'I', '2026-12-03': 'S', '2026-12-04': 'L' } }] };
  it('H/I/S/L/A memakai kelas k-*, tanpa atribut style', () => {
    const h = html(<Rekap {...d} />);
    for (const k of ['H', 'I', 'S', 'L', 'A']) expect(h).toContain(`class="k-${k}">${k}<`);
    expect(h).not.toMatch(/style="color/);
    expect(h).toContain('<th scope="row">Ani');
  });
});

describe('Siswa: markup memakai komponen bersama', () => {
  const d: DataSiswa = {
    idSiswa: 's1', ikonKamera: '', tempat: null, guru: '-', instruktur: '', periode: '-', belum: 'Belum ditempatkan.',
    hariIni: { tanggal: '2026-12-17', chips: [] }, absen: { boleh: true, alasan: '' }, jurnalBuka: { boleh: false, alasan: 'Isi setelah absen.' },
    rekap: null, riwayat: [{ id: 'a1', tipe: 'Masuk', tanggal: '2026-12-17', jam: '07:00', foto: '', fotoAda: false, lokasi: ['ok', 'Di lokasi'], cat: '', terkirim: false, luarPeriode: false, uji: false, nama: 'Ani' }],
    jurnal: [],
  };
  it('tombol, pill, dan daftar kosong tetap membawa data-act yang sama', () => {
    const h = html(<Siswa {...d} />);
    expect(h).toContain('<button type="button" class="btn primary" data-act="pkl-absen">');
    expect(h).toContain('<button type="button" class="btn" data-act="pkl-new" data-k="jurnal" disabled="">Tulis jurnal</button>');
    expect(h).toContain('<span class="pill warn">Belum absen</span>');
    expect(h).toContain('<span class="pill warn">Belum terkirim</span>');
    expect(h).toContain('<div class="dv rapat">');
    expect(h).toContain('<div class="note">Belum ada jurnal.</div>');
    expect(h).not.toContain('PDF jurnal saya');
  });
});

describe('penjaga gaya: fitur PKL tidak lagi menulis warna atau garis pemisah inline', () => {
  // Peta.tsx dikecualikan: warna titik peta adalah data penanda Leaflet, bukan gaya kartu.
  const sumber = import.meta.glob('../../features/pkl/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  const berkas = Object.entries(sumber).filter(([f]) => !f.includes('.test') && !f.endsWith('/Peta.tsx'));
  it('ada berkas yang diperiksa', () => { expect(berkas.length).toBeGreaterThan(15); });
  it.each(berkas)('%s', (_f, s) => {
    expect(s).not.toMatch(/#[0-9a-fA-F]{6}\b/);
    expect(s).not.toMatch(/borderTop/);
    expect(s).not.toMatch(/<button[^>]*className="btn/);
  });
});
