// Penggerak antrean lama vs baru pada keadaan acak: bandingkan urutan panggilan dan isi akhir.
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs';import assert from 'node:assert';
const inti=fs.readFileSync('js/pkl-inti.js','utf8'),lama=fs.readFileSync('tools/_pkl-alur-lama.js','utf8');
const J=pklSemua(),f=n=>J.match(new RegExp('^function '+n+'\\([\\s\\S]*?(\\}\\n|\\}$)','m'))[0];
const satu=n=>J.match(new RegExp('^function '+n+'\\(.*$','m'))[0];
const baru=J.match(/^function pkAlur\(\)[\s\S]*?^}/m)[0]+'\n'+['pkRemote','pkFlush','pkPut'].map(satu).join('\n');
const N=['PK','PKC','Cloud','S','isStaff','schKode','pkUploadFoto','pkRepoAmbil','pkRepoTimpa','pkRepoBaru','pkRepoUbah','pkParse','pkPack','pkSaveLocal','pkBukanMilik'];
const pick=a=>a[Math.random()*a.length|0];Date.now=()=>1000;
async function jalan(src,c){
 const log=[],PK={D:structuredClone(c.D)};
 const gagal=(n)=>async(...a)=>{log.push([n,...a.slice(0,2)]);if(c.galat[n])throw c.galat[n];return{}};
 const fn=new Function(...N,inti+'\n'+src+';return {pkPut,pkFlush}')(PK,{absen:'c',jurnal:'c',nilai:'n'},{on:c.on,db:c.db},{user:c.user},()=>c.staf,()=>'mdn',
  async o=>{log.push(['foto',o.id])},gagal('ambil'),gagal('timpa'),gagal('baru'),gagal('ubah'),()=>({cat:'g'}),(k,o)=>({k,id:o.id}),()=>log.push(['simpan']),o=>o.sid==='lain');
 const hasil=c.op==='put'?await fn.pkPut(c.k,structuredClone(c.o)):await fn.pkFlush();
 return{log,hasil,D:PK.D};
}
for(let i=0;i<5000;i++){
 const rec=()=>({id:pick(['p_20261224m1','x1','x2']),sid:pick(['s','lain']),r:pick([0,1]),d:pick([0,1])});
 const E=()=>pick([null,null,{code:409},{message:'putus'}]);
 const c={D:{absen:[rec(),rec()],jurnal:[rec()],nilai:[]},on:pick([0,1,1]),db:pick([0,1,1,1]),user:pick([null,{id:'s'}]),staf:pick([true,false]),op:pick(['put','flush']),k:pick(['absen','jurnal','nilai']),o:rec(),galat:{baru:E(),timpa:E(),ubah:E(),ambil:E()}};
 assert.deepStrictEqual(await jalan(baru,c),await jalan(lama,c),JSON.stringify(c));
}
console.log('antrean sama: 5000 keadaan');
