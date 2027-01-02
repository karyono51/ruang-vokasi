/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars -- skrip klasik: dipanggil js/observasi.js */
// Rekap nilai observasi praktik per kelas: satu tabel siswa × job, dapat diunduh ke Excel dan PDF. Dimuat malas.
// Nilai tiap sel = observasi TERBARU siswa pada job itu; yang tampil hanya catatan yang memang boleh dilihat akun ini.

/* data klasik (var global) dibaca lewat window */
const obrG = () => window as any;

function obrKunci(r: any): string { const p = (window as any).obsPay(r); return p.v === 2 ? 'v2:' + p.mod : 'l:' + String(r.mapel || '-'); }
function obrNama(s: unknown): string { return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase(); }

function obrData(kelas: string): { job: any[]; siswa: any[]; terisi: number } {
  const w = window as any;
  const L = w.obsVisible('siswa').filter((r: any) => r.kelas === kelas);
  const akun = obrG().S.users.filter((u: any) => w.hasRole(u, 'siswa') && u.kelas === kelas && u.aktif !== false && w.schAkunOk(u) && w.akunTampil(u));
  const baris: any[] = akun.map((u: any) => ({ id: u.id, nama: u.nama, sel: {} }));
  const perId = new Map<string, any>(baris.map((b) => [b.id, b]));
  const perNama = new Map<string, any>(baris.map((b) => [obrNama(b.nama), b]));
  const job = new Map<string, any>();
  let terisi = 0;
  /* obsVisible sudah urut terbaru lebih dulu: isian pertama pada sel yang menang */
  L.forEach((r: any) => {
    const k = obrKunci(r);
    if (!job.has(k)) job.set(k, { k, judul: String(r.mapel || w.obsPay(r).mod || '-') });
    let b = (r.guruId && perId.get(r.guruId)) || perNama.get(obrNama(r.guru));
    if (!b) { b = { id: '', nama: r.guru, sel: {} }; baris.push(b); perNama.set(obrNama(r.guru), b); }
    if (!b.sel[k]) { b.sel[k] = r; terisi++; }
  });
  const urut = (w.LKPD_MODULES || []).map((m: any) => 'v2:' + m.id);
  const pos = (k: string) => { const i = urut.indexOf(k); return i < 0 ? urut.length : i; };
  const kolom = [...job.values()].sort((a, b) => pos(a.k) - pos(b.k) || a.judul.localeCompare(b.judul));
  baris.sort((a, b) => String(a.nama).localeCompare(String(b.nama)));
  baris.forEach((b) => {
    const v = kolom.filter((j) => b.sel[j.k]).map((j) => +b.sel[j.k].skor || 0);
    b.selesai = v.length;
    b.rata = v.length ? Math.round(v.reduce((t, x) => t + x, 0) / v.length) : null;
  });
  return { job: kolom, siswa: baris, terisi };
}

function obrKelas(): string {
  const w = window as any;
  if (obrG().OB.rk && obrG().KELAS[obrG().OB.rk]) return obrG().OB.rk;
  const ada = w.obsVisible('siswa').find((r: any) => obrG().KELAS[r.kelas]);
  return (obrG().OB.rk = ada ? ada.kelas : Object.keys(obrG().KELAS)[0]);
}

function obrView(): string {
  const w = window as any, e = w.esc, k = obrKelas(), D = obrData(k);
  const opsi = Object.keys(obrG().KELAS).map((x) => '<option value="' + x + '"' + (x === k ? ' selected' : '') + '>Kelas ' + x + '</option>').join('');
  const kepala = '<tr><th class="obr-nama">Siswa</th><th>Rata</th>' + D.job.map((j, i) => '<th title="' + e(j.judul) + '">J' + (i + 1) + '</th>').join('') + '</tr>';
  const isi = D.siswa.map((b) => '<tr><th class="obr-nama" scope="row">' + e(b.nama) + '</th><td class="obr-rata">' + (b.rata === null ? '–' : b.rata) + '</td>' + D.job.map((j, i) => {
    const r = b.sel[j.k];
    return '<td>' + (r ? '<button type="button" class="obr-n ' + w.obsKatCls(r.kategori) + '" data-act="ob-view" data-v="' + e(r.id) + '" aria-label="' + e(b.nama + ', J' + (i + 1) + ', nilai ' + (+r.skor || 0)) + '">' + (+r.skor || 0) + '</button>' : '<span class="obr-kosong">–</span>') + '</td>';
  }).join('') + '</tr>').join('');
  const ket = D.job.map((j, i) => '<li><b>J' + (i + 1) + '</b> ' + e(j.judul) + ' <span class="note">· ' + D.siswa.filter((b) => b.sel[j.k]).length + '/' + D.siswa.length + ' siswa</span></li>').join('');
  return '<h2>Rekap nilai per kelas</h2>' +
    '<label class="f">Kelas<select id="obr-kelas">' + opsi + '</select></label>' +
    (D.job.length ?
      '<div class="obr-wrap" tabindex="0"><table class="obr"><thead>' + kepala + '</thead><tbody>' + isi + '</tbody></table></div>' +
      '<ul class="obr-ket">' + ket + '</ul>' +
      '<div class="row" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn small primary" data-act="obr-xls">Unduh Excel</button><button type="button" class="btn small primary" data-act="obr-pdf">Unduh PDF</button></div>' +
      '<p class="note">Nilai tiap job diambil dari observasi terbaru. Rata-rata dihitung dari job yang sudah dinilai. Ketuk nilai untuk membuka lembarnya.' + (w.can('observasi-semua') ? '' : ' Hanya observasi yang Anda isi sendiri.') + '</p>'
      : '<div class="card"><p class="muted">Belum ada observasi praktik untuk Kelas ' + e(k) + '.</p></div>');
}

