/* hapus-nilai.js: Admin menghapus nilai yang sudah masuk untuk SATU sekolah yang sedang dibuka (di server dan di perangkat ini).
   Menu: Administrasi > Hapus nilai. Hanya peran aktif Admin (can('hapus')); izin hapus juga dijaga server (label admin).
   Dokumen dianggap milik sekolah lewat sid siswa (atau nama+kelas untuk data lama). Yang sekolahnya tidak bisa dipastikan DILEWATI, tidak dihapus.
   Tidak ikut terhapus: akun, LKPD, bank soal, sesi ujian, observasi guru, dan berkas foto di Google Drive. */
var HN={sel:{hasil:false,lkpd:false,bukti:false,ujian:false},cnt:null,lewat:null,sek:'',hit:false,ket:'',busy:false,log:[],prog:''};
var HN_URUT=['hasil','lkpd','bukti','ujian'];
var HN_FLD={hasil:['sid','siswa','kelas'],lkpd:['sid','siswa','kelas'],lkpd_bukti:['sid'],soal_hasil:['sid','siswa','kelas'],soal_run:['sid']};
var HN_KOL={
 hasil:{nama:'Hasil penilaian',sub:'Rekap nilai, UKK, penilaian guru, dan latihan',cols:['hasil']},
 lkpd:{nama:'LKPD Praktik',sub:'Pengumpulan siswa dan nilai koreksi guru',cols:['lkpd']},
 bukti:{nama:'Foto bukti praktik',sub:'Foto LKPD dan UKK. Berkas di Drive tidak ikut terhapus',cols:['lkpd_bukti']},
 ujian:{nama:'Ujian CBT dan latihan Bank soal',sub:'Nilai dan sesi pengerjaan siswa',cols:['soal_hasil','soal_run']}
};
/* kata yang harus diketik memuat nama sekolah, supaya tidak salah sekolah */
function hnSek(){return (typeof schKode==='function'&&schKode())||''}
function hnFrasa(){var k=hnSek();return 'HAPUS '+(k&&SCH_LIST[k]?SCH_LIST[k].pendek.toUpperCase():'NILAI')}
function hnOk(){return HN.ket.trim().toUpperCase()===hnFrasa()&&HN_URUT.some(function(k){return HN.sel[k]})&&!HN.busy&&!!hnSek()}
/* sekolah pemilik satu dokumen: lewat sid siswa, atau nama+kelas bila tidak ambigu antar sekolah; '' = tidak pasti */
function hnMilik(d,m,n){
 if(d&&d.sid&&m[d.sid])return m[d.sid];
 if(d&&d.siswa){var s=n[String(d.siswa).trim().toLowerCase()+'|'+(d.kelas||'')];if(s&&s!=='?')return s}
 return '';
}
if(typeof ICO!=='undefined'&&!ICO.hapus)ICO.hapus='<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>';
if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('hapusnilai')<0)NAVTABS.push('hapusnilai');

function hnAdmin(){return !!S.user&&can('hapus')}
function hnTotal(){return HN_URUT.reduce(function(t,k){return HN.sel[k]&&HN.cnt&&HN.cnt[k]>0?t+HN.cnt[k]:t},0)}

/* Baca semua dokumen satu koleksi (hanya kolom penentu sekolah bila server mendukung). skip = koleksi belum ada */
async function hnBaca(col){
 var out=[],cur=null,guard=0,sel=!!(Appwrite.Query.select);
 for(;;){
  if(++guard>2000)break;
  var q=[Appwrite.Query.limit(100)];
  if(sel)q.push(Appwrite.Query.select(['$id'].concat(HN_FLD[col]||[])));
  if(cur)q.push(Appwrite.Query.cursorAfter(cur));
  var r;
  try{r=await Cloud.db.listDocuments(CFG.DB,col,q)}
  catch(e){
   var t=String((e&&e.message)||e);
   if(/not be found|not found|404/i.test(t)&&!/attribute/i.test(t))return {docs:out,skip:true};
   if(sel){sel=false;continue}
   throw e;
  }
  var d=r.documents||[];out=out.concat(d);
  if(d.length<100)break;
  cur=d[d.length-1].$id;
 }
 return {docs:out};
}

