// Membandingkan impor TypeScript (js/pkl-inti.js) dengan salinan JavaScript lama.
import sumber from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm';
let n=0; const c={console,uid:()=>'id'+(n++)}; vm.createContext(c);
const muat=f=>vm.runInContext(fs.readFileSync(new URL(f,import.meta.url),'utf8'),c);
muat('../js/pkl-inti.js');
vm.runInContext(`
var PKX_TEKS=20,pkxKosong=PklInti.xls.kosong,pkxTeks=PklInti.xls.teks,pkxAngka=PklInti.xls.angka;
function pkxTgl(v){return /^\\d{4}-\\d\\d-\\d\\d$/.test(v)?v:pkxKosong(v)?'':null}
var D={},pkList=k=>D[k]||[],U=[{id:'a',nama:'Ani',kelas:'XII'},{id:'b',nama:'Budi'},{id:'c',nama:'Cici',luar:1}];
var pkSiswaAll=()=>U,pkUser=id=>U.find(u=>u.id===id),pkoPeserta=u=>!u.luar;
function pkoSiswaCari(r,p){var u=p.find(x=>x.nama===r.nama);return u?{u:u}:{err:'tidak ada siswa'}}
var pkTempatNama=id=>'PT '+id;
function pkToday(){return '2099-12-31'}
function pkoTempatCari(n){return n==='T1'||n==='T2'?{t:{id:n,nama:n,kuota:n==='T1'?1:'',instruktur:'Dedi'}}:{err:'tidak ada tempat'}}
function pkoGuruCari(n){return n==='Guru'?{g:{id:'a',nama:'Guru'}}:{err:'tidak ada guru'}}
var pkTugasSiswa=s=>pkList('tugas').find(t=>t.sid===s),pkCekOf=s=>pkList('cek').find(t=>t.sid===s);
var PK_CEK=[['k1'],['k2']],PKO_PENDEK=['Satu','Dua'];
var pkoHasil=()=>({ok:[],err:[],same:0,contoh:0,kosong:0});
function pkoAkhir(h,rows){h.kosong=rows.kosong||0;h.ok.sort((a,b)=>a.line-b.line);h.err.sort((a,b)=>a.line-b.line);return h}
var pkoContoh=v=>/^\\(contoh\\)/i.test(pkxTeks(v));
function pkoSama(ex,o,keys,def){return keys.every(function(k){var a=ex[k],b=o[k];if(a==null||a==='')a=def&&def[k]!==undefined?def[k]:'';if(b==null||b==='')b=def&&def[k]!==undefined?def[k]:'';return String(a)===String(b)})}
`,c);
muat('./lama-pkl-impor.js');
vm.runInContext('var L={t:pkoParseTugas,k:pkoParseKunjungan,n:pkoParseNilai,c:pkoParseCek}',c);
const src=sumber('io');
vm.runInContext(src.slice(src.indexOf('function pkoLingkungan'),src.indexOf('/* ---------- Template')),c);
let s=7; const acak=a=>a[(s=(s*48271)%2147483647)%a.length];
const teks=['','  ','x','panjang sekali melebihi batas dua puluh'];
const sel={mulai:['','2026-07-01','2026-09-01','salah'],selesai:['','2027-06-30','2026-01-01','salah'],status:['','Aktif','selesai','Batal','??'],instruktur:['','Joko'],nama:['Ani','Budi','Cici','Dodi','(CONTOH) z',''],tempat:['T1','T2','T9','','(contoh) t'],kota:[''],
 tanggal:['2026-07-01','2026-07-02','salah',''],guru:['','Guru','Lain'],mode:['','online','datang','??'],temuan:teks,tindak:teks,
 tp1:['',0,'80,5',101,'-1','abc',75],tp2:['',90],tp3:[''],tp4:['',100],catGuru:teks,catInstr:teks,
 k1:['','Ya','belum',1,0,true,'??'],k2:['','V','-',2]};
let jumlah=0,ok=0;
for(let i=0;i<30000;i++){
  c.D={
    tugas:acak([[],[{id:'g1',sid:'a',tempatId:'T1',mulai:'2026-07-01',selesai:'2027-06-30'},{id:'g2',sid:'a',tempatId:'T1',status:'selesai',mulai:'2026-09-01',selesai:'2027-06-30'}],[{id:'g3',sid:'b',tempatId:'T1',status:'aktif',mulai:'2026-07-01',selesai:'2027-06-30',instruktur:'x'}],[{sid:'a',tempatId:'T1',status:'aktif',guruId:'b'}],[{sid:'b',tempatId:'T2',status:'dibatalkan'}]]),
    kunjungan:acak([[],[{id:'k',tanggal:'2026-07-01',tempatId:'T1',temuan:'x'}]]),
    nilai:acak([[],[{id:'n',sid:'a',tp1:75,tp2:'',nama:'Ani'}]]),
    cek:acak([[],[{id:'cek_a',sid:'a',items:{k1:true}}]])};
  vm.runInContext('D=this.D',c);
  const rows=[2,3,4].map(line=>({line,r:Object.fromEntries(Object.entries(sel).map(([k,v])=>[k,acak(v)]))}));
  c.R=rows;
  for(const [j,f] of [['t','pkoParseTugas'],['k','pkoParseKunjungan'],['n','pkoParseNilai'],['c','pkoParseCek']]){
    n=0; const a=vm.runInContext(`JSON.stringify(L.${j}(R))`,c);
    n=0; const b=vm.runInContext(`JSON.stringify(${f}(R))`,c);
    if(a!==b){console.error('BEDA',f,JSON.stringify(rows),a,b);process.exit(1)}
    jumlah++; ok+=JSON.parse(a).ok.length;
  }
}
console.log('OK',jumlah,'perbandingan,',ok,'baris diterima');
