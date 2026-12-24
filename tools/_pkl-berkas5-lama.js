/* Salinan beku sebelum tahap 5; hanya untuk tools/uji-pkl-tahap5.mjs. */
function pkXls(){
 if(typeof XLSX==='undefined'){toast('Pustaka Excel belum termuat.');return}
 var wb=XLSX.utils.book_new(),sh=function(n,rows){XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows.length?rows:[{Keterangan:'Belum ada data'}]),n)},tp=pkTP();
 sh('Tempat PKL',pkListSaya('tempat').map(function(t){var k=pkKunjunganAkhir(t.id);return {Nama:t.nama,Bidang:t.bidang||'',Alamat:t.alamat||'',Kota:t.kota||'',Lokasi:t.negeri==='luar'?'Luar negeri':'Dalam negeri',Telepon:t.telp||'',Pimpinan:t.pimpinan||'',Instruktur:t.instruktur||'','Kontak instruktur':t.instrTelp||'',Kuota:t.kuota||'','Siswa aktif':pkListSaya('tugas').filter(function(x){return x.tempatId===t.id&&x.status==='aktif'}).length,'Jam kerja':t.jam||'','No. PKS sekolah':t.pks||'','No. PKS mitra':t.pksMitra||'','PKS mulai':t.pksMulai||'','PKS selesai':t.pksSelesai||'','Status PKS':pkPksStatus(t)[1],Fasilitas:t.fasilitas||'','Monitoring terakhir':k?k.tanggal:''}}));
 sh('Penempatan',pkListSaya('tugas').map(function(g){var gu=g.guruId&&pkUser(g.guruId);return {Siswa:pkNm(g),Kelas:pkKl(g),Tempat:pkTempatNama(g.tempatId),'Guru pembimbing':gu?gu.nama:(g.guruNama||''),Instruktur:g.instruktur||'',Mulai:g.mulai||'',Selesai:g.selesai||'',Status:g.status||''}}));
 sh('Absensi',pkListSaya('absen').filter(function(x){return !x.uji}).sort(function(a,b){return a.ts-b.ts}).map(function(a,i){return {No:i+1,NIS:pkNisSiswa(pkUser(a.sid)),'Nama Lengkap':a.nama||pkNm(a),Kelas:a.kelas||pkKl(a),Tanggal:a.tanggal,Jam:a.jam||'',Jenis:PK_TIPE[a.tipe]||a.tipe,Tempat:pkTempatNama(a.tempatId),Lokasi:a.lokasi==='ya'?'Di lokasi':a.lokasi==='tidak'?'Di luar lokasi':'Tidak diketahui','Jarak (m)':a.jarak==null?'':a.jarak,Selfie:(a.foto||a.fotoAda)?'Ada':'Tidak',Catatan:a.cat||'','Selisih jam server (mnt)':pkSelisihMnt(a)===null?'':pkSelisihMnt(a)}}));
 sh('Rekap kehadiran',pkRekapBaris().map(function(x,i){return {No:i+1,NIS:x.nis,'Nama Lengkap':x.nama,Kelas:x.kelas,Tempat:x.g.stub?'':pkTempatNama(x.g.tempatId),Hadir:x.r.hadir,Izin:x.r.izin,Sakit:x.r.sakit,'Tanpa keterangan':x.r.alpa,'Masuk di luar lokasi':x.r.luar,'Jurnal':x.jurnal,'Kelengkapan':x.cek+'/'+PK_CEK.length,'Nilai akhir':x.nilai==null?'':x.nilai,Guru:x.guru}}));
 sh('Jurnal',pkListSaya('jurnal').sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))}).map(function(j){return {Tanggal:j.tanggal,Siswa:j.nama||'',Kelas:j.kelas||'','Unit kerja':j.unit||'',Uraian:j.uraian||'',Catatan:j.cat||'','Diketahui oleh':j.verif||''}}));
 sh('Monitoring',pkListSaya('kunjungan').sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))}).map(function(k){var gu=k.guruId&&pkUser(k.guruId);return {Tanggal:k.tanggal,Tempat:pkTempatNama(k.tempatId),Guru:gu?gu.nama:(k.guruNama||''),Cara:k.mode==='daring'?'Daring':'Langsung',Temuan:k.temuan||'','Tindak lanjut':k.tindak||''}}));
 sh('Nilai',pkListSaya('nilai').map(function(n){var o={Siswa:n.nama||'',Kelas:n.kelas||'',Tempat:pkTempatNama(n.tempatId)};[1,2,3,4].forEach(function(i){o['TP'+i+' '+tp[i-1]]=n['tp'+i]==null?'':n['tp'+i]});o['Nilai akhir']=pkNilaiAkhir(n)==null?'':pkNilaiAkhir(n);o.Predikat=pkPredikat(pkNilaiAkhir(n));o['Catatan guru']=n.catGuru||'';o['Catatan instruktur']=n.catInstr||'';return o}));
 sh('Kelengkapan',pkListSaya('tugas').filter(function(x){return x.status!=='dibatalkan'}).map(function(g){var c=pkCekOf(g.sid),o={Siswa:pkNm(g),Tempat:pkTempatNama(g.tempatId)};PK_CEK.forEach(function(x){o[x[1]]=c&&c.items&&c.items[x[0]]?'Ya':'Belum'});return o}));
 XLSX.writeFile(wb,'pkl-'+(typeof schKode==='function'&&schKode()||'semua').toLowerCase()+'-'+pkToday()+'.xlsx');
}
function pkAscii(x){return String(x==null?'':x).replace(/[\u2013\u2014]/g,'-').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\u00b7/g,'-')}
function pkKop(doc,judul){
 var W=doc.internal.pageSize.getWidth(),sc=typeof schEf==='function'?schEf():{nama:'',alamat:'',program:''};
 try{if(sc.logo)doc.addImage(sc.logo,'JPEG',14,10,18,18)}catch(e){}
 doc.setFont('helvetica','bold').setFontSize(13).text(pkAscii(sc.nama).toUpperCase(),36,16);
 doc.setFont('helvetica','normal').setFontSize(8.5).text(pkAscii(sc.alamat),36,21);
 doc.setDrawColor(200).line(14,31,W-14,31);
 doc.setFont('helvetica','bold').setFontSize(12).text(judul,W/2,40,{align:'center'});doc.setFont('helvetica','normal');
}
function pkTtd(doc,y,kiri,kanan){
 var W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
 if(y>H-55){doc.addPage();y=24}
 doc.setFontSize(10).setTextColor(0);
 doc.text((typeof schEf==='function'?schEf().kota:'Bandung')+', '+new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),W-50,y,{align:'center'});
 doc.text(kiri[0],50,y+6,{align:'center'});doc.text(kanan[0],W-50,y+6,{align:'center'});
 doc.text('('+pkAscii(kiri[1]||'..............................')+')',50,y+30,{align:'center'});doc.text('('+pkAscii(kanan[1]||'..............................')+')',W-50,y+30,{align:'center'});
}
function pkPdfFoot(doc){
 var n=doc.getNumberOfPages(),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
 for(var i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8).setTextColor(120).text((typeof schNama==='function'?schNama():'Praktik TBSM')+' - PKL - dicetak '+new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),14,H-8).text('Halaman '+i+'/'+n,W-14,H-8,{align:'right'})}
 doc.setTextColor(0);
}
function pkPdfIdent(doc,rows,y){
 doc.autoTable({startY:y,theme:'plain',styles:{fontSize:10,cellPadding:1},columnStyles:{0:{cellWidth:48,fontStyle:'bold'},1:{cellWidth:4}},body:rows.map(function(r){return [pkAscii(r[0]),':',pkAscii(r[1])]})});
 return doc.lastAutoTable.finalY;
}
function pkPdfNilaiHal(doc,sid){
 var n=pkList('nilai').filter(function(x){return x.sid===sid})[0],I=pkIdentSiswa(sid),tp=pkTP(),v=pkNilaiAkhir(n),r=pkRekap(sid);
 pkKop(doc,'DAFTAR NILAI PESERTA DIDIK MATA PELAJARAN PKL');
 var d0=new Date(),y0=d0.getMonth()>=6?d0.getFullYear():d0.getFullYear()-1;
 var y=pkPdfIdent(doc,[['Tahun ajaran',y0+'/'+(y0+1)]].concat(I.rows),44)+4;
 var body=[1,2,3,4].map(function(i){var sk=n['tp'+i],ada=!(sk===''||sk==null);return [i+'. '+pkAscii(tp[i-1]),ada?String(sk):'-',ada?pkPredikat(+sk):'']});
 body.push([{content:'Nilai akhir (rata-rata)',styles:{fontStyle:'bold'}},{content:v==null?'-':String(v),styles:{fontStyle:'bold'}},{content:v==null?'':pkPredikat(v),styles:{fontStyle:'bold'}}]);
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:9.5,cellPadding:2.2},headStyles:PK_TH,head:[['Tujuan Pembelajaran','Skor','Deskripsi']],body:body,columnStyles:{0:{cellWidth:100},1:{cellWidth:18,halign:'center'}}});
 y=doc.lastAutoTable.finalY+5;
 var cat=[n.catGuru?'Guru pembimbing: '+n.catGuru:'',n.catInstr?'Instruktur: '+n.catInstr:''].filter(Boolean).join('\n');
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:9.5,cellPadding:2.2},headStyles:PK_TH,head:[['Catatan']],body:[[pkAscii(cat)||'-']]});
 y=doc.lastAutoTable.finalY+5;
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:9.5,cellPadding:2.2},headStyles:PK_TH,head:[['Kehadiran','Hari']],body:[['Sakit',String(r.sakit)],['Izin',String(r.izin)],['Tanpa keterangan',String(r.alpa)]],columnStyles:{0:{cellWidth:60},1:{cellWidth:25,halign:'center'}},tableWidth:85});
 pkTtd(doc,doc.lastAutoTable.finalY+10,['Guru Pembimbing',I.guru],['Pembimbing Dunia Kerja',I.instr]);
}
function pkoSaringTeks(tab){
 var F=PK.flt[tab]||{},out=[];
 (PK_SARING[tab]||[]).forEach(function(a){
  var v=F[a];if(!v)return;
  var l=PK_TETAP[a]?PK_TETAP[a][v]:a==='tempat'?pkTempatNama(v):(a==='guru'||a==='siswa')?((pkUser(v)||{}).nama||v):v;
  out.push((PK_SL[a]?PK_SL[a][0]:a)+': '+l);
 });
 return out.join('; ');
}
async function pkoImpor(tab,file){
 var sp=pkoSpec(tab);if(!sp||!file)return;
 if(pkoKepsek()||!isStaff()){toast('Hanya Guru atau Admin yang dapat mengimpor data PKL.');return}
 if(tab==='tugas'&&!pkBolehTempatkan()){toast('Penempatan hanya diatur Admin atau Wakasek Hubin.');return}
 if(PKO.busy||PKX.busy)return;
 if(!needX())return;
 if(PK.loading||!PK.loaded){toast('Data PKL masih dimuat. Coba lagi sebentar.');return}
 PKO.busy=true;
 try{
  var wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
  if(!wb.SheetNames||!wb.SheetNames.length){toast('Berkas tidak berisi lembar data.');return}
  var nm=wb.SheetNames.filter(function(n){return pkxHdr(n)===pkxHdr(sp.sheet)})[0]||wb.SheetNames[0];
  var raw=XLSX.utils.sheet_to_json(wb.Sheets[nm],{defval:'',raw:true});
  var salah=PklInti.berkas.periksa(raw,sp,PKX_MAKS);
  if(salah){toast(salah);return}
  var rows=pkoBaris(raw,sp),h=sp.parse(rows);
  await PklInti.lanjutkan(h,sp,pkoIo());
 }catch(e){
  toast('Gagal membaca berkas: '+String((e&&e.message)||e).slice(0,100));
 }finally{PKO.busy=false}
}
async function pkxImpor(file){
 if(!file)return;
 if(typeof isLihat==='function'&&isLihat()||!isStaff()){toast('Hanya Guru atau Admin yang dapat mengimpor data PKL.');return}
 if(PKX.busy)return;
 if(!needX())return;
 if(PK.loading||!PK.loaded){toast('Data PKL masih dimuat. Coba lagi sebentar.');return}
 PKX.busy=true;
 try{
  var wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
  if(!wb.SheetNames||!wb.SheetNames.length){toast('Berkas tidak berisi lembar data.');return}
  var nm=wb.SheetNames.filter(function(n){return /^tempat\s*pkl$/i.test(n)})[0]||wb.SheetNames[0];
  var raw=XLSX.utils.sheet_to_json(wb.Sheets[nm],{defval:'',raw:true});
  if(!raw.length){toast('Berkas kosong atau judul kolom tidak terbaca. Pakai tombol Template.');return}
  if(!Object.keys(raw[0]).some(function(h){var c=PklInti.xls.kolom(h);return c&&c.k==='nama'})){toast('Kolom "Nama dunia kerja" tidak ditemukan. Pakai tombol Template.');return}
  if(raw.length>PKX_MAKS){toast('Maksimal '+PKX_MAKS+' baris per impor.');return}
  var h=pkxParse(raw,pkList('tempat'));
  if(!h.ok.length){
   var m0='Tidak ada baris yang dapat diimpor.'+(h.same?' '+h.same+' baris sama dengan data yang sudah ada.':'')+(h.contoh&&!h.err.length&&!h.same?' Hanya baris contoh yang ditemukan.':'')+(h.err.length?'\n\n'+pkxGalat(h):'');
   if(typeof uiInfo==='function')await uiInfo(m0);else toast(m0.split('\n')[0]);
   return;
  }
  var msg='Impor Tempat PKL: '+pkxRingkas(h)+'.'+(h.err.length?'\n\nBaris yang ditolak tidak diimpor:\n'+pkxGalat(h):'')+'\n\nSel kosong tidak menghapus data yang sudah ada.';
  var go=typeof uiConfirm==='function'?await uiConfirm(msg,{ok:'Terapkan '+h.ok.length}):true;
  if(!go)return;
  var r=await pkxTerapkan(h.ok);
  toast('Impor selesai: '+r.baru+' baru, '+r.ubah+' diperbarui'+(h.same?', '+h.same+' tidak berubah':'')+(h.err.length?', '+h.err.length+' ditolak':'')+(r.tunda?'. '+r.tunda+' tersimpan di perangkat dan dikirim saat online.':''));
  render();
 }catch(e){
  toast('Gagal membaca berkas: '+String((e&&e.message)||e).slice(0,100));
 }finally{PKX.busy=false}
}
