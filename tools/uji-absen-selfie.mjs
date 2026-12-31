/* Uji absen selfie kelas dan link report orangtua: node tools/uji-absen-selfie.mjs
   Bagian 1: aksi laporan di fungsi foto-drive dengan Appwrite dan Drive tiruan (cakupan token, rekap, privasi, foto, paginasi).
   Bagian 2: js/absen-selfie.js di sandbox (rekap sama dengan server, gerbang rombel, kartu Beranda, token). Kamera dan GPS asli tidak bisa diuji di sini. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm';
const T=(n,c,i)=>{console.log((c?'  ok   ':'  GAGAL ')+n+(c?'':' '+JSON.stringify(i)));if(!c)process.exitCode=1};

/* ---------- Appwrite dan Drive tiruan ---------- */
const DOCS={pkl_nilai:{},pkl_catat:{}};let tanpaIndeksTgl=false,panggilan=[];const ARSIP=[];
const jawab=(st,obj)=>({ok:st<400,status:st,json:async()=>obj,headers:{get:()=>'image/jpeg'},arrayBuffer:async()=>Buffer.from('FOTO-DRIVE')});
globalThis.fetch=async(url,opt)=>{
 url=String(url);panggilan.push(url);
 if(url.startsWith('https://oauth2.googleapis.com/token'))return jawab(200,{access_token:'tok',expires_in:3000});
 if(url.startsWith('https://www.googleapis.com/drive/v3/files?')){const q=decodeURIComponent(new URL(url).searchParams.get('q')||'');
  if(/mimeType='application\/vnd\.google-apps\.folder'/.test(q))return jawab(200,{files:[{id:'FOLDER1'}]});
  return jawab(200,{files:ARSIP.map(f=>({id:f.id,name:f.name}))})}
 if(url.includes('/drive/v3/files/ARS')&&url.includes('alt=media')){const f=ARSIP.find(f=>url.includes('/files/'+f.id+'?'));return f?{ok:true,status:200,text:async()=>JSON.stringify({dokumen:f.dokumen})}:jawab(404,{})}
 if(url.startsWith('https://www.googleapis.com/drive/v3/files/'))return url.includes('FILEHILANG')?jawab(404,{}):jawab(200,{});
 const u=new URL(url);const m=/collections\/([a-z_]+)\/documents(?:\/([^/?]+))?$/.exec(u.pathname);if(!m)return jawab(404,{message:'?'});
 const col=DOCS[m[1]];
 if(m[2]){const d=col[decodeURIComponent(m[2])];return d?jawab(200,d):jawab(404,{message:'tidak ada'})}
 let L=Object.values(col),lim=100,cur=null;
 for(const q of u.searchParams.getAll('queries[]')){const o=JSON.parse(q);
  if(o.method==='equal')L=L.filter(d=>o.values.includes(d[o.attribute]));
  else if(o.method==='greaterThanEqual'){if(tanpaIndeksTgl)return jawab(400,{message:'Index not found'});L=L.filter(d=>d[o.attribute]>=o.values[0])}
  else if(o.method==='lessThanEqual'){L=L.filter(d=>d[o.attribute]<=o.values[0])}
  else if(o.method==='limit')lim=o.values[0];else if(o.method==='cursorAfter')cur=o.values[0]}
 L.sort((a,b)=>a.$id.localeCompare(b.$id));if(cur){const i=L.findIndex(d=>d.$id===cur);L=L.slice(i+1)}
 return jawab(200,{documents:L.slice(0,lim)});
};
process.env.APPWRITE_ENDPOINT='https://x.test/v1';process.env.APPWRITE_FUNCTION_PROJECT_ID='p';process.env.GOOGLE_CLIENT_ID='a';process.env.GOOGLE_CLIENT_SECRET='b';process.env.GOOGLE_REFRESH_TOKEN='c';
const fn=await import('../functions/foto-drive/src/main.js');const lp=await import('../functions/foto-drive/src/laporan.js');
const jalan=async(body,hdr)=>{let out;const res={json:(o,st)=>{out={st:st||200,o}}};await fn.default({req:{bodyJson:body,headers:hdr||{'x-appwrite-key':'K'}},res,error:()=>{}});return out};
const TK='abcdefghij0123456789klmnopqrstuv',TK2='zzzzzzzzzz0123456789zzzzzzzzzzzz',TKX='kedaluwarsa0123456789abcdefghij',TKM='dicabut000123456789abcdefghijkl';
const ids=[{id:'s1',nama:'Ahmad'},{id:'s2',nama:'Budi'},{id:'s3',nama:'Citra'}];
const tautan=(id,p,jenis)=>{DOCS.pkl_nilai[id]={$id:id,jenis:jenis||'tautan',payload:JSON.stringify(p)}};
tautan(TK,{rb:'rb1',rn:'X TSM 1',sid:'',exp:Date.now()+864e5,aktif:true,ids});
tautan(TK2,{rb:'rb1',rn:'X TSM 1',sid:'s2',exp:Date.now()+864e5,aktif:true,ids:[ids[1]]});
tautan(TKX,{rb:'rb1',rn:'X TSM 1',exp:Date.now()-1000,aktif:true,ids});
tautan(TKM,{rb:'rb1',rn:'X TSM 1',exp:Date.now()+864e5,aktif:false,ids});
tautan('salahjenis0123456789abcdefghij',{rn:'X',exp:Date.now()+864e5,ids},'cek');
let n=0;const rec=(sid,tanggal,tipe,jam,x)=>{const id='r'+String(++n).padStart(4,'0');DOCS.pkl_catat[id]={$id:id,jenis:'absenkelas',sid,tanggal,payload:JSON.stringify(Object.assign({tipe,jam,foto:'drive:FILEDRIVE'+id,lokasi:'ya',lat:-6.9,lng:107.6,cat:''},x||{}))}};
/* 3 hari kelas: 2 Des (s1 masuk, s2 masuk terlambat, s3 sakit), 3 Des (s1 masuk, s2 izin), 4 Des (s1 masuk+pulang) */
rec('s1','2026-12-02','masuk','06:50');rec('s2','2026-12-02','masuk','07:20',{telat:true});rec('s3','2026-12-02','sakit','',{cat:'demam, surat dokter menyusul',foto:''});
rec('s1','2026-12-03','masuk','06:55');rec('s2','2026-12-03','izin','',{cat:'acara keluarga',foto:''});
rec('s1','2026-12-04','masuk','06:58');rec('s1','2026-12-04','pulang','15:10');
rec('s1','2026-11-30','masuk','06:50');
DOCS.pkl_catat.pkl1={$id:'pkl1',jenis:'absen',sid:'s1',tanggal:'2026-12-02',payload:JSON.stringify({tipe:'masuk',foto:'drive:FILEPKL'})};
rec('s9','2026-12-02','masuk','06:00');

console.log('Fungsi foto-drive: aksi laporan (tanpa login)');
let r=await jalan({action:'laporan',t:TK,minggu:'2026-11-30'});
T('link kelas: berhasil',r.st===200&&r.o.ok,r);
T('minggu belum diarsipkan: dibaca dari Appwrite',r.o.sumber==='appwrite'&&r.o.minggu==='2026-11-30'&&r.o.sampai==='2026-12-06',r.o);
T('hari kelas minggu itu = 4 (30 Nov, 2, 3, 4 Des)',r.o.hari===4,r.o.hari);
const A=r.o.siswa.find(s=>s.n==='Ahmad'),B=r.o.siswa.find(s=>s.n==='Budi'),C=r.o.siswa.find(s=>s.n==='Citra');
T('Ahmad H4 T0 A0',A.H===4&&A.T===0&&A.A===0,A);
T('Budi H1 T1 I1 A2',B.H===1&&B.T===1&&B.I===1&&B.A===2,B);
T('Citra S1 A3',C.S===1&&C.A===3&&C.H===0,C);
T('hanya minggu diminta (tidak ada catatan di luar 30 Nov - 6 Des)',r.o.rec.every(x=>x.tgl>='2026-11-30'&&x.tgl<='2026-12-06'),r.o.rec.length);
T('absen PKL dan siswa luar cakupan tidak ikut',r.o.rec.length===8,r.o.rec.length);
const js=JSON.stringify(r.o);
T('link kelas tidak memuat keterangan izin/sakit',!js.includes('demam')&&!js.includes('acara keluarga'),null);
T('koordinat GPS dan ID siswa tidak dikirim',!js.includes('107.6')&&!js.includes('"s1"')&&!js.includes('sid'),null);
r=await jalan({action:'laporan',t:TK2,minggu:'2026-11-30'});
T('link ortu: hanya satu siswa',r.o.siswa.length===1&&r.o.siswa[0].n==='Budi'&&r.o.ortu===true,r.o);
T('link ortu memuat keterangan izin anaknya saja',JSON.stringify(r.o).includes('acara keluarga')&&!JSON.stringify(r.o).includes('demam'),null);
const sama=['kedaluwarsa','dicabut','tidak ada','salah jenis','format salah'];
const gal=[await jalan({action:'laporan',t:TKX}),await jalan({action:'laporan',t:TKM}),await jalan({action:'laporan',t:'tidakada0123456789abcdefghij'}),await jalan({action:'laporan',t:'salahjenis0123456789abcdefghij'}),await jalan({action:'laporan',t:'../../x'})];
T('token salah/cabut/kedaluwarsa/jenis lain: 404 dengan pesan seragam',gal.every(g=>g.st===404&&g.o.error===gal[0].o.error),gal.map(g=>g.st+g.o.error));
T('tanpa token: ditolak',(await jalan({action:'laporan'})).st===404,null);
T('aksi tak dikenal: tamu 401, pengguna login 400',(await jalan({action:'hapus',t:TK})).st===401&&(await jalan({action:'hapus'},{'x-appwrite-key':'K','x-appwrite-user-id':'u1'})).st===400,null);
T('tanpa login pengguna tetap jalan (aksi laporan publik)',(await jalan({action:'laporan',t:TK},{'x-appwrite-key':'K'})).st===200,null);
T('pengguna login juga bisa memakai aksi laporan',(await jalan({action:'laporan',t:TK},{'x-appwrite-key':'K','x-appwrite-user-id':'u1'})).st===200,null);
for(const a of ['upload','getpkl','getpks','get','getsoal','ping','arsip-absen','absen-saya','baca-arsip','baca-arsip-pkl','baca-arsip-selfie','hapus-arsip']){const g=await jalan({action:a,docId:'x',fileId:'y',data:'z'},{'x-appwrite-key':'K'});T('tamu ditolak 401 untuk aksi lama: '+a,g.st===401,g)}
tanpaIndeksTgl=true;
r=await jalan({action:'laporan',t:TK,minggu:'2026-11-30'});
T('indeks tanggal belum ada: tetap jalan lewat saringan di fungsi',r.st===200&&r.o.hari===4&&r.o.rec.length===8,r.st);
tanpaIndeksTgl=false;
for(let i=0;i<230;i++)rec('s1','2025-01-06','izin','');
r=await jalan({action:'laporan',t:TK,minggu:'2025-01-06'});
T('paginasi lebih dari 100 dokumen terbaca semua',r.o.rec.length===230,r.o.rec.length);
r=await jalan({action:'laporan',t:TK,minggu:'2026-12-01'});
T('tanggal bukan Senin jatuh ke minggu berjalan (Senin, sumber Appwrite)',r.st===200&&/^\d{4}-\d{2}-\d{2}$/.test(r.o.minggu)&&new Date(r.o.minggu+'T00:00:00Z').getUTCDay()===1&&r.o.sumber==='appwrite',r.o.minggu);
r=await jalan({action:'laporan',t:TK});
T('tanpa minggu: minggu berjalan',r.st===200&&new Date(r.o.minggu+'T00:00:00Z').getUTCDay()===1,r.o.minggu);

