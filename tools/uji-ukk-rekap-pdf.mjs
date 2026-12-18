#!/usr/bin/env node
/* Uji rekap Observasi UKK: PDF kelas dan PDF individu (js/observasi-ukk.js). Mesin jsPDF diganti perekam; tampilan akhir diperiksa di perangkat.
   node tools/uji-ukk-rekap-pdf.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const saved = [], toasts = [], tabel = [], teks = [];
function Doc(o) {
  const d = { orientasi: o && o.orientation, lastAutoTable: { finalY: 60 }, internal: { pageSize: { getWidth: () => (o && o.orientation === 'landscape' ? 297 : 210), getHeight: () => (o && o.orientation === 'landscape' ? 210 : 297) } }, hal: 1 };
  const r = () => d;
  ['setFont', 'setFontSize', 'setTextColor', 'setLineWidth', 'setDrawColor', 'setPage', 'rect', 'line', 'addImage'].forEach((k) => { d[k] = r; });
  d.text = (t) => { teks.push(String(Array.isArray(t) ? t.join(' ') : t)); return d; };
  d.splitTextToSize = (t) => [String(t)]; d.getNumberOfPages = () => d.hal; d.addPage = () => { d.hal++; return d; };
  d.autoTable = (a) => { tabel.push(a); d.lastAutoTable = { finalY: (a.startY || 0) + 20 }; return d; };
  d.save = (n) => { saved.push({ n, o: d.orientasi }); };
  return d;
}
const ctx = { console, JSON, Math, Date, Object, Array, String, Number, parseInt, isNaN, isFinite,
  document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} }, getElementById: () => null, querySelector: () => null },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout: () => 0, clearTimeout() {},
  S: { lkpdModules: [], observasi: [], user: { id: 'u1', username: 'guru', nama: 'Guru Uji' } }, KELAS: { X: { fase: 'E' }, XI: { fase: 'F' }, XII: { fase: 'F' } },
  esc: (s) => String(s), toast: (m) => toasts.push(m), can: () => true, schNama: () => 'SMKS Uji', schEf: () => ({ kota: 'Bandung' }), Cloud: { on: false },
  lkSaveModules() {}, LKPD_MODULES: [], ICO: new Proxy({}, { get: () => '' }), $: () => null, $$: () => [], render() {}, actRole: () => 'guru', ymd: () => '2026-12-11', schKode: () => 'MEDINA', isStaff: () => true, persist() {}, viewKatalog() { return ''; },
  schObsList: (l) => l, obsPay: (r) => { try { return JSON.parse(r.payload || '{}'); } catch (e) { return {}; } }, obsTgl: (t) => t, uoSek: () => '', needP: () => true, needX: () => true,
  slug: (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '.'), schSatuan: () => 'SMKS Uji' };
ctx.window = ctx; ctx.window.jspdf = { jsPDF: Doc }; ctx.addEventListener = function () {}; ctx.lkRefreshModules = function () {};
vm.createContext(ctx); vm.runInContext(rd('js/data.js'), ctx);
for (const f of ['js/akun-contoh.js', 'js/observasi-ukk.js', 'js/observasi-editor.js', 'js/ukk-observasi.js']) vm.runInContext(rd(f), ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const R = (s) => vm.runInContext(s, ctx);
const isi = (nm, sid, lk, v, tgl) => { const LB = R("obuLb('" + lk + "')"), nilai = {}, lvl = {};
  LB.flat.forEach((i) => { nilai[i.id] = v; lvl[i.id] = v >= 91 ? 4 : v >= 75 ? 3 : v >= 61 ? 2 : 1; });
  ctx.S.observasi.push({ id: 'o' + ctx.S.observasi.length, tipe: 'ukk', guru: nm, guruId: sid, kelas: 'XII', tanggal: tgl, skor: v, pengamat: 'Guru Uji', pengamatId: 'u1', ts: ctx.S.observasi.length,
    payload: JSON.stringify({ v: 2, nis: '2610' + sid, penguji: 'Guru Uji', nilai, lvl, cat: {}, catatan: '', lembar: lk }) }); };
R("OU.kel='XII'");
R('obuRekapPdfKelas()');
T('tanpa data: ada pesan dan tidak ada PDF', toasts.length === 1 && !saved.length);
isi('Ani', '1', 'vario', 80, '2026-12-01'); isi('Ani', '1', 'cvt', 90, '2026-12-02'); isi('Budi', '2', 'vario', 70, '2026-12-01');
R('obuRekapPdfKelas()');
T('PDF kelas tersimpan, A4 mendatar, nama berkas per kelas', saved.length === 1 && saved[0].n === 'Rekap_Nilai_Observasi_UKK_xii.pdf' && saved[0].o === 'landscape');
const tb = tabel.filter((a) => a.head && a.head[0][2] === 'Nama Lengkap')[0];
T('PDF kelas: hanya lembar yang terpakai jadi kolom (2 lembar)', tb && tb.head[0].length === 4 + 2 + 3);
T('PDF kelas: satu baris per siswa, nilai dan rata-rata benar', tb && tb.body.length === 2 && tb.body[0][2] === 'Ani' && tb.body[0][4] === '80' && tb.body[0][5] === '90' && tb.body[0][7] === '85' && tb.body[1][5] === '-');
T('PDF kelas: ada baris rata-rata per lembar', tb && tb.foot && tb.foot[0].length >= 5);
T('PDF kelas: ringkasan kesimpulan 4 baris + Belum dinilai', tabel.some((a) => a.head && a.head[0][0] === 'Kesimpulan' && a.body.length === 5));
const key = R("obuRekapData('XII')[0].key");
R('obuRekapPdfSiswa("' + key + '")');
T('PDF individu tersimpan, A4 tegak, nama berkas dari nama siswa', saved.length === 2 && saved[1].n === 'Rekap_Observasi_UKK_ani.pdf' && saved[1].o === undefined);
const ti = tabel.filter((a) => a.head && a.head[0][1] === 'Lembar / tugas')[0];
T('PDF individu: baris per lembar dan rata-rata di foot', ti && ti.body.length === 2 && ti.body[0][4] === '80' && ti.foot[0][1].content === '85');
T('PDF individu: rata-rata per bagian A-D', tabel.some((a) => a.head && a.head[0][1] === 'A. Persiapan' && a.body.length === 2 && a.body[0][1] === '80'));
const n0 = saved.length; R('obuRekapPdfSiswa("tidak-ada")');
T('siswa tak dikenal: pesan, tanpa PDF', saved.length === n0 && toasts.length === 2);
T('tombol kelas dan tombol individu ada di tampilan rekap', /data-act="obu-rekappdf"/.test(R('obuRekapView()')) && /data-act="obu-rekappdf-siswa"/.test(R('obuRekapView()')));
/* kelas utuh: siswa tanpa nilai ikut tampil, akun bernama "siswa" tidak, urut NIS */
const peta = [{ id: '3', nama: 'Citra', kelas: 'XII', username: '' }, { id: '2', nama: 'Budi', kelas: 'XII', username: '26102' }, { id: '1', nama: 'Ani', kelas: 'XII', username: '26101' }, { id: '9', nama: 'Siswa XII', kelas: 'XII', username: '2526.2526' }, { id: '7', nama: 'Siswa', kelas: 'XII', username: '26107' }, { id: '8', nama: 'Dedi', kelas: 'XI', username: '26108' }];
ctx.abSiswaAll = () => peta; ctx.akNis = (u) => u.username;
const U = JSON.parse(R("JSON.stringify(obuRekapData('XII',true).map(function(o){return [o.nis,o.nama,o.kelas,o.n,o.kat]}))"));
T('kelas utuh: 3 siswa (tanpa akun Siswa/Siswa XII dan kelas lain), urut NIS, yang belum dinilai di bawah', U.length === 3 && U[0][1] === 'Ani' && U[1][1] === 'Budi' && U[2][1] === 'Citra');
T('kelas utuh: siswa tanpa nilai bertanda Belum dinilai', U[2][3] === 0 && U[2][4] === 'Belum dinilai');
const nPdf = saved.length; R('obuRekapPdfKelas()');
const tb2 = tabel.filter((a) => a.head && a.head[0][2] === 'Nama Lengkap').pop();
T('PDF kelas utuh: 3 baris, kolom awal No NIS Nama Lengkap Kelas, yang kosong bertanda -', saved.length === nPdf + 1 && tb2.body.length === 3 && tb2.head[0].slice(0, 4).join() === 'No,NIS,Nama Lengkap,Kelas' && tb2.body[2][2] === 'Citra' && tb2.body[2][4] === '-');
const sd = R("(function(){var f=obuSudahDinilai('vario');return [f({id:'1',nama:'Ani',kelas:'XII'}),f({id:'3',nama:'Citra',kelas:'XII'})]})()");
T('PDF bagian: kolom Nama Lengkap diberi lebar tetap (tidak terpotong per huruf)', tabel.some((a) => a.columnStyles && a.columnStyles[2] && a.columnStyles[2].cellWidth >= 40 && a.head && a.head.length === 2));
T('keterangan kaki PDF: judul Keterangan dan butir bernomor', teks.filter((x) => x === 'Keterangan:').length >= 2 && teks.some((x) => x.indexOf('1. Nilai observasi = jumlah nilai semua aspek dibagi') === 0) && teks.some((x) => x.indexOf('1. Bagian: A = ') === 0));
T('daftar form: siswa yang sudah dinilai di lembar itu terdeteksi, yang belum tidak', sd[0] === true && sd[1] === false);
console.log(ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);
