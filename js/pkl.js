/* pkl.js: menu Praktik Kerja Lapangan (PKL). Mengacu pada Panduan PKL sebagai Mata Pelajaran (Direktorat SMK, 2023).
   Siswa: tempat dan pembimbing saya, absen masuk/pulang dengan selfie (jam, tanggal, dan lokasi GPS ikut tercatat), izin/sakit, jurnal kegiatan
   (Lampiran 2), daftar tempat PKL. Guru/Admin: Tempat PKL (perjanjian kerja sama, instruktur, kuota, koordinat), Penempatan, Absensi, Jurnal (catatan
   pembimbing), Kunjungan monitoring (minimal sebulan sekali), Nilai (4 TP, Lampiran 4-5), Kelengkapan per siswa, Rekap, dan unduh Excel.
   Penyimpanan: mode lokal di localStorage 'tbsm-pkl'; mode Appwrite di koleksi pkl (tempat, penempatan), pkl_catat (absen, jurnal; dibuat siswa),
   pkl_nilai (kunjungan, nilai, kelengkapan; hanya guru/admin). Selfie dikecilkan (maks 480 px, sekitar 40 KB). Bila fungsi foto-drive terpasang, selfie diunggah ke Google Drive dan payload hanya menyimpan
   'drive:<fileId>' (ditampilkan lewat aksi getpkl); bila belum terpasang, selfie tetap disimpan di payload absen.
   PDF (jsPDF): Daftar Nilai PKL per siswa (Lampiran 5) dan Jurnal PKL (Lampiran 2).
   Excel dan PDF daftar per tab: js/pkl-xls.js (Tempat PKL), js/pkl-io.js (tab lain), js/pkl-pdf.js. */
var PKC={tempat:'pkl',tugas:'pkl_tugas',absen:'pkl_catat',jurnal:'pkl_catat',kunjungan:'pkl_nilai',nilai:'pkl_nilai',cek:'pkl_nilai',koreksi:'pkl_nilai',setelan:'pkl'};
var PKKEY='tbsm-pkl',PKFOTO=40000;
var PKD={cache:{},loading:{},failed:{},q:[],run:0,off:false,tm:0};
/* tab PKL diingat selama sesi peramban, agar muat ulang tidak kembali ke Tempat PKL */
function pkTabTersimpan(){try{return sessionStorage.getItem('pkTab')||'tempat'}catch(e){return 'tempat'}}
var PK={D:{tempat:[],tugas:[],absen:[],jurnal:[],kunjungan:[],nilai:[],cek:[],setelan:[],koreksi:[]},loaded:false,loading:false,err:[],tab:pkTabTersimpan(),mode:'list',f:null,fk:'',gps:null,gpsMsg:'',ft:'',flt:{},vis:{},tOpen:false};
ICO.pkl='<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>';
var PK_TIPE={masuk:'Masuk',pulang:'Pulang',izin:'Izin',sakit:'Sakit'};
var PK_CEK=[['pembekalan','Pembekalan PKL selesai'],['pks','Naskah perjanjian kerja sama ditandatangani'],['jaminan','Jaminan kesehatan dan keselamatan kerja tercantum di naskah'],
 ['ortu','Persetujuan orang tua/wali'],['program','Program PKL (TP-ATP) disahkan sekolah dan dunia kerja'],['serah','Penyerahan siswa ke dunia kerja'],['orientasi','Orientasi kerja oleh instruktur'],
 ['laporan','Laporan PKL dikumpulkan'],['presentasi','Presentasi laporan PKL'],['asesInstr','Asesmen instruktur diterima'],['sertifikat','Sertifikat/surat keterangan PKL dari dunia kerja']];
function pkTP(){return (typeof AKD_PKL_TP!=='undefined'&&AKD_PKL_TP.length===4)?AKD_PKL_TP:['Soft skills','Norma, POS, dan K3LH','Kompetensi teknis','Alur bisnis dan wawasan wirausaha']}

/* ---------- Data ---------- */
function pkToday(){return ymd(Date.now())}
function pkJam(ts){var d=new Date(ts||Date.now());return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
/* ID tetap absen PKL per siswa, tanggal, dan jenis (p_YYYYMMDD<m|p|i|s><sid>), pola yang sama dengan absen selfie kelas (aksId):
   Appwrite menolak ID yang sama (409), jadi kirim ulang, dua perangkat, atau dua tab tidak menghasilkan catatan ganda. Panjang maks 36. */
function pkAbsId(sid,tgl,tipe){
 var c={masuk:'m',pulang:'p',izin:'i',sakit:'s'}[tipe],x=String(sid||'');
 return c&&/^[A-Za-z0-9_-]{1,25}$/.test(x)&&/^\d{4}-\d{2}-\d{2}$/.test(String(tgl))?'p_'+String(tgl).replace(/-/g,'')+c+x:uid();
}
/* Selisih (menit) antara jam server ($createdAt, tersimpan di a.dibuat) dan jam perangkat siswa saat menekan Kirim (ts, epoch ms, tidak bergantung zona waktu).
   Positif: server menerima lebih lambat (offline atau jam HP mundur). Negatif: jam HP lebih maju dari server (tidak bisa disebabkan offline). */
function pkSelisihMnt(a){
 if(!a||!a.dibuat||!a.ts)return null;
 var sv=Date.parse(a.dibuat);if(isNaN(sv))return null;
 return Math.round((sv-a.ts)/60000);
}
function pkFmtMnt(m){m=Math.abs(m);return m>=60?Math.floor(m/60)+' j '+(m%60)+' mnt':m+' mnt'}
function pkOk(o){return typeof schAkunOk==='function'?schAkunOk({sekolah:o.sekolah||''}):true}
function pkList(k){return PK.D[k].filter(pkOk)}
function pkById(k,id){return PK.D[k].filter(function(x){return x.id===id})[0]||null}
function pkSaveLocal(){
 var out={};
 Object.keys(PK.D).forEach(function(k){out[k]=PK.D[k].map(function(o){
  if(Cloud.on&&o.r&&!o.d&&typeof o.foto==='string'&&o.foto.indexOf('data:')===0){var c=Object.assign({},o);delete c.foto;c.fotoAda=1;return c}return o})});
 try{localStorage.setItem(PKKEY,JSON.stringify(out))}catch(e){toast('Penyimpanan perangkat penuh: data PKL tidak tersalin di perangkat.')}
}
function pkLoadLocal(){
 try{var j=JSON.parse(localStorage.getItem(PKKEY)||'null');if(j)Object.keys(PK.D).forEach(function(k){if(Array.isArray(j[k]))PK.D[k]=j[k]})}catch(e){}
}
function pkPack(k,o){
 var rest={};Object.keys(o).forEach(function(x){if(['r','d','err','fotoAda','dibuat','pm'].indexOf(x)<0)rest[x]=o[x]});
 return {jenis:k,sekolah:String(o.sekolah||'').slice(0,8),nama:k==='tugas'?'':String(o.nama||o.judul||'').slice(0,200),ts:o.ts||Date.now(),oleh:String((S.user&&S.user.id)||'').slice(0,64),
  sid:String(o.sid||'').slice(0,64),tanggal:String(o.tanggal||'').slice(0,10),payload:JSON.stringify(rest)};
}
function pkParse(d){
 var o={};try{o=JSON.parse(d.payload||'{}')}catch(e){}
 o.id=d.$id;o.jenis=d.jenis;o.ts=d.ts;o.sid=d.sid||o.sid||'';o.tanggal=d.tanggal||o.tanggal||'';o.sekolah=d.sekolah||o.sekolah||'';if(d.$createdAt)o.dibuat=d.$createdAt;o.r=1;o.d=0;return o;
}
function pkSlug(x,n){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,n)}
/* Unggah selfie ke Drive lewat fungsi foto-drive (ldCall di lkpd-drive.js). Fungsi belum dipasang: selfie tetap di payload. Galat lain: dilempar, absen diulang nanti. */
async function pkUploadFoto(o){
 if(!Cloud.on||PKD.off||typeof ldCall!=='function'||typeof o.foto!=='string'||o.foto.indexOf('data:')!==0)return;
 var u=pkUser(o.sid)||S.user||{},nama=[o.rb?'ABSEN':'PKL',pkSlug(o.kelas||u.kelas,8),pkSlug(o.nama||u.nama,30),o.tipe||'jurnal',String(o.tanggal||'').replace(/-/g,'')+'-'+String(o.jam||pkJam(o.ts)).replace(':',''),pkSlug(String(o.id).slice(-4),4)].filter(Boolean).join('_');
 try{
  var r=await ldCall({action:'upload',data:o.foto,nama:nama});
  PKD.cache[r.fileId]=o.foto;o.foto='drive:'+r.fileId;
 }catch(e){
  if(e&&(e.code===404||/could not be found|not found/i.test(e.message||''))&&!e.status){PKD.off=true;return}
  throw e;
 }
}
/* Sumber gambar selfie: data URL langsung, atau dari Drive (diambil bertahap, maks 3 sekaligus) */
/* Hanya data URL gambar base64 yang dipakai sebagai src. Kolom foto dapat ditulis siswa langsung ke database, jadi nilai lain (mis. berisi tanda kutip) dibuang agar tidak menyisipkan HTML ke tampilan guru. */
function pkFotoOk(s){return typeof s==='string'&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(s)}
function pkFotoSrc(a){
 var f=a&&a.foto||'';if(typeof f!=='string')return '';if(f.indexOf('drive:')!==0)return pkFotoOk(f)?f:'';
 var id=f.slice(6);if(PKD.cache[id])return pkFotoOk(PKD.cache[id])?PKD.cache[id]:'';
 if(typeof ldCall==='function'&&!PKD.loading[id]&&!(PKD.failed[id]&&Date.now()-PKD.failed[id]<30000)){PKD.loading[id]=1;PKD.q.push([a.id,id,a.tanggal]);pkPump()}
 return '';
}
function pkPump(){
 while(PKD.run<3&&PKD.q.length){
  var j=PKD.q.shift();PKD.run++;
  (function(docId,id,tgl){
   ldCall({action:'getpkl',docId:docId,fileId:id,tanggal:tgl}).then(function(r){PKD.cache[id]=r.data}).catch(function(){PKD.failed[id]=Date.now()})
    .then(function(){PKD.run--;delete PKD.loading[id];pkPump();if(!PKD.tm){PKD.tm=setTimeout(function(){PKD.tm=0;if(S.tab==='pkl'&&PK.mode!=='form')render()},200)}});
  })(j[0],j[1],j[2]);
 }
}
/* Tulisan siswa ke pkl_catat lewat Function (aksi 'catat'). false = Function lama, pakai jalur langsung. */
async function pkLewatServer(p){
 if(isStaff()||typeof ldCall!=='function')return false;
 try{await ldCall(p);return true}
 catch(e){if(/Aksi tidak dikenal|could not be found/.test(e.message||''))return false;if(e.status===409)e.code=409;throw e}
}
/* staf: catatan dan nilai PKL baru membawa izin label sekolahnya, dan pembuatnya tetap bisa membaca dokumennya sendiri
   (penting setelah izin koleksi guru dikunci, tools/kunci-pkl.mjs). Izin per pembimbing disetel server: izin-sekolah.mjs --pkl-bimbing. */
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
async function pkRemote(k,o){
 if(!Cloud.on||!Cloud.db)return true;
 var col=PKC[k];
 try{
  if(k==='absen'||k==='jurnal'||k==='absenkelas')await pkUploadFoto(o);
  /* siswa mengubah jurnal dari salinan lama (juga dari antrean offline): catatan guru di server dipertahankan */
  if(k==='jurnal'&&o.r&&!isStaff()){var s=pkParse(await Cloud.db.getDocument(CFG.DB,col,o.id));['cat','verif','diberi'].forEach(function(x){if(s[x])o[x]=s[x]})}
  var data=pkPack(k,o);
  var kirim=async function(){if(col!=='pkl_catat'||!await pkLewatServer({action:'catat',id:o.id,data:data}))await pkBuat(col,o.id,data)};
  if(!o.r){
   try{await kirim()}
   catch(e){
    if(e&&e.code===409){
     /* absen selfie kelas (k_...) dan absen PKL (p_...) memakai ID tetap per siswa+tanggal+jenis (<k|p>_YYYYMMDD<m|p|i|s><sid>): 409 berarti sudah ada catatan jenis itu.
        Yang di server dipertahankan, salinan lokal dibuang (tidak menimpa jam dan foto yang sudah tercatat). o.dup memberi tahu pemanggil. */
     if((k==='absenkelas'&&/^k_\d{8}[mpis]/.test(String(o.id)))||(k==='absen'&&/^p_\d{8}[mpis]/.test(String(o.id)))){o.dup=1;var aa=PK.D[k],ii=aa.indexOf(o);if(ii>-1)aa.splice(ii,1);pkSaveLocal();return true}
     await Cloud.db.updateDocument(CFG.DB,col,o.id,data);
    }else throw e}
   o.r=1;
  }else if(col!=='pkl_catat'||!await pkLewatServer({action:'catat',id:o.id,data:data}))await Cloud.db.updateDocument(CFG.DB,col,o.id,data);
  o.d=0;delete o.err;pkSaveLocal();return true;
 }catch(e){o.err=(e&&e.message)||'gagal';pkSaveLocal();return false}
}
/* Antrean hanya dikirim oleh pemilik catatan. Catatan lama tanpa pm: guru tidak mengirim catatan siswa (kecuali koreksi kr_ buatan staf). */
function pkBukanMilik(o){
 var me=S.user&&S.user.id;if(!me||o.r)return false;
 if(o.pm)return o.pm!==String(me);
 return actRole()==='guru'&&!!o.sid&&o.sid!==String(me)&&!/^kr_/.test(String(o.id));
}
async function pkFlush(){
 for(var k in PK.D){var L=PK.D[k].slice();for(var i=0;i<L.length;i++){var o=L[i];if(pkBukanMilik(o))continue;if(!o.r||o.d)await pkRemote(k,o)}}
}
var PK_PENUH=24*3600000,PK_INC='tbsm-pkl-inc2';
function pkIncBaca(){try{return JSON.parse(localStorage.getItem(PK_INC)||'null')}catch(e){return null}}
function pkIncTulis(o){try{localStorage.setItem(PK_INC,JSON.stringify(o))}catch(e){}}
async function pkLoad(){
 if(PK.loading||!S.user)return;
 PK.loading=true;PK.err=[];
 try{
  if(!PK.loaded)pkLoadLocal();
  if(Cloud.on&&Cloud.db&&navigator.onLine!==false){
   await pkFlush();
   var Q=Appwrite.Query,me=S.user.id,jobs=[],staf=isStaff();
   /* staf: setelah pembacaan penuh, tiap muat hanya dokumen yang berubah ($updatedAt) yang dibaca; penuh lagi tiap PK_PENUH (dokumen yang dihapus di perangkat lain ikut hilang) */
   var inc=staf?pkIncBaca():null,incOn=!!(inc&&inc.u===me&&inc.db===CFG.DB&&Date.now()-inc.full<PK_PENUH&&PK.D.tugas&&(PK.D.tugas.length+PK.D.tempat.length>0||(inc.pt===0&&Object.keys(PK.D).some(function(k){return PK.D[k].length>0}))));
   if(staf){['pkl','pkl_tugas','pkl_catat','pkl_nilai'].forEach(function(c){jobs.push([c,incOn&&inc.s[c]?[Q.greaterThan('$updatedAt',new Date(Date.parse(inc.s[c])-15000).toISOString())]:[]])})}
   else{jobs.push(['pkl',[Q.equal('jenis',['tempat','setelan'])]],['pkl',[Q.equal('sid',[me])]],['pkl_tugas',[Q.equal('sid',[me])]],['pkl_catat',[Q.equal('sid',[me]),Q.equal('jenis',['absen','jurnal'])]])}
   var rows={},okCol={},mx={};
   await Promise.all(jobs.map(async function(j){
    try{(await Cloud.list(j[0],j[1])).forEach(function(d){var o=pkParse(d);if(d.$updatedAt&&(!mx[j[0]]||d.$updatedAt>mx[j[0]]))mx[j[0]]=d.$updatedAt;if(PK.D[o.jenis]&&PKC[o.jenis]===j[0])(rows[o.jenis]=rows[o.jenis]||[]).push(o)});okCol[j[0]]=(okCol[j[0]]===false)?false:true}
    catch(e){okCol[j[0]]=false;PK.err.push(j[0]+': '+((e&&e.message)||e))}
   }));
   Object.keys(PK.D).forEach(function(k){
    if(okCol[PKC[k]]!==true)return;
    /* siswa: absen kelas dimuat oleh absen-selfie.js (hanya hari ini); jangan dikosongkan di sini */
    if(!staf&&(k==='absenkelas'||k==='selfiekelas'))return;
    var neu;
    if(incOn&&staf){
     /* gabung ke salinan di perangkat; dokumen lokal yang belum terkirim tidak ditimpa */
     neu=PK.D[k].slice();
     (rows[k]||[]).forEach(function(o){var i=neu.findIndex(function(y){return y.id===o.id});if(i<0)neu.push(o);else if(neu[i].r&&!neu[i].d)neu[i]=o});
    }else{
     var keep=PK.D[k].filter(function(x){return !x.r||x.d});neu=(rows[k]||[]).slice();
     keep.forEach(function(x){var i=neu.findIndex(function(y){return y.id===x.id});if(i<0)neu.push(x);else neu[i]=x});
    }
    PK.D[k]=neu;
   });
   if(staf&&okCol.pkl===true&&okCol.pkl_tugas===true&&okCol.pkl_catat===true&&okCol.pkl_nilai===true){
    var ns=incOn?Object.assign({},inc.s):{},nowIso=new Date().toISOString();
    ['pkl','pkl_tugas','pkl_catat','pkl_nilai'].forEach(function(c){ns[c]=mx[c]&&(!ns[c]||mx[c]>ns[c])?mx[c]:(ns[c]||nowIso)});
    pkIncTulis({u:me,db:CFG.DB,s:ns,full:incOn?inc.full:Date.now(),pt:PK.D.tugas.length+PK.D.tempat.length});
   }
   pkSaveLocal();
  }else if(Cloud.on)PK.err.push('Offline: memakai salinan terakhir di perangkat.');
 }finally{PK.loading=false;PK.loaded=true;if(typeof pkCatatBimbingan==='function')pkCatatBimbingan();if(S.tab==='pkl')render()}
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
async function pkDel(k,id){
 if(typeof isLihat==='function'&&isLihat()){toast('Peran ini hanya dapat melihat data.');return}
 var a=PK.D[k],i=a.findIndex(function(x){return x.id===id});if(i<0)return;
 var o=a[i];a.splice(i,1);pkSaveLocal();
 if(Cloud.on&&o.r){var ok=false;try{ok=PKC[k]==='pkl_catat'&&await pkLewatServer({action:'catat',id:id,hapus:1})||await Cloud.remove(PKC[k],id)}catch(e){toast(e.message)}if(!ok){a.push(o);pkSaveLocal()}}
}

/* ---------- Orang dan tempat ---------- */
function pkSiswaAll(){return S.users.filter(function(u){return hasRole(u,'siswa')&&u.aktif!==false&&(typeof schAkunOk!=='function'||schAkunOk(u))}).sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')})}
/* Rekap kelas utuh: akun contoh (Siswa, Siswa X/XI/XII, Siswa 1) tidak ikut; urut kelas lalu NIS */
/* Akun contoh (Siswa, Siswa XII, ...) tidak ikut rekap. Di peta, daftar belum absen, dan hitungan harian hanya admin yang melihatnya (aturan sama dengan absen selfie kelas), supaya guru tidak mengira ada siswa yang belum absen. */
function pkContohTersembunyi(g){return pkAkunUmum(pkNm(g))&&actRole()!=='admin'}
function pkAkunUmum(nama){return /^siswa(\s+(x|xi|xii|\d{1,2}))?$/i.test(String(nama||'').trim().replace(/\s+/g,' '))}
function pkNisSiswa(u){if(!u)return '';var n='';try{n=typeof pkoNis==='function'?pkoNis(u):(typeof akNis==='function'?akNis(u):'')}catch(e){}return n||''}
function pkBandingNis(a,b){
 var k=String(a.kelas||'').localeCompare(String(b.kelas||''));if(k)return k;
 var x=String(a.nis||'').replace(/\D/g,''),y=String(b.nis||'').replace(/\D/g,'');
 if(x&&!y)return -1;if(!x&&y)return 1;
 if(x!==y)return x.length-y.length||(x<y?-1:1);
 return String(a.nama).localeCompare(String(b.nama),'id')}
function pkRosterSiswa(){return pkSiswaAll().filter(pkPeserta).filter(function(u){return !pkAkunUmum(u.nama)})}
function pkGuruAll(){return S.users.filter(function(u){return hasRole(u,'guru')&&u.aktif!==false&&(typeof schAkunOk!=='function'||schAkunOk(u))}).sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')})}
function pkUser(id){return S.users.filter(function(u){return u.id===id})[0]||null}
function pkTugasSiswa(sid){var L=pkList('tugas').filter(function(t){return t.sid===sid&&t.status!=='dibatalkan'});return L.filter(function(t){return t.status!=='selesai'})[0]||L[0]||null}
/* Penempatan tersimpan di koleksi pkl yang dapat dibaca semua pengguna login, jadi tanpa nama siswa: nama dan kelas diambil dari akun lewat sid. */
function pkNm(o){var u=pkUser(o.sid);return (u&&u.nama)||o.nama||'(siswa tidak ditemukan)'}
function pkKl(o){var u=pkUser(o.sid);return (u&&u.kelas)||o.kelas||''}
function pkTempatNama(id){var t=pkById('tempat',id);return t?t.nama:'(tempat dihapus)'}
function pkJarak(a,b,c,d){var R=6371000,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return Math.round(2*R*Math.asin(Math.min(1,Math.sqrt(h))))}
function pkPksStatus(t){
 if(!t.pks&&!t.pksMitra)return ['bad','Perjanjian belum diisi'];
 if(t.pksSelesai&&t.pksSelesai<pkToday())return ['bad','Perjanjian berakhir'];
 return ['ok','Perjanjian berlaku'];
}
function pkKunjunganAkhir(tid){var L=pkList('kunjungan').filter(function(k){return k.tempatId===tid}).sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))});return L[0]||null}
function pkHariSejak(tgl){if(!tgl)return null;return Math.floor((Date.parse(pkToday())-Date.parse(tgl))/86400000)}

