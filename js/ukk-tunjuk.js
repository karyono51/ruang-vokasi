/* ukk-tunjuk.js: penunjukan ujian UKK kelas XII oleh penguji, barcode UKK siswa, dan notifikasi di Beranda siswa (9 Des 2026).
   ALUR
   1. Admin menyalakan setelan "Barcode UKK pada akun siswa" (Tata Kelola UKK, atau panel Penunjukan di Observasi UKK). Siswa kelas XII lalu melihat kartu Barcode UKK di Beranda.
   2. Penguji (eksternal/internal) atau admin membuka Observasi UKK, lalu: (a) memindai barcode siswa, memilih unit, dan langsung masuk ke lembar observasi unit itu;
      atau (b) memilih siswa (urut nama) dan unit lalu mengetuk Tunjuk ujian. Penunjukan bisa dicabut.
   3. Di Beranda siswa muncul kartu "Kamu ditunjuk mengikuti Ujian UKK: [unit]" dengan tombol Mulai ujian. Siswa yang tidak ditunjuk tidak melihatnya
      dan unit Ujian kelas XII tetap terkunci baginya (ukkKunciUntuk di ukk-kelola.js). Kelas X dan XI tidak dibatasi.
   PENYIMPANAN (tanpa skema Appwrite baru)
   Dokumen kecil di koleksi soal_sesi (siswa membaca, guru/admin menulis) bertanda payload.jenis='ukktunjuk':
     - satu dokumen PER PENGUJI, id ukt_<id akun>, berisi daftar [id siswa, id unit, waktu]. Jumlah dokumen = jumlah penguji, bukan jumlah siswa,
       jadi pembacaan penuh sesi oleh ratusan siswa tidak membengkak. Entri lebih tua dari 14 hari dibuang saat dokumen ditulis (maks. 400 entri).
     - satu dokumen setelan per sekolah, id ukt_cfg_<kode sekolah>, berisi {bar:1} bila barcode UKK siswa dinyalakan.
   Dokumen ini disaring keluar dari daftar sesi ujian (hook bsLatPisah) dan disimpan di UKT.D (localStorage tbsm-ukt-<id akun>).
   Siswa membaca lewat alur baca sesi yang sudah ada; selama kartu barcode tampil di Beranda, ditambah pemeriksaan ringan tiap 15 detik
   (hanya dokumen yang berubah sejak $updatedAt terakhir, jadi tanpa perubahan = 0 dokumen terbaca).
   Penunjukan "terpakai" bila siswa sudah menyimpan hasil Penilaian unit itu setelah waktu penunjukan (atau tercatat di perangkat siswa);
   penguji bisa menunjuk lagi untuk pengulangan.
   BATAS: pembatasan dijalankan di aplikasi (klien), seperti kesempatan ujian dan prasyarat. Lihat docs-UKK-DITUNJUK.md. */
var UKT={D:[],since:'',key:'',busy:false,sync:0,tm:0,tmPoll:0,ui:{sis:'',unit:''},cam:null,pol:0};
var UKT_JENIS='ukktunjuk',UKT_KELAS='XII',UKT_MAX=400,UKT_UMUR=14*86400000,UKT_POLL=5000,UKT_MAXCHAR=19000;
(function(){var st=document.createElement('style');st.textContent=
'.obu-kri{display:grid;gap:6px;margin:0 0 12px}.obu-kri>b{font-size:13px;color:var(--muted,#51625a)}.obu-kri-g{display:grid;grid-template-columns:1fr 1fr;gap:6px}.obu-kri-c{display:flex;align-items:center;gap:8px;border:1px solid var(--line,#d5ddd8);border-radius:12px;padding:7px 9px;background:var(--surface,#fff);font-weight:600;font-size:13px;line-height:1.2}.obu-kri-c i{font-style:normal;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;color:#fff;font-size:12px;flex:none}.obu-kri-c small{display:block;font-weight:500;opacity:.75}.obu-kri-c.k1 i{background:#b3261e}.obu-kri-c.k2 i{background:#b26a00}.obu-kri-c.k3 i{background:#2e7d32}.obu-kri-c.k4 i{background:#0b6b3a}'+
'.obu-aksi{display:grid;gap:8px;margin:4px 0 10px}.obu-aksi .btn{width:100%;justify-content:center;padding:13px 15px;font-size:15px}.obu-rb1{margin:0 0 6px}'+
'#uktscan .btn,#abscan .btn{color:#10231a;background:#fff;border-color:#fff}#uktscan .filebtn{cursor:pointer}'+
'.ukt-card{display:grid;gap:10px}.ukt-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;border-top:1px solid var(--line,#d5ddd8);padding-top:8px}.ukt-row .grow{min-width:140px}'+
'.ukt-btns{display:flex;gap:6px;flex-wrap:wrap}.ukt-adm{display:grid;gap:6px;border:1px solid var(--line,#d5ddd8);border-radius:12px;padding:10px}'+
'.ukt-ov{position:fixed;inset:0;z-index:1050;display:flex;align-items:flex-end;justify-content:center;background:rgba(8,16,12,.55)}'+
'.ukt-sheet{width:min(520px,100%);max-height:86vh;overflow:auto;background:var(--surface,#fff);color:var(--ink,#111);border-radius:18px 18px 0 0;padding:16px;display:grid;gap:10px;box-shadow:0 -10px 36px rgba(0,0,0,.25)}'+
'.ukt-unit{display:grid;gap:2px;text-align:left;width:100%;min-height:56px;padding:10px 12px;border:1px solid var(--line,#d5ddd8);border-radius:12px;background:var(--surface,#fff);color:inherit;font:inherit;cursor:pointer}'+
'.ukt-unit:active,.ukt-unit:focus-visible{border-color:var(--accent,#0d6b3a);outline:2px solid var(--accent,#0d6b3a)}.ukt-who{display:grid;gap:2px}'+
'.ukt-notif{border-left:4px solid var(--accent,#0d6b3a);display:grid;gap:6px}.ukt-notif h3{margin:0;font-size:16px;line-height:1.35}'+
'.ukt-qr{display:grid;justify-items:center;gap:6px}.ukt-qr svg{border:1px solid var(--line,#d5ddd8);border-radius:12px;max-width:100%;height:auto}';
document.head.appendChild(st)})();

