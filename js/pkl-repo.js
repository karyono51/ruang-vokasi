/* pkl-repo.js: akses koleksi PKL (pola Repository, acuan Ruang Vokasi). Dimuat sebelum pkl.js. */
var PKC={tempat:'pkl',tugas:'pkl_tugas',absen:'pkl_catat',jurnal:'pkl_catat',kunjungan:'pkl_nilai',nilai:'pkl_nilai',cek:'pkl_nilai',koreksi:'pkl_nilai',setelan:'pkl',info:'pkl'};
var PK_KOLEKSI=['pkl','pkl_tugas','pkl_catat','pkl_nilai'];
/* Daftar [koleksi, kueri] sekali muat. Staf: semua koleksi, hanya yang berubah bila sejak diisi. Siswa: miliknya saja. */
function pkRepoKueri(staf,me,sejak){
 var Q=Appwrite.Query;
 if(staf)return PK_KOLEKSI.map(function(c){return [c,sejak&&sejak[c]?[Q.greaterThan('$updatedAt',new Date(Date.parse(sejak[c])-15000).toISOString())]:[]]});
 return [['pkl',[Q.equal('jenis',['tempat','setelan'])]],['pkl',[Q.equal('sid',[me])]],['pkl_tugas',[Q.equal('sid',[me])]],['pkl_catat',[Q.equal('sid',[me]),Q.equal('jenis',['absen','jurnal'])]]];
}
async function pkBuat(col,id,data){
 var st=(col==='pkl_catat'||col==='pkl_nilai')&&isStaff();
 var l=st&&{MEDINA:'medina',DF:'darulfatwa'}[schNorm(data.sekolah)];
 if(st){
  var P=Appwrite.Permission,R=Appwrite.Role,sek=[],diri=[];
  if(l){var r=R.label(l);sek=[P.read(r),P.update(r),P.delete(r)]}
  if(Cloud.authId&&R.user){var u=R.user(Cloud.authId);diri=[P.read(u),P.update(u),P.delete(u)]}
  if(sek.length||diri.length){
   /* 401 = login staf belum berlabel sekolah: coba izin pembuat saja, lalu simpan seperti biasa; alat izin-sekolah melengkapinya */
   try{return await Cloud.db.createDocument(CFG.DB,col,id,data,sek.concat(diri))}catch(e){if(!e||e.code!==401)throw e}
   if(sek.length&&diri.length){try{return await Cloud.db.createDocument(CFG.DB,col,id,data,diri)}catch(e2){if(!e2||e2.code!==401)throw e2}}
  }
 }
 return Cloud.db.createDocument(CFG.DB,col,id,data);
}
async function pkLewatServer(p){
 if(isStaff()||typeof ldCall!=='function')return false;
 try{await ldCall(p);return true}
 catch(e){if(/Aksi tidak dikenal|could not be found/.test(e.message||''))return false;if(e.status===409)e.code=409;throw e}
}
/* Operasi per dokumen. pkl_catat lewat fungsi server bila tersedia (siswa); galat diteruskan ke pemanggil. */
function pkRepoAmbil(col,id){return Cloud.db.getDocument(CFG.DB,col,id)}
function pkRepoTimpa(col,id,data){return Cloud.db.updateDocument(CFG.DB,col,id,data)}
async function pkRepoBaru(col,id,data){if(col!=='pkl_catat'||!await pkLewatServer({action:'catat',id:id,data:data}))await pkBuat(col,id,data)}
async function pkRepoUbah(col,id,data){if(col!=='pkl_catat'||!await pkLewatServer({action:'catat',id:id,data:data}))await pkRepoTimpa(col,id,data)}
async function pkRepoHapus(col,id){return col==='pkl_catat'&&await pkLewatServer({action:'catat',id:id,hapus:1})||await Cloud.remove(col,id)}
/* Server Drive (foto, PKS, tautan peta) dan daftar dokumen: satu-satunya pintu dari modul PKL. */
function pkRepoDrive(p){return ldCall(p)}
function pkRepoDaftar(col,q){return Cloud.list(col,q)}
async function pkUploadFoto(o){
 if(!Cloud.on||PKD.off||typeof ldCall!=='function'||typeof o.foto!=='string'||o.foto.indexOf('data:')!==0)return;
 var u=pkUser(o.sid)||S.user||{},nama=[o.rb?'ABSEN':'PKL',pkSlug(o.kelas||u.kelas,8),pkSlug(o.nama||u.nama,30),o.tipe||'jurnal',String(o.tanggal||'').replace(/-/g,'')+'-'+String(o.jam||pkJam(o.ts)).replace(':',''),pkSlug(String(o.id).slice(-4),4)].filter(Boolean).join('_');
 try{
  var r=await pkRepoDrive({action:'upload',data:o.foto,nama:nama});
  PKD.cache[r.fileId]=o.foto;o.foto='drive:'+r.fileId;
 }catch(e){
  if(e&&(e.code===404||/could not be found|not found/i.test(e.message||''))&&!e.status){PKD.off=true;return}
  throw e;
 }
}
