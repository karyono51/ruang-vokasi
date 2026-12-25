/* Pembanding cetak PDF: pdf.ts lawan salinan beku JS lama, dicatat lewat dokumen tiruan. */
import { layar } from './_layar.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LAMA = "/* pkl-pdf.js: cetak PDF daftar PKL per tab (jsPDF + autoTable, kop sekolah dan footer sama dengan Lampiran 2 dan 5 di pkl.js).\n   Isi tabel diambil dari pkoTabel (pkl-io.js), jadi yang tercetak = yang tampil di tab sesuai saringan, dan selaras dengan Excel.\n   Tab: Tempat, Penempatan, Absensi (daftar hadir per tanggal terpilih), Jurnal (banyak siswa, satu siswa per halaman),\n   Monitoring, Nilai (rekap), Kelengkapan (matriks), Rekap. Cetak per siswa (Nilai Lampiran 5, Jurnal Lampiran 2) tetap di pkl.js.\n   Kepala Sekolah dan Guru/Admin boleh mencetak; siswa tidak melihat tombolnya. */\nfunction pkpTahunAjaran(){var d=new Date(),y=d.getMonth()>=6?d.getFullYear():d.getFullYear()-1;return y+'/'+(y+1)}\nfunction pkpCetak(tab){\n if(typeof isStaff==='function'&&!isStaff())return;\n if(tab==='jurnal')return pkpJurnal();\n if(!pkPdfSiap())return;\n var T=pkoTabel(tab),p=T.p;\n if(!p){toast('Cetak PDF belum tersedia untuk tab ini.');return}\n if(!T.n){toast('Belum ada data untuk dicetak'+(T.saring?' (cek saringan yang aktif)':'')+'.');return}\n var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:p.land?'landscape':'portrait'});\n pkKop(doc,pkAscii(p.judul));\n var info='Tahun ajaran '+pkpTahunAjaran()+'   |   Jumlah: '+T.n+(T.saring?'   |   Saringan: '+T.saring:'');\n doc.setFontSize(9).setTextColor(60).text(pkAscii(info),14,46);doc.setTextColor(0);\n doc.autoTable({startY:50,theme:'grid',styles:{fontSize:p.fs||8.5,cellPadding:1.8,valign:'top'},headStyles:PK_TH,\n  head:[p.head.map(pkAscii)],body:p.body.map(function(r){return r.map(pkAscii)}),columnStyles:p.cols||{}});\n var y=doc.lastAutoTable.finalY+6;\n if(p.cat){doc.setFontSize(8).setTextColor(90).text(pkAscii(p.cat),14,y);doc.setTextColor(0);y+=4}\n pkTtd(doc,y+6,[p.ttd[0],''],[p.ttd[1],'']);\n pkPdfFoot(doc);\n doc.save(p.file+'.pdf');\n}\n/* Jurnal: semua siswa pada daftar yang tampil, satu siswa per halaman dengan format Lampiran 2 */\nfunction pkpJurnal(){\n if(!pkPdfSiap())return;\n var L=pkoList('jurnal'),seen={},sids=[];\n L.forEach(function(j){if(!seen[j.sid]){seen[j.sid]=1;sids.push(j.sid)}});\n sids=sids.sort(function(a,b){var ua=pkUser(a),ub=pkUser(b);return String(ua?ua.nama:a).localeCompare(String(ub?ub.nama:b),'id')});\n if(!sids.length){toast('Belum ada jurnal untuk dicetak'+(pkoSaringTeks('jurnal')?' (cek saringan yang aktif)':'')+'.');return}\n var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});\n sids.forEach(function(sid,i){if(i)doc.addPage();pkPdfJurnalHal(doc,sid)});\n pkPdfFoot(doc);\n doc.save('Jurnal-PKL-'+pkoKode()+'-'+pkToday()+'.pdf');\n}\n";
function jalan(kode, tab, k) {
  const log = [], catat = (n) => (...a) => { log.push([n, ...a]); return doc; };
  const doc = { lastAutoTable: { finalY: 80 } };
  for (const m of ['setFontSize', 'setTextColor', 'text', 'autoTable', 'save', 'addPage']) doc[m] = catat(m);
  const c = { window: { jspdf: { jsPDF: function (o) { log.push(['baru', o]); return doc; } } }, isStaff: () => k.staf, pkPdfSiap: () => k.siap, toast: catat('toast'),
    pkoTabel: () => ({ n: k.n, saring: k.saring, p: k.p }), pkKop: (d, j) => log.push(['kop', j]), pkAscii: (s) => String(s), PK_TH: { a: 1 },
    pkTtd: (d, ...a) => log.push(['ttd', ...a]), pkPdfFoot: () => log.push(['kaki']), pkoList: () => k.J, pkUser: (s) => (s === 'x' ? null : { nama: s === 'b' ? 'Ani' : 'Budi' }),
    pkoSaringTeks: () => k.saring, pkPdfJurnalHal: (d, s) => log.push(['hal', s]), pkoKode: () => 'K', pkToday: () => '2026-12-23' };
  const stub = { ...c }; vm.createContext(c); vm.runInContext(kode, c); Object.assign(c, stub); c.pkpCetak(tab);
  return JSON.stringify(log);
}
const baru = baca('../js/pkl-inti.js') + '\n' + layar();
const p = { judul: 'J', file: 'f', head: ['a'], body: [[1]], ttd: ['A', 'B'] };
let n = 0;
for (const tab of ['tempat', 'jurnal']) for (const staf of [true, false]) for (const siap of [true, false])
for (const isi of [null, p, { ...p, cat: 'c', land: true, fs: 7 }]) for (const saring of ['', 'XII']) for (const banyak of [0, 3]) {
  const k = { staf, siap, p: isi, saring, n: banyak, J: banyak ? [{ sid: 'a' }, { sid: 'b' }, { sid: 'a' }, { sid: 'x' }] : [] };
  assert.strictEqual(jalan(baru, tab, k), jalan(LAMA, tab, k)); n++;
}
console.log('OK', n, 'keadaan cetak PDF sama');