/* Pisahkan dokumen milik sekolah aktif dari yang bukan / tidak pasti */
function hnPilah(docs,k){
 var m=schPeta(),n=schPetaNama(),ada=[],lewat=0;
 docs.forEach(function(d){var s=hnMilik(d,m,n);if(s===k)ada.push(d.$id||d.id);else if(!s)lewat++});
 return {ada:ada,lewat:lewat};
}

/* Jumlah dokumen per jenis untuk sekolah aktif: dari server bila online, dari perangkat bila mode lokal */
async function hnHitung(){
 if(HN.hit)return;HN.hit=true;
 var k=hnSek(),c={},lw={};
 if(!k){HN.cnt=c;HN.lewat=lw;HN.sek='';render();return}
 HN.sek=k;
 if(!Cloud.on){
  var m=schPeta(),n=schPetaNama();
  var loc={hasil:S.results,lkpd:S.lkpd,bukti:S.lkpdBukti,ujian:[]};
  HN_URUT.forEach(function(j){var p=hnPilah((loc[j]||[]).map(function(d){return Object.assign({},d,{$id:d.id||d.$id||''})}),k);c[j]=p.ada.length;lw[j]=p.lewat});
 }else{
  for(var i=0;i<HN_URUT.length;i++){
   var kk=HN_URUT[i],tot=0,skip=0,ok=true;
   for(var j2=0;j2<HN_KOL[kk].cols.length;j2++){
    try{var r=await hnBaca(HN_KOL[kk].cols[j2]);var p2=hnPilah(r.docs,k);tot+=p2.ada.length;skip+=p2.lewat}
    catch(e){ok=false}
   }
   c[kk]=ok?tot:-1;lw[kk]=skip;
  }
 }
 if(HN.sek!==hnSek())return;
 HN.cnt=c;HN.lewat=lw;render();
}

/* Hapus daftar id di server: 5 sekaligus; yang gagal dihitung dan dilaporkan */
async function hnHapusId(col,ids,tick){
 var n=0,bad=0;
 for(var i=0;i<ids.length;i+=5){
  await Promise.all(ids.slice(i,i+5).map(function(id){return Cloud.db.deleteDocument(CFG.DB,col,id).then(function(){n++},function(e){if(e&&e.type==='document_not_found')n++;else bad++})}));
  if(tick)tick(n);
 }
 return {n:n,gagal:bad};
}

