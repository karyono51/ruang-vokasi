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
function pkmgTambah(tgl,n){var d=new Date(tgl+'T00:00:00');d.setDate(d.getDate()+n);return pkIso(d)}
function pkmgSenin(tgl){var d=new Date(tgl+'T00:00:00'),w=d.getDay()||7;d.setDate(d.getDate()-(w-1));return pkIso(d)}
function pkmgSelisihMinggu(a,b){return Math.round((Date.parse(b+'T00:00:00')-Date.parse(a+'T00:00:00'))/(7*86400000))}
function pkmgTglPendek(s){var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})}
function pkmgTglPanjang(s){var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}
function pkmgHariTgl(s){var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):PKMG_HARI[d.getDay()]+', '+d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}
/* Minggu ke-1 = minggu (Senin-Minggu) yang memuat tanggal Mulai penempatan. Tanpa penempatan: jurnal tertua. */
function pkmgAwal(sid){
 var tg=pkTugasSiswa(sid),J=pkJurnalSiswa(sid);
 return (tg&&tg.mulai)||(J[0]&&J[0].tanggal)||pkToday();
}
function pkmgNomor(sid,senin){return pkmgSelisihMinggu(pkmgSenin(pkmgAwal(sid)),senin)+1}
/* hari kerja dalam satu minggu menurut jadwal bengkel (Senin-Jumat bila tidak diketahui) */
function pkmgHariKerja(sid,senin){
 var tg=pkTugasSiswa(sid),hr=pkHariTempat(tg&&tg.tempatId),out=[];
 for(var i=0;i<7;i++){var t=pkmgTambah(senin,i);if(pkMasukKerja(t,hr))out.push(t)}
 if(!out.length)for(var j=0;j<5;j++)out.push(pkmgTambah(senin,j));
 return out;
}
function pkmgRentang(sid,senin){
 var H=pkmgHariKerja(sid,senin);return pkmgTglPanjang(H[0])+' s.d. '+pkmgTglPanjang(H[H.length-1]);
}
/* daftar Senin minggu-minggu PKL beberapa siswa: dari minggu pertama sampai minggu ini (atau minggu Selesai / jurnal terakhir bila lebih lambat) */
function pkmgDaftarSenin(sids){
 var awal='',akhir='',today=pkToday();
 sids.forEach(function(sid){
  var tg=pkTugasSiswa(sid),a=pkmgAwal(sid),J=pkJurnalSiswa(sid),b=(tg&&tg.selesai&&tg.selesai<today)?tg.selesai:today;
  if(J.length&&J[J.length-1].tanggal>b)b=J[J.length-1].tanggal;
  if(b<a)b=a;
  if(!awal||a<awal)awal=a;if(!akhir||b>akhir)akhir=b;
 });
 if(!awal)return [];
 var out=[],s=pkmgSenin(awal),e=pkmgSenin(akhir);
 for(var n=0;s<=e&&n<80;n++,s=pkmgTambah(s,7))out.push(s);
 return out;
}

