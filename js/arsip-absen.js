/* Evaluasi absensi mingguan (harian dan PKL) serta tombol arsip ke Drive (admin). Dipasang di rekap absensi dan rekap PKL. */
var AR={m:{}};
function arYmd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function arSenin(t){return PklInti.senin(t||PklInti.tambahHari(arYmd(new Date()),-7))}
function arAkhir(s){return PklInti.tambahHari(s,6)}
/* baris: satu per siswa. Aturan hitung di react/src/features/pkl/evaluasi.ts (js/pkl-inti.js). */
function arHitung(j,senin){
 if(j!=='harian')return PklInti.evaluasiPkl(pkList('absen'),senin,function(a){return {nama:pkNm(a),kelas:pkKl(a)}});
 var U={};(S.users||[]).forEach(function(u){U[u.id]=u});
 var akhir=arAkhir(senin),sesi=arSesi(senin,U);
 return PklInti.evaluasiHarian(sesi.map(function(s){return {tanggal:s.r.tanggal,baris:s.rows}}),senin,function(id){var u=U[id];return u&&{nama:u.nama,kelas:u.kelas||''}});
}
/* sama dengan rekap bulanan: manual, scan, dan selfie menjadi satu data per hari */
function arSesi(senin,U){
 var akhir=arAkhir(senin),sesi=(typeof schObsList==='function'?schObsList(S.observasi||[]):S.observasi||[]).filter(function(r){
  var t=String(r.tanggal);return r.tipe==='absen'&&r.kategori==='hadir'&&t>=senin&&t<=akhir;
 }).map(function(r){return {r:{tanggal:String(r.tanggal),guru:r.guru},rows:abPay(r).rows}});
 var A=typeof PklInti!=='undefined'&&PklInti.absen;
 if(!A||!A.satuData)return sesi;
 var siswa=typeof abSiswaKelas==='function'?abSiswaKelas():typeof abSiswaAll==='function'?abSiswaAll():[],ang={};siswa.forEach(function(u){ang[u.id]=1});
 var selfie=pkList('absenkelas').filter(function(x){return ang[x.sid]&&x.tanggal>=senin&&x.tanggal<=akhir});
 return A.satuData(sesi,selfie,function(id){return !!U[id]&&(typeof abGuru!=='function'||!abGuru()||!!ang[id])});
}
function arUji(m){return pkList('absen').filter(function(a){return a.uji&&a.tanggal>=m&&a.tanggal<=arAkhir(m)}).length}
function arTgl(s){var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}
function arKartu(j){
 var m=AR.m[j]||(AR.m[j]=arSenin()),L=arHitung(j,m);
 return '<div class="card"><b>Evaluasi mingguan '+(j==='pkl'?'PKL':'harian')+'</b><label class="f">Pilih tanggal dalam minggu<input type="date" data-ar="'+j+'" value="'+m+'"></label>'+
  '<div class="note">'+arTgl(m)+' s.d. '+arTgl(arAkhir(m))+' · '+L.length+' siswa tercatat'+(j==='pkl'&&arUji(m)?' (+'+arUji(m)+' data uji, ikut diarsipkan)':'')+(j==='pkl'?'. Alpa PKL tidak dihitung di sini.':'')+'</div>'+
  (j==='harian'&&AR.pesan?'<div class="note" role="status">'+AR.pesan+'</div>':'')+
  '<div class="row"><button type="button" class="btn small primary" data-arxls="'+j+'">Ekspor Excel minggu</button>'+
  (S.role==='admin'&&Cloud.on?'<button type="button" class="btn small" data-act="menu" data-v="cadangan">Arsip dan hapus: Backup dan arsip</button>':'')+'</div></div>';
}
if(typeof abViewRekap==='function'){var _arAb=abViewRekap;abViewRekap=function(){return _arAb()+(typeof abPunyaWali!=='function'||abPunyaWali()&&!abHubin()?arKartu('harian'):'')}}
if(typeof pkTabRekap==='function'){var _arPk=pkTabRekap;pkTabRekap=function(){return arKartu('pkl')+_arPk()}}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.dataset&&t.dataset.ar&&t.value){AR.m[t.dataset.ar]=arSenin(t.value);render()}});
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-arxls],[data-arkirim]');if(!b)return;
 var j=b.dataset.arxls||b.dataset.arkirim,m=AR.m[j];
 if(b.dataset.arxls){
  return void arSiapEkspor(j==='harian'?[m]:[]).then(function(ok){if(!ok)return;
  var L=arHitung(j,m);if(!L.length)return toast('Belum ada data pada minggu ini.');
  if(typeof XLSX==='undefined')return toast('Pustaka Excel belum termuat.');
  var wb=XLSX.utils.book_new(),A=[['Nama','Kelas','Hadir','Sakit','Izin'].concat(j==='harian'?['Alpa']:[])];
  L.forEach(function(x){A.push([x.nama,x.kelas,x.H,x.S,x.I].concat(j==='harian'?[x.A]:[]))});
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(A),'Mingguan');
  if(j==='harian'&&typeof abSheetData==='function'){var U={};(S.users||[]).forEach(function(u){U[u.id]=u});arDenganArsip(function(){var D=arSesi(m,U);XLSX.utils.book_append_sheet(wb,abSheetData(D,(S.users||[]).slice().sort(abUrut)),'Data')})}XLSX.writeFile(wb,'Absensi-'+j+'-'+m+'.xlsx');
  });
 }
 b.disabled=true;
 ldCall({action:'arsip-absen',jenis:j,minggu:m,sekolah:schKode()}).then(function(r){toast((r.jumlah?'Terarsip dan terverifikasi: '+r.jumlah+' dokumen '+schNama()+(r.berkas?' dalam '+r.berkas+' berkas rombel':'')+'.':'Tidak ada data '+schNama()+' untuk diarsipkan.')+(r.dibaca!=null?' Dibaca dari Appwrite: '+r.dibaca+' dokumen'+(r.penyaring==='penuh'?' (kueri ditolak, pembacaan penuh)':'')+'.':''))})
  .catch(function(x){toast('Arsip gagal: '+x.message)}).then(function(){b.disabled=false});
});