async function hnJalan(){
 if(!hnAdmin()||HN.busy)return;
 var pilih=HN_URUT.filter(function(k){return HN.sel[k]});
 if(!pilih.length){toast('Pilih minimal satu jenis data');return}
 if(HN.ket.trim().toUpperCase()!==hnFrasa()){toast('Ketik '+hnFrasa()+' untuk melanjutkan');return}
 if(Cloud.on&&navigator.onLine===false){toast('Offline: penghapusan butuh internet');return}
 var sek=hnSek();
 if(!sek||!SCH_LIST[sek]){toast('Pilih sekolah yang dikelola dulu');return}
 HN.busy=true;HN.log=[];HN.prog='';render();
 var gagalTotal=0;
 try{
  for(var i=0;i<pilih.length;i++){
   var k=pilih[i],ringkas=[];
   if(Cloud.on){
    for(var j=0;j<HN_KOL[k].cols.length;j++){
     var col=HN_KOL[k].cols[j];
     var rb=await hnBaca(col);
     if(rb.skip){ringkas.push(col+': koleksi belum ada');continue}
     var pl=hnPilah(rb.docs,sek);
     var r=await hnHapusId(col,pl.ada,function(n){var el=document.getElementById('hn-prog');if(el)el.textContent='Menghapus '+col+' ('+SCH_LIST[sek].pendek+'): '+n+' dari '+pl.ada.length+'…'});
     gagalTotal+=r.gagal;
     ringkas.push(col+': '+r.n+' terhapus'+(r.gagal?', '+r.gagal+' gagal':'')+(pl.lewat?', '+pl.lewat+' dilewati (sekolah tidak pasti)':''));
    }
   }else ringkas.push('perangkat ini');
   HN.log.push(HN_KOL[k].nama+' ('+ringkas.join('; ')+')');
  }
  /* bersihkan salinan di perangkat ini: hanya milik sekolah yang dihapus */
  var mm=schPeta(),nn=schPetaNama();
  var milik=function(d){return hnMilik(d,mm,nn)===sek};
  if(HN.sel.hasil)S.results=(S.results||[]).filter(function(d){return !milik(d)});
  if(HN.sel.lkpd){S.lkpd=(S.lkpd||[]).filter(function(d){return !milik(d)});if(!Cloud.on){try{localStorage.setItem('tbsm-lkpd-records',JSON.stringify(S.lkpd))}catch(e){}}}
  if(HN.sel.bukti){S.lkpdBukti=(S.lkpdBukti||[]).filter(function(d){return !milik(d)});if(typeof LK!=='undefined')LK.remote={};if(!Cloud.on){try{localStorage.setItem('tbsm-lkpd-bukti',JSON.stringify(S.lkpdBukti))}catch(e){}}}
  try{if(typeof persist==='function')persist();else if(typeof save==='function')save()}catch(e){}
  HN.cnt=null;HN.lewat=null;HN.hit=false;HN.ket='';
  HN_URUT.forEach(function(k){HN.sel[k]=false});
  toast(gagalTotal?'Selesai, '+gagalTotal+' dokumen gagal dihapus':'Nilai '+SCH_LIST[sek].pendek+' terpilih sudah dihapus');
 }catch(e){
  HN.log.push('Berhenti karena galat: '+String((e&&e.message)||e).slice(0,160));
 }
 HN.busy=false;render();
 /* Salinan lokal sudah dibersihkan di atas, jadi tidak perlu pembacaan penuh (yang ikut membaca ulang seluruh koleksi akun). Segarkan biasa (bertahap) saja. */
 try{if(Cloud.on&&typeof refreshData==='function')refreshData()}catch(e){}
}