/* ---------- Isi satu minggu ---------- */
function pkmgCatatan(j){
 var t=String(j.cat||'').trim();
 if(t&&j.diberi)t+='\n('+j.diberi+')';
 if(j.verif){var v=({instruktur:'instruktur',guru:'guru pembimbing',keduanya:'instruktur dan guru'}[j.verif]||j.verif);t+=(t?'\n':'')+'Diketahui: '+v}
 return t;
}
/* Baris tabel: tiap jurnal satu baris; hari kerja dalam periode PKL yang belum berjurnal tetap muncul (kosong, atau Izin/Sakit) agar celahnya terlihat. */
function pkmgBaris(sid,senin){
 var tg=pkTugasSiswa(sid),hr=pkHariTempat(tg&&tg.tempatId),J=pkJurnalSiswa(sid),today=pkToday(),
  A=pkList('absen').filter(function(x){return x.sid===sid&&!x.uji}),mulai=(tg&&tg.mulai)||'',selesai=(tg&&tg.selesai)||'',rows=[];
 for(var i=0;i<7;i++){
  var tgl=pkmgTambah(senin,i),js=J.filter(function(j){return j.tanggal===tgl});
  if(js.length){js.forEach(function(j){rows.push({tgl:tgl,unit:j.unit||'',uraian:j.uraian||'',cat:pkmgCatatan(j),ada:1})});continue}
  if((mulai&&tgl<mulai)||(selesai&&tgl>selesai)||tgl>today)continue;
  var ket=function(tp){var a=A.filter(function(x){return x.tanggal===tgl&&x.tipe===tp})[0];return a?(a.cat||''):null},iz=ket('izin'),sk=ket('sakit');
  if(iz!==null)rows.push({tgl:tgl,unit:'Izin',uraian:iz,cat:'',ada:0});
  else if(sk!==null)rows.push({tgl:tgl,unit:'Sakit',uraian:sk,cat:'',ada:0});
  else if(pkMasukKerja(tgl,hr))rows.push({tgl:tgl,unit:'',uraian:'',cat:'',ada:0});
 }
 return rows;
}
/* Rekap kehadiran satu minggu: hanya dalam periode PKL; tanpa keterangan dihitung sampai kemarin (sama dengan pkRekap) */
function pkmgRekap(sid,senin){
 var tg=pkTugasSiswa(sid),hr=pkHariTempat(tg&&tg.tempatId),today=pkToday(),mulai=(tg&&tg.mulai)||'',selesai=(tg&&tg.selesai)||'',
  A=pkList('absen').filter(function(x){return x.sid===sid&&!x.uji}),r={hadir:0,izin:0,sakit:0,alpa:0};
 for(var i=0;i<7;i++){
  var t=pkmgTambah(senin,i);
  if((mulai&&t<mulai)||(selesai&&t>selesai)||t>today)continue;
  var has=function(tp){return A.some(function(x){return x.tanggal===t&&x.tipe===tp})};
  if(has('masuk'))r.hadir++;else if(has('izin'))r.izin++;else if(has('sakit'))r.sakit++;
  else if(t<today&&pkMasukKerja(t,hr))r.alpa++;
 }
 return r;
}

