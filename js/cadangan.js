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
function viewCadangan(){
 if(!Cloud.on)return '<h2>Backup</h2><div class="note">Tersedia saat aplikasi tersambung ke server.</div>';
 if(!BK.st)setTimeout(bkMuat,0);
 var lama=BK.st===2&&(!BK.L[0]||Date.now()-Date.parse(BK.L[0].modifiedTime)>8*864e5),d=BK.sibuk?' disabled':'';
 return '<h2>Backup</h2>'+(lama?'<div class="card" role="alert"><b>Belum ada cadangan dalam 8 hari terakhir.</b><div class="note">Periksa jadwal fungsi foto-drive atau cadangkan sekarang.</div></div>':'')+
  '<div class="card"><b>Cadangkan data</b><div class="note">Data Appwrite dan Neon. Berkas berisi data pribadi siswa dan kunci jawaban: jangan dibagikan.</div><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn small primary" data-bk="drive"'+d+'>Cadangkan ke Drive</button><button type="button" class="btn small" data-bk="unduh"'+d+'>Unduh ke perangkat</button></div>'+(BK.pesan?'<div class="note" role="status">'+esc(BK.pesan)+'</div>':'')+'</div>'+
  '<div class="card"><b>Cadangan di Drive</b><div class="note">Otomatis sekitar seminggu sekali bila jadwal Interval terpasang. Tautan hanya terbuka untuk akun Google pemilik Drive.</div>'+
  (BK.st<2?'<div class="note">Memuat…</div>':BK.L.map(function(f){return '<div class="note"><a href="'+esc(f.webViewLink)+'" target="_blank" rel="noopener">'+esc(f.name)+'</a><br>'+esc(new Date(f.modifiedTime).toLocaleString('id-ID'))+' · '+Math.ceil((f.size||0)/1024)+' KB</div>'}).join('')||'<div class="note">Belum ada cadangan.</div>')+
  '<button type="button" class="btn small" data-bk="segar">Segarkan daftar</button></div>';
}
if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('cadangan')<0)NAVTABS.push('cadangan');
var _bkVk=viewKatalog;viewKatalog=function(){if(S.tab==='cadangan'&&bkAdm())return viewCadangan();return _bkVk.apply(this,arguments)};
var _bkPk=window.pkMenu;window.pkMenu=function(sb){
 if(_bkPk)_bkPk.apply(this,arguments);
 if(!sb||!bkAdm()||sb.querySelector('[data-v="cadangan"]'))return;
 var cur=V.mode==='list'&&S.tab==='cadangan';
 sb.insertAdjacentHTML('beforeend','<button type="button" class="srow" data-act="menu" data-v="cadangan"'+(cur?' aria-current="page"':'')+'><span class="ico">'+svg(ICO.segarkan||ICO.acuan,22)+'</span><span class="st"><b>Backup</b><small>Cadangan data mingguan dan manual</small></span>'+svg(ICO.chev,18)+'</button>');
};
var _bkR=render;render=function(){_bkR.apply(this,arguments);try{if(S.user)window.pkMenu(document.querySelector('.sbody'))}catch(e){}};
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-bk]');if(!b||!bkAdm()||BK.sibuk)return;
 if(b.dataset.bk==='segar'){BK.st=0;BK.pesan='';render();return}
 BK.sibuk=true;bkRender('Menyiapkan…');
 (b.dataset.bk==='drive'?bkDrive():bkUnduh()).catch(function(x){bkRender('Gagal: '+x.message)}).then(function(){BK.sibuk=false;render()});
});