/* ---------- Dasar ---------- */
function uktNow(){try{return window.Jam&&Jam.now?Jam.now():Date.now()}catch(e){return Date.now()}}
function uktAman(s){return String(s==null?'':s).replace(/[^A-Za-z0-9_]/g,'_').slice(0,28)}
function uktUid(){return S&&S.user?S.user.id:''}
function uktIdDoc(){return 'ukt_'+uktAman(uktUid())}
function uktIdCfg(){var k='';try{k=typeof schKode==='function'?schKode():''}catch(e){}return 'ukt_cfg_'+(uktAman(k||'x').toLowerCase())}
function uktStaf(){try{return !!S.user&&can('observasi')&&!(typeof isLihat==='function'&&isLihat())}catch(e){return false}}
function uktAdmin(){try{return !!S.user&&can('hapus')&&uktStaf()}catch(e){return false}}
function uktTgl(ts){return new Date(+ts||0).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
/* Payload dokumen penunjukan, atau null bila bukan dokumen penunjukan. Dokumen mentah Appwrite dan dokumen yang sudah dibaca bsParse sama-sama punya payload teks. */
function uktPay(d){
 var p=null;
 try{p=d&&typeof d.payload==='string'?JSON.parse(d.payload||'{}'):(d&&d.payload&&typeof d.payload==='object'?d.payload:null)}catch(e){p=null}
 return p&&typeof p==='object'&&p.jenis===UKT_JENIS?p:null;
}
function uktEnt(a){
 var o=[];
 (Array.isArray(a)?a:[]).forEach(function(x){
  if(Array.isArray(x)&&typeof x[0]==='string'&&x[0]&&x[0].length<=64&&typeof x[1]==='string'&&x[1]&&x[1].length<=40&&isFinite(+x[2]))o.push([x[0],x[1],+x[2]]);
 });
 return o.slice(0,UKT_MAX);
}
function uktDok(d,p){return {id:String(d.id||d.$id),jn:p.jn==='cfg'?'cfg':'tj',ent:uktEnt(p.ent),pn:String(p.pn||'').slice(0,80),bar:p.bar?1:0,ts:+d.ts||0,r:1,d:0}}
function uktKunci(){return 'tbsm-ukt-'+uktUid()}
/* Muat salinan lokal untuk akun yang sedang masuk; ganti akun = mulai bersih. */
function uktSiap(){
 var k=uktKunci();if(UKT.key===k)return;
 UKT.key=k;UKT.D=[];UKT.since='';
 try{
  var j=JSON.parse(localStorage.getItem(k)||'null');
  if(j&&Array.isArray(j.d)){UKT.D=j.d.filter(function(x){return x&&x.id&&(x.jn==='tj'||x.jn==='cfg')}).map(function(x){return Object.assign({},x,{ent:uktEnt(x.ent)})});UKT.since=String(j.since||'')}
 }catch(e){}
}
function uktSimpanLokal(){try{localStorage.setItem(uktKunci(),JSON.stringify({d:UKT.D,since:UKT.since}))}catch(e){}}
function uktReset(){
 UKT.D=[];UKT.since='';UKT.key='';UKT.sync=0;
 try{Object.keys(localStorage).filter(function(k){return k.indexOf('tbsm-ukt-')===0}).forEach(function(k){localStorage.removeItem(k)})}catch(e){}
}
function uktPasang(x){var i=UKT.D.findIndex(function(y){return y.id===x.id});if(i<0)UKT.D.push(x);else UKT.D[i]=x}
/* Gabungkan dokumen soal_sesi (apa pun jenisnya; yang bukan penunjukan diabaikan). penuh = daftar lengkap dari server: yang hilang di server ikut hilang. */
function uktGabung(list,penuh){
 uktSiap();
 var baru=[];(list||[]).forEach(function(d){var p=uktPay(d);if(p)baru.push(uktDok(d,p))});
 if(penuh){
  var tahan=UKT.D.filter(function(x){return !x.r||x.d});
  UKT.D=baru;tahan.forEach(uktPasang);
 }else baru.forEach(function(x){var o=UKT.D.filter(function(y){return y.id===x.id})[0];if(!o||(o.r&&!o.d))uktPasang(x)});
 uktSimpanLokal();
}
/* Saring dokumen penunjukan keluar dari daftar sesi ujian (BS.D.sesi) tepat sebelum latihan dipisah. */
(function(){
 if(typeof bsLatPisah!=='function')return;
 var asli=bsLatPisah;
 bsLatPisah=function(full){
  try{
   var mv=(BS.D.sesi||[]).filter(function(x){return !!uktPay(x)});
   if(mv.length||full){BS.D.sesi=BS.D.sesi.filter(function(x){return !uktPay(x)});uktGabung(mv,!!full)}
  }catch(e){}
  return asli.apply(this,arguments);
 };
})();
(function(){
 if(typeof bsClear==='function'){var b0=bsClear;bsClear=function(){try{uktReset()}catch(e){}return b0.apply(this,arguments)}}
 if(typeof bersihSesi==='function'){var s0=bersihSesi;bersihSesi=function(){try{uktReset()}catch(e){}return s0.apply(this,arguments)}}
})();

/* ---------- Data: siapa ditunjuk ---------- */
function uktUnit(id){return typeof ukkJobBy==='function'?ukkJobBy(id):((typeof JOBS!=='undefined'?JOBS:[]).filter(function(j){return j.id===id})[0]||null)}
function uktSemua(){
 uktSiap();var out=[];
 UKT.D.forEach(function(d){if(d.jn!=='tj')return;d.ent.forEach(function(e){out.push({sid:e[0],unit:e[1],ts:e[2],doc:d})})});
 return out;
}
function uktBar(){uktSiap();var id=uktIdCfg(),d=UKT.D.filter(function(x){return x.id===id})[0];return !!(d&&d.bar)}
/* Entri terbaru untuk siswa dan unit (bila ada lebih dari satu karena penunjukan bersamaan, yang terbaru berlaku). */
function uktEntri(sid,unit){
 var best=null;
 uktSemua().forEach(function(e){if(e.sid===sid&&e.unit===unit&&(!best||e.ts>best.ts))best=e});
 return best;
}
/* Pelacak pemakaian di perangkat siswa (cadangan bila hasil belum terbaca dari server). */
function uktPakaiLokal(uid){try{return JSON.parse(localStorage.getItem('tbsm-ukt-pakai-'+uid)||'{}')||{}}catch(e){return {}}}
function uktTandaiPakai(uid,unit){
 var p=uktPakaiLokal(uid);
 uktSemua().forEach(function(e){if(e.sid===uid&&e.unit===unit)p[unit+'|'+e.ts]=1});
 try{localStorage.setItem('tbsm-ukt-pakai-'+uid,JSON.stringify(p))}catch(e){}
}
/* Terpakai: siswa sudah menyimpan Penilaian unit itu sesudah penunjukan. Waktu hasil memakai jam perangkat, penunjukan memakai jam server (Jam). */
function uktTerpakai(e){
 var off=uktNow()-Date.now();
 var ada=(S.results||[]).some(function(r){return r.sid===e.sid&&r.jobId===e.unit&&r.tipe==='Penilaian'&&(+r.ts||0)+off>=e.ts});
 return ada||!!uktPakaiLokal(e.sid)[e.unit+'|'+e.ts];
}
/* Entri yang masih berlaku (belum terpakai), atau null. */
function uktAktif(sid,unit){var e=uktEntri(sid,unit);return e&&!uktTerpakai(e)?e:null}
function uktSudah(sid,unit){var e=uktEntri(sid,unit);return !!(e&&uktTerpakai(e))}
/* Daftar ujian untuk siswa yang sedang masuk. */
function uktSaya(){
 var uid=uktUid();if(!uid)return [];
 var best={};
 uktSemua().forEach(function(e){if(e.sid===uid&&(!best[e.unit]||e.ts>best[e.unit].ts))best[e.unit]=e});
 return Object.keys(best).map(function(k){return best[k]}).filter(function(e){var j=uktUnit(e.unit);return j&&j.kelas===UKT_KELAS&&!uktTerpakai(e)}).sort(function(a,b){return a.ts-b.ts});
}
function uktUnitOk(j,sek){var s=typeof uoSekolahUnit==='function'?uoSekolahUnit(j.sekolah):String(j.sekolah||'').toUpperCase();return !s||!sek||s===String(sek).toUpperCase()}
/* Unit yang bisa ditunjuk: kelas XII, mode Ujian, tampil, sesuai sekolah siswa. */
function uktUnitList(sek){
 return (typeof JOBS!=='undefined'?JOBS:[]).filter(function(j){return j.ukk&&typeof ukkUjianTerbatas==='function'&&ukkUjianTerbatas(j)&&ukkTampil(j)&&uktUnitOk(j,sek)});
}
function uktLatihanXII(sek){
 return (typeof JOBS!=='undefined'?JOBS:[]).filter(function(j){return j.ukk&&j.kelas===UKT_KELAS&&ukkTampil(j)&&uktUnitOk(j,sek)&&!(j.cfg&&j.cfg.mode==='ujian')}).length;
}
function uktSek(sid){try{return typeof uoSek==='function'?uoSek(sid):String(schKode()||'')}catch(e){return ''}}
function uktNama(sid){var u=(S.users||[]).filter(function(x){return x.id===sid})[0];return u?u.nama:'Siswa'}

/* ---------- Tulis ---------- */
function uktPangkas(d){
 var t0=uktNow()-UKT_UMUR;
 d.ent=d.ent.filter(function(e){return e[2]>=t0}).sort(function(a,b){return a[2]-b[2]});
 if(d.ent.length>UKT_MAX)d.ent=d.ent.slice(d.ent.length-UKT_MAX);
 var pay=function(){return JSON.stringify({jenis:UKT_JENIS,jn:d.jn,ent:d.ent,pn:d.pn,bar:d.bar?1:0})};
 while(d.ent.length>1&&pay().length>UKT_MAXCHAR)d.ent.shift();
 return pay();
}
function uktData(d){
 var pay=uktPangkas(d);
 return {ts:Math.round(d.ts||uktNow()),judul:(d.jn==='cfg'?'Setelan barcode UKK':'UKK ditunjuk: '+(d.pn||'')).slice(0,160),kelas:UKT_KELAS,aktif:false,oleh:String((S.user&&S.user.username)||'').slice(0,64),payload:pay};
}
async function uktKirim(d){
 if(!Cloud.on){d.r=1;d.d=0;uktSimpanLokal();return true}
 var data=uktData(d),db=Cloud.db;
 try{
  if(!d.r){try{await db.createDocument(CFG.DB,'soal_sesi',d.id,data)}catch(e){if(e&&e.code===409)await db.updateDocument(CFG.DB,'soal_sesi',d.id,data);else throw e}}
  else{try{await db.updateDocument(CFG.DB,'soal_sesi',d.id,data)}catch(e){if(e&&e.code===404)await db.createDocument(CFG.DB,'soal_sesi',d.id,data);else throw e}}
  d.r=1;d.d=0;uktSimpanLokal();return true;
 }catch(e){
  d.d=1;uktSimpanLokal();
  toast('Gagal menyimpan ke server: '+((e&&e.message)||e));
  return false;
 }
}
/* Ubah satu dokumen: ambil versi terbaru dari server dulu (penguji lain atau admin mungkin sudah mengubahnya), terapkan fn, lalu kirim. */
async function uktUbah(id,fn,jn){
 uktSiap();
 if(Cloud.on&&navigator.onLine===false){toast('Butuh sambungan internet untuk mengubah penunjukan ujian.');return false}
 var d=UKT.D.filter(function(x){return x.id===id})[0];
 if(Cloud.on){
  try{
   var r=await Cloud.db.getDocument(CFG.DB,'soal_sesi',id),p=uktPay(r);
   if(p){var seg=uktDok({id:id,ts:r.ts},p);if(d){Object.assign(d,seg)}else{uktPasang(seg);d=seg}}
  }catch(e){
   if(!(e&&e.code===404)){toast('Tidak bisa membaca data penunjukan: '+((e&&e.message)||e));return false}
  }
 }
 if(!d){d={id:id,jn:jn==='cfg'?'cfg':'tj',ent:[],pn:'',bar:0,ts:0,r:0,d:1};uktPasang(d)}
 fn(d);
 if(d.jn==='tj')d.pn=String((S.user&&S.user.nama)||'').slice(0,80);
 d.ts=uktNow();
 return uktKirim(d);
}
function uktKeluarkan(sid,unit){return function(d){d.ent=d.ent.filter(function(e){return !(e[0]===sid&&e[1]===unit)})}}
/* Tunjuk siswa untuk unit (menggantikan penunjukan lama yang sama, jadi waktu penunjukan diperbarui). */
async function uktTunjuk(sid,unit){
 if(!uktStaf()){toast('Peran ini tidak bisa menunjuk ujian');return false}
 var u=(S.users||[]).filter(function(x){return x.id===sid})[0],j=uktUnit(unit);
 if(!u){toast('Siswa tidak ditemukan');return false}
 if(u.kelas!==UKT_KELAS){toast('Penunjukan ujian UKK hanya untuk siswa kelas XII');return false}
 if(!j||!j.ukk||!ukkUjianTerbatas(j)){toast('Unit ini bukan unit Ujian kelas XII');return false}
 uktSiap();
 var mine=uktIdDoc(),lain=[];
 UKT.D.forEach(function(d){if(d.jn==='tj'&&d.id!==mine&&d.ent.some(function(e){return e[0]===sid&&e[1]===unit}))lain.push(d.id)});
 for(var i=0;i<lain.length;i++){if(!(await uktUbah(lain[i],uktKeluarkan(sid,unit))))return false}
 var ts=uktNow();
 return uktUbah(mine,function(d){uktKeluarkan(sid,unit)(d);d.ent.push([sid,unit,ts])},'tj');
}
async function uktCabut(sid,unit){
 if(!uktStaf()){toast('Peran ini tidak bisa mencabut penunjukan');return false}
 uktSiap();
 var ids=[];UKT.D.forEach(function(d){if(d.jn==='tj'&&d.ent.some(function(e){return e[0]===sid&&e[1]===unit}))ids.push(d.id)});
 if(!ids.length)return true;
 for(var i=0;i<ids.length;i++){if(!(await uktUbah(ids[i],uktKeluarkan(sid,unit))))return false}
 return true;
}
async function uktSetBar(on){
 if(!uktAdmin()){toast('Hanya admin yang bisa mengubah setelan ini');return false}
 return uktUbah(uktIdCfg(),function(d){d.jn='cfg';d.bar=on?1:0},'cfg');
}

/* ---------- Baca ---------- */
function uktSinceAwal(){
 try{var st=JSON.parse(localStorage.getItem('tbsm.inc.sesi.'+uktUid())||'null');if(st&&st.since)return String(st.since)}catch(e){}
 return new Date(uktNow()-120000).toISOString();
}
/* penuh: baca semua dokumen soal_sesi (staf, saat membuka Observasi UKK). Selain itu hanya yang berubah sejak pembacaan terakhir. */
async function uktSegarkan(penuh){
 if(!Cloud.on||!S.user||UKT.busy||navigator.onLine===false)return false;
 uktSiap();UKT.busy=true;
 try{
  var Q=Appwrite.Query,ex=[];
  if(!penuh){
   if(!UKT.since)UKT.since=uktSinceAwal();
   var t=Date.parse(UKT.since);ex.push(Q.greaterThan('$updatedAt',new Date((isNaN(t)?uktNow()-120000:t)-15000).toISOString()));
  }
  var docs=await Cloud._listRaw('soal_sesi',ex),mx=UKT.since||'';
  docs.forEach(function(d){if(d.$updatedAt&&d.$updatedAt>mx)mx=d.$updatedAt});
  if(penuh&&!mx)mx=new Date(uktNow()-60000).toISOString();
  var ttd=uktTanda();
  uktGabung(docs.map(function(d){return {id:d.$id,ts:d.ts,payload:d.payload}}),!!penuh);
  UKT.since=mx;uktSimpanLokal();UKT.sync=Date.now();
  return uktTanda()!==ttd;
 }catch(e){return false}
 finally{UKT.busy=false}
}
function uktTanda(){return JSON.stringify(UKT.D.map(function(d){return [d.id,d.ts,d.bar,d.ent.length]}))}

/* ---------- Barcode UKK siswa ---------- */
function uktCek(id){var s='tbsm-ukk:'+id,h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36).slice(-4)}
function uktIsi(u){return 'UKK|'+u.id+'|'+uktCek(u.id)}
/* Penguji menerima barcode UKK maupun barcode absensi siswa (keduanya memuat id akun yang sama). */
function uktUrai(t){
 var p=String(t||'').trim().split('|');
 if(p.length===3&&p[0]==='UKK'&&p[1]&&uktCek(p[1])===p[2])return p[1];
 return typeof abUrai==='function'?abUrai(t):null;
}
var UKT_QR={};
function uktQrSvg(u){
 var isi=uktIsi(u);
 if(!UKT_QR[isi]){try{UKT_QR[isi]=QR.svg(isi,{px:200,label:'Barcode UKK '+(u.nama||'')})}catch(e){UKT_QR[isi]=''}}
 return UKT_QR[isi];
}

