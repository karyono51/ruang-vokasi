// Jalankan pkAbsenKirim lama dan baru pada keadaan acak, bandingkan efeknya.
import fs from 'node:fs';import assert from 'node:assert';
const inti=new Function(fs.readFileSync('js/pkl-inti.js','utf8')+';return PklInti')();
import { pklSemua } from './_ts-pkl.mjs';
const ambil=(p)=>(p==='js/pkl.js'?pklSemua():fs.readFileSync(p,'utf8')).match(/^function pkAbsenKirim[\s\S]*?^}/m)[0];
const pick=a=>a[Math.random()*a.length|0];
const N=['PklInti','PK','S','PK_TIPE','pkTugasSiswa','pkToday','pkFotoWajib','render','actRole','pkAbsenKunci','pkMasukMalam','pkList','pkById','pkTempatBerkoordinat','pkSet','setTimeout','pkJarak','pkAbsId','pkJam','pkPut','pkGpsSegar','toast','pkLoad'];
const lama=ambil('tools/_pkl-kirim-lama.js'),baru=ambil('js/pkl.js');let kirim=0;
for(let i=0;i<60000;i++){
 const k={f:{tipe:pick(['masuk','pulang','izin','sakit']),foto:pick(['','x','x']),fotoLangsung:pick([0,1,1]),fotoTgl:pick(['d','d','z']),cat:pick(['',' ','c'])},role:pick(['siswa','siswa','siswa','guru']),tg:pick([null,{tempatId:'t'},{tempatId:'t'}]),mulai:pick(['','','','Belum']),wajib:pick([0,1]),mm:pick([null,{tanggal:'c'}]),
  A:[0,1,2].map(()=>({sid:pick(['s','x']),tanggal:pick(['d','c']),tipe:pick(['masuk','pulang','izin','sakit','-'])})),tp:pick([undefined,{lat:'1',lng:'2',radius:pick([0,'50'])}]),ada:pick([true,false]),tolak:pick(['tolak','tanda']),gps:pick([null,{lat:1.5,lng:2,acc:pick([0,100,900])}]),j:pick([10,240,9999])};
 const jalan=src=>{const log=[],f={...k.f},PK={f,gps:k.gps};
  new Function(...N,src+';pkAbsenKirim()')(inti,PK,{user:{id:'s',nama:'n'}},{masuk:'Masuk',pulang:'Pulang',izin:'Izin',sakit:'Sakit'},()=>k.tg,()=>'d',()=>k.wajib,()=>log.push(['r',PK.msg]),()=>k.role,()=>({mulai:k.mulai}),()=>k.mm,()=>k.A,()=>k.tp,()=>k.ada&&!!k.tp,()=>({tolak:k.tolak}),()=>0,()=>k.j,(...a)=>a.join(),()=>'j',(n,o)=>{log.push(['put',o]);return{then(){}}},()=>log.push(['gps']),()=>{},()=>{});
  return{log,f,msg:PK.msg}};
 const x=jalan(baru);assert.deepStrictEqual(x,jalan(lama));if(x.log.some(l=>l[0]==='put'))kirim++;
}
console.log('sama: 60000 keadaan, terkirim',kirim);
