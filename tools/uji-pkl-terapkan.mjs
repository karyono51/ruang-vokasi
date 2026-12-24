// Membandingkan terapkan.ts (lewat js/pkl-inti.js) dengan alur simpan impor JavaScript lama.
import fs from 'node:fs'; import vm from 'node:vm';
const c={console,Promise}; vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8'),c);
const hasil=await vm.runInContext(`
var pkxGalat=PklInti.xls.galat;
async function lama(h,sp,io){
 if(!h.ok.length){var m0='Tidak ada baris yang dapat diimpor.'+(h.same?' '+h.same+' baris sama dengan data yang sudah ada.':'')+(h.kosong?' '+h.kosong+' baris tanpa isian dilewati.':'')+(h.contoh&&!h.err.length&&!h.same?' Hanya baris contoh yang ditemukan.':'')+(h.err.length?'\\n\\n'+pkxGalat(h):'');await io.info(m0);return}
 var msg='Impor '+sp.judul+' PKL: '+PklInti.ringkasImpor(h,sp.satuan)+'.'+(h.kosong?'\\n'+h.kosong+' baris tanpa isian dilewati.':'')+(h.err.length?'\\n\\nBaris yang ditolak tidak diimpor:\\n'+pkxGalat(h):'')+'\\n\\nSel kosong tidak menghapus data yang sudah ada.';
 if(!await io.tanya(msg,'Terapkan '+h.ok.length))return;
 var baru=0,ubah=0,tunda=0;
 for(var i=0;i<h.ok.length;i+=5){await Promise.all(h.ok.slice(i,i+5).map(function(it){return io.simpan(sp.dk,it.o).then(function(ok){return ok},function(){return false}).then(function(ok){if(it.baru)baru++;else ubah++;if(!ok)tunda++})}))}
 io.lapor('Impor selesai: '+baru+' baru, '+ubah+' diperbarui'+(h.same?', '+h.same+' tidak berubah':'')+(h.err.length?', '+h.err.length+' ditolak':'')+(tunda?'. '+tunda+' tersimpan di perangkat dan dikirim saat online.':''));
 io.gambar()}
(async function(){
 var s=7,beda=0,n=0;function a(m){s=(s*48271)%2147483647;return s%m}
 for(var t=0;t<2000;t++){
  var ok=[],err=[],i,N=a(13);for(i=0;i<N;i++)ok.push({line:i+2,baru:!!a(2),o:{id:i,r:a(3)}});
  for(i=a(4);i>0;i--)err.push({line:i,msg:'salah '+i});
  var h={ok:ok,err:err,same:a(3),contoh:a(2),kosong:a(3)},setuju=!!a(4),sp={dk:'nilai',judul:'Nilai',satuan:'nilai'};
  var jejak=[[],[]],f=[lama,PklInti.lanjutkan];
  for(var v=0;v<2;v++){let L=jejak[v];await f[v](h,sp,{simpan:function(k,o){L.push(['s',k,o.id]);return o.r===2?Promise.reject(1):Promise.resolve(o.r===0)},info:function(m){L.push(['i',m])},tanya:function(m,b){L.push(['t',m,b]);return setuju},lapor:function(m){L.push(['l',m])},gambar:function(){L.push(['g'])}})}
  n++;if(JSON.stringify(jejak[0])!==JSON.stringify(jejak[1]))beda++;
 }
 return [n,beda];
})()`,c);
console.log(hasil[1]?`GAGAL: ${hasil[1]} berbeda`:`LOLOS: ${hasil[0]} keadaan, 0 berbeda`);
process.exit(hasil[1]?1:0);
