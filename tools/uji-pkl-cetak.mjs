// Cetak jurnal lama vs baru: kartu dan urutan panggilan PDF harus sama.
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs';import assert from 'node:assert';
import { layar } from './_layar.mjs';
const baca=p=>fs.readFileSync(p,'utf8'),inti=baca('js/pkl-inti.js'),mg=layar(),k=pklSemua();
const baru=mg.slice(mg.indexOf('function pkmgCetakEnv('),mg.indexOf('function pasangMingguan('))+k.slice(k.indexOf('function pkJurnalEnv'),k.indexOf('\n',k.indexOf('function pkPdfJurnal(sid)'))+1);
const lama=baca('tools/_pkl-cetak-lama.js');
const N=['PKMG','S','isStaff','pkTugasSiswa','pkJurnalSiswa','pkListSaya','pkContohTersembunyi','pkNm','pkmgDaftarSenin','pkmgSenin','pkToday','pkPdfSiap','toast','pkmgNomor','pkmgBaris','pkmgHalIsi','pkmgHalKosong','pkPdfFoot','pkUser','pkSlug','pkoKode','pkmgTambah','pkmgTglPendek','pkO','bpSelect','pkTempatNama','window','pkIdentSiswa','pkKop','pkPdfIdent','PK_TH','pkAscii','pkTglHari','pkTtd'];
const pick=a=>a[Math.random()*a.length|0];
for(let i=0;i<8000;i++){
 const c={sid:pick(['','*','a','z']),senin:pick(['','m1','m2']),jml:pick(['5','7']),user:pick([null,{id:'a'},{id:'a'}]),staf:pick([true,false]),siap:pick([0,1,1]),tg:pick([null,{tempatId:'t'}]),nj:pick([0,1]),T:pick([[],[{sid:'b'},{sid:'a'},{sid:'a'}],[{sid:'a',status:'dibatalkan'},{sid:'b'}]]),M:pick([[],['m1','m2']]),no:pick([0,1,3]),ada:pick([true,false]),nama:pick(['Ani',undefined])};
 const jalan=(src)=>{const log=[],PKMG={sid:c.sid,senin:c.senin,jml:c.jml},L=(...a)=>log.push(a);
  const doc={addPage:()=>L('page'),save:n=>L('save',n),autoTable:o=>L('tabel',o),lastAutoTable:{finalY:50}},J=()=>c.nj?[{tanggal:'t',unit:'u',uraian:'r'}]:[];
  const f=new Function(...N,inti+'\n'+src+';return {pkMingguKartu,pkmgIsi,pkmgSemua,pkmgKosong,pkPdfJurnal}')(PKMG,{user:c.user},()=>c.staf,()=>c.tg,J,()=>c.T,()=>false,x=>'n'+x.sid,s=>s.length?c.M:[],s=>s,()=>'m1',()=>c.siap,s=>L('toast',s),()=>c.no,()=>[{ada:c.ada}],(d,...a)=>L('isi',...a),(d,...a)=>L('kosong',...a),()=>L('kaki'),()=>({nama:c.nama}),s=>s,()=>'K',s=>s+'+6',s=>s,(v,l,ket)=>({v,l,ket}),(a,l,cur,o)=>({html:JSON.stringify([a,l,cur,o])}),id=>'T'+id,{jspdf:{jsPDF:function(){return doc}}},()=>({rows:[0,1,2,3,4,5,6,7],guru:'g',instr:'i',u:{nama:c.nama}}),(d,j)=>L('kop',j),(d,r)=>{L('ident',r);return 60},{},s=>s,s=>s,(d,y,a,b)=>L('ttd',y,a,b));
  const out=[];
  if(c.user)for(const n of ['pkMingguKartu','pkmgIsi','pkmgSemua','pkmgKosong'])out.push(f[n]());
  out.push(f.pkPdfJurnal('a'));
  return{log,out,PKMG}};
 assert.deepStrictEqual(jalan(baru),jalan(lama),JSON.stringify(c));
}
console.log('cetak sama: 8000 keadaan');