/* ---------- Tampilan staf: Observasi UKK ---------- */
function uktTagKartu(j){
 if(!j||!ukkUjianTerbatas(j))return '';
 var n=uktSemua().filter(function(e){return e.unit===j.id&&!uktTerpakai(e)}).length;
 return '<span class="pill '+(n?'plain':'warn')+'">'+(n?n+' siswa ditunjuk':'Belum ada siswa ditunjuk')+'</span>';
}
function uktCatatanUnit(j){
 return '<p class="note">'+(j&&j.kelas===UKT_KELAS?'Unit kelas XII mode Ujian hanya bisa dikerjakan siswa yang ditunjuk penguji. Penunjukan dibuat di Observasi UKK (Tunjuk ujian atau pindai barcode siswa).':'Kelas '+esc(j?j.kelas:'')+': ujian terbuka untuk semua siswa kelas ini. Penunjukan penguji hanya berlaku untuk kelas XII.')+'</p>';
}
function uktSwitchBar(){
 var on=uktBar();
 return '<div class="ukt-adm"><div><b>Barcode UKK pada akun siswa</b><div class="note">Bila aktif, siswa kelas XII melihat kartu Barcode UKK di Beranda. Penguji memindainya untuk menunjuk unit ujian.</div></div>'+
  '<div class="seg" role="group" aria-label="Barcode UKK pada akun siswa"><button type="button" data-act="ukt-bar" data-v="0" aria-pressed="'+(!on)+'">Nonaktif</button><button type="button" data-act="ukt-bar" data-v="1" aria-pressed="'+on+'">Aktif</button></div></div>';
}
function uktAdminBar(){return uktAdmin()?uktSwitchBar():''}
function uktTombolAtas(){
 if(!uktStaf())return '';
 return '<button type="button" class="btn primary" data-act="ukt-scan" aria-label="Pindai barcode siswa untuk menunjuk ujian">Pindai barcode</button>';
}
function uktTombolForm(){
 if(!uktStaf()||typeof obuGanda!=='function'||!obuGanda())return '';
 return '<div class="row"><button type="button" class="btn small" data-act="ukt-scan">Pindai barcode siswa (slot kosong)</button></div>';
}
function uktSiswaRombel(){
 var L=[];
 try{if(typeof abSiswa==='function'&&OU.rb)L=abSiswa(OU.rb)}catch(e){L=[]}
 if(!L.length&&!OU.rb){try{L=obsOrang('siswa')}catch(e){L=[]}}
 return L.filter(function(u){return u.kelas===UKT_KELAS}).sort(function(a,b){return String(a.nama||'').localeCompare(String(b.nama||''),'id')});
}
function uktMuatStaf(){
 if(!Cloud.on||UKT.busy)return;
 var perlu=!UKT.sync||Date.now()-UKT.sync>90000;
 if(!perlu)return;
 UKT.sync=Date.now();
 var penuh=!UKT.pernah;UKT.pernah=true;
 uktSegarkan(penuh).then(function(beda){if(beda&&S.tab==='observasi-ukk'&&OU.mode==='list'&&!document.querySelector('.ui-ov,.ukt-ov'))render()});
}
function uktPanel(rbOp,rbHtml){
 if(!uktStaf())return '';
 rbHtml=rbHtml||'';
 uktSiap();uktMuatStaf();
 var tk=typeof obuTingkat==='function'&&rbOp?obuTingkat(rbOp):'';
 var head='<div class="row sb"><div><b>Penunjukan ujian UKK</b><div class="note">Siswa yang ditunjuk melihat tombol Mulai ujian di Berandanya.</div></div><button type="button" class="btn small" data-act="ukt-segar">Segarkan</button></div>'+rbHtml;
 if(!rbOp)return '<section class="card ukt-card">'+head+'<p class="note">Pilih rombel / kelas untuk menunjuk siswa dan membuat observasi.</p></section>';
 if(tk&&tk!==UKT_KELAS)return '<section class="card ukt-card">'+head+'<p class="note">Rombel ini kelas '+esc(tk)+'. Penunjukan ujian hanya untuk kelas XII; ujian kelas X dan XI terbuka untuk semua siswanya.</p></section>';
 var sis=uktSiswaRombel(),sek=sis.length?uktSek(sis[0].id):String(schKode()||''),units=uktUnitList(sek),lat=uktLatihanXII(sek);
 if(UKT.ui.sis&&!sis.some(function(u){return u.id===UKT.ui.sis}))UKT.ui.sis='';
 if(UKT.ui.unit&&!units.some(function(j){return j.id===UKT.ui.unit}))UKT.ui.unit='';
 if(!UKT.ui.unit&&units.length===1)UKT.ui.unit=units[0].id;
 var ids={};sis.forEach(function(u){ids[u.id]=u});
 var so='<option value="">'+(sis.length?'Pilih siswa (urut nama)':'Belum ada siswa kelas XII di rombel ini')+'</option>'+sis.map(function(u){return '<option value="'+esc(u.id)+'"'+(UKT.ui.sis===u.id?' selected':'')+'>'+esc(u.nama||'-')+'</option>'}).join('');
 var uo='<option value="">'+(units.length?'Pilih unit ujian':'Belum ada unit Ujian kelas XII')+'</option>'+units.map(function(j){return '<option value="'+esc(j.id)+'"'+(UKT.ui.unit===j.id?' selected':'')+'>'+esc(j.id+' · '+j.judul)+'</option>'}).join('');
 var rows=uktSemua().filter(function(e){return ids[e.sid]}).sort(function(a,b){return b.ts-a.ts}).map(function(e){
  var u=ids[e.sid],j=uktUnit(e.unit),pak=uktTerpakai(e),lb=j&&j.obs&&j.obs.mode!=='tanpa'&&j.obs.lembar;
  return '<div class="ukt-row"><div class="grow"><b>'+esc(u.nama||'-')+'</b><div class="note">'+esc(e.unit)+(j?' · '+esc(j.judul):'')+' · '+esc(uktTgl(e.ts))+(e.doc.pn?' · oleh '+esc(e.doc.pn):'')+'</div></div>'+
   '<span class="pill '+(pak?'ok':'warn')+'">'+(pak?'Sudah mengerjakan':'Menunggu siswa')+'</span>'+
   '<div class="ukt-btns">'+(lb?'<button type="button" class="btn small" data-act="ukt-obs" data-s="'+esc(e.sid)+'" data-u="'+esc(e.unit)+'">Observasi</button>':'')+'<button type="button" class="btn small danger" data-act="ukt-cabut" data-s="'+esc(e.sid)+'" data-u="'+esc(e.unit)+'">Cabut</button></div></div>'}).join('');
 return '<section class="card ukt-card" id="ukt-panel">'+head+
  '<div class="two"><label class="f">Siswa<select data-ukt="sis">'+so+'</select></label><label class="f">Unit ujian<select data-ukt="unit">'+uo+'</select></label></div>'+
  (!units.length?'<p class="note">Hanya unit kelas XII bermode Ujian yang bisa ditunjuk.'+(lat?' Ada '+lat+' unit kelas XII bermode Latihan; ubah ke Ujian di Kelola UKK, tab Pengaturan.':'')+'</p>':'')+
  '<div class="row"><button type="button" class="btn primary grow" data-act="ukt-tunjuk"'+(sis.length&&units.length?'':' disabled')+'>Tunjuk ujian</button></div>'+
  (uktAdmin()?uktSwitchBar():'')+
  '<div><b>Ditunjuk di rombel ini</b></div>'+(rows||'<p class="note">Belum ada siswa yang ditunjuk.</p>')+'</section>';
}