/* ---- baca arsip harian: disimpan terpisah dari S.observasi agar tidak ikut sinkron ---- */
AR.doc={};AR.st={};AR.pesan='';
function arSeninBulan(b){var a=[],d=new Date(arSenin(b+'-01')+'T00:00:00'),y;for(;;){y=arYmd(d);if(y.slice(0,7)>b)break;a.push(y);d.setDate(d.getDate()+7)}return a}
function arMuat(minggu){
 if(!Cloud.on||!S.user)return Promise.resolve(false);
 var u=S.user.id+'|'+S.role;if(AR.u!==u){AR.u=u;AR.doc={};AR.st={}}
 var perlu=minggu.filter(function(w){return !AR.st[w]});if(!perlu.length)return Promise.resolve(false);
 perlu.forEach(function(w){AR.st[w]=1});AR.pesan='Memuat arsip dari Drive…';
 return ldCall({action:'baca-arsip',minggu:perlu}).then(function(r){
  if(AR.u!==u)return;r.dokumen.forEach(function(d){AR.doc[d.$id]=fromDoc(d)});perlu.forEach(function(w){AR.st[w]=2});AR.pesan='';render();return true;
 }).catch(function(x){perlu.forEach(function(w){AR.st[w]=3});AR.pesan='Arsip Drive gagal dimuat, rekap bisa belum lengkap. Ketuk tombol segarkan arsip. ('+esc(x.message)+')';render()});
}
/* dokumen yang masih ada di Appwrite diutamakan; arsip hanya mengisi yang sudah dihapus */
function arDenganArsip(fn){
 var asli=S.observasi||[],ada={};asli.forEach(function(r){ada[r.id]=1});
 S.observasi=asli.concat(Object.keys(AR.doc).filter(function(id){return !ada[id]}).map(function(id){return AR.doc[id]}));
 try{return fn()}finally{S.observasi=asli}
}
if(typeof abRekapData==='function'){var _arRd=abRekapData;abRekapData=function(){return arDenganArsip(_arRd)}}
var _arHit=arHitung;arHitung=function(j,m){return j==='harian'?arDenganArsip(function(){return _arHit(j,m)}):_arHit(j,m)};
if(typeof abViewRekap==='function'){var _arVr=abViewRekap;abViewRekap=function(){
 var h=_arVr();
 /* arsip absen selfie ikut satu data rekap */
 if(Cloud.on&&S.user&&typeof akaMuat==='function'&&AKA.st===0)akaMuat().then(function(){if(S.tab==='absensi'&&AB.tab==='rekap')render()});
 setTimeout(function(){arMuat(arSeninBulan(AB.rk.bulan)).then(function(){return arMuat([AR.m.harian])})},0);
 return h+'<div class="row"><button type="button" class="btn small" data-arsegar="1">Segarkan arsip</button></div>';
}}
/* ekspor Excel harian: jangan diam-diam membuat berkas tanpa data arsip */
function arSiapEkspor(minggu){
 if(!Cloud.on)return Promise.resolve(true);
 var sf=minggu.length&&typeof AKA!=='undefined'?AKA.st:0;
 if(minggu.length&&(sf===1||(typeof PK!=='undefined'&&PK.loading))){toast('Absen selfie masih dimuat, coba lagi sebentar.');return Promise.resolve(false)}
 if(sf===3)return uiConfirm('Arsip selfie gagal dimuat, isi Excel bisa belum lengkap. Tetap ekspor?',{ok:'Ekspor'});
 if(minggu.some(function(w){return AR.st[w]===1})){toast('Arsip masih dimuat, coba lagi sebentar.');return Promise.resolve(false)}
 if(!minggu.some(function(w){return AR.st[w]===3}))return Promise.resolve(true);
 return uiConfirm('Arsip Drive gagal dimuat, isi Excel bisa belum lengkap. Tetap ekspor?',{ok:'Ekspor'});
}
if(typeof abXls==='function'){var _arXls=abXls;abXls=function(){
 return arSiapEkspor(arSeninBulan(AB.rk.bulan)).then(function(ok){if(ok)_arXls()});
}}
/* sesi yang sudah dipindah ke arsip tidak boleh dibuat ulang sebagian */
if(typeof abSet==='function'){var _arSet=abSet;abSet=function(rb,t,j){
 var id=abDocId(rb,t,j);
 if(AR.doc[id]&&!abRec(rb,t,j)){toast('Sesi ini sudah diarsipkan dan tidak bisa diubah.');return false}
 return _arSet.apply(this,arguments);
}}
/* t = {d: dihapus sekarang, s: sudah terhapus sebelumnya, lewat: berubah, gagal: masih ada}. Server lama tidak mengirim dihapus/sudah: dianggap semua dihapus. */
function arTambah(t,r){t.d+=r.dihapus!=null?r.dihapus:r.ids.length;t.s+=r.sudah||0;t.lewat+=r.berubah||0;t.gagal+=r.gagal||0;return t}
function arPesan(sn,kata,t){
 var p=[t.d+' '+kata+' '+sn+' dihapus sekarang'];
 if(t.s)p.push(t.s+' sudah terhapus sebelumnya');
 if(t.lewat)p.push(t.lewat+' berubah (arsipkan ulang dulu)');
 if(t.gagal)p.push(t.gagal+' GAGAL dihapus, masih ada di Appwrite (cek izin hapus akun admin)');
 return p.join(', ')+'.';
}
function arHapus(m,mulai,t){
 return ldCall({action:'hapus-arsip',minggu:m,mulai:mulai,sekolah:AR.sk}).then(function(r){
  var buang={};r.ids.forEach(function(i){buang[i]=1});
  S.observasi=(S.observasi||[]).filter(function(x){return !(x.tipe==='absen'&&buang[x.id]&&!x.d)});save();
  arTambah(t,r);
  return r.lanjut!=null?arHapus(m,r.lanjut,t):t;
 });
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-arhapus],[data-arsegar]');if(!b)return;
 if(b.dataset.arsegar){AR.st={};AR.doc={};AR.pesan='';if(typeof AKA!=='undefined')AKA.st=0;render();return}
 var m=b.dataset.arhapus;
 var sk=schKode(),sn=schNama();
 if(!sk)return toast('Pilih sekolah dulu.');
 if(!uiOk('arhapus'+sk+m,'Hapus absensi harian '+sn+' minggu '+m+' dari Appwrite?\nData tetap ada di arsip Drive. Penghapusan tidak bisa dibatalkan, dan sesi tidak bisa diubah lagi.',b,{ok:'Hapus',cancel:'Batal',danger:true}))return;
 b.disabled=true;AR.sk=sk;delete AR.st[m];
 arMuat([m]).then(function(){
  if(AR.st[m]!==2)throw new Error('arsip belum terbaca di aplikasi, penghapusan dibatalkan.');
  return arHapus(m,0,{d:0,s:0,lewat:0,gagal:0});
 }).then(function(r){toast(arPesan(sn,'sesi',r));render()})
  .catch(function(x){toast('Hapus gagal: '+x.message)}).then(function(){b.disabled=false});
});

