/* Uji Hapus nilai per sekolah: hanya data sekolah aktif yang dihitung dan dihapus; data sekolah lain dan yang tidak pasti tetap. */
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert';
const baca=(f)=>fs.readFileSync(new URL('../js/'+f,import.meta.url),'utf8');
const dokumen={hasil:[],lkpd:[],lkpd_bukti:[],soal_hasil:[],soal_run:[]};
const hapus=[];
const users=[
 {id:'df1',nama:'Ani',kelas:'X',sekolah:'DF',peran:'siswa'},{id:'df2',nama:'Budi',kelas:'XI',sekolah:'DF',peran:'siswa'},
 {id:'md1',nama:'Cici',kelas:'X',sekolah:'MEDINA',peran:'siswa'},{id:'md2',nama:'Dedi',kelas:'XI',sekolah:'MEDINA',peran:'siswa'},{id:'md3',nama:'Eka',kelas:'XII',sekolah:'MEDINA',peran:'siswa'}];
for(const c of Object.keys(dokumen)){
 dokumen[c]=[{$id:c+'-a',sid:'df1',siswa:'Ani',kelas:'X'},{$id:c+'-b',sid:'md1',siswa:'Cici',kelas:'X'},{$id:c+'-c',sid:'md2',siswa:'Dedi',kelas:'XI'},{$id:c+'-d',sid:'md3'},{$id:c+'-e',sid:'hilang99'}];
}
let skala=130;for(let i=0;i<skala;i++)dokumen.hasil.push({$id:'h-md-'+i,sid:'md1',siswa:'Cici',kelas:'X'});
const Query={limit:(n)=>({m:'limit',v:n}),cursorAfter:(id)=>({m:'cur',v:id}),select:(a)=>({m:'sel',v:a})};
const Cloud={on:true,db:{
 async listDocuments(db,col,q){
  if(!dokumen[col])throw new Error('Collection with the requested ID could not be found.');
  const lim=q.find(x=>x.m==='limit').v,cur=q.find(x=>x.m==='cur');
  let L=dokumen[col];if(cur){const i=L.findIndex(d=>d.$id===cur.v);L=L.slice(i+1)}
  return {documents:L.slice(0,lim),total:dokumen[col].length};
 },
 async deleteDocument(db,col,id){hapus.push(col+':'+id);dokumen[col]=dokumen[col].filter(d=>d.$id!==id)}
}};
const doc={listeners:[],addEventListener(){},getElementById(){return null},querySelector(){return null}};
const S={user:{id:'adm',sekolah:'MEDINA',peran:'admin'},users,results:[{id:'r1',sid:'df1'},{id:'r2',sid:'md1'}],lkpd:[],lkpdBukti:[],tab:'hapusnilai'};
const ctx={window:null,S,Cloud,Appwrite:{Query},CFG:{DB:'tbsm'},document:doc,navigator:{onLine:true},NAVTABS:[],ICO:{},
 LOGO_DF:'',LOGO_MEDINA:'',localStorage:{getItem(){return null},setItem(){}},location:{search:''},can:()=>true,esc:(x)=>String(x),
 svg:()=>'',toast:(m)=>{ctx.__toast=m},render(){},viewKatalog(){return ''},persist(){},refreshData(){},URLSearchParams};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(baca('sekolah.js'),ctx);
vm.runInContext(baca('hapus-nilai.js'),ctx);
const run=(c)=>vm.runInContext(c,ctx);
/* 1. hitung: Medina aktif */
run('HN.hit=false');await run('hnHitung()');
let cnt=run('HN.cnt'),lw=run('HN.lewat');
assert.strictEqual(cnt.hasil,3+skala,'hasil Medina saja: 3 sid dikenal + '+skala);
assert.strictEqual(cnt.lkpd,3);assert.strictEqual(cnt.ujian,6);assert.strictEqual(lw.hasil,1,'sid hilang dilewati');
/* 2. frasa memuat nama sekolah */
assert.strictEqual(run('hnFrasa()'),'HAPUS MEDINA');
assert.strictEqual(run('hnOk()'),false,'kotak kosong dan belum diketik = terkunci');
/* 3. hapus hasil dan ujian */
run("HN.sel.hasil=true;HN.sel.ujian=true;HN.ket='hapus medina'");assert.strictEqual(run('hnOk()'),true);
await run('hnJalan()');
assert(hapus.length>0);assert(hapus.every(x=>!/-a$/.test(x)&&!/-e$/.test(x)),'data Darul Fatwa dan data tidak pasti tidak boleh terhapus');
assert.strictEqual(dokumen.hasil.filter(d=>/^h-md|^hasil-[bcd]$/.test(d.$id)).length,0);
assert.deepStrictEqual(dokumen.hasil.map(d=>d.$id).sort(),['hasil-a','hasil-e']);
assert.strictEqual(dokumen.lkpd.length,5,'lkpd tidak dipilih');
assert.deepStrictEqual(S.results.map(r=>r.id),['r1'],'salinan lokal hanya milik Medina yang dibuang');
assert.strictEqual(run("HN.sel.hasil||HN.sel.ujian"),false,'pilihan dikosongkan setelah selesai');
/* 4. ganti ke Darul Fatwa */
S.user={id:'adm',sekolah:'ALL',peran:'admin'};ctx.localStorage.getItem=()=>'DF';
run('HN.sek="";HN.hit=false;HN.cnt=null');
assert.strictEqual(run('hnSek()'),'DF');await run('hnHitung()');
assert.strictEqual(run('HN.cnt').lkpd,1,'Darul Fatwa hanya 1 lkpd (df1)');
/* 5. admin lintas tanpa pilihan sekolah: terkunci */
ctx.localStorage.getItem=()=>'';run('HN.hit=false');await run('hnHitung()');
assert.strictEqual(run('hnOk()'),false);assert.strictEqual(JSON.stringify(run('HN.cnt')),'{}');
console.log('lolos hapus nilai per sekolah');
