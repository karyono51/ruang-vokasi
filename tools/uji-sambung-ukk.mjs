/* Sambungan Observasi UKK ke pemindai Absensi, dengan kode asli kedua sisi: node tools/uji-sambung-ukk.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const T=(n,c,i)=>{console.log((c?'  ok   ':'  GAGAL ')+n+(c?'':' '+JSON.stringify(i)));if(!c)process.exitCode=1};
let saves=0;const noop=()=>{};
const siswa=(id,nama,kelas,extra)=>Object.assign({id,nama,kelas,username:'26'+id,peran:'siswa',aktif:true},extra||{});
let ROMBEL=[
 {id:'rb1',nama:'X TBSM 1',tingkat:'X',aktif:true,tahunId:'t1',waliId:'g1',anggota:['s1','s2']},
 {id:'rb2',nama:'X TBSM 2',tingkat:'X',aktif:true,tahunId:'t1',waliId:'g1',anggota:['s6']},
 {id:'rb3',nama:'XI TBSM 1 (lama)',tingkat:'XI',aktif:true,tahunId:'t0',anggota:['s3']},
 {id:'rb4',nama:'XII Nonaktif',tingkat:'XII',aktif:false,tahunId:'t1',waliId:'g1',anggota:['s7']}];
const ctx={console,JSON,Math,Date,Array,Object,String,Number,Error,Promise,parseInt,unescape,encodeURIComponent,setTimeout,clearTimeout,
 document:{addEventListener:noop,createElement:()=>({style:{},appendChild:noop}),head:{appendChild:noop},getElementById:()=>null,querySelector:()=>null,body:{appendChild:noop}},
 navigator:{},ICO:{chev:''},KLS:['X','XI','XII'],
 S:{user:{id:'g1',nama:'Pak Guru',peran:'guru'},users:[siswa('s1','Andi','X'),siswa('s2','Budi','X'),siswa('s3','Cici','XI'),siswa('s4','Dedi','X',{aktif:false}),siswa('s5','Eko','X'),siswa('s6','Fani','X'),siswa('s7','Gita','XII'),{id:'g2',nama:'Guru Lain',peran:'guru'}],observasi:[]},
 V:{mode:'list'},NAVTABS:[],NAVPERM:{},hasRole:(u,r)=>String(u.peran).split(',').indexOf(r)>-1,schAkunOk:()=>true,schNama:()=>'SMKS Uji',
 AKD:{loaded:true},akKelasAll:()=>ROMBEL,akTahunAktif:()=>({nama:'2026/2027'}),akTahunNama:id=>({t1:'2026/2027',t0:'2025/2026'}[id]||''),
 ymd:t=>{const d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)},
 toast:noop,save:()=>{saves++},persist:noop,render:noop,actRole:()=>'guru',isStaff:()=>true,can:()=>true,
 esc:s=>String(s==null?'':s),svg:()=>'<svg/>',needX:()=>true,dl:noop,uiConfirm:async()=>true,Cloud:{on:false},drOpen:noop,
 viewKatalog:()=>'<k/>',schObsList:l=>l,obsTipe:r=>r&&r.tipe==='siswa'?'siswa':'guru',
 viewAkun:()=>'<div><button type="button" class="btn small" data-act="akunedit" data-v="s1">Ubah</button><button type="button" class="btn small" data-act="akunedit" data-v="g2">Ubah</button></div>'};
ctx.window=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/core.js',import.meta.url),'utf8').match(/function unAngka[^\n]*/)[0],ctx);
vm.runInContext(fs.readFileSync(new URL('../js/akun-contoh.js',import.meta.url),'utf8'),ctx);
vm.runInContext(fs.readFileSync(new URL('../js/qr.js',import.meta.url),'utf8'),ctx);
vm.runInContext(fs.readFileSync(new URL('../js/absensi.js',import.meta.url),'utf8')+'',ctx);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8'),ctx);
/* sisi UKK */
Object.assign(ctx,{localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},addEventListener:noop,
 $:()=>null,$$:()=>[],LKPD_MODULES:[],lkSaveModules:noop,uoUnit:()=>({}),schKode:()=>'DF',schEf:()=>({}),akNis:u=>'99'+u.id});
Object.assign(ctx.S,{lkpdModules:[],observasi:[],tab:'observasi-ukk'});
ctx.KELAS={X:{fase:'E'},XI:{fase:'F'},XII:{fase:'F'}};
for(const f of ['data.js','observasi-ukk.js'])vm.runInContext(fs.readFileSync(new URL('../js/'+f,import.meta.url),'utf8'),ctx);
const R=s=>vm.runInContext(s,ctx);
let dibuka=null;
ctx.PklInti.pemindaiAbsensi={...ctx.PklInti.pemindaiAbsensi,kamera:(opt,k)=>{dibuka={opt,k}}};
R("OU.rb='';OU.d=obuBaruIsi();OU.ds=[OU.d];OU.mode='form'");
R('obuScanSiswa()');
T('tombol scan UKK membuka pemindai Absensi',!!dibuka&&typeof dibuka.opt.kait==='function',dibuka);
const kode=ctx.PklInti.dataAbsensi.isiKode('s1');
T('barcode kartu siswa terbaca',R('abUrai('+JSON.stringify(kode)+')')==='s1',kode);
const h=dibuka.opt.kait(kode);
T('hasil pindai mengisi siswa',h.ok&&h.selesai&&R('OU.d.sel')==='s1'&&R('OU.d.nis')==='99s1',h);
T('barcode dengan cek salah ditolak',dibuka.opt.kait('TBSM|s1|xxxx').ok===false);
T('pemindai menerima konteks yang sama',dibuka.k.urai(kode)==='s1');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')+fs.readFileSync(new URL('../js/muat-malas.js',import.meta.url),'utf8');
T('absensi.js terdaftar dimuat aplikasi',/js\/absensi\.js/.test(html));
