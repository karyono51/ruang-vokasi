/* Penguncian absen: sesi absen (observasi, tipe absen) disimpan dan dihapus lewat fungsi akun-admin ke koleksi absen_kelas,
   yang memeriksa hak isi di server. Bacaan menggabungkan observasi (data lama) dan absen_kelas. Lihat docs-KUNCI-ABSEN.md. */
(function(){
 if(typeof Cloud==='undefined'||!Cloud.on)return;
 async function fungsi(isi){
  var cl=(Cloud.acc&&Cloud.acc.client)||new Appwrite.Client().setEndpoint(CFG.APPWRITE_ENDPOINT).setProject(CFG.APPWRITE_PROJECT);
  var ex=await new Appwrite.Functions(cl).createExecution(CFG.FN_AKUN||'akun-admin',JSON.stringify(isi),false,'/','POST',{'content-type':'application/json'});
  var j={};try{j=JSON.parse(ex.responseBody||'{}')}catch(e){}
  if(j.ok)return j;
  var er=new Error(j.error||'Server belum bisa menyimpan absen. Akan dicoba lagi.');er.code=ex.responseStatusCode||500;throw er;
 }
 function kosong(p){try{return !Object.keys(JSON.parse(p).rows||{}).length}catch(e){return false}}
 function pasang(){
  var db=Cloud.db;if(!db||db._kunciAbsen)return;db._kunciAbsen=1;
  var hapusLama=db.deleteDocument;
  ['createDocument','updateDocument'].forEach(function(m){
   var asli=db[m];
   db[m]=async function(d,col,id,data){
    if(col!=='observasi'||!data||data.tipe!=='absen')return asli.apply(db,arguments);
    if(kosong(data.payload)){
     /* semua status dikosongkan: sesinya dihapus di kedua koleksi */
     await fungsi({action:'absenHapus',id:id});
     try{await hapusLama.call(db,d,col,id)}catch(e){if(!e||e.type!=='document_not_found')throw e}
    }else await fungsi({action:'absenSimpan',id:id,data:data});
    Cloud.lcBersih();return {$id:id};
   };
  });
 }
 var init=Cloud.init;Cloud.init=function(){var r=init.apply(this,arguments);pasang();return r};pasang();

 /* isian lewat cara lama (observasi) yang dibuat mulai 11 Januari 2027 00.00 WIB diabaikan */
 var BATAS=Date.parse('2027-01-10T17:00:00Z');
 function sah(d){return !(d.tipe==='absen'&&Date.parse(d.$createdAt)>=BATAS)}
 async function hak(extra){
  var sejak='',out=[],lanjut=null;
  (extra||[]).forEach(function(q){try{var o=JSON.parse(q);if(o.method==='greaterThan'&&o.attribute==='$updatedAt')sejak=o.values[0]}catch(e){}});
  try{do{var j=await fungsi({action:'absenBaca',sejak:sejak,lanjut:lanjut});out=out.concat(j.docs||[]);lanjut=j.lanjut}while(lanjut)}
  catch(e){console.warn('Absen belum terbaca lewat server:',e);try{localStorage.setItem('tbsm-hapus-ts',String(Date.now()))}catch(x){}}
  return out;
 }
 var daftar=Cloud.list;
 Cloud.list=async function(col,extra){
  if(col!=='observasi')return daftar.apply(this,arguments);
  var h=await Promise.all([daftar.call(this,col,extra),daftar.call(this,'absen_kelas',extra).catch(function(e){if(e&&e.type==='collection_not_found')return [];throw e}),hak(extra)]);
  var peta=new Map();h[0].filter(sah).concat(h[1],h[2]).forEach(function(d){peta.set(d.$id,d)});
  return Array.from(peta.values());
 };

 var buang=Cloud.remove;
 Cloud.remove=async function(col,id){
  if(col!=='observasi'||!(S.observasi||[]).some(function(r){return r.id===id&&r.tipe==='absen'}))return buang.apply(this,arguments);
  try{await fungsi({action:'absenHapus',id:id})}catch(e){toast('Gagal menghapus di server: '+e.message);return false}
  var ok=await buang.apply(this,arguments);
  if(ok)try{localStorage.setItem('tbsm-hapus-ts',String(Date.now()))}catch(e){}
  return ok;
 };
})();