/* ---------- Rekap kehadiran ---------- */
/* Hari kerja mengikuti kebijakan tiap bengkel: deretan angka hari (0=Minggu ... 6=Sabtu). Kosong = Senin-Jumat. */
var PK_HARI=[['12345','Senin - Jumat'],['123456','Senin - Sabtu'],['234560','Selasa - Minggu (libur Senin)'],['012346','Libur hari Jumat saja'],['0123456','Setiap hari']];
/* Jadwal = 'angkahari|tanggal libur,...': libur sekolah (Pengaturan) dan libur mendadak bengkel (formulir tempat). */
function pkIso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function pkTglLibur(teks){
 var out=[];String(teks||'').split(/\n|;/).forEach(function(b){
  var m=b.match(/\d{4}-\d{2}-\d{2}/g);if(!m)return;
  var d=new Date(m[0]+'T00:00:00'),e=new Date((m[1]||m[0])+'T00:00:00');
  for(var n=0;d<=e&&n<62;n++,d.setDate(d.getDate()+1))out.push(pkIso(d));
 });return out;
}
function pkHariTempat(tid){
 var t=pkById('tempat',tid),l=pkTglLibur((typeof pkSet==='function'?pkSet().libur||'':'')+'\n'+((t&&t.libur)||''));
 return ((t&&t.hari)||'12345')+(l.length?'|'+l.join(','):'');
}
function pkMasukKerja(tgl,jadwal){var j=String(jadwal||'12345').split('|');return j[0].indexOf(new Date(tgl+'T00:00:00').getDay())>-1&&(j[1]||'').indexOf(tgl)<0}
function pkHariKerja(a,b,hari){
 if(!a||!b||b<a)return 0;var n=0,d=new Date(a+'T00:00:00'),e=new Date(b+'T00:00:00');
 for(;d<=e;d.setDate(d.getDate()+1)){if(pkMasukKerja(pkIso(d),hari))n++}return n;
}
function pkRekap(sid){
 var t=pkTugasSiswa(sid),A=pkList('absen').filter(function(x){return x.sid===sid&&!x.uji}),from=t&&t.mulai||'',to=t&&t.selesai&&t.selesai<pkToday()?t.selesai:pkToday();
 if(from)A=A.filter(function(x){return x.tanggal>=from&&x.tanggal<=to});
 function hari(tp){var s={};A.filter(function(x){return x.tipe===tp}).forEach(function(x){s[x.tanggal]=1});return Object.keys(s)}
 var h=hari('masuk'),iz=hari('izin'),sk=hari('sakit'),ada={};h.concat(iz,sk).forEach(function(x){ada[x]=1});
 var hr=pkHariTempat(t&&t.tempatId),hk=from?pkHariKerja(from,to,hr):0,
  /* hari ini belum selesai: tanpa absen sampai sore ia belum boleh dihitung tanpa keterangan, jadi alpa dihitung sampai kemarin */
  tdy=pkToday(),kmrn=(function(){var d=new Date(tdy+'T00:00:00');d.setDate(d.getDate()-1);return pkIso(d)})(),akhir=to>=tdy?kmrn:to,
  alpa=from?Math.max(0,pkHariKerja(from,akhir,hr)-Object.keys(ada).filter(function(x){return x<=akhir&&pkMasukKerja(x,hr)}).length):0;
 return {hadir:h.length,izin:iz.length,sakit:sk.length,alpa:alpa,hk:hk,luar:A.filter(function(x){return x.tipe==='masuk'&&x.lokasi==='tidak'}).length};
}
function pkNilaiAkhir(n){
 if(!n)return null;var s=[1,2,3,4].map(function(i){return n['tp'+i]===''||n['tp'+i]==null?null:+n['tp'+i]}).filter(function(x){return x!==null&&!isNaN(x)});
 return s.length?Math.round(s.reduce(function(a,b){return a+b},0)/s.length*10)/10:null;
}
function pkPredikat(v){return v==null?'':v>=90?'Sangat baik':v>=75?'Baik':v>=60?'Cukup':'Perlu bimbingan'}

/* ---------- Pilihan (select) ----------
   Semua <select> PKL (isian formulir, saringan tab, dan pengaturan) dibuat lewat SATU pembangun bersama, bpSelect di js/komponen.js,
   supaya lembar pilihan buatan aplikasi (js/bank-pilihan.js) terpakai penuh: judul lembar (data-judul), keterangan kecil tiap pilihan
   (data-ket), kelompok (optgroup), pilihan kosong terpisah (value=""), pilihan nonaktif, dan kotak Cari (otomatis bila 8 pilihan atau lebih).
   Di sini hanya nama pendek PKL yang meneruskan ke pembangun itu, jadi sisa kode PKL tidak berubah. Bentuk data dan opsi: lihat komponen.js. */
function pkO(v,l,ket,off){return bpO(v,l,ket,off)}
function pkG(g,o){return bpG(g,o)}
function pkNorm(L){return bpNorm(L)}
function pkFlat(L){return bpFlat(L)}
function pkSelectHtml(attr,L,cur,opt){return bpSelect(attr,L,cur,opt)}
function pkUrutNama(a,b){return String(a.nama).localeCompare(String(b.nama),'id')}
function pkAktifTugas(sid,exc){return pkList('tugas').filter(function(t){return t.sid===sid&&t.status==='aktif'&&t.id!==exc})[0]||null}
function pkTerisi(tid,exc){return pkList('tugas').filter(function(t){return t.tempatId===tid&&t.status==='aktif'&&t.id!==exc}).length}
function pkBimbing(gid,exc){return pkList('tugas').filter(function(t){return t.guruId===gid&&t.status==='aktif'&&t.id!==exc}).length}
/* Siswa. ctx 'tugas': yang belum punya penempatan aktif lebih dulu, yang sudah punya dinonaktifkan (aturan satu penempatan aktif). ctx 'nilai': belum dinilai, sudah dinilai, belum ditempatkan. */
function pkOptSiswa(ctx,f){
 var exc=f&&f.id||'',cur=f&&f.sid||'',A=[],B=[],C=[];
 var sy=pkSidSaya();
 pkSiswaAll().filter(pkPeserta).forEach(function(u){
  if(sy&&ctx==='nilai'&&!sy[u.id])return;
  var lab=u.nama+(u.kelas?' ('+u.kelas+')':'');
  if(ctx==='nilai'){
   var n=pkList('nilai').filter(function(x){return x.sid===u.id})[0],tt=pkTugasSiswa(u.id),tn=tt?pkTempatNama(tt.tempatId):'';
   if(n)B.push(pkO(u.id,lab,'Nilai akhir '+(pkNilaiAkhir(n)==null?'-':pkNilaiAkhir(n))+(tn?' · '+tn:'')));
   else if(tt)A.push(pkO(u.id,lab,tn));
   else C.push(pkO(u.id,lab,'Belum ditempatkan'));
  }else{
   var tg=pkAktifTugas(u.id,exc);
   if(tg&&sy&&!sy[u.id])return;
   if(tg)B.push(pkO(u.id,lab,'Sudah aktif di '+pkTempatNama(tg.tempatId),true));else A.push(pkO(u.id,lab,''));
  }
 });
 var ada=pkSiswaAll().some(function(u){return u.id===cur});
 if(cur&&!ada){var uu=pkUser(cur);A.unshift(pkO(cur,uu?uu.nama+(uu.kelas?' ('+uu.kelas+')':''):'(siswa tidak ditemukan)','Akun tidak aktif'))}
 return [pkO('','(pilih siswa)')].concat(ctx==='nilai'?[pkG('Belum dinilai',A),pkG('Sudah dinilai',B),pkG('Belum ditempatkan',C)]:[pkG('Belum ditempatkan',A),pkG('Sudah punya penempatan aktif',B)]);
}
/* Tempat. ctx 'tugas': yang masih ada kuota lebih dulu, yang penuh dinonaktifkan. ctx 'kunjungan': yang perlu monitoring (lebih dari 30 hari tanpa monitoring) lebih dulu. */
function pkOptTempat(ctx,f){
 var exc=ctx==='tugas'&&f&&f.id||'',A=[],B=[],C=[];
 (ctx==='kunjungan'&&pkTempatSaya()||pkList('tempat')).slice().sort(pkUrutNama).forEach(function(t){
  var n=pkTerisi(t.id,exc),kuota=+t.kuota||0,isi=n+(kuota?'/'+kuota:'')+' siswa',ps=pkPksStatus(t),k=pkKunjunganAkhir(t.id),h=k?pkHariSejak(k.tanggal):null;
  if(ctx==='tugas'){
   var penuh=!!kuota&&n>=kuota;
   (penuh?B:A).push(pkO(t.id,t.nama,[t.kota,isi,ps[0]==='bad'?ps[1]:''].filter(Boolean).join(' · '),penuh));
  }else{
   (n?(h==null||h>30?A:B):C).push(pkO(t.id,t.nama,[t.kota,isi,k?'Terakhir dimonitor '+h+' hari lalu':'Belum pernah dimonitor'].filter(Boolean).join(' · ')));
  }
 });
 return [pkO('','(pilih tempat PKL)')].concat(ctx==='tugas'?[pkG('Masih ada kuota',A),pkG('Kuota penuh',B)]:[pkG('Perlu monitoring (lebih dari 30 hari)',A),pkG('Sudah dipantau',B),pkG('Belum ada siswa aktif',C)]);
}
/* Guru biasa hanya bisa memilih dirinya (dan nilai yang sudah tersimpan saat mengubah catatan). */
function pkGuruPilihan(cur){return pkHanyaBimbingan()?pkGuruAll().filter(function(u){return u.id===S.user.id||u.id===cur}):pkGuruAll()}
function pkOptGuru(f){
 return [pkO('','(pilih guru pembimbing)')].concat(pkGuruPilihan(f&&f.guruId).map(function(u){var n=pkBimbing(u.id,'');return pkO(u.id,u.nama,n?n+' siswa bimbingan aktif':'Belum membimbing siswa')}));
}
var PK_NEGERI=[['dalam','Dalam negeri'],['luar','Luar negeri']];
var PK_STATUS=[['aktif','Aktif','Dihitung dalam kuota tempat'],['selesai','Selesai','Tidak dihitung dalam kuota'],['dibatalkan','Dibatalkan','Tidak dihitung dalam kuota dan rekap']];
var PK_VERIF=[['','Belum diketahui'],['instruktur','Instruktur'],['guru','Guru pembimbing'],['keduanya','Instruktur dan guru']];
var PK_MODE=[['luring','Kunjungan langsung','Datang ke tempat PKL'],['daring','Daring (telepon/video)','Tanpa datang ke tempat PKL']];
/* Pilihan yang memicu perubahan isian lain. Mengembalikan true bila formulir perlu digambar ulang. */
var PK_HOOK={
 tugas:{tempatId:function(f,v){var tp=pkById('tempat',v);if(tp&&!f.instruktur)f.instruktur=tp.instruktur||'';return true}},
 kunjungan:{tempatId:function(f,v){if(f.guruId)return false;var g=pkList('tugas').filter(function(x){return x.tempatId===v&&x.status==='aktif'&&x.guruId})[0];if(!g)return false;f.guruId=g.guruId;return true}}
};
function pkKetPerbarui(t){
 try{var op=t.options&&t.options[t.selectedIndex],el=t.parentNode&&t.parentNode.querySelector&&t.parentNode.querySelector('[data-pkket]');if(!el)return;var k=op&&op.getAttribute&&op.getAttribute('data-ket')||'';el.textContent=k;el.hidden=!k}catch(x){}
}

/* ---------- Form generik ---------- */
function PF(k,l,t,x){return Object.assign({k:k,l:l,t:t||'text'},x||{})}
function pkSchema(k){
 var tp=pkTP(),
  S1=function(ctx){return {o:function(f){return pkOptSiswa(ctx,f)},jd:'Pilih siswa',cari:true,fb:'(siswa tidak ditemukan)'}},
  T1=function(ctx){return {o:function(f){return pkOptTempat(ctx,f)},jd:'Pilih tempat PKL',fb:'(tempat dihapus)'}},
  G1=function(){return {o:function(f){return pkOptGuru(f)},jd:'Pilih guru pembimbing',fb:'(guru tidak ditemukan)'}};
 return {
  koreksi:[PF('sid','Siswa','select',{r:1,o:pkOptKoreksi,jd:'Pilih siswa',cari:true}),PF('tanggal','Tanggal','date',{r:1}),PF('tipe','Catat sebagai','select',{r:1,o:PK_KOREKSI,jd:'Jenis koreksi'}),PF('cat','Alasan / keterangan','textarea',{r:1})],
  tempat:[PF('nama','Nama dunia kerja','text',{r:1}),PF('bidang','Bidang usaha / kompetensi yang dilatih'),PF('alamat','Alamat','textarea'),PF('kota','Kota/kabupaten'),
   PF('negeri','Lokasi','select',{o:PK_NEGERI,jd:'Lokasi tempat PKL'}),PF('telp','Telepon/WA kantor'),PF('pimpinan','Pimpinan/HRD'),PF('instruktur','Instruktur (pembimbing dunia kerja)'),
   PF('instrTelp','Kontak instruktur'),PF('kuota','Kuota siswa','number'),PF('jam','Jam kerja (siswa hanya shift pagi/siang)','text',{ph:'mis. 08.00-16.00'}),PF('hari','Hari kerja bengkel','select',{o:PK_HARI,jd:'Hari kerja'}),PF('libur','Tanggal libur bengkel (satu per baris: 2027-02-10, atau 2027-02-10 2027-02-12)','textarea'),
   PF('pks','No. perjanjian kerja sama (sekolah)'),PF('pksMitra','No. perjanjian kerja sama (dunia kerja)'),PF('pksMulai','Perjanjian berlaku mulai','date'),PF('pksSelesai','Perjanjian berlaku sampai','date'),
   PF('fasilitas','Fasilitas/insentif (transport, konsumsi, uang saku)','textarea'),PF('lat','Lintang lokasi (untuk cek lokasi absen)','text',{ph:'mis. -6.9175'}),PF('lng','Bujur lokasi','text',{ph:'mis. 107.6191'}),
   PF('radius','Radius lokasi absen (meter)','number',{ph:'200'}),PF('cat','Catatan','textarea')],
  tugas:[PF('sid','Siswa','select',Object.assign({r:1},S1('tugas'))),PF('tempatId','Tempat PKL','select',Object.assign({r:1},T1('tugas'))),PF('guruId','Guru pembimbing','select',G1('tugas')),PF('instruktur','Instruktur (kosongkan = ikut tempat)'),
   PF('mulai','Mulai PKL','date',{r:1}),PF('selesai','Selesai PKL','date',{r:1}),PF('status','Status','select',{o:PK_STATUS,jd:'Status penempatan'})],
  jurnal:[PF('tanggal','Tanggal','date',{r:1}),PF('unit','Unit kerja / pekerjaan','text',{r:1}),PF('uraian','Uraian kegiatan','textarea',{r:1}),PF('foto','Foto kegiatan','foto')],
  jurnalcat:[PF('cat','Catatan instruktur / pembimbing','textarea'),PF('verif','Diketahui oleh','select',{o:PK_VERIF,jd:'Diketahui oleh'})],
  kunjungan:[PF('tanggal','Tanggal','date',{r:1}),PF('tempatId','Tempat PKL','select',Object.assign({r:1},T1('kunjungan'))),PF('guruId','Guru pembimbing','select',G1('kunjungan')),
   PF('mode','Cara','select',{o:PK_MODE,jd:'Cara monitoring'}),PF('temuan','Temuan (penempatan, kesesuaian pekerjaan, kondisi siswa)','textarea'),PF('tindak','Tindak lanjut','textarea')],
  nilai:[PF('sid','Siswa','select',Object.assign({r:1},S1('nilai'))),PF('tp1','TP 1 · '+tp[0],'number',{ph:'0-100'}),PF('tp2','TP 2 · '+tp[1],'number',{ph:'0-100'}),PF('tp3','TP 3 · '+tp[2],'number',{ph:'0-100'}),PF('tp4','TP 4 · '+tp[3],'number',{ph:'0-100'}),
   PF('catGuru','Catatan guru pembimbing','textarea'),PF('catInstr','Catatan instruktur dunia kerja','textarea')]
 }[k]||[];
}
function pkField(fl,val,f){
 var n=' data-pkl="'+fl.k+'"',v=val==null?'':val,h;
 if(fl.t==='foto'){
  var w=pkFotoWajib('jurnal'),src=v?pkFotoSrc({id:(f&&f.id)||'',foto:v}):'';
  return '<div class="f">'+esc(fl.l)+(w?' *':' (opsional)')+'<div class="pk-row">'+(src?'<img class="pk-pv" src="'+src+'" alt="Foto kegiatan">':'<div class="pk-pv pk-kosong">'+(v?'Foto tersimpan':(w?'Foto wajib':'Belum ada foto'))+'</div>')+
   '<div style="display:grid;gap:8px"><button type="button" class="btn primary" data-act="pkl-fotoj">'+svg(ICO.camera||'',18)+' '+(v?'Ganti foto':'Ambil / pilih foto')+'</button>'+(v?'<button type="button" class="btn small danger" data-act="pkl-fotoj-hapus">Hapus foto</button>':'')+
   '<input type="file" accept="image/*" data-pklfotoj hidden></div></div></div>';
 }
}
/* data satu kolom formulir untuk react/src/features/pkl/Formulir.tsx */
function pkKolom(fl,val,f){
 var v=val==null?'':String(val);
 if(fl.t==='foto')return {t:'html',k:fl.k,html:pkField(fl,val,f)};
 var x={t:fl.t,k:fl.k,l:fl.l+(fl.r?' *':''),cur:v,ph:fl.ph};
 if(fl.t==='select'){
  var L=pkNorm(typeof fl.o==='function'?fl.o(f||{}):fl.o);
  if(v&&!pkFlat(L).some(function(o){return String(o.v)===v}))L=L.concat([pkO(v,fl.fb||'(data tidak ditemukan)','Pilih ulang')]);
  var sel=pkFlat(L).filter(function(o){return String(o.v)===v})[0];
  x.opsi=L;x.ket=sel&&sel.ket||'';x.judul=fl.jd||fl.l;x.cari=!!fl.cari;
 }
 return x;
}

