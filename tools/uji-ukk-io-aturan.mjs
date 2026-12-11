#!/usr/bin/env node
/* Uji impor Excel unit UKK: aturan penilaian otomatis butir (ar) tidak hilang saat unit yang ada diperbarui dari Excel.  node tools/uji-ukk-io-aturan.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
import { pasangFixtureUkk1 } from './_fixture-ukk1-lama.mjs';
const rd=(p)=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ctx={console,calc(){},ASPEK:{R:1},document:{addEventListener(){},head:{appendChild(){}}},esc:s=>String(s),FORM_UKK:{},KELAS:{XII:{fase:'F',judul:'XII'}},uoNorm:o=>o||{mode:'tanpa',lembar:''},uoCek:()=>'',UKK_MAXITEM:60,
 schNorm:x=>String(x||'').toUpperCase(),schKode:()=>'DF',needX:()=>true,LKPD_MODULES:[],JOBS_ARSIP:[],S:{lkpdModules:[]},ukkDocOf:()=>null,ukkJobBy:id=>ctx.JOBS.find(j=>j.id===id)||null};
vm.createContext(ctx);vm.runInContext(rd('js/data.js'),ctx);vm.runInContext(rd('js/ukk-aturan.js'),ctx);pasangFixtureUkk1(vm,ctx);
const kel=rd('js/ukk-kelola.js');const cut=(a,b)=>kel.slice(kel.indexOf(a),kel.indexOf(b,kel.indexOf(a)+a.length));
vm.runInContext(cut('var UKK_KID_RE','function ukkRebuild')+cut('function ukkDocFromJob','/* ---------- ').split('function ukkValidateDoc')[0],ctx);
vm.runInContext(cut('function ukkValidateDoc','\n}\n')+'\n}\n',ctx);
ctx.ukkT=s=>s?new Date(s).getTime():0;
const io=rd('js/ukk-io.js');vm.runInContext(io.slice(io.indexOf('function ukiKolom'),io.indexOf('function ukiRowsUnit'))+io.slice(io.indexOf('function ukiBaris'),io.indexOf('function ukiRowsUnit')),ctx);
vm.runInContext(io.slice(io.indexOf('async function ukiParse'),io.indexOf('function ukiPreview')),ctx);
ctx.schNama=()=>'';ctx.schEf=()=>({});ctx.normKelas=v=>{v=String(v||'').toUpperCase().replace(/[^XIV]/g,'');return ['X','XI','XII'].includes(v)?v:''};
let ok=0,bad=0;const T=(n,c)=>{c?ok++:(bad++,console.log('GAGAL',n))};
// tabel lembar palsik: Unit & Butir
const base=ctx.JOBS.find(j=>j.id==='UKK-1');
const unitRow={'Kode unit':'UKK-1','Judul':'Perawatan Berkala Engine Injeksi 4 Tak','Tipe kendaraan':base.unit,'Kelas':'XII','Waktu (menit)':20};
const butir=base.items.slice(0,3).map((i,q)=>({'Kode unit':'UKK-1','No':q+1,'Komponen':i.t,'Standar manual':i.std}));
ctx.XLSX={read:()=>({SheetNames:['Unit','Butir'],Sheets:{Unit:'u',Butir:'b'}}),utils:{sheet_to_json:(s)=>s==='u'?[unitRow]:butir}};
const r=await vm.runInContext('ukiParse',ctx)({arrayBuffer:async()=>new ArrayBuffer(1)}).catch(e=>({gagal:e.message}));

const d=r.ok&&r.ok[0]&&r.ok[0].doc;
T('impor terbaca tanpa galat', r.ok&&r.ok.length===1&&!r.err.length&&d);
if(d){
 T('impor unit yang ada: aturan butir dibawa menurut posisi (ar eksplisit)', d.items[0].ar&&d.items[0].ar.p[0].r[0]===13&&d.items[1].ar&&d.items[1].ar.p[0].v===0.8);
 T('impor: dokumen lolos validasi dengan ar', !ctx.ukkValidateDoc(Object.assign({},d,{status:'draft'})));
}
console.log(ok+' lulus, '+bad+' gagal, galat: '+JSON.stringify(r.err||r.gagal||[]).slice(0,200)); process.exit(bad?1:0);
