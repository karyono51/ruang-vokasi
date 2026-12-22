/* arsip-semester.js: Admin mengarsipkan data lama SATU sekolah yang sedang dibuka, supaya koleksi aktif di Appwrite tetap kecil
   (Appwrite menghitung tiap dokumen yang dibaca; makin sedikit dokumen aktif, makin hemat pembacaan penuh berkala).
   Menu: Sistem dan acuan > Arsip semester. Hanya peran aktif Admin (can('hapus')).
   Alur: pilih tanggal batas -> unduh arsip (JSON utuh + Excel ringkas) -> hapus dari server -> bila perlu Pulihkan dari berkas JSON.
   Yang diarsipkan: hasil penilaian (menurut ts) dan observasi/absensi guru (menurut tanggal) yang LEBIH LAMA dari tanggal batas.
   Dokumen yang sekolahnya tidak bisa dipastikan, atau yang belum terkirim ke server, DILEWATI. Tidak menyentuh akun, LKPD, bank soal, atau sesi ujian.
   Tidak ada pembacaan server tambahan: memakai data yang sudah dimuat di perangkat admin. Hapus di server memakai hnHapusId (hapus-nilai.js). */
var AS={cut:'',pilih:{hasil:true,observasi:true},ket:'',busy:false,log:[],sig:'',sek:'',msg:''};
var AS_FORMAT='tbsm-arsip-v1';
if(typeof ICO!=='undefined'&&!ICO.arsip)ICO.arsip='<path d="M4 5h16v4H4zM6 9v10h12V9M10 13h4"/>';
if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('arsipsemester')<0)NAVTABS.push('arsipsemester');
if(typeof NAVPERM!=='undefined')NAVPERM.arsipsemester='hapus';

function asAdmin(){return !!S.user&&can('hapus')}
function asSek(){return (typeof schKode==='function'&&schKode())||''}
/* batas bawaan: awal semester berjalan (1 Juli untuk Juli-Desember, 1 Januari untuk Januari-Juni) */
function asBawaan(){var d=new Date(),y=d.getFullYear();return y+'-'+(d.getMonth()>=6?'07':'01')+'-01'}
function asFrasa(){var k=asSek();return 'ARSIP '+(k&&SCH_LIST[k]?SCH_LIST[k].pendek.toUpperCase():'SEMESTER')}
function asTs(c){var t=new Date(c+'T00:00:00').getTime();return isNaN(t)?0:t}
function asBersih(o){var x={};Object.keys(o).forEach(function(k){if(k!=='r'&&k!=='d'&&k[0]!=='$')x[k]=o[k]});return x}

/* dokumen yang memenuhi syarat arsip: sudah di server (r), tidak menunggu kirim (!d), lebih lama dari batas, dan milik sekolah aktif */
function asDaftar(){
 var out={hasil:[],observasi:[],lewat:{hasil:0,observasi:0}},sek=asSek(),cut=AS.cut;
 if(!sek||!cut||!asTs(cut))return out;
 var m=schPeta(),n=schPetaNama(),lim=asTs(cut);
 (S.results||[]).forEach(function(r){
  if(!r||!r.r||r.d||!(r.ts<lim))return;
  var s=typeof hnMilik==='function'?hnMilik(r,m,n):(r.sid&&m[r.sid])||'';
  if(s===sek)out.hasil.push(r);else if(!s)out.lewat.hasil++;
 });
 (S.observasi||[]).forEach(function(r){
  if(!r||!r.r||r.d)return;
  var tg=String(r.tanggal||'')||(r.ts?ymd(r.ts):'');
  if(!tg||!(tg<cut))return;
  var s=r.guruId&&m[r.guruId];
  if(s===sek)out.observasi.push(r);else if(!s)out.lewat.observasi++;
 });
 return out;
}
function asTanda(L){return AS.sek+'|'+AS.cut+'|'+(AS.pilih.hasil?L.hasil.length:0)+'|'+(AS.pilih.observasi?L.observasi.length:0)}
function asTerpilih(L){return {hasil:AS.pilih.hasil?L.hasil:[],observasi:AS.pilih.observasi?L.observasi:[]}}
function asTotal(L){var t=asTerpilih(L);return t.hasil.length+t.observasi.length}