/* ---------- Saringan (select) per tab ----------
   Tiap tab daftar punya baris saringan dari satu tabel (PK_SARING). Pilihannya diambil dari data tab itu sendiri, dengan jumlah data di keterangannya,
   dan saringan yang nilainya sudah tidak ada otomatis dikosongkan. Keadaan disimpan di PK.flt[tab][atribut]. */
var PK_SARING={tempat:['kota','bidang','pks','monitor','koord'],tugas:['tempat','kelas','guru','status'],absen:['tempat','kelas','siswa','tipe'],jurnal:['tempat','kelas','siswa','verif'],
 kunjungan:['tempat','guru','mode'],nilai:['kelas','tempat','siswa'],cek:['tempat','kelas','siswa'],rekap:['tempat','kelas','guru'],daftar:['kota','bidang']};
var PK_SL={tempat:['Tempat PKL','Semua tempat'],kelas:['Kelas','Semua kelas'],siswa:['Siswa','Semua siswa'],guru:['Guru pembimbing','Semua guru'],status:['Status','Semua status'],tipe:['Jenis absen','Semua jenis'],
 verif:['Catatan','Semua jurnal'],mode:['Cara','Semua cara'],kota:['Kota','Semua kota'],bidang:['Bidang usaha','Semua bidang'],pks:['Perjanjian','Semua status'],monitor:['Monitoring','Semua tempat'],koord:['Koordinat','Semua tempat']};
var PK_SATUAN={tempat:'tempat',tugas:'penempatan',absen:'catatan',jurnal:'jurnal',kunjungan:'monitoring',nilai:'nilai',cek:'siswa',rekap:'siswa',daftar:'tempat'};
var PK_TETAP={status:{aktif:'Aktif',selesai:'Selesai',dibatalkan:'Dibatalkan'},tipe:PK_TIPE,verif:{belum:'Belum diberi catatan',sudah:'Sudah diberi catatan'},mode:{luring:'Kunjungan langsung',daring:'Daring'},monitor:{perlu:'Perlu monitoring',aman:'Tidak perlu'},koord:{belum:'Belum berkoordinat',ada:'Sudah berkoordinat'}};
function pkAttr(a,o){
 if(a==='tempat')return o.tempatId||'';
 if(a==='kelas')return pkKl(o)||'';
 if(a==='siswa')return o.sid||'';
 if(a==='guru')return o.guruId||'';
 if(a==='status')return o.status||'aktif';
 if(a==='tipe')return o.tipe||'';
 if(a==='verif')return (o.verif||o.cat)?'sudah':'belum';
 if(a==='koord')return pkTempatBerkoordinat(o)?'ada':'belum';
 if(a==='mode')return o.mode==='daring'?'daring':'luring';
 if(a==='kota'||a==='bidang')return String(o[a]||'').trim().toLowerCase();
 if(a==='pks')return pkPksStatus(o)[1];
 if(a==='monitor'){var k=pkKunjunganAkhir(o.id),h=k?pkHariSejak(k.tanggal):null;return pkTerisi(o.id,'')&&(h==null||h>30)?'perlu':'aman'}
 return '';
}
function pkAttrLabel(a,v,o){
 if(a==='tempat')return pkTempatNama(v);
 if(a==='siswa')return pkNm(o);
 if(a==='guru'){var g=pkUser(v);return g?g.nama:(o.guruNama||v)}
 if(PK_TETAP[a])return PK_TETAP[a][v]||v;
 if(a==='kota'||a==='bidang')return String(o[a]||'').trim();
 return v;
}
function pkSaring(tab,recs,get){
 get=get||function(x){return x};
 var S0=PK.flt[tab]=PK.flt[tab]||{},item=[],aktif=0,out=recs,sat=PK_SATUAN[tab]||'data';
 (recs.length?PK_SARING[tab]||[]:[]).forEach(function(a){
  var cnt={},lab={},fixed=PK_TETAP[a];
  recs.forEach(function(r){var o=get(r),v=pkAttr(a,o);if(v===''||v==null)return;cnt[v]=(cnt[v]||0)+1;if(lab[v]===undefined)lab[v]=pkAttrLabel(a,v,o)});
  if(fixed)Object.keys(fixed).forEach(function(v){if(cnt[v]===undefined)cnt[v]=0;lab[v]=fixed[v]});
  var keys=Object.keys(lab);if(!fixed)keys.sort(function(x,y){return String(lab[x]).localeCompare(String(lab[y]),'id')});
  if(!keys.length)return;
  var cur=S0[a]||'';if(cur&&keys.indexOf(cur)<0){cur='';S0[a]=''}
  if(cur){aktif++;out=out.filter(function(r){return pkAttr(a,get(r))===cur})}
  item.push({kunci:a,label:PK_SL[a][0],judul:'Saring: '+PK_SL[a][0],cur:cur,opsi:[{v:'',l:PK_SL[a][1],ket:''}].concat(keys.map(function(v){return {v:v,l:String(lab[v]),ket:cnt[v]+' '+sat}}))});
 });
 (PK.sar=PK.sar||{})[tab]=item;
 return {list:out,aktif:aktif,bar:item.length?pkReact('saring','pk-saring-'+tab,{tab:tab,item:item})+(aktif?'<div class="note">Menampilkan '+out.length+' dari '+recs.length+' '+sat+'. <button type="button" class="btn small" data-act="pkl-flt-reset" data-v="'+tab+'">Setel ulang saringan</button></div>':''):''};
}
function pkDefault(k){
 var t=pkToday(),sy=pkHanyaBimbingan()?S.user.id:'';
 if(sy&&k==='kunjungan')return {tanggal:t,mode:'luring',guruId:sy};
 if(k==='tempat')return {negeri:'dalam',radius:200};
 if(k==='tugas')return {status:'aktif',mulai:t};
 if(k==='koreksi')return {tanggal:PK.ft||t,tipe:'masuk'};
 if(k==='jurnal'||k==='kunjungan')return {tanggal:t,mode:'luring'};
 return {};
}
var PK_JUDUL={koreksi:'Koreksi absen',tempat:'Tempat PKL',tugas:'Penempatan siswa',jurnal:'Jurnal kegiatan',jurnalcat:'Catatan jurnal',kunjungan:'Monitoring PKL',nilai:'Nilai PKL'};
/* Tombol Simpan/Batal ada di atas formulir (tidak perlu menggulir), disusul pesan galat tepat di bawahnya. */
function pkAksiAtas(aksi,label){
 var sb=!!PK.simpan,d=sb?' disabled':'';
 return '<div class="row pk-aksi" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-act="'+aksi+'"'+d+'>'+esc(sb?'Menyimpan…':label)+'</button><button type="button" class="btn" data-act="pkl-cancel"'+d+'>Batal</button></div>'+(PK.msg?'<div class="err">'+esc(PK.msg)+'</div>':'');
}
function pkFormView(){
 var k=PK.fk,sk=k==='jurnalcat'?'jurnalcat':k,F=pkSchema(sk),f=PK.f||{};
 var h='<div class="card"><b>'+esc(PK_JUDUL[k]||k)+(f.id?' · ubah':' · baru')+'</b>';
 if((k==='nilai'||k==='kunjungan')&&!f.id&&pkHanyaBimbingan()&&!(k==='nilai'?Object.keys(pkSidSaya()).length:pkTempatSaya().length))h+='<div class="note">Anda belum membimbing siswa, jadi belum ada pilihan. Minta Admin atau Wakasek Hubin menetapkan siswa bimbingan Anda.</div>';
 if(k==='jurnalcat'&&f.uraian)h+='<div class="note">'+esc(f.tanggal)+' · '+esc(f.unit||'')+' · '+esc(f.uraian)+'</div>';
 var kolom=[];
 F.forEach(function(fl){
  kolom.push(pkKolom(fl,f[fl.k],f));
  if(k==='tempat'&&fl.k==='lng')kolom.push({t:'html',k:'_lok',html:pkLokTools()});
  if(k==='tempat'&&fl.k==='pksSelesai')kolom.push({t:'html',k:'_surat',html:pkSuratTools(f)});
 });
 PK.formulir=kolom;
 h+=pkReact('formulir','pk-formulir',{id:k+':'+(f.id||'')+':'+(PK.fno||0),kolom:kolom});
 if(k==='nilai')h+='<div class="note" id="pk-na">'+pkNilaiTeks(f)+'</div>';
 return h+pkAksiAtas('pkl-save','Simpan')+'</div>';
}
function pkNilaiTeks(f){var v=pkNilaiAkhir(f);return v==null?'Nilai akhir: isi minimal satu TP (rata-rata keempat TP).':'Nilai akhir (rata-rata TP yang terisi): <b>'+v+'</b> · '+pkPredikat(v)}

/* ---------- Pengaturan PKL (admin) ----------
   Satu dokumen jenis 'setelan' per sekolah di koleksi pkl (dibaca semua pengguna login, ditulis guru/admin): zona absen, foto wajib per item, daftar tempat untuk siswa. */
var PK_SET0={tolak:'tolak',daftar:'belum',foto:{masuk:1,pulang:1,izin:0,sakit:0,jurnal:1}};
function pkSet(){
 var r=pkList('setelan')[0]||{};
 return {libur:String(r.libur||''),tolak:r.tolak==='tandai'?'tandai':'tolak',daftar:['selalu','belum','tidak'].indexOf(r.daftar)>-1?r.daftar:'belum',foto:Object.assign({},PK_SET0.foto,r.foto||{})};
}
function pkFotoWajib(k){return !!pkSet().foto[k]}
function pkSetSimpan(p){
 if(actRole()!=='admin')return;
 var cur=pkList('setelan')[0],o=cur?Object.assign({},cur):{id:'setelan_'+String((typeof schKode==='function'&&schKode())||'x').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,20)};
 if(p.foto)o.foto=Object.assign({},pkSet().foto,p.foto);
 ['tolak','daftar','libur'].forEach(function(k){if(p[k]!=null)o[k]=p[k]});
 pkPut('setelan',o).then(function(ok){toast(ok?'Pengaturan tersimpan.':'Pengaturan tersimpan di perangkat, akan dikirim saat online.');render()});
 render();
}
function pkTabSetelan(){return pkReact('setelan','pk-r-setelan',pkSetelanData)}
function pkSetelanData(){
 var st=pkSet(),FT=[['masuk','Absen masuk (selfie)'],['pulang','Absen pulang (selfie)'],['izin','Izin (foto surat/bukti)'],['sakit','Sakit (foto surat/bukti)'],['jurnal','Jurnal kegiatan (foto kegiatan)']];
 return {tolak:st.tolak,daftar:st.daftar,libur:st.libur||'',foto:FT.map(function(x){return [x[0],x[1],!!st.foto[x[0]]]})};
}

/* ---------- Koordinat tempat PKL: lokasi saya, peta, atau tempel dari Google Maps ----------
   Peta memakai Leaflet + OpenStreetMap, dimuat dari CDN hanya saat tombol "Pilih di peta" diketuk (tidak menambah beban halaman lain). */
var PK_LEAF={css:'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',js:'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
 cssSri:'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=',jsSri:'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='};
function pkLokTools(){
 return '<div class="pk-lok"><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn small" data-act="pkl-lok-gps">Pakai lokasi saya</button><button type="button" class="btn small" data-act="pkl-lok-peta">Pilih di peta</button></div>'+
  '<div class="note">'+esc(PK.lokMsg||'Atau tempel koordinat dari Google Maps (mis. -6.9175, 107.6191) ke kolom Lintang.')+'</div></div>';
}
function pkLokIsi(lat,lng,msg){PK.f.lat=(+lat).toFixed(6);PK.f.lng=(+lng).toFixed(6);PK.lokMsg=msg||'';render()}
function pkLokGps(){
 if(!navigator.geolocation){PK.lokMsg='Perangkat tidak mendukung lokasi.';return render()}
 PK.lokMsg='Mengambil lokasi…';render();
 navigator.geolocation.getCurrentPosition(function(p){pkLokIsi(p.coords.latitude,p.coords.longitude,'Lokasi terisi (akurasi ±'+Math.round(p.coords.accuracy)+' m). Pastikan Anda sedang berada di tempat PKL.')},
  function(){PK.lokMsg='Lokasi tidak tersedia. Aktifkan izin lokasi, atau pilih di peta.';render()},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
}
/* "-6.9175, 107.6191" atau tautan Google Maps lengkap (…@-6.9,107.6,17z, …!3d-6.9!4d107.6, ?q=-6.9,107.6) di kolom Lintang dipecah otomatis ke Lintang dan Bujur.
   Tautan pendek (maps.app.goo.gl) tidak bisa dibaca dari peramban: pkLokPendek memberi tahu agar koordinatnya disalin dari Maps. */
function pkLokTempel(v){
 var t=String(v||'').replace(/[()]/g,'').trim(),m=null,h=/https?:\/\/\S+/i.exec(t);
 if(h)t=h[0];
 if(/^https?:\/\//i.test(t)){
  var u=t;try{u=decodeURIComponent(t)}catch(e){}
  m=/!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/.exec(u)||/@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/.exec(u)||/[?&](?:q|ll|query|center|destination)=(-?\d{1,2}(?:\.\d+)?)[,+](-?\d{1,3}(?:\.\d+)?)/.exec(u);
 }else m=/^\s*(-?\d{1,3}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)\s*$/.exec(t);
 if(!m)return null;
 var la=+m[1].replace(',','.'),ln=+m[2].replace(',','.');
 return Math.abs(la)<=90&&Math.abs(ln)<=180?[la,ln]:null;
}
function pkLokPendek(v){return /https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(String(v||''))}
/* tautan pendek dibaca lewat fungsi foto-drive */
function pkLokBuka(v){
 if(typeof Cloud==='undefined'||!Cloud.on||typeof ldCall!=='function')return Promise.reject(new Error('Tautan pendek butuh koneksi ke server. Salin angka koordinatnya.'));
 return ldCall({action:'peta',url:String(v).trim()}).then(function(r){return [r.lat,r.lng]},function(e){throw /Aksi tidak dikenal/.test(e.message)?new Error('Fungsi foto-drive belum diperbarui. Deploy ulang dulu.'):e});
}
/* isian cepat koordinat di daftar Tempat PKL: simpan langsung tanpa membuka formulir */
function pkKoordSimpan(id){
 if(isLihat()){toast('Peran ini hanya dapat melihat data.');return}
 var o=pkById('tempat',id),v=(PK.kq&&PK.kq[id])||'';if(!o)return;
 var tp=pkLokTempel(v);
 if(!tp&&pkLokPendek(v)){toast('Membaca tautan…');return pkLokBuka(v).then(function(p){PK.kq[id]=p.join(', ');return pkKoordSimpan(id)},function(e){toast(e.message)})}
 if(!tp){toast('Koordinat tidak terbaca. Tempel angka seperti -6.9175, 107.6191 atau tautan Google Maps lengkap.');return}
 o.lat=+tp[0].toFixed(6);o.lng=+tp[1].toFixed(6);delete PK.kq[id];
 return pkPut('tempat',o).then(function(ok){toast('Koordinat '+(o.nama||'tempat')+(ok?' tersimpan.':' baru tersimpan di HP ini, belum terkirim: '+(o.err||'gagal')));render()});
}
function pkLeaflet(cb){
 if(typeof window!=='undefined'&&window.L&&window.L.map)return cb(true);
 if(PK._leaf){PK._leaf.push(cb);return}
 PK._leaf=[cb];
 var c=document.createElement('link'),s=document.createElement('script'),
  fin=function(ok){var q=PK._leaf;PK._leaf=null;if(!ok){try{c.remove();s.remove()}catch(e){}}q.forEach(function(f){f(ok)})};
 c.rel='stylesheet';c.href=PK_LEAF.css;c.integrity=PK_LEAF.cssSri;c.crossOrigin='anonymous';document.head.appendChild(c);
 s.src=PK_LEAF.js;s.integrity=PK_LEAF.jsSri;s.crossOrigin='anonymous';
 s.onload=function(){fin(!!(window.L&&window.L.map))};s.onerror=function(){fin(false)};document.head.appendChild(s);
}
function pkPeta(){
 var f=PK.f||{},la=parseFloat(String(f.lat==null?'':f.lat).replace(',','.')),ln=parseFloat(String(f.lng==null?'':f.lng).replace(',','.')),
  ada=isFinite(la)&&isFinite(ln)&&Math.abs(la)<=90&&Math.abs(ln)<=180,rad=+f.radius||200,pos=ada?[la,ln]:[-6.9175,107.6191],
  ov=document.createElement('div');
 ov.className='pk-peta';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Pilih lokasi di peta');
 ov.innerHTML='<div class="pk-peta-bar"><form class="pk-peta-cari"><input type="search" placeholder="Cari nama tempat atau alamat" aria-label="Cari lokasi" enterkeyhint="search"><button type="submit" class="btn small">Cari</button></form></div>'+
  '<div class="pk-peta-map" id="pk-peta-map"></div>'+
  '<div class="pk-peta-ft"><div class="note" data-pkp="info">Memuat peta…</div><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-pkp="ok">Gunakan lokasi ini</button><button type="button" class="btn" data-pkp="gps">Lokasi saya</button><button type="button" class="btn" data-pkp="x">Batal</button></div></div>';
 document.body.appendChild(ov);
 var info=ov.querySelector('[data-pkp="info"]'),map=null,cur=null,
  tutup=function(){if(map){try{map.remove()}catch(e){}}ov.remove()};
 ov.querySelector('[data-pkp="x"]').addEventListener('click',tutup);
 pkLeaflet(function(ok){
  if(!ok){info.textContent='Peta gagal dimuat (perlu internet). Gunakan "Pakai lokasi saya" atau tempel koordinat dari Google Maps ke kolom Lintang.';return}
  map=L.map('pk-peta-map').setView(pos,ada?17:13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  var mk=L.marker(pos,{draggable:true,icon:L.divIcon({className:'pk-pin',html:'<span></span>',iconSize:[28,28],iconAnchor:[14,28]})}).addTo(map),
   ring=L.circle(pos,{radius:rad,color:'#0a8f4e',weight:2,fillOpacity:.12}).addTo(map),
   set=function(a,b,geser){cur=[a,b];mk.setLatLng(cur);ring.setLatLng(cur);if(geser)map.setView(cur,Math.max(map.getZoom(),17));
    info.textContent='Lintang '+a.toFixed(6)+' · Bujur '+b.toFixed(6)+' · lingkaran hijau = radius absen '+rad+' m'};
  set(pos[0],pos[1]);if(!ada)info.textContent='Ketuk peta atau geser pin ke tempat PKL. Bisa juga cari alamat di atas.';
  map.on('click',function(e){set(e.latlng.lat,e.latlng.lng)});
  mk.on('dragend',function(){var p=mk.getLatLng();set(p.lat,p.lng)});
  setTimeout(function(){if(map)map.invalidateSize()},60);
  ov.querySelector('form').addEventListener('submit',function(e){
   e.preventDefault();var q=ov.querySelector('input').value.trim();if(!q)return;info.textContent='Mencari…';
   fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q='+encodeURIComponent(q)).then(function(r){return r.json()}).then(function(a){
    if(!a||!a[0]){info.textContent='Tempat tidak ditemukan. Coba kata kunci lain.';return}
    set(+a[0].lat,+a[0].lon,true);
   }).catch(function(){info.textContent='Pencarian gagal (perlu internet).'});
  });
  ov.querySelector('[data-pkp="gps"]').addEventListener('click',function(){
   if(!navigator.geolocation){info.textContent='Perangkat tidak mendukung lokasi.';return}
   info.textContent='Mengambil lokasi…';
   navigator.geolocation.getCurrentPosition(function(p){set(p.coords.latitude,p.coords.longitude,true)},function(){info.textContent='Lokasi tidak tersedia. Aktifkan izin lokasi.'},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  });
  ov.querySelector('[data-pkp="ok"]').addEventListener('click',function(){
   if(!cur)return;var a=cur[0],b=cur[1];tutup();pkLokIsi(a,b,'Lokasi dipilih dari peta.');
  });
 });
}

/* ---------- Surat perjanjian (PDF) ----------
   Pemindai kamera sudah dihapus dari aplikasi. Surat yang sudah terlanjur terlampir (pksFile: 'drive:<fileId>' atau data lokal) tetap
   bisa dibuka dan dilepas; surat baru diunggah sebagai berkas PDF dari HP (guru/admin). */
function pkSuratTools(f){
 var ada=!!f.pksFile,boleh=!isLihat();
 if(!ada&&!boleh)return '';
 return '<div class="pk-lok"><div class="note"><b>Surat perjanjian (PDF)</b><br>'+(ada?'Surat perjanjian sudah terlampir'+(f.pksHal?' ('+f.pksHal+' halaman)':'')+'.':'Belum ada surat. Pilih berkas PDF dari HP (maksimal 4 MB).')+'</div>'+
  (ada?'<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn small" data-act="pkl-surat-buka">Buka PDF</button>'+(boleh?'<button type="button" class="btn small danger" data-act="pkl-surat-hapus">Lepas</button>':'')+'</div>':'')+
  (boleh?'<label class="f">'+(ada?'Ganti berkas':'Unggah PDF')+'<input type="file" accept="application/pdf,.pdf" data-pksurat></label>':'')+'</div>';
}
function pkSuratUnggah(file){
 var f=PK.f;
 if(!file||!f||isLihat())return;
 if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf')return toast('Pilih berkas PDF.');
 if(file.size>4*1024*1024)return toast('PDF terlalu besar (maksimal 4 MB).');
 if(typeof ldCall!=='function')return toast('Unggah memerlukan koneksi ke server.');
 var r=new FileReader();
 r.onload=function(){
  var data='data:application/pdf;base64,'+String(r.result).split(',')[1];
  toast('Mengunggah surat…');
  ldCall({action:'upload',kind:'pks',data:data,nama:'PKS_'+(f.nama||'tempat')}).then(function(x){
   if(PK.f!==f)return toast('Formulir sudah ditutup. Unggah ulang suratnya.');
   f.pksFile='drive:'+x.fileId;f.pksHal='';render();toast('Surat terunggah. Ketuk Simpan.');
  }).catch(function(e){toast((e&&e.message)||'Unggah gagal.')});
 };
 r.readAsDataURL(file);
}
function pkBukaPdf(dataUrl,nama){
 var a=String(dataUrl).split(','),b=atob(a[1]||''),u=new Uint8Array(b.length),i;
 for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 var url=URL.createObjectURL(new Blob([u],{type:'application/pdf'})),w=window.open(url,'_blank');
 if(!w){var l=document.createElement('a');l.href=url;l.download=nama||'surat-perjanjian.pdf';document.body.appendChild(l);l.click();l.remove()}
 setTimeout(function(){URL.revokeObjectURL(url)},60000);
}
function pkSuratBuka(t){
 if(!t)return;
 if(t.data&&!t.pksFile)return pkBukaPdf(t.data);
 var ref=String(t.pksFile||'');
 if(ref.indexOf('data:')===0)return pkBukaPdf(ref,'surat-perjanjian-'+pkSlug(t.nama,30)+'.pdf');
 if(ref.indexOf('drive:')===0&&typeof ldCall==='function'){
  toast('Mengambil surat perjanjian…');
  ldCall({action:'getpks',docId:t.id,fileId:ref.slice(6)}).then(function(r){pkBukaPdf(r.data,'surat-perjanjian-'+pkSlug(t.nama,30)+'.pdf')}).catch(function(e){toast((e&&e.message)||'Surat tidak bisa dibuka.')});
  return;
 }
 toast('Belum ada surat perjanjian terlampir.');
}

/* ---------- Absen dengan selfie ---------- */
function pkGps(){
 PK.gps=null;
 if(!navigator.geolocation){PK.gpsMsg='Perangkat tidak mendukung lokasi.';return}
 PK.gpsMsg='Mengambil lokasi…';
 navigator.geolocation.getCurrentPosition(function(p){
  PK.gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy),t:Date.now()};PK.gpsMsg='';if(S.tab==='pkl'&&PK.mode==='absen')render();
 },function(){PK.gpsMsg='Lokasi tidak tersedia. Aktifkan izin lokasi agar kehadiran tercatat di tempat PKL.';if(S.tab==='pkl'&&PK.mode==='absen')render()},{enableHighAccuracy:true,timeout:12000,maximumAge:30000});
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
/* Shift malam: pulang setelah tengah malam dicatat pada tanggal masuknya (masuk belum pulang, kurang dari 18 jam). */
function pkMasukMalam(sid){
 var A=pkList('absen').filter(function(x){return x.sid===sid}),t=pkToday();
 if(A.some(function(x){return x.tanggal===t&&x.tipe==='masuk'}))return null;
 return A.filter(function(m){return m.tipe==='masuk'&&!m.koreksi&&m.tanggal<t&&Date.now()-m.ts<18*3600000&&!A.some(function(p){return p.tipe==='pulang'&&p.tanggal===m.tanggal})})[0]||null;
}
/* Masa PKL: absen harian kelas (js/absen-selfie.js) berlaku di luar masa ini, dan selama masa ini absen lewat Selfie PKL.
   pkSedangPkl = PKL berjalan SEKARANG (penempatan aktif, tanggal di antara Mulai dan Selesai) -> penempatan, atau null.
   pkMasaPkl = tanggal itu tercakup masa PKL siswa (untuk rekap harian lampau; penempatan yang sudah selesai tetap dihitung menurut tanggalnya). */
