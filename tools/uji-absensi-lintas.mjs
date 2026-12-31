/* Isian rombel lain, Hapus data, dan rombel yang belum termuat: node tools/uji-absensi-lintas.mjs */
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
vm.runInContext(fs.readFileSync(new URL('../js/absensi.js',import.meta.url),'utf8'),ctx);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8'),ctx);
let kirim={};ctx.abReact=(m,id,d)=>{kirim[m]=d};ctx.abAdminSelfie=()=>admin;ctx.pkList=()=>[];
let admin=true;
const R=s=>vm.runInContext(s,ctx);
ctx.abAdminSelfie=()=>admin;ctx.actRole=()=>admin?'admin':'guru';
const sesi=(id,akun,rb,tgl,rows)=>({id,tipe:'absen',kategori:'hadir',tanggal:tgl,pengamatId:akun,guru:akun,kelas:'X',payload:JSON.stringify({v:2,j:'h',rb,rows})});
const awal=()=>{ctx.S.observasi=[sesi('lama','g1','kX','2026-12-27',{s1:{s:'S',t:1},s5:{s:'H',t:1}}),sesi('pas','g1','rb1','2026-12-31',{s2:{s:'I',t:2}})];
 R("AB.tab='rekap';AB.j='h';AB.rb='rb1';AB.rk.rb='rb1';AB.rk.j='h';AB.rk.bulan='2026-12';AB.tgl='2026-12-27'")};
let kelola;ctx.window.AbsensiReact={kelola:(el,d)=>{kelola=d}};
ctx.document.getElementById=id=>id==='ab-kelola'?{}:null;
const tanggal=()=>{R('abKelola()');return [...new Set(kelola.sesi.map(r=>r.tanggal))].sort().join(' ')};
awal();
T('rekap menghitung 2 sesi',R('abRekapData().sess.length')===2,R('abRekapData().sess.length'));
T('daftar Hapus memuat tanggal yang sama dengan Rekap',tanggal()==='2026-12-27 2026-12-31',tanggal());
T('Isi absen memuat isian sendiri yang tersimpan di rombel lain',(R("abBaris('rb1','2026-12-27','h')").s1||{}).s==='S');
/* hapus 27 Des: hanya siswa rombel ini */
await R("abHapusTanggal('rb1','h',['2026-12-27'])");
const sisa=ctx.S.observasi.find(r=>r.id==='lama'),rows=sisa?JSON.parse(sisa.payload).rows:{};
T('isian siswa rombel terhapus',!rows.s1,rows);
T('isian siswa di luar rombel tetap ada',!!rows.s5,rows);
T('sesi tanggal lain tidak tersentuh',ctx.S.observasi.some(r=>r.id==='pas'));
/* wali kelas: tidak ditawari sesi milik akun lain */
awal();admin=false;ctx.S.observasi[0].pengamatId='lain';
T('bukan admin: sesi akun lain tidak ditawarkan untuk dihapus',tanggal()==='2026-12-31',tanggal());
/* rombel belum termuat */
admin=true;ctx.S.observasi=[];const simpanRombel=ROMBEL;ROMBEL=[];ctx.AKD={loaded:false,err:[]};
T('belum termuat: tidak bisa menyimpan',R("abSet('kX','2026-12-31','h','s1','H')")===false&&ctx.S.observasi.length===0,ctx.S.observasi);
R("AB.tab='isi'");R('viewAbsensi()');
T('belum termuat: layar menunggu, daftar siswa tidak digambar',/rombel/i.test((kirim.halaman||{}).tanpaWali||''),kirim.halaman);
ctx.AKD={loaded:true,err:[]};
T('sekolah tanpa rombel tetap bisa memakai Kelas X',R("abSet('kX','2026-12-31','h','s1','H')")===true);