function asUnduhBerkas(nama,teks,tipe){
 var b=new Blob([teks],{type:tipe}),a=document.createElement('a');
 a.href=URL.createObjectURL(b);a.download=nama;document.body.appendChild(a);a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function asNamaBerkas(ext){var k=asSek();return 'arsip_'+(k&&SCH_LIST[k]?SCH_LIST[k].pendek.replace(/\s+/g,'-'):'sekolah')+'_sebelum_'+AS.cut+'.'+ext}

function asUnduhJson(){
 if(!asAdmin())return;var L=asDaftar(),t=asTerpilih(L),tot=t.hasil.length+t.observasi.length;
 if(!tot){toast('Tidak ada data untuk diarsipkan');return}
 var pk=SCH_LIST[asSek()];
 var isi={format:AS_FORMAT,sekolah:asSek(),namaSekolah:pk?pk.nama:'',sebelum:AS.cut,dibuat:new Date().toISOString(),
  jumlah:{hasil:t.hasil.length,observasi:t.observasi.length},hasil:t.hasil.map(asBersih),observasi:t.observasi.map(asBersih)};
 asUnduhBerkas(asNamaBerkas('json'),JSON.stringify(isi),'application/json');
 AS.sig=asTanda(L);AS.msg='Arsip JSON diunduh ('+tot+' dokumen). Periksa dulu bahwa berkas ada di perangkat sebelum menghapus.';render();
}
function asUnduhXls(){
 if(!asAdmin())return;if(typeof XLSX==='undefined'){toast('Pustaka Excel belum termuat');return}
 var L=asDaftar(),t=asTerpilih(L);
 var wb=XLSX.utils.book_new();
 var wh=t.hasil.map(function(r){return {Tanggal:ymd(r.ts),Siswa:r.siswa||'',Kelas:r.kelas||'',Jenis:r.tipe||'',Modul:r.jobId||'',Nilai:r.score,Kompeten:r.kompeten?'Ya':'Tidak',Catatan:r.catatan||''}});
 var wo=t.observasi.map(function(r){return {Tanggal:r.tanggal||ymd(r.ts),Jenis:r.tipe||'',Guru:r.guru||'',Mapel:r.mapel||'',Kelas:r.kelas||'',Skor:r.skor,Kategori:r.kategori||'',Pengamat:r.pengamat||''}});
 XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(wh.length?wh:[{Info:'Tidak ada data'}]),'Hasil');
 XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(wo.length?wo:[{Info:'Tidak ada data'}]),'Observasi');
 XLSX.writeFile(wb,asNamaBerkas('xlsx'));
}

function asOk(L){return !AS.busy&&asAdmin()&&!!asSek()&&asTotal(L)>0&&AS.sig===asTanda(L)&&AS.ket.trim().toUpperCase()===asFrasa()}

async function asHapus(){
 if(!asAdmin()||AS.busy)return;
 var L=asDaftar();
 if(!asOk(L)){toast('Unduh arsip JSON dan ketik '+asFrasa()+' dulu');return}
 if(Cloud.on&&navigator.onLine===false){toast('Offline: penghapusan butuh internet');return}
 var t=asTerpilih(L),ids={hasil:t.hasil.map(function(r){return r.id}),observasi:t.observasi.map(function(r){return r.id})};
 AS.busy=true;AS.log=[];render();var gagal=0;
 try{
  var jobs=[['hasil','Hasil penilaian'],['observasi','Observasi dan absensi']];
  for(var i=0;i<jobs.length;i++){
   var k=jobs[i][0],daftar=ids[k];if(!daftar.length)continue;
   var hit={};
   if(Cloud.on){
    var r=await hnHapusId(k,daftar,function(n){var el=document.getElementById('as-prog');if(el)el.textContent='Menghapus '+k+': '+n+' dari '+daftar.length+'…'});
    gagal+=r.gagal;AS.log.push(jobs[i][1]+': '+r.n+' terhapus di server'+(r.gagal?', '+r.gagal+' gagal':''));
    /* bila ada yang gagal, salinan lokal dibiarkan; Segarkan akan merapikannya */
    if(r.gagal)continue;
   }else AS.log.push(jobs[i][1]+': '+daftar.length+' dihapus dari perangkat ini');
   daftar.forEach(function(id){hit[id]=1});
   if(k==='hasil')S.results=(S.results||[]).filter(function(o){return !hit[o.id]});
   else S.observasi=(S.observasi||[]).filter(function(o){return !hit[o.id]});
  }
  try{if(typeof persist==='function')persist();else if(typeof save==='function')save()}catch(e){}
  AS.ket='';AS.sig='';
  toast(gagal?'Selesai, '+gagal+' dokumen gagal dihapus':'Arsip selesai: data lama sudah dihapus dari server');
 }catch(e){AS.log.push('Berhenti karena galat: '+String((e&&e.message)||e).slice(0,160))}
 AS.busy=false;render();
 try{if(Cloud.on&&typeof refreshData==='function')refreshData()}catch(e){}
}