/* ---------- Pindai barcode siswa ---------- */
/* Slot dianggap terisi bila ada siswa terpilih atau sudah ada butir yang diisi; draf kosong (mis. Siswa B baru dibuka) boleh ditimpa. */
function uktSlotIsi(d){
 if(!d)return false;if(d.sel)return true;
 try{return obuHitung(d,d.lembar).done>0}catch(e){return false}
}
function uktSlotPenuh(){try{return typeof obuGanda==='function'&&obuGanda()&&uktSlotIsi(OU.ds&&OU.ds[0])&&uktSlotIsi(OU.ds&&OU.ds[1])}catch(e){return false}}
function uktProses(raw){
 var sid=uktUrai(raw);
 if(!sid)return {ok:false,msg:'Bukan barcode siswa TBSM'};
 var u=(S.users||[]).filter(function(x){return x.id===sid})[0];
 if(!u)return {ok:false,msg:'Siswa tidak ada di daftar akun'};
 if(!hasRole(u,'siswa')||!schAkunOk(u))return {ok:false,msg:u.nama+': bukan siswa sekolah ini'};
 if(u.aktif===false)return {ok:false,msg:u.nama+': akun nonaktif'};
 if(u.kelas!==UKT_KELAS)return {ok:false,msg:u.nama+' kelas '+(u.kelas||'-')+'. Penunjukan ujian UKK hanya untuk kelas XII'};
 return {ok:true,u:u};
}
function uktTutupKamera(){
 var c=UKT.cam;
 if(c){c.on=false;clearTimeout(c.tm);try{if(c.stream)c.stream.getTracks().forEach(function(t){t.stop()})}catch(e){}}
 UKT.cam=null;
 var o=document.getElementById('uktscan');if(o)o.remove();
}
function uktPesanKamera(m,ok){
 var e=document.getElementById('uktmsg');if(!e)return;
 e.textContent=(ok?'✓ ':'✗ ')+m;e.className='ab-msg '+(ok?'ok':'bad');
}
function uktTerima(raw){
 var h=uktProses(raw);
 try{if(typeof abBip==='function')abBip(h.ok)}catch(e){}
 if(!h.ok){uktPesanKamera(h.msg,false);return false}
 uktTutupKamera();uktSheet(h.u);
 return true;
}
async function uktPindai(){
 if(!uktStaf())return;
 if(uktSlotPenuh()){toast('Dua observasi sedang terbuka. Simpan atau batalkan salah satu dulu.');return}
 if(typeof abMuat!=='function'||!(await abMuat())||!abBuatDet()){if(typeof abTolak==='function')abTolak();return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('Kamera butuh sambungan aman (https)');return}
 if(document.getElementById('uktscan'))return;
 var ov=document.createElement('div');ov.id='uktscan';ov.className='ab-scan';
 ov.innerHTML='<video playsinline muted autoplay></video><div class="ab-frame" aria-hidden="true"></div>'+
  '<div class="ab-top"><div><b>Pindai barcode siswa</b><small>Ujian UKK kelas XII</small></div><button type="button" class="btn small" data-ukt3="x">Tutup</button></div>'+
  '<div class="ab-bot"><div class="ab-msg" id="uktmsg" role="status" aria-live="polite">Arahkan kamera ke barcode UKK siswa</div>'+
  '<div class="row" style="justify-content:center"><label class="btn small filebtn">Dari galeri<input type="file" accept="image/*" hidden data-ukt3="gal"></label></div></div>';
 document.body.appendChild(ov);
 var vid=ov.querySelector('video');
 try{
  var stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
  UKT.cam={stream:stream,det:abBuatDet(),on:true,tm:0,last:{}};
  vid.srcObject=stream;await vid.play();
 }catch(err){
  uktTutupKamera();toast(err&&err.name==='NotAllowedError'?'Izin kamera ditolak. Aktifkan di pengaturan peramban.':'Kamera tidak bisa dibuka');return;
 }
 var tik=async function(){
  var c=UKT.cam;if(!c||!c.on)return;
  try{
   if(vid.readyState>=2){
    var codes=await c.det.detect(vid,640);
    for(var i=0;i<codes.length;i++){
     var raw=codes[i].rawValue,now=Date.now();
     if(c.last[raw]&&now-c.last[raw]<2500)continue;
     c.last[raw]=now;
     if(uktTerima(raw))return;
    }
   }
  }catch(e){}
  if(UKT.cam&&UKT.cam.on)UKT.cam.tm=setTimeout(tik,200);
 };
 tik();
}
async function uktGaleri(files){
 if(!files||!files.length)return;
 var det=(typeof abMuat==='function'&&(await abMuat()))?abBuatDet():null;
 if(!det){if(typeof abTolak==='function')abTolak();return}
 var codes=[];
 try{var bm=await abGambarDari(files[0]);codes=await det.detect(bm,1400);if(bm.close)bm.close()}catch(e){codes=[]}
 if(!codes.length){uktPesanKamera('Tidak ada barcode terbaca di gambar',false);return}
 for(var i=0;i<codes.length;i++){if(uktTerima(codes[i].rawValue))return}
}
function uktInfoUnit(sid,unit){
 var e=uktEntri(sid,unit);
 if(!e)return '';
 return uktTerpakai(e)?'<span class="pill plain">Sudah mengerjakan</span>':'<span class="pill ok">Sudah ditunjuk</span>';
}
function uktSheet(u){
 var old=document.getElementById('uktsheet');if(old)old.remove();
 var units=uktUnitList(uktSek(u.id)),lat=uktLatihanXII(uktSek(u.id));
 var rb='';try{rb=typeof abNamaRombel==='function'?abNamaRombel(u):''}catch(e){}
 var nis='';try{nis=typeof akNis==='function'?akNis(u):''}catch(e){}
 var rows=units.map(function(j){
  var lb=j.obs&&j.obs.mode!=='tanpa'&&j.obs.lembar&&OBU.lb[j.obs.lembar];
  return '<button type="button" class="ukt-unit" data-ukt3="unit" data-s="'+esc(u.id)+'" data-u="'+esc(j.id)+'"><b>'+esc(j.id)+' · '+esc(j.judul)+'</b><span class="note">'+esc(j.unit)+' · '+j.menit+' menit · '+(lb?'lembar observasi tersedia':'tanpa lembar observasi')+'</span>'+uktInfoUnit(u.id,j.id)+'</button>'}).join('');
 var ov=document.createElement('div');ov.id='uktsheet';ov.className='ukt-ov';
 ov.innerHTML='<div class="ukt-sheet" role="dialog" aria-modal="true" aria-label="Pilih unit ujian"><div class="row sb"><b>Pilih unit ujian</b><button type="button" class="btn small" data-ukt3="x2">Batal</button></div>'+
  '<div class="ukt-who"><b>'+esc(u.nama||'-')+'</b><span class="note">'+esc([rb,nis?'NIS '+nis:''].filter(Boolean).join(' · ')||'Kelas XII')+'</span></div>'+
  (rows||'<p class="note">Belum ada unit Ujian kelas XII yang terbuka.'+(lat?' Ada '+lat+' unit kelas XII bermode Latihan; ubah ke Ujian di Kelola UKK, tab Pengaturan.':'')+'</p>')+
  (rows?'<p class="note">Ketuk unit untuk menunjuk siswa ini dan langsung membuka lembar observasinya. Unit lain bisa ditunjuk dengan memindai lagi.</p>':'')+'</div>';
 document.body.appendChild(ov);
}
function uktTutupSheet(){var o=document.getElementById('uktsheet');if(o)o.remove()}
/* Buka lembar observasi untuk siswa dan unit; mengikuti dua slot penguji internal. */
function uktBukaObs(sid,unit){
 var j=uktUnit(unit),u=(S.users||[]).filter(function(x){return x.id===sid})[0];
 var lk=j&&j.obs&&j.obs.mode!=='tanpa'?j.obs.lembar:'';
 if(!u||!lk||typeof OBU==='undefined'||!OBU.lb[lk]){toast('Unit ini tidak punya lembar observasi');return false}
 if(OU.ds){for(var k=0;k<2;k++){if(OU.ds[k]&&OU.ds[k].sel===sid&&OU.ds[k].lembar===lk){OU.d=OU.ds[k];OU.mode='form';OU.lembar=lk;S.tab='observasi-ukk';render();window.scrollTo(0,0);return true}}}
 var d=obuBaru();d.lembar=lk;d.sel=sid;d.kelas=KELAS[u.kelas]?u.kelas:d.kelas;
 try{d.nis=typeof akNis==='function'?(akNis(u)||''):''}catch(e){d.nis=''}
 if(typeof obuGanda==='function'&&obuGanda()&&OU.ds&&(OU.ds[0]||OU.ds[1])){
  var i=!uktSlotIsi(OU.ds[0])?0:(!uktSlotIsi(OU.ds[1])?1:-1);
  if(i<0){toast('Dua observasi sedang terbuka. Simpan atau batalkan salah satu dulu.');return false}
  OU.ds[i]=d;
 }else OU.ds=[d,null];
 OU.d=d;OU.mode='form';OU.lembar=lk;S.tab='observasi-ukk';
 render();window.scrollTo(0,0);
 return true;
}
async function uktPilih(sid,unit){
 var ada=uktAktif(sid,unit),pakai=uktSudah(sid,unit),tunjuk=true;
 if(ada)tunjuk=false;
 else if(pakai&&typeof uiConfirm==='function')tunjuk=await uiConfirm('Sudah mengerjakan\n'+uktNama(sid)+' sudah mengerjakan unit '+unit+'. Tunjuk lagi supaya bisa mengulang?',{ok:'Tunjuk lagi',cancel:'Hanya buka observasi'});
 if(tunjuk){
  var ok=await uktTunjuk(sid,unit);
  if(!ok)return false;
  toast(uktNama(sid)+' ditunjuk: '+unit);
 }
 uktTutupSheet();
 var j=uktUnit(unit);
 if(j&&j.obs&&j.obs.mode!=='tanpa'&&j.obs.lembar)return uktBukaObs(sid,unit);
 render();
 return true;
}

