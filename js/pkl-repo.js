/* pkl-repo.js: akses koleksi PKL (pola Repository, acuan Ruang Vokasi). Dimuat sebelum pkl.js. */
var PKC={tempat:'pkl',tugas:'pkl_tugas',absen:'pkl_catat',jurnal:'pkl_catat',kunjungan:'pkl_nilai',nilai:'pkl_nilai',cek:'pkl_nilai',koreksi:'pkl_nilai',setelan:'pkl',info:'pkl'};
var PK_KOLEKSI=['pkl','pkl_tugas','pkl_catat','pkl_nilai'];
/* Aturan akses (izin, lewat server, kueri) ada di react/src/features/pkl/repo.ts (bundel pkl-inti.js). */
function pkRepoEnv(){
 return {db:CFG.DB,staf:function(){return isStaff()},norm:function(s){return schNorm(s)},cloud:Cloud,appwrite:function(){return Appwrite},
  server:typeof ldCall==='function'?ldCall:undefined,timpa:pkRepoTimpa};
}
function pkRepoKueri(staf,me,sejak){return PklInti.repoKueri(Appwrite.Query,staf,me,sejak)}
function pkBuat(col,id,data){return PklInti.repoBuat(pkRepoEnv(),col,id,data)}
function pkLewatServer(p){return PklInti.repoLewatServer(pkRepoEnv(),p)}
/* Operasi per dokumen. pkl_catat lewat fungsi server bila tersedia (siswa); galat diteruskan ke pemanggil. */
function pkRepoAmbil(col,id){return PklInti.repoAmbil(CFG.DB,Cloud,col,id)}
function pkRepoTimpa(col,id,data){return PklInti.repoTimpa(CFG.DB,Cloud,col,id,data)}
function pkRepoBaru(col,id,data){return PklInti.repoBaru(pkRepoEnv(),col,id,data)}
function pkRepoUbah(col,id,data){return PklInti.repoUbah(pkRepoEnv(),col,id,data)}
function pkRepoHapus(col,id){return PklInti.repoHapus(pkRepoEnv(),col,id)}
/* Server Drive (foto, PKS, tautan peta) dan daftar dokumen: satu-satunya pintu dari modul PKL. */
function pkRepoDrive(p){return ldCall(p)}
function pkRepoDaftar(col,q){return Cloud.list(col,q)}
async function pkUploadFoto(o){
 await PklInti.repoUnggahFoto({aktif:function(){return Cloud.on&&!PKD.off&&typeof ldCall==='function'},kirim:pkRepoDrive,
  pengguna:function(sid){return pkUser(sid)||S.user||{}},slug:pkSlug,jam:pkJam,
  simpan:function(id,foto){PKD.cache[id]=foto},matikan:function(){PKD.off=true}},o);
}
