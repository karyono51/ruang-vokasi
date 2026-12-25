// Membandingkan tombol Simpan formulir PKL (siapSimpan.ts + pkl.js) dengan salinan beku JS lama.
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm';
const baca=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const src=pklSemua(),a=src.indexOf('function pkEnvSimpan'),b=src.indexOf('\n}\n',src.indexOf('function pkSimpan(){',a))+3;
const c={console,Promise}; vm.createContext(c);
vm.runInContext(baca('../js/pkl-inti.js'),c);
vm.runInContext(`
var s=11;function a(m){s=(s*48271)%2147483647;return s%m}function p(x){return x[a(x.length)]}
var W,L,PK,S,id;
var uid=()=>'id'+(++id),pkToday=()=>'2026-12-24',actRole=()=>W.peran,isStaff=()=>W.peran!=='siswa',pkHanyaBimbingan=()=>W.bimbingan;
var pkSchema=()=>W.skema,pkFotoWajib=()=>W.wajib,pkBolehJurnal=()=>W.tolakJurnal,pkBolehTempatkan=()=>W.tempatkan,pkSidSaya=()=>W.sid;
var pkList=k=>W.data[k]||[],pkById=(k,i)=>pkList(k).find(x=>x.id===i),pkUser=i=>pkList('users').find(x=>x.id===i),pkTugasSiswa=s=>pkList('tugas').find(x=>x.sid===s);
var pkOptKoreksi=()=>W.opsi,pkNm=o=>'N'+o.sid,pkKl=o=>'K'+o.sid;
var pkLokTempel=x=>x==='tempel'?[-6.9,107.6]:null,pkLokPendek=x=>x==='pendek';
var pkLokBuka=x=>({then(y){L.push(['buka',x]);y([-6.1,107.1])}});
var pkbKirim=o=>{L.push(['info',o])},pkDrafHapus=()=>L.push(['draf']),toast=m=>L.push(['toast',m]);
var render=()=>L.push(['render',PK.msg,PK.simpan,PK.mode]);
var pkPut=(k,o)=>({then(y,n){L.push(['put',k,JSON.parse(JSON.stringify(o))]);if(W.put===2)n(1);else y(W.put===0)}});
`,c);
const lama=baca('./_pkl-simpan-lama.js'),baru=src.slice(a,b);
const jalan=kode=>{vm.runInContext(kode,c);return c.pkSimpan};
const A=jalan(lama),B=(()=>{vm.runInContext(baru,c);return c.pkSimpan})();
const hasil=vm.runInContext(`(function(F){
var n=0,beda=0,contoh='';
var nilai=['','x','0','75','101','-1',undefined];
for(var t=0;t<30000;t++){
 var k=p(['info','tempat','tugas','nilai','kunjungan','jurnal','jurnalcat','koreksi']),f={};
 var isi={id:['','t1','n9'],sid:['s1','s2'],tempatId:['t1','t2',''],guruId:['g1','',undefined],tanggal:['2026-12-20','2026-12-30',''],tp1:nilai,tp2:nilai,
  lat:['','0','-6,9','abc','tempel','pendek',-6.5],lng:['','0','107.6','xyz',107],kuota:['','2',undefined],radius:['','0','150'],foto:['','f.jpg'],instruktur:['','Dedi'],
  mulai:['2026-07-01','',],selesai:['2027-06-30','2026-01-01'],status:['aktif','selesai',''],nama:['A'],uraian:["u"," "],dibuatOleh:['','z']};
 for(var key in isi){var v=p(isi[key]);if(v!==undefined&&a(5))f[key]=v}
 if(k==='koreksi'){f.sid=f.sid||'s1';f.tanggal=f.tanggal||'2026-12-20'}
 var W0={peran:p(['siswa','guru','admin']),bimbingan:!a(3),skema:a(4)?[]:[{k:'uraian',l:'Uraian',r:1}],wajib:!a(3),tolakJurnal:a(3)?'':'Jurnal ditutup',tempatkan:!!a(4),sid:a(2)?{s1:1}:{},opsi:a(2)?[{v:'s1'},null]:[],put:a(3),
  data:{users:[{id:'s1',nama:'Ani',kelas:'XII'},{id:'g1',nama:'Guru'}],tempat:[{id:'t1',kuota:1,instruktur:'Ins'}],nilai:a(2)?[{id:'n1',sid:'s1'}]:[],tugas:a(2)?[{id:'x1',sid:p(['s1','s2']),tempatId:'t1',status:'aktif',mulai:'2026-07-01',selesai:'2027-06-30'}]:[]}};
 var out=F.map(function(fn){globalThis.pkSimpan=fn;W=JSON.parse(JSON.stringify(W0));L=[];id=0;S={user:{id:'u1',nama:'Saya',kelas:'XII'}};PK={fk:k,f:Object.assign({},f),mode:'form',msg:'',simpan:0};var e='';try{fn()}catch(x){e=String(x.message)}return JSON.stringify([L,PK,e])});
 n++;if(out[0]!==out[1]){beda++;contoh=contoh||k+' '+out[0].slice(0,200)+' | '+out[1].slice(0,200)}
}
return [n,beda,contoh]})`,c)([A,B]);
console.log(hasil[1]?`GAGAL: ${hasil[1]} berbeda, mis. ${hasil[2]}`:`LOLOS: ${hasil[0]} keadaan, 0 berbeda`);
process.exit(hasil[1]?1:0);