function pkSedangPkl(sid,tgl){
 var g=pkTugasSiswa(sid);tgl=tgl||pkToday();
 if(!g||g.status!=='aktif'||(g.mulai&&tgl<g.mulai)||(g.selesai&&tgl>g.selesai))return null;
 return g;
}
function pkMasaPkl(sid,tgl){
 return pkList('tugas').some(function(t){return t.sid===sid&&t.status!=='dibatalkan'&&(t.mulai?tgl>=t.mulai:t.status==='aktif')&&(t.selesai?tgl<=t.selesai:t.status==='aktif')});
}
/* Kunci absen: sebelum Mulai PKL semua jenis terkunci; sesudahnya jenis yang sudah tercatat terkunci (aturan sama dengan pemeriksaan di pkAbsenKirim) */
function pkAbsenKunci(sid){
 var t=pkToday(),tg=pkTugasSiswa(sid),mm=pkMasukMalam(sid),L=pkList('absen').filter(function(x){return x.sid===sid}),
  A=function(tgl){return L.filter(function(x){return x.tanggal===tgl})},cari=function(D,tp){return D.filter(function(x){return x.tipe===tp})[0]},
  hari=A(t),malam=mm?A(mm.tanggal):hari,K={masuk:'',pulang:'',izin:'',sakit:'',mulai:''},/* K.mulai = alasan kunci total: PKL belum mulai atau sudah selesai */
  tx=function(tp,a){return PK_TIPE[tp]+' sudah tercatat'+(a&&a.jam?' ('+a.jam+')':'')+'.'};
 if(tg&&!pkSedangPkl(sid,t)){
  var alasan=tg.status==='aktif'&&tg.mulai&&t<tg.mulai?'Absen PKL dibuka mulai '+tg.mulai+'. Sebelum itu, gunakan absen harian di Beranda.':'PKL sudah selesai. Gunakan absen harian di Beranda.';
  if(mm&&tg.status==='aktif'){K.masuk=K.izin=K.sakit=alasan;return K}/* masuk semalam yang belum pulang: Pulang masih boleh, sisanya terkunci */
  K.mulai=alasan;['masuk','pulang','izin','sakit'].forEach(function(k){K[k]=alasan});return K;
 }
 var m=cari(hari,'masuk'),pl=cari(malam,'pulang'),iz=cari(hari,'izin'),sk=cari(hari,'sakit');
 if(m)K.masuk=tx('masuk',m);
 if(pl)K.pulang=tx('pulang',pl);else if(!cari(malam,'masuk'))K.pulang='Absen masuk belum tercatat.';
 if(iz)K.izin=tx('izin',iz);if(sk)K.sakit=tx('sakit',sk);
 if(m&&pl){K.izin=K.izin||'Absen hari ini sudah lengkap.';K.sakit=K.sakit||'Absen hari ini sudah lengkap.'}
 return K;
}
/* Jurnal baru siswa dibuka setelah absen masuk pada tanggal itu (atau, lewat tengah malam, masuk kemarin yang belum pulang). Alasan kosong = boleh. Server memeriksa aturan yang sama (functions/foto-drive/src/catat.js). */
function pkBolehJurnal(sid,tgl){
 var tg=pkTugasSiswa(sid),t=pkToday();tgl=tgl||t;
 if(!tg)return 'Anda belum ditempatkan di tempat PKL.';
 if(tg.mulai&&tgl<tg.mulai)return 'Jurnal dibuka mulai '+tg.mulai+'.';
 if(tgl===t&&!pkSedangPkl(sid,t)&&!pkMasukMalam(sid))return 'PKL sudah selesai, jurnal baru ditutup.';
 if(pkList('absen').some(function(x){return x.sid===sid&&x.tanggal===tgl&&x.tipe==='masuk'&&!x.uji}))return '';
 if(tgl===t&&pkMasukMalam(sid))return '';
 return 'Tulis jurnal dibuka setelah absen masuk'+(tgl===t?' hari ini':' pada '+tgl)+'.';
}
function pkAbsenTerbuka(K){return ['masuk','pulang','izin','sakit'].filter(function(k){return !K[k]})}
/* Draf isian formulir: tersimpan otomatis di perangkat agar tidak hilang saat aplikasi ditutup atau dimuat ulang (tab dibuang peramban) */
var PK_DRAF='tbsm-pkl-draf',PK_DRAFNAMA={jurnal:'Jurnal kegiatan',jurnalcat:'Catatan jurnal',tempat:'Tempat PKL',tugas:'Penempatan',kunjungan:'Kunjungan',nilai:'Nilai'};
function pkDrafBaca(){try{var d=JSON.parse(localStorage.getItem(PK_DRAF)||'null');return d&&S.user&&d.uid===S.user.id&&d.k&&d.f?d:null}catch(e){return null}}
function pkDrafHapus(){clearTimeout(PK.drafT);PK.drafKotor=0;try{localStorage.removeItem(PK_DRAF)}catch(e){}}
function pkDrafSimpan(){
 clearTimeout(PK.drafT);if(!S.user||PK.mode!=='form'||!PK.f||!PK.fk||!PK.drafKotor)return;
 var o={uid:S.user.id,k:PK.fk,id:PK.f.id||'',f:PK.f,ts:Date.now()};
 try{localStorage.setItem(PK_DRAF,JSON.stringify(o))}catch(e){try{var g=Object.assign({},PK.f);delete g.foto;o.f=g;localStorage.setItem(PK_DRAF,JSON.stringify(o))}catch(e2){}}
}
function pkDrafTunda(){PK.drafKotor=1;clearTimeout(PK.drafT);PK.drafT=setTimeout(pkDrafSimpan,500)}
function pkDrafKartu(){
 var d=pkDrafBaca();if(!d)return '';
 var w=new Date(d.ts),jam=isNaN(w)?'':w.toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 return '<div class="card"><b>Isian belum disimpan</b><div class="note">'+esc(PK_DRAFNAMA[d.k]||d.k)+(jam?' · '+esc(jam):'')+'</div><div class="row" style="gap:8px"><button type="button" class="btn primary" data-act="pkl-draf-lanjut">Lanjutkan</button><button type="button" class="btn" data-act="pkl-draf-buang">Buang</button></div></div>';
}
function pkDrafLanjut(){
 var d=pkDrafBaca();if(!d)return;
 pkFormBuka(d.k,d.id||undefined);Object.assign(PK.f,d.f);PK.fno=(PK.fno||0)+1;PK.drafKotor=1;render();
}
function pkAbsenBuka(){
 var me=S.user.id,t=pkToday(),K=pkAbsenKunci(me),A=pkList('absen').filter(function(x){return x.sid===me&&x.tanggal===t}),has=function(tp){return A.some(function(x){return x.tipe===tp})};
 if(K.mulai){toast(K.mulai);return}
 var buka=pkAbsenTerbuka(K);if(!buka.length){toast('Absen hari ini sudah lengkap.');return}
 var pref=pkMasukMalam(me)||(has('masuk')&&!has('pulang'))?'pulang':'masuk',tipe=K[pref]?buka[0]:pref;
 PK.mode='absen';PK.msg='';PK.absenSesi=(PK.absenSesi||0)+1;PK.f={tipe:tipe,cat:'',foto:''};pkGps();render();
}
function pkAbsenFormData(){
 var f=PK.f||{},tg=pkTugasSiswa(S.user.id),tp=tg&&pkById('tempat',tg.tempatId),hadir=f.tipe==='masuk'||f.tipe==='pulang',wajib=pkFotoWajib(f.tipe),st=pkSet(),ada=pkTempatBerkoordinat(tp),g=PK.gps;
 return {sesi:PK.absenSesi||0,tanggal:pkToday(),jam:pkJam(),tempat:tp?tp.nama:'',tipe:f.tipe||'',
  jenis:Object.keys(PK_TIPE).map(function(k){return {k:k,l:PK_TIPE[k]}}),
  foto:f.foto||'',kosong:wajib?(hadir?'Selfie wajib':'Foto wajib'):'Foto surat/bukti (opsional)',tombol:f.foto?'Ulangi foto':(hadir?'Ambil selfie':'Ambil foto'),ikonKamera:svg(ICO.camera||'',18),
  lokasi:g?'Lokasi terbaca (akurasi ±'+g.acc+' m).':(PK.gpsMsg||'Lokasi belum terbaca.'),jarak:g&&ada?pkJarak(+tp.lat,+tp.lng,g.lat,g.lng):null,
  zona:hadir&&ada&&st.tolak==='tolak'?'Absen '+PK_TIPE[f.tipe].toLowerCase()+' hanya diterima di dalam zona tempat PKL (radius '+(+tp.radius||200)+' m).':'',
  cat:f.cat||'',labelCat:'Catatan'+(hadir?' (opsional)':' / keterangan *'),pesan:PK.msg||'',kirim:!!PK.kirim,tombolKirim:(function(K,tp){return PK.kirim?'Mengirim…':!K[tp]?'Kirim absen':K.mulai?'Belum dibuka':/lengkap/.test(K[tp])?'Sudah lengkap':/sudah/.test(K[tp])?PK_TIPE[tp]+' sudah tercatat':PK_TIPE[tp]+' belum bisa'})(pkAbsenKunci(S.user.id),f.tipe),kunci:pkAbsenKunci(S.user.id),kunciTeks:(function(K){var u=[];['masuk','pulang','izin','sakit'].forEach(function(k){if(K[k]&&u.indexOf(K[k])<0)u.push(K[k])});return u})(pkAbsenKunci(S.user.id))};
}
/* Layar absen siswa digambar React-TS (js/pkl-siswa-react.js); kamera, GPS, validasi, dan antrean offline tetap di sini. */
function pkAbsenView(){return pkReactMod('js/pkl-siswa-react.js','PklSiswa','absenform','pk-absenform',pkAbsenFormData)}
function pkTempatBerkoordinat(tp){return !!(tp&&tp.lat&&tp.lng&&!isNaN(+tp.lat)&&!isNaN(+tp.lng))}
/* Lokasi dianggap segar bila dibaca kurang dari 90 detik lalu; bila tidak, dibaca ulang sebelum zona absen masuk/pulang diperiksa. */
function pkGpsSegar(cb){
 if(!navigator.geolocation){PK.gps=null;return cb()}
 PK.gpsMsg='Memeriksa lokasi…';render();
 navigator.geolocation.getCurrentPosition(function(p){PK.gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy),t:Date.now()};PK.gpsMsg='';cb()},
  function(){PK.gps=null;PK.gpsMsg='Lokasi tidak tersedia. Aktifkan izin lokasi agar kehadiran tercatat di tempat PKL.';cb()},{enableHighAccuracy:true,timeout:12000,maximumAge:0});
}
/* PK.kirim: penjaga ketukan ganda (lihat aksKirim) */
function pkAbsenKirim(){
 if(PK.kirim)return;
 var f=PK.f||{},me=S.user,tg=pkTugasSiswa(me.id),t=pkToday(),tipe=f.tipe,hadir=tipe==='masuk'||tipe==='pulang',needFoto=pkFotoWajib(tipe);
 if(hadir&&f.foto&&!f.fotoLangsung){f.foto='';PK.msg='Ambil selfie langsung dari kamera.';return render()}
 if(actRole()!=='siswa'){PK.msg='Absen PKL hanya bisa diisi oleh siswa.';return render()}
 if(f.foto&&f.fotoTgl!==t){f.foto='';PK.msg='Foto bukan diambil hari ini. Ambil ulang.';return render()}
 if(!tg){PK.msg='Anda belum ditempatkan di tempat PKL. Hubungi guru pembimbing.';return render()}
 var K0=pkAbsenKunci(me.id);if(K0.mulai){PK.msg=K0.mulai;return render()}
 if(needFoto&&!f.foto){PK.msg=hadir?'Ambil selfie terlebih dahulu.':'Lampirkan foto terlebih dahulu.';return render()}
 if(!hadir&&!String(f.cat||'').trim()){PK.msg='Isi keterangan '+PK_TIPE[tipe].toLowerCase()+'.';return render()}
 var mm=tipe==='pulang'?pkMasukMalam(me.id):null,hariIni=t;if(mm)t=mm.tanggal;
 var A=pkList('absen').filter(function(x){return x.sid===me.id&&x.tanggal===t});
 if(A.some(function(x){return x.tipe===tipe&&(tipe==='masuk'||tipe==='pulang')})){PK.msg='Absen '+PK_TIPE[tipe].toLowerCase()+' hari ini sudah tercatat.';return render()}
 if(tipe==='pulang'&&!A.some(function(x){return x.tipe==='masuk'})){PK.msg='Absen masuk hari ini belum tercatat.';return render()}
 if((tipe==='izin'||tipe==='sakit')&&A.some(function(x){return x.tipe===tipe})){PK.msg='Keterangan '+PK_TIPE[tipe].toLowerCase()+' hari ini sudah tercatat.';return render()}
 var tp=pkById('tempat',tg.tempatId),ada=pkTempatBerkoordinat(tp),cek=hadir&&ada&&pkSet().tolak==='tolak';
 /* PK.kirim = penjaga ketukan ganda (lihat aksKirim): terkunci sejak ketukan pertama, sebelum cek lokasi yang bisa sampai 12 detik. gagal() membukanya lagi. */
 var tok=Date.now(),gagal=function(m){PK.kirim=0;PK.msg=m;render()};
 PK.kirim=tok;PK.msg='';render();
 setTimeout(function(){if(PK.kirim===tok&&PK.mode==='absen'){PK.kirim=0;PK.msg='Pengiriman terlalu lama. Periksa koneksi, lalu coba lagi.';render()}},30000);
 var lanjut=function(){
  if(PK.kirim!==tok)return;
  var g=PK.gps,jarak=null,lok='?',rad=tp&&(+tp.radius||200);
  if(g&&ada){jarak=pkJarak(+tp.lat,+tp.lng,g.lat,g.lng);lok=jarak<=rad+Math.min(g.acc||0,200)?'ya':'tidak'}
  if(cek){
   if(!g)return gagal('Lokasi belum terbaca. Aktifkan izin lokasi, ketuk Muat ulang lokasi, lalu kirim lagi.');
   if((g.acc||0)>500)return gagal('Akurasi lokasi terlalu rendah (±'+g.acc+' m). Pindah ke area terbuka, ketuk Muat ulang lokasi, lalu kirim lagi.');
   if(lok==='tidak')return gagal('Absen ditolak: Anda ±'+jarak+' m dari titik tempat PKL (batas '+rad+' m). Absen '+PK_TIPE[tipe].toLowerCase()+' hanya bisa di dalam zona tempat PKL. Bila Anda sudah di sana, ketuk Muat ulang lokasi lalu kirim lagi.');
  }
  var o={id:pkAbsId(me.id,t,tipe),sid:me.id,nama:me.nama,kelas:me.kelas||'',tanggal:t,jam:pkJam(),tipe:tipe,foto:f.foto||'',cat:String(f.cat||'').trim(),tempatId:tg.tempatId,lokasi:lok,
   lat:g?+g.lat.toFixed(5):null,lng:g?+g.lng.toFixed(5):null,acc:g?g.acc:null,jarak:jarak};
  if(t!==hariIni)o.malam=1;
  pkPut('absen',o).then(function(ok){if(PK.kirim!==tok)return;PK.kirim=0;PK.mode='list';PK.f=null;PK.msg='';if(o.dup){PK.loaded=true;setTimeout(pkLoad,0)}toast(o.dup?'Absen '+PK_TIPE[tipe].toLowerCase()+' hari ini sudah tercatat sebelumnya.':ok?'Absen '+PK_TIPE[tipe].toLowerCase()+' tercatat.':'Absen tersimpan di perangkat, akan dikirim saat online.');render()},function(e){if(PK.kirim!==tok)return;PK.kirim=0;toast('Absen gagal dikirim. Coba lagi.');render()});
 };
 if(cek&&(!PK.gps||(PK.gps.t&&Date.now()-PK.gps.t>90000)))return pkGpsSegar(lanjut);
 lanjut();
}

