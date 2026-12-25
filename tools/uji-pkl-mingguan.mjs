// Uji cetak jurnal mingguan PKL (js/pkl-mingguan.js): pemilihan minggu, isi baris, rekap, format kosong, hak cetak.
import { pklSemua } from './_ts-pkl.mjs';
import { layar } from './_layar.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src = (f) => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const pkl = pklSemua(), potong = (a, b) => pkl.slice(pkl.indexOf(a), pkl.indexOf(b));
let ok = 0; const T = (n, c, d) => { if (!c) { console.error('  GAGAL', n, d || ''); process.exitCode = 1; } else { ok++; console.log('  ok  ', n); } };

const D = { absen: [], jurnal: [], tempat: [{ id: 't1', nama: 'Bengkel Maju', hari: '12345' }], tugas: [], info: [] };
const g = { id: 'g', sid: 's1', tempatId: 't1', status: 'aktif', mulai: '2027-01-06', selesai: '2027-06-30', instruktur: 'Pak Ins', guruId: 'gr' };
D.tugas = [g];
let kini = '2027-01-15', peran = 'siswa', userId = 's1';
const docs = [];
function fakeDoc() {
  const d = { calls: [], pages: 1, internal: { pageSize: { getWidth: () => 210, getHeight: () => 297 } }, lastAutoTable: { finalY: 120 } };
  ['setFontSize', 'setTextColor', 'setFont', 'text', 'addPage', 'save', 'setPage', 'setDrawColor', 'line', 'addImage'].forEach((m) => { d[m] = (...a) => { d.calls.push([m, ...a]); if (m === 'addPage') d.pages++; return d; }; });
  d.getNumberOfPages = () => d.pages; d.autoTable = (o) => { d.calls.push(['autoTable', o]); };
  docs.push(d); return d;
}
const users = { s1: { id: 's1', nama: 'Ani Lestari', kelas: 'XII TBSM 1' }, s2: { id: 's2', nama: 'Budi', kelas: 'XII TBSM 1' }, gr: { id: 'gr', nama: 'Pak Guru' } };
const c = {
  S: { get user() { return users[userId]; } }, PK: { D }, render() {}, toast() {}, document: { addEventListener() {} },
  isStaff: () => peran !== 'siswa', actRole: () => peran, esc: (s) => String(s),
  pkList: (k) => D[k], pkToday: () => kini, pkById: (k, id) => D[k].find((x) => x.id === id) || null, pkUser: (id) => users[id] || null,
  pkTugasSiswa: (sid) => D.tugas.find((t) => t.sid === sid) || null,
  pkNm: (o) => (users[o.sid] || {}).nama || '', pkTempatNama: (id) => (D.tempat.find((t) => t.id === id) || {}).nama || '',
  pkSet: () => ({ libur: '2027-01-18' }), pkListSaya: (k) => D[k], pkContohTersembunyi: () => false,
  pkJurnalSiswa: (sid) => D.jurnal.filter((x) => x.sid === sid).sort((a, b) => a.tanggal.localeCompare(b.tanggal)),
  pkNisSiswa: () => '1234', pkAscii: (x) => String(x == null ? '' : x), pkSlug: (x) => String(x).replace(/\W+/g, '-'), pkoKode: () => 'medina',
  pkKop() {}, pkPdfIdent: (doc, rows, y) => { doc.calls.push(['ident', rows]); return y + 30; }, pkPdfFoot() {}, pkPdfSiap: () => true, PK_TH: {},
  pkIdentSiswa: (sid) => ({ u: users[sid], tp: D.tempat[0], instr: 'Pak Ins', guru: 'Pak Guru' }),
  pkO: (v, l, k) => ({ v, l, ket: k || '' }), bpSelect: (a, L, cur) => ({ html: '<select' + a + '>' + L.map((o) => '<option value="' + o.v + '">' + o.l + '</option>').join('') + '</select>' }),
  window: { jspdf: { jsPDF: fakeDoc } },
};
c.window.jspdf.jsPDF = fakeDoc;
vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
vm.runInContext(potong('function pkIso(', 'function pkRekap(') .replace(/var PK_HARI[^\n]*\n/, ''), c);
const stub = { ...c }; vm.runInContext(layar(), c); Object.assign(c, stub);