/* ---- evaluasi kehadiran di halaman Absensi siswa (dimuat saat diketuk agar hemat) ---- */
var ARS={m:'',d:null,pesan:'',u:''};
var AR_ST={H:'Hadir',S:'Sakit',I:'Izin',A:'Alpa'};
function arSiswa(){
 if(ARS.u!==S.user.id){ARS={m:'',d:null,pesan:'',u:S.user.id}}
 if(!ARS.m)ARS.m=arSenin(arYmd(new Date()));
 var h='<div class="card"><b>Kehadiran mingguan saya</b><label class="f">Pilih tanggal dalam minggu<input type="date" data-ars="1" value="'+ARS.m+'"></label><div class="note">'+ARS.m+' s.d. '+arAkhir(ARS.m)+'</div>'+
  '<button type="button" class="btn small primary" data-arslihat="1">Lihat kehadiran</button>';
 if(ARS.pesan)h+='<div class="note" role="status">'+esc(ARS.pesan)+'</div>';
 if(ARS.d){
  var D=window.PklInti&&PklInti.selfieSiswa?PklInti.selfieSiswa.rekap(ARS.d,pkList('absenkelas'),S.user.id,ARS.m,arAkhir(ARS.m)):ARS.d;
  var c={H:0,S:0,I:0,A:0};D.forEach(function(x){if(c[x.status]!=null)c[x.status]++});
  h+=D.length?'<div class="row">'+Object.keys(c).map(function(k){return '<span class="pill plain">'+AR_ST[k]+' '+c[k]+'</span>'}).join('')+'</div>'+
   D.map(function(x){return '<div class="note"><b>'+esc(abTglIndo(x.tanggal))+' · '+esc(AR_ST[x.status]||x.status)+'</b><br>'+esc(x.mapel)+' · '+esc(x.guru)+'</div>'+(x.mapel==='Absen selfie'&&window.PklInti?PklInti.selfieSiswa.fotoMini(pkList('absenkelas').filter(function(c){return c.sid===S.user.id&&c.tanggal===x.tanggal}),pkFotoSrc):'')}).join('')
   :'<div class="note">Belum ada absensi tercatat pada minggu ini.</div>';
 }
 if(window.AKSX&&AKSX.isiFoto)setTimeout(AKSX.isiFoto,0);
 return h+'</div>';
}
/* halaman Absensi siswa (pintasan Beranda): barcode dan kehadiran mingguan */
if(typeof viewKatalog==='function'){var _arVk=viewKatalog;viewKatalog=function(){
 if(S.tab==='absensi'&&S.user&&actRole()==='siswa')return '<div class="card"><div class="row sb"><div class="grow"><b>Barcode absensi saya</b><div class="note">Tunjukkan ke guru untuk absensi kehadiran dan praktik.</div></div><button type="button" class="btn small primary" data-act="abme">Tampilkan</button></div></div>'+(Cloud.on?arSiswa():'<div class="note">Kehadiran mingguan tersedia saat aplikasi tersambung ke server.</div>');
 return _arVk.apply(this,arguments);
}}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.dataset&&t.dataset.ars&&t.value){ARS.m=arSenin(t.value);ARS.d=null;ARS.pesan='';render()}});
document.addEventListener('click',function(e){
 if(!(e.target.closest&&e.target.closest('[data-arslihat]')))return;
 var m=ARS.m,u=ARS.u;ARS.d=null;ARS.pesan='Memuat…';render();
 ldCall({action:'absen-saya',minggu:m}).then(function(r){if(ARS.m===m&&ARS.u===u){ARS.d=r.sesi;ARS.pesan='';render();if(window.AKSX)AKSX.muat(true).then(function(){render()})}})
  .catch(function(x){if(ARS.m===m&&ARS.u===u){ARS.pesan='Gagal memuat: '+x.message;render()}});
});

