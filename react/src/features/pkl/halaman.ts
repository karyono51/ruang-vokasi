/** Gambar satu halaman PDF jurnal mingguan (terisi atau kosong). */
import { jumlahHari } from './mingguan';
/* eslint-disable @typescript-eslint/no-explicit-any */
type Siswa = { nama?: string; kelas?: string };
type Ident = { u?: Siswa | null; tp?: { nama: string } | null; instr: string; guru: string };
type Baris = { unit?: string; uraian?: string; cat?: string; tgl: string };
export type LingkunganHalaman = {
  ascii: (s: unknown) => string; kop: (doc: any, judul: string) => void; identPdf: (doc: any, rows: string[][], y: number) => number;
  gayaKepala: unknown; cat: string[]; hari: string[]; nis: (u: Siswa) => unknown; identitas: (sid: string) => Ident;
  nomor: (sid: string, senin: string) => number; baris: (sid: string, senin: string) => Baris[];
  rekap: (sid: string, senin: string) => Record<'hadir' | 'izin' | 'sakit' | 'alpa', number>;
  rentang: (r: Baris[]) => string; hariTgl: (s: string) => string; tglPanjang: (s: string) => string; hariIni: () => string; kota: () => string; tinggi: (n: number) => number;
};
const JUDUL = 'JURNAL KEGIATAN PKL';
const KEPALA = [['No', 'Hari/Tanggal', 'Unit Kerja/Pekerjaan', 'Catatan*']];
const KOLOM = { 0: { cellWidth: 9, halign: 'center' }, 1: { cellWidth: 34 }, 3: { cellWidth: 50 } };

function tandaTangan(L: LingkunganHalaman, doc: any, y: number, nama: string[], tglTeks: string): void {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  if (y > H - 50) { doc.addPage(); y = 24; }
  doc.setFontSize(10).setTextColor(0).setFont('helvetica', 'normal');
  doc.text(L.ascii(tglTeks), W - 14, y, { align: 'right' });
  const xs = [W * 0.2, W * 0.5, W * 0.8];
  ['Peserta Didik', 'Instruktur Dunia Kerja', 'Guru Pembimbing'].forEach((label, i) => {
    doc.text(label, xs[i], y + 6, { align: 'center' });
    doc.text('(' + L.ascii(nama[i] || '..............................') + ')', xs[i], y + 30, { align: 'center' });
  });
}
function catatanKaki(L: LingkunganHalaman, doc: any, y: number): number {
  doc.setFontSize(8).setTextColor(90);
  doc.text(L.cat[0], 14, y); doc.text(L.cat[1], 14, y + 4); doc.setTextColor(0);
  return y + 8;
}

export function halamanIsi(L: LingkunganHalaman, doc: any, sid: string, senin: string): void {
  const I = L.identitas(sid), no = L.nomor(sid, senin), R = L.baris(sid, senin), rk = L.rekap(sid, senin);
  L.kop(doc, JUDUL);
  const u = I.u || {};
  const rows = [['Nama peserta didik', u.nama || '-'], ['Kelas / NIS', (u.kelas || '-') + ' / ' + (L.nis(u) || '-')], ['Dunia kerja tempat PKL', I.tp ? I.tp.nama : '-'],
    ['Nama instruktur', I.instr || '-'], ['Nama guru pembimbing', I.guru || '-'], ['Minggu ke / tanggal', 'Minggu ke-' + no + '   (' + L.rentang(R) + ')']];
  let y = L.identPdf(doc, rows, 44) + 3;
  const body = R.map((r, i) => [String(i + 1), L.ascii(L.hariTgl(r.tgl)), L.ascii([r.unit, r.uraian].filter(Boolean).join('\n')), L.ascii(r.cat)]);
  doc.autoTable({ startY: y, theme: 'grid', styles: { fontSize: 9, cellPadding: 2, valign: 'top' }, bodyStyles: { minCellHeight: Math.min(24, Math.floor(120 / R.length)) },
    headStyles: L.gayaKepala, head: KEPALA, body, columnStyles: KOLOM });
  y = doc.lastAutoTable.finalY + 4;
  doc.setFontSize(8.5).setTextColor(60).text('Kehadiran minggu ini: Hadir ' + rk.hadir + ' hari, Izin ' + rk.izin + ', Sakit ' + rk.sakit + ', Tanpa keterangan ' + rk.alpa + '.', 14, y);
  doc.setTextColor(0);
  y = catatanKaki(L, doc, y + 6);
  tandaTangan(L, doc, y + 4, [I.u?.nama || '', I.instr, I.guru], L.kota() + ', ' + L.tglPanjang(L.hariIni()));
}

/** sid kosong: identitas dititik-titik. */
export function halamanKosong(L: LingkunganHalaman, doc: any, sid: string, jml: unknown): void {
  const I: Ident = sid ? L.identitas(sid) : { u: {}, tp: null, instr: '', guru: '' };
  const titik = '..............................................', n = jumlahHari(jml as never), tinggi = L.tinggi(n);
  L.kop(doc, JUDUL);
  const u = I.u || {}, nis = sid ? L.nis(u) : '';
  let y = L.identPdf(doc, [['Nama peserta didik', u.nama || titik], ['Kelas / NIS', sid ? (u.kelas || '-') + ' / ' + (nis || '-') : titik], ['Dunia kerja tempat PKL', I.tp ? I.tp.nama : titik],
    ['Nama instruktur', I.instr || titik], ['Nama guru pembimbing', I.guru || titik], ['Minggu ke / tanggal', 'Minggu ke-........   (tanggal ........................ s.d. ........................)']], 44) + 3;
  const body = [1, 2, 3, 4, 5, 6, 0].slice(0, n).map((d, i) => [String(i + 1), L.hari[d] + '\n......../......../..........', '', '']);
  doc.autoTable({ startY: y, theme: 'grid', styles: { fontSize: 9, cellPadding: 2, valign: 'top' }, bodyStyles: { minCellHeight: tinggi }, headStyles: L.gayaKepala, head: KEPALA, body, columnStyles: KOLOM });
  y = catatanKaki(L, doc, doc.lastAutoTable.finalY + 4);
  tandaTangan(L, doc, y + 4, [u.nama || '', '', I.guru || ''], L.kota() + ', ........................ 20....');
}