function viewHapusNilai(){
 var sk=hnSek();
 /* sekolah dikelola berganti: hitung ulang dan kosongkan pilihan */
 if(!HN.busy&&HN.sek!==sk){HN.sek=sk;HN.cnt=null;HN.lewat=null;HN.hit=false;HN.ket='';HN_URUT.forEach(function(k){HN.sel[k]=false})}
 if(!sk){
  return '<div class="row sb"><h2>Hapus nilai</h2><span class="pill bad">Admin</span></div>'+
   '<section class="card"><p class="note">Pilih dulu sekolah yang dikelola. Hapus nilai hanya berlaku untuk satu sekolah yang sedang dibuka.</p>'+
   '<button type="button" class="btn" data-act="schswitch">Pilih sekolah</button></section>';
 }
 if(!HN.hit&&!HN.busy)setTimeout(hnHitung,0);
 var nama=SCH_LIST[sk].nama;
 var rows=HN_URUT.map(function(k){
  var c=HN.cnt?HN.cnt[k]:null,pill=c==null?'…':c<0?'tidak terbaca':c+' data';
  var lw=HN.lewat&&HN.lewat[k]>0?'<br><small class="note">'+HN.lewat[k]+' data tanpa sekolah pasti, tidak ikut dihapus</small>':'';
  return '<label class="card row sb" style="align-items:center;gap:12px;cursor:pointer"><span style="display:flex;gap:12px;align-items:center;min-width:0"><input type="checkbox" data-act="hn-cek" data-v="'+k+'"'+(HN.sel[k]?' checked':'')+(HN.busy?' disabled':'')+'><span style="min-width:0"><b>'+HN_KOL[k].nama+'</b><br><small class="note">'+HN_KOL[k].sub+'</small>'+lw+'</span></span><span class="pill">'+pill+'</span></label>';
 }).join('');
 var ok=hnOk();
 var log=HN.log.length?'<section class="card"><h3>Hasil</h3><ul class="plain">'+HN.log.map(function(l){return '<li>'+esc(l)+'</li>'}).join('')+'</ul></section>':'';
 return '<div class="row sb"><h2>Hapus nilai</h2><span class="pill bad">Admin</span></div>'+
  '<section class="card"><p class="note">Hanya menghapus nilai <b>'+esc(nama)+'</b>, di server dan di perangkat ini. Nilai sekolah lain tidak disentuh. <b>Tidak bisa dibatalkan.</b> Akun, LKPD, bank soal, sesi ujian, dan observasi guru tidak ikut terhapus. Perangkat lain perlu menekan Segarkan.</p>'+
  '<div class="row"><button type="button" class="btn small" data-act="xlsrekap">Unduh Excel rekap dulu</button></div></section>'+
  rows+
  '<section class="card"><label for="hn-ket"><b>Ketik '+hnFrasa()+' untuk melanjutkan</b></label><input id="hn-ket" type="text" autocomplete="off" autocapitalize="characters" value="'+esc(HN.ket)+'"'+(HN.busy?' disabled':'')+' style="margin:8px 0">'+
  '<button type="button" id="hn-go" class="btn danger" data-act="hn-go"'+(ok?'':' disabled')+'>'+(HN.busy?'Menghapus…':'Hapus nilai '+esc(SCH_LIST[sk].pendek))+'</button>'+
  '<p id="hn-prog" class="note" aria-live="polite">'+esc(HN.prog)+'</p></section>'+log;
}

var _viewKatHn=viewKatalog;
viewKatalog=function(){
 if(S.tab==='hapusnilai'&&hnAdmin())return viewHapusNilai();
 return _viewKatHn.apply(this,arguments);
};
var _renderHn=render;
render=function(){
 _renderHn.apply(this,arguments);
 try{
  if(!S.user||!hnAdmin())return;
  var sb=document.querySelector('.sbody');if(!sb||sb.querySelector('[data-v="hapusnilai"]'))return;
  var cur=V.mode==='list'?S.tab:'';
  sb.insertAdjacentHTML('beforeend','<button type="button" class="srow" data-act="menu" data-v="hapusnilai"'+(cur==='hapusnilai'?' aria-current="page"':'')+'><span class="ico">'+svg(ICO.hapus,22)+'</span><span class="st"><b>Hapus nilai</b><small>Hapus nilai sekolah yang sedang dibuka</small></span>'+svg(ICO.chev,18)+'</button>');
 }catch(e){}
};
document.addEventListener('change',function(e){
 var c=e.target.closest&&e.target.closest('[data-act="hn-cek"]');if(!c||HN.busy)return;
 HN.sel[c.dataset.v]=!!c.checked;render();
});
document.addEventListener('input',function(e){
 if(!e.target||e.target.id!=='hn-ket')return;
 HN.ket=e.target.value;
 var go=document.getElementById('hn-go');
 if(go)go.disabled=!hnOk();
});
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act="hn-go"]');if(!b)return;
 hnJalan();
});
/* keluar dari halaman ini: reset isian agar tidak terbawa */
document.addEventListener('click',function(e){
 var m=e.target.closest&&e.target.closest('[data-act="menu"],[data-act="tab"]');
 if(m&&m.dataset.v!=='hapusnilai'&&!HN.busy){HN.ket='';HN.log=[];HN.hit=false;HN.cnt=null;HN.lewat=null;HN_URUT.forEach(function(k){HN.sel[k]=false})}
});
