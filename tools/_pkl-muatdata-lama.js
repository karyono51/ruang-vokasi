function pkSaveLocal(){
 var out={};
 Object.keys(PK.D).forEach(function(k){out[k]=PK.D[k].map(function(o){
  if(Cloud.on&&o.r&&!o.d&&typeof o.foto==='string'&&o.foto.indexOf('data:')===0){var c=Object.assign({},o);delete c.foto;c.fotoAda=1;return c}return o})});
 try{localStorage.setItem(PKKEY,JSON.stringify(out))}catch(e){toast('Penyimpanan perangkat penuh: data PKL tidak tersalin di perangkat.')}
}
function pkLoadLocal(){
 try{var j=JSON.parse(localStorage.getItem(PKKEY)||'null');if(j)Object.keys(PK.D).forEach(function(k){if(Array.isArray(j[k]))PK.D[k]=j[k]})}catch(e){}
}
async function pkLoad(){
 if(PK.loading||!S.user)return;
 PK.loading=true;PK.err=[];
 try{
  if(!PK.loaded)pkLoadLocal();
  if(Cloud.on&&Cloud.db&&navigator.onLine!==false){
   await pkFlush();
   var Q=Appwrite.Query,me=S.user.id,jobs=[],staf=isStaff();
   /* staf: setelah pembacaan penuh, tiap muat hanya dokumen yang berubah ($updatedAt) yang dibaca; penuh lagi tiap PK_PENUH (dokumen yang dihapus di perangkat lain ikut hilang) */
   var inc=staf?pkIncBaca():null,incOn=PklInti.muat.bolehInkremental(inc,me,CFG.DB,Date.now(),PK_PENUH,PK.D);
   /* muat akun bukan staf mengganti salinan bersama dengan data miliknya saja: staf berikutnya di HP ini harus muat penuh */
   if(!staf)try{localStorage.removeItem(PK_INC)}catch(e){}
   jobs=pkRepoKueri(staf,me,incOn?inc.s:null);
   var rows={},okCol={},mx={};
   await Promise.all(jobs.map(async function(j){
    try{(await pkRepoDaftar(j[0],j[1])).forEach(function(d){var o=pkParse(d);if(d.$updatedAt&&(!mx[j[0]]||d.$updatedAt>mx[j[0]]))mx[j[0]]=d.$updatedAt;if(PK.D[o.jenis]&&PKC[o.jenis]===j[0])(rows[o.jenis]=rows[o.jenis]||[]).push(o)});okCol[j[0]]=(okCol[j[0]]===false)?false:true}
    catch(e){okCol[j[0]]=false;PK.err.push(j[0]+': '+((e&&e.message)||e))}
   }));
   Object.keys(PK.D).forEach(function(k){
    if(okCol[PKC[k]]!==true)return;
    /* siswa: absen kelas dimuat oleh absen-selfie.js (hanya hari ini); jangan dikosongkan di sini */
    if(!staf&&(k==='absenkelas'||k==='selfiekelas'))return;
    /* aturan gabung ada di react/src/features/pkl/muat.ts */
    PK.D[k]=PklInti.muat.gabung(PK.D[k],rows[k]||[],incOn&&staf);
   });
   pkPeriksa(rows);
   if(staf&&okCol.pkl===true&&okCol.pkl_tugas===true&&okCol.pkl_catat===true&&okCol.pkl_nilai===true){
    var ns=PklInti.muat.tandaBaru(incOn?inc.s:{},mx,PK_KOLEKSI,new Date().toISOString());
    pkIncTulis({u:me,db:CFG.DB,s:ns,full:incOn?inc.full:Date.now(),pt:PK.D.tugas.length+PK.D.tempat.length});
   }
   pkSaveLocal();
  }else if(Cloud.on)PK.err.push('Offline: memakai salinan terakhir di perangkat.');
 }finally{PK.loading=false;PK.loaded=true;if(typeof pkCatatBimbingan==='function')pkCatatBimbingan();if(S.tab==='pkl')render()}
}
