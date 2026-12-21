import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PanelPengaturanLkpd, type DataPanelLkpd } from './PanelPengaturan';

const modul = { title: 'Cek aki', checks: [['Aki', 'Ukur 12 V'], ['Rem', 'Tebal kampas']] as const, fotoWajib: undefined as unknown };
const data = (o: Partial<DataPanelLkpd> = {}, draf: Record<string, unknown> = {}): DataPanelLkpd => ({
  modul, kkm: 75, kelasJudul: 'Kelas X', kunci: null,
  draf: { tampil: true, mode: 'latihan', maxTry: 0, showKey: true, pandu: true, fotoWajib: [], buka: '', tutup: '', kunci: true, pertBuka: 0, ...draf }, ...o,
});
const kunci = (o: Partial<NonNullable<DataPanelLkpd['kunci']>> = {}): NonNullable<DataPanelLkpd['kunci']> => ({
  opsi: [{ v: 1, label: 'Kegiatan 1' }, { v: 2, label: 'Kegiatan 2' }],
  status: { cloud: false, sibuk: false, belumMuat: false, pesan: '', baris: [] }, ...o,
});

describe('panel Pengaturan LKPD (React) sama bentuknya dengan HTML lama', () => {
  it('mode Latihan: lima bagian bernomor 1 sampai 5, tanpa Aturan Ujian', () => {
    const h = html(<PanelPengaturanLkpd {...data()} />);
    const judul = [...h.matchAll(/<h4><span class="lkp-no">(\d)<\/span>([^<]+)<\/h4>/g)].map((m) => m[1] + ' ' + m[2]);
    expect(judul).toEqual(['1 Paket dan mode', '2 Aturan Latihan', '3 Jadwal dan kunci pertemuan', '4 Foto bukti per komponen', '5 Terapkan dan simpan']);
    expect(h).not.toContain('</span>Aturan Ujian</h4>');
  });
  it('mode Ujian: bagian Aturan Ujian dan Latihan sebelum Ujian menambah dua nomor', () => {
    const h = html(<PanelPengaturanLkpd {...data({}, { mode: 'ujian', maxTry: 2 })} />);
    const judul = [...h.matchAll(/<h4><span class="lkp-no">(\d)<\/span>([^<]+)<\/h4>/g)].map((m) => m[1] + ' ' + m[2]);
    expect(judul).toEqual(['1 Paket dan mode', '2 Aturan Ujian', '3 Latihan sebelum Ujian', '4 Jadwal dan kunci pertemuan', '5 Foto bukti per komponen', '6 Terapkan dan simpan']);
    expect(h).toContain('<option value="2" selected="">2 kali</option>');
  });
  it('ringkasan untuk siswa dihitung dari draf: Latihan boleh diulang, nilai tidak masuk rekap', () => {
    const h = html(<PanelPengaturanLkpd {...data()} />);
    expect(h).toContain('<div id="lkp-ring"><ul><li>Boleh diulang tanpa batas; nilai <b>tidak masuk</b> Rekap nilai</li>');
    expect(h).toContain('<li>Status: <b>tampil ke siswa</b></li></ul>');
  });
  it('tombol dan isian membawa atribut yang dibaca penangan lama', () => {
    const h = html(<PanelPengaturanLkpd {...data({}, { semua: true })} />);
    for (const a of ['data-act="lkm-cancel"', 'data-act="lkm-save"', 'data-act="lkp-paket" data-v="latihan"', 'data-act="lkp-paket" data-v="ujian"', 'data-act="lkm-mode" data-v="latihan" aria-pressed="true"', 'data-act="lkm-mode" data-v="ujian" aria-pressed="false"', 'data-act="lkm-clear"', 'data-act="lkm-foto-all"', 'data-act="lkm-foto-none"']) expect(h).toContain(a);
    expect(h).toContain('<input type="checkbox" data-lkm="semua" checked=""/>');
    expect(h).toContain('<input type="datetime-local" data-lkm="buka" value=""/>');
  });
  it('foto wajib: satu kotak per komponen dengan indeks, yang dicentang sesuai draf; tersimpan disebut dengan nomor', () => {
    const h = html(<PanelPengaturanLkpd {...data({ modul: { ...modul, fotoWajib: [1] } }, { fotoWajib: [1] })} />);
    expect(h).toContain('<input type="checkbox" data-lkm-foto="0"/><span><b>1. Aki</b><small>Ukur 12 V</small>');
    expect(h).toContain('<input type="checkbox" data-lkm-foto="1" checked=""/><span><b>2. Rem</b>');
    expect(h).toContain('<b>Wajib foto saat ini (tersimpan):</b> 2. Rem</p>');
  });
  it('tanpa foto wajib tersimpan: pesan belum ada item', () => {
    expect(html(<PanelPengaturanLkpd {...data()} />)).toContain('<p class="note"><b>Belum ada item yang wajib foto.</b></p>');
  });
  it('kunci pertemuan hanya tampil bila ada datanya; pilihan Sampai, status kosong, dan tombol Muat status', () => {
    expect(html(<PanelPengaturanLkpd {...data()} />)).not.toContain('Aktifkan kunci per kegiatan');
    const h = html(<PanelPengaturanLkpd {...data({ kunci: kunci({ status: { cloud: true, sibuk: false, belumMuat: true, pesan: '', baris: [] } }) }, { pertBuka: 2 })} />);
    expect(h).toContain('<option value="0">Semua kegiatan</option><option value="1">Sampai Kegiatan 1</option><option value="2" selected="">Sampai Kegiatan 2</option>');
    expect(h).toContain('data-act="lkk-load">Muat status</button>');
    expect(h).toContain('<p class="note">Ketuk &quot;Muat status&quot; untuk melihat siswa yang sudah mengunci.</p>');
  });
  it('status kunci siswa: nama, daftar terkunci, dan satu tombol buka kunci per catatan dengan data-v', () => {
    const baris = [{ nama: 'Ani', kunci: [{ id: 'k1', label: 'Kegiatan 1' }, { id: 'k2', label: 'Kegiatan 2' }] }];
    const h = html(<PanelPengaturanLkpd {...data({ kunci: kunci({ status: { cloud: true, sibuk: true, belumMuat: false, pesan: 'Gagal', baris } }) })} />);
    expect(h).toContain('<b>Ani</b><small>Terkunci: Kegiatan 1, Kegiatan 2</small>');
    expect(h).toContain('<button type="button" class="btn small" data-act="lkk-unlock" data-v="k1">Buka kunci Kegiatan 1</button><button type="button" class="btn small" data-act="lkk-unlock" data-v="k2">Buka kunci Kegiatan 2</button>');
    expect(h).toContain('>Memuat...</button>');
    expect(h).toContain('<p class="note">Gagal</p>');
  });
  it('teks dari data (judul, komponen, nama siswa, jadwal) tidak menjadi HTML', () => {
    const h = html(<PanelPengaturanLkpd {...data({ modul: { title: '<img src=x>', checks: [['<b>', '"k"']] }, kelasJudul: '<i>X</i>', kunci: kunci({ status: { cloud: false, sibuk: false, belumMuat: false, pesan: '', baris: [{ nama: '<s>Ani</s>', kunci: [{ id: '"><x', label: 'K' }] }] } }) }, { buka: '"><script>' })} />);
    expect(h).not.toMatch(/<img|<script|<s>|<x|<i>/);
    expect(h).toContain('Pengaturan: &lt;img src=x&gt;');
  });
});