/* ---------- Tampilan siswa ---------- */
function pkPill(c,t){return '<span class="pill '+c+'">'+esc(t)+'</span>'}
function pkTempatCard(t,kecil){
 var ps=pkPksStatus(t),n=pkList('tugas').filter(function(x){return x.tempatId===t.id&&x.status==='aktif'}).length;
 return '<div class="note"><b>'+esc(t.nama)+'</b>'+(t.bidang?' · '+esc(t.bidang):'')+'<br>'+esc([t.alamat,t.kota].filter(Boolean).join(', '))+
  (t.instruktur?'<br>Instruktur: '+esc(t.instruktur)+(t.instrTelp?' ('+esc(t.instrTelp)+')':''):'')+(t.jam?'<br>Jam kerja: '+esc(t.jam):'')+'<br>Hari kerja: '+esc((PK_HARI.filter(function(x){return x[0]===(t.hari||'12345')})[0]||PK_HARI[0])[1])+
  (kecil?'':'<br>'+pkPill(ps[0],ps[1])+' '+pkPill('plain',n+(t.kuota?'/'+t.kuota:'')+' siswa'))+'</div>';
}
function pkSiswaData(){
 var me=S.user,tg=pkTugasSiswa(me.id),tp=tg&&pkById('tempat',tg.tempatId),t=pkToday(),
  mine=pkList('absen').filter(function(x){return x.sid===me.id}).sort(function(a,b){return b.ts-a.ts}),
  hr=mine.filter(function(x){return x.tanggal===t}),
  jr=pkList('jurnal').filter(function(x){return x.sid===me.id}).sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))||b.ts-a.ts}),
  mulai=tg&&tg.mulai||'',selesai=tg&&tg.selesai||'',
  /* absen di luar periode penempatan (dan data uji admin) tampil di riwayat tetapi tidak masuk hitungan Hadir; pkRekap memakai aturan yang sama */
  luar=function(a){return !a.uji&&!!((mulai&&a.tanggal<mulai)||(selesai&&a.tanggal>selesai))},
  d={idSiswa:me.id,ikonKamera:svg(ICO.camera||'',18),tempat:null,guru:'',instruktur:'',periode:'',
   belum:'Anda belum ditempatkan. Guru pembimbing akan menetapkan tempat PKL Anda'+(pkSet().daftar==='tidak'?'.':'; daftar tempat ada di bawah.'),hariIni:null,rekap:null};
 if(tg&&tp){
  var gu=tg.guruId&&pkUser(tg.guruId);
  d.tempat={nama:tp.nama||'',bidang:tp.bidang||'',alamat:[tp.alamat,tp.kota].filter(Boolean).join(', '),instruktur:tp.instruktur||'',instrTelp:tp.instrTelp||'',jam:tp.jam||'',
   hari:(PK_HARI.filter(function(x){return x[0]===(tp.hari||'12345')})[0]||PK_HARI[0])[1]};
  d.guru=gu?gu.nama:(tg.guruNama||'-');d.instruktur=tg.instruktur||'';d.periode=(tg.mulai||'-')+' s.d. '+(tg.selesai||'-');
 }
 if(tg){
  d.hariIni={tanggal:t,chips:Object.keys(PK_TIPE).map(function(k){var a=hr.filter(function(x){return x.tipe===k})[0];return a?{label:PK_TIPE[k],jam:a.jam||''}:null}).filter(Boolean)};
  var r=pkRekap(me.id);
  d.rekap={hadir:r.hadir,izin:r.izin,sakit:r.sakit,alpa:r.alpa,mulai:mulai,selesai:selesai,luarPeriode:mine.filter(luar).length};
 }
 var Kk=pkAbsenKunci(me.id),buka=pkAbsenTerbuka(Kk);d.absen={boleh:!Kk.mulai&&buka.length>0,alasan:Kk.mulai||(buka.length?'':'Absen hari ini sudah lengkap.')};
 var bj0=tg?pkBolehJurnal(me.id):'Anda belum ditempatkan di tempat PKL.';d.jurnalBuka={boleh:!bj0,alasan:Kk.mulai?'':bj0};
 d.riwayat=mine.slice(0,12).map(function(a){
  return {id:a.id,tipe:PK_TIPE[a.tipe]||a.tipe,tanggal:a.tanggal||'',jam:a.jam||'',foto:pkFotoSrc(a),fotoAda:!!(a.foto||a.fotoAda),
   lokasi:a.lokasi==='ya'?['ok','Di lokasi']:a.lokasi==='tidak'?['warn','Di luar lokasi'+(a.jarak!=null?' ±'+a.jarak+' m':'')]:null,
   cat:a.cat||'',terkirim:!!a.r,luarPeriode:luar(a),uji:!!a.uji,nama:a.nama||''};
 });
 d.jurnal=jr.slice(0,15).map(function(j){
  return {id:j.id,tanggal:j.tanggal||'',unit:j.unit||'',uraian:j.uraian||'',cat:j.cat||'',
   diketahui:j.verif?({instruktur:'instruktur',guru:'guru pembimbing',keduanya:'instruktur dan guru'}[j.verif]||j.verif):'',
   terkirim:!!j.r,foto:pkFotoSrc(j),fotoAda:!!(j.foto||j.fotoAda),bolehUbah:!j.verif&&Date.now()-j.ts<7*86400000};
 });
 return d;
}
/* Layar siswa digambar React-TS (js/pkl-siswa-react.js). Daftar tempat PKL tetap HTML karena memuat saringan bersama. */
function pkSiswaView(){
 var tg=pkTugasSiswa(S.user.id),h=pkIngatHtml()+pkReactMod('js/pkl-siswa-react.js','PklSiswa','siswa','pk-siswa',pkSiswaData());
 var T0=pkList('tempat').sort(pkUrutNama),Z=pkSaring('daftar',T0),T=Z.list,sd=pkSet().daftar;
 if(sd==='selalu'||(sd==='belum'&&!tg))h+='<div class="card"><details data-pkd="daftar"'+(PK.tOpen?' open':'')+'><summary><b>Daftar tempat PKL ('+T.length+(Z.aktif?' dari '+T0.length:'')+')</b></summary>'+Z.bar+(T.length?T.map(function(x){return pkTempatCard(x,false)}).join(''):'<div class="note">'+(T0.length?'Tidak ada tempat PKL yang cocok dengan saringan.':'Belum ada tempat PKL.')+'</div>')+'</details></div>';
 return h;
}
function pkThumb(a){var src=pkFotoSrc(a);return src?'<img class="pk-th" data-act="pkl-zoom" data-v="'+esc(a.id)+'" src="'+src+'" alt="Foto">':((a.foto||a.fotoAda)?'<div class="pk-th pk-kosong">foto</div>':'')}

/* ---------- Tampilan guru dan admin ---------- */
var PK_TABS=[['tempat','Tempat PKL'],['tugas','Penempatan'],['absen','Absensi'],['peta','Peta'],['jurnal','Jurnal'],['kunjungan','Monitoring'],['nilai','Nilai'],['cek','Kelengkapan'],['rekap','Rekap']];
/* Judul dan menu mengikuti tampilan Administrasi Akademik (kelas akd-*). Urutan tab = urutan tahap PKL. */
var PK_IKON={tempat:'<path d="M12 21s-6.5-5.600-6.500-11a6.500 6.500 0 0 1 13 0c0 5.4-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
 tugas:'<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6M16 11l2 2 3.500-4"/>',
 absen:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/>',
 jurnal:'<path d="M5 4.500h13v15H8a3 3 0 0 1-3-3zM9 9h6M9 12.500h6"/>',
 kunjungan:'<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="6" r="2.500"/><path d="M8.500 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.500"/>',
 nilai:'<path d="m12 4 2.400 5 5.400.700-4 3.800 1 5.400-4.800-2.700L7.200 19l1-5.400-4-3.800 5.400-.700z"/>',
 cek:'<path d="M4 7l1.700 1.700L9 5.500M4 16l1.700 1.700L9 14.500M12 7h8M12 16h8"/>',
 rekap:'<path d="M5 20V10M12 20V4M19 20v-7"/>',saya:'<circle cx="12" cy="8" r="3.500"/><path d="M5 20c0-3.900 3.100-7 7-7s7 3.100 7 7"/>'};
PK_IKON.peta='<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>';
PK_IKON.setelan='<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>';
function pkTabs(){return PK_TABS.concat(actRole()==='admin'?[['setelan','Pengaturan']]:[])}
function pkIkon(k,n){return typeof svg==='function'?svg(PK_IKON[k],n):''}
function pkMenuHtml(){
 return '<div class="akd-tabs pk-tabs" role="tablist" aria-label="Menu PKL">'+pkTabs().map(function(x){var on=PK.tab===x[0];return '<button type="button" role="tab" data-act="pkl-tab" data-v="'+x[0]+'" aria-selected="'+on+'" aria-pressed="'+on+'">'+pkIkon(x[0],16)+'<span>'+x[1]+'</span></button>'}).join('')+'</div>';
}
/* tab aktif digeser ke tengah setelah layar digambar ulang */
function pkTabTampak(){
 var bar=document.querySelector&&document.querySelector('.pk-tabs'),on=bar&&bar.querySelector('[aria-selected="true"]');
 if(on&&bar.scrollTo)bar.scrollTo({left:Math.max(0,on.offsetLeft-bar.offsetLeft-(bar.clientWidth-on.offsetWidth)/2)});
}
function pkTambah(k,label){return '<div class="row"><button type="button" class="btn small primary" data-act="pkl-new" data-k="'+k+'">+ '+esc(label)+'</button></div>'}
function pkAksi(k,id){return '<div class="row" style="gap:6px"><button type="button" class="btn small" data-act="pkl-edit" data-k="'+k+'" data-v="'+esc(id)+'">Ubah</button><button type="button" class="btn small danger" data-act="pkl-del" data-k="'+k+'" data-v="'+esc(id)+'">Hapus</button></div>'}
function pkRingkasData(){
 var t=pkToday(),T=pkListSaya('tempat'),G=pkListSaya('tugas').filter(function(x){return x.status==='aktif'&&!pkContohTersembunyi(x)}),A=pkListSaya('absen').filter(function(x){return x.tanggal===t&&x.tipe==='masuk'&&!x.uji}),
  J=pkListSaya('jurnal').filter(function(x){return !x.verif}),tel=T.filter(function(x){var k=pkKunjunganAkhir(x.id),n=G.filter(function(g){return g.tempatId===x.id}).length;if(!n)return false;var h=k?pkHariSejak(k.tanggal):999;return h>30}).length,
  bel=pkHanyaBimbingan()?null:pkSiswaAll().filter(pkPeserta).filter(function(u){return !pkTugasSiswa(u.id)}).length;
 var hadirSid=A.map(function(x){return x.sid}),wajib=G.filter(function(g){return hadirSid.indexOf(g.sid)>-1||pkMasukKerja(t,pkHariTempat(g.tempatId))}).length;
 return {kartu:[[['Tempat PKL',String(T.length)],['Siswa PKL',String(G.length),bel==null?'bimbingan Anda':bel+' belum ditempatkan'],['Hadir hari ini',A.length+'/'+wajib]],
  [['Jurnal baru',String(J.length),'menunggu catatan'],['Perlu dimonitor',String(tel),'> 30 hari'],['Nilai',String(pkListSaya('nilai').length),'sudah diisi']]]};
}
function pkRingkas(){return pkReact('ringkas','pk-r-ringkas',pkRingkasData)}
function pkStaffView(){
 if(PK.tab==='setelan'&&actRole()!=='admin')PK.tab='tempat';
 try{sessionStorage.setItem('pkTab',PK.tab)}catch(e){}
 var f={tempat:pkTabTempat,tugas:pkTabTugas,absen:pkTabAbsen,peta:pkTabPeta,jurnal:pkTabJurnal,kunjungan:pkTabKunjungan,nilai:pkTabNilai,cek:pkTabCek,rekap:pkTabRekap,setelan:pkTabSetelan}[PK.tab]||pkTabTempat;
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(pkTabTampak);
 return pkMenuHtml()+f()+pkRingkas();
}
/* Guru hanya melihat bengkel yang dibimbingnya (ada penempatan siswa atas namanya) dan bengkel yang ia tambahkan sendiri. Admin melihat semua. */
function pkTempatSaya(){
 if(actRole()!=='guru'||!S.user)return null;
 var id=S.user.id,ada={};
 pkList('tugas').forEach(function(g){if(g.guruId===id&&g.status!=='dibatalkan')ada[g.tempatId]=1});
 pkList('kunjungan').forEach(function(k){if(k.guruId===id)ada[k.tempatId]=1});
 return pkList('tempat').filter(function(t){return ada[t.id]||t.dibuatOleh===id});
}
/* Daftar untuk layar dan ekspor: guru biasa hanya memuat bimbingannya (penempatan atas namanya, siswa, absen, jurnal, nilai) dan tempat yang ia bimbing. Peran lain memuat semuanya.
   pkList tetap memuat semua untuk hitungan (kuota, penempatan) yang butuh data utuh. */
