/* v143: data serentak tidak terbaca ulang, salinan bertahan setelah Keluar, penghapusan terdeteksi. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const src=fs.readFileSync(new URL('../js/core.js',import.meta.url),'utf8');
const potong=src.slice(src.indexOf('var INC_V='),src.indexOf('var Cloud={'));
const store={}; let jam=Date.parse('2026-12-28T05:00:00Z');
const ls={getItem:k=>k in store?store[k]:null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};
const lsProxy=new Proxy(ls,{ownKeys:()=>Object.keys(store),getOwnPropertyDescriptor:()=>({enumerable:true,configurable:true})});
class D extends Date{constructor(...a){a.length?super(...a):super(jam)}static now(){return jam}}
let server=Array.from({length:59},(_,i)=>({$id:'h'+i,$updatedAt:'2026-12-27T10:00:0'+(i%9)+'.000Z'})), baca=0;
const Q={greaterThan:(f,v)=>({gt:v}),limit:n=>({lim:n})};
const ctx={localStorage:lsProxy,Date:D,console,CFG:{DB:'d'},S:{},Appwrite:{Query:Q},Object,Math,JSON,Promise};
vm.createContext(ctx); vm.runInContext(potong,ctx);
const pilih=q=>server.filter(d=>q.every(x=>!x.gt||d.$updatedAt>x.gt));
const cloud={list:async(c,q)=>{const r=pilih(q);baca+=Math.max(1,r.length);return r},db:{listDocuments:async()=>{baca++;return{total:server.length,documents:[]}}}};
const map=d=>({id:d.$id,r:1});
let arr=[],c={};
async function muat(){baca=0;const base=arr.length?{c,lim:ctx.INC_PENUH.staf,limObs:ctx.INC_PENUH_OBS.staf,hapus:false}:null;
  const r=await ctx.incMuat(cloud,'hasil',[],map,base,base&&arr,'hasil');arr=r.arr;c={hasil:r.st};jam+=300000;return r}
await muat(); assert.equal(baca,59,'pertama penuh');
await muat(); await muat(); assert.equal(baca,2,'stabil: 1 cek perubahan + 1 hitung, dapat '+baca);
server=server.slice(1); let r=await muat(); assert.equal(r.inc,false); assert.equal(arr.length,58,'hapus di perangkat lain terdeteksi');
await muat(); server.push({$id:'baru',$updatedAt:new D().toISOString()}); r=await muat(); assert.equal(arr.length,59); assert.ok(r.inc);
/* Keluar lalu masuk lagi */
ls.setItem('tbsm-snap',JSON.stringify({user:{id:'u1'},ts:jam,results:arr,inc:{v:ctx.INC_V,sc:'staf',uid:'u1',db:'d',c}}));
ctx.incArsipkan(); ls.removeItem('tbsm-snap');
assert.ok(ctx.incBase({id:'u1'},'staf',false),'salinan akun sama dipakai');
assert.equal(ctx.incBase({id:'u2'},'staf',false),null,'akun lain tidak memakai');
for(const u of ['u2','u3','u4']){jam+=1000;ls.setItem('tbsm-snap',JSON.stringify({user:{id:u},ts:jam}));ctx.incArsipkan()}
assert.equal(Object.keys(store).filter(k=>k.startsWith('tbsm-arsip-snap.')).length,3,'maks 3 akun');
jam+=8*86400000; assert.equal(ctx.incBase({id:'u1'},'staf',false),null,'kedaluwarsa 7 hari');
console.log('LULUS uji-hemat-masuk');