console.log('Minggu dan nomor');
T('Senin dari Jumat 2027-01-15 = 2027-01-11', c.pkmgSenin('2027-01-15') === '2027-01-11');
T('minggu ke-1 = minggu yang memuat Mulai (6 Jan 2027 -> Senin 4 Jan)', c.pkmgNomor('s1', '2027-01-04') === 1 && c.pkmgNomor('s1', '2027-01-11') === 2);
T('daftar minggu dari minggu pertama sampai minggu ini', JSON.stringify(c.pkmgDaftarSenin(['s1'])) === JSON.stringify(['2027-01-04', '2027-01-11']));
T('rentang mengikuti baris tabel (6 baris = Senin-Sabtu)', c.pkmgRentang(c.pkmgBaris('s1', '2027-01-11')) === '11 Januari 2027 s.d. 16 Januari 2027', c.pkmgRentang(c.pkmgBaris('s1', '2027-01-11')));

console.log('Isi baris dan rekap');
D.absen = [{ sid: 's1', tanggal: '2027-01-11', tipe: 'masuk' }, { sid: 's1', tanggal: '2027-01-13', tipe: 'sakit', cat: 'Demam' }, { sid: 's1', tanggal: '2027-01-14', tipe: 'masuk' }];
D.jurnal = [{ sid: 's1', tanggal: '2027-01-11', unit: 'Mesin', uraian: 'Ganti oli', cat: 'Bagus', diberi: 'Pak Ins', verif: 'instruktur', ts: 1 },
  { sid: 's1', tanggal: '2027-01-11', unit: 'Kelistrikan', uraian: 'Cek aki', ts: 2 }, { sid: 's1', tanggal: '2027-01-14', unit: 'Rem', uraian: 'Servis rem', kendala: 'Kampas tipis', ts: 3 }];
const R = c.pkmgBaris('s1', '2027-01-11');
T('dua jurnal di hari yang sama = dua baris; Sakit tampil; hari tanpa jurnal tetap muncul sampai Sabtu', R.length === 7 && R[3].unit === 'Sakit' && R[3].uraian === 'Demam' && R[2].unit === '' && R[2].ada === 0, JSON.stringify(R.map((r) => [r.tgl, r.unit])));
T('catatan memuat nama pemberi dan penanda diketahui', /Bagus\n\(Pak Ins\)\nDiketahui: instruktur/.test(R[0].cat));
const rk = c.pkmgRekap('s1', '2027-01-11');
T('rekap minggu: hadir 2, sakit 1, tanpa keterangan 1 (Selasa 12 Jan), Jumat hari ini belum dihitung', rk.hadir === 2 && rk.sakit === 1 && rk.alpa === 1 && rk.izin === 0, JSON.stringify(rk));
T('minggu tanpa data: baris = pilihan (5, 6, 7)', ['5', '6', '7'].every((n) => { c.PKMG.jml = n; return c.pkmgBaris('s1', '2027-01-18').length === +n; }));
c.PKMG.jml = '6';

