// Membandingkan pengaturan, koordinat, penempatan cepat, dan draf dengan salinan beku JS lama.
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm';
const baca=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const src=pklSemua();
const nama=['pkSetSimpan','pkKoordSimpan','pkDrafBaca','pkCepatSimpan'];
const baru=nama.map(n=>{const a=src.indexOf((n==='pkCepatSimpan'?'async ':'')+'function '+n+'(');const b=n==='pkDrafBaca'?src.indexOf('\n',a):src.indexOf('\n}',a)+2;return src.slice(a,b)}).join('\n');
const muat=kode=>{const c={console};vm.createContext(c);vm.runInContext(baca('../js/pkl-inti.js'),c);vm.runInContext(`
var W,L,PK,S,n,PK_DRAF='d';
var actRole=()=>W.peran,schKode=()=>W.kode,pkList=()=>W.setelan?[W.setelan]:[],pkSet=()=>({foto:{a:1}}),toast=m=>L.push(m),render=()=>L.push('r');
var pkPut=async(k,o)=>{L.push([k,JSON.stringify(o)]);return W.ok},isLihat=()=>W.lihat,pkById=(k,i)=>W.tempat&&W.tempat.id===i?W.tempat:null;
var pkLokTempel=v=>v==='baik'?[-6.91234567,107.6]:null,pkLokPendek=v=>v==='pendek',pkLokBuka=async()=>{if(W.ok)return['baik'];throw Error('gagal buka')};
var localStorage={getItem:()=>W.draf},pkBolehTempatkan=()=>W.boleh,pkAktifTugas=s=>s==='a',pkTerisi=()=>W.isi,pkUser=i=>i?{nama:'G'}:null,uid=()=>'id'+(++n);
`,c);vm.runInContext(kode,c);return c};
const A=muat(baca('./_pkl-lain2-lama.js')),B=muat(baru);
let s=5;const a=m=>(s=(s*48271)%2147483647)%m,p=x=>x[a(x.length)];
let jml=0,beda=0;
for(let t=0;t<4000;t++){
 const W={peran:p(['admin','guru']),kode:p(['MEDINA','',null]),setelan:p([null,{id:'s',tolak:1}]),ok:!!a(2),lihat:!a(4),boleh:!!a(4),isi:a(3),
  tempat:p([null,{id:'t',nama:p(['B','']),kuota:p(['',1,3]),instruktur:'I'}]),draf:p([null,'x{','{"uid":"u","k":"nilai","f":{}}','{"uid":"z","k":"a","f":1}','{}'])};
 const arg={set:p([{},{foto:{b:2}},{tolak:false,libur:[]}]),kq:p(['','baik','pendek','abc']),ids:p([[],['a','b'],['b','c','d']]),g:p(['','g']),m:p(['','2026-07-01']),e:p(['','2026-01-01','2027-01-01']),user:p([null,{id:'u'}])};
 const out=[];
 for(const c of [A,B]){
  c.W=JSON.parse(JSON.stringify(W));c.L=[];c.n=0;c.S={user:arg.user};c.PK={kq:{t:arg.kq}};
  const r=[];
  for(const f of [()=>c.pkSetSimpan(arg.set),()=>c.pkKoordSimpan('t'),()=>c.pkDrafBaca(),()=>c.pkCepatSimpan(arg.ids,'t',arg.g,arg.m,arg.e)]){r.push(await f());await new Promise(q=>setImmediate(q))}
  out.push(JSON.stringify([r,c.L,c.PK,c.W.tempat]));
 }
 jml++;if(out[0]!==out[1])beda++;
}
console.log(beda?`GAGAL: ${beda} berbeda`:`LOLOS: ${jml} keadaan, 0 berbeda`);
process.exit(beda?1:0);
