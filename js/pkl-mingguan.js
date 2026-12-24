/* pkl-mingguan.js: cetak Jurnal Kegiatan PKL per MINGGU (PDF, jsPDF + autoTable), versi terisi dan format kosong.
   Acuan format: Panduan PKL sebagai Mata Pelajaran dalam Implementasi Kurikulum Merdeka (Ditjen Pendidikan Vokasi, 2024), Lampiran 2 Jurnal Kegiatan PKL:
   isian atas = Nama Peserta Didik, Dunia Kerja Tempat PKL, Nama Instruktur, Nama Guru Pembimbing; kolom = No, Hari/Tanggal, Unit Kerja/Pekerjaan, Catatan*;
   catatan kaki: jurnal disusun peserta didik, catatan diberikan pembimbing dunia kerja. Panduan itu tidak memuat formulir "mingguan" tersendiri
   (lihat docs/docs-REGULASI-PKL.md), jadi cetak mingguan = Lampiran 2 yang dikelompokkan per minggu (Senin-Minggu), ditambah rekap kehadiran
   minggu itu dan tanda tangan peserta didik, instruktur, dan guru pembimbing (jurnal "diketahui/diberi catatan" pembimbing dan instruktur).
   Memakai pkl.js (pkList, pkTugasSiswa, pkJurnalSiswa, pkIdentSiswa, pkKop, pkPdfIdent, pkHariTempat, pkMasukKerja, PK_TH) dan pkl-pdf.js (pkpTahunAjaran).
   Siswa hanya mencetak jurnalnya sendiri; guru hanya siswa bimbingannya (pkListSaya); admin, hubin, dan kepsek semua siswa sekolahnya. */
var PKMG={sid:'',senin:'',jml:'6'};
var PKMG_HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
var PKMG_CAT1='Jurnal kegiatan disusun oleh peserta didik sebagai dokumen pekerjaan yang dilaksanakan.';
var PKMG_CAT2='*) Catatan diberikan oleh pembimbing dunia kerja pada setiap kegiatan atau waktu tertentu.';

/* ---------- Tanggal dan minggu ---------- */
function pkmgTambah(tgl,n){return PklInti.tambahHari(tgl,n)}
function pkmgSenin(tgl){return PklInti.senin(tgl)}
function pkmgTglPendek(s){return PklInti.tglPendek(s)}
function pkmgTglPanjang(s){return PklInti.tglPanjang(s)}
function pkmgHariTgl(s){return PklInti.hariTgl(s,PKMG_HARI)}
/* Minggu ke-1 = minggu (Senin-Minggu) yang memuat tanggal Mulai penempatan. Tanpa penempatan: jurnal tertua. */
function pkmgAwal(sid){return PklInti.awalJurnal(pkTugasSiswa(sid),pkJurnalSiswa(sid),pkToday())}
function pkmgNomor(sid,senin){return PklInti.selisihMinggu(pkmgSenin(pkmgAwal(sid)),senin)+1}
/* rentang tanggal di kepala halaman = baris pertama sampai baris terakhir tabel */
function pkmgRentang(R){return pkmgTglPanjang(R[0].tgl)+' s.d. '+pkmgTglPanjang(R[R.length-1].tgl)}
/* daftar Senin minggu-minggu PKL beberapa siswa: dari minggu pertama sampai minggu ini (atau minggu Selesai / jurnal terakhir bila lebih lambat) */
function pkmgDaftarSenin(sids){
 return PklInti.daftarSenin(sids.map(function(sid){
  var tg=pkTugasSiswa(sid),J=pkJurnalSiswa(sid);
  return {awal:pkmgAwal(sid),selesai:tg&&tg.selesai,jurnalAkhir:J.length?J[J.length-1].tanggal:''};
 }),pkToday());
}

