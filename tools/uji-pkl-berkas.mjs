// Membandingkan berkas.ts (lewat js/pkl-inti.js) dengan pembacaan baris JavaScript lama.
import fs from 'node:fs'; import vm from 'node:vm';
const c={console}; vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8'),c);
vm.runInContext(`
var pkxHdr=PklInti.xls.hdr,pkxKosong=PklInti.xls.kosong;
function lama(raw,sp){var out=[],kosong=0;raw.forEach(function(r0,i){var r={},ada=false,data=false;Object.keys(r0).forEach(function(h){var hn=pkxHdr(h),k=sp.map[hn]||(sp.res?sp.res(hn):'');if(!k)return;var v=r0[h];if(pkxKosong(v))return;if(pkxKosong(r[k]))r[k]=v;ada=true;if(!sp.data||sp.data.indexOf(k)>-1)data=true});if(!ada)return;if(sp.data&&!data){kosong++;return}out.push({line:i+2,r:r})});out.kosong=kosong;return out}
var kol=[['nama','Nama siswa',['siswa','namasiswa']],['nis','NIS/Username',['nisn']],['tempat','Tempat PKL',['duniakerja']]];
var res=function(h){var m=h.match(/^tp([1-4])/);return m?'tp'+m[1]:''};
var judul=['Nama siswa','Siswa','NISN','Tempat PKL','Dunia Kerja','TP1 (angka)','tp2','Lain'],isi=['','  ',null,0,'Ani',75],s=7,n=0,beda=0;
function acak(a){s=(s*48271)%2147483647;return a[s%a.length]}
for(var t=0;t<3000;t++){
 var sp={judul:'X',kol:kol,wajib:['nama'],res:acak([res,undefined]),data:acak([['tp1','tp2'],undefined]),map:PklInti.berkas.petaKolom(kol)};
 var raw=[0,1,2].map(function(){var o={};judul.forEach(function(j){if(acak([0,1]))o[j]=acak(isi)});return o});
 var a=lama(raw,sp),b=PklInti.berkas.baris(raw,sp);n++;
 if(JSON.stringify([a,a.kosong])!==JSON.stringify([b,b.kosong]))beda++;
}
var sp={judul:'Nilai',kol:kol,wajib:['nama'],map:PklInti.berkas.petaKolom(kol)};
var cek=[PklInti.berkas.periksa([],sp,5),PklInti.berkas.periksa([{Lain:1}],sp,5),PklInti.berkas.periksa([{Siswa:'a'},{},{}],sp,2),PklInti.berkas.periksa([{Siswa:'a'}],sp,2)];
`,c);
const ok=c.beda===0&&c.cek[0].startsWith('Berkas kosong')&&c.cek[1].includes('(Nilai)')&&c.cek[2].startsWith('Maksimal 2')&&c.cek[3]==='';
console.log(ok?`LOLOS: ${c.n} keadaan, 0 berbeda`:`GAGAL: ${c.beda} berbeda ${JSON.stringify(c.cek)}`);
process.exit(ok?0:1);
