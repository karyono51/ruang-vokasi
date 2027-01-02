/* service-worker.js: cache cangkang aplikasi agar bisa dibuka offline. Data Appwrite tidak pernah di-cache. */
/*build:373d01452eb6*/
var CACHE='tbsm-v2701022055';
var LOCAL=['./','index.html','tentang.html','teknologi-motor.html','kalkulator-motor.html','cek-gejala-motor.html','siap-berkendara.html','kamus-otomotif.html','cek-aki-motor.html','rasio-gir-motor.html','torsi-tenaga-motor.html','konversi-satuan-motor.html','tips-rawat-motor.html','motor-listrik-baterai.html','diagnosis-injeksi-ecu.html','cvt-motor-matik.html','sistem-abs-motor.html','diagnosis-multimeter-motor.html','sistem-pengisian-pengapian-motor.html','sistem-pendingin-motor.html','manifest.json','manifest-df.json','manifest-medina.json','assets/favicon.png','assets/kang-nono.jpg','assets/icon-192.png','assets/icon-512.png','assets/logo-df.png','assets/logo-medina.png','assets/logo-ruang-vokasi.svg','assets/icon-df-192.png','assets/icon-df-512.png','assets/icon-medina-192.png','assets/icon-medina-512.png','templates/Template_Impor_Bank_Soal.xlsx','templates/Template_Impor_LKPD.xlsx','js/awal.js?v=03294303','css/app.css?v=fcd9d240','css/banksoal.css?v=8ddb4fe6','css/komponen.css?v=295e5f2e','css/tampilan.css?v=40cfa3d8','css/ux.css?v=be09d908','css/ttd.css?v=12315dbf','css/absen-selfie.css?v=b385fec1','css/publik.css?v=ff47eac4','css/awam.css?v=2d64f440','css/rapi.css?v=15b6777e','js/config.js?v=c33c50b1','js/muat-malas.js?v=75aaa9b0','js/pustaka.js?v=30bf9997','js/logo.js?v=4fc37542','js/sekolah.js?v=fe834d47','js/akun-contoh.js?v=4a893338','js/data.js?v=16d64568','js/util.js?v=6811bb3c','js/komponen.js?v=63384c80','js/dialog.js?v=580e3480','js/core.js?v=a17c5d29','js/neon-db.js?v=cdb532f0','js/export.js?v=c6269d00','js/views.js?v=cd65cd93','js/ukk-aturan.js?v=5fd196f6','js/lkpd-modul.js?v=fee9525f','js/lkpd-v2-x06.js?v=9ce911df','js/lkpd-v2-xi17.js?v=1c4ac086','js/lkpd-v2-xi18.js?v=81bf2a03','js/lkpd-v2-x12.js?v=4d1fea42','js/lkpd-v2-x18.js?v=97f850cb','js/lkpd-repo.js?v=ee03e5bd','js/lkpd.js?v=d5846ffd','js/lkpd-kode.js?v=3030fa75','js/lkpd-v2.js?v=84f17544','js/lkpd-siswa.js?v=4fdac33d','js/ui.js?v=adb43356','js/nilai.js?v=05ee3adb','js/pwa.js?v=c4311c97','js/kunci-absen.js?v=0a23fd8a','js/lkpd-kelas.js?v=898d3627','js/lkpd-timer.js?v=a39bdd61','js/nav.js?v=03a7abad','js/observasi.js?v=17ea5b17','js/observasi-v2.js?v=a0bc2aad','js/observasi-lkpd.js?v=c2977a68','js/akun-sandi.js?v=458354ad','js/lkpd-cetak.js?v=ca28dd4b','js/lkpd-mode.js?v=7fef8c07','js/lkpd-pandu.js?v=797e2d28','js/lkpd-kunci.js?v=94486269','js/lkpd-rekap-mode.js?v=e2b03384','js/kompetensi.js?v=b18ba09c','js/cek-sinkron.js?v=2bb1be60','js/hapus-nilai.js?v=f4466b3c','js/arsip-semester.js?v=e275e5f1','js/alumni.js?v=84c8b76b','js/pkl-inti.js?v=19d38a98','js/pkl-menu-react.js?v=b22298e0','js/pkl-layar-react.js?v=cdb4affd','js/lkpd-drive.js?v=1dc3c41e','js/soal-tka.js?v=54730e7f','js/soal-lkpd/xi3.js?v=181d431b','js/lkpd-soal.js?v=e0c86af1','js/lkpd-v2-soal.js?v=1eb7e7dd','js/jam.js?v=f16589d1','js/banksoal.js?v=3123bdfa','js/ruang.js?v=c4f947f6','js/banksoal-io.js?v=09aa508c','js/soal-gambar.js?v=ed58f3b8','js/ujian-server.js?v=288ddb7f','js/sinkron-cepat.js?v=3d2b3949','js/pantau-db.js?v=424e2c03','js/siswa-ui.js?v=e26d27ef','js/cbt.js?v=80e46b47','js/neon-admin.js?v=549a295d','js/pra-unduh.js?v=1a0b84d3','js/cbt-staf.js?v=dbe142f5','js/akses-latihan.js?v=9e03773c','js/cetak-siswa.js?v=79f10c57','js/label-proktor.js?v=d519d103','js/tebak-token.js?v=f0fb5162','js/uraian.js?v=74d03edb','js/back.js?v=1092e7aa','js/lkpd-analisis.js?v=16367b37','js/lkpd-integritas.js?v=aa50833d','js/lkpd-editor.js?v=7755e630','js/lkpd-io.js?v=322d375b','js/lkpd-gambar.js?v=61056383','js/lkpd-skala-gambar.js?v=2171a640','js/lkpd-bantu.js?v=663bef2d','js/lkpd-format.js?v=b0106285','js/soal-grup.js?v=c95a49e8','js/butir.js?v=892969d7','js/lkpd-staff.js?v=96ab2610','js/lkpd-rekap-rapi.js?v=d0ba0a10','js/observasi-ukk.js?v=1c67b79d','js/ttd-ukk.js?v=eca7504c','js/qr.js?v=3d6eac52','js/absensi.js?v=7b49f5f9','js/absen-selfie.js?v=8cc1d873','js/arsip-absen.js?v=e724cf13','js/ukk-akhir.js?v=0299525a','js/akademik-data.js?v=d981d7cb','js/akademik-repo.js?v=44ef6bec','js/akademik.js?v=a145b2c8','js/modul-ajar.js?v=37520b2a','js/lkpd-elemen.js?v=6cc1a3d7','js/menu-peta.js?v=61af83d6','js/menu-dasbor.js?v=250c302b','js/ukk-observasi.js?v=05eb0199','js/ukk-kelola.js?v=6c28d6f9','js/lkpd-samakan.js?v=bff1cb5d','js/lkpd-v2-editor.js?v=16176fb6','js/lkpd-v2-struktur.js?v=78e452d6','js/lkpd-master.js?v=9ef13231','js/lkpd-sinkron.js?v=1b9e6db7','js/ukk-xls.js?v=fb9ff4a5','js/nilai-analisis.js?v=4f9bd0e5','js/actions.js?v=5b1a2af9','js/uji-waktu.js?v=46dc841c','js/ukk-foto.js?v=db0e35ba','js/ukk-pdf.js?v=e8060f66','js/ukk-butir.js?v=6f8f5d6f','js/ukk-gerbang.js?v=714ce179','js/ukk-gerbang-editor.js?v=76005fcc','js/ukk-prasyarat-pdf.js?v=68b79fdd','js/observasi-editor.js?v=a1eb5857','js/ukk-obs-sinkron.js?v=84edb78c','js/ukk-io.js?v=fb28e802','js/cetak-uji.js?v=cdcd9aa3','js/cetak-soal.js?v=19afb113','js/cetak-riwayat.js?v=d71498bf','js/riwayat-hapus.js?v=afcaf110','js/bank-kelompok.js?v=57c64588','js/cp-peta.js?v=087de5f0','js/bank-cp.js?v=a24ab6b8','js/bank-bertingkat.js?v=ce789135','js/bank-pilihan.js?v=49c16f2f','js/bank-tata.js?v=41d64980','js/bank-filter.js?v=33fba16b','js/kepsek.js?v=ebe204c9','js/pengawas.js?v=75d2b746','js/cadangan.js?v=455665d5','js/peran-ukk.js?v=f64332a3','js/peran-hubin.js?v=ff6ab853','js/hasil-izin.js?v=17b8b328','js/lkpd-hapus.js?v=84250b73','js/lkpd-pemilik.js?v=a0aadf22','js/lkpd-rekap-kelas.js?v=3b97d0c4','js/tampilan.js?v=cf645efd','js/judul-menu.js?v=978d65b4','js/breadcrumb.js?v=41207b6d','js/ux.js?v=cf73ed26','js/bahasa-awam.js?v=34bcf41b','js/beranda-tugas.js?v=ae2247dd','js/capaian-cp.js?v=2e8e2fc6','js/publik.js?v=f4dc39f0','js/akar.js?v=aa40bd4f','js/rute-react.js?v=5db46909','js/migrasi-react.js?v=7927b394','js/akademik-react.js?v=23ce70e4','js/absensi-react.js?v=b3c9edd0','js/alumni-react.js?v=0a07bd63','js/pkl-peta-react.js?v=3c627adc','js/pkl-siswa-react.js?v=48289660','js/lkpd-react.js?v=dab5915d','js/observasi-react.js?v=31c380ce','js/observasi-rekap.js?v=6cff83ab'];
var CDN=['https://cdn.jsdelivr.net/npm/appwrite@16.0.2/dist/iife/sdk.js','js/vendor/xlsx-0.20.3.full.min.js?v=cc015130','https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.9/dist/jspdf.plugin.autotable.min.js','https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'];
var VERSIONED=/\.(?:js|css)\?v=[0-9a-f]+$/;
var CDNHOST=['cdn.jsdelivr.net','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com','tessdata.projectnaptha.com'];
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){
  return Promise.all(LOCAL.map(function(u){
   /* alamat ?v=<hash> tidak pernah berubah isinya: pakai salinan di cache lama bila ada, unduh hanya yang baru */
   if(VERSIONED.test(u))return caches.match(u).then(function(m){return m?c.put(u,m):c.add(u)}).catch(function(){});
   return c.add(new Request(u,{cache:'reload'})).catch(function(){})}).concat(CDN.map(function(u){return c.add(u).catch(function(){})})))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET')return;
 var u=new URL(r.url);
 if(u.origin===location.origin){
  if(VERSIONED.test(u.pathname+u.search)){
   /* berkas berversi hash: cache dulu, tanpa tanya server tiap dibuka */
   e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){
    if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res
   }).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(x){return x||Response.error()})})}));
   return;
  }
  /* jaringan dulu agar versi terbaru cepat sampai, tetapi bila lebih dari 3 detik tanpa jawaban (sinyal sekolah lemah)
     pakai salinan di perangkat; unduhan tetap berjalan dan memperbarui cache untuk pembukaan berikutnya */
  var dariCache=function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||(r.mode==='navigate'?caches.match('index.html'):Response.error())})};
  var jar=fetch(r,{cache:'no-cache'}).then(function(res){
   if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res
  });
  var lambat=new Promise(function(ok){setTimeout(function(){caches.match(r,{ignoreSearch:true}).then(function(m){ok(m||null)})},3000)});
  e.respondWith(Promise.race([jar.catch(function(){return null}),lambat]).then(function(res){return res||jar.catch(dariCache)}).then(function(res){return res||dariCache()}));
  e.waitUntil(jar.catch(function(){}));
  return;
 }
 if(CDNHOST.indexOf(u.hostname)>-1){
  e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){
   if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res})}));
 }
});

/* ketuk notifikasi pengingat: kembali ke aplikasi */
self.addEventListener('notificationclick',function(e){
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
  for(var i=0;i<l.length;i++){if(l[i].url.indexOf(self.registration.scope)===0&&'focus' in l[i])return l[i].focus()}
  return self.clients.openWindow(self.registration.scope);
 }));
});