/* Pulihkan: dokumen dari berkas JSON ditambahkan lagi sebagai data baru (belum terkirim), lalu dikirim lewat jalur sinkron biasa. Id yang sudah ada dilewati. */
async function asPulihkan(file){
 if(!asAdmin()||!file||AS.busy)return;
 try{
  var j=JSON.parse(await file.text());
  if(!j||j.format!==AS_FORMAT||!Array.isArray(j.hasil)||!Array.isArray(j.observasi)){toast('Berkas bukan arsip Ruang Vokasi');return}
  if(j.sekolah!==asSek()){toast('Arsip ini milik '+(j.namaSekolah||j.sekolah||'sekolah lain')+'. Buka sekolah yang sama dulu.');return}
  var ada={};(S.results||[]).forEach(function(o){ada['h'+o.id]=1});(S.observasi||[]).forEach(function(o){ada['o'+o.id]=1});
  var nh=0,no=0;
  j.hasil.forEach(function(o){if(o&&o.id&&!ada['h'+o.id]){delete o.r;delete o.d;(S.results||(S.results=[])).push(o);nh++}});
  j.observasi.forEach(function(o){if(o&&o.id&&!ada['o'+o.id]){delete o.r;delete o.d;(S.observasi||(S.observasi=[])).push(o);no++}});
  if(typeof persist==='function')persist();
  AS.msg='Dipulihkan: '+nh+' hasil dan '+no+' observasi/absensi dikirim kembali ke server.';
  toast('Arsip dipulihkan');
 }catch(e){toast('Berkas arsip tidak terbaca: '+String((e&&e.message)||e).slice(0,80))}
 render();
}

function viewArsipSemester(){
 var sk=asSek();
 if(!AS.cut)AS.cut=asBawaan();
 if(AS.sek!==sk){AS.sek=sk;AS.sig='';AS.ket='';AS.log=[];AS.msg=''}
 var hd='<div class="row sb"><h2>Arsip semester</h2><span class="pill bad">Admin</span></div>';
 if(!sk)return hd+'<section class="card"><p class="note">Pilih dulu sekolah yang dikelola. Arsip hanya berlaku untuk satu sekolah yang sedang dibuka.</p><button type="button" class="btn" data-act="schswitch">Pilih sekolah</button></section>';
 var L=asDaftar(),t=asTerpilih(L),tot=asTotal(L),ok=asOk(L),udah=AS.sig===asTanda(L)&&tot>0,nama=SCH_LIST[sk].nama;
 var cb=function(k,lab,sub,n,lw){return '<label class="card row sb" style="align-items:center;gap:12px;cursor:pointer"><span style="display:flex;gap:12px;align-items:center;min-width:0"><input type="checkbox" data-act="as-cek" data-v="'+k+'"'+(AS.pilih[k]?' checked':'')+(AS.busy?' disabled':'')+'><span style="min-width:0"><b>'+lab+'</b><br><small class="note">'+sub+'</small>'+(lw?'<br><small class="note">'+lw+' data tanpa sekolah pasti, dilewati</small>':'')+'</span></span><span class="pill">'+n+' data</span></label>'};
 var log=AS.log.length?'<section class="card"><h3>Hasil</h3><ul class="plain">'+AS.log.map(function(l){return '<li>'+esc(l)+'</li>'}).join('')+'</ul></section>':'';
 return hd+
  '<section class="card"><p class="note">Mengarsipkan data <b>'+esc(nama)+'</b> yang lebih lama dari tanggal batas: unduh dulu, baru hapus dari server. Koleksi aktif jadi lebih kecil sehingga pembacaan penuh berkala lebih hemat. Akun, LKPD, bank soal, dan sesi ujian tidak ikut. <b>Penghapusan tidak bisa dibatalkan</b>, tetapi arsip JSON bisa dipulihkan di bawah.</p>'+
  '<label for="as-cut"><b>Arsipkan data sebelum tanggal</b></label><input id="as-cut" type="date" value="'+esc(AS.cut)+'" max="'+ymd(Date.now())+'"'+(AS.busy?' disabled':'')+' style="margin:8px 0"></section>'+
  cb('hasil','Hasil penilaian','Rekap nilai, UKK, penilaian guru, dan latihan (menurut tanggal masuk)',L.hasil.length,L.lewat.hasil)+
  cb('observasi','Observasi dan absensi guru','Menurut tanggal kegiatan',L.observasi.length,L.lewat.observasi)+
  '<section class="card"><b>Langkah 1. Unduh arsip</b><div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><button type="button" class="btn primary" data-act="as-json"'+(tot&&!AS.busy?'':' disabled')+'>Unduh arsip (JSON)</button><button type="button" class="btn" data-act="as-xls"'+(tot&&!AS.busy?'':' disabled')+'>Excel ringkas</button></div>'+
  '<p class="note" aria-live="polite">'+(udah?'Arsip untuk pilihan ini sudah diunduh.':'Belum diunduh untuk pilihan ini.')+(AS.msg?' '+esc(AS.msg):'')+'</p></section>'+
  '<section class="card"><label for="as-ket"><b>Langkah 2. Ketik '+asFrasa()+' untuk menghapus</b></label><input id="as-ket" type="text" autocomplete="off" autocapitalize="characters" value="'+esc(AS.ket)+'"'+(AS.busy?' disabled':'')+' style="margin:8px 0">'+
  '<button type="button" id="as-go" class="btn danger" data-act="as-go"'+(ok?'':' disabled')+'>'+(AS.busy?'Menghapus…':'Hapus '+tot+' data dari server')+'</button><p id="as-prog" class="note" aria-live="polite"></p></section>'+
  '<section class="card"><b>Pulihkan dari arsip</b><p class="note">Pilih berkas JSON arsip sekolah ini. Data yang id-nya sudah ada dilewati.</p><input id="as-file" type="file" aria-label="Berkas arsip JSON" accept=".json,application/json"'+(AS.busy?' disabled':'')+'></section>'+log;
}