function obrTabel(k: string): { D: any; head: string[]; body: any[][] } {
  const D = obrData(k);
  const head = ['No', 'Nama siswa'].concat(D.job.map((_: any, i: number) => 'J' + (i + 1)), ['Job dinilai', 'Rata-rata']);
  const body = D.siswa.map((b: any, n: number) => ([n + 1, b.nama] as any[]).concat(D.job.map((j: any) => (b.sel[j.k] ? +b.sel[j.k].skor || 0 : '')), [b.selesai + '/' + D.job.length, b.rata === null ? '' : b.rata]));
  return { D, head, body };
}

function obrXls(): void {
  const w = window as any;
  if (!w.needX()) return;
  const k = obrKelas(), { D, head, body } = obrTabel(k);
  const judul = head.map((h, i) => (i >= 2 && i < 2 + D.job.length ? h + ' ' + D.job[i - 2].judul : h));
  const ket = [['Kode', 'Job']].concat(D.job.map((j: any, i: number) => ['J' + (i + 1), j.judul]));
  w.book([['Rekap Kelas ' + k, [judul].concat(body), judul.map((_, i) => (i === 0 ? 5 : i === 1 ? 28 : i < 2 + D.job.length ? 22 : 12))],
    ['Daftar job', ket, [8, 60]]], 'Rekap_Observasi_Kelas_' + k);
}

function obrPdf(): void {
  const w = window as any;
  if (!w.needP()) return;
  const k = obrKelas(), { D, head, body } = obrTabel(k);
  const doc = new w.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: D.job.length > 5 ? 'landscape' : 'portrait' });
  w.kop(doc, 'REKAP NILAI OBSERVASI PRAKTIK KELAS ' + k);
  doc.autoTable({
    startY: 45, theme: 'grid', head: [head], body: body.map((r) => r.map((x) => (x === '' ? '-' : x))), headStyles: w.TH,
    styles: { fontSize: 9, cellPadding: 1.6, halign: 'center', minCellWidth: 11 },
    columnStyles: { 0: { cellWidth: 9 }, 1: { cellWidth: 48, halign: 'left' } },
    horizontalPageBreak: true, horizontalPageBreakRepeat: [0, 1]
  });
  /* daftar job dua kolom supaya tanda tangan tidak terdorong sendirian ke halaman berikutnya */
  const ket = D.job.map((j: any, i: number) => ['J' + (i + 1), j.judul]), dua: any[][] = [], tengah = Math.ceil(ket.length / 2);
  for (let i = 0; i < tengah; i++) dua.push(ket[i].concat(ket[i + tengah] || ['', '']));
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 4, theme: 'grid', head: [['Kode', 'Job', 'Kode', 'Job']], body: dua,
    headStyles: w.TH, styles: { fontSize: 9, cellPadding: 1.4 }, columnStyles: { 0: { cellWidth: 14, halign: 'center' }, 2: { cellWidth: 14, halign: 'center' } }
  });
  doc.setFontSize(9).setTextColor(90).text('Nilai tiap job dari observasi terbaru. Rata-rata dari job yang sudah dinilai.', 14, doc.lastAutoTable.finalY + 5);
  w.ttd(doc, doc.lastAutoTable.finalY + 10, [[w.obsDef('siswa').pengamat, (obrG().S.user && obrG().S.user.nama) || '']]);
  w.foot(doc);
  doc.save('Rekap_Observasi_Kelas_' + k + '.pdf');
}

document.addEventListener('click', (ev) => {
  const b = (ev.target as Element).closest('[data-act="obr-xls"],[data-act="obr-pdf"]') as HTMLElement | null;
  if (!b || !(window as any).can('observasi')) return;
  if (b.dataset.act === 'obr-xls') obrXls(); else obrPdf();
});
document.addEventListener('change', (ev) => {
  const t = ev.target as HTMLSelectElement;
  if (t.id !== 'obr-kelas') return;
  obrG().OB.rk = t.value;
  (window as any).render();
});
