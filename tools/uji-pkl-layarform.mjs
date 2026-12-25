import fs from 'node:fs';import assert from 'node:assert';
import {layar} from './_layar.mjs';
const L=layar();
const inti=new Function(fs.readFileSync('js/pkl-inti.js','utf8')+';return PklInti')();
const N=['PklInti','PK','pkSchema','pkKolom','pkLokData','pkSuratData','pkReact','pkAksiAtas','pkNilaiTeks','pkHanyaBimbingan','pkSidSaya','pkTempatSaya','esc'];
const ambil=p=>(p?fs.readFileSync(p,'utf8'):L).match(/^function pkFormView[\s\S]*?^}/m)[0],J=L.match(/^var PK_JUDUL = \{[\s\S]*?\};/m)[0];
const pick=a=>a[Math.random()*a.length|0],baru=ambil(),lama=ambil('tools/_pkl-layarform-lama.js');
for(let i=0;i<20000;i++){
 const k=pick(['koreksi','tempat','tugas','jurnal','jurnalcat','kunjungan','nilai','info','x<']),f={id:pick(['','1']),uraian:pick(['','<u>']),tanggal:pick([undefined,'d']),unit:pick(['','n']),kendala:pick(['','&k'])},b=pick([true,false]),S=pick([{},{a:1}]),T=pick([[],[1]]);
 const jalan=src=>new Function(...N,J+'\n'+src+';return pkFormView()')(inti,{fk:k,f},()=>[{k:'lng'},{k:'pksSelesai'}],x=>x.k,()=>'L',()=>'S',(a,c,d)=>JSON.stringify(d),()=>'A',()=>'N',()=>b,()=>S,()=>T,s=>'['+s+']');
 assert.strictEqual(jalan(baru),jalan(lama));
}
console.log('sama: 20000 keadaan');
