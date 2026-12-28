/* v146: penempatan yang disimpan serentak tidak terbaca ulang tiap muat PKL. node tools/uji-hemat-pkl.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const ctx={}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8'),ctx);
let jam=Date.parse('2026-12-28T06:00:00Z'), baca=0, inc=null;
const Asli=vm.runInContext('Date',ctx);
class D extends Asli{constructor(...a){a.length?super(...a):super(jam)}static now(){return jam}}
ctx.__D=D; vm.runInContext('Date=__D',ctx);
const server={pkl:[],pkl_tugas:Array.from({length:23},(_,i)=>({$id:'g'+i,$updatedAt:'2026-12-27T10:00:0'+(i%5)+'.000Z',jenis:'tugas'})),pkl_catat:[],pkl_nilai:[]};
const PK={D:{tempat:[],tugas:[]},loaded:false,loading:false,err:[]};
const Q={greaterThan:(a,v)=>v,equal:()=>null};
const A={PK,saya:()=>'g',cloud:()=>true,siap:()=>true,lokal(){},kuras:async()=>{},staf:()=>true,inc:()=>inc,tulisInc:o=>{inc=o},hapusInc(){},db:'d',penuh:86400000,
  koleksi:{tempat:'pkl',tugas:'pkl_tugas'},semua:Object.keys(server),kueri:(s,me,sj)=>ctx.PklInti.repoKueri(Q,s,me,sj),
  daftar:async(c,q)=>{const r=server[c].filter(d=>!q.length||d.$updatedAt>q[0]);baca+=r.length;return r},
  urai:d=>({id:d.$id,jenis:d.jenis,r:1}),periksa(){},simpan(){},selesai(){}};
const muat=async()=>{baca=0;await ctx.PklInti.muatData.muat(A);jam+=120000;return baca};
assert.equal(await muat(),23,'pertama penuh');
await muat(); assert.equal(await muat(),0,'stabil tidak membaca ulang');
server.pkl_tugas.push({$id:'baru',$updatedAt:new D().toISOString(),jenis:'tugas'});
assert.equal(await muat(),1,'hanya yang baru'); assert.equal(PK.D.tugas.length,24);
console.log('LULUS uji-hemat-pkl');

/* v147: lewat 24 jam cukup dihitung; penghapusan di perangkat lain memicu baca penuh; batas 7 hari tetap */
let hitung=0; A.hitung=async c=>{hitung++;return server[c].length};
inc=null; assert.equal(await muat(),24,'penuh, catat selisih'); assert.ok(inc.off);
hitung=0; await muat(); assert.equal(hitung,0,'di bawah 24 jam tidak menghitung');
jam+=25*3600000; assert.equal(await muat(),0,'lewat 24 jam tanpa baca penuh'); assert.equal(hitung,4);
server.pkl_tugas.shift(); jam+=25*3600000; assert.equal(await muat(),23,'ada yang dihapus: baca penuh'); assert.equal(PK.D.tugas.length,23);
jam+=8*86400000; assert.equal(await muat(),23,'7 hari: penuh');
A.hitung=async()=>null; jam+=8*86400000; await muat(); assert.ok(!inc.off,'tak bisa dihitung: kembali ke 24 jam');
jam+=25*3600000; assert.equal(await muat(),23);
console.log('LULUS uji-hemat-pkl v147');
