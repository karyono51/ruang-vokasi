/** Kop, tanda tangan, kaki halaman, dan Daftar Nilai PKL (Lampiran 5). Sama dengan pkl.js versi lama. */
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Doc = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const tglCetak = () => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
export const ascii = (x: unknown) => String(x == null ? '' : x).replace(/[\u2013\u2014]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u00b7/g, '-');

export function kop(doc: Doc, judul: string, sc: D) {
  const W = doc.internal.pageSize.getWidth();
  try { if (sc.logo) doc.addImage(sc.logo, 'JPEG', 14, 10, 18, 18); } catch { /* logo rusak: kop tetap dicetak */ }
  doc.setFont('helvetica', 'bold').setFontSize(13).text(ascii(sc.nama).toUpperCase(), 36, 16);
  doc.setFont('helvetica', 'normal').setFontSize(8.5).text(ascii(sc.alamat), 36, 21);
  doc.setDrawColor(200).line(14, 31, W - 14, 31);
  doc.setFont('helvetica', 'bold').setFontSize(12).text(judul, W / 2, 40, { align: 'center' }); doc.setFont('helvetica', 'normal');
}
export function ttd(doc: Doc, y: number, kiri: string[], kanan: string[], kota: string) {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  if (y > H - 44) { doc.addPage(); y = 24; }
  doc.setFontSize(10).setTextColor(0);
  doc.text(kota + ', ' + tglCetak(), W - 50, y, { align: 'center' });
  doc.text(kiri[0], 50, y + 6, { align: 'center' }); doc.text(kanan[0], W - 50, y + 6, { align: 'center' });
  doc.text('(' + ascii(kiri[1] || '..............................') + ')', 50, y + 30, { align: 'center' });
  doc.text('(' + ascii(kanan[1] || '..............................') + ')', W - 50, y + 30, { align: 'center' });
}
export function kaki(doc: Doc, sekolah: string) {
  const n = doc.getNumberOfPages(), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFontSize(8).setTextColor(120).text(sekolah + ' - PKL - dicetak ' + tglCetak(), 14, H - 8).text('Halaman ' + i + '/' + n, W - 14, H - 8, { align: 'right' });
  }
  doc.setTextColor(0);
}
export function identitas(doc: Doc, rows: unknown[][], y: number): number {
  doc.autoTable({ startY: y, theme: 'plain', styles: { fontSize: 10, cellPadding: 1 }, columnStyles: { 0: { cellWidth: 48, fontStyle: 'bold' }, 1: { cellWidth: 4 } }, body: rows.map((r) => [ascii(r[0]), ':', ascii(r[1])]) });
  return doc.lastAutoTable.finalY;
}
export type DataNilaiPdf = { nilai: D; rows: unknown[][]; guru: string; instr: string; tp: string[]; akhir: number | null; hadir: D };
export type AlatNilaiPdf = { kop(doc: Doc, judul: string): void; ttd(doc: Doc, y: number, a: string[], b: string[]): void; kepala: unknown; predikat(v: number): string };
export function halamanNilai(doc: Doc, I: DataNilaiPdf, A: AlatNilaiPdf) {
  const { nilai: n, akhir: v, hadir: r, tp } = I;
  A.kop(doc, 'DAFTAR NILAI PESERTA DIDIK MATA PELAJARAN PKL');
  const d0 = new Date(), y0 = d0.getMonth() >= 6 ? d0.getFullYear() : d0.getFullYear() - 1;
  let y = identitas(doc, [['Tahun ajaran', y0 + '/' + (y0 + 1)], ...I.rows], 44) + 4;
  const body: unknown[][] = [1, 2, 3, 4].map((i) => { const sk = n['tp' + i], ada = !(sk === '' || sk == null); return [i + '. ' + ascii(tp[i - 1]), ada ? String(sk) : '-', ada ? A.predikat(+sk) : '']; });
  const tebal = { fontStyle: 'bold' };
  body.push([{ content: 'Nilai akhir (rata-rata)', styles: tebal }, { content: v == null ? '-' : String(v), styles: tebal }, { content: v == null ? '' : A.predikat(v), styles: tebal }]);
  const gaya = { theme: 'grid', styles: { fontSize: 9.5, cellPadding: 2.2 }, headStyles: A.kepala };
  doc.autoTable({ startY: y, ...gaya, head: [['Tujuan Pembelajaran', 'Skor', 'Deskripsi']], body, columnStyles: { 0: { cellWidth: 100 }, 1: { cellWidth: 18, halign: 'center' } } });
  y = doc.lastAutoTable.finalY + 5;
  const cat = [n.catGuru ? 'Guru pembimbing: ' + n.catGuru : '', n.catInstr ? 'Instruktur: ' + n.catInstr : ''].filter(Boolean).join('\n');
  doc.autoTable({ startY: y, ...gaya, head: [['Catatan']], body: [[ascii(cat) || '-']] });
  y = doc.lastAutoTable.finalY + 5;
  doc.autoTable({ startY: y, ...gaya, head: [['Kehadiran', 'Hari']], body: [['Sakit', String(r.sakit)], ['Izin', String(r.izin)], ['Tanpa keterangan', String(r.alpa)]], columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 25, halign: 'center' } }, tableWidth: 85 });
  A.ttd(doc, doc.lastAutoTable.finalY + 10, ['Guru Pembimbing', I.guru], ['Pembimbing Dunia Kerja', I.instr]);
}

/** Keterangan saringan aktif untuk PDF dan Excel. */
export function saringTeks(F: D, A: { atribut: string[]; tetap: D; label: D; tempatNama(id: string): string; user(id: string): D | null }) {
  const out: string[] = [];
  A.atribut.forEach((a) => {
    const v = F[a]; if (!v) return;
    const l = A.tetap[a] ? A.tetap[a][v] : a === 'tempat' ? A.tempatNama(v) : a === 'guru' || a === 'siswa' ? (A.user(v) || {}).nama || v : v;
    out.push((A.label[a] ? A.label[a][0] : a) + ': ' + l);
  });
  return out.join('; ');
}
