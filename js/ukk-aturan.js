/* ukk-aturan.js: aturan angka dan nilai butir untuk unit UKK (form Hasil pemeriksaan, Status, Catatan).
   NILAI BUTIR (1 atau 0, semua butir berbobot sama):
     - Butir berangka: sistem membaca angka dari Hasil pemeriksaan dan menentukan status yang benar (di luar batas standar = Tidak sesuai).
       Dapat nilai bila status pilihan siswa sama dengan status yang benar. Bila status Tidak sesuai, Catatan tindakan wajib terisi.
     - Butir tanpa angka: dapat nilai bila Hasil pemeriksaan, Status, dan Catatan terisi semua.
     - Butir campuran (angka dan teks): angka dinilai seperti butir berangka, dan Hasil pemeriksaan harus memuat teks selain angka dan satuan.
   NILAI UNIT = persentase butir yang dapat nilai (dibulatkan). Kompeten bila nilai >= KKM; butir kritis tidak lagi dipakai.
   SUMBER ATURAN (9 Des 2026): aturan kini disimpan di data butir (item.ar = {p:[...],h,tk}) dan diatur guru di editor Kelola UKK, tab Butir
     pemeriksaan. item.ar === null berarti butir tanpa angka; item.ar tidak ada (undefined) = dokumen lama, aturan dibaca dari tabel bawaan
     UKK_ATURAN menurut ID butir. Fungsi ukkAr(item) mengembalikan aturan yang berlaku.
   BENTUK ATURAN per butir (daftar bagian, satu angka per bagian, urut di Hasil pemeriksaan):
     {r:[a,b]} rentang | {min:x} batas minimal | {max:x} batas maksimal | {v:x,tol:%} nilai tetap dengan toleransi | {a:[x,y],tol:%} salah satu dari beberapa nilai.
     Nilai tepat di batas dianggap Sesuai. h = petunjuk isian, tk = butir campuran. Butir tanpa aturan = tanpa angka. */
