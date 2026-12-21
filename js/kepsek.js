/* kepsek.js: peran Kepala Sekolah dan Pengawas Sekolah (hanya-lihat, lewat isLihat() di core.js). Dimuat paling akhir.
   - Daftar peran: Admin, Kepala Sekolah, Guru, Siswa. Akun boleh berperan ganda (mis. Kepala Sekolah + Guru).
   - Bisa melihat data sekolahnya: rekap nilai dan analisis, riwayat latihan, hasil CBT Online, observasi, Akademik.
   - Tidak bisa mengubah apa pun selama peran aktifnya Kepala Sekolah: semua penulisan ke Appwrite (dokumen dan fungsi)
     ditolak di sini, dan tombol yang jelas bersifat mengubah data dihentikan dengan pesan.
   - Syarat di Appwrite: akun Kepala Sekolah diberi label `guru` (agar boleh MEMBACA koleksi). Lihat docs-KEPSEK.md. */
(function(){
 if(typeof PERAN==='undefined'||typeof PERM==='undefined')return;
 var MSG='Peran ini hanya dapat melihat data.';
 PERAN.kepsek='Kepala Sekolah';
 PERM.kepsek=['nilai','observasi','observasi-semua','akademik'];
 URUT=['admin','kepsek','guru','siswa'];
 function kp(){return typeof isLihat==='function'&&isLihat()}
 /* Pengawas Sekolah: hanya-lihat, kecuali mengisi Observasi guru (supervisi); penulisan lain tetap ditolak */
 function pgs(){try{return actRole()==='pengawassek'}catch(e){return false}}
 function obsOk(col){return pgs()&&col==='observasi'}
 function tolak(){var e=new Error(MSG);e.code=403;return e}

 /* 1. Penulisan dokumen ke Appwrite */
 if(typeof Cloud!=='undefined'){
  var i0=Cloud.init;
  Cloud.init=function(){
   i0.apply(this,arguments);
   var db=this.db;if(!db)return;
   ['createDocument','updateDocument','deleteDocument'].forEach(function(m){
    var f=db[m];if(typeof f!=='function')return;
    db[m]=function(){if(kp()&&!obsOk(arguments[1]))return Promise.reject(tolak());return f.apply(db,arguments)};
   });
  };
  var f0=Cloud.flush;
  Cloud.flush=function(){if(kp()&&!pgs())return Promise.resolve();return f0.apply(this,arguments)};
  var r0=Cloud.remove;
  Cloud.remove=function(col){if(kp()&&!obsOk(col)){toast(MSG);return Promise.resolve(false)}return r0.apply(this,arguments)};
 }

 /* 2. Fungsi server: hanya aksi baca */
 var BACA=['ulasan','periksa','get','getsoal','ping'];
 try{
  var P=window.Appwrite&&Appwrite.Functions&&Appwrite.Functions.prototype;
  if(P&&P.createExecution){
   var c0=P.createExecution;
   P.createExecution=function(fid,body){
    if(kp()){var a='',op='';try{var jb=JSON.parse(body||'{}');a=jb.action;op=jb.op}catch(e){}
     /* jalur dokumen CBT (Neon): membaca (list, get) boleh, menulis ditolak */
     var bacaDok=a==='dok'&&(op==='list'||op==='get');
     if(BACA.indexOf(a)<0&&!bacaDok)return Promise.reject(tolak())}
    return c0.apply(this,arguments);
   };
  }
 }catch(e){}

 /* 3. Tombol dan pilihan yang jelas mengubah data */
 var BS_TULIS=/^(aktif|baru|hapushasil|hapussoal|salin|sesiaktif|sesibaru|sesigandakan|sesihapus|sesisimpan|sesiubah|simpansoal|ubah|tuj|kirimulang|bsio-apply|pn-(akhiri|ext|extall|nilai|nilai1|nilaisemua|reset|susulan|token|buka|pindah|beku|bukasesi)|an-ulang)$/;
 var ACT_BOLEH=/^(menu|drawer|refresh|switchrole|menulogout|mypw|updateapp|akunfilter|rtab|back|togglereg)$/;
 var ACT_TULIS=/(hapus|delete|(^|[^a-z])del($|[^a-z])|simpan|save|tambah|add|baru|new|impor|imp[a-z]*apply|reset|edit|ubah|kkm|setpw|nonaktif|salin|ganda|submit|kirim|akhiri)/i;
 /* aksi yang mengubah data tetapi namanya tidak memuat kata di ACT_TULIS: terbitkan/sembunyikan, kunci, duplikat, buka akses */
 var ACT_TULIS2=/^(aks-buka|aks-tutup|lk-toggle|lkt-toggle|lkk-lock|lkk-unlock|lks-dup|ukf-toggle|uki-apply|ukm-dup|ukm-toggle)$/;
 var LAT_TULIS=/^(buka|aktif|hapus)$/;
 var OBE_TULIS=/^(baru|buang-draf|edit|g-hapus|g-naik|g-tambah|g-turun|hapus|i-hapus|i-naik|i-tambah|i-turun|kri-reset|kri-simpan|pulih|reset|simpan|unit-baru|unit-edit|daftar|mulai)$/;
 var SEL_AKSI='[data-bs],[data-act],[data-lat],[data-obe]';
 function tulisEl(t){
  var bs=t.getAttribute('data-bs'),ac=t.getAttribute('data-act'),la=t.getAttribute('data-lat'),ob=t.getAttribute('data-obe');
  return !!((bs&&BS_TULIS.test(bs))||(ac&&!ACT_BOLEH.test(ac)&&(ACT_TULIS.test(ac)||ACT_TULIS2.test(ac)))||(la&&LAT_TULIS.test(la))||(ob&&OBE_TULIS.test(ob)));
 }
 window.kpTulisEl=tulisEl;
 function bebasHalaman(){return pgs()&&S.tab==='observasi'}
 function blok(e){
  if(!kp())return;
  if(bebasHalaman())return;
  var t=e.target&&e.target.closest?e.target.closest(SEL_AKSI):null;if(!t)return;
  if(!tulisEl(t))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='click')toast(MSG);else render();
 }
 document.addEventListener('click',blok,true);
 document.addEventListener('change',blok,true);

 /* 4. Tombol yang akan ditolak diberi tampilan redup (aria-disabled), supaya peran hanya-lihat tahu sebelum mengetuk */
 try{
  var stl=document.createElement('style');stl.textContent='.lihat-off{opacity:.5;cursor:not-allowed}.btn.danger.lihat-off{background:transparent;border-color:var(--line);color:var(--muted)}';document.head.appendChild(stl);
 }catch(e){}
 function tandai(){
  if(!kp()){[].forEach.call(document.querySelectorAll('.lihat-off'),function(el){el.classList.remove('lihat-off');el.removeAttribute('aria-disabled');if(el.hasAttribute('data-lihat-ket')){el.removeAttribute('title');el.removeAttribute('data-lihat-ket')}});return}
  var bebas=bebasHalaman();
  [].forEach.call(document.querySelectorAll(SEL_AKSI),function(el){
   var on=!bebas&&tulisEl(el);
   if(on){el.classList.add('lihat-off');el.setAttribute('aria-disabled','true');if(!el.hasAttribute('title')){el.setAttribute('title','Terkunci: '+MSG);el.setAttribute('data-lihat-ket','1')}}
   else if(el.classList.contains('lihat-off')){el.classList.remove('lihat-off');el.removeAttribute('aria-disabled');if(el.hasAttribute('data-lihat-ket')){el.removeAttribute('title');el.removeAttribute('data-lihat-ket')}}
  });
 }
 window.lihatTandai=tandai; /* dipanggil ulang oleh daftar yang digambar React sesudah render() */
 if(typeof render==='function'){
  var rd0=render;
  render=function(){var h=rd0.apply(this,arguments);try{tandai()}catch(e){}return h};
 }
})();