function pkSidSaya(){
 if(!pkHanyaBimbingan())return null;
 var id=S.user.id,s={};
 pkList('tugas').forEach(function(g){if(g.guruId===id&&g.status!=='dibatalkan')s[g.sid]=1});
 return s;
}
function pkListSaya(k){
 var L=pkList(k);
 if(!pkHanyaBimbingan())return L;
 var id=S.user.id,m={};
 if(k==='tugas')return L.filter(function(g){return g.guruId===id});
 if(k==='tempat'||k==='kunjungan'){
  (pkTempatSaya()||[]).forEach(function(t){m[t.id]=1});
  return L.filter(function(x){return k==='tempat'?m[x.id]:(m[x.tempatId]||x.guruId===id)});
 }
 if(k==='absen'||k==='jurnal'||k==='nilai'){var s=pkSidSaya();return L.filter(function(x){return s[x.sid]})}
 return L;
}
function pkKoordBanner(L){
 var n=L.filter(function(t){return !pkTempatBerkoordinat(t)}).length;if(!n||isLihat())return '';
 var f=(PK.flt.tempat||{}).koord==='belum';
 return '<div class="note"><b>'+n+' dari '+L.length+' tempat belum berkoordinat.</b> Absen di tempat itu tidak bisa dicek lokasinya. '+(f?'':'<button type="button" class="btn small" data-act="pkl-koord-belum">Tampilkan yang belum</button>')+'</div>';
}
function pkTempatData(){
 var L=PK._tempat||{T:[],kosong:''};
 return {kosong:L.kosong,tempat:L.T.map(function(t){
  var n=pkList('tugas').filter(function(x){return x.tempatId===t.id&&x.status==='aktif'}).length,k=pkKunjunganAkhir(t.id),h=k?pkHariSejak(k.tanggal):null;
  return {id:t.id,nama:t.nama||'',bidang:t.bidang||'',alamat:[t.alamat,t.kota].filter(Boolean).join(', '),instruktur:t.instruktur||'',instrTelp:String(t.instrTelp||''),jam:t.jam||'',
   hari:(PK_HARI.filter(function(x){return x[0]===(t.hari||'12345')})[0]||PK_HARI[0])[1],pks:pkPksStatus(t),jumlah:n+(t.kuota?'/'+t.kuota:'')+' siswa',
   info:[t.pks&&'PKS sekolah: '+t.pks,t.pksMitra&&'PKS mitra: '+t.pksMitra,t.pksSelesai&&'berlaku s.d. '+t.pksSelesai].filter(Boolean).join(' · '),fasilitas:t.fasilitas||'',
   monitor:k?'Monitoring terakhir '+k.tanggal+' ('+h+' hari lalu)':'Belum pernah dimonitor',perluMonitor:!!(n&&(h==null||h>30)),
   koord:!!(t.lat&&t.lng),bolehIsi:!isLihat(),isi:(PK.kq&&PK.kq[t.id])||'',surat:!!t.pksFile,aksi:pkAksi('tempat',t.id)};
 })};
}
function pkTabTempat(){
 var sy=pkTempatSaya(),T0=(sy||pkList('tempat')).sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')}),Z=pkSaring('tempat',T0),T=Z.list;
 PK._tempat={T:T,kosong:T0.length?'Tidak ada tempat PKL yang cocok dengan saringan.':(sy?'Anda belum membimbing bengkel mana pun.':'Belum ada tempat PKL.')};
 return '<div class="card"><b>'+(sy?'Bengkel bimbingan saya':'Daftar tempat PKL')+' ('+T.length+(Z.aktif?' dari '+T0.length:'')+')</b>'+(sy?'<div class="note">Hanya bengkel tempat siswa bimbingan Anda.</div>':'')+pkTambah('tempat','Tempat PKL baru')+(typeof pkxBar==='function'?pkxBar():'')+pkKoordBanner(T0)+Z.bar+pkReact('tempat','pk-tempat')+'</div>';
}
function pkTugasData(){
 var L=PK._tugas||{G:[],kosong:''};
 return {kosong:L.kosong,tugas:L.G.map(function(g){var gu=g.guruId&&pkUser(g.guruId);
  return {id:g.id,nama:pkNm(g)||'',kelas:pkKl(g)||'',tempat:pkTempatNama(g.tempatId),pembimbing:gu?gu.nama:(g.guruNama||'-'),instruktur:g.instruktur||'',
   periode:(g.mulai||'-')+' s.d. '+(g.selesai||'-'),status:g.status||'aktif',aksi:pkBolehTempatkan()?pkAksi('tugas',g.id):''};
 })};
}
function pkTabTugas(){
 var G0=pkListSaya('tugas').sort(function(a,b){return pkTempatNama(a.tempatId).localeCompare(pkTempatNama(b.tempatId),'id')||pkNm(a).localeCompare(pkNm(b),'id')}),Z=pkSaring('tugas',G0),G=Z.list,bel=pkHanyaBimbingan()?[]:pkSiswaAll().filter(pkPeserta).filter(function(u){return !pkTugasSiswa(u.id)});
 PK._tugas={G:G,kosong:G0.length?'Tidak ada penempatan yang cocok dengan saringan.':'Belum ada penempatan.'};
 return '<div class="card"><b>Penempatan siswa ('+G.length+(Z.aktif?' dari '+G0.length:'')+')</b>'+(pkBolehTempatkan()?pkTambah('tugas','Penempatan baru')+pkReact('tempatkan','pk-cepat'):'<div class="note">Penempatan diatur oleh Admin atau Wakasek Hubin.</div>')+(typeof pkoBar==='function'?pkoBar('tugas'):'')+Z.bar+
  (bel.length?'<details><summary class="note">'+bel.length+' siswa belum ditempatkan</summary><div class="note">'+bel.map(function(u){return esc(u.nama)+(u.kelas?' ('+esc(u.kelas)+')':'')}).join(', ')+'</div></details>':'')+
  pkReact('tugas','pk-tugas')+'</div>';
}
/* Daftar hadir satu kelas pada tanggal terpilih: semua siswa, termasuk yang belum absen */
function pkTabelHarian(){
 if(typeof pkoAbsenHari!=='function')return '';
 var L=pkoAbsenHari();if(!L.length)return '';
 var pill=function(st){return pkPill(st==='Hadir'?'ok':st==='Belum absen'||st==='Belum mulai'||st==='Selesai'?'plain':'warn',st)};
 return '<div class="akd-twrap"><table class="akd-tbl akd-tbl-l"><thead><tr><th>No</th><th>NIS</th><th>Nama Lengkap</th><th>Kelas</th><th>Tempat</th><th>Status</th><th>Masuk</th><th>Pulang</th><th>Lokasi</th></tr></thead><tbody>'+
  L.map(function(r,i){return '<tr><td>'+(i+1)+'</td><td>'+esc(r.nis||'-')+'</td><td>'+esc(r.nama)+'</td><td>'+esc(r.kelas)+'</td><td>'+(r.g.stub?'-':esc(pkTempatNama(r.g.tempatId)))+'</td><td>'+pill(r.status)+'</td><td>'+esc(r.masuk||'-')+'</td><td>'+esc(r.pulang||'-')+'</td><td>'+esc(r.lokasi||'-')+'</td></tr>'}).join('')+'</tbody></table></div>';
}
function pkAbsenData(){
 var L=PK._absen||{A:[],blm:[],total:0},H=typeof pkoAbsenHari==='function'?pkoAbsenHari():[];
 return {
  harian:H.map(function(r,i){return {no:i+1,nis:String(r.nis||'-'),nama:r.nama||'',kelas:r.kelas||'',tempat:r.g.stub?'-':pkTempatNama(r.g.tempatId),status:r.status,masuk:r.masuk||'-',pulang:r.pulang||'-',lokasi:r.lokasi||'-'}}),
  ringkas:L.A.length+(L.aktif?' dari '+L.total:'')+' catatan · '+L.blm.length+' siswa belum absen'+(L.blm.length?': '+L.blm.map(pkNm).join(', '):''),
  kosong:L.total?'Tidak ada catatan yang cocok dengan saringan.':'Belum ada absen pada tanggal ini.',
  catatan:L.A.map(function(a){
   return {id:a.id,foto:pkThumb(a),tipe:PK_TIPE[a.tipe]||a.tipe,tanggal:a.tanggal||'',jam:a.jam||'',nama:a.nama&&isStaff()?a.nama+(a.kelas?' ('+a.kelas+')':''):'',
    lokasi:a.lokasi==='ya'?['ok','Di lokasi']:a.lokasi==='tidak'?['warn','Di luar lokasi'+(a.jarak!=null?' ±'+a.jarak+' m':'')]:null,
    cat:a.cat||'',terkirim:!!a.r,tanda:pkTandaAbsen(a),hapus:actRole()==='admin'&&!a.koreksi};
  })};
}
function pkTabAbsen(){
 var d=PK.ft||pkToday(),A0=pkListSaya('absen').filter(function(x){return x.tanggal===d&&!(pkAkunUmum(x.nama)&&actRole()!=='admin')}).sort(function(a,b){return String(a.jam).localeCompare(String(b.jam))}),Z=pkSaring('absen',A0),A=Z.list,G=pkListSaya('tugas').filter(function(x){return x.status==='aktif'&&!pkContohTersembunyi(x)}),
  sdh={};A.forEach(function(x){if(!x.uji&&(x.tipe==='masuk'||x.tipe==='izin'||x.tipe==='sakit'))sdh[x.sid]=1});var blm=G.filter(function(g){return !sdh[g.sid]&&!(g.mulai&&d<g.mulai)&&!(g.selesai&&d>g.selesai)&&pkMasukKerja(d,pkHariTempat(g.tempatId))});
 PK._absen={A:A,blm:blm,total:A0.length,aktif:Z.aktif};
 return pkUjiKartu()+pkKoreksiKartu(d)+'<div class="card"><b>Absensi harian</b><label class="f">Tanggal<input type="date" data-pkft value="'+esc(d)+'"></label>'+(typeof pkoBar==='function'?pkoBar('absen'):'')+Z.bar+
  pkReact('absen','pk-absen')+'</div>';
}
/* tanda untuk guru: data uji, atau tanggal absen berbeda dengan tanggal diterima server (WIB) */
function pkTandaAbsen(a){
 if(a.koreksi)return '<div class="note"><span class="pill warn">Koreksi guru</span> '+esc(a.olehNama||'')+'</div>';
 if(a.malam)return '';
 if(a.uji)return '<div class="note"><span class="pill warn">Data uji coba admin</span> tidak dihitung di rekap</div>';
 if(!a.dibuat)return '';
 var s=new Date(Date.parse(a.dibuat)+7*3600000).toISOString().slice(0,10);
 if(s!==a.tanggal)return '<div class="note"><span class="pill warn">Periksa tanggal</span> diterima server '+esc(s)+' (offline atau jam HP tidak sesuai)</div>';
 /* tanggal cocok: periksa selisih menit. Toleransi: maju 5 menit (selisih jam kecil), terlambat 15 menit (unggah selfie di sinyal lemah). */
 var m=pkSelisihMnt(a);
 if(m===null)return '';
 if(m<-5)return '<div class="note"><span class="pill warn">Jam HP maju</span> ±'+pkFmtMnt(m)+' lebih awal dari jam server (jam HP tidak sesuai)</div>';
 if(m>15)return '<div class="note"><span class="pill warn">Terkirim terlambat</span> ±'+pkFmtMnt(m)+' setelah absen ditekan (offline, atau jam HP dimundurkan)</div>';
 return '';
}
/* fasilitas uji coba: hanya admin, tanpa selfie, selalu bertanda uji */
function pkUjiKartu(){
 if(actRole()!=='admin')return '';
 var G=pkList('tugas').filter(function(g){return g.status==='aktif'&&!pkContohTersembunyi(g)});
 return '<details class="card"><summary><b>Uji coba absen (khusus admin)</b></summary><div class="note">Data bertanda uji, tanpa selfie, tidak dihitung di rekap. Hapus setelah selesai menguji.</div>'+
  '<label class="f">Siswa<select id="pkuji-sid">'+G.map(function(g){return '<option value="'+esc(g.sid)+'">'+esc(pkNm(g))+'</option>'}).join('')+'</select></label>'+
  '<label class="f">Tanggal<input type="date" id="pkuji-tgl" max="'+pkToday()+'" value="'+pkToday()+'"></label>'+
  '<button type="button" class="btn small primary" data-act="pkl-uji"'+(G.length?'':' disabled')+'>Buat data uji (Masuk)</button></details>';
}
function pkUjiBuat(){
 if(actRole()!=='admin')return toast('Hanya admin.');
 var sid=(document.getElementById('pkuji-sid')||{}).value,tgl=(document.getElementById('pkuji-tgl')||{}).value,tg=sid&&pkTugasSiswa(sid);
 if(!tg||!/^\d{4}-\d{2}-\d{2}$/.test(tgl)||tgl>pkToday())return toast('Pilih siswa dan tanggal yang tidak melewati hari ini.');
 pkPut('absen',{id:uid(),sid:sid,nama:pkNm(tg),kelas:pkKl(tg),sekolah:tg.sekolah||'',tanggal:tgl,jam:pkJam(),tipe:'masuk',foto:'',cat:'Uji coba admin',tempatId:tg.tempatId,lokasi:'?',uji:true})
  .then(function(ok){toast(ok?'Data uji dibuat.':'Data uji tersimpan di perangkat, belum terkirim.');render()});
}
function pkJurnalData(){
 var L=PK._jurnal||{J:[],kosong:''};
 return {kosong:L.kosong,jurnal:L.J.map(function(j){
  return {id:j.id,tanggal:j.tanggal||'',unit:j.unit||'',nama:j.nama||'',uraian:j.uraian||'',cat:j.cat||'',diketahui:j.verif?({instruktur:'instruktur',guru:'guru pembimbing',keduanya:'instruktur dan guru'}[j.verif]||j.verif):'',terkirim:!!j.r,foto:pkThumb(j)};
 })};
}
function pkTabJurnal(){
 var J0=pkListSaya('jurnal').sort(function(a,b){return (a.verif?1:0)-(b.verif?1:0)||String(b.tanggal).localeCompare(String(a.tanggal))}),Z=pkSaring('jurnal',J0),J=Z.list.slice(0,60);
 PK._jurnal={J:J,kosong:J0.length?'Tidak ada jurnal yang cocok dengan saringan.':'Belum ada jurnal.'};
 return '<div class="card"><b>Jurnal kegiatan siswa ('+(Z.aktif?Z.list.length+' dari ':'')+J0.length+')</b><div class="note">Yang belum diberi catatan tampil lebih dulu. Maksimal 60 terbaru di layar; Excel dan PDF memuat semua yang tampil sesuai saringan.</div>'+(typeof pkoBar==='function'?pkoBar('jurnal'):'')+Z.bar+pkReact('jurnal','pk-jurnal')+'</div>';
}
function pkKunjunganData(){
 var L=PK._kunjungan||{K:[],kosong:''};
 return {kosong:L.kosong,kunjungan:L.K.map(function(k){var gu=k.guruId&&pkUser(k.guruId);
  return {id:k.id,tanggal:k.tanggal||'',tempat:pkTempatNama(k.tempatId),daring:k.mode==='daring',guru:gu?gu.nama:(k.guruNama||'-'),temuan:k.temuan||'',tindak:k.tindak||'',aksi:pkAksi('kunjungan',k.id)};
 })};
}
function pkTabKunjungan(){
 var K0=pkListSaya('kunjungan').sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))}),Z=pkSaring('kunjungan',K0),K=Z.list;
 PK._kunjungan={K:K,kosong:K0.length?'Tidak ada monitoring yang cocok dengan saringan.':'Belum ada monitoring.'};
 return '<div class="card"><b>Daftar monitoring ('+K.length+(Z.aktif?' dari '+K0.length:'')+')</b><div class="note">Panduan: guru pembimbing memantau minimal sebulan sekali (kunjungan atau komunikasi dengan dunia kerja).</div>'+pkTambah('kunjungan','Monitoring baru')+(typeof pkoBar==='function'?pkoBar('kunjungan'):'')+Z.bar+
  pkReact('kunjungan','pk-kunjungan')+'</div>';
}
function pkNilaiData(){
 var L=PK._nilai||{N:[],kosong:''};
 return {kosong:L.kosong,nilai:L.N.map(function(n){var v=pkNilaiAkhir(n),r=pkRekap(n.sid);
  return {id:n.id,nama:n.nama||'',kelas:n.kelas||'',tempat:pkTempatNama(n.tempatId),tp:[1,2,3,4].map(function(i){return 'TP'+i+': '+(n['tp'+i]===''||n['tp'+i]==null?'-':n['tp'+i])}).join(' · '),
   akhir:v==null?null:v,predikat:v==null?'':pkPredikat(v),hadir:'Kehadiran: sakit '+r.sakit+', izin '+r.izin+', tanpa keterangan '+r.alpa,catGuru:n.catGuru||'',catInstr:n.catInstr||'',
   aksi:pkAksi('nilai',n.id).replace('</div>','<button type="button" class="btn small" data-act="pkl-pdf-nilai" data-v="'+esc(n.sid)+'">PDF</button></div>')};
 })};
}
function pkTabNilai(){
 var N0=pkListSaya('nilai').sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')}),Z=pkSaring('nilai',N0),N=Z.list;
 PK.vis.nilai=N.map(function(x){return x.sid});
 PK._nilai={N:N,kosong:N0.length?'Tidak ada nilai yang cocok dengan saringan.':'Belum ada nilai.'};
 return '<div class="card"><b>Nilai PKL ('+N.length+(Z.aktif?' dari '+N0.length:'')+')</b><div class="note">Empat TP (Lampiran 4 dan 5 panduan). Kehadiran diambil otomatis dari absensi.</div>'+pkTambah('nilai','Nilai baru').replace('</div>',N.length?'<button type="button" class="btn small" data-act="pkl-pdf-nilai" data-v="semua">'+(Z.aktif?'PDF nilai yang tampil ('+N.length+')':'PDF semua nilai')+'</button></div>':'</div>')+(typeof pkoBar==='function'?pkoBar('nilai'):'')+Z.bar+
  pkReact('nilai','pk-nilai')+'</div>';
}
function pkCekOf(sid){return pkById('cek','cek_'+sid)}
function pkCekData(){
 var L=PK._cek||{G:[],kosong:''};
 return {kosong:L.kosong,daftar:PK_CEK.map(function(x){return [x[0],x[1]]}),siswa:L.G.map(function(g){var c=pkCekOf(g.sid)||{items:{}};
  return {sid:g.sid,nama:pkNm(g),tempat:pkTempatNama(g.tempatId),items:PK_CEK.map(function(x){return !!(c.items&&c.items[x[0]])})};
 })};
}
function pkTabCek(){
 var G0=pkListSaya('tugas').filter(function(x){return x.status!=='dibatalkan'}).sort(function(a,b){return pkNm(a).localeCompare(pkNm(b),'id')}),Z=pkSaring('cek',G0),G=Z.list;
 PK._cek={G:G,kosong:G0.length?'Tidak ada siswa yang cocok dengan saringan.':'Belum ada penempatan.'};
 return '<div class="card"><b>Kelengkapan PKL per siswa</b><div class="note">Centang saat dokumen atau tahapan sudah terpenuhi. Tersimpan otomatis.</div>'+(typeof pkoBar==='function'?pkoBar('cek'):'')+Z.bar+pkReact('cek','pk-cek')+'</div>';
}
/* Guru biasa (peran aktif guru) hanya memuat siswa bimbingannya; siswa yang belum ditempatkan hanya tampil bagi peran lain (admin). */
/* Penempatan siswa (tambah, ubah, hapus, impor) hanya Admin dan Wakasek Hubin; peran lain hanya melihat. */
function pkBolehTempatkan(){var r=actRole();return r==='admin'||r==='hubin'}
function pkHanyaBimbingan(){return actRole()==='guru'&&!!S.user}
function pkRekapBaris(){
 var T=pkList('tugas').filter(function(x){return x.status!=='dibatalkan'}),ada={},kt=pkHanyaBimbingan();
 T.forEach(function(g){ada[g.sid]=1});
 var G=T.filter(function(g){return !pkAkunUmum(pkNm(g))&&(!kt||g.guruId===S.user.id)});
 /* siswa kelas yang belum ditempatkan tetap muncul (baris tanpa tempat), kecuali bagi guru biasa */
 if(!kt)pkRosterSiswa().forEach(function(u){if(!ada[u.id])G.push({sid:u.id,nama:u.nama,kelas:u.kelas,sekolah:u.sekolah||'',tempatId:'',status:'',stub:true})});
 return G.map(function(g){
  var r=pkRekap(g.sid),n=pkList('nilai').filter(function(x){return x.sid===g.sid})[0],c=pkCekOf(g.sid),nc=c?PK_CEK.filter(function(x){return c.items&&c.items[x[0]]}).length:0,gu=g.guruId&&pkUser(g.guruId);
  return {g:g,r:r,nis:pkNisSiswa(pkUser(g.sid)),nama:pkNm(g),kelas:pkKl(g),nilai:n?pkNilaiAkhir(n):null,jurnal:pkList('jurnal').filter(function(x){return x.sid===g.sid}).length,cek:nc,guru:gu?gu.nama:(g.guruNama||'')};
 }).sort(pkBandingNis);
}
function pkRekapData(){
 return {baris:(PK._rekap||[]).map(function(x){return {sid:x.g.sid,nis:String(x.nis||'-'),nama:x.nama||'',kelas:x.kelas||'',tempat:x.g.stub?'-':pkTempatNama(x.g.tempatId),stub:!!x.g.stub,
  angka:[x.r.hadir,x.r.izin,x.r.sakit,x.r.alpa,x.r.luar,x.jurnal,x.cek+'/'+PK_CEK.length,x.nilai==null?'-':x.nilai]}})};
}
function pkTabRekap(){
 var R0=pkRekapBaris(),Z=pkSaring('rekap',R0,function(x){return x.g}),R=Z.list;
 PK._rekap=R;
 return '<div class="card"><b>Kehadiran bulanan</b>'+pkReact('rekap','pk-bulanan')+'</div><div class="card"><b>Rekap PKL per siswa'+(Z.aktif?' ('+R.length+' dari '+R0.length+')':'')+'</b><div class="row"><button type="button" class="btn small primary" data-act="pkl-xls">Unduh Excel</button></div>'+(typeof pkoBar==='function'?pkoBar('rekap'):'')+Z.bar+
  '<div class="note">'+(pkHanyaBimbingan()?'Hanya siswa bimbingan Anda yang tampil, urut NIS.':'Seluruh siswa kelas tampil, termasuk yang belum ditempatkan (Tempat "-"), urut NIS.')+' Tanpa keterangan = hari kerja bengkel sejak mulai PKL dikurangi hadir, izin, dan sakit (perkiraan; hari libur belum dikurangi).</div>'+
  pkReact('rekapsiswa','pk-rekapsiswa')+'</div>';
}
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


/* ---------- PDF: Daftar Nilai PKL (Lampiran 5) dan Jurnal PKL (Lampiran 2) ---------- */
function pkTgl(s){if(!s)return '-';var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}
function pkTglHari(s){if(!s)return '-';var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'short',year:'numeric'})}
function pkPdfSiap(){
 if(typeof needP==='function')return needP();
 if(window.jspdf&&window.jspdf.jsPDF)return true;toast('Pustaka PDF belum termuat.');return false;
}
var PK_TH={fillColor:[11,107,58],textColor:255,fontStyle:'bold'};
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
 doc.text('Bandung, '+new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),W-50,y,{align:'center'});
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
function pkIdentSiswa(sid){
 var u=pkUser(sid)||{},tg=pkTugasSiswa(sid),tp=tg&&pkById('tempat',tg.tempatId),gu=tg&&tg.guruId&&pkUser(tg.guruId),sc=typeof schEf==='function'?schEf():{};
 var nis='';try{nis=typeof akNis==='function'?akNis(u):''}catch(e){}
 return {u:u,tg:tg,tp:tp,guru:gu?gu.nama:(tg&&tg.guruNama)||'',instr:(tg&&tg.instruktur)||(tp&&tp.instruktur)||'',
  rows:[['Nama peserta didik',u.nama||'-'],['NISN/NIS',nis||'-'],['Kelas',u.kelas||'-'],['Semester',pkSemesterTeks(u.sekolah||(typeof schKode==='function'?schKode():''))],['Program keahlian',sc.program||'-'],['Tempat PKL',tp?tp.nama:'-'],
   ['Tanggal PKL','Mulai: '+pkTgl(tg&&tg.mulai)+'   Selesai: '+pkTgl(tg&&tg.selesai)],['Nama instruktur',(tg&&tg.instruktur)||(tp&&tp.instruktur)||'-'],['Nama pembimbing',gu?gu.nama:((tg&&tg.guruNama)||'-')]]};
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
function pkPdfNilai(sids){
 if(!pkPdfSiap())return;
 var L=sids.filter(function(sid){return pkList('nilai').some(function(x){return x.sid===sid})});
 if(!L.length){toast('Belum ada nilai PKL untuk dicetak.');return}
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
 L.forEach(function(sid,i){if(i)doc.addPage();pkPdfNilaiHal(doc,sid)});
 pkPdfFoot(doc);
 var u=pkUser(L[0]);doc.save('Nilai-PKL-'+(L.length>1?'semua':pkSlug((u&&u.nama)||'siswa',30))+'.pdf');
}
function pkJurnalSiswa(sid){return pkList('jurnal').filter(function(x){return x.sid===sid}).sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))})}
function pkPdfJurnalHal(doc,sid){
 var J=pkJurnalSiswa(sid),I=pkIdentSiswa(sid);
 pkKop(doc,'JURNAL KEGIATAN PRAKTIK KERJA LAPANGAN');
 var y=pkPdfIdent(doc,[I.rows[0],I.rows[2],I.rows[4],I.rows[5],I.rows[6],I.rows[7]],44)+4;
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:8.5,cellPadding:2,valign:'top'},headStyles:PK_TH,head:[['No','Hari/Tanggal','Unit kerja/Pekerjaan','Uraian kegiatan','Catatan']],
  body:J.map(function(j,i){return [String(i+1),pkAscii(pkTglHari(j.tanggal)),pkAscii(j.unit),pkAscii(j.uraian),pkAscii(j.cat||'')]}),columnStyles:{0:{cellWidth:8,halign:'center'},1:{cellWidth:30},2:{cellWidth:34},4:{cellWidth:38}}});
 pkTtd(doc,doc.lastAutoTable.finalY+10,['Guru Pembimbing',I.guru],['Instruktur Dunia Kerja',I.instr]);
}
function pkPdfJurnal(sid){
 if(!pkPdfSiap())return;
 var J=pkJurnalSiswa(sid),I=pkIdentSiswa(sid);
 if(!J.length){toast('Belum ada jurnal untuk dicetak.');return}
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
 pkPdfJurnalHal(doc,sid);
 pkPdfFoot(doc);
 doc.save('Jurnal-PKL-'+pkSlug((I.u&&I.u.nama)||'siswa',30)+'.pdf');
}