/* ---------- Tampilan siswa: Beranda ---------- */
function uktAksiSiswa(j){
 var id=esc(j.id),sisa=null;
 try{sisa=typeof ujiSisaDraft==='function'?ujiSisaDraft(j.id,j.menit):null}catch(e){sisa=null}
 if(sisa!==null)return '<button type="button" class="btn primary small" data-act="start" data-v="'+id+'">'+(sisa>0?'Lanjutkan ujian':'Lihat hasil')+'</button>';
 var msg='';try{msg=ukkKunciUntuk(j,ukkPakai(j),uktUid())}catch(e){msg=''}
 if(msg)return '<span class="pill warn">'+esc(msg)+'</span>';
 return '<button type="button" class="btn primary small" data-act="start" data-v="'+id+'">Mulai ujian</button>';
}
function uktHtmlSiswa(){
 if(!S.user||actRole()!=='siswa'||S.user.kelas!==UKT_KELAS)return '';
 uktSiap();
 var h='';
 uktSaya().slice(0,3).forEach(function(e){
  var j=uktUnit(e.unit);if(!j)return;
  h+='<section class="card ukt-notif" role="status" aria-live="polite"><span class="label">Ujian UKK</span><h3>Kamu ditunjuk mengikuti Ujian UKK: '+esc(j.judul)+'</h3>'+
   '<p class="note">'+esc(j.unit)+' · '+j.menit+' menit'+(e.doc&&e.doc.pn?' · ditunjuk oleh '+esc(e.doc.pn):'')+'</p><div class="lks-acts">'+uktAksiSiswa(j)+'</div></section>';
 });
 if(uktBar()){
  h+='<section class="card ukt-bar"><div class="ukt-qr"><span class="label">Barcode UKK</span><b>Tunjukkan ke penguji</b>'+uktQrSvg(S.user)+'<p class="note">Penguji memindai barcode ini untuk menunjuk unit ujianmu. Naikkan kecerahan layar dan jangan dibagikan.</p></div></section>';
 }
 return h;
}
function uktPasangBeranda(){
 try{
  var main=document.querySelector('#app main.home'),lama=document.getElementById('ukt-home');
  if(!main||(typeof V!=='undefined'&&V&&V.mode==='exam')){if(lama)lama.remove();return}
  var h=uktHtmlSiswa();
  if(!h){if(lama)lama.remove();return}
  if(lama&&lama._h===h&&lama.parentNode===main)return;
  if(lama)lama.remove();
  main.insertAdjacentHTML('afterbegin','<div id="ukt-home">'+h+'</div>');
  var n=document.getElementById('ukt-home');if(n)n._h=h;
 }catch(e){}
}
/* Pemeriksaan ringan selama kartu barcode tampil: siswa langsung melihat penunjukan tanpa menekan Segarkan. */
function uktPerluPoll(){
 try{return !!(Cloud.on&&S.user&&actRole()==='siswa'&&S.user.kelas===UKT_KELAS&&document.querySelector('#app main.home')&&!document.hidden&&!(typeof V!=='undefined'&&V&&V.mode==='exam'))}catch(e){return false}
}
function uktAturPoll(){
 var perlu=uktPerluPoll();
 if(perlu&&!UKT.tmPoll){
  UKT.tmPoll=setInterval(function(){
   if(!uktPerluPoll()){clearInterval(UKT.tmPoll);UKT.tmPoll=0;return}
   /* Hemat kuota: bila 10 menit tanpa perubahan, cek tiap 4 putaran (20 dtk). */
   var now=Date.now();if(!UKT.lastBeda)UKT.lastBeda=now;UKT.tick=(UKT.tick||0)+1;
   if(now-UKT.lastBeda>600000&&UKT.tick%4)return;
   uktSegarkan(false).then(function(beda){if(beda){UKT.lastBeda=Date.now();uktPasangBeranda()}});
  },UKT_POLL);
 }else if(!perlu&&UKT.tmPoll){clearInterval(UKT.tmPoll);UKT.tmPoll=0}
}
function uktPulihkan(){try{uktPasangBeranda();uktAturPoll()}catch(e){}}

