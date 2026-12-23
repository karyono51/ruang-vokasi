/** Cetak PDF daftar PKL per tab. Fungsi aplikasi disuntikkan lewat L. */
type Tabel = { n: number; saring?: string; p?: { judul: string; file: string; head: string[]; body: unknown[][]; ttd: string[]; land?: boolean; fs?: number; cols?: object; cat?: string } | null };
export type LingkunganPdf = {
  staf: () => unknown; siap: () => unknown; toast: (s: string) => void;
  tabel: (tab: string) => Tabel; doc: (o: object) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  kop: (doc: unknown, judul: string) => void; ascii: (s: unknown) => string; gayaKepala: () => unknown;
  ttd: (doc: unknown, y: number, a: string[], b: string[]) => void; kaki: (doc: unknown) => void;
  jurnal: () => { sid: string }[]; pengguna: (sid: string) => { nama?: unknown } | null | undefined;
  saringTeks: (tab: string) => unknown; halaman: (doc: unknown, sid: string) => void; kode: () => string; hariIni: () => string;
};

export function cetakPdf(L: LingkunganPdf, tab: string): void {
  if (!L.staf()) return;
  if (tab === 'jurnal') return cetakJurnal(L);
  if (!L.siap()) return;
  const T = L.tabel(tab), p = T.p;
  if (!p) return L.toast('Cetak PDF belum tersedia untuk tab ini.');
  if (!T.n) return L.toast('Belum ada data untuk dicetak' + (T.saring ? ' (cek saringan yang aktif)' : '') + '.');
  const doc = L.doc({ unit: 'mm', format: 'a4', orientation: p.land ? 'landscape' : 'portrait' });
  L.kop(doc, L.ascii(p.judul));
  const d = new Date(), th = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
  const info = 'Tahun ajaran ' + th + '/' + (th + 1) + '   |   Jumlah: ' + T.n + (T.saring ? '   |   Saringan: ' + T.saring : '');
  doc.setFontSize(9).setTextColor(60).text(L.ascii(info), 14, 46);
  doc.setTextColor(0);
  doc.autoTable({ startY: 50, theme: 'grid', styles: { fontSize: p.fs || 8.5, cellPadding: 1.8, valign: 'top' }, headStyles: L.gayaKepala(),
    head: [p.head.map(L.ascii)], body: p.body.map((r) => r.map(L.ascii)), columnStyles: p.cols || {} });
  let y: number = doc.lastAutoTable.finalY + 6;
  if (p.cat) {
    doc.setFontSize(8).setTextColor(90).text(L.ascii(p.cat), 14, y);
    doc.setTextColor(0);
    y += 4;
  }
  L.ttd(doc, y + 6, [p.ttd[0], ''], [p.ttd[1], '']);
  L.kaki(doc);
  doc.save(p.file + '.pdf');
}

/** Satu siswa per halaman, urut nama. */
function cetakJurnal(L: LingkunganPdf): void {
  if (!L.siap()) return;
  const nama = (sid: string) => String(L.pengguna(sid)?.nama ?? sid);
  const sids = [...new Set(L.jurnal().map((j) => j.sid))].sort((a, b) => nama(a).localeCompare(nama(b), 'id'));
  if (!sids.length) return L.toast('Belum ada jurnal untuk dicetak' + (L.saringTeks('jurnal') ? ' (cek saringan yang aktif)' : '') + '.');
  const doc = L.doc({ unit: 'mm', format: 'a4' });
  sids.forEach((sid, i) => { if (i) doc.addPage(); L.halaman(doc, sid); });
  L.kaki(doc);
  doc.save('Jurnal-PKL-' + L.kode() + '-' + L.hariIni() + '.pdf');
}