var UKK_ATURAN={
 'UKK-1-0':{p:[{r:[13.0,13.2]}],h:'Tegangan (V)'},
 'UKK-1-1':{p:[{v:0.8,tol:5}],tk:1,h:'Volume (L), level, dan kondisi oli'},
 'UKK-1-2':{p:[{v:0.12,tol:5}],tk:1,h:'Volume (L) dan kondisi oli'},
 'UKK-1-4':{p:[{v:0.51,tol:5}],tk:1,h:'Volume (L) dan level'},
 'UKK-1-5':{p:[{r:[0.08,0.12]},{r:[0.22,0.26]}],h:'IN; EX (mm)'},
 'UKK-1-7':{p:[{r:[0.8,0.9]}],tk:1,h:'Celah (mm) dan kondisi busi'},
 'UKK-1-8':{p:[{r:[1600,1800]}],h:'Putaran (rpm)'},
 'UKK-1-9':{p:[{r:[2,6]}],h:'Jarak main (mm)'},
 'UKK-1-10':{p:[{v:294,tol:5}],tk:1,h:'Tekanan (kPa); bocor atau tidak'},
 'UKK-2-1':{p:[{min:17.5}],h:'Lebar (mm)'},
 'UKK-2-2':{p:[{min:17.3}],h:'Diameter (mm)'},
 'UKK-2-3':{p:[{min:2}],tk:1,h:'Tebal kanvas (mm) dan kondisi pegas'},
 'UKK-2-6':{p:[{max:112.5}],h:'Diameter dalam (mm)'},
 'UKK-2-7':{p:[{min:124.7}],tk:1,h:'Panjang bebas (mm) dan kekenduran'},
 'UKK-3-0':{p:[{r:[25,35]}],tk:1,h:'Kekenduran (mm) dan kondisi sprocket'},
 'UKK-3-1':{p:[{r:[10,20]}],h:'Jarak main (mm)'},
 'UKK-3-2':{p:[{min:2}],h:'Tebal kampas (mm)'},
 'UKK-3-3':{p:[{min:3},{max:0.3}],h:'Tebal (mm); keolengan (mm)'},
 'UKK-3-6':{p:[{r:[20,30]}],h:'Jarak main (mm)'},
 'UKK-3-8':{p:[{r:[20,30]}],h:'Jarak main (mm)'},
 'UKK-3-9':{p:[{max:111}],h:'Diameter dalam (mm)'},
 'UKK-X-1-2':{p:[{min:12.4}],h:'Tegangan rata-rata (V)'},
 'UKK-X-1-5':{p:[{max:1}],h:'Hambatan (Ω)'},
 'UKK-XI-1-1':{p:[{min:17.5}],h:'Lebar terkecil (mm)'},
 'UKK-XI-1-2':{p:[{min:17.3}],h:'Diameter terkecil (mm)'},
 'UKK-XI-1-3':{p:[{min:2}],tk:1,h:'Tebal kanvas (mm) dan kondisi pegas'},
 'UKK-XI-1-6':{p:[{max:112.5}],h:'Diameter dalam (mm)'},
 'UKK-XI-1-7':{p:[{min:124.7}],tk:1,h:'Panjang bebas (mm) dan kekenduran'},
 'UKK-XI-2-3':{p:[{r:[0.03,0.07]}],h:'Celah IN (mm)'},
 'UKK-XI-2-4':{p:[{r:[0.03,0.07]}],h:'Celah EX (mm)'},
 'UKK-XI-2-6':{p:[{r:[0.03,0.07]},{r:[0.03,0.07]}],h:'IN; EX setelah disetel (mm)'},
 'UKK-XI-3-3':{p:[{r:[0.05,0.09]}],h:'Celah IN (mm)'},
 'UKK-XI-3-4':{p:[{r:[0.05,0.09]}],h:'Celah EX (mm)'},
 'UKK-XI-3-6':{p:[{r:[0.05,0.09]},{r:[0.05,0.09]}],h:'IN; EX setelah disetel (mm)'}
};
var UKK_EPS=1e-9;
/* Aturan yang berlaku untuk satu butir: item.ar bila ada (null = tanpa angka), jika tidak tabel bawaan menurut ID. */
function ukkAr(i){if(!i)return null;if(i.ar!==undefined)return i.ar&&i.ar.p&&i.ar.p.length?i.ar:null;return UKK_ATURAN[i.id]||null}
var UKK_KURANG={hasil:'hasil pemeriksaan',status:'status',angka:'angka',teks:'teks',catatan:'catatan'};
/* angka dari teks: koma = desimal, titik ribuan (1.700) dibuang */
function ukkAngka(s){
 var t=String(s==null?'':s).replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/(\d),(\d)/g,'$1.$2');
 return (t.match(/\d+(?:\.\d+)?/g)||[]).map(Number)}
function ukkAdaTeks(s){
 var t=String(s==null?'':s).replace(/\d+(?:[.,]\d+)?/g,' ').replace(/\b(mm|cm3|cm|rpm|kpa|volt|ml|detik|dtk|sec|v|l|g|s)\b/gi,' ');
 return /[a-zA-Z]{3,}/.test(t)}
function ukkBagianOk(b,x){
 if(b.r)return x>=b.r[0]-UKK_EPS&&x<=b.r[1]+UKK_EPS;
 if(b.min!=null)return x>=b.min-UKK_EPS;
 if(b.max!=null)return x<=b.max+UKK_EPS;
 if(b.v!=null){var d=b.v*(b.tol||0)/100;return x>=b.v-d-UKK_EPS&&x<=b.v+d+UKK_EPS}
 if(b.a)return b.a.some(function(y){var d=y*(b.tol||0)/100;return x>=y-d-UKK_EPS&&x<=y+d+UKK_EPS});
 return false}
/* hasil: {poin:0|1, benar:0|1|null (status yang benar bila berangka), perlu:{hasil,status,catatan} bagian yang masih kurang} */
function ukkNilaiButir(item,status,hasil,catatan){
 var ar=ukkAr(item),h=String(hasil||'').trim(),c=String(catatan||'').trim(),kurang=[];
 var ada=status===1||status===0;
 if(!h)kurang.push('hasil');
 if(!ada)kurang.push('status');
 if(!ar){ /* tanpa angka */
  if(!c)kurang.push('catatan');
  return {poin:kurang.length?0:1,benar:null,kurang:kurang}}
 var n=ukkAngka(h);
 if(h&&n.length<ar.p.length)kurang.push('angka');
 if(ar.tk&&h&&!ukkAdaTeks(h))kurang.push('teks');
 var benar=null;
 if(n.length>=ar.p.length)benar=ar.p.every(function(b,i){return ukkBagianOk(b,n[i])})?1:0;
 if(ada&&status===0&&!c)kurang.push('catatan');
 var poin=(!kurang.length&&benar!==null&&status===benar)?1:0;
 return {poin:poin,benar:benar,kurang:kurang}}