console.log('PDF terisi');
c.PKMG.sid = 's1'; c.PKMG.senin = '2027-01-11'; docs.length = 0; c.pkmgIsi();
const d1 = docs[0], tab = d1.calls.find((x) => x[0] === 'autoTable')[1], teks = d1.calls.filter((x) => x[0] === 'text').map((x) => x[1]).join('|');
T('kolom resmi Lampiran 2: No, Hari/Tanggal, Unit Kerja/Pekerjaan, Catatan*', tab.head[0].join() === 'No,Hari/Tanggal,Unit Kerja/Pekerjaan,Catatan*');
T('catatan kaki resmi tercetak dan tanda tangan tiga pihak', /disusun oleh peserta didik/.test(teks) && /pembimbing dunia kerja/.test(teks) && /Peserta Didik/.test(teks) && /Instruktur Dunia Kerja/.test(teks) && /Guru Pembimbing/.test(teks));
T('identitas memuat nama, tempat, instruktur, pembimbing, dan Minggu ke-2', JSON.stringify(d1.calls.find((x) => x[0] === 'ident')[1]).includes('Minggu ke-2'));
T('berkas tersimpan dengan nama siswa dan minggu', d1.calls.some((x) => x[0] === 'save' && /Jurnal-Mingguan-Ani-Lestari-Minggu-2\.pdf/.test(x[1])), JSON.stringify(d1.calls.filter((x) => x[0] === 'save')));
T('kendala siswa tidak ikut tercetak di formulir resmi', !JSON.stringify(tab.body).includes('Kampas tipis'));

console.log('Semua minggu, kosong, hak cetak');
docs.length = 0; c.pkmgSemua(); T('semua minggu: satu halaman per minggu yang berjurnal (1 minggu berjurnal)', docs[0].pages === 1);
D.jurnal.push({ sid: 's1', tanggal: '2027-01-06', unit: 'Awal', uraian: 'Orientasi', ts: 0 }); docs.length = 0; c.pkmgSemua(); T('dua minggu berjurnal = dua halaman', docs[0].pages === 2);
docs.length = 0; c.PKMG.jml = '6'; c.pkmgKosong();
const kb = docs[0].calls.find((x) => x[0] === 'autoTable')[1];
T('format kosong: 6 baris Senin-Sabtu, tinggi baris cukup untuk tulisan tangan, identitas terisi', kb.body.length === 6 && /^Senin/.test(kb.body[0][1]) && /^Sabtu/.test(kb.body[5][1]) && kb.bodyStyles.minCellHeight >= 20);
docs.length = 0; c.PKMG.jml = '7'; c.pkmgKosong(); T('7 baris: tinggi baris menyesuaikan agar muat satu halaman', docs[0].calls.find((x) => x[0] === 'autoTable')[1].bodyStyles.minCellHeight * 7 <= 140);
peran = 'staf'; c.PKMG.sid = '*'; D.tugas.push({ id: 'g2', sid: 's2', tempatId: 't1', status: 'aktif', mulai: '2027-01-11', selesai: '2027-06-30' });
const P = c.pkmgPilih(); T('staf: pilihan "semua siswa" memuat dua siswa dan minggu dari yang paling awal', P.sids.length === 2 && P.M[0] === '2027-01-04');
docs.length = 0; c.PKMG.senin = '2027-01-04'; c.pkmgIsi(); T('semua siswa: minggu sebelum Mulai siswa kedua dilewati (1 halaman)', docs[0].pages === 1);
const kartu = c.pkMingguKartu(); T('kartu staf memuat pilihan siswa dan tombol cetak/kosong', /data-pkmg="sid"/.test(kartu) && /pkl-mg-kosong/.test(kartu));
peran = 'siswa'; userId = 's1'; c.PKMG.sid = 's2'; T('siswa hanya dapat mencetak dirinya sendiri', c.pkmgPilih().sids.join() === 's1');
for (const kota of ['Jatinangor', 'Bandung']) { c.schEf = () => ({ kota }); c.PKMG.sid = 's1'; c.PKMG.senin = '2027-01-11';
  for (const cetak of ['pkmgIsi', 'pkmgKosong']) { docs.length = 0; c[cetak](); T(cetak + ': tanda tangan memakai kota ' + kota, docs[0].calls.some((x) => x[0] === 'text' && String(x[1]).startsWith(kota + ', '))); } }
console.log('\nUji jurnal mingguan: ' + ok + ' lulus' + (process.exitCode ? ', ada yang gagal' : ''));
