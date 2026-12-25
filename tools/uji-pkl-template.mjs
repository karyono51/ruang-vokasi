// Membandingkan template impor (template.ts lewat glue pkl-io.js) dengan salinan beku JS lama.
import sumber from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm';
const baca=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const io=sumber('io'),baru=io.slice(io.indexOf('function pkoDataTemplate'),io.indexOf('/* ---------- Impor ----------'));
const lama=baca('./_pkl-template-lama.js').replace(/pkoTemplate/g,'lamaTemplate');
const c={console}; vm.createContext(c);
vm.runInContext(baca('../js/pkl-inti.js'),c);
vm.runInContext(`
var s=7;function a(m){s=(s*48271)%2147483647;return s%m}
var D,hasil,PKX_MAKS=500,PK_CEK=[['k1'],['k2']],PKO_PENDEK=['Satu','Dua'];
var needX=()=>true,pkoKepsek=()=>false,toast=()=>{},pkoSpec=t=>({sheet:t.toUpperCase(),tpl:t+'.xlsx'}),pkoTulis=(x,n)=>{hasil=JSON.stringify([x,n])};
var pkTP=()=>['a','b','c','d'],pkSiswaAll=()=>D.u,pkoPeserta=u=>u.kelas!=='X',pkGuruAll=()=>D.g,pkList=k=>D[k],pkListSaya=k=>D[k];
var pkoNis=u=>u.nis||'',pkTugasSiswa=sid=>D.tugas.find(t=>t.sid===sid),pkAktifTugas=sid=>D.tugas.find(t=>t.sid===sid&&t.status==='aktif');
var pkTempatNama=id=>'PT '+id,pkTerisi=id=>D.tugas.filter(t=>t.tempatId===id).length,pkUrutNama=(x,y)=>x.nama.localeCompare(y.nama),pkoUrutTN=(x,y)=>String(x.tempatId).localeCompare(y.tempatId);
var pkUser=id=>D.u.find(u=>u.id===id),pkNm=g=>'N'+g.sid,pkKl=g=>'K'+g.sid,pkNilaiAkhir=n=>n.tp1?+n.tp1:null,pkPredikat=v=>v==null?'-':'B',pkoCekItem=(sid,k)=>(sid.length+k.charCodeAt(1)+D.tugas.length)%2===0;
`,c);
vm.runInContext(lama+'\n'+baru,c);
const [n,beda]=vm.runInContext(`(function(){var n=0,beda=0;
for(var t=0;t<500;t++){
 var u=[0,1,2,3].slice(0,a(5)).map(i=>({id:'s'+i,nama:'S'+i,kelas:['X','XII',''][a(3)],nis:a(2)?'12'+i:''}));
 D={u:u,g:a(2)?[{nama:'G'}]:[],tempat:[{id:'T2',nama:'Z',kuota:a(3)||''},{id:'T1',nama:'A',kota:a(2)?'Bdg':''}],
  tugas:Array.from({length:a(6)},()=>({sid:'s'+a(5),tempatId:'T'+(1+a(2)),status:['aktif','selesai','dibatalkan'][a(3)]})),
  nilai:Array.from({length:a(4)},()=>({sid:'s'+a(5),tp1:['',0,80][a(3)],tp2:[undefined,null,90][a(3)],catGuru:a(2)?'ok':''}))};
 for(var tab of ['tugas','kunjungan','nilai','cek']){lamaTemplate(tab);var x=hasil;pkoTemplate(tab);n++;if(x!==hasil)beda++}
}
return [n,beda]})()`,c);
console.log(beda?`GAGAL: ${beda} berbeda`:`LOLOS: ${n} template, 0 berbeda`);
process.exit(beda?1:0);