/* calc untuk unit UKK: nilai unit = persentase butir yang dapat nilai */
function ukkCalc(job,checks,kkm,hs,hn){
 hs=hs||{};hn=hn||{};
 var by={},unmet=[],y=0,det={};
 Object.keys(ASPEK).forEach(function(a){by[a]={y:0,n:0}});
 job.items.forEach(function(i){
  var r=ukkNilaiButir(i,checks[i.id],hs[i.id],hn[i.id]);det[i.id]=r;
  if(r.poin){y++;by[i.a||'R'].y++}else{
   var al=r.kurang.length?'Belum lengkap: '+r.kurang.map(function(x){return UKK_KURANG[x]}).join(', '):(r.benar!==null&&checks[i.id]!==r.benar?'Status tidak cocok dengan hasil pemeriksaan dan standar':'');
   unmet.push(Object.assign({},i,{k:false,alasan:al}));by[i.a||'R'].n++}});
 var n=job.items.length,score=n?Math.round(100*y/n):0;
 return {score:score,by:by,crit:[],unmet:unmet,kompeten:score>=kkm,butir:det}}
(function(){
 var c0=calc;
 calc=function(job,checks,kkm,hs,hn){
  if(job&&job.ukk&&hs!==undefined)return ukkCalc(job,checks,kkm,hs,hn);
  return c0.apply(this,arguments)};
})();
/* ---- Aturan di editor (9 Des 2026): konversi antara aturan tersimpan dan isian editor, validasi, teks, dan uji coba ----
   Aturan tersimpan  ar = {p:[bagian...], h:'petunjuk isian', tk:1|0}; bagian = {r:[a,b]} | {min:x} | {max:x} | {v:x,tol:%} | {a:[x,y],tol:%}.
   Isian editor      ae = {p:[{j:'r'|'min'|'max'|'v'|'a', x:'', y:'', t:''}], h:'', tk:false}; angka disimpan sebagai teks (koma = desimal)
                     agar ketikan setengah jadi ("12,") tidak hilang. ae null = butir tanpa angka. */
