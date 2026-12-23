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

/* ---------- Siapa boleh dicetak ---------- */
function pkmgSiswaBoleh(){
 if(!S.user)return [];
 if(!isStaff())return pkTugasSiswa(S.user.id)||pkJurnalSiswa(S.user.id).length?[S.user.id]:[];
 var seen={},L=[];
 pkListSaya('tugas').filter(function(g){return g.status!=='dibatalkan'&&!pkContohTersembunyi(g)}).forEach(function(g){if(!seen[g.sid]){seen[g.sid]=1;L.push(g.sid)}});
 return L.sort(function(a,b){return String(pkNm({sid:a})).localeCompare(String(pkNm({sid:b})),'id')});
}
function pkmgPilih(){
 var B=pkmgSiswaBoleh(),staf=isStaff();
 if(!staf)PKMG.sid=B[0]||'';
 else if(PKMG.sid!=='*'&&B.indexOf(PKMG.sid)<0)PKMG.sid=B.length===1?B[0]:'*';
 var sids=PKMG.sid==='*'?B:(PKMG.sid?[PKMG.sid]:[]),M=pkmgDaftarSenin(sids),today=pkmgSenin(pkToday());
 if(M.indexOf(PKMG.senin)<0)PKMG.senin=M.indexOf(today)>-1?today:(M[M.length-1]||'');
 return {B:B,sids:sids,M:M,staf:staf};
}

/* ---------- Perintah ---------- */
function pkmgSimpan(doc,nama){pkPdfFoot(doc);doc.save(nama+'.pdf')}
function pkmgBuatDoc(){return new window.jspdf.jsPDF({unit:'mm',format:'a4'})}
function pkmgIsi(){
 if(!pkPdfSiap())return;
 var P=pkmgPilih();if(!P.sids.length||!PKMG.senin){toast('Belum ada siswa atau minggu PKL untuk dicetak.');return}
 var doc=pkmgBuatDoc(),n=0;
 P.sids.forEach(function(sid){
  if(pkmgNomor(sid,PKMG.senin)<1)return;
  if(n++)doc.addPage();pkmgHalIsi(doc,sid,PKMG.senin);
 });
 if(!n){toast('Minggu itu sebelum PKL dimulai.');return}
 var u=P.sids.length===1?pkUser(P.sids[0]):null;
 pkmgSimpan(doc,'Jurnal-Mingguan-'+(u?pkSlug(u.nama,30)+'-Minggu-'+pkmgNomor(P.sids[0],PKMG.senin):pkoKode()+'-'+PKMG.senin));
}
function pkmgSemua(){
 if(!pkPdfSiap())return;
 var P=pkmgPilih();
 if(P.sids.length!==1){toast('Pilih satu siswa untuk mencetak semua minggunya.');return}
 var sid=P.sids[0],M=pkmgDaftarSenin([sid]).filter(function(s){return pkmgBaris(sid,s).some(function(r){return r.ada})});
 if(!M.length){toast('Belum ada jurnal untuk dicetak.');return}
 var doc=pkmgBuatDoc();
 M.forEach(function(s,i){if(i)doc.addPage();pkmgHalIsi(doc,sid,s)});
 var u=pkUser(sid);pkmgSimpan(doc,'Jurnal-Mingguan-'+pkSlug((u&&u.nama)||'siswa',30)+'-semua');
}
function pkmgKosong(){
 if(!pkPdfSiap())return;
 var P=pkmgPilih(),sid=P.sids.length===1?P.sids[0]:'',doc=pkmgBuatDoc();
 pkmgHalKosong(doc,sid,PKMG.jml);
 var u=sid&&pkUser(sid);pkmgSimpan(doc,'Jurnal-Mingguan-KOSONG'+(u?'-'+pkSlug(u.nama,30):''));
}

/* ---------- Kartu di layar ---------- */
function pkmgOpsiMinggu(P){
 var tunggal=P.sids.length===1;
 return P.M.slice().reverse().map(function(s){
  var e=pkmgTambah(s,6),ket='';
  return pkO(s,(tunggal?'Minggu '+pkmgNomor(P.sids[0],s)+' · ':'')+pkmgTglPendek(s)+' - '+pkmgTglPendek(e)+' '+e.slice(0,4),ket);
 });
}
function pkMingguKartu(){
 var P=pkmgPilih();
 if(!P.B.length&&!P.staf)return '';
 var o=[],e=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 if(P.staf)o.push('<div>'+bpSelect(' data-pkmg="sid"',[pkO('*','Semua siswa bimbingan ('+P.B.length+')')].concat(P.B.map(function(id){var g=pkTugasSiswa(id);return pkO(id,pkNm({sid:id}),g?pkTempatNama(g.tempatId):'')})),PKMG.sid,{judul:'Pilih siswa',cari:true}).html+'</div>');
 o.push('<div>'+bpSelect(' data-pkmg="senin"',pkmgOpsiMinggu(P),PKMG.senin,{judul:'Pilih minggu',tanpaCari:false,fb:'(minggu)'}).html+'</div>');
 var ada=P.sids.length&&P.M.length;
 return '<div class="card" id="pk-mg"><b>Cetak jurnal mingguan</b>'+
  '<div class="note">Format Lampiran 2 Panduan PKL (Ditjen Pendidikan Vokasi, 2024): Hari/Tanggal, Unit Kerja/Pekerjaan, Catatan, ditambah rekap kehadiran dan tanda tangan peserta didik, instruktur, serta guru pembimbing.</div>'+
  (ada?'<div class="pk-bar">'+o.join('')+'</div>':'<div class="note">Belum ada minggu PKL yang bisa dicetak. Format kosong tetap bisa diunduh.</div>')+
  '<div class="row" style="gap:8px;flex-wrap:wrap">'+
   '<button type="button" class="btn small primary" data-act="pkl-mg-isi"'+(ada?'':' disabled')+'>PDF minggu terpilih</button>'+
   (P.sids.length===1?'<button type="button" class="btn small" data-act="pkl-mg-semua">PDF semua minggu</button>':'')+
   '<button type="button" class="btn small" data-act="pkl-mg-kosong">Format kosong</button></div>'+
  '<div class="pk-bar" style="margin-top:6px"><label class="f">Baris tabel'+bpSelect(' data-pkmg="jml"',[pkO('5','5 baris (Senin - Jumat)'),pkO('6','6 baris (Senin - Sabtu)'),pkO('7','7 baris (setiap hari)')],PKMG.jml,{judul:'Jumlah baris',tanpaCari:true}).html+'</label></div>'+
  '<div class="note">Baris tabel berlaku untuk PDF minggu dan format kosong. Format kosong memuat isian titik-titik untuk ditulis tangan. '+(P.staf&&P.sids.length===1?'Identitas siswa yang dipilih ikut terisi.':'Pilih satu siswa agar identitasnya terisi.')+'</div></div>';
}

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