var _viewKatAs=viewKatalog;
viewKatalog=function(){
 if(S.tab==='arsipsemester'&&asAdmin())return viewArsipSemester();
 return _viewKatAs.apply(this,arguments);
};
var _renderAs=render;
render=function(){
 _renderAs.apply(this,arguments);
 try{
  if(!S.user||!asAdmin())return;
  var sb=document.querySelector('.sbody');if(!sb||sb.querySelector('[data-v="arsipsemester"]'))return;
  var cur=V.mode==='list'?S.tab:'';
  sb.insertAdjacentHTML('beforeend','<button type="button" class="srow" data-act="menu" data-v="arsipsemester"'+(cur==='arsipsemester'?' aria-current="page"':'')+'><span class="ico">'+svg(ICO.arsip,22)+'</span><span class="st"><b>Arsip semester</b><small>Arsipkan data lama lalu bersihkan server</small></span>'+svg(ICO.chev,18)+'</button>');
 }catch(e){}
};
document.addEventListener('change',function(e){
 var c=e.target.closest&&e.target.closest('[data-act="as-cek"]');
 if(c&&!AS.busy){AS.pilih[c.dataset.v]=!!c.checked;render();return}
 if(e.target&&e.target.id==='as-cut'&&!AS.busy){var v=e.target.value;if(v&&v<=ymd(Date.now())){AS.cut=v;AS.sig='';AS.ket='';AS.msg='';render()}return}
 if(e.target&&e.target.id==='as-file'){var f=e.target.files&&e.target.files[0];e.target.value='';asPulihkan(f)}
});
document.addEventListener('input',function(e){
 if(!e.target||e.target.id!=='as-ket')return;
 AS.ket=e.target.value;var go=document.getElementById('as-go');if(go)go.disabled=!asOk(asDaftar());
});
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act="as-json"],[data-act="as-xls"],[data-act="as-go"]');
 if(b){var a=b.dataset.act;if(a==='as-json')asUnduhJson();else if(a==='as-xls')asUnduhXls();else asHapus();return}
 var m=e.target.closest&&e.target.closest('[data-act="menu"],[data-act="tab"]');
 if(m&&m.dataset.v!=='arsipsemester'&&!AS.busy){AS.ket='';AS.log=[];AS.msg='';AS.sig=''}
});