/* ---------- Isi satu minggu ---------- */
/* Aturan baris ada di react/src/features/pkl/mingguan.ts (dibangun ke js/pkl-inti.js). */
function pkmgBaris(sid,senin){
 var hari=[];for(var i=0;i<7;i++)hari.push(pkmgTambah(senin,i));
 return PklInti.barisMinggu(hari,PKMG.jml,pkJurnalSiswa(sid),pkList('absen').filter(function(x){return x.sid===sid&&!x.uji}));
}
/* tinggi baris kosong agar satu halaman muat untuk 5, 6, atau 7 hari */
function pkmgTinggi(n){return PklInti.tinggiBaris(n)}
/* Rekap kehadiran satu minggu: hanya dalam periode PKL; tanpa keterangan dihitung sampai kemarin (sama dengan pkRekap) */
function pkmgRekap(sid,senin){
 var tg=pkTugasSiswa(sid),hr=pkHariTempat(tg&&tg.tempatId);
 return PklInti.rekapMinggu(senin,pkList('absen').filter(function(x){return x.sid===sid&&!x.uji}),
  {mulai:tg&&tg.mulai,selesai:tg&&tg.selesai},pkToday(),function(t){return pkMasukKerja(t,hr)});
}

/* ---------- Gambar PDF ---------- */
/* kota tanda tangan mengikuti sekolah aktif (js/sekolah.js) */
function pkmgKota(){return (typeof schEf==='function'?schEf().kota:'Bandung')}
/* Gambar halaman ada di react/src/features/pkl/halaman.ts; di sini hanya penyambung. */
function pkmgEnv(){
 return {ascii:pkAscii,kop:pkKop,identPdf:pkPdfIdent,gayaKepala:PK_TH,cat:[PKMG_CAT1,PKMG_CAT2],hari:PKMG_HARI,nis:pkNisSiswa,identitas:pkIdentSiswa,nomor:pkmgNomor,
  baris:pkmgBaris,rekap:pkmgRekap,rentang:pkmgRentang,hariTgl:pkmgHariTgl,tglPanjang:pkmgTglPanjang,hariIni:pkToday,kota:pkmgKota,tinggi:pkmgTinggi};
}
function pkmgHalIsi(doc,sid,senin){PklInti.halamanIsi(pkmgEnv(),doc,sid,senin)}
function pkmgHalKosong(doc,sid,jml){PklInti.halamanKosong(pkmgEnv(),doc,sid,jml)}

/* ---------- Siapa boleh dicetak, perintah cetak, dan kartu: react/src/features/pkl/cetakMingguan.ts ---------- */
function pkmgSiswaBoleh(){return PklInti.cetak.siswaBoleh(pkmgCetakEnv())}
function pkmgPilih(){return PklInti.cetak.pilih(pkmgCetakEnv())}
function pkmgCetakEnv(){
 return {st:PKMG,masuk:function(){return !!S.user},saya:function(){return S.user.id},staf:function(){return isStaff()},tugas:pkTugasSiswa,jurnal:pkJurnalSiswa,
  tugasSaya:function(){return pkListSaya('tugas')},contoh:pkContohTersembunyi,nama:function(id){return pkNm({sid:id})},daftar:pkmgDaftarSenin,senin:pkmgSenin,hariIni:pkToday,
  siap:pkPdfSiap,toast:toast,doc:pkmgBuatDoc,nomor:pkmgNomor,baris:pkmgBaris,isi:pkmgHalIsi,kosong:pkmgHalKosong,kaki:pkPdfFoot,user:pkUser,slug:pkSlug,kode:function(){return pkoKode()},
  tambah:pkmgTambah,pendek:pkmgTglPendek,opsi:pkO,pilihHtml:function(a,L,c,o){return bpSelect(a,L,c,o).html},tempat:pkTempatNama};
}
function pkMingguKartu(){return PklInti.cetak.kartu(pkmgCetakEnv())}
function pkmgBuatDoc(){return new window.jspdf.jsPDF({unit:'mm',format:'a4'})}
function pkmgIsi(){PklInti.cetak.isi(pkmgCetakEnv())}
function pkmgSemua(){PklInti.cetak.semua(pkmgCetakEnv())}
function pkmgKosong(){PklInti.cetak.kosong(pkmgCetakEnv())}

document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act^="pkl-mg-"]');if(!b||!S.user)return;
 var a=b.dataset.act;
 if(a==='pkl-mg-isi')pkmgIsi();else if(a==='pkl-mg-semua')pkmgSemua();else if(a==='pkl-mg-kosong')pkmgKosong();
});
document.addEventListener('change',function(e){
 var t=e.target;if(!t||!t.dataset||t.dataset.pkmg===undefined||!S.user)return;
 var k=t.dataset.pkmg;
 if(k==='sid'){PKMG.sid=t.value;PKMG.senin='';render()}
 else if(k==='senin')PKMG.senin=t.value;
 else if(k==='jml')PKMG.jml=t.value;
});
