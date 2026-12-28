/* Menu Backup (khusus admin): cadangkan ke Drive, daftar cadangan, unduh ke perangkat. Server: functions/foto-drive/src/cadangan.js */
var BK={st:0,L:[],pesan:'',sibuk:false};
function bkAdm(){return !!S.user&&actRole()==='admin'}
function bkRender(p){BK.pesan=p;if(S.tab==='cadangan')render()}
function bkMuat(){
 if(!Cloud.on)return;BK.st=1;
 ldCall({action:'cadangan-daftar'}).then(function(r){BK.L=r.berkas;BK.st=2;render()}).catch(function(e){BK.st=3;bkRender('Daftar belum bisa dimuat: '+e.message)});
}
async function bkDrive(){
 var cl=(Cloud.acc&&Cloud.acc.client)||new Appwrite.Client().setEndpoint(CFG.APPWRITE_ENDPOINT).setProject(CFG.APPWRITE_PROJECT);
 await ldCall({action:'cadangan-info'});
 await new Appwrite.Functions(cl).createExecution(CFG.FN_FOTO||'foto-drive',JSON.stringify({action:'cadangan-buat'}),true,'/','POST',{'content-type':'application/json'});
 bkRender('Cadangan sedang dibuat di server. Tunggu 1–5 menit, lalu ketuk Segarkan daftar.');
}
async function bkUnduh(){
 var info=await ldCall({action:'cadangan-info'}),data={appwrite:{},neon:{}},jumlah={};
 var D=info.koleksi.map(function(n){return ['appwrite',n]}).concat(info.tabel.map(function(n){return ['neon',n]}));
 for(var i=0;i<D.length;i++){
  var s=D[i][0],n=D[i][1],L=[],after=null;
  bkRender('Mengunduh '+n+' ('+(i+1)+'/'+D.length+')…');
  do{var r=await ldCall({action:'cadangan-data',sumber:s==='neon'?'neon':'aw',nama:n,after:after});L=L.concat(r.dokumen);after=r.lanjut}while(after);
  data[s][n]=L;jumlah[s+':'+n]=L.length;
 }
 var a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({v:1,dibuat:new Date().toISOString(),neonDisertakan:info.tabel.length>0,jumlah:jumlah,gagal:[],data:data})],{type:'application/json'}));
 a.href=u;a.download='cadangan-tbsm_'+new Date().toLocaleDateString('sv-SE')+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},30000);
 bkRender('Selesai diunduh'+(info.tabel.length?'.':' (tanpa Neon: NEON_URL belum diisi di foto-drive).'));
}
/* Pulihkan: pilih berkas -> pratinjau data yang hilang -> centang -> ketik PULIHKAN. Tidak ada yang tercentang dari awal. */
function bkRingkas(d){
 var o=Object.assign({},d);try{var j=JSON.parse(d.payload||d.data);if(j&&typeof j==='object'&&!Array.isArray(j))Object.assign(o,j)}catch(e){}
 return Object.keys(o).filter(function(k){return k[0]!=='$'&&k!=='data'&&k!=='payload'&&!/^(id|sid|tempatId)$/.test(k)&&!/sandi|password|kunci|token|hash/i.test(k)&&o[k]!==null&&o[k]!==''&&typeof o[k]!=='object'}).sort(function(a,b){var u=['nama','tanggal','tipe'],x=u.indexOf(a),y=u.indexOf(b);return (x<0?9:x)-(y<0?9:y)}).slice(0,8).map(function(k){return k+': '+String(o[k]).slice(0,60)});
}
async function bkPeriksa(file){
 var cad=JSON.parse(await file.text());
 if(!cad||cad.v!==1||!cad.data||!cad.data.appwrite)throw new Error('Berkas ini bukan cadangan Ruang Vokasi.');
 var nama=Object.keys(cad.data.appwrite),H=[];
 for(var i=0;i<nama.length;i++){
  var n=nama[i],L=cad.data.appwrite[n],ids=L.map(function(d){return d.$id}),h={};
  bkRender('Memeriksa '+n+' ('+(i+1)+'/'+nama.length+')…');
  for(var j=0;j<ids.length;j+=100)(await ldCall({action:'cadangan-cek',nama:n,ids:ids.slice(j,j+100)})).hilang.forEach(function(x){h[x]=1});
  L.forEach(function(d){if(h[d.$id])H.push({k:n,d:d,pilih:false})});
 }
 BK.cad={nama:file.name,dibuat:cad.dibuat,H:H};
 bkRender(H.length?'':'Tidak ada data yang hilang. Semua isi cadangan masih ada di server.');
}
async function bkPulihkan(){
 var P=BK.cad.H.filter(function(x){return x.pilih}),ok=0,gagal=[],i=0;
 try{
  while(i<P.length){
   var k=P[i].k,G=[];while(i<P.length&&P[i].k===k&&G.length<10)G.push(P[i++]);
   bkRender('Memulihkan '+i+'/'+P.length+'…');
   var r=await ldCall({action:'cadangan-pulihkan',nama:k,dokumen:G.map(function(x){return x.d})});
   ok+=r.dibuat+r.ada;gagal=gagal.concat(r.gagal);
   G.forEach(function(x){if(!r.gagal.some(function(g){return g.indexOf(x.d.$id+':')===0}))BK.cad.H.splice(BK.cad.H.indexOf(x),1)});
  }
 }catch(e){throw new Error(e.message+' ('+ok+' data sudah dipulihkan)')}
 bkRender(ok+' data dipulihkan.'+(gagal.length?' '+gagal.length+' gagal: '+gagal.slice(0,3).join('; '):''));
}
async function bkAmbil(id,nama){
 var bagian=[],mulai=0;
 do{
  var r=await ldCall({action:'cadangan-isi',id:id,mulai:mulai});
  bagian.push(Uint8Array.from(atob(r.isi),function(c){return c.charCodeAt(0)}));
  mulai=r.lanjut;bkRender('Mengambil '+nama+' ('+(mulai?Math.round(mulai/r.total*100):100)+'%)…');
 }while(mulai);
 var b=new Blob(bagian);
 await bkPeriksa({name:nama,text:function(){return b.text()}});
}
function bkDaftar(dis){
 return BK.L.map(function(f){return '<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid rgba(127,127,127,.22)">'+
  '<div style="flex:1;min-width:0"><a href="'+esc(f.webViewLink)+'" target="_blank" rel="noopener" style="font-weight:600;text-decoration:none;display:block">'+esc(new Date(f.modifiedTime).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}))+'</a>'+
  '<div class="note" style="margin:2px 0 0">'+esc(new Date(f.modifiedTime).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}))+' · '+Math.ceil((f.size||0)/1024)+' KB'+(/TIDAK-LENGKAP/.test(f.name)?' · <b>tidak lengkap</b>':'')+'</div></div>'+
  '<button type="button" class="btn small" style="flex:none" data-bk="ambil" data-id="'+esc(f.id)+'" data-nama="'+esc(f.name)+'" aria-label="Pulihkan dari '+esc(f.name)+'"'+dis+'>Pulihkan</button></div>'}).join('')||'<div class="note">Belum ada cadangan.</div>';
}
function viewPulihkan(dis){
 var c=BK.cad,h='<div class="card"><b>Pulihkan data</b><div class="note">Ketuk Pulihkan pada cadangan di atas, atau pilih berkas dari perangkat. Data yang masih ada tidak ditimpa. Akun login dan Neon tidak ikut.</div>'+(BK.di&&BK.pesan?'<div class="note" role="status"><b>'+esc(BK.pesan)+'</b></div>':'')+'<input type="file" accept=".json,application/json" data-bkf aria-label="Berkas cadangan"'+dis+'>';
 if(!c)return h+'</div>';
 var grup={};c.H.forEach(function(x,i){(grup[x.k]=grup[x.k]||[]).push(i)});
 h+='<div class="note">'+esc(c.nama)+' · dibuat '+esc(new Date(c.dibuat).toLocaleString('id-ID'))+' · '+c.H.length+' data hilang</div>';
 Object.keys(grup).forEach(function(k){
  h+='<div class="note"><label><input type="checkbox" data-bkg="'+esc(k)+'"'+(grup[k].every(function(i){return c.H[i].pilih})?' checked':'')+dis+'> <b>'+esc(k)+'</b> ('+grup[k].length+')</label></div>';
  grup[k].forEach(function(i){var x=c.H[i],r=bkRingkas(x.d);h+='<div class="note" style="margin-left:18px"><label><input type="checkbox" data-bki="'+i+'"'+(x.pilih?' checked':'')+dis+'> '+esc(r.slice(0,3).join(' · ')||x.d.$id)+'</label><details><summary>Rincian</summary>'+esc(['ID: '+x.d.$id].concat(r).join('\n')).replace(/\n/g,'<br>')+'</details></div>'});
 });
 var n=c.H.filter(function(x){return x.pilih}).length;
 if(c.H.length)h+='<label class="note">Ketik PULIHKAN untuk konfirmasi<br><input type="text" data-bkk autocomplete="off" autocapitalize="characters"'+dis+'></label><button type="button" class="btn small primary" data-bk="pulih"'+(n&&!dis?'':' disabled')+'>Pulihkan terpilih ('+n+')</button>';
 return h+'</div>';
}
/* Pusat arsip: Appwrite cukup menyimpan minggu berjalan; minggu lama diarsipkan ke Drive lalu dihapus. */
var PA={L:null,pesan:''};
var PA_NAMA={harian:'Absensi guru',pkl:'Absen PKL',selfie:'Selfie kelas'};
function paTulis(p){PA.pesan=p;if(S.tab==='cadangan')render()}
async function paCek(){
 var sk=schKode();if(!sk)throw new Error('Pilih sekolah dulu.');
 PA.L=(await ldCall({action:'arsip-daftar',sekolah:sk})).daftar;PA.sk=sk;
}
async function paProses(hapus){
 var sk=PA.sk;if(sk!==schKode())throw new Error('Sekolah berganti. Cek ulang dulu.');
 var n=0,d=0,sisa=0,buang={};
 for(var i=0;i<PA.L.length;i++){
  var x=PA.L[i],ket=PA_NAMA[x.jenis]+' '+x.minggu+' ('+(i+1)+'/'+PA.L.length+')';
  paTulis('Mengarsipkan '+ket+'…');
  n+=(await ldCall({action:'arsip-absen',jenis:x.jenis,minggu:x.minggu,sekolah:sk})).jumlah||0;
  if(!hapus)continue;
  var mulai=0;
  while(mulai!=null){
   paTulis('Menghapus '+ket+'…');
   var r=await ldCall({action:'hapus-arsip',jenis:x.jenis,minggu:x.minggu,mulai:mulai,sekolah:sk});
   r.ids.forEach(function(k){buang[k]=1});d+=r.ids.length;sisa+=(r.berubah||0)+(r.gagal||0);mulai=r.lanjut;
   if(r.tertahan)await new Promise(function(ok){setTimeout(ok,r.tunggu)});
  }
 }
 if(hapus){
  var tetap=function(y){return !(buang[y.id]&&!y.d)};
  S.observasi=(S.observasi||[]).filter(tetap);save();
  if(typeof PK!=='undefined'){PK.D.absen=(PK.D.absen||[]).filter(tetap);PK.D.absenkelas=(PK.D.absenkelas||[]).filter(tetap);pkSaveLocal()}
  if(typeof AR!=='undefined'){AR.st={};AR.doc={}}
  if(typeof ARP!=='undefined')ARP.st=0;
  if(typeof AKA!=='undefined')AKA.st=0;
  try{localStorage.setItem('tbsm-hapus-ts',String(Date.now()))}catch(e){}
  await paCek();
 }
 paTulis('Selesai: '+n+' dokumen diarsipkan'+(hapus?', '+d+' dihapus dari Appwrite'+(sisa?', '+sisa+' belum terhapus (ulangi sekali lagi)':''):'')+'.');
}
function viewPusat(dis){
 var L=PA.L&&PA.sk===schKode()?PA.L:null,tb=function(a,t,k){return '<button type="button" class="btn small'+(k||'')+'" data-bk="'+a+'"'+dis+'>'+t+'</button>'};
 return '<div class="card"><b>Arsip ke Drive dan bersihkan Appwrite</b><div class="note">'+esc(schNama())+'. Appwrite cukup menyimpan minggu berjalan. Minggu lama dibaca dari arsip Drive; foto selfie tetap ada.</div>'+
  (PA.pesan?'<div class="note" role="status"><b>'+esc(PA.pesan)+'</b></div>':'')+
  (L?(L.length?L.map(function(x){return '<div class="row sb"><span class="note">'+esc(x.minggu)+' · '+PA_NAMA[x.jenis]+'</span><b>'+x.jumlah+'</b></div>'}).join(''):'<div class="note">Bersih: tidak ada data minggu lama di Appwrite.</div>'):'')+
  '<div class="row" style="gap:8px;flex-wrap:wrap">'+tb('pacek','Cek minggu lama',' primary')+(L&&L.length?tb('paarsip','Arsipkan saja')+tb('pahapus','Arsipkan lalu hapus',' danger'):'')+'</div></div>';
}
function viewCadangan(){
 if(!Cloud.on)return '<h2>Backup dan arsip</h2><div class="note">Tersedia saat aplikasi tersambung ke server.</div>';
 if(!BK.st)setTimeout(bkMuat,0);
 var lama=BK.st===2&&(!BK.L[0]||Date.now()-Date.parse(BK.L[0].modifiedTime)>8*864e5),d=BK.sibuk?' disabled':'';
 return '<h2>Backup dan arsip</h2>'+viewPusat(d)+(lama?'<div class="card" role="alert"><b>Belum ada cadangan dalam 8 hari terakhir.</b><div class="note">Periksa jadwal fungsi foto-drive atau cadangkan sekarang.</div></div>':'')+
  '<div class="card"><b>Cadangkan data</b><div class="note">Data Appwrite dan Neon. Berkas berisi data pribadi siswa dan kunci jawaban: jangan dibagikan.</div><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn small primary" data-bk="drive"'+d+'>Cadangkan ke Drive</button><button type="button" class="btn small" data-bk="unduh"'+d+'>Unduh ke perangkat</button></div>'+(!BK.di&&BK.pesan?'<div class="note" role="status">'+esc(BK.pesan)+'</div>':'')+'</div>'+
  '<div class="card"><b>Cadangan di Drive</b><div class="note">Otomatis sekitar seminggu sekali bila jadwal Interval terpasang. Tautan hanya terbuka untuk akun Google pemilik Drive.</div>'+
  (BK.st<2?'<div class="note">Memuat…</div>':bkDaftar(d))+
  '<button type="button" class="btn small" data-bk="segar">Segarkan daftar</button></div>'+viewPulihkan(d);
}
if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('cadangan')<0)NAVTABS.push('cadangan');
var _bkVk=viewKatalog;viewKatalog=function(){if(S.tab==='cadangan'&&bkAdm())return viewCadangan();return _bkVk.apply(this,arguments)};
var _bkPk=window.pkMenu;window.pkMenu=function(sb){
 if(_bkPk)_bkPk.apply(this,arguments);
 if(!sb||!bkAdm()||sb.querySelector('[data-v="cadangan"]'))return;
 var cur=V.mode==='list'&&S.tab==='cadangan';
 sb.insertAdjacentHTML('beforeend','<button type="button" class="srow" data-act="menu" data-v="cadangan"'+(cur?' aria-current="page"':'')+'><span class="ico">'+svg(ICO.segarkan||ICO.acuan,22)+'</span><span class="st"><b>Backup dan arsip</b><small>Cadangan, arsip Drive, hapus Appwrite</small></span>'+svg(ICO.chev,18)+'</button>');
};
var _bkR=render;render=function(){_bkR.apply(this,arguments);try{if(S.user)window.pkMenu(document.querySelector('.sbody'))}catch(e){}};
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-bk]');if(!b||!bkAdm()||BK.sibuk)return;
 if(b.dataset.bk==='segar'){BK.st=0;BK.pesan='';render();return}
 if(b.dataset.bk==='pulih'){var t=document.querySelector('[data-bkk]');if(!t||t.value.trim().toUpperCase()!=='PULIHKAN'){t&&t.focus();toastBk(t);return}}
 var j=b.dataset.bk;
 if(j==='pacek'||j==='paarsip'||j==='pahapus'){paJalan(j);return}
 if(j==='ambil'){BK.cad=null;bkJalan(function(){return bkAmbil(b.dataset.id,b.dataset.nama)},true);return}
 bkJalan({drive:bkDrive,unduh:bkUnduh,pulih:bkPulihkan}[j],j==='pulih');
});
async function paJalan(j){
 if(j==='pahapus'&&!(await uiConfirm('Arsipkan ke Drive lalu hapus data minggu lama '+schNama()+' dari Appwrite?\nPenghapusan tidak bisa dibatalkan.',{ok:'Lanjutkan',danger:true})))return;
 BK.sibuk=true;paTulis('Menyiapkan…');
 try{if(j==='pacek'){await paCek();paTulis('')}else await paProses(j==='pahapus')}catch(e){paTulis('Gagal: '+e.message+' Data yang belum terarsip tidak dihapus.')}
 BK.sibuk=false;render();
}
function toastBk(t){if(t)t.placeholder='Ketik PULIHKAN dulu'}
function bkJalan(f,diPulih){
 BK.di=!!diPulih;BK.sibuk=true;bkRender('Menyiapkan…');
 if(diPulih){var k=document.querySelector('[data-bkf]');k&&k.closest('.card').scrollIntoView({block:'start',behavior:'smooth'})}
 f().catch(function(x){bkRender('Gagal: '+x.message)}).then(function(){BK.sibuk=false;render()});
}
document.addEventListener('change',function(e){
 var t=e.target;if(!t.matches||!bkAdm()||BK.sibuk)return;
 if(t.matches('[data-bkf]')){var f=t.files[0];if(f){BK.cad=null;bkJalan(function(){return bkPeriksa(f)},true)}}
 else if(t.matches('[data-bki]')){BK.cad.H[+t.dataset.bki].pilih=t.checked;render()}
 else if(t.matches('[data-bkg]')){BK.cad.H.forEach(function(x){if(x.k===t.dataset.bkg)x.pilih=t.checked});render()}
});