/* ---------- Tampilan utama ---------- */
var PK_CSS=document.createElement('style');
PK_CSS.textContent='.pk-judul{display:flex;flex-direction:column;gap:10px;margin-bottom:12px}.pk-judul .akd-ctx{flex-wrap:wrap}'+
 '.stats.pk-stats{gap:8px}.stats.pk-stats .card{padding:8px 10px;gap:0;align-content:start}.pk-stats .label,.pk-stats .note{font-size:12px;line-height:1.3;margin:0}.pk-stats b{font-size:18px;line-height:1.35}'+
 '.pk-row{display:flex;gap:10px;align-items:flex-start}.pk-pv{width:150px;aspect-ratio:3/4;object-fit:cover;border-radius:14px;border:1px solid var(--line);flex:none}'+
 '.pk-th{width:44px;height:58px;object-fit:cover;border-radius:8px;cursor:zoom-in;flex:none;border:1px solid var(--line)}.pk-kosong{display:flex;align-items:center;justify-content:center;text-align:center;font-size:12px;color:var(--muted);background:var(--surface)}'+
 '.pk-bar{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0}.pk-bar .f{margin:0}.pk-ket{display:block;margin-top:4px;font-size:12px;color:var(--muted)}.pk-ket[hidden]{display:none}'+
 '.pk-zoom{position:fixed;inset:0;z-index:1200;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:14px}.pk-zoom img{max-width:100%;max-height:100%;border-radius:12px}';
document.head.appendChild(PK_CSS);
/* Jadwal penyelenggaraan: peserta tingkat XII; Darul Fatwa semester 6, Medina semester 5. */
var PK_SEMESTER={DF:6,MEDINA:5};
function pkSemesterTeks(k){var n=PK_SEMESTER[String(k||'').toUpperCase()];return n?n+(n%2?' (ganjil)':' (genap)'):'-'}
function pkTingkatXII(kl){return /^\s*(XII|12)(?![IVX0-9])/i.test(String(kl||''))}
/* Siswa XI ke bawah tidak ditawarkan; yang sudah punya penempatan tetap tampil. */
function pkPeserta(u){return pkTingkatXII(u.kelas)||!!pkTugasSiswa(u.id)}
function pkJudulHtml(){
 var sk=typeof schNama==='function'?schNama():'',kd=typeof schKode==='function'?schKode():'',staf=isStaff();
 var d=new Date(),y=d.getMonth()>=6?d.getFullYear():d.getFullYear()-1;
 var tab=pkTabs().filter(function(x){return x[0]===PK.tab})[0]||PK_TABS[0];
 function pil(t,n){return '<span class="pill'+(n?' plain':'')+'">'+esc(t)+'</span>'}
 return '<div class="pk-judul"><div class="sechead akd-head"><span class="ico">'+pkIkon(staf?tab[0]:'saya',18)+'</span><div class="grow"><div class="akd-crumb">Praktik Kerja Lapangan</div><h2>'+(staf?tab[1]:'PKL saya')+'</h2></div></div>'+
  '<div class="row akd-ctx">'+pil('Tahun ajaran '+y+'/'+(y+1)+(PK_SEMESTER[kd]?' · Semester '+pkSemesterTeks(kd):''))+(sk?pil(sk,1):'')+pil('Kelas XII',1)+(isLihat()?pil('Hanya lihat',1):'')+'</div></div>';
}
function viewPkl(){
 if(!PK.loaded&&!PK.loading)setTimeout(pkLoad,0);
 var h=pkJudulHtml();
 if(PK.err.length)h+='<div class="err">'+PK.err.map(esc).join('<br>')+(PK.err.some(function(e){return /collection|not found|could not be found/i.test(e)})?'<br>Koleksi PKL belum dibuat di Appwrite. Jalankan: node tools/setup-appwrite.mjs --only=pkl,pkl_catat,pkl_nilai':'')+'</div>';
 if(PK.mode==='form')return h+pkFormView();
 if(PK.mode==='absen'&&!isStaff())return h+pkAbsenView();
 return h+pkDrafKartu()+(isStaff()?pkStaffView():pkSiswaView());
}
function pkFormBuka(k,id){
 var sk=k;PK.fk=k;PK.msg='';PK.lokMsg='';PK.drafKotor=0;PK.simpan=0;PK.fno=(PK.fno||0)+1;
 var rec=id?pkById(k==='jurnalcat'?'jurnal':k,id):null;
 PK.f=rec?Object.assign({},rec):Object.assign({},pkDefault(k));
 /* 0,0 = belum diisi: kosongkan agar tempelan tidak menyambung ke angka 0 */
 if(k==='tempat'&&+PK.f.lat===0&&+PK.f.lng===0){PK.f.lat='';PK.f.lng=''}
 PK.mode='form';render();
}
function pkSimpan(){
 if(PK.simpan)return;/* penjaga ketukan ganda (lihat aksKirim): jurnal baru berID acak, tanpa ini dua ketukan membuat dua catatan */
 var k=PK.fk,f=PK.f||{},F=pkSchema(k),dk=k==='jurnalcat'?'jurnal':k,me=S.user,miss=F.filter(function(x){return x.r&&!String(f[x.k]==null?'':f[x.k]).trim()}).map(function(x){return x.l});
 if(miss.length){PK.msg='Lengkapi: '+miss.join(', ');return render()}
 if(k==='jurnal'&&pkFotoWajib('jurnal')&&!f.foto){PK.msg='Lampirkan foto kegiatan.';return render()}
 if(k==='jurnal'&&!f.id&&actRole()==='siswa'){var bj=pkBolehJurnal(me.id,f.tanggal||pkToday());if(bj){PK.msg=bj;return render()}}
 if(k==='tugas'&&!pkBolehTempatkan()){PK.msg='Penempatan hanya diatur Admin atau Wakasek Hubin.';return render()}
 var o=Object.assign({},f);
 if(pkHanyaBimbingan()){
  if(k==='nilai'&&!pkSidSaya()[o.sid]){PK.msg='Nilai hanya untuk siswa bimbingan Anda.';return render()}
 }
 if(!o.id)o.id=(k==='nilai'?'':uid())||uid();
 if(k==='nilai'){
  for(var i=1;i<=4;i++){var v=o['tp'+i];if(v===''||v==null){o['tp'+i]=''}else{v=+v;if(isNaN(v)||v<0||v>100){PK.msg='Nilai TP harus 0 sampai 100.';return render()}o['tp'+i]=v}}
  var ex=pkList('nilai').filter(function(x){return x.sid===o.sid&&x.id!==o.id})[0];if(ex)o.id=ex.id;
 }
 if(['tugas','nilai'].indexOf(k)>-1){var u=pkUser(o.sid);if(u&&k==='nilai'){o.nama=u.nama;o.kelas=u.kelas||''}if(k==='tugas'){delete o.nama;delete o.kelas}
  var tg=pkTugasSiswa(o.sid);if(k==='nilai'&&tg)o.tempatId=tg.tempatId}
 if(k==='tugas'){
  if(o.mulai&&o.selesai&&o.selesai<o.mulai){PK.msg='Tanggal selesai lebih awal dari mulai.';return render()}
  var gu=o.guruId&&pkUser(o.guruId);o.guruNama=gu?gu.nama:'';
  if(!o.instruktur){var tp=pkById('tempat',o.tempatId);o.instruktur=tp&&tp.instruktur||''}
  var dup=pkList('tugas').filter(function(x){return x.sid===o.sid&&x.id!==o.id&&x.status==='aktif'})[0];if(dup&&o.status==='aktif'){PK.msg='Siswa ini sudah punya penempatan aktif. Ubah yang lama menjadi Selesai atau Dibatalkan.';return render()}
  var tp2=pkById('tempat',o.tempatId);if(tp2&&tp2.kuota&&o.status==='aktif'){var terisi=pkList('tugas').filter(function(x){return x.tempatId===o.tempatId&&x.status==='aktif'&&x.id!==o.id}).length;if(terisi>=+tp2.kuota){PK.msg='Kuota tempat ini ('+tp2.kuota+') sudah penuh.';return render()}}
 }
 if(k==='tempat'&&!o.dibuatOleh&&!pkById('tempat',o.id)&&me&&me.id)o.dibuatOleh=me.id;
 if(k==='tempat'){
  /* tempelan di salah satu kolom (pasangan angka atau tautan) dipecah saat simpan */
  var teks=[o.lat,o.lng].map(function(x){return String(x==null?'':x).trim()}),bukan=teks.filter(function(x){return x&&isNaN(+x.replace(',','.'))})[0];
  if(bukan){var ps=pkLokTempel(bukan);if(ps){o.lat=ps[0];o.lng=ps[1]}else if(pkLokPendek(bukan)){var fm=PK.f;PK.msg='Membaca tautan…';render();
    return pkLokBuka(bukan).then(function(p){if(PK.f!==fm||PK.mode!=='form')return;fm.lat=p[0];fm.lng=p[1];pkSimpan()},function(e){if(PK.f===fm){PK.msg=e.message;render()}})}
   else{PK.msg='Koordinat tidak terbaca. Contoh: -6.9175, 107.6191';return render()}}
  if(+o.lat===0&&+o.lng===0){o.lat='';o.lng=''}
  ['lat','lng'].forEach(function(x){if(o[x]!==''&&o[x]!=null){var n=+String(o[x]).replace(',','.');if(isNaN(n)){PK.msg='Koordinat harus berupa angka.';o.__bad=1}else o[x]=n}else delete o[x]});if(o.__bad)return render();
  if(o.kuota!==''&&o.kuota!=null)o.kuota=+o.kuota;else delete o.kuota;o.radius=+o.radius||200}
 if(k==='jurnal'||k==='jurnalcat'){
  if(k==='jurnal'){o.sid=o.sid||me.id;if(!isStaff()){o.nama=me.nama;o.kelas=me.kelas||''}var t3=pkTugasSiswa(o.sid);o.tempatId=o.tempatId||(t3&&t3.tempatId)||''}
  else{o.diberi=me.nama}
 }
 if(k==='kunjungan'){var g2=o.guruId&&pkUser(o.guruId);o.guruNama=g2?g2.nama:''}
 delete o.__bad;
 if(k==='koreksi'){
  if(!isStaff()||!pkOptKoreksi().some(function(x){return x&&x.v===o.sid})&&!pkTugasSiswa(o.sid)){PK.msg='Pilih siswa yang sudah ditempatkan.';return render()}
  if(o.tanggal>pkToday()){PK.msg='Tanggal belum lewat.';return render()}
  o.id='kr_'+o.tanggal.replace(/-/g,'')+o.sid.slice(0,24);o.nama=pkNm(o);o.kelas=pkKl(o);o.oleh=me.nama;
 }
 PK.simpan=1;render();
 pkPut(dk,o).then(function(ok){PK.simpan=0;pkDrafHapus();PK.mode='list';PK.f=null;PK.msg='';if(!ok)toast('Tersimpan di perangkat, akan dikirim saat online.');render()},function(e){PK.simpan=0;PK.msg='Gagal menyimpan. Coba lagi.';render()});
}
function pkCekToggle(sid,key,val){
 var c=pkCekOf(sid)||{id:'cek_'+sid,sid:sid,items:{}};c.items=c.items||{};c.items[key]=!!val;
 var u=pkUser(sid);c.nama=u?u.nama:c.nama||'';pkPut('cek',c);
}
function pkZoom(id){
 var a=pkById('absen',id)||pkById('jurnal',id),src=a&&pkFotoSrc(a);if(!src){toast('Foto sedang dimuat. Coba lagi sebentar.');return}
 var ov=document.createElement('div');ov.className='pk-zoom';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Selfie absen');
 ov.innerHTML='<img src="'+src+'" alt="Selfie '+esc(a.nama||'')+'">';ov.addEventListener('click',function(){ov.remove()});document.body.appendChild(ov);
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act^="pkl-"]');if(!b||!S.user)return;
 var a=b.dataset.act,k=b.dataset.k,v=b.dataset.v;
 if(isLihat()&&['pkl-new','pkl-edit','pkl-del','pkl-save','pkl-absen'].indexOf(a)>-1){toast('Peran ini hanya dapat melihat data.');return}
 if(k==='tugas'&&['pkl-new','pkl-edit','pkl-del'].indexOf(a)>-1&&!pkBolehTempatkan()){toast('Penempatan hanya diatur Admin atau Wakasek Hubin.');return}
 if(a==='pkl-tab'){PK.tab=v;render()}
 else if(a==='pkl-new'){var Kj=k==='jurnal'&&!isStaff()?pkBolehJurnal(S.user.id):'';if(Kj){toast(Kj);return}pkFormBuka(k)}
 else if(a==='pkl-edit')pkFormBuka(k,v);
 else if(a==='pkl-cancel'){if(PK.mode==='form')pkDrafHapus();PK.mode='list';PK.f=null;PK.msg='';render()}
 else if(a==='pkl-save')pkSimpan();
 else if(a==='pkl-del'){
  if(k==='absen'&&actRole()!=='admin'){toast('Hanya admin yang boleh menghapus absen.');return}
  var dk=k;if(typeof uiConfirm==='function')uiConfirm('Hapus data ini?\nData yang dihapus tidak bisa dikembalikan.').then(function(ok){if(ok)pkDel(dk,v).then(render)});else pkDel(dk,v).then(render);
 }
 else if(a==='pkl-uji')pkUjiBuat();
 else if(a==='pkl-absen')pkAbsenBuka();
 else if(a==='pkl-tipe'){var Kt=pkAbsenKunci(S.user.id);if(Kt[v]){toast(Kt[v]);return}PK.f.tipe=v;PK.msg='';render()}
 else if(a==='pkl-draf-lanjut')pkDrafLanjut();
 else if(a==='pkl-draf-buang'){pkDrafHapus();render()}
 else if(a==='pkl-gps'){pkGps();render()}
 else if(a==='pkl-lok-gps')pkLokGps();
 else if(a==='pkl-fotoj'){var fj=document.querySelector('[data-pklfotoj]');if(fj)fj.click()}
 else if(a==='pkl-fotoj-hapus'){PK.f.foto='';render()}
 else if(a==='pkl-surat-buka')pkSuratBuka(PK.f);
 else if(a==='pkl-surat-lihat')pkSuratBuka(pkById('tempat',v));
 else if(a==='pkl-surat-hapus'){PK.f.pksFile='';PK.f.pksHal='';render()}
 else if(a==='pkl-lok-peta')pkPeta();
 else if(a==='pkl-selfie'){
  var hd3=PK.f&&(PK.f.tipe==='masuk'||PK.f.tipe==='pulang');
  /* kamera langsung di dalam aplikasi (tanpa menyimpan ke galeri): selfie = kamera depan, foto bukti = kamera belakang */
  if(typeof ldOpenCam==='function')ldOpenCam(function(file){pklFotoTerima(file,null)},hd3?'user':'environment');
  else{var inp=document.querySelector('[data-pklfoto]');if(inp)inp.click()}}
 else if(a==='pkl-absen-kirim')pkAbsenKirim();
 else if(a==='pkl-zoom')pkZoom(v);
 else if(a==='pkl-xls')pkXls();
 else if(a==='pkl-pdf-nilai'){if(!isStaff())return;pkPdfNilai(v==='semua'?(PK.vis.nilai||pkList('nilai').map(function(x){return x.sid})):[v])}
 else if(a==='pkl-flt-reset'){PK.flt[v]={};render()}
 else if(a==='pkl-koord-belum'){(PK.flt.tempat=PK.flt.tempat||{}).koord='belum';render()}
 else if(a==='pkl-koord-simpan')pkKoordSimpan(v)
 else if(a==='pkl-pdf-jurnal'){if(!isStaff()&&v!==S.user.id)return;pkPdfJurnal(v)}
});
document.addEventListener('input',function(e){
 var t=e.target;if(t&&t.dataset&&t.dataset.pkkoord){(PK.kq=PK.kq||{})[t.dataset.pkkoord]=t.value;return}
 if(!t||!t.dataset||PK.mode==='list')return;
 if(t.dataset.pkl==='lat'&&PK.fk==='tempat'&&PK.f){var tp=pkLokTempel(t.value);if(tp){pkLokIsi(tp[0],tp[1],'Koordinat dari Google Maps terbaca.');return}}
  if(t.dataset.pkl&&PK.f){PK.f[t.dataset.pkl]=t.value;if(PK.mode==='form')pkDrafTunda();if(PK.fk==='nilai'&&/^tp[1-4]$/.test(t.dataset.pkl)){var el=document.getElementById('pk-na');if(el)el.innerHTML=pkNilaiTeks(PK.f)}}
});
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.getAttribute&&d.getAttribute('data-pkd')==='daftar')PK.tOpen=!!d.open},true);
document.addEventListener('change',function(e){
 if(e.target&&e.target.dataset&&e.target.dataset.pksurat!==undefined){pkSuratUnggah(e.target.files&&e.target.files[0]);return}
 var t=e.target;if(!t||!t.dataset||!S.user)return;
 if(t.dataset.pkset!==undefined){var sp={};sp[t.dataset.pkset]=t.value;pkSetSimpan(sp);return}
 if(t.dataset.pksetf!==undefined){var sf={};sf[t.dataset.pksetf]=t.checked?1:0;pkSetSimpan({foto:sf});return}
 if(t.dataset.pkfilter!==undefined&&t.tagName==='SELECT'){
  var pf=String(t.dataset.pkfilter).split(':');(PK.flt[pf[0]]=PK.flt[pf[0]]||{})[pf[1]]=t.value;render();
 }else if(t.dataset.pkl&&PK.f&&t.tagName==='SELECT'){
  PK.f[t.dataset.pkl]=t.value;if(PK.mode==='form')pkDrafTunda();
  var hk=(PK_HOOK[PK.fk]||{})[t.dataset.pkl];
  if(hk&&hk(PK.f,t.value))render();else pkKetPerbarui(t);
 }else if(t.dataset.pklfoto!==undefined&&t.files&&t.files[0]){
  pklFotoTerima(t.files[0],t);
 }else if(t.dataset.pklfotoj!==undefined&&t.files&&t.files[0]){
  pkCompress(t.files[0],function(u){if(!u){PK.msg='Foto gagal diproses. Coba lagi.';render();return}PK.f.foto=u;PK.msg='';if(PK.mode==='form')pkDrafTunda();render()});
 }else if(t.dataset.pkft!==undefined){PK.ft=t.value;render()}
 else if(t.dataset.pkcek!==undefined){if(isLihat()){toast('Peran ini hanya dapat melihat data.');t.checked=!t.checked;return}pkCekToggle(t.dataset.pkcek,t.dataset.i,t.checked)}
 else if(false)pkCekToggle(t.dataset.pkcek,t.dataset.i,t.checked);
});

