/** Cetak jurnal PKL: pilihan siswa dan minggu, perintah PDF, kartu di layar, dan jurnal per siswa. */
type Jur = { tanggal?: unknown; unit?: unknown; uraian?: unknown; cat?: unknown };
type Tugas = { sid: string; status?: string; tempatId?: string };
type Orang = { nama?: string } | null | undefined;
type Doc = { addPage: () => void; save: (n: string) => void; autoTable: (o: object) => void; lastAutoTable: { finalY: number } };
export type EnvCetak = {
  st: { sid: string; senin: string; jml: string };
  masuk: () => boolean; saya: () => string; staf: () => boolean; tugas: (sid: string) => Tugas | null | undefined; jurnal: (sid: string) => Jur[];
  tugasSaya: () => Tugas[]; contoh: (g: Tugas) => unknown; nama: (id: string) => unknown; daftar: (s: string[]) => string[]; senin: (t: string) => string; hariIni: () => string;
  siap: () => unknown; toast: (s: string) => void; doc: () => Doc; nomor: (sid: string, s: string) => number; baris: (sid: string, s: string) => { ada?: unknown }[];
  isi: (d: Doc, sid: string, s: string) => void; kosong: (d: Doc, sid: string, jml: string) => void; kaki: (d: Doc) => void; user: (id: string) => Orang;
  slug: (s: string, n: number) => string; kode: () => string; tambah: (s: string, n: number) => string; pendek: (s: string) => string;
  opsi: (v: string, l: string, ket: string) => unknown; pilihHtml: (attr: string, l: unknown[], cur: string, o: object) => string; tempat: (id?: string) => string;
};

export function siswaBoleh(a: EnvCetak): string[] {
  if (!a.masuk()) return [];
  if (!a.staf()) { const me = a.saya(); return a.tugas(me) || a.jurnal(me).length ? [me] : []; }
  const L = a.tugasSaya().filter((g) => g.status !== 'dibatalkan' && !a.contoh(g)).map((g) => g.sid);
  return [...new Set(L)].sort((x, y) => String(a.nama(x)).localeCompare(String(a.nama(y)), 'id'));
}

export function pilih(a: EnvCetak) {
  const B = siswaBoleh(a), staf = a.staf(), st = a.st;
  if (!staf) st.sid = B[0] || '';
  else if (st.sid !== '*' && !B.includes(st.sid)) st.sid = B.length === 1 ? B[0]! : '*';
  const sids = st.sid === '*' ? B : st.sid ? [st.sid] : [], M = a.daftar(sids), kini = a.senin(a.hariIni());
  if (!M.includes(st.senin)) st.senin = M.includes(kini) ? kini : M[M.length - 1] || '';
  return { B, sids, M, staf };
}

const simpan = (a: EnvCetak, doc: Doc, nama: string) => { a.kaki(doc); doc.save(nama + '.pdf'); };

export function isi(a: EnvCetak) {
  if (!a.siap()) return;
  const P = pilih(a), s = a.st.senin;
  if (!P.sids.length || !s) { a.toast('Belum ada siswa atau minggu PKL untuk dicetak.'); return; }
  const doc = a.doc();
  let n = 0;
  for (const sid of P.sids) {
    if (a.nomor(sid, s) < 1) continue;
    if (n++) doc.addPage();
    a.isi(doc, sid, s);
  }
  if (!n) { a.toast('Minggu itu sebelum PKL dimulai.'); return; }
  const satu = P.sids.length === 1 ? P.sids[0]! : '', u = satu ? a.user(satu) : null;
  simpan(a, doc, 'Jurnal-Mingguan-' + (u ? a.slug(u.nama as string, 30) + '-Minggu-' + a.nomor(satu, s) : a.kode() + '-' + s));
}

export function semua(a: EnvCetak) {
  if (!a.siap()) return;
  const P = pilih(a);
  if (P.sids.length !== 1) { a.toast('Pilih satu siswa untuk mencetak semua minggunya.'); return; }
  const sid = P.sids[0]!, M = a.daftar([sid]).filter((s) => a.baris(sid, s).some((r) => r.ada));
  if (!M.length) { a.toast('Belum ada jurnal untuk dicetak.'); return; }
  const doc = a.doc();
  M.forEach((s, i) => { if (i) doc.addPage(); a.isi(doc, sid, s); });
  simpan(a, doc, 'Jurnal-Mingguan-' + a.slug(a.user(sid)?.nama || 'siswa', 30) + '-semua');
}

export function kosong(a: EnvCetak) {
  if (!a.siap()) return;
  const P = pilih(a), sid = P.sids.length === 1 ? P.sids[0]! : '', doc = a.doc();
  a.kosong(doc, sid, a.st.jml);
  const u = sid ? a.user(sid) : null;
  simpan(a, doc, 'Jurnal-Mingguan-KOSONG' + (u ? '-' + a.slug(u.nama as string, 30) : ''));
}