console.log('Laporan mingguan: minggu terarsip dibaca dari Drive');
const arsDok=(id,sid,tgl,tipe,jam,x)=>({$id:id,jenis:'absenkelas',sid,tanggal:tgl,$updatedAt:'1',$createdAt:'0',payload:JSON.stringify(Object.assign({tipe,jam,foto:'drive:FILEDRIVEARS'+id,lokasi:'ya',cat:''},x||{}))});
ARSIP.push({id:'ARS1',name:'arsip-absen_selfie_2026-11-23_DF_X-TSM-1.json',dokumen:[arsDok('a1','s1','2026-11-24','masuk','06:50'),arsDok('a2','s2','2026-11-24','masuk','07:30',{telat:true}),arsDok('a3','s1','2026-11-25','masuk','06:55'),arsDok('a9','s9','2026-11-24','masuk','06:00')]});
panggilan=[];
r=await jalan({action:'laporan',t:TK,minggu:'2026-11-23'});
T('minggu terarsip: sumber Drive dan absen TIDAK dibaca dari Appwrite',r.st===200&&r.o.sumber==='drive'&&!panggilan.some(x=>/collections\/pkl_catat\/documents/.test(x)),{st:r.st,sumber:r.o&&r.o.sumber,p:panggilan.filter(x=>/pkl_catat/.test(x))});
{const a=r.o.siswa.find(s=>s.n==='Ahmad'),b=r.o.siswa.find(s=>s.n==='Budi'),c=r.o.siswa.find(s=>s.n==='Citra');
 T('rekap dari arsip: hari 2, Ahmad H2, Budi H1 T1 A1, Citra A2',r.o.hari===2&&a.H===2&&b.H===1&&b.T===1&&b.A===1&&c.A===2,r.o.siswa);}
T('arsip: siswa luar cakupan tidak ikut (3 catatan)',r.o.rec.length===3&&!JSON.stringify(r.o).includes('a9'),r.o.rec.length);
T('minggu lain tetap dari Appwrite walau ada arsip minggu lalu',(await jalan({action:'laporan',t:TK,minggu:'2026-11-30'})).o.sumber==='appwrite',null);
r=await jalan({action:'laporan-foto',t:TK,docId:'a1',tgl:'2026-11-24'});
T('foto minggu terarsip dibuka lewat penanda Drive di arsip',r.st===200&&/^data:image/.test(r.o.data),r);
T('foto terarsip tanpa tanggal: 404',(await jalan({action:'laporan-foto',t:TK,docId:'a1'})).st===404,null);
T('foto terarsip siswa luar cakupan: 404',(await jalan({action:'laporan-foto',t:TK,docId:'a9',tgl:'2026-11-24'})).st===404,null);
T('foto terarsip milik siswa lain pada link per siswa: 404',(await jalan({action:'laporan-foto',t:TK2,docId:'a1',tgl:'2026-11-24'})).st===404,null);
ARSIP.length=0;

console.log('Foto');
const idDok=Object.keys(DOCS.pkl_catat).find(k=>DOCS.pkl_catat[k].sid==='s1'&&DOCS.pkl_catat[k].tanggal==='2026-12-02'&&DOCS.pkl_catat[k].jenis==='absenkelas');
r=await jalan({action:'laporan-foto',t:TK,docId:idDok});
T('foto siswa dalam cakupan: data URL',r.st===200&&/^data:image\/jpeg;base64,/.test(r.o.data),r);
const idLuar=Object.keys(DOCS.pkl_catat).find(k=>DOCS.pkl_catat[k].sid==='s9');
T('foto siswa luar cakupan: 404',(await jalan({action:'laporan-foto',t:TK,docId:idLuar})).st===404,null);
T('foto milik siswa lain pada link per siswa: 404',(await jalan({action:'laporan-foto',t:TK2,docId:idDok})).st===404,null);
T('selfie PKL (jenis absen) tidak bisa diminta',(await jalan({action:'laporan-foto',t:TK,docId:'pkl1'})).st===404,null);
T('docId tidak valid: 400',(await jalan({action:'laporan-foto',t:TK,docId:'../x'})).st===400,null);
T('foto dengan token dicabut: 404',(await jalan({action:'laporan-foto',t:TKM,docId:idDok})).st===404,null);
DOCS.pkl_catat.inl={$id:'inl',jenis:'absenkelas',sid:'s1',tanggal:'2026-12-05',payload:JSON.stringify({tipe:'masuk',foto:'data:image/jpeg;base64,/9j/AAAA'})};
r=await jalan({action:'laporan-foto',t:TK,docId:'inl'});
T('foto tersimpan di database (tanpa Drive) ikut terbaca',r.st===200&&r.o.data==='data:image/jpeg;base64,/9j/AAAA',r);
DOCS.pkl_catat.jahat={$id:'jahat',jenis:'absenkelas',sid:'s1',tanggal:'2026-12-05',payload:JSON.stringify({tipe:'masuk',foto:'drive:../../etc'})};
T('penanda foto tidak sah ditolak',(await jalan({action:'laporan-foto',t:TK,docId:'jahat'})).st===404,null);

/* ---------- klien di sandbox ---------- */
console.log('Klien (js/absen-selfie.js)');
const noop=()=>{};const listeners={};
const S={user:{id:'s1',nama:'Ahmad',kelas:'X'},users:[]};let peran='siswa';
const PKL={g:null,masa:null};
const SET=(ids,aktif)=>({id:'sk1',rb:'rb1',rn:'X TSM 1',ids,aktif,jamMasuk:'07:00'});
let sets=[SET(['s1','s2'],true)];
const ctx={console,JSON,Math,Date,Array,Object,String,Number,Error,Promise,Uint8Array,setTimeout,clearTimeout,encodeURIComponent,isNaN,
 S,PK:{D:{},loaded:false},PKC:{},pkAkunUmum:n=>/^siswa(\s+(x|xi|xii|\d{1,2}))?$/i.test(String(n||'').trim()),pkNisSiswa:u=>(u&&u.nis)||'',pkBandingNis:(a,b)=>String(a.kelas||'').localeCompare(String(b.kelas||''))||(String(a.nis||'')&&!String(b.nis||'')?-1:!String(a.nis||'')&&String(b.nis||'')?1:String(a.nis||'').localeCompare(String(b.nis||''))||String(a.nama).localeCompare(String(b.nama))),pkPut:noop,pkList:k=>k==='selfiekelas'?sets:k==='absenkelas'?((ctx.PK.D||{}).absenkelas||[]):[],pkToday:()=>'2026-12-02',pkSedangPkl:()=>PKL.g,pkMasaPkl:(sid,t)=>!!PKL.masa&&PKL.masa(sid,t),PK_TIPE:{masuk:'Masuk',pulang:'Pulang',izin:'Izin',sakit:'Sakit'},pkJam:()=>'06:55',pkParse:x=>x,pkLoadLocal:noop,pkFlush:async()=>{},pkSaveLocal:noop,pkUser:noop,pkById:noop,pkFotoSrc:()=>'',pkLoad:async()=>{},
 Cloud:{on:false},actRole:()=>peran,esc:s=>String(s),secHead:(i,t)=>'<h2>'+t+'</h2>',svg:()=>'',ICO:{},toast:noop,uid:()=>'x1',render:noop,
 viewBeranda:()=>'<section class="strip">NILAI</section><section class="tiles">PINTASAN</section>',viewAbsensi:()=>'<div>ABSEN</div>',
 location:{href:'https://k.github.io/ruang-vokasi/index.html?s=medina#masuk'},window:{crypto:globalThis.crypto},crypto:globalThis.crypto,
 navigator:{onLine:true},
 document:{addEventListener:(t,f)=>{(listeners[t]=listeners[t]||[]).push(f)},body:{contains:()=>false,appendChild:noop},createElement:()=>({}),querySelector:()=>null}};