var UKK_AR_MAXP=4,UKK_AR_JENIS=[['r','Rentang (dari – sampai)'],['min','Batas minimal (≥)'],['max','Batas maksimal (≤)'],['v','Nilai tetap ± toleransi %'],['a','Salah satu dari beberapa nilai']];
function ukkNumTeks(v){var s=String(v==null?'':v).trim().replace(',','.');if(s==='')return NaN;return /^-?\d+(?:\.\d+)?$/.test(s)?Number(s):NaN}
function ukkFmtAngka(n){return String(Math.round(n*1e6)/1e6).replace('.',',')}
function ukkArKeForm(ar){
 if(!ar||!ar.p||!ar.p.length)return null;
 return {p:ar.p.map(function(b){
  if(b.r)return {j:'r',x:ukkFmtAngka(b.r[0]),y:ukkFmtAngka(b.r[1]),t:''};
  if(b.min!=null)return {j:'min',x:ukkFmtAngka(b.min),y:'',t:''};
  if(b.max!=null)return {j:'max',x:ukkFmtAngka(b.max),y:'',t:''};
  if(b.v!=null)return {j:'v',x:ukkFmtAngka(b.v),y:'',t:ukkFmtAngka(b.tol||0)};
  if(b.a)return {j:'a',x:b.a.map(ukkFmtAngka).join('; '),y:'',t:ukkFmtAngka(b.tol||0)};
  return {j:'r',x:'',y:'',t:''}}),h:String(ar.h||''),tk:!!ar.tk};
}
/* {ar, err}: ar = aturan tersimpan (null bila tanpa angka), err = pesan galat atau ''. */
function ukkFormKeAr(ae){
 if(!ae)return {ar:null,err:''};
 var P=ae.p||[];if(!P.length)return {ar:null,err:'tambahkan minimal satu angka, atau pilih Tanpa angka'};
 if(P.length>UKK_AR_MAXP)return {ar:null,err:'maksimal '+UKK_AR_MAXP+' angka per butir'};
 var out=[];
 for(var i=0;i<P.length;i++){
  var b=P[i],n=P.length>1?'angka ke-'+(i+1)+': ':'',x=ukkNumTeks(b.x),y=ukkNumTeks(b.y),t=String(b.t==null?'':b.t).trim()===''?0:ukkNumTeks(b.t);
  if(b.j==='r'){if(isNaN(x)||isNaN(y))return {ar:null,err:n+'isi batas bawah dan batas atas'};if(x>y)return {ar:null,err:n+'batas bawah tidak boleh lebih besar dari batas atas'};out.push({r:[x,y]})}
  else if(b.j==='min'){if(isNaN(x))return {ar:null,err:n+'isi batas minimal'};out.push({min:x})}
  else if(b.j==='max'){if(isNaN(x))return {ar:null,err:n+'isi batas maksimal'};out.push({max:x})}
  else if(b.j==='v'){if(isNaN(x))return {ar:null,err:n+'isi nilai tetap'};if(isNaN(t)||t<0||t>100)return {ar:null,err:n+'toleransi 0–100 persen'};out.push({v:x,tol:t})}
  else if(b.j==='a'){
   var L=String(b.x==null?'':b.x).split(';').map(function(q){return q.trim()}).filter(Boolean).map(ukkNumTeks);
   if(!L.length||L.some(isNaN))return {ar:null,err:n+'isi nilai yang diizinkan, pisahkan dengan titik koma'};
   if(isNaN(t)||t<0||t>100)return {ar:null,err:n+'toleransi 0–100 persen'};out.push({a:L,tol:t})}
  else return {ar:null,err:n+'jenis aturan tidak dikenal'};
 }
 var h=String(ae.h==null?'':ae.h).trim();
 if(h.length>80)return {ar:null,err:'petunjuk isian maksimal 80 karakter'};
 var ar={p:out};if(h)ar.h=h;if(ae.tk)ar.tk=1;
 return {ar:ar,err:''};
}
/* Pemeriksaan bentuk aturan tersimpan (dipakai ukkValidateDoc). */
function ukkArCek(ar){
 if(ar===null||ar===undefined)return '';
 if(typeof ar!=='object'||!Array.isArray(ar.p)||!ar.p.length||ar.p.length>UKK_AR_MAXP)return 'aturan angka tidak valid';
 if(ar.h!==undefined&&(typeof ar.h!=='string'||ar.h.length>80))return 'petunjuk isian tidak valid';
 var num=function(v){return typeof v==='number'&&isFinite(v)};
 for(var i=0;i<ar.p.length;i++){
  var b=ar.p[i];if(!b||typeof b!=='object')return 'aturan angka tidak valid';
  if(b.r){if(!Array.isArray(b.r)||b.r.length!==2||!num(b.r[0])||!num(b.r[1])||b.r[0]>b.r[1])return 'rentang aturan tidak valid'}
  else if(b.min!=null){if(!num(b.min))return 'batas minimal tidak valid'}
  else if(b.max!=null){if(!num(b.max))return 'batas maksimal tidak valid'}
  else if(b.v!=null){if(!num(b.v)||(b.tol!==undefined&&(!num(b.tol)||b.tol<0||b.tol>100)))return 'nilai tetap tidak valid'}
  else if(b.a){if(!Array.isArray(b.a)||!b.a.length||!b.a.every(num)||(b.tol!==undefined&&(!num(b.tol)||b.tol<0||b.tol>100)))return 'daftar nilai tidak valid'}
  else return 'aturan angka tidak valid';
 }
 return '';
}
/* Teks ringkas aturan, mis. "12,3–12,8" atau "min. 17,5". Bagian dipisah "; ". */
function ukkArTeks(ar){
 if(!ar||!ar.p)return '';
 return ar.p.map(function(b){
  if(b.r)return ukkFmtAngka(b.r[0])+'–'+ukkFmtAngka(b.r[1]);
  if(b.min!=null)return 'min. '+ukkFmtAngka(b.min);
  if(b.max!=null)return 'maks. '+ukkFmtAngka(b.max);
  if(b.v!=null)return ukkFmtAngka(b.v)+(b.tol?' ± '+ukkFmtAngka(b.tol)+'%':'');
  if(b.a)return b.a.map(ukkFmtAngka).join(' atau ')+(b.tol?' ± '+ukkFmtAngka(b.tol)+'%':'');
  return ''}).join('; ');
}
/* Uji coba: {n:angka terbaca, benar:1|0|null, bagian:[1|0...], kurang:[...] } untuk satu contoh isian siswa. */
function ukkArUji(ar,teks){
 if(!ar)return {n:[],benar:null,bagian:[],kurang:[]};
 var n=ukkAngka(teks),kurang=[];
 if(!String(teks||'').trim())kurang.push('hasil');
 else if(n.length<ar.p.length)kurang.push('angka');
 if(ar.tk&&String(teks||'').trim()&&!ukkAdaTeks(teks))kurang.push('teks');
 var bagian=ar.p.map(function(b,i){return n.length>i?(ukkBagianOk(b,n[i])?1:0):null});
 var benar=n.length>=ar.p.length?(bagian.every(function(x){return x===1})?1:0):null;
 return {n:n,benar:benar,bagian:bagian,kurang:kurang};
}
/* Apakah teks Standar manual memuat angka aturan? Rentang harus memuat kedua ujungnya atau titik tengahnya; bagian lain cukup memuat salah satu angkanya. */
function ukkArStdCocok(ar,std){
 if(!ar||!ar.p||!String(std||'').trim())return true;
 var A=ukkAngka(std),ada=function(v){return A.some(function(a){return Math.abs(a-v)<=Math.max(1e-6,Math.abs(v)*1e-6)})};
 return ar.p.every(function(b){
  if(b.r)return (ada(b.r[0])&&ada(b.r[1]))||ada((b.r[0]+b.r[1])/2);
  var c=b.min!=null?[b.min]:b.max!=null?[b.max]:b.v!=null?[b.v]:b.a||[];
  return c.some(ada)});
}
/* petunjuk isian dan penanda kekurangan di form */
function ukkHint(i){var a=ukkAr(i);return a&&a.h?a.h:'Hasil pemeriksaan'}
function ukkNeedHtml(i,status,hasil,catatan){
 var r=ukkNilaiButir(i,status,hasil,catatan),k=r.kurang;
 return k.length?'Perlu: '+k.map(function(x){return UKK_KURANG[x]}).join(', '):''}