/* ---- Menu, tab, dan tombol kembali ---- */
var _viewKatP=viewKatalog;
viewKatalog=function(){
 if(S.tab==='pkl'&&S.user)return viewPkl();
 return _viewKatP.apply(this,arguments);
};
if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('pkl')<0)NAVTABS.push('pkl');
/* Menu PKL disembunyikan dari guru yang bukan pembimbing (tidak ada penempatan atas namanya, selain yang dibatalkan).
   Hasil terakhir diingat per akun agar menu tidak berkedip. Belum pernah diketahui (mis. offline) = tetap tampil. */
var PKB={id:''};
function pkBimbingKunci(){return 'tbsm-pkl-bimb.'+((S.user&&S.user.id)||'')}
function pkAdaBimbingan(){var id=S.user.id;return pkList('tugas').some(function(g){return g.guruId===id&&g.status!=='dibatalkan'})}
function pkSembunyi(){
 if(!S.user||actRole()!=='guru')return false;
 if(pkAdaBimbingan())return false;
 try{return localStorage.getItem(pkBimbingKunci())==='0'}catch(e){return false}
}
/* Dipanggil pkLoad sesudah memuat. Gagal atau offline tidak mengubah catatan. */
function pkCatatBimbingan(){
 if(!S.user||actRole()!=='guru')return;
 PKB.id=S.user.id;
 if(PK.err.length||(Cloud.on&&navigator.onLine===false))return;
 try{localStorage.setItem(pkBimbingKunci(),pkAdaBimbingan()?'1':'0')}catch(e){}
}
/* Sekali per akun tiap aplikasi dibuka: ambil data PKL agar status pembimbing diketahui sebelum tab PKL dibuka. */
function pkCekBimbingan(){
 if(!S.user||actRole()!=='guru'||PKB.id===S.user.id||PK.loading)return;
 var dulu=pkSembunyi();PKB.id=S.user.id;
 Promise.resolve(pkLoad()).then(function(){if(pkSembunyi()!==dulu&&(S.tab==='beranda'||S.tab==='pkl'))render()},function(){});
}
var _renderP=render;
render=function(){
 if(S.user&&S.tab==='pkl'&&pkSembunyi())S.tab='beranda';
 pkCekBimbingan();
 _renderP.apply(this,arguments);
 try{
  if(!S.user)return;
  var sb=document.querySelector('.sbody');if(!sb||pkSembunyi()||sb.querySelector('[data-v="pkl"]'))return;
  var cur=S.tab==='pkl'?'pkl':'';
  var html='<button type="button" class="srow" data-act="menu" data-v="pkl"'+(cur?' aria-current="page"':'')+'><span class="ico">'+svg(ICO.pkl,22)+'</span><span class="st"><b>PKL</b><small>'+(isStaff()?'Tempat, penempatan, absensi selfie, nilai':'Absen selfie, jurnal, tempat PKL')+'</small></span>'+svg(ICO.chev,18)+'</button>';
  var ks=sb.querySelectorAll('[data-v^="kelas:"]'),ref=ks.length?ks[ks.length-1]:null;
  if(ref)ref.insertAdjacentHTML('afterend',html);else sb.insertAdjacentHTML('beforeend',html);
 }catch(err){}
};
window.addEventListener('load',function(){
 if(typeof bkBack!=='function')return;
 var b0=bkBack;
 bkBack=function(){
  if(S.user&&S.tab==='pkl'&&PK.mode!=='list'&&!document.querySelector('.ui-ov,.pk-zoom')){PK.mode='list';PK.f=null;PK.msg='';render();return}
  return b0.apply(this,arguments);
 };
});

/* Foto absen PKL dari kamera langsung (ldOpenCam) atau dari input cadangan. Selfie masuk/pulang harus baru dipotret: berkas lama dari galeri ditolak (batas 10 menit); izin/sakit boleh melampirkan surat lama. */
function pklFotoTerima(file,inp){
 if(!file||!PK.f)return;
 var hdr=PK.f.tipe==='masuk'||PK.f.tipe==='pulang';
 if(hdr&&Math.abs(Date.now()-(file.lastModified||0))>600000){PK.f.foto='';PK.msg='Foto lama tidak bisa dipakai. Ambil selfie langsung dari kamera.';if(inp)inp.value='';render();return}
 pkCompress(file,function(u){if(!u){PK.msg='Foto gagal diproses. Coba lagi.';render();return}PK.f.foto=u;PK.f.fotoTgl=pkToday();PK.f.fotoLangsung=hdr;PK.msg='';render()});
}

/* ---------- Peta Pantau PKL (React-TS, sumber di react/src; dimuat hanya saat tab dibuka) ---------- */
/* Disusun dari data yang sudah dimuat: tidak menambah read Appwrite. Guru hanya bengkel bimbingannya. */
function pkPetaData(){
 var d=PK.ft||pkToday(),sy=pkTempatSaya(),A={},T={};
 var angka=function(x){return x===''||x==null||isNaN(+x)?null:+x};
 pkList('absen').forEach(function(a){if(a.tanggal===d&&!a.uji)(A[a.sid]=A[a.sid]||{})[a.tipe]=a});
 (sy||pkList('tempat')).forEach(function(t){T[t.id]={id:t.id,nama:t.nama||'',pembimbing:[],lat:angka(t.lat),lng:angka(t.lng),radius:+t.radius||200,siswa:[]}});
 pkList('tugas').forEach(function(g){
  var b=T[g.tempatId];if(!b||g.status!=='aktif'||(sy&&g.guruId!==S.user.id)||pkContohTersembunyi(g))return;
  var x=A[g.sid]||{},m=x.masuk,gu=g.guruId&&pkUser(g.guruId),nm=(gu&&gu.nama)||g.guruNama||'';
  if(nm&&b.pembimbing.indexOf(nm)<0)b.pembimbing.push(nm);
  b.siswa.push({id:g.sid,nama:pkNm(g),kelas:pkKl(g),status:x.izin?'izin':x.sakit?'sakit':m?(m.lokasi==='tidak'?'luar':'hadir'):pkMasukKerja(d,pkHariTempat(g.tempatId))?'belum':'libur',
   masuk:m?m.jam||'':'',pulang:x.pulang?x.pulang.jam||'':'',lat:m?angka(m.lat):null,lng:m?angka(m.lng):null});
 });
 return {tanggal:d,bengkel:Object.keys(T).map(function(k){var b=T[k];b.pembimbing=b.pembimbing.join(', ');return b}).sort(function(a,b){return a.nama.localeCompare(b.nama,'id')})};
}
function pkPetaPasang(){
 var slot=document.getElementById('pk-peta');if(!slot)return;
 if(!PK._petaEl){PK._petaEl=document.createElement('div');PK._petaEl.textContent='Memuat peta…'}
 slot.appendChild(PK._petaEl);
 muatMalas('js/pkl-peta-react.js').then(function(){window.PklPeta.render(PK._petaEl,pkPetaData())},function(e){PK._petaEl.textContent=e.message});
}
function pkTabPeta(){
 setTimeout(pkPetaPasang,0);
 return '<div class="card"><b>Peta pantau</b><label class="f">Tanggal<input type="date" data-pkft value="'+esc(PK.ft||pkToday())+'"></label><div id="pk-peta"></div></div>';
}

/* ---------- Tempat PKL, Kehadiran bulanan, dan Penempatan cepat (React-TS, berkas yang sama dengan Peta) ---------- */
var PK_REACT={};
/* Penyisip: isi lama (React sudah tergambar) dipasang kembali segera setelah render() selesai, sebelum layar digambar,
   jadi daftar tidak kosong sekejap dan posisi gulir tidak melompat; data baru menyusul begitu modul siap. */
function pkReactMod(modul,glob,metode,id,data){
 var pasang=function(){var slot=document.getElementById(id);if(!slot)return null;var el=PK_REACT[id]||(PK_REACT[id]=document.createElement('div'));if(el.parentNode!==slot)slot.appendChild(el);return el};
 Promise.resolve().then(pasang);
 setTimeout(function(){
  var el=pasang();if(!el)return;
  muatMalas(modul).then(function(){window[glob][metode](el,typeof data==='function'?data():data)},function(e){el.textContent=e.message});
 },0);
 return '<div id="'+id+'"></div>';
}
function pkReact(metode,id,data){
 return pkReactMod('js/pkl-peta-react.js','PklPeta',metode,id,data?data:function(){return metode==='rekap'?pkBulananData():metode==='tempat'?pkTempatData():metode==='tugas'?pkTugasData():metode==='kunjungan'?pkKunjunganData():metode==='nilai'?pkNilaiData():metode==='jurnal'?pkJurnalData():metode==='cek'?pkCekData():metode==='absen'?pkAbsenData():metode==='rekapsiswa'?pkRekapData():pkCepatData()});
}
function pkBulananData(){
 var sy=pkTempatSaya(),A={};
 pkList('absen').forEach(function(a){
  if(a.uji)return;var c={masuk:a.lokasi==='tidak'?'L':'H',izin:'I',sakit:'S'}[a.tipe];if(!c)return;
  var x=A[a.sid]=A[a.sid]||{};if(c==='I'||c==='S'||!x[a.tanggal])x[a.tanggal]=c;
 });
 var T=pkList('tugas').filter(function(g){return g.status!=='dibatalkan'&&!pkAkunUmum(pkNm(g))&&(!sy||g.guruId===S.user.id)});
 return {hariIni:pkToday(),siswa:T.map(function(g){return {id:g.id,nama:pkNm(g),kelas:pkKl(g),tempat:pkTempatNama(g.tempatId),mulai:g.mulai||'',selesai:g.selesai||'',hari:pkHariTempat(g.tempatId).split('|')[0],libur:(pkHariTempat(g.tempatId).split('|')[1]||'').split(','),catat:A[g.sid]||{}}}).sort(function(a,b){return a.nama.localeCompare(b.nama,'id')})};
}
function pkCepatData(){
 return {hariIni:pkToday(),
  siswa:pkRosterSiswa().filter(function(u){return !pkTugasSiswa(u.id)}).sort(pkBandingNis).map(function(u){return {id:u.id,nama:u.nama,kelas:u.kelas||''}}),
  bengkel:pkList('tempat').sort(pkUrutNama).map(function(t){return {id:t.id,nama:t.nama,sisa:+t.kuota?Math.max(0,+t.kuota-pkTerisi(t.id,'')):null}}),
  guru:pkGuruAll().map(function(u){return {id:u.id,nama:u.nama}}),simpan:pkCepatSimpan};
}
async function pkCepatSimpan(ids,tempatId,guruId,mulai,selesai){
 if(!pkBolehTempatkan())return 'Penempatan hanya diatur Admin atau Wakasek Hubin.';
 var tp=pkById('tempat',tempatId);
 if(!tp||!mulai||!selesai)return 'Pilih bengkel, tanggal mulai, dan tanggal selesai.';
 if(selesai<mulai)return 'Tanggal selesai lebih awal dari mulai.';
 var baru=ids.filter(function(sid){return !pkAktifTugas(sid,'')});
 if(+tp.kuota&&pkTerisi(tp.id,'')+baru.length>+tp.kuota)return 'Melebihi kuota bengkel ('+tp.kuota+').';
 var gu=guruId&&pkUser(guruId),tunda=0;
 for(var i=0;i<baru.length;i++){
  var ok=await pkPut('tugas',{id:uid(),sid:baru[i],tempatId:tp.id,guruId:guruId,guruNama:gu?gu.nama:'',instruktur:tp.instruktur||'',mulai:mulai,selesai:selesai,status:'aktif'});
  if(!ok)tunda++;
 }
 render();
 return baru.length+' siswa ditempatkan di '+tp.nama+(tunda?' ('+tunda+' menunggu kirim).':'.');
}

/* ---------- Pengingat jurnal harian ----------
   Tanpa server push: spanduk di halaman PKL, notifikasi selagi aplikasi masih terbuka, dan pengingat kalender HP (jalan walau aplikasi ditutup). */
function pkJamPulang(tp){var m=/(\d{1,2})[.:](\d{2})\s*$/.exec(String(tp&&tp.jam||''));return m&&+m[1]<24&&+m[2]<60?('0'+m[1]).slice(-2)+':'+m[2]:'16:00'}
function pkPerluJurnal(sid){
 var g=pkTugasSiswa(sid),d=pkToday();
 if(!g||g.status!=='aktif'||(g.mulai&&d<g.mulai)||(g.selesai&&d>g.selesai))return null;
 var A=pkList('absen').filter(function(x){return x.sid===sid&&x.tanggal===d&&!x.uji}),ada=function(t){return A.some(function(x){return x.tipe===t})};
 if(ada('izin')||ada('sakit')||!ada('masuk'))return null;
 if(pkList('jurnal').some(function(x){return x.sid===sid&&x.tanggal===d}))return null;
 return {tugas:g,tempat:pkById('tempat',g.tempatId)};
}
function pkIngatHtml(){
 if(!S.user||!pkTugasSiswa(S.user.id))return '';
 var p=pkPerluJurnal(S.user.id),izin=typeof Notification!=='undefined'&&Notification.permission==='default';
 return '<div class="card"><b>'+(p?'Jurnal hari ini belum diisi':'Pengingat jurnal')+'</b><div class="row" style="gap:8px;flex-wrap:wrap">'+
  (p?'<button type="button" class="btn small primary" data-act="pkl-new" data-k="jurnal">Isi jurnal sekarang</button>':'')+
  (izin?'<button type="button" class="btn small" data-act="pkl-ingat-izin">Aktifkan notifikasi</button>':'')+
  '<button type="button" class="btn small" data-act="pkl-ingat-kal">Pasang pengingat di kalender HP</button></div></div>';
}
/* berkas kalender berulang pada hari kerja bengkel, di jam pulang, sampai PKL selesai */
function pkIcs(g,tp,jadwal){
 var hari=jadwal.split('|')[0],libur=(jadwal.split('|')[1]||'').split(',').filter(Boolean);
 var jam=pkJamPulang(tp).replace(':','')+'00',mulai=g.mulai&&g.mulai>pkToday()?g.mulai:pkToday(),d=new Date(mulai+'T00:00:00');
 while(hari.indexOf(d.getDay())<0)d.setDate(d.getDate()+1);
 var by=hari.split('').map(function(x){return ['SU','MO','TU','WE','TH','FR','SA'][+x]}).join(','),tgl=ymd(d.getTime()).replace(/-/g,'');
 return [].concat(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ruang Vokasi//PKL//ID','BEGIN:VEVENT','UID:jurnal-'+g.id+'@ruang-vokasi','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),
  'DTSTART:'+tgl+'T'+jam,'DURATION:PT15M','RRULE:FREQ=WEEKLY;BYDAY='+by+(g.selesai?';UNTIL='+g.selesai.replace(/-/g,'')+'T235959':''),
  ]).concat(libur.length?['EXDATE:'+libur.map(function(x){return x.replace(/-/g,'')+'T'+jam}).join(',')]:[],['SUMMARY:Isi jurnal PKL','DESCRIPTION:Buka Ruang Vokasi\\, menu PKL\\, Tulis jurnal.','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Isi jurnal PKL','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR','']).join('\r\n');
}
function pkKalender(){
 var g=pkTugasSiswa(S.user.id);if(!g)return;
 var a=document.createElement('a'),url=URL.createObjectURL(new Blob([pkIcs(g,pkById('tempat',g.tempatId),pkHariTempat(g.tempatId))],{type:'text/calendar'}));
 a.href=url;a.download='pengingat-jurnal-pkl.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},60000);
 toast('Buka berkas yang terunduh, lalu simpan ke kalender.');
}
/* notifikasi sekali sehari, setelah jam pulang, selama aplikasi masih terbuka atau saat dibuka lagi */
function pkIngatCek(){
 try{
  if(!S.user||isStaff()||typeof Notification==='undefined'||Notification.permission!=='granted'||!navigator.serviceWorker)return;
  if(!PK.loaded&&!PK.loading)pkLoadLocal();
  var p=pkPerluJurnal(S.user.id),kunci='tbsm-ingat-jurnal-'+S.user.id;
  if(!p||pkJam()<pkJamPulang(p.tempat)||localStorage.getItem(kunci)===pkToday())return;
  localStorage.setItem(kunci,pkToday());
  /* jurnal mungkin sudah diisi dari HP lain: satu pembacaan per hari */
  var cek=Cloud.on&&Cloud.db&&navigator.onLine!==false?Cloud.list('pkl_catat',[Appwrite.Query.equal('sid',[S.user.id]),Appwrite.Query.equal('jenis',['jurnal']),Appwrite.Query.equal('tanggal',[pkToday()])]):Promise.resolve([]);
  cek.catch(function(){return []}).then(function(L){if(!L.length)pkIngatKirim()});
 }catch(e){}
}
function pkIngatKirim(){
 try{
  navigator.serviceWorker.ready.then(function(r){r.showNotification('Jurnal PKL belum diisi',{body:'Tulis kegiatan hari ini sebelum lupa.',icon:'assets/icon-192.png',tag:'jurnal-pkl'})});
 }catch(e){}
}
if(typeof setInterval==='function')setInterval(pkIngatCek,5*60000);
if(typeof setTimeout==='function')setTimeout(pkIngatCek,8000);
document.addEventListener('visibilitychange',function(){if(document.hidden)pkDrafSimpan();else pkIngatCek()});
window.addEventListener('pagehide',function(){pkDrafSimpan()});
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act^="pkl-ingat-"]');if(!b||!S.user)return;
 if(b.dataset.act==='pkl-ingat-kal')pkKalender();
 else if(b.dataset.act==='pkl-ingat-izin'&&typeof Notification!=='undefined')Notification.requestPermission().then(function(){pkIngatCek();render()});
});

/* ---------- Koreksi absen oleh guru ----------
   Disimpan di pkl_nilai (hanya guru/admin yang bisa membaca, jadi alasan sakit/izin tidak terbuka bagi siswa lain).
   Satu koreksi per siswa per tanggal menggantikan absen hari itu di rekap; menghapusnya mengembalikan absen asli. */
var PK_KOREKSI=[['masuk','Hadir'],['izin','Izin'],['sakit','Sakit'],['alpa','Tanpa keterangan (batalkan absen)']];
function pkOptKoreksi(){
 var sy=pkTempatSaya();
 return [pkO('','(pilih siswa)')].concat(pkList('tugas').filter(function(g){return g.status!=='dibatalkan'&&(!sy||g.guruId===S.user.id)}).map(function(g){return pkO(g.sid,pkNm(g),pkTempatNama(g.tempatId))}));
}
function pkTerapkanKoreksi(A,K){
 var ganti={};K.forEach(function(k){ganti[k.sid+'|'+k.tanggal]=k});
 return A.filter(function(a){return !ganti[a.sid+'|'+a.tanggal]}).concat(K.filter(function(k){return k.tipe!=='alpa'}).map(function(k){
  return {id:k.id,sid:k.sid,nama:k.nama,kelas:k.kelas,sekolah:k.sekolah,tanggal:k.tanggal,tipe:k.tipe,cat:k.cat,olehNama:k.oleh,jam:'',ts:k.ts,lokasi:'?',koreksi:1,r:k.r}}));
}
function pkKoreksiKartu(d){return pkReact('koreksi','pk-r-koreksi',function(){return pkKoreksiData(d)})}
function pkKoreksiData(d){
 return {boleh:!isLihat(),baris:pkList('koreksi').filter(function(k){return k.tanggal===d}).map(function(k){
  return {id:k.id,nama:k.nama||pkNm(k),jenis:(PK_KOREKSI.filter(function(x){return x[0]===k.tipe})[0]||['',k.tipe])[1],cat:k.cat||''}})};
}
/* dipasang paling luar setelah semua skrip (arsip absen juga membungkus pkList), agar absen arsip ikut terkoreksi */
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('load',function(){
 var asal=pkList;pkList=function(k){var L=asal(k);if(k!=='absen')return L;var K=asal('koreksi');return K.length?pkTerapkanKoreksi(L,K):L};
});
