/* Halaman depan ada di akar situs (/); /ruang-vokasi/ untuk yang sudah masuk. Dimuat PALING AKHIR. */
(function(){
 if(location.hostname!=='karyono51.github.io'&&location.hostname!=='localhost')return;
 var APP='/ruang-vokasi/',AKAR=location.pathname==='/'||location.pathname==='/index.html',pernah=false,pindah=false;
 function ke(u){if(!pindah){pindah=true;location.replace(u)}}
 /* Tidak dialihkan: tautan sekolah (?s=), PWA terpasang, offline, peramban ujian, atau ada pesan galat masuk */
 function tamu(){return !AKAR&&!location.search&&navigator.onLine!==false&&!matchMedia('(display-mode: standalone)').matches&&!A.err&&!window.SafeExamBrowser&&!/SEB\/|SEB_iOS|TBSM-EXAM|Version\/4\.0/.test(navigator.userAgent)}
 if(AKAR&&Cloud.on)Cloud.enter=async function(){ke(APP+location.hash)};
 var r0=render;render=function(){var r=r0.apply(this,arguments);
  if(S.user){pernah=true;if(AKAR)ke(APP+location.hash)}else if(pernah&&tamu())ke('/');return r};
 var b0=boot;boot=async function(){await b0.apply(this,arguments);if(!S.user&&tamu())ke('/'+location.hash)};
})();