ctx.window.AKSX=undefined;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/akun-contoh.js',import.meta.url),'utf8'),ctx);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8'),ctx);/* aturan TS, dimuat lebih dulu seperti di index.html */
vm.runInContext(fs.readFileSync(new URL('../js/absen-selfie.js',import.meta.url),'utf8'),ctx);
const X=ctx.window.AKSX;
T('modul terpasang (AKSX)',!!X,null);
T('PKC.absenkelas ke pkl_catat, selfiekelas ke pkl',ctx.PKC.absenkelas==='pkl_catat'&&ctx.PKC.selfiekelas==='pkl',ctx.PKC);
T('norm: "X TSM 1", "x-tsm-1", "X TSM1" sama; "X TSM 2" beda',['X TSM 1','x-tsm-1','X TSM1'].every(s=>X.norm(s)==='XTSM1')&&X.norm('X TSM 2')!=='XTSM1',null);
T('terlambat setelah batas, tidak bila tepat batas atau batas kosong',X.telat('07:01','07:00')&&!X.telat('07:00','07:00')&&!X.telat('08:00','')&&!X.telat('','07:00'),null);
const cat=[['s1','2026-12-02','masuk',0],['s2','2026-12-02','masuk',1],['s3','2026-12-02','sakit',0],['s1','2026-12-03','masuk',0],['s2','2026-12-03','izin',0],['s1','2026-12-04','masuk',0],['s1','2026-12-04','pulang',0],['s1','2026-11-30','masuk',0]].map(([sid,tanggal,tipe,telat])=>({sid,tanggal,tipe,telat}));
const Rk=X.rekap(['s1','s2','s3'],cat,'2026-12'),Rs=lp.rekap(['s1','s2','s3'],cat.map(c=>Object.assign({},c)));
const dbulan=cat.filter(c=>c.tanggal.startsWith('2026-12'));const Rs2=lp.rekap(['s1','s2','s3'],dbulan);
T('rekap klien = rekap server',JSON.stringify(Rk.per)===JSON.stringify(Rs2.per)&&Rk.hari===Rs2.hari,[Rk,Rs2]);
T('rekap: masuk dan izin di hari yang sama dihitung hadir saja',X.rekap(['a'],[{sid:'a',tanggal:'2026-12-01',tipe:'izin'},{sid:'a',tanggal:'2026-12-01',tipe:'masuk'}],'2026-12').per.a.I===0,null);
const t1=X.token(),t2=X.token();
T('token acak 32 karakter huruf kecil/angka, unik',/^[a-z0-9]{32}$/.test(t1)&&t1!==t2,[t1,t2]);
T('token memenuhi pola yang diterima fungsi',/^[a-z0-9]{20,48}$/.test(t1),t1);
T('url laporan: folder aplikasi + laporan.html?t=',X.url(t1)==='https://k.github.io/ruang-vokasi/laporan.html?t='+t1,X.url(t1));
const bd=ctx.viewBeranda();
T('siswa anggota rombel aktif: kartu tepat di bawah ringkasan nilai, di atas pintasan',bd.indexOf('NILAI')<bd.indexOf('Kehadiran saya')&&bd.indexOf('Kehadiran saya')<bd.indexOf('PINTASAN'),bd);
T('kartu memuat Absen selfie dan Barcode saya dalam satu kartu',/aks-buka/.test(bd)&&/data-act="abme"/.test(bd)&&(bd.match(/class="card"/g)||[]).length===1,bd);
S.user={id:'s7',nama:'Lain',kelas:'X'};
T('siswa di luar rombel: tanpa kartu',!ctx.viewBeranda().includes('Kehadiran saya'),null);
S.user={id:'s1',nama:'Ahmad',kelas:'X'};sets=[SET(['s1'],false)];
T('rombel dinonaktifkan: tanpa kartu',!ctx.viewBeranda().includes('Kehadiran saya'),null);
/* peralihan otomatis ke Selfie PKL selama PKL berjalan, dan kembali sesudahnya */
sets=[SET(['s1'],true)];PKL.g={tempatId:'t1',status:'aktif'};ctx.pkById=()=>({nama:'Bengkel DF Motor'});
const bp=ctx.viewBeranda();
T('selama PKL: kartu absen harian diganti kartu Selfie PKL (tempat PKL, tombol ke PKL, Barcode saya tetap ada)',/Kehadiran PKL/.test(bp)&&/aks-ke-pkl/.test(bp)&&/Bengkel DF Motor/.test(bp)&&/data-act="abme"/.test(bp)&&!/aks-buka/.test(bp)&&!/Kehadiran saya/.test(bp),bp);
T('kartu Selfie PKL tetap di bawah ringkasan nilai dan di atas pintasan',bp.indexOf('NILAI')<bp.indexOf('Kehadiran PKL')&&bp.indexOf('Kehadiran PKL')<bp.indexOf('PINTASAN'),bp);
ctx.pkPerluJurnal=()=>({});T('jurnal belum diisi: Beranda menampilkan pengingat dan tombol Isi jurnal',/Jurnal hari ini belum diisi/.test(ctx.viewBeranda())&&/aks-jurnal/.test(ctx.viewBeranda()));
ctx.pkPerluJurnal=()=>null;T('tidak perlu jurnal: tanpa pengingat di Beranda',!/aks-jurnal/.test(ctx.viewBeranda()));delete ctx.pkPerluJurnal;
T('selama PKL: siswa di luar rombel selfie pun mendapat kartu PKL',(()=>{S.user={id:'s7',nama:'Lain',kelas:'X'};const h=ctx.viewBeranda();S.user={id:'s1',nama:'Ahmad',kelas:'X'};return /Kehadiran PKL/.test(h)})());
X.state.mode='';X.bukaSiswa();
T('selama PKL: lembar absen harian tidak bisa dibuka',X.state.mode!=='siswa');
PKL.g=null;
const bh=ctx.viewBeranda();
T('PKL selesai atau belum mulai: kartu absen harian kembali sendiri',/Kehadiran saya/.test(bh)&&/aks-buka/.test(bh)&&!/aks-ke-pkl/.test(bh),bh);
try{X.bukaSiswa()}catch(e){/* sandbox tanpa DOM: mode sudah diatur sebelum menggambar */}
T('di luar PKL: lembar absen harian terbuka',X.state.mode==='siswa');
X.state.mode='';
const catP=[{sid:'s3',tanggal:'2026-12-02',tipe:'sakit'},{sid:'s1',tanggal:'2026-12-02',tipe:'masuk'},{sid:'s1',tanggal:'2026-12-03',tipe:'masuk'},{sid:'s1',tanggal:'2026-12-04',tipe:'masuk'}];
const r0=X.rekap(['s1','s3'],catP,'2026-12'),r1=X.rekap(['s1','s3'],catP,'2026-12',(sid,t)=>sid==='s3'&&t>='2026-12-03');
T('rekap kelas: hari saat siswa sedang PKL tidak dihitung alpa',r0.per.s3.A===2&&r1.per.s3.A===0&&r1.per.s1.A===0&&r1.hari===3,[r0,r1]);
const lp1=lp.rekap(['s1','s3'],catP,(sid,t)=>sid==='s3'&&t>='2026-12-03');
T('rekap server (laporan orang tua) sama dengan klien: hari PKL tidak dihitung alpa',JSON.stringify(lp1.per)===JSON.stringify(r1.per)&&lp1.hari===r1.hari&&JSON.stringify(lp.rekap(['s1','s3'],catP).per)===JSON.stringify(r0.per),[lp1,r1]);
T('rekap tanpa parameter PKL tetap seperti semula',JSON.stringify(X.rekap(['s1','s3'],catP,'2026-12').per)===JSON.stringify(r0.per));
PKL.masa=(sid,t)=>sid==='s1'&&t==='2026-12-02';
const th=X.statusHari(['s1','s2'],[],'2026-12-02').map(o=>o.status);
T('daftar hadir harian: siswa yang sedang PKL berstatus PKL, bukan Belum absen',th.filter(x=>x==='PKL').length===1,th);
T('daftar hadir harian: yang lain tetap Belum absen',th.filter(x=>x==='Belum absen').length===1,th);PKL.masa=null;
sets=[SET(['s1'],true)];peran='guru';
T('guru tidak mendapat kartu siswa di Beranda',!ctx.viewBeranda().includes('Kehadiran saya'),null);
T('menu Absensi: absen-selfie tidak lagi menumpuk kartu di atas isi (pintunya tab Selfie)',ctx.viewAbsensi()==='<div>ABSEN</div>',null);
peran='siswa';
T('menu Absensi siswa: tidak ada kartu guru',!ctx.viewAbsensi().includes('aks-staf'),null);
const src=fs.readFileSync(new URL('../react/src/features/absen-selfie/app/index.ts',import.meta.url),'utf8');
const per=fs.readFileSync(new URL('../react/src/features/absen-selfie/peristiwa.ts',import.meta.url),'utf8');
const alur=fs.readFileSync(new URL('../react/src/features/absen-selfie/alurKirim.ts',import.meta.url),'utf8');
T('hanya aksi aks-* yang ditangani; aksi guru dijaga peran',/d\.siswa\(a, v\) \|\| !d\.staf\(\)\) return;/.test(per),null);
T('selfie hadir wajib dari kamera (capture=user) dan berkas lama >10 menit ditolak',/capture=\{d\.hadir \? 'user'/.test(fs.readFileSync(new URL('../react/src/features/absensi/SelfieSiswa.tsx',import.meta.url),'utf8'))&&/PklInti\.layarSiswa\.pilihFoto\(/.test(src)&&/fotoTerlaluLama\(String\(f\.tipe\)/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/layarSiswa.ts',import.meta.url),'utf8')),null);
const css=fs.readFileSync(new URL('../css/absen-selfie.css',import.meta.url),'utf8');
const zOv=+((css.match(/\.aks-ov\{[^}]*z-index:(\d+)/)||[])[1]||0),zPick=+((css.match(/\.aks-ov~\.ui-ov\{z-index:(\d+)/)||[])[1]||0),zToast=+((css.match(/\.aks-ov~\.toast\{z-index:(\d+)/)||[])[1]||0);
T('lembar pilihan (dropdown) dan toast tampil di atas lembar absen selfie',zOv>0&&zPick>zOv&&zToast>zOv,{zOv,zPick,zToast});

/* ---------- titik sekolah: pilih di peta ---------- */
console.log('Pemilih titik sekolah di peta');
T('tempel koordinat Google Maps dipecah: "-6.9175, 107.6191", koma desimal, spasi',JSON.stringify(X.tempel('-6.9175, 107.6191'))==='[-6.9175,107.6191]'&&JSON.stringify(X.tempel('-6,9175 107,6191'))==='[-6.9175,107.6191]',[X.tempel('-6.9175, 107.6191'),X.tempel('-6,9175 107,6191')]);
T('tempel menolak angka tunggal, teks, dan di luar jangkauan',X.tempel('-6.9175')===null&&X.tempel('abc, def')===null&&X.tempel('95, 107')===null&&X.tempel('-6.9, 200')===null&&X.tempel('')===null,null);
T('tombol Pilih di peta, Hapus titik, dan aksi peta ada; aksi guru dijaga peran',['aks-peta','aks-lokhapus'].every(a=>fs.readFileSync(new URL('../react/src/features/absensi/Selfie.tsx',import.meta.url),'utf8').includes("tombol('"+a+"'"))&&src.includes("'aks-peta':")&&per.includes('!d.staf()) return;'),null);
T('peta memakai pemuat Leaflet PKL (pkLeaflet), bukan salinan skrip lain',/typeof pkLeaflet==='function'\)return pkLeaflet\(cb\)/.test(src),null);
T('Escape saat peta terbuka tidak menutup lembar absen selfie di belakangnya',/\.pk-zoom,\.aks-peta/.test(src),null);
const zPeta=+((css.match(/\.aks-peta\{[^}]*z-index:(\d+)/)||[])[1]||0);
T('peta tampil di atas lembar, lembar pilihan, dan toast',zPeta>zPick&&zPeta>zToast&&zPeta>zOv,{zPeta,zPick,zToast,zOv});
{
 const mkEl=()=>{const el={ls:{},kids:{},value:'',textContent:'',className:'',innerHTML:'',removed:false,setAttribute(){},addEventListener(t,f){(el.ls[t]=el.ls[t]||[]).push(f)},remove(){el.removed=true},querySelector(q){return el.kids[q]||(el.kids[q]=mkEl())}};return el};
 let ovEl=null;const peta={};
 const mk={addTo(){return mk},on(ev,f){peta['mk'+ev]=f},setLatLng(c){peta.mkpos=c},getLatLng:()=>({lat:0,lng:0})};
 const ring={addTo(){return ring},setLatLng(){},setRadius(r){peta.ringR=r}};
 ctx.L={map:()=>({setView(c,z){peta.view=[c,z];return this},on(ev,f){peta[ev]=f},remove(){peta.removed=true},getZoom:()=>17,invalidateSize(){}}),tileLayer:()=>({addTo(){}}),marker:()=>mk,circle:(c,o)=>{peta.ringR=o.radius;return ring},divIcon:()=>({})};
 ctx.pkLeaflet=cb=>cb(true);
 ctx.document.createElement=()=>(ovEl=mkEl());ctx.document.body={contains:()=>true,appendChild:noop};ctx.document.removeEventListener=noop;
 ctx.window.AbsensiReact=Object.assign({},ctx.window.AbsensiReact,{peta:(o,d)=>{o.querySelector('[data-akp="info"]').textContent=d.info}});
 X.state.mode='siswa';X.state.form={jamMasuk:'07:00',lat:'',lng:'',radius:50,tolak:'tandai'};
 X.peta();
 T('peta dibuka dengan radius form (50 m) dan titik awal bawaan bila kosong',peta.ringR===50&&Array.isArray(peta.view)&&peta.view[1]===14,peta);
 peta.click({latlng:{lat:-6.930709,lng:107.61876}});
 const rg=ovEl.kids['[data-akp="rad"]'];rg.value='120';rg.ls.input.forEach(f=>f());
 T('geser radius memperbarui lingkaran di peta',peta.ringR===120,peta.ringR);
 ovEl.kids['[data-akp="ok"]'].ls.click.forEach(f=>f());
 T('Gunakan titik ini mengisi lintang, bujur, radius di form dan menutup peta',X.state.form.lat===-6.930709&&X.state.form.lng===107.61876&&X.state.form.radius===120&&ovEl.removed&&peta.removed&&/Tekan tombol simpan/.test(X.state.lokMsg),{f:X.state.form,m:X.state.lokMsg});
 X.state.form={jamMasuk:'07:00',lat:'-6.9',lng:'107.6',radius:80,tolak:'tandai'};peta.removed=false;X.peta();
 T('peta dibuka di titik yang sudah tersimpan di form (zoom 17)',peta.view[0][0]===-6.9&&peta.view[0][1]===107.6&&peta.view[1]===17,peta.view);
 ovEl.kids['[data-akp="x"]'].ls.click.forEach(f=>f());
 T('Batal menutup peta tanpa mengubah form',ovEl.removed&&X.state.form.lat==='-6.9'&&X.state.form.radius===80,X.state.form);
 ctx.pkLeaflet=cb=>cb(false);X.peta();
 T('peta gagal dimuat (offline): pesan jelas, form tidak berubah',/Peta gagal dimuat/.test(ovEl.kids['[data-akp="info"]'].textContent)&&X.state.form.lat==='-6.9',ovEl.kids['[data-akp="info"]'].textContent);
}

console.log('Bagikan link kelas ke grup WhatsApp');
X.state.tautan=[{id:t1,rb:'rb1',rn:'X TSM 1',sid:''}];
const pg=X.pesanGrup(t1);
T('pesan grup memuat nama rombel dan link laporan, menyebut seluruh siswa',pg.includes('kelas X TSM 1')&&pg.includes('laporan.html?t='+t1)&&/seluruh siswa/.test(pg),pg);
T('tombol Bagikan ke grup hanya untuk link kelas (bukan Link ortu)',/x\.kelas && tombol\('aks-grup'/.test(fs.readFileSync(new URL('../react/src/features/absensi/Selfie.tsx',import.meta.url),'utf8')),null);
T('aksi grup: konfirmasi privasi (dialog dalam aplikasi) dan dijaga peran guru',/uiOk\(k,t,b,/.test(src)&&/d\.yakin\('aksgrup'/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/guruAksi.ts',import.meta.url),'utf8'))&&src.includes('PklInti.guruAksi.aksi(')&&per.indexOf('d.guru(')>per.indexOf('!d.staf()) return;'),null);

console.log('Form pengaturan mengikuti data tersimpan (bug: kembali ke awal tiap dibuka)');
{
 const saved={id:'sk1',rb:'rb1',rn:'X TSM 1',ids:['s1'],aktif:true,ts:5,lat:-6.930709,lng:107.61876,radius:50,tolak:'tolak',jamMasuk:'07:00'};
 const st=X.state;st.form=null;st.formSig='';st.dirty=0;sets=[];
 let f=X.sinkron('rb1',null);
 T('data belum dimuat: form bawaan (kosong, 150 m)',f.lat===''&&f.radius===150&&f.tolak==='tandai',f);
 sets=[saved];f=X.sinkron('rb1',saved);
 T('data tersimpan tiba setelah lembar dibuka: form diisi dari data (bukan menempel di bawaan)',f.lat===-6.930709&&f.lng===107.61876&&f.radius===50&&f.tolak==='tolak',f);
 st.dirty=1;f.radius=80;const saved2=Object.assign({},saved,{ts:9,radius:60});sets=[saved2];
 T('form yang sedang diedit pengguna tidak ditimpa data baru',X.sinkron('rb1',saved2).radius===80,null);
 st.dirty=0;st.form=null;
 T('sesudah disimpan (form direset, dirty 0), data baru dipakai',X.sinkron('rb1',saved2).radius===60,null);
 T('ganti rombel membangun form baru',X.sinkron('rb2',null).lat==='',null);
 T('semua ubahan form menandai dirty',(src.match(/aksFormUbah\(\)/g)||[]).length>=3,null);
 T('Simpan memakai form yang disinkronkan (bukan salinan bawaan yang basi)',/form:op\?aksFormSinkron\(rb,aksSetRb\(rb\)\):\{\}/.test(src),null);
 T('tempel koordinat Google Maps di kolom Lintang ditangani',/k === 'lat' && d\.st\.mode === 'staf' && d\.staf\(\)/.test(per)&&src.includes('tempel:aksTempel'),null);
}

/* kartu ganda dan arsip kini data untuk React: diringkas jadi teks agar pemeriksaan isi tetap sama */
const teksGanda=d=>d?'Catatan ganda '+d.ringkas+(d.buka?d.kelompok.map(g=>g.nama+g.baris.map(x=>x.teks+(x.foto?' data-aksimg="'+x.id+'"':'')).join(' ')).join(' ')+(d.kelompok.length?' Hapus '+d.jumlah+' catatan ganda aks-ghapus':'')+d.hasil:''):'';
const teksArsip=d=>d?'Arsip mingguan '+d.status+(d.buka?' Backup dan arsip aks-arsegar':''):'';
console.log('Arsip mingguan di lembar guru (hemat bacaan Appwrite)');
{
 const st=X.state,A=new Proxy({},{get:(_,k)=>X.arsip()[k],set:(_,k,v)=>{X.arsip()[k]=v;return true}}),panggil=[];
 ctx.isStaff=()=>peran!=='siswa';ctx.schKode=()=>'DF';ctx.schNama=()=>'SMK DF';
 /* uiOk setia pada js/dialog.js: panggilan pertama selalu false; "again" baru dipanggil setelah pengguna menekan OK */
 let dlg=null;ctx.uiOk=(key,msg,again)=>{if(dlg&&dlg.key===key&&dlg.lewat){dlg=null;return true}dlg={key,again,lewat:false};return false};
 const tekanOk=()=>{const d=dlg;d.lewat=true;d.again();};
 ctx.PK.D.absenkelas=[{id:'e1',sid:'s1',tanggal:'2026-11-24'},{id:'e9',sid:'s1',tanggal:'2026-12-01'}];
 let resp={};ctx.ldCall=async(p)=>{panggil.push(p);const r=resp[p.action];if(r instanceof Error)throw r;return typeof r==='function'?r(p):r};
 st.mode='';ctx.Cloud.on=true;ctx.S.user={id:'adm',nama:'Admin'};
 st.buka=st.buka||{};st.buka.arsip=true;/* kartu arsip terlipat secara bawaan */
 const tunggu=(ms=30)=>new Promise(r=>setTimeout(r,ms));
 const tombol=(h,act)=>{const m=h.match(new RegExp('<button[^>]*data-act="'+act+'"[^>]*>[^<]*</button>'));return m?m[0]:''};
 const mati=(h,act)=>/ disabled/.test(tombol(h,act));
 peran='admin';const kad=teksArsip(X.kartuArsip());peran='guru';const kadGuru=teksArsip(X.kartuArsip());peran='admin';
 T('panel arsip mengarah ke Backup dan arsip, tanpa tombol hapus; guru tidak melihat',kad.includes('Backup dan arsip')&&kad.includes('aks-arsegar')&&!fs.readFileSync(new URL('../react/src/features/absensi/SelfieKartu.tsx',import.meta.url),'utf8').includes('aks-arhapus')&&kadGuru==='',null);
 T('minggu bawaan = Senin minggu lalu (2 Des 2026 -> 23 Nov); tanggal mana pun -> Senin',X.seninMg(null,true)==='2026-11-23'&&X.seninMg('2026-11-29')==='2026-11-23'&&X.seninMg('2026-11-30')==='2026-11-30',null);
 peran='admin';teksArsip(X.kartuArsip());X.arsip().L=[{id:'z1',sid:'s1',tanggal:'2026-11-17',tipe:'masuk',arsip:true},{id:'e1',sid:'s1',tanggal:'2026-11-24',tipe:'masuk',arsip:true}];
 peran='guru';const gabung=ctx.pkList('absenkelas').map(x=>x.id).sort().join();peran='siswa';const siswa=ctx.pkList('absenkelas').map(x=>x.id).sort().join();peran='admin';
 T('rekap guru: arsip digabung, catatan yang masih ada di Appwrite tidak ganda',gabung==='e1,e9,z1',gabung);
 T('siswa tidak ikut menerima arsip kelas',siswa==='e1,e9',siswa);

 /* ---- kunci tombol menurut status minggu ---- */
 ctx.localStorage={_d:{},getItem(k){return this._d[k]??null},setItem(k,v){this._d[k]=String(v)}};
 const mingguBaru='2026-11-23';st.mode='';A.mg=mingguBaru;A.st=2;
 A.L=[];let h=teksArsip(X.kartuArsip());
 T('minggu belum diarsipkan: arsip aktif, hapus terkunci',X.status(mingguBaru,'DF')==='belum',h);
 A.mg='2026-11-30';h=teksArsip(X.kartuArsip());
 T('minggu berjalan: arsip dan hapus terkunci (server menolaknya juga)',X.status('2026-11-30','DF')==='berjalan',h);
 A.mg=mingguBaru;
 /* arsip otomatis (cron) sudah menulis ke Drive: arsip terbaca => terarsip tanpa menekan apa pun */
 A.L=[{id:'e1',sid:'s1',tanggal:'2026-11-24',tipe:'masuk',arsip:true}];ctx.PK.D.absenkelas=[{id:'e1',sid:'s1',tanggal:'2026-11-24'}];
 h=teksArsip(X.kartuArsip());
 T('terarsip otomatis: arsip terkunci (✓), hapus aktif',X.status(mingguBaru,'DF')==='arsip',h);
 panggil.length=0;X.arsipAksi('aks-arsip');await tunggu();
 T('menekan arsip pada minggu terarsip tidak memanggil server',!panggil.some(p=>p.action==='arsip-absen'),panggil);
 /* ada catatan baru yang belum masuk arsip (sinkron terlambat): arsip dibuka lagi, hapus dikunci */
 ctx.PK.D.absenkelas=[{id:'e1',sid:'s1',tanggal:'2026-11-24'},{id:'n1',sid:'s2',tanggal:'2026-11-25'}];
 h=teksArsip(X.kartuArsip());
 T('ada catatan baru sesudah diarsipkan: arsip aktif lagi, hapus terkunci',X.status(mingguBaru,'DF')==='ubah',h);
 ctx.PK.D.absenkelas=[{id:'e1',sid:'s1',tanggal:'2026-11-24'},{id:'x9',sid:'s9',tanggal:'2026-11-25',sekolah:'MD'}];
 T('catatan sekolah lain tidak membuka kunci',X.status(mingguBaru,'DF')==='arsip',X.status(mingguBaru,'DF'));
 ctx.PK.D.absenkelas=[{id:'e1',sid:'s1',tanggal:'2026-11-24'},{id:'e9',sid:'s1',tanggal:'2026-12-01'}];
 A.st=1;h=teksArsip(X.kartuArsip());
 T('arsip sedang dimuat: kedua tombol terkunci',X.status(mingguBaru,'DF')==='memuat',h);
 A.st=3;h=teksArsip(X.kartuArsip());
 T('arsip gagal dibaca: arsip boleh diulang, hapus terkunci',X.status(mingguBaru,'DF')==='gagal',h);
 A.st=2;

 /* ---- Arsipkan manual pada minggu yang belum terarsip ---- */
 A.L=[{id:'z1',sid:'s1',tanggal:'2026-11-17',tipe:'masuk',arsip:true}];/* minggu 23 Nov belum ada di arsip */
 resp['arsip-absen']={ok:true,jumlah:2,berkas:1,dibaca:2};
 resp['baca-arsip-selfie']={ok:true,dokumen:[{$id:'e1',id:'e1',sid:'s1',tanggal:'2026-11-24',payload:'{}'}],lanjut:null};
 panggil.length=0;A.mg=mingguBaru;X.arsipAksi('aks-arsip');
 X.arsipAksi('aks-arsip');/* klik ganda saat proses: diabaikan */
 await tunggu(40);
 const ar=panggil.filter(p=>p.action==='arsip-absen');
 T('Arsipkan: sekali saja walau diklik ganda; jenis selfie, minggu terpilih, sekolah; lalu arsip dibaca ulang',ar.length===1&&ar[0].jenis==='selfie'&&ar[0].minggu===mingguBaru&&ar[0].sekolah==='DF'&&panggil.some(p=>p.action==='baca-arsip-selfie'),panggil);
 T('hasil arsip dilaporkan (jumlah, berkas, dibaca dari Appwrite)',/2 catatan/.test(X.arsip().hasil)&&/Dibaca dari Appwrite: 2/.test(X.arsip().hasil),X.arsip().hasil);
 h=teksArsip(X.kartuArsip());
 T('sesudah arsip berhasil: arsip terkunci, hapus aktif',X.status(mingguBaru,'DF')==='arsip',h);

 /* ---- Hapus: dialog dulu, aksi jalan SETELAH OK (bug: dialog muncul tetapi server tidak dipanggil) ---- */
 panggil.length=0;resp['hapus-arsip']={ok:true,ids:['e1'],dihapus:1,sudah:0,berubah:0,gagal:0,lanjut:null};
 ctx.PK.D.absenkelas=[{id:'e1',sid:'s1',tanggal:'2026-11-24'},{id:'e9',sid:'s1',tanggal:'2026-12-01'}];
 X.arsipAksi('aks-arhapus');await tunggu();
 T('Hapus: dialog muncul dan server belum dipanggil sebelum OK',dlg&&dlg.key==='aksarhapusDF'+mingguBaru&&panggil.length===0,panggil);
 tekanOk();await tunggu(60);
 const urut=panggil.map(p=>p.action).join(',');const hp=panggil.find(p=>p.action==='hapus-arsip');
 T('Hapus sesudah OK: arsip dibaca dulu, baru hapus (jenis selfie, sekolah)',urut.indexOf('baca-arsip-selfie')>-1&&urut.indexOf('baca-arsip-selfie')<urut.indexOf('hapus-arsip')&&hp&&hp.jenis==='selfie'&&hp.minggu===mingguBaru&&hp.sekolah==='DF',urut);
 T('Hapus: catatan terhapus dibuang dari data lokal, minggu berjalan tetap',ctx.PK.D.absenkelas.map(x=>x.id).join()==='e9',ctx.PK.D.absenkelas);
 T('Hapus: hasil dilaporkan',/1 catatan SMK DF dihapus sekarang/.test(X.arsip().hasil),X.arsip().hasil);
 h=teksArsip(X.kartuArsip());
 T('sesudah hapus tuntas: arsip dan hapus terkunci (✓ Sudah dihapus)',X.status(mingguBaru,'DF')==='hapus',h);
 T('tanda terhapus disimpan di perangkat (tetap terkunci sesudah muat ulang)',/"DF\|2026-11-23":"hapus"/.test(ctx.localStorage._d.tbsm_aka_status||''),ctx.localStorage._d);
 panggil.length=0;dlg=null;X.arsipAksi('aks-arhapus');X.arsipAksi('aks-arsip');await tunggu();
 T('menekan hapus/arsip pada minggu terhapus: tidak ada dialog dan tidak ada panggilan server',dlg===null&&!panggil.some(p=>/hapus-arsip|arsip-absen/.test(p.action)),panggil);
 /* catatan muncul lagi sesudah dihapus (sinkron perangkat lama): perlu arsip ulang, kunci dibuka */
 ctx.PK.D.absenkelas=[{id:'e9',sid:'s1',tanggal:'2026-12-01'},{id:'late',sid:'s3',tanggal:'2026-11-26'}];
 T('catatan muncul lagi sesudah dihapus: status ubah, arsip aktif lagi',X.status(mingguBaru,'DF')==='ubah',X.status(mingguBaru,'DF'));
 ctx.PK.D.absenkelas=[{id:'e9',sid:'s1',tanggal:'2026-12-01'}];

 /* hapus sebagian berubah: arsipkan ulang dulu, hapus tidak dikunci permanen */
 ctx.localStorage._d={};A.mg=mingguBaru;
 for(const k of Object.keys(ctx.localStorage._d))delete ctx.localStorage._d[k];
 X.tulisStatus('DF',mingguBaru,'');
 A.L=[{id:'e1',sid:'s1',tanggal:'2026-11-24',tipe:'masuk',arsip:true}];
 resp['baca-arsip-selfie']={ok:true,dokumen:[{$id:'e1',id:'e1',sid:'s1',tanggal:'2026-11-24',payload:'{}'}],lanjut:null};
 resp['hapus-arsip']={ok:true,ids:[],dihapus:0,sudah:0,berubah:1,gagal:0,lanjut:null};
 X.arsipAksi('aks-arhapus');await tunggu();tekanOk();await tunggu(60);
 T('hapus dengan catatan berubah: status ubah (arsip aktif lagi), tidak terkunci sebagai terhapus',X.status(mingguBaru,'DF')==='ubah'&&/berubah/.test(X.arsip().hasil),X.status(mingguBaru,'DF'));
 /* hapus gagal sebagian: tetap boleh dicoba lagi */
 X.tulisStatus('DF',mingguBaru,'');
 resp['hapus-arsip']={ok:true,ids:[],dihapus:0,sudah:0,berubah:0,gagal:1,lanjut:null};
 X.arsipAksi('aks-arhapus');await tunggu();tekanOk();await tunggu(60);
 T('hapus gagal sebagian: tombol hapus tetap aktif untuk diulang',X.status(mingguBaru,'DF')==='arsip'&&/GAGAL/.test(X.arsip().hasil),X.arsip().hasil);

 /* arsip gagal dibaca: penghapusan dibatalkan, tidak ada panggilan hapus */
 panggil.length=0;resp['baca-arsip-selfie']=new Error('Drive down');
 X.arsipAksi('aks-arhapus');await tunggu();tekanOk();await tunggu(60);
 T('arsip gagal dibaca: hapus dibatalkan, server tidak dipanggil untuk menghapus',!panggil.some(p=>p.action==='hapus-arsip')&&/Hapus gagal/.test(X.arsip().hasil),X.arsip().hasil);
 ctx.Cloud.on=false;peran='siswa';
 T('tombol arsip dijaga peran dan tidak ada di lembar siswa',/!d\.staf\(\)\) return;/.test(per)&&src.includes("'aks-arsip':")&&src.includes("'aks-arhapus':"),null);
 T('dialog hapus selfie menjalankan ulang aksi sesudah OK (bukan null)',/uiOk\(k,t,lanjut,/.test(src)&&/d\.yakin\('aksarhapus'[\s\S]*?void aksi\(a, d\)/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/guruArsip.ts',import.meta.url),'utf8')),null);
}

/* ---------- absen pulang ganda ---------- */
console.log('Absen ganda (pulang dua kali)');
{
 const now=Date.now(),id=X.id;
 T('ID tetap: sama untuk siswa, tanggal, jenis yang sama; beda untuk jenis lain',id('s1','2026-12-02','pulang')===id('s1','2026-12-02','pulang')&&id('s1','2026-12-02','pulang')!==id('s1','2026-12-02','masuk')&&id('s1','2026-12-02','pulang')!==id('s2','2026-12-02','pulang')&&id('s1','2026-12-02','pulang')!==id('s1','2026-12-03','pulang'),[id('s1','2026-12-02','pulang'),id('s1','2026-12-02','masuk')]);
 const ak='abcdefghij0123456789';/* panjang ID akun Appwrite biasa (20) */
 const panjang=id(ak,'2026-12-02','masuk');
 T('ID tetap valid untuk Appwrite: maks 36 karakter, huruf/angka/_/-, tidak diawali simbol',panjang.length<=36&&/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(panjang)&&panjang==='k_20261202m'+ak,panjang);
 T('ID akun terlalu panjang atau tak lazim: kembali ke ID acak (tidak melewati batas 36)',id('x'.repeat(30),'2026-12-02','masuk')==='x1'&&id('a b','2026-12-02','masuk')==='x1'&&id('s1','bukan-tanggal','masuk')==='x1',null);
 /* bug utama: pembacaan server yang mulai SEBELUM absen terkirim tidak boleh membuang absen itu dari daftar lokal */
 ctx.PK.D.absenkelas=[{id:'p-baru',sid:'s1',tanggal:'2026-12-02',tipe:'pulang',r:1,d:0,ts:now}];
 X.gabung('absenkelas',[],now-1000);
 T('gabung: catatan yang baru terkirim (ts sesudah pembacaan dimulai) tidak dibuang',ctx.PK.D.absenkelas.some(x=>x.id==='p-baru'),ctx.PK.D.absenkelas);
 ctx.PK.D.absenkelas=[{id:'lama',sid:'s1',tanggal:'2026-12-02',tipe:'pulang',r:1,d:0,ts:now-600000}];
 X.gabung('absenkelas',[],now-1000);
 T('gabung: catatan lama yang sudah tersinkron tetapi tidak ada di server tetap dibuang',ctx.PK.D.absenkelas.length===0,ctx.PK.D.absenkelas);
 ctx.PK.D.absenkelas=[{id:'p-baru',sid:'s1',tanggal:'2026-12-02',tipe:'pulang',d:1,ts:now-600000},{id:'dobel',sid:'s1',tanggal:'2026-12-02',tipe:'masuk',r:1,d:0,ts:now}];
 X.gabung('absenkelas',[{id:'dobel',sid:'s1',tanggal:'2026-12-02',tipe:'masuk'}],now-1000);
 T('gabung: yang belum terkirim dipertahankan; yang sudah ada di server tidak ganda',ctx.PK.D.absenkelas.map(x=>x.id).sort().join()==='dobel,p-baru',ctx.PK.D.absenkelas);
 /* uji menyeluruh: absen pulang terkirim SELAMA pembacaan berjalan, lalu daftar hari ini harus tetap memuatnya */
 peran='siswa';S.user={id:'s1',nama:'Ahmad',kelas:'X'};
 const Q={equal:(a,v)=>({m:'equal',a,v})};ctx.Appwrite={Query:Q};ctx.navigator.onLine=true;
 ctx.PK.D.absenkelas=[{id:'m1',sid:'s1',tanggal:'2026-12-02',tipe:'masuk',jam:'06:50',r:1,d:0,ts:now-3600000}];ctx.PK.D.selfiekelas=[];
 let sisip=false;
 ctx.Cloud={on:true,db:{},list:async(col)=>{
  if(col==='pkl_catat'&&!sisip){sisip=true;/* siswa menekan Kirim saat pembacaan sedang berjalan: catatan masuk ke daftar lokal dan sudah tersinkron */
   ctx.PK.D.absenkelas.push({id:'p-tengah',sid:'s1',tanggal:'2026-12-02',tipe:'pulang',jam:'09:32',r:1,d:0,ts:Date.now()});
   return [{id:'m1',sid:'s1',tanggal:'2026-12-02',jenis:'absenkelas',tipe:'masuk',jam:'06:50'}];/* server belum memuat pulang */}
  return [];}};
 X.state.t=0;X.state.hari='';X.state.busy=0;X.state.kirim=0;
 await X.muat(true);
 const ada=ctx.pkList('absenkelas').filter(x=>x.sid==='s1'&&x.tanggal==='2026-12-02').map(x=>x.tipe+':'+x.id).sort().join();
 T('absen pulang yang terkirim selama pembacaan tetap tercatat (tombol Kirim Pulang tidak terbuka lagi)',ada==='masuk:m1,pulang:p-tengah',ada);
 X.state.t=0;X.state.hari='';X.state.kirim=1;ctx.Cloud.list=async()=>{throw new Error('tidak boleh membaca')};
 let dibaca=false;ctx.Cloud.list=async()=>{dibaca=true;return []};
 await X.muat(true);
 T('selama pengiriman berjalan (AKS.kirim), muat ulang ditunda dan tidak membaca server',dibaca===false,null);
 X.state.kirim=0;
 /* pengiriman memakai ID tetap dan menangani duplikat dari perangkat lain */
 T('Kirim memakai ID tetap per siswa+tanggal+jenis (bukan ID acak)',/id:function\(tipe\)\{return aksId\(me\.id,t,tipe\)\}/.test(src)&&/id: d\.id\(tipe\)/.test(alur),null);
 T('Kirim: bila server menolak karena sudah ada (o.dup), siswa diberi tahu dan data dimuat ulang',/if \(o\.dup\) \{ st\.t = 0; d\.tutup\(\); d\.muatUlang\(\)/.test(alur)&&/muatUlang:function\(\)\{aksMuatSiswa\(true\)\}/.test(src),null);
 T('daftar guru menandai catatan Masuk/Pulang yang ganda dengan \"(ganda)\"',/ringkasCatatan\(A\)/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/guruLayar.ts',import.meta.url),'utf8'))&&/' \(ganda\)'/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/guru.ts',import.meta.url),'utf8')),null);
}

/* ---------- hemat kuota baca: siswa hanya membaca absen hari ini ---------- */
console.log('Hemat kuota baca (siswa)');
{
 peran='siswa';S.user={id:'s1',nama:'Ahmad',kelas:'X'};const calls=[];
 const Q={equal:(a,v)=>({m:'equal',a,v})};
 ctx.Appwrite={Query:Q};ctx.navigator.onLine=true;
 ctx.Cloud={on:true,db:{},list:async(col,q)=>{calls.push({col,q});return col==='pkl_catat'?[{id:'h1',sid:'s1',tanggal:'2026-12-02',jenis:'absenkelas',tipe:'masuk'}]:[]}};
 ctx.PK.D.absenkelas=[{id:'lama',sid:'s1',tanggal:'2026-11-20',jenis:'absenkelas',r:1,d:0}];ctx.PK.D.selfiekelas=[];
 X.state.t=0;X.state.hari='';X.state.busy=0;
 await X.muat();
 const c=calls.find(x=>x.col==='pkl_catat');
 const qs=c?c.q.map(o=>o.a+'='+o.v.join()).sort().join('|'):'';
 T('muat siswa: pkl_catat disaring sid, jenis absenkelas, dan tanggal hari ini',qs==='jenis=absenkelas|sid=s1|tanggal=2026-12-02',qs);
 T('muat siswa: riwayat lama yang sudah tersinkron tidak dipertahankan, absen hari ini masuk',ctx.PK.D.absenkelas.map(x=>x.id).join()==='h1',ctx.PK.D.absenkelas);
 calls.length=0;await X.muat();
 T('muat ulang dalam jeda 10 menit: tidak membaca database',calls.length===0,calls.length);
 X.state.t=Date.now()-11*60000;await X.muat();
 T('lewat 10 menit: membaca lagi',calls.some(x=>x.col==='pkl_catat'),calls.length);
 /* jam padat (pkJam tiruan = 06:55): jeda 2 menit */
 calls.length=0;X.state.t=Date.now()-3*60000;await X.muat();
 T('jam padat 06.55: lewat 2 menit sudah membaca lagi',calls.some(x=>x.col==='pkl_catat'),calls.length);
 calls.length=0;X.state.t=Date.now()-60000;await X.muat();
 T('jam padat: baru 1 menit, belum membaca',calls.length===0,calls.length);
 ctx.pkJam=()=>'10:00';calls.length=0;X.state.t=Date.now()-3*60000;await X.muat();
 T('di luar jam padat: 3 menit belum cukup (jeda 10 menit)',calls.length===0,calls.length);
 ctx.pkJam=()=>'14:15';calls.length=0;X.state.t=Date.now()-3*60000;await X.muat();
 T('jam padat pulang 14.15: lewat 2 menit membaca lagi',calls.some(x=>x.col==='pkl_catat'),calls.length);
 ctx.pkJam=()=>'06:55';
 calls.length=0;X.state.hari='2026-12-01';X.state.t=Date.now();await X.muat();
 T('tanggal berganti: segera membaca lagi walau jeda belum habis',calls.some(x=>x.col==='pkl_catat'),calls.length);
 calls.length=0;await X.muat(true);
 T('muat paksa (force) tetap membaca',calls.some(x=>x.col==='pkl_catat'),calls.length);
 const sp=(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8') + '\n' + fs.readFileSync(new URL('../js/pkl-layar-react.js',import.meta.url),'utf8') + '\n' + pklSemua());
 T('menu PKL siswa: pkl_catat hanya jenis absen, jurnal, dan koreksi (absen kelas tidak ikut terbaca)',(()=>{const c={Appwrite:{Query:{equal:(a,v)=>a+'='+v}}};vm.createContext(c);vm.runInContext(sp.split(pklSemua())[0],c);return JSON.stringify(c.pkRepoKueri(false,'a').filter(q=>q[0]==='pkl_catat'))===JSON.stringify([['pkl_catat',['sid=a','jenis=absen,jurnal,koreksi']]])})(),null);
 const tahan=await (async()=>{const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8'),c);
  const PK={D:{absenkelas:[{id:'k',r:1}],selfiekelas:[{id:'s',r:1}],absen:[{id:'a',r:1}]}};
  await c.PklInti.muatData.muat({PK,saya:()=>'a',cloud:()=>true,siap:()=>true,lokal(){},kuras:async()=>{},staf:()=>false,inc:()=>null,tulisInc(){},hapusInc(){},db:'d',penuh:1,
   koleksi:{absenkelas:'pkl_catat',selfiekelas:'pkl_catat',absen:'pkl_catat'},semua:[],kueri:()=>[['pkl_catat',[]]],daftar:async()=>[],urai:x=>x,periksa(){},simpan(){},selesai(){}});
  return PK.D.absenkelas.length===1&&PK.D.selfiekelas.length===1&&PK.D.absen.length===0})();
 T('pkLoad siswa tidak mengosongkan absen kelas dan setelan kelas yang dimuat absen-selfie.js',tahan,null);
 ctx.Cloud={on:false};
}

/* ---------- lembar guru dibuat ringkas ---------- */
console.log('Lembar guru ringkas');
{
 const ov={innerHTML:'',scrollTop:0,querySelectorAll:()=>[],querySelector:()=>null,setAttribute:()=>{},remove:()=>{}};
 /* bagian React-TS: data yang dikirim ke komponen ditambahkan sebagai teks; gambar aslinya diuji di uji-absensi-peramban.py */
 const tulis={selfieBingkai:d=>'<div>Absen selfie kelas <button data-act="aks-segar">'+(d.segar?'Memuat…':'Segarkan')+'</button>'+d.info+(d.isi==='tanpaRombel'?'Belum ada rombel':d.isi==='belumAktif'?'<b>Pengaturan</b> Belum aktif<div id="aks-pg"></div>':'<button data-act="aks-lipat" data-v="set" aria-expanded="'+d.atur.buka+'"><b>Pengaturan</b>'+d.atur.ringkas+'</button>'+(d.atur.buka?'<div id="aks-pg"></div>':'')+['aks-pr','aks-kh','aks-hr','aks-kb','aks-rk'].map(i=>'<div id="'+i+'"></div>').join('')+d.lain+'<button data-act="aks-lipat" data-v="link" aria-expanded="'+d.link.buka+'"><b>Link report orangtua/wali</b>'+d.link.jumlah+' link</button>'+(d.link.buka?'<div id="aks-lk"></div>':''))+'</div>', selfieLink:()=>'Buat link kelas', selfieAtur:()=>'<input data-aksf="lat">', selfiePeriksa:d=>d.baru||d.keluar||d.jumlahLuar?'Perlu diperiksa '+d.baru+' siswa baru, '+d.keluar+' tidak lagi di rombel <button data-act="aks-simpan">Perbarui daftar siswa</button>'+(d.jumlahLuar?'<p>'+d.jumlahLuar+' siswa absen pada tanggal ini tetapi tidak ada di daftar '+d.luar.join(', ')+'</p>':''):'', selfieKepalaHari:d=>d.sudah+' dari '+d.wajib+' siswa sudah absen.'+(d.cek?' '+d.cek+' perlu dicek':''), selfieKepalaBulan:d=>d.hari+' hari kelas',
  selfieHarian:d=>d.baris.map((o,i)=>'<tr>'+[i+1,o.nis,o.nama,o.kelas,o.status].map(v=>'<td>'+v+'</td>').join('')+'</tr>'+o.info+o.tanda).join(''),
  selfieRekap:d=>d.baris.map(o=>o.link?`<i data-act="aks-salin" data-v="${o.link}"></i><i data-act="aks-wa" data-v="${o.link}"></i>`:`<i data-act="aks-link" data-v="${o.id}"></i>`).join('')};
 ctx.abAntre=[];ctx.abReact=(metode,id,d)=>ctx.abAntre.push(()=>{if(ov.innerHTML.includes('id="'+id+'"'))ov.innerHTML+=tulis[metode](d)});ctx.muatMalas=()=>Promise.resolve();
 X.state.ov=ov;X.state.rb='';ctx.document.createElement=()=>ov;ctx.document.body={contains:()=>true,appendChild:()=>{}};
 ctx.abPilihan=()=>[{key:'XTSM1',nama:'X TSM-1',ids:['a','b','c']}];ctx.pkUser=id=>({nama:'Siswa '+id.toUpperCase()});ctx.Cloud={on:false};
 const setAsli=sets.splice(0,sets.length,{id:'s1',rb:'XTSM1',ids:['a','b','c'],aktif:true,jamMasuk:'07:00',radius:50});
 const hari=ctx.pkToday();ctx.PK.D.absenkelas=[{id:'r1',sid:'a',tanggal:hari,tipe:'masuk',jam:'06:50'}];
 X.state.tgl=hari;X.state.bulan=hari.slice(0,7);X.state.tautan=[];X.state.buka={};X.state.dirty=0;X.state.msg='';
 X.renderStaf();let h=ov.innerHTML;
 T('pengaturan terlipat: tidak ada kolom lintang/radius, ada ringkasan',!/data-aksf="lat"/.test(h)&&/Aktif · 3 siswa/.test(h),null);
 T('selfie harian: ringkasan "1 dari 3 siswa sudah absen"',/1 dari 3 siswa sudah absen/.test(h),null);
 T('selfie harian: yang belum absen tidak dibuat baris "Belum ada catatan"',!/Belum ada catatan/.test(h)&&(h.match(/<td>Belum absen<\/td>/g)||[]).length===2&&!/Siswa B, Siswa C/.test(h),null);
 T('arsip dan link terlipat, tombol Link ortu tetap di rekap',/data-v="link"/.test(h)&&!/Buat link kelas/.test(h)&&/data-act="aks-link"/.test(h),null);
 ctx.ymd=t=>new Date(t).toISOString().slice(0,10);
 X.state.tautan=[{id:'tk1',rb:'XTSM1',sid:'a',ts:Date.now(),exp:Date.now()+86400000},{id:'tk2',rb:'XTSM1',sid:'b',ts:1,exp:Date.now()-1000}];X.state.buka={};X.renderStaf();h=ov.innerHTML;
 T('rekap: siswa dengan link berlaku punya Salin dan WA langsung di barisnya (tanpa menggulir)',/data-act="aks-salin" data-v="tk1"/.test(h)&&/data-act="aks-wa" data-v="tk1"/.test(h),null);
 T('rekap: link kedaluwarsa atau belum ada tetap tombol Link (buat baru)',/data-act="aks-link" data-v="b"/.test(h)&&/data-act="aks-link" data-v="c"/.test(h)&&!/data-v="tk2"/.test(h),null);
 X.state.tautan=[];
 /* kelas utuh: kolom awal No, NIS, Nama Lengkap, Kelas; semua siswa tampil (juga yang belum absen); akun contoh Siswa XII tidak ikut; urut NIS */
 ctx.pkUser=id=>({a:{nama:'Citra',kelas:'XII',nis:'2402'},b:{nama:'Budi',kelas:'XII',nis:'2401'},c:{nama:'Siswa XII',kelas:'XII',nis:'2526.2526'},d:{nama:'Dedi',kelas:'XII',nis:''}})[id];
 sets[0].ids=['a','b','c','d'];ctx.abPilihan=()=>[{key:'XTSM1',nama:'X TSM-1',ids:['a','b','c','d']}];X.renderStaf();h=ov.innerHTML;
 T('daftar harian: satu baris per siswa (rekap React diperiksa di uji-absensi-peramban.py)',(h.match(/<tr>/g)||[]).length===3,null);
 T('akun Siswa XII tidak ikut rekap',!/Siswa XII/.test(h)&&!/2526\.2526/.test(h),null);
 const nm=[...h.matchAll(/<tr><td>\d+<\/td><td>([^<]*)<\/td><td>(Budi|Citra|Dedi)<\/td>/g)].map(m=>m[2]);
 T('urut NIS (2401 Budi, 2402 Citra, tanpa NIS Dedi di bawah)',nm.slice(0,3).join()==='Budi,Citra,Dedi',nm);
 T('daftar hadir kelas: yang belum absen tetap tampil dengan status Belum absen',/<td>Budi<\/td><td>XII<\/td><td>Belum absen<\/td>/.test(h)&&/<td>Citra<\/td><td>XII<\/td><td>Hadir<\/td>/.test(h),null);
 ctx.pkUser=id=>({nama:'Siswa '+id.toUpperCase()});sets[0].ids=['a','b','c'];ctx.abPilihan=()=>[{key:'XTSM1',nama:'X TSM-1',ids:['a','b','c']}];
 X.state.buka={belum:true,set:true,link:true};X.renderStaf();h=ov.innerHTML;
 T('dibuka: status Belum absen di daftar, pengaturan dan link tampil',(h.match(/<td>Belum absen<\/td>/g)||[]).length===2&&/data-aksf="lat"/.test(h)&&/Buat link kelas/.test(h),null);
 X.state.buka={};X.state.msg='gagal';X.renderStaf();
 T('ada pesan galat: bagian link terbuka otomatis',/Buat link kelas/.test(ov.innerHTML),null);
 /* jam HP vs waktu terima server */
 const tw=(dibuat,tanggal,jam,extra)=>X.tandaWaktu(Object.assign({dibuat,tanggal,jam},extra||{}));
 T('waktu: jam HP cocok dengan server (WIB) tidak diberi tanda',tw('2026-12-02T23:50:00Z','2026-12-03','06:55')==='',null);
 T('waktu: selisih >15 menit diberi tanda Periksa jam (jam HP dimundurkan)',/Periksa jam/.test(tw('2026-12-02T23:50:00Z','2026-12-03','06:30')),null);
 T('waktu: tanggal HP beda dengan server diberi tanda Periksa tanggal',/Periksa tanggal/.test(tw('2026-12-02T23:50:00Z','2026-12-02','06:50')),null);
 T('waktu: tanpa waktu server (belum tersinkron) atau data uji tidak diberi tanda',tw(undefined,'2026-12-03','06:50')===''&&tw('2026-12-02T23:50:00Z','2026-12-03','06:00',{uji:1})==='',null);
 ctx.PK.D.absenkelas=[{id:'r1',sid:'a',tanggal:hari,tipe:'masuk',jam:'06:30',dibuat:new Date(Date.parse(hari+'T00:00:00Z')-7*3600000+(6*60+55)*60000).toISOString()}];
 X.state.buka={};X.renderStaf();
 T('lembar guru: baris siswa yang jamnya tidak cocok ditandai dan dihitung "perlu dicek"',/Periksa jam: tercatat 06:30, diterima server 06:55/.test(ov.innerHTML)&&/1 perlu dicek/.test(ov.innerHTML),null);
 /* peringatan daftar siswa tidak sinkron */
 ctx.PK.D.absenkelas=[];X.state.buka={};X.renderStaf();
 T('daftar siswa sama dengan anggota rombel dan tidak ada absen di luar daftar: tanpa peringatan',!/Perlu diperiksa/.test(ov.innerHTML),null);
 ctx.abPilihan=()=>[{key:'XTSM1',nama:'X TSM-1',ids:['a','b','d']}];X.renderStaf();
 T('anggota rombel berubah: peringatan "1 siswa baru, 1 tidak lagi" dengan tombol Perbarui daftar siswa',/Perlu diperiksa/.test(ov.innerHTML)&&/1 siswa baru, 1 tidak lagi di rombel/.test(ov.innerHTML)&&/data-act="aks-simpan">Perbarui daftar siswa/.test(ov.innerHTML),null);
 ctx.abPilihan=()=>[{key:'XTSM1',nama:'X TSM-1',ids:['a','b','c']}];
 ctx.PK.D.absenkelas=[{id:'z1',sid:'z',nama:'Zed',rb:'XTSM1',tanggal:hari,tipe:'masuk',jam:'06:50'},{id:'z2',sid:'y',nama:'Beda Kelas',rb:'LAIN',tanggal:hari,tipe:'masuk',jam:'06:50'}];X.renderStaf();
 T('absen hari ini dari siswa rombel ini yang tidak ada di daftar: disebut namanya; siswa rombel lain tidak',/1 siswa absen pada tanggal ini tetapi tidak ada di daftar[^<]*Zed/.test(ov.innerHTML)&&!/Beda Kelas/.test(ov.innerHTML),null);
 ctx.PK.D.absenkelas=[];
 /* baca langsung catatan satu tanggal dari server */
 {
  const asliParse=ctx.pkParse,asliCloud=ctx.Cloud;let qd=null;
  ctx.pkParse=d=>{const o=JSON.parse(d.payload||'{}');o.id=d.$id;o.sid=d.sid;o.tanggal=d.tanggal;o.jenis=d.jenis;o.r=1;o.d=0;return o};
  const mk=(id,sid,tipe,jam)=>({$id:id,sid,tanggal:hari,jenis:'absenkelas',payload:JSON.stringify({tipe,jam,rb:'XTSM1'})});
  ctx.Cloud={on:true,db:{},lcBersih(){},list:async(c,q)=>{qd=q;return [mk('m1','a','masuk','10:32'),mk('m2','b','masuk','10:33'),mk('p1','a','pulang','11:33')]}};
  ctx.PK.D.absenkelas=[{id:'lama',sid:'c',tanggal:hari,tipe:'masuk',jam:'09:00',r:1,d:0},{id:'lok',sid:'c',tanggal:hari,tipe:'pulang',jam:'12:00',r:0,d:0}];
  await X.muatHari(hari);
  const idsK=ctx.PK.D.absenkelas.map(x=>x.id).sort().join();
  T('baca hari dari server: catatan server masuk, yang tersinkron tapi tidak ada di server dibuang, yang belum terkirim dipertahankan',idsK==='lok,m1,m2,p1',idsK);
  T('baca hari: memakai saringan jenis absenkelas dan tanggal',!!qd&&qd.some(o=>o.a==='jenis')&&qd.some(o=>o.a==='tanggal'&&o.v[0]===hari),qd);
  X.state.mode='staf';X.state.segarT=Date.now();X.state.segarMsg='';X.state.buka={};X.renderStaf();
  T('keterangan menampilkan jumlah dari server: 3 catatan (2 masuk, 1 pulang)',/server mengembalikan 3 catatan tanggal[^<]*\(2 masuk, 1 pulang\)/.test(ov.innerHTML),null);
  ctx.Cloud={on:true,db:{},lcBersih(){},list:async()=>{throw new Error('izin ditolak')}};await X.muatHari(hari);
  T('baca hari gagal: pesan galat tampil, data lokal tidak hilang',/gagal dibaca dari server: izin ditolak/.test((X.renderStaf(),ov.innerHTML))&&ctx.PK.D.absenkelas.length===4,ctx.PK.D.absenkelas.length);
  ctx.pkParse=asliParse;ctx.Cloud=asliCloud;ctx.PK.D.absenkelas=[];X.state.hariN=null;X.state.hariErr='';X.state.segarMsg='';X.state.segarT=0;X.state.mode='';
 }
 /* tombol Segarkan dan keterangan waktu pembaruan */
 X.state.mode='staf';X.state.segarT=0;X.state.segarMsg='';X.state.buka={};X.renderStaf();
 T('lembar guru: ada tombol Segarkan dan keterangan "Memuat data…" sebelum ada pembaruan',/data-act="aks-segar"[^>]*>Segarkan/.test(ov.innerHTML)&&/Memuat data…/.test(ov.innerHTML),null);
 let nLoad=0;ctx.PK.err=[];ctx.pkLoad=async()=>{nLoad++};ctx.toast=()=>{};
 await X.segar();
 T('Segarkan: memanggil pkLoad dan mencatat waktu "Diperbarui pukul 06:55"',nLoad===1&&/Diperbarui pukul 06:55/.test(ov.innerHTML),ov.innerHTML.slice(0,300));
 await X.segar();
 T('Segarkan dua kali berturut-turut: yang kedua ditahan (baru saja diperbarui)',nLoad===1,nLoad);
 X.state.segarT=Date.now()-60000;ctx.pkLoad=async()=>{ctx.PK.err=['pkl_catat: gagal']};await X.segar();
 T('Segarkan gagal sebagian: waktu tidak diperbarui, tampil peringatan',/Sebagian data gagal dimuat/.test(ov.innerHTML)&&X.state.segarT<Date.now()-50000,null);
 X.state.segarT=Date.now()-60000;ctx.pkLoad=async()=>{ctx.PK.err=['Offline: memakai salinan terakhir di perangkat.']};await X.segar();
 T('Segarkan saat offline: tampil "Offline" dan waktu terakhir berhasil',/Offline: menampilkan data terakhir/.test(ov.innerHTML)&&/Terakhir berhasil pukul/.test(ov.innerHTML),null);
 ctx.PK.err=[];ctx.pkLoad=async()=>{};X.state.segarT=0;X.state.segarMsg='';X.state.mode='';
 X.state.msg='';sets.splice(0,sets.length,...setAsli);
}
/* ---------- perbaikan UX hasil uji di browser (HP 360x640 dan 390x844) ---------- */
{
 const css=fs.readFileSync(new URL('../css/absen-selfie.css',import.meta.url),'utf8'),drive=fs.readFileSync(new URL('../js/lkpd-drive.js',import.meta.url),'utf8');
 const zl=+(/\.ld-ov\{position:fixed;inset:0;z-index:(\d+)/.exec(drive)||[])[1],za=+(/\.aks-ov\{[^}]*z-index:(\d+)/.exec(css)||[])[1],zk=+(/\.aks-ov~\.ld-ov\{z-index:(\d+)\}/.exec(css)||[])[1];
 T('kamera dalam aplikasi tampil DI ATAS lembar absen selfie (dulu z-index 1000 < 3000: kamera tersembunyi di belakang lembar)',zk>za&&zk>zl,{zl,za,zk});
 T('ganti jenis absen hadir (Masuk/Pulang) mengosongkan selfie: selfie Masuk tidak dipakai ulang untuk Pulang',/selfieSiswa\.aksi\(a,v,AKS,ALAT_SISWA\)/.test(src),null);
 const sw=fs.readFileSync(new URL('../react/src/features/absensi/SelfieSiswa.tsx',import.meta.url),'utf8');
 T('GPS tiba: hanya catatan lokasi yang diperbarui, lembar tidak dirender ulang (fokus Keterangan tidak hilang)',/layarSiswa\.gps\(AKS,[^;]*,aksCatatGps\);/.test(src)&&/function aksCatatGps\(\)\{[^}]*aksRenderSiswa\(\)/.test(src)&&/data-aks-gps/.test(sw),null);
 T('render lembar siswa memulihkan fokus dan kursor kolom Keterangan',/if\(!o\.querySelector\('#aks-sw'\)\)o\.innerHTML/.test(src)&&/key=\{'ket-' \+ d\.tipe\}/.test(sw)&&/defaultValue=\{d\.cat\}/.test(sw),null);
 T('tombol Kirim terkunci dan berlabel "Mengirim…" selama proses (juga selama cek lokasi)',/st\.kirim = 1; st\.msg = ''; d\.gambar\(\)/.test(alur)&&/'Mengirim…'/.test(sw)&&/const gagal = \(m: string\) => \{ st\.kirim = 0;/.test(alur),null);
 T('pengiriman gagal membuka kunci dan merender ulang (tombol tidak macet)',/Absen gagal dikirim\. Coba lagi\.'\); d\.gambar\(\)/.test(alur),null);
 T('jenis yang sudah tercatat hari ini bertanda ✓ dan Kirim dinonaktifkan ("sudah tercatat")',/' ✓'/.test(sw)&&/sudah tercatat`/.test(sw),null);
 T('Izin/Sakit: kolom Keterangan (wajib) di atas foto opsional',sw.indexOf('<textarea')>0&&sw.indexOf('<textarea')<sw.indexOf('className="aks-foto"'),null);
 T('siswa diberi tahu bila absen ditandai terlambat atau di luar zona',/selfieSiswa\.pesanHasil\(/.test(src)&&/Kamu tercatat terlambat/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/siswa.ts',import.meta.url),'utf8')),null);
 T('tanggal ramah baca (Senin, 7 Desember 2026) di kartu Beranda dan lembar',/aksTgl\(pkToday\(\)\)/.test(src)&&/tanggal:aksTgl\(pkToday\(\)\)/.test(src)&&/\${h\.tanggal}/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/kartu.ts',import.meta.url),'utf8')),null);
 T('pesan WhatsApp memakai nama sekolah aktif, bukan SMK Medina tetap',!/\(SMK Medina\)/.test(src)&&/aksSekolah\(\)/.test(src),null);
T('Cabut link memakai dialog dalam aplikasi (uiOk), bukan confirm bawaan',/uiOk\(k,t,b,/.test(src)&&/d\.yakin\('akscabut'/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/guruAksi.ts',import.meta.url),'utf8')),null);
 T('tombol lembar absen minimal 44 px (tap target)',/\.aks-ov \.btn,\.aks-ov \.chips button\{min-height:44px\}/.test(css),null);
 T('satu tombol di baris aks-two memakai lebar penuh',/\.aks-two>\.btn:only-child\{grid-column:1\/-1\}/.test(css),null);
}

/* ---------- hapus arsip dengan batas laju Appwrite (429) ---------- */
console.log('Hapus arsip: batas laju Appwrite (429)');
{
 const aslinya=ctx.setTimeout,tidur=[];ctx.setTimeout=(f,ms)=>{tidur.push(ms);return aslinya(f,0)};
 ctx.schKode=()=>'DF';ctx.PK.D.absenkelas=[{id:'a',sid:'s1',tanggal:'2026-11-24'},{id:'b',sid:'s1',tanggal:'2026-11-25'},{id:'c',sid:'s1',tanggal:'2026-11-26'}];
 const jalan=async(skrip)=>{const dipanggil=[];ctx.ldCall=async(p)=>{dipanggil.push(p.mulai);const r=skrip.shift();if(r instanceof Error)throw r;return r};tidur.length=0;
  const t=await ctx.PklInti.arsipAbsen.hapusBertahap({panggil:mulai=>ctx.ldCall({mulai}),lapor(){},tunggu:ms=>new Promise(r=>ctx.setTimeout(r,ms)),
   buang:ids=>{ctx.PK.D.absenkelas=ctx.PK.D.absenkelas.filter(x=>!ids.has(x.id))}},{d:0,s:0,lewat:0,gagal:0});return {t,dipanggil}};
 let o=await jalan([{ok:true,ids:['a'],dihapus:1,sudah:0,berubah:0,gagal:0,lanjut:1,tertahan:true,tunggu:8000},{ok:true,ids:['b','c'],dihapus:2,sudah:0,berubah:0,gagal:0,lanjut:null}]);
 T('fungsi baru melapor tertahan: klien menunggu lalu melanjutkan dari posisi yang sama, total tiga terhapus',o.t.d===3&&o.dipanggil.join()==='0,1'&&tidur.join()==='8000'&&ctx.PK.D.absenkelas.length===0,{o,tidur});
 ctx.PK.D.absenkelas=[{id:'a',sid:'s1',tanggal:'2026-11-24'},{id:'b',sid:'s1',tanggal:'2026-11-25'}];
 o=await jalan([new Error('Appwrite menolak penghapusan (429).'),{ok:true,ids:['a','b'],dihapus:2,sudah:0,berubah:0,gagal:0,lanjut:null}]);
 T('fungsi lama melempar 429: klien menunggu 10 detik lalu mengulang dari posisi yang sama',o.t.d===2&&o.dipanggil.join()==='0,0'&&tidur.join()==='10000',{o,tidur});
 let galat=null;try{await jalan(Array(8).fill(new Error('Appwrite menolak penghapusan (429).')))}catch(e){galat=e}
 T('429 terus-menerus: berhenti sesudah 6 kali menunggu dengan pesan jelas (tidak berputar tanpa akhir)',galat&&/masih membatasi laju/.test(galat.message)&&tidur.length===6,{galat:galat&&galat.message,tidur});
 galat=null;try{await jalan([new Error('Hanya admin yang boleh menghapus.')])}catch(e){galat=e}
 T('galat lain (bukan batas laju) langsung dilempar tanpa menunggu',galat&&/Hanya admin/.test(galat.message)&&tidur.length===0,tidur);
 ctx.setTimeout=aslinya;
}

/* ---------- rapikan catatan ganda (admin) ---------- */
console.log('Rapikan catatan ganda (khusus admin)');
{
 const st=X.state,A=X.arsip(),sk='DF',terhapus=[],panggil=[];
 ctx.schKode=()=>sk;ctx.schNama=()=>'SMK DF';ctx.isStaff=()=>true;
 ctx.abPilihan=()=>[{key:'rb1',nama:'X TSM 1',ids:['s1','s2']}];st.rb='rb1';st.mode='';
 ctx.pkUser=id=>({nama:'Siswa '+id.toUpperCase()});ctx.pkToday=()=>'2026-12-07';
 /* catatan minggu lalu dihapus lewat fungsi foto-drive (Appwrite dan arsip Drive) */
 const lewatFungsi=[];
 ctx.ldCall=async p=>{if(p.action!=='hapus-dok-arsip')throw new Error('aksi tak dikenal '+p.action);if(p.id===gagalId)throw new Error('ditolak');lewatFungsi.push(p.id);panggil.push('pkl_catat:'+p.id);terhapus.push(p.id);serverDocs=serverDocs.filter(d=>d.id!==p.id);return {ok:true,id:p.id,jenis:p.jenis}};
 ctx.Appwrite={Query:{equal:(a,v)=>({m:'equal',a,v})}};ctx.navigator.onLine=true;
 let gagalId=null,serverDocs=[];
 ctx.Cloud={on:true,db:{},lcBersih(){},remove:async(col,id)=>{panggil.push(col+':'+id);if(id===gagalId)return false;terhapus.push(id);serverDocs=serverDocs.filter(d=>d.id!==id);return true},list:async()=>serverDocs.map(d=>({$id:d.id,jenis:'absenkelas',sid:d.sid,tanggal:d.tanggal,ts:d.ts,sekolah:d.sekolah,payload:JSON.stringify({tipe:d.tipe,jam:d.jam})}))};
 ctx.pkParse=d=>{const o=JSON.parse(d.payload||'{}');o.id=d.$id;o.sid=d.sid;o.tanggal=d.tanggal;o.sekolah=d.sekolah||'';o.ts=d.ts;o.r=1;o.d=0;return o};
 const R=(id,sid,tanggal,tipe,jam,x)=>Object.assign({id,sid,tanggal,tipe,jam,sekolah:sk,r:1,d:0,ts:Date.parse(tanggal+'T'+(jam||'00:00')+':00Z')},x||{});
 const reset=()=>{terhapus.length=0;panggil.length=0;gagalId=null;X.gandaState.keep={};X.gandaState.hasil='';X.gandaState.sibuk=false;A.L=[];for(const k of Object.keys(ctx.localStorage._d))delete ctx.localStorage._d[k]};
 let dlg=null;ctx.uiOk=(key,msg,again)=>{if(dlg&&dlg.key===key&&dlg.lewat){dlg=null;return true}dlg={key,msg,again,lewat:false};return false};
 const tekanOk=async()=>{const d=dlg;d.lewat=true;await d.again()};
 const data=()=>[R('h1','s1','2026-12-07','pulang','09:32',{foto:'drive:A'}),R('h2','s1','2026-12-07','pulang','09:32',{foto:'drive:B',ts:Date.parse('2026-12-07T09:32:30Z')}),R('m1','s1','2026-12-07','masuk','06:50'),R('m2','s2','2026-12-07','masuk','06:55'),R('i1','s2','2026-12-05','izin','',{cat:'acara'}),R('i2','s2','2026-12-05','sakit','')];
 peran='admin';ctx.S.user={id:'adm',nama:'Admin'};

 reset();ctx.PK.D.absenkelas=data();
 let G=X.ganda(ctx.PK.D.absenkelas,sk);
 T('hanya kelompok yang ganda: Hanif (s1) pulang 7 Des; masuk tunggal, izin vs sakit bukan ganda',G.length===1&&G[0].sid==='s1'&&G[0].tipe==='pulang'&&G[0].recs.length===2,G.map(g=>g.key));
 T('bawaan: yang paling awal dipertahankan, sisanya dihapus',G[0].keep==='h1'&&G[0].hapus.map(x=>x.id).join()==='h2',G[0]);
 ctx.PK.D.absenkelas=[R('a','s1','2026-12-07','masuk','06:50',{arsip:true}),R('a2','s1','2026-12-07','masuk','06:50')];
 T('salinan arsip Drive tidak dihitung ganda',X.ganda(ctx.PK.D.absenkelas,sk).length===0,null);
 ctx.PK.D.absenkelas=[R('a','s1','2026-12-07','masuk','06:50',{sekolah:'MD'}),R('a2','s1','2026-12-07','masuk','06:51',{sekolah:'MD'})];
 T('catatan sekolah lain tidak disentuh',X.ganda(ctx.PK.D.absenkelas,sk).length===0,null);
 ctx.PK.D.absenkelas=[R('a','s1','2026-12-07','masuk','06:50',{sekolah:''}),R('a2','s1','2026-12-07','masuk','06:51',{sekolah:''})];
 T('catatan lama tanpa kode sekolah ikut dihitung (sama seperti arsip)',X.ganda(ctx.PK.D.absenkelas,sk).length===1,null);

 /* memilih catatan lain yang dipertahankan */
 reset();ctx.PK.D.absenkelas=data();
 X.gandaPilih('h2');
 G=X.ganda(ctx.PK.D.absenkelas,sk);
 T('Pertahankan ini: h2 dipertahankan, h1 yang akan dihapus',G[0].keep==='h2'&&G[0].hapus[0].id==='h1',G[0]);
 peran='guru';X.gandaState.keep={};X.gandaPilih('h2');
 T('guru tidak bisa mengubah pilihan',Object.keys(X.gandaState.keep).length===0,X.gandaState.keep);

 /* kartu */
 peran='admin';reset();ctx.PK.D.absenkelas=data();st.buka={};
 let kt=teksGanda(X.kartuGanda(ctx.PK.D.absenkelas));
 T('kartu tampil untuk admin, terbuka bila ada ganda, memuat tombol Hapus 1 catatan ganda dan foto',/Catatan ganda/.test(kt)&&/Hapus 1 catatan ganda/.test(kt)&&/aks-ghapus/.test(kt)&&/data-aksimg="h2"/.test(kt),kt.slice(0,300));
 peran='guru';
 T('kartu tidak tampil untuk guru',teksGanda(X.kartuGanda(ctx.PK.D.absenkelas))==='',null);
 peran='admin';ctx.PK.D.absenkelas=[R('m1','s1','2026-12-07','masuk','06:50')];reset();
 T('tanpa ganda dan tanpa pesan: kartu tidak tampil',teksGanda(X.kartuGanda(ctx.PK.D.absenkelas))==='',null);

 /* hapus */
 reset();ctx.PK.D.absenkelas=data();serverDocs=data();dlg=null;
 peran='guru';await X.gandaHapus();
 T('guru: tidak ada penghapusan dan tidak ada dialog',panggil.length===0&&dlg===null,panggil);
 peran='admin';ctx.isLihat=()=>true;await X.gandaHapus();ctx.isLihat=()=>false;
 T('peran hanya-lihat: ditolak',panggil.length===0&&dlg===null,panggil);
 await X.gandaHapus();
 T('admin: dialog konfirmasi dulu, belum ada yang dihapus',dlg&&panggil.length===0&&/Hapus 1 catatan ganda/.test(dlg.msg),dlg&&dlg.msg);
 await tekanOk();
 T('setelah OK: hanya h2 yang dihapus dari pkl_catat (yang paling awal, h1, tetap)',panggil.join()==='pkl_catat:h2'&&terhapus.join()==='h2',panggil);
 T('dibuang dari data lokal; catatan lain utuh',ctx.PK.D.absenkelas.map(x=>x.id).sort().join()==='h1,i1,i2,m1,m2',ctx.PK.D.absenkelas.map(x=>x.id));
 T('hasil: jumlah terhapus dan tidak ada ganda tersisa',/^1 catatan ganda dihapus\. Tidak ada ganda yang tersisa\./.test(X.gandaState.hasil)&&!X.gandaState.sibuk,X.gandaState.hasil);
 T('kartu menampilkan hasil walau sudah tidak ada ganda',/Tidak ada ganda yang tersisa/.test(teksGanda(X.kartuGanda(ctx.PK.D.absenkelas))),null);
 const sebelum=panggil.length;await X.gandaHapus();
 T('diulang tanpa ganda: tidak ada penghapusan lagi',panggil.length===sebelum,panggil);

 /* pilihan admin dihormati */
 reset();ctx.PK.D.absenkelas=data();serverDocs=data();dlg=null;
 X.gandaPilih('h2');await X.gandaHapus();await tekanOk();
 T('admin memilih h2: h1 yang dihapus',terhapus.join()==='h1'&&ctx.PK.D.absenkelas.some(x=>x.id==='h2')&&!ctx.PK.D.absenkelas.some(x=>x.id==='h1'),terhapus);

 /* gagal hapus di server */
 reset();ctx.PK.D.absenkelas=data();serverDocs=data();dlg=null;gagalId='h2';
 await X.gandaHapus();await tekanOk();
 T('gagal di server: tetap ada di data lokal, dilaporkan GAGAL, tombol tidak macet',ctx.PK.D.absenkelas.some(x=>x.id==='h2')&&/Hapus berhenti: ditolak/.test(X.gandaState.hasil)&&!X.gandaState.sibuk,X.gandaState.hasil);

 /* klik ganda saat proses */
 reset();ctx.PK.D.absenkelas=data();serverDocs=data();dlg=null;
 await X.gandaHapus();
 const p1=tekanOk();X.gandaHapus();await p1;
 T('klik ganda saat proses: dihapus sekali saja',terhapus.length===1,terhapus);

 /* data dengan ganda di beberapa hari dan siswa */
 reset();dlg=null;ctx.PK.D.absenkelas=[...data(),R('x1','s1','2026-12-04','masuk','06:40'),R('x2','s1','2026-12-04','masuk','06:41'),R('x3','s1','2026-12-04','masuk','06:42')];serverDocs=ctx.PK.D.absenkelas.slice();
 await X.gandaHapus();
 T('dialog menyebut jumlah catatan dan kelompok yang benar (3 catatan, 2 kelompok)',/Hapus 3 catatan ganda \(2 kelompok\)/.test(dlg.msg),dlg.msg);
 await tekanOk();
 T('tiga salinan: yang paling awal (x1) dipertahankan, x2 dan x3 dihapus',terhapus.sort().join()==='h2,x2,x3'&&ctx.PK.D.absenkelas.some(x=>x.id==='x1'),terhapus);

 /* minggu yang sudah diarsipkan di Drive: arsip dibuka kuncinya supaya bisa diarsipkan ulang */
 reset();dlg=null;ctx.PK.D.absenkelas=data();serverDocs=data();
 A.st=2;A.L=[...data().map(x=>Object.assign({},x,{arsip:true})),R('lama','s1','2026-11-30','masuk','06:50',{arsip:true})];
 ctx.pkToday=()=>'2026-12-20';/* minggu 7 Des sudah selesai */
 T('sebelum: minggu 7 Des sudah terarsip (Arsipkan terkunci)',X.status('2026-12-07',sk)==='arsip',X.status('2026-12-07',sk));
 await X.gandaHapus();await tekanOk();
 T('minggu lama dihapus lewat fungsi agar arsip Drive ikut bersih',lewatFungsi.includes('h2'),lewatFungsi);
 T('arsip tidak perlu diulang: status minggu tetap terarsip',X.status('2026-12-07',sk)==='arsip',X.status('2026-12-07',sk));
 T('salinan ganda juga dibuang dari arsip yang dibaca di memori; minggu lain tidak terpengaruh',!A.L.some(x=>x.id==='h2')&&A.L.some(x=>x.id==='lama'),A.L.map(x=>x.id));
 T('tidak ada pengingat arsip ulang',!/diarsipkan ulang/.test(X.gandaState.hasil),X.gandaState.hasil);
 /* catatan yang tinggal ada di arsip Drive (sudah dihapus dari Appwrite) tetap bisa dihapus per baris */
 reset();dlg=null;ctx.PK.D.absenkelas=[];serverDocs=[];A.st=2;A.L=[R('sisa','s1','2026-12-07','masuk','13:51',{arsip:true})];lewatFungsi.length=0;
 X.hapusSatu('sisa');await tekanOk();await new Promise(r=>setTimeout(r,60));
 T('hapus per baris untuk catatan arsip saja: lewat fungsi, hilang dari daftar',lewatFungsi.join()==='sisa'&&!A.L.length,{lewatFungsi,L:A.L});
 ctx.pkToday=()=>'2026-12-07';A.L=[];

 /* kode: tombol hanya dapat dipakai admin, bukan hanya disembunyikan */
 T('penjagaan admin ada di logika aksi (bukan hanya tombol)',/admin:aksGandaAdmin\(\),online/.test(src)&&/if \(!d\.admin\) \{ d\.toast/.test(fs.readFileSync(new URL('../react/src/features/absen-selfie/guruGanda.ts',import.meta.url),'utf8')),null);
 T('aksi aks-ghapus dan aks-gkeep terpasang di penangan klik',src.includes("'aks-gkeep':")&&src.includes("'aks-ghapus':"),null);
}
console.log(process.exitCode?'\nADA YANG GAGAL':'\nSemua lulus');