/* ---------- Gambar PDF ---------- */
function pkmgTtd(doc,y,nama,tglTeks){
 var W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
 if(y>H-50){doc.addPage();y=24}
 doc.setFontSize(10).setTextColor(0).setFont('helvetica','normal');
 doc.text(pkAscii(tglTeks),W-14,y,{align:'right'});
 var xs=[W*0.2,W*0.5,W*0.8],lb=['Peserta Didik','Instruktur Dunia Kerja','Guru Pembimbing'];
 for(var i=0;i<3;i++){
  doc.text(lb[i],xs[i],y+6,{align:'center'});
  doc.text('('+pkAscii(nama[i]||'..............................')+')',xs[i],y+30,{align:'center'});
 }
 return y+34;
}
function pkmgCatKaki(doc,y){
 doc.setFontSize(8).setTextColor(90);
 doc.text(PKMG_CAT1,14,y);doc.text(PKMG_CAT2,14,y+4);doc.setTextColor(0);
 return y+8;
}
function pkmgIdent(doc,I,minggu){
 var u=I.u||{},nis=pkNisSiswa(u),rows=[['Nama peserta didik',u.nama||'-'],['Kelas / NIS',(u.kelas||'-')+' / '+(nis||'-')],['Dunia kerja tempat PKL',I.tp?I.tp.nama:'-'],['Nama instruktur',I.instr||'-'],['Nama guru pembimbing',I.guru||'-']];
 if(minggu)rows.push(['Minggu ke / tanggal',minggu]);
 return pkPdfIdent(doc,rows,44)+3;
}
/* satu halaman terisi */
function pkmgHalIsi(doc,sid,senin){
 var I=pkIdentSiswa(sid),no=pkmgNomor(sid,senin),R=pkmgBaris(sid,senin),rk=pkmgRekap(sid,senin);
 pkKop(doc,'JURNAL KEGIATAN PKL');
 var y=pkmgIdent(doc,I,'Minggu ke-'+no+'   ('+pkmgRentang(sid,senin)+')');
 var body=R.map(function(r,i){
  var isi=[r.unit,r.uraian].filter(Boolean).join('\n');
  return [String(i+1),pkAscii(pkmgHariTgl(r.tgl)),pkAscii(isi),pkAscii(r.cat)];
 });
 if(!body.length)body=[['','','(Belum ada kegiatan tercatat pada minggu ini)','']];
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:9,cellPadding:2,valign:'top',minCellHeight:12},headStyles:PK_TH,
  head:[['No','Hari/Tanggal','Unit Kerja/Pekerjaan','Catatan*']],body:body,
  columnStyles:{0:{cellWidth:9,halign:'center'},1:{cellWidth:34},3:{cellWidth:50}}});
 y=doc.lastAutoTable.finalY+4;
 doc.setFontSize(8.5).setTextColor(60).text('Kehadiran minggu ini: Hadir '+rk.hadir+' hari, Izin '+rk.izin+', Sakit '+rk.sakit+', Tanpa keterangan '+rk.alpa+'.',14,y);
 doc.setTextColor(0);
 y=pkmgCatKaki(doc,y+6);
 pkmgTtd(doc,y+4,[(I.u&&I.u.nama)||'',I.instr,I.guru],'Bandung, '+pkmgTglPanjang(pkToday()));
}
/* satu halaman format kosong; sid boleh kosong (identitas dititik-titik) atau diisi (identitas terisi, baris kosong) */
function pkmgHalKosong(doc,sid,jml){
 var I=sid?pkIdentSiswa(sid):{u:{},tp:null,instr:'',guru:''},dot='..............................................',n=Math.max(5,Math.min(7,+jml||6)),
  h=Math.min(26,Math.floor(132/n));
 pkKop(doc,'JURNAL KEGIATAN PKL');
 var u=I.u||{},nis=sid?pkNisSiswa(u):'';
 var y=pkPdfIdent(doc,[['Nama peserta didik',u.nama||dot],['Kelas / NIS',sid?((u.kelas||'-')+' / '+(nis||'-')):dot],['Dunia kerja tempat PKL',I.tp?I.tp.nama:dot],['Nama instruktur',I.instr||dot],['Nama guru pembimbing',I.guru||dot],['Minggu ke / tanggal','Minggu ke-........   (tanggal ........................ s.d. ........................)']],44)+3;
 var hari=[1,2,3,4,5,6,0].slice(0,n),body=hari.map(function(d,i){return [String(i+1),PKMG_HARI[d]+'\n......../......../..........','','']});
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:9,cellPadding:2,valign:'top'},bodyStyles:{minCellHeight:h},headStyles:PK_TH,
  head:[['No','Hari/Tanggal','Unit Kerja/Pekerjaan','Catatan*']],body:body,
  columnStyles:{0:{cellWidth:9,halign:'center'},1:{cellWidth:34},3:{cellWidth:50}}});
 y=pkmgCatKaki(doc,doc.lastAutoTable.finalY+4);
 pkmgTtd(doc,y+4,[u.nama||'','',I.guru||''],'Bandung, ........................ 20....');
}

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
  '<div class="pk-bar" style="margin-top:6px"><label class="f">Baris format kosong'+bpSelect(' data-pkmg="jml"',[pkO('5','5 baris (Senin - Jumat)'),pkO('6','6 baris (Senin - Sabtu)'),pkO('7','7 baris (setiap hari)')],PKMG.jml,{judul:'Jumlah baris',tanpaCari:true}).html+'</label></div>'+
  '<div class="note">Format kosong memuat isian titik-titik untuk ditulis tangan. '+(P.staf&&P.sids.length===1?'Identitas siswa yang dipilih ikut terisi.':'Pilih satu siswa agar identitasnya terisi.')+'</div></div>';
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