/* ---------- Penghubung ---------- */
/* Siswa menyelesaikan ujian UKK: tandai penunjukan terpakai di perangkat ini (cadangan bila hasil belum terbaca dari server). */
(function(){
 if(typeof saveResults!=='function')return;
 var asli=saveResults;
 saveResults=function(){
  var j=(typeof V!=='undefined'&&V)?V.job:null,uid=uktUid(),n0=(S.results||[]).length,r=asli.apply(this,arguments);
  try{if(j&&j.ukk&&uid&&!isStaff()&&(S.results||[]).length>n0)uktTandaiPakai(uid,j.id)}catch(e){}
  return r;
 };
})();
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('[data-act^="ukt-"],[data-ukt3]');if(!t)return;
 var a=t.dataset.act,b=t.dataset.ukt3;
 if(a==='ukt-scan'){uktPindai();return}
 if(a==='ukt-segar'){uktSegarkan(true).then(function(){UKT.sync=Date.now();render()});return}
 if(a==='ukt-bar'&&uktAdmin()){
  uktSetBar(t.dataset.v==='1').then(function(ok){if(ok)toast(t.dataset.v==='1'?'Barcode UKK siswa diaktifkan':'Barcode UKK siswa dinonaktifkan');render()});return;
 }
 if(a==='ukt-tunjuk'&&uktStaf()){
  var sid=UKT.ui.sis,unit=UKT.ui.unit;
  if(!sid){toast('Pilih siswa dulu');return}
  if(!unit){toast('Pilih unit ujian dulu');return}
  uktTunjuk(sid,unit).then(function(ok){if(ok){toast(uktNama(sid)+' ditunjuk: '+unit);UKT.ui.sis='';render()}});return;
 }
 if(a==='ukt-obs'&&uktStaf()){uktBukaObs(t.dataset.s,t.dataset.u);return}
 if(a==='ukt-cabut'&&uktStaf()){
  var cs=t.dataset.s,cu=t.dataset.u;
  (typeof uiConfirm==='function'?uiConfirm('Cabut penunjukan\nCabut penunjukan ujian '+cu+' untuk '+uktNama(cs)+'? Tombol Mulai ujian hilang dari Beranda siswa itu.',{ok:'Cabut',danger:true}):Promise.resolve(true)).then(function(y){
   if(!y)return;
   uktCabut(cs,cu).then(function(ok){if(ok){toast('Penunjukan dicabut');render()}});
  });return;
 }
 if(b==='x'){uktTutupKamera();return}
 if(b==='x2'){uktTutupSheet();return}
 if(b==='unit'&&uktStaf()){uktPilih(t.dataset.s,t.dataset.u);return}
});
document.addEventListener('change',function(e){
 var t=e.target;if(!t||!t.dataset)return;
 if(t.dataset.ukt==='sis'){UKT.ui.sis=t.value;return}
 if(t.dataset.ukt==='unit'){UKT.ui.unit=t.value;return}
 if(t.dataset.ukt3==='gal'){var f=t.files;uktGaleri(f).then(function(){try{t.value=''}catch(x){}});return}
});
document.addEventListener('visibilitychange',function(){if(!document.hidden)uktPulihkan()});
(function(){
 if(typeof render==='function'){var r0=render;render=function(){var r=r0.apply(this,arguments);uktPulihkan();return r}}
 if(typeof MutationObserver==='function'){
  var jd=0,app=document.getElementById('app');
  if(app)new MutationObserver(function(){
   if(jd)return;
   jd=window.requestAnimationFrame?window.requestAnimationFrame(function(){jd=0;uktPulihkan()}):setTimeout(function(){jd=0;uktPulihkan()},16);
  }).observe(app,{childList:true,subtree:true});
 }
 uktPulihkan();
})();