/* ---- arsip PKL: hanya di memori, digabung saat dibaca (tidak ikut sinkron) ---- */
var ARP={u:'',st:0,L:[],pesan:''};
function arpAkun(){var u=(S.user&&S.user.id)+'|'+actRole();if(ARP.u!==u)ARP={u:u,st:0,L:[],pesan:''}}
if(typeof pkList==='function'){var _arPl=pkList;pkList=function(k){
 var L=_arPl(k);if(k!=='absen'||!S.user)return L;arpAkun();
 var ada={};PK.D.absen.forEach(function(x){ada[x.id]=1});
 return L.concat(ARP.L.filter(function(x){return !ada[x.id]&&pkOk(x)&&(isStaff()||x.sid===S.user.id)}));
}}
if(typeof pkById==='function'){var _arPi=pkById;pkById=function(k,id){
 return _arPi(k,id)||(k==='absen'?ARP.L.filter(function(x){return x.id===id})[0]||null:null);
}}
function arpMuat(){
 arpAkun();if(!Cloud.on||!S.user||ARP.st)return;
 var X=ARP,hasil=[];X.st=1;
 (function ambil(mulai){return ldCall({action:'baca-arsip-pkl',mulai:mulai}).then(function(r){
  r.dokumen.forEach(function(d){var o=pkParse(d);o.arsip=true;hasil.push(o)});
  return r.lanjut!=null?ambil(r.lanjut):null;
 })})(0).then(function(){if(ARP===X){X.L=hasil;X.st=2;X.pesan='';render()}})
  .catch(function(e){if(ARP===X){X.st=3;X.pesan=e.message;render()}});
}
if(typeof viewPkl==='function'){var _arVp=viewPkl;viewPkl=function(){
 var h=_arVp.apply(this,arguments);if(!Cloud.on)return h;
 arpAkun();if(!ARP.st)setTimeout(arpMuat,0);
 var n=ARP.st===3?'<div class="note" role="status">'+(navigator.onLine===false||/failed to fetch|networkerror|load failed/i.test(ARP.pesan)?'Sedang tidak tersambung internet. Riwayat dan rekap lama mungkin belum lengkap.':'Arsip absen gagal dimuat, riwayat dan rekap bisa belum lengkap ('+esc(ARP.pesan)+')')+' <button type="button" class="btn small" data-arpsegar="1">Coba lagi</button></div>':
  ARP.st<2?'<div class="note" role="status">Memuat arsip absen dari Drive…</div>':'';
 return n+h;
}}
/* ekspor dan cetak ditahan selama arsip belum lengkap */
document.addEventListener('click',function(e){
 if(S.tab!=='pkl'||!Cloud.on||ARP.st===2)return;
 var b=e.target.closest&&e.target.closest('[data-act^="pkl-xls"],[data-act^="pkl-pdf"],[data-act^="pko"],[data-arxls="pkl"]');
 if(b){e.preventDefault();e.stopImmediatePropagation();toast('Tunggu arsip absen selesai dimuat, atau ketuk Coba lagi.')}
},true);
/* Hapus absen (admin) lewat server: selfie, dokumen Appwrite, dan salinan di arsip Drive. */
if(typeof pkDel==='function'){var _arPd=pkDel;pkDel=function(k,id){
 var sama=function(x){return x.id===id},a=k==='absen'&&(ARP.L.filter(sama)[0]||(Cloud.on&&PK.D.absen.filter(function(x){return sama(x)&&x.r})[0]));
 if(!a)return _arPd(k,id);
 toast('Menghapus data dan foto…');
 return ldCall({action:'hapus-dok-arsip',id:id,tanggal:a.tanggal,sekolah:schKode()}).then(function(){
  var beda=function(x){return x.id!==id};
  ARP.L=ARP.L.filter(beda);PK.D.absen=PK.D.absen.filter(beda);pkSaveLocal();toast('Data absen dihapus.');
 }).catch(function(e){toast('Hapus gagal: '+e.message)});
}}
function arpHapus(m,mulai,t){
 return ldCall({action:'hapus-arsip',jenis:'pkl',minggu:m,mulai:mulai,sekolah:ARP.sk}).then(function(r){
  var buang={};r.ids.forEach(function(i){buang[i]=1});
  PK.D.absen=PK.D.absen.filter(function(x){return !(buang[x.id]&&!x.d)});pkSaveLocal();
  arTambah(t,r);
  return r.lanjut!=null?arpHapus(m,r.lanjut,t):t;
 });
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-arpklhapus],[data-arpsegar]');if(!b)return;
 if(b.dataset.arpsegar){ARP.st=0;render();return}
 if(actRole()!=='admin')return;
 var m=b.dataset.arpklhapus;
 var sk=schKode(),sn=schNama();
 if(!sk)return toast('Pilih sekolah dulu.');
 if(!uiOk('arpkl'+sk+m,'Hapus absen PKL '+sn+' minggu '+m+' dari Appwrite?\nData tetap ada di arsip Drive. Penghapusan tidak bisa dibatalkan.',b,{ok:'Hapus',cancel:'Batal',danger:true}))return;
 b.disabled=true;ARP.st=0;arpMuat();
 var X=ARP;X.sk=sk;
 new Promise(function(ok,no){var n=0;(function tunggu(){if(X.st===2)return ok();if(X.st===3||++n>120)return no(new Error('arsip belum terbaca, penghapusan dibatalkan.'));setTimeout(tunggu,500)})()})
  .then(function(){return arpHapus(m,0,{d:0,s:0,lewat:0,gagal:0})})
  .then(function(r){toast(arPesan(sn,'catatan',r));render()})
  .catch(function(x){toast('Hapus gagal: '+x.message)}).then(function(){b.disabled=false});
});
