/* Bahan uji: enam butir pertama UKK-1 versi lama (baterai berangka rentang, oli, saringan oli tanpa angka, celah klep dua angka).
   Uji mekanisme editor (aturan, kunci butir, penyelarasan) memakai bahan tetap ini supaya tidak ikut berubah saat isi bawaan UKK-1 diganti guru.
   Pakai: pasangFixtureUkk1(vm, ctx) setelah data.js dan ukk-aturan.js dimuat. */
export function pasangFixtureUkk1(vm, ctx) {
  vm.runInContext(`(function(){
  var j=JOBS.filter(function(x){return x.id==='UKK-1'})[0];
  var d=[['Memeriksa tegangan baterai','Tegangan 13,0–13,2 V (penuh); perlu diisi bila di bawah 12,3 V'],
   ['Memeriksa kuantitas dan kualitas oli mesin','0,8 L (level diantara Empty dan Full); Bersih; Kental'],
   ['Memeriksa dan ganti oli transmisi matic (final drive) sesuai takaran','0,12 L, bersih dan kental'],
   ['Memeriksa saringan oli (kasa dan sentrifugal)','Bersih; Tidak tersumbat'],
   ['Memeriksa level dan kondisi air radiator/coolant','0,51 L (level di antara batas atas dan bawah)'],
   ['Memeriksa celah klep','IN 0,10 ± 0,02 mm; EX 0,24 ± 0,02 mm']];
  j.items=d.map(function(x,k){return {id:'UKK-1-'+k,a:'R',no:k+1,t:x[0],std:x[1],k:false}});
  Object.keys(UKK_ATURAN).forEach(function(k){if(/^UKK-1-/.test(k))delete UKK_ATURAN[k]});
  UKK_ATURAN['UKK-1-0']={p:[{r:[13.0,13.2]}],h:'Tegangan (V)'};
  UKK_ATURAN['UKK-1-1']={p:[{v:0.8,tol:5}],tk:1,h:'Volume (L), level, dan kondisi oli'};
  UKK_ATURAN['UKK-1-2']={p:[{v:0.12,tol:5}],tk:1,h:'Volume (L) dan kondisi oli'};
  UKK_ATURAN['UKK-1-4']={p:[{v:0.51,tol:5}],tk:1,h:'Volume (L) dan level'};
  UKK_ATURAN['UKK-1-5']={p:[{r:[0.08,0.12]},{r:[0.22,0.26]}],h:'IN; EX (mm)'};
  })()`, ctx);
}
