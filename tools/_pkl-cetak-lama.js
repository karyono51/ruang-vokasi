// salinan JS lama (v69)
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

function pkPdfJurnalHal(doc,sid){
 var J=pkJurnalSiswa(sid),I=pkIdentSiswa(sid);
 pkKop(doc,'JURNAL KEGIATAN PRAKTIK KERJA LAPANGAN');
 var y=pkPdfIdent(doc,[I.rows[0],I.rows[2],I.rows[4],I.rows[5],I.rows[6],I.rows[7]],44)+4;
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:8.5,cellPadding:2,valign:'top'},headStyles:PK_TH,head:[['No','Hari/Tanggal','Unit kerja/Pekerjaan','Uraian kegiatan','Catatan']],
  body:J.map(function(j,i){return [String(i+1),pkAscii(pkTglHari(j.tanggal)),pkAscii(j.unit),pkAscii(j.uraian),pkAscii(j.cat||'')]}),columnStyles:{0:{cellWidth:8,halign:'center'},1:{cellWidth:30},2:{cellWidth:34},4:{cellWidth:38}}});
 pkTtd(doc,doc.lastAutoTable.finalY+10,['Guru Pembimbing',I.guru],['Instruktur Dunia Kerja',I.instr]);
}
function pkPdfJurnal(sid){
 if(!pkPdfSiap())return;
 var J=pkJurnalSiswa(sid),I=pkIdentSiswa(sid);
 if(!J.length){toast('Belum ada jurnal untuk dicetak.');return}
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
 pkPdfJurnalHal(doc,sid);
 pkPdfFoot(doc);
 doc.save('Jurnal-PKL-'+pkSlug((I.u&&I.u.nama)||'siswa',30)+'.pdf');
}
