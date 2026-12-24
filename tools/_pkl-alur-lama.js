// salinan JS lama (v68)
async function pkKirim(k,o){
 var col=PKC[k];
 try{
  if(k==='absen'||k==='jurnal'||k==='absenkelas')await pkUploadFoto(o);
  /* siswa mengubah jurnal dari salinan lama (juga dari antrean offline): catatan guru di server dipertahankan */
  if(k==='jurnal'&&o.r&&!isStaff()){var s=pkParse(await pkRepoAmbil(col,o.id));PklInti.pertahankanCatatan(o,s)}
  var data=pkPack(k,o);
  var kirim=function(){return pkRepoBaru(col,o.id,data)};
  if(!o.r){
   try{await kirim()}
   catch(e){
    if(e&&e.code===409){
     /* absen selfie kelas (k_...) dan absen PKL (p_...) memakai ID tetap per siswa+tanggal+jenis (<k|p>_YYYYMMDD<m|p|i|s><sid>): 409 berarti sudah ada catatan jenis itu.
        Yang di server dipertahankan, salinan lokal dibuang (tidak menimpa jam dan foto yang sudah tercatat). o.dup memberi tahu pemanggil. */
     if(PklInti.antrean.idAbsenTetap(k,o.id)){o.dup=1;var aa=PK.D[k],ii=aa.indexOf(o);if(ii>-1)aa.splice(ii,1);pkSaveLocal();return true}
     await pkRepoTimpa(col,o.id,data);
    }else throw e}
   o.r=1;
  }else await pkRepoUbah(col,o.id,data);
  o.d=0;delete o.err;pkSaveLocal();return true;
 }catch(e){o.err=(e&&e.message)||'gagal';pkSaveLocal();return false}
}
async function pkFlush(){
 for(var k in PK.D){var L=PK.D[k].slice();for(var i=0;i<L.length;i++){var o=L[i];if(pkBukanMilik(o))continue;if(!o.r||o.d)await pkRemote(k,o)}}
}
function pkRemote(k,o){
 if(!Cloud.on||!Cloud.db)return Promise.resolve(true);
 return PklInti.antrean.sekali(k,o,function(){return pkKirim(k,o)});
}
function pkPut(k,o){
 o.ts=Date.now();o.sekolah=o.sekolah||(typeof schKode==='function'?schKode():'')||'';o.d=1;
 /* catatan baru yang belum terkirim ditandai milik akun yang membuatnya (pm): akun lain di HP yang sama tidak boleh mengirimnya */
 if(!o.r&&!o.pm&&S.user&&S.user.id)o.pm=String(S.user.id);
 var a=PK.D[k],i=a.findIndex(function(x){return x.id===o.id});if(i<0)a.push(o);else a[i]=o;
 pkSaveLocal();
 if(!Cloud.on){o.r=1;o.d=0;pkSaveLocal();return Promise.resolve(true)}
 return pkRemote(k,o);
}
function pkGps(){
 PK.gps=null;
 if(!navigator.geolocation){PK.gpsMsg='Perangkat tidak mendukung lokasi.';return}
 PK.gpsMsg='Mengambil lokasi…';
 navigator.geolocation.getCurrentPosition(function(p){
  PK.gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy),t:Date.now()};PK.gpsMsg='';if(S.tab==='pkl'&&PK.mode==='absen')render();
 },function(){PK.gpsMsg='Lokasi tidak tersedia. Aktifkan izin lokasi agar kehadiran tercatat di tempat PKL.';if(S.tab==='pkl'&&PK.mode==='absen')render()},{enableHighAccuracy:true,timeout:12000,maximumAge:30000});
}
function pkGpsSegar(cb){
 if(!navigator.geolocation){PK.gps=null;return cb()}
 PK.gpsMsg='Memeriksa lokasi…';render();
 navigator.geolocation.getCurrentPosition(function(p){PK.gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy),t:Date.now()};PK.gpsMsg='';cb()},
  function(){PK.gps=null;PK.gpsMsg='Lokasi tidak tersedia. Aktifkan izin lokasi agar kehadiran tercatat di tempat PKL.';cb()},{enableHighAccuracy:true,timeout:12000,maximumAge:0});
}
function pkCompress(file,cb,cap){
 var img=new Image(),url=URL.createObjectURL(file);
 img.onerror=function(){URL.revokeObjectURL(url);cb(null)};
 img.onload=function(){
  var side=480,out=null,now=new Date(),cap2=cap||(pkToday()+' '+pkJam());
  for(var t=0;t<4&&!out;t++){
   var k=Math.min(1,side/Math.max(img.width,img.height)),c=document.createElement('canvas');
   c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));
   var g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
   g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,c.height-22,c.width,22);g.fillStyle='#fff';g.font='13px sans-serif';g.fillText(cap2,8,c.height-7);
   for(var q=.7;q>=.4;q-=.1){var u=c.toDataURL('image/jpeg',q);if(u.length<=PKFOTO){out=u;break}}
   side=Math.round(side*.75);
  }
  URL.revokeObjectURL(url);cb(out);
 };
 img.src=url;
}
function pkAbsenBuka(){
 var me=S.user.id,t=pkToday(),K=pkAbsenKunci(me),A=pkList('absen').filter(function(x){return x.sid===me&&x.tanggal===t}),has=function(tp){return A.some(function(x){return x.tipe===tp})};
 if(K.mulai){toast(K.mulai);return}
 var buka=pkAbsenTerbuka(K);if(!buka.length){toast('Absen hari ini sudah lengkap.');return}
 var pref=pkMasukMalam(me)||(has('masuk')&&!has('pulang'))?'pulang':'masuk',tipe=K[pref]?buka[0]:pref;
 PK.mode='absen';PK.msg='';PK.absenSesi=(PK.absenSesi||0)+1;PK.f={tipe:tipe,cat:'',foto:''};pkGps();render();
}