export function kartu(a: EnvCetak): string {
  const P = pilih(a), st = a.st;
  if (!P.B.length && !P.staf) return '';
  const o: string[] = [], satu = P.sids.length === 1;
  if (P.staf) {
    const L = [a.opsi('*', 'Semua siswa bimbingan (' + P.B.length + ')', undefined as never)].concat(P.B.map((id) => {
      const g = a.tugas(id);
      return a.opsi(id, a.nama(id) as string, g ? a.tempat(g.tempatId) : '');
    }));
    o.push('<div>' + a.pilihHtml(' data-pkmg="sid"', L, st.sid, { judul: 'Pilih siswa', cari: true }) + '</div>');
  }
  const minggu = P.M.slice().reverse().map((s) => {
    const e = a.tambah(s, 6);
    return a.opsi(s, (satu ? 'Minggu ' + a.nomor(P.sids[0]!, s) + ' · ' : '') + a.pendek(s) + ' - ' + a.pendek(e) + ' ' + e.slice(0, 4), '');
  });
  o.push('<div>' + a.pilihHtml(' data-pkmg="senin"', minggu, st.senin, { judul: 'Pilih minggu', tanpaCari: false, fb: '(minggu)' }) + '</div>');
  const ada = P.sids.length && P.M.length;
  const baris = [['5', '5 baris (Senin - Jumat)'], ['6', '6 baris (Senin - Sabtu)'], ['7', '7 baris (setiap hari)']].map(([v, l]) => a.opsi(v!, l!, undefined as never));
  return '<div class="card" id="pk-mg"><b>Cetak jurnal mingguan</b>' +
    '<div class="note">Format Lampiran 2 Panduan PKL (Ditjen Pendidikan Vokasi, 2024): Hari/Tanggal, Unit Kerja/Pekerjaan, Catatan, ditambah rekap kehadiran dan tanda tangan peserta didik, instruktur, serta guru pembimbing.</div>' +
    (ada ? '<div class="pk-bar">' + o.join('') + '</div>' : '<div class="note">Belum ada minggu PKL yang bisa dicetak. Format kosong tetap bisa diunduh.</div>') +
    '<div class="row" style="gap:8px;flex-wrap:wrap">' +
    '<button type="button" class="btn small primary" data-act="pkl-mg-isi"' + (ada ? '' : ' disabled') + '>PDF minggu terpilih</button>' +
    (satu ? '<button type="button" class="btn small" data-act="pkl-mg-semua">PDF semua minggu</button>' : '') +
    '<button type="button" class="btn small" data-act="pkl-mg-kosong">Format kosong</button></div>' +
    '<div class="pk-bar" style="margin-top:6px"><label class="f">Baris tabel' + a.pilihHtml(' data-pkmg="jml"', baris, st.jml, { judul: 'Jumlah baris', tanpaCari: true }) + '</label></div>' +
    '<div class="note">Baris tabel berlaku untuk PDF minggu dan format kosong. Format kosong memuat isian titik-titik untuk ditulis tangan. ' +
    (P.staf && satu ? 'Identitas siswa yang dipilih ikut terisi.' : 'Pilih satu siswa agar identitasnya terisi.') + '</div></div>';
}

export type EnvJurnal = {
  jurnal: (sid: string) => Jur[]; identitas: (sid: string) => { rows: unknown[]; guru: string; instr: string; u?: Orang };
  kop: (d: Doc, j: string) => void; identPdf: (d: Doc, r: unknown[], y: number) => number; gayaKepala: unknown; ascii: (s: unknown) => string;
  hariTgl: (t: unknown) => string; ttd: (d: Doc, y: number, kiri: string[], kanan: string[]) => void;
  siap: () => unknown; toast: (s: string) => void; doc: () => Doc; kaki: (d: Doc) => void; slug: (s: string, n: number) => string;
};

export function halJurnal(a: EnvJurnal, doc: Doc, sid: string) {
  const J = a.jurnal(sid), I = a.identitas(sid);
  a.kop(doc, 'JURNAL KEGIATAN PRAKTIK KERJA LAPANGAN');
  const y = a.identPdf(doc, [0, 2, 4, 5, 6, 7].map((i) => I.rows[i]), 44) + 4;
  doc.autoTable({
    startY: y, theme: 'grid', styles: { fontSize: 8.5, cellPadding: 2, valign: 'top' }, headStyles: a.gayaKepala,
    head: [['No', 'Hari/Tanggal', 'Unit kerja/Pekerjaan', 'Uraian kegiatan', 'Catatan']],
    body: J.map((j, i) => [String(i + 1), a.ascii(a.hariTgl(j.tanggal)), a.ascii(j.unit), a.ascii(j.uraian), a.ascii(j.cat || '')]),
    columnStyles: { 0: { cellWidth: 8, halign: 'center' }, 1: { cellWidth: 30 }, 2: { cellWidth: 34 }, 4: { cellWidth: 38 } },
  });
  a.ttd(doc, doc.lastAutoTable.finalY + 10, ['Guru Pembimbing', I.guru], ['Instruktur Dunia Kerja', I.instr]);
}

export function pdfJurnal(a: EnvJurnal, sid: string) {
  if (!a.siap()) return;
  const J = a.jurnal(sid), I = a.identitas(sid);
  if (!J.length) { a.toast('Belum ada jurnal untuk dicetak.'); return; }
  const doc = a.doc();
  halJurnal(a, doc, sid);
  a.kaki(doc);
  doc.save('Jurnal-PKL-' + a.slug(I.u?.nama || 'siswa', 30) + '.pdf');
}