function ukkTampilNeed(id){
 var row=document.querySelector('.ukk-row[data-id="'+id+'"]');if(!row||typeof V==='undefined'||!V.job)return;
 var it=V.job.items.filter(function(x){return x.id===id})[0],el=row.querySelector('.ukk-need');if(!it||!el)return;
 var v=V.checks[id],hs=hsOf()[id],hn=hnOf()[id];
 el.textContent=(v===undefined&&!hs&&!hn)?'':ukkNeedHtml(it,v,hs,hn)}
document.addEventListener('input',function(e){var t=e.target,id=t&&t.dataset&&(t.dataset.hs||t.dataset.hn);if(id)ukkTampilNeed(id)});
document.addEventListener('change',function(e){var t=e.target,id=t&&t.dataset&&t.dataset.ukst;if(id)ukkTampilNeed(id)});

/* Tampilan butir UKK (9 Des 2026): chip standar di bawah nama butir (HP), Catatan dilipat untuk butir berangka. */
function ukkButirAngka(i){var a=ukkAr(i);return !!(a&&a.p&&a.p.length)}
function ukkStdChip(i){return i.std?'<span class="ukk-std">Standar: '+esc(i.std)+'</span>':''}
function ukkCatInput(i,attr,val){
 var wajib=!ukkButirAngka(i),buka=wajib||String(val||'').trim()!=='';
 var ph=wajib?'Wajib: temuan atau tindakan':'Temuan atau tindakan (opsional)';
 return '<input class="ukk-cat" '+attr+' placeholder="'+ph+'"'+(buka?'':' hidden')+'>'+(buka?'':'<button type="button" class="ukk-cat-btn" data-ukcat>+ Tambah catatan</button>');
}
if(typeof document!=='undefined')document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-ukcat]');if(!b)return;
 var inp=b.parentNode.querySelector('.ukk-cat');if(!inp)return;
 inp.hidden=false;b.remove();if(!inp.disabled)inp.focus();
});
