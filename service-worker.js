/* service-worker.js: cache cangkang aplikasi agar bisa dibuka offline. Data Appwrite tidak pernah di-cache. */
/*build:4abecfe3a860*/
var CACHE='tbsm-v2612220441';
var LOCAL=['./','index.html','tentang.html','teknologi-motor.html','kalkulator-motor.html','cek-gejala-motor.html','siap-berkendara.html','kamus-otomotif.html','cek-aki-motor.html','rasio-gir-motor.html','torsi-tenaga-motor.html','konversi-satuan-motor.html','tips-rawat-motor.html','motor-listrik-baterai.html','diagnosis-injeksi-ecu.html','cvt-motor-matik.html','sistem-abs-motor.html','diagnosis-multimeter-motor.html','sistem-pengisian-pengapian-motor.html','sistem-pendingin-motor.html','manifest.json','manifest-df.json','manifest-medina.json','assets/favicon.png','assets/kang-nono.jpg','assets/icon-192.png','assets/icon-512.png','assets/logo-df.png','assets/logo-medina.png','assets/logo-ruang-vokasi.svg','assets/icon-df-192.png','assets/icon-df-512.png','assets/icon-medina-192.png','assets/icon-medina-512.png','templates/Template_Impor_Bank_Soal.xlsx','templates/Template_Impor_LKPD.xlsx','js/awal.js?v=03294303','css/app.css?v=1a1b76b5','css/banksoal.css?v=a155ee1d','css/komponen.css?v=295e5f2e','css/tampilan.css?v=40cfa3d8','css/ux.css?v=c3949738','css/ttd.css?v=12315dbf','css/absen-selfie.css?v=9720c4c0','css/publik.css?v=ff47eac4','css/awam.css?v=2d64f440','css/rapi.css?v=1306b654','js/config.js?v=c33c50b1','js/muat-malas.js?v=75aaa9b0','js/pustaka.js?v=34c32766','js/logo.js?v=4fc37542','js/sekolah.js?v=5c4a765b','js/akun-contoh.js?v=4a893338','js/data.js?v=16d64568','js/util.js?v=2429e371','js/komponen.js?v=63384c80','js/dialog.js?v=580e3480','js/core.js?v=e06418c1','js/neon-db.js?v=cdb532f0','js/export.js?v=a08e648d','js/views.js?v=1b242752','js/ukk-aturan.js?v=5fd196f6','js/lkpd-modul.js?v=fee9525f','js/lkpd-v2-x06.js?v=9ce911df','js/lkpd-v2-xi17.js?v=1c4ac086','js/lkpd-v2-xi18.js?v=81bf2a03','js/lkpd-v2-x12.js?v=4d1fea42','js/lkpd-v2-x18.js?v=97f850cb','js/lkpd-repo.js?v=ee03e5bd','js/lkpd.js?v=1442f7fe','js/lkpd-kode.js?v=3030fa75','js/lkpd-v2.js?v=c4f00e4f','js/ui.js?v=0da5aaf3','js/nilai.js?v=05ee3adb','js/pwa.js?v=604dc215','js/lkpd-kelas.js?v=ced7a8f0','js/lkpd-timer.js?v=a39bdd61','js/nav.js?v=03a7abad','js/observasi.js?v=e05f0024','js/observasi-v2.js?v=9150a5e6','js/akun-sandi.js?v=458354ad','js/lkpd-cetak.js?v=ca28dd4b','js/lkpd-mode.js?v=658acc6c','js/lkpd-pandu.js?v=a94e4841','js/lkpd-kunci.js?v=94486269','js/lkpd-rekap-mode.js?v=e2b03384','js/kompetensi.js?v=b18ba09c','js/cek-sinkron.js?v=2bb1be60','js/hapus-nilai.js?v=f4466b3c','js/arsip-semester.js?v=e275e5f1','js/alumni.js?v=84c8b76b','js/pkl-inti.js?v=4763ccf7','js/pkl-repo.js?v=a7dbb708','js/pkl.js?v=3601e488','js/pkl-xls.js?v=1afe2b11','js/pkl-io.js?v=410e270e','js/pkl-pdf.js?v=f58f63cd','js/pkl-mingguan.js?v=c4e536c4','js/pkl-beranda.js?v=bfb678d1','js/lkpd-drive.js?v=975f1baf','js/soal-tka.js?v=54730e7f','js/soal-lkpd/xi3.js?v=181d431b','js/lkpd-soal.js?v=e0c86af1','js/lkpd-v2-soal.js?v=ddb1533c','js/jam.js?v=f16589d1','js/banksoal.js?v=96dc1517','js/ruang.js?v=f2057747','js/banksoal-io.js?v=09aa508c','js/soal-gambar.js?v=ed58f3b8','js/ujian-server.js?v=288ddb7f','js/sinkron-cepat.js?v=3d2b3949','js/pantau-db.js?v=424e2c03','js/siswa-ui.js?v=e26d27ef','js/cbt.js?v=80e46b47','js/neon-admin.js?v=549a295d','js/pra-unduh.js?v=1a0b84d3','js/cbt-staf.js?v=dbe142f5','js/akses-latihan.js?v=9e03773c','js/cetak-siswa.js?v=79f10c57','js/label-proktor.js?v=daf4e932','js/tebak-token.js?v=f0fb5162','js/uraian.js?v=74d03edb','js/back.js?v=c56f93cd','js/lkpd-analisis.js?v=16367b37','js/lkpd-integritas.js?v=aa50833d','js/lkpd-editor.js?v=b2c9841e','js/lkpd-io.js?v=8a05defb','js/lkpd-gambar.js?v=377c466e','js/lkpd-skala-gambar.js?v=deda7b8a','js/lkpd-format.js?v=cb51eac5','js/soal-grup.js?v=c95a49e8','js/butir.js?v=892969d7','js/lkpd-staff.js?v=e7e48396','js/lkpd-rekap-rapi.js?v=d0ba0a10','js/observasi-ukk.js?v=1c67b79d','js/ttd-ukk.js?v=eca7504c','js/qr.js?v=3d6eac52','js/absensi.js?v=ea2c86fd','js/absen-selfie.js?v=c0d14746','js/arsip-absen.js?v=385c6708','js/ukk-akhir.js?v=0299525a','js/akademik-data.js?v=d981d7cb','js/akademik-repo.js?v=44ef6bec','js/akademik.js?v=4e0d9a9a','js/modul-ajar.js?v=b789eafd','js/lkpd-elemen.js?v=7dd8bbe2','js/menu-peta.js?v=61af83d6','js/menu-dasbor.js?v=250c302b','js/ukk-observasi.js?v=8a29c47a','js/ukk-kelola.js?v=3c3eecb4','js/lkpd-samakan.js?v=bff1cb5d','js/lkpd-v2-editor.js?v=16176fb6','js/lkpd-v2-struktur.js?v=d17a1be1','js/lkpd-master.js?v=9ef13231','js/ukk-xls.js?v=fb9ff4a5','js/nilai-analisis.js?v=4f9bd0e5','js/actions.js?v=5b1a2af9','js/uji-waktu.js?v=46dc841c','js/ukk-foto.js?v=db0e35ba','js/ukk-pdf.js?v=ff544f16','js/ukk-butir.js?v=6f8f5d6f','js/ukk-gerbang.js?v=714ce179','js/ukk-gerbang-editor.js?v=76005fcc','js/ukk-prasyarat-pdf.js?v=68b79fdd','js/observasi-editor.js?v=a1eb5857','js/ukk-obs-sinkron.js?v=84edb78c','js/ukk-io.js?v=fb28e802','js/cetak-uji.js?v=cdcd9aa3','js/cetak-soal.js?v=19afb113','js/cetak-riwayat.js?v=d71498bf','js/riwayat-hapus.js?v=afcaf110','js/bank-kelompok.js?v=57c64588','js/cp-peta.js?v=087de5f0','js/bank-cp.js?v=a24ab6b8','js/bank-bertingkat.js?v=ce789135','js/bank-pilihan.js?v=49c16f2f','js/bank-tata.js?v=41d64980','js/bank-filter.js?v=33fba16b','js/kepsek.js?v=ebe204c9','js/pengawas.js?v=75d2b746','js/cadangan.js?v=098fa777','js/peran-ukk.js?v=f64332a3','js/peran-hubin.js?v=ff6ab853','js/hasil-izin.js?v=48332ee4','js/lkpd-hapus.js?v=84250b73','js/lkpd-rekap-kelas.js?v=3b97d0c4','js/tampilan.js?v=cf645efd','js/judul-menu.js?v=fdbb6832','js/breadcrumb.js?v=41207b6d','js/ux.js?v=cf73ed26','js/bahasa-awam.js?v=34bcf41b','js/beranda-tugas.js?v=47e0d0a7','js/capaian-cp.js?v=2e8e2fc6','js/publik.js?v=f4dc39f0','js/akar.js?v=aa40bd4f','js/rute.js?v=4b63d6ef','js/migrasi-react.js?v=95b6b5bd','js/akademik-react.js?v=dd874542','js/alumni-react.js?v=34b8a89a','js/pkl-peta-react.js?v=0fe5651d','js/pkl-siswa-react.js?v=92322fdc','js/lkpd-react.js?v=af0fbf43','js/observasi-react.js?v=c5463501'];
var CDN=['https://cdn.jsdelivr.net/npm/appwrite@16.0.2/dist/iife/sdk.js','https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js','https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'];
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
