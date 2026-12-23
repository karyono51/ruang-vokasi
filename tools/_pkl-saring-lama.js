/* Salinan beku saringan daftar PKL sebelum pindah ke TypeScript; hanya untuk uji pembanding. */
var PK_SARING={tempat:['kota','bidang','pks','monitor','koord'],tugas:['tempat','kelas','guru','status'],absen:['tempat','kelas','siswa','tipe'],jurnal:['tempat','kelas','siswa','verif'],
 kunjungan:['tempat','guru','mode'],nilai:['kelas','tempat','siswa'],cek:['tempat','kelas','siswa'],rekap:['tempat','kelas','guru'],daftar:['kota','bidang']};
var PK_SL={tempat:['Tempat PKL','Semua tempat'],kelas:['Kelas','Semua kelas'],siswa:['Siswa','Semua siswa'],guru:['Guru pembimbing','Semua guru'],status:['Status','Semua status'],tipe:['Jenis absen','Semua jenis'],
 verif:['Catatan','Semua jurnal'],mode:['Cara','Semua cara'],kota:['Kota','Semua kota'],bidang:['Bidang usaha','Semua bidang'],pks:['Perjanjian','Semua status'],monitor:['Monitoring','Semua tempat'],koord:['Koordinat','Semua tempat']};
var PK_SATUAN={tempat:'tempat',tugas:'penempatan',absen:'catatan',jurnal:'jurnal',kunjungan:'monitoring',nilai:'nilai',cek:'siswa',rekap:'siswa',daftar:'tempat'};
var PK_TETAP={status:{aktif:'Aktif',selesai:'Selesai',dibatalkan:'Dibatalkan'},tipe:PK_TIPE,verif:{belum:'Belum diberi catatan',sudah:'Sudah diberi catatan'},mode:{luring:'Kunjungan langsung',daring:'Daring'},monitor:{perlu:'Perlu monitoring',aman:'Tidak perlu'},koord:{belum:'Belum berkoordinat',ada:'Sudah berkoordinat'}};
function pkAttr(a,o){
 if(a==='tempat')return o.tempatId||'';
 if(a==='kelas')return pkKl(o)||'';
 if(a==='siswa')return o.sid||'';
 if(a==='guru')return o.guruId||'';
 if(a==='status')return o.status||'aktif';
 if(a==='tipe')return o.tipe||'';
 if(a==='verif')return (o.verif||o.cat)?'sudah':'belum';
 if(a==='koord')return pkTempatBerkoordinat(o)?'ada':'belum';
 if(a==='mode')return o.mode==='daring'?'daring':'luring';
 if(a==='kota'||a==='bidang')return String(o[a]||'').trim().toLowerCase();
 if(a==='pks')return pkPksStatus(o)[1];
 if(a==='monitor'){var k=pkKunjunganAkhir(o.id),h=k?pkHariSejak(k.tanggal):null;return pkTerisiJalan(o.id,'')&&(h==null||h>30)?'perlu':'aman'}
 return '';
}
function pkAttrLabel(a,v,o){
 if(a==='tempat')return pkTempatNama(v);
 if(a==='siswa')return pkNm(o);
 if(a==='guru'){var g=pkUser(v);return g?g.nama:(o.guruNama||v)}
 if(PK_TETAP[a])return PK_TETAP[a][v]||v;
 if(a==='kota'||a==='bidang')return String(o[a]||'').trim();
 return v;
}
function pkSaring(tab,recs,get){
 get=get||function(x){return x};
 var S0=PK.flt[tab]=PK.flt[tab]||{},item=[],aktif=0,out=recs,sat=PK_SATUAN[tab]||'data';
 (recs.length?PK_SARING[tab]||[]:[]).forEach(function(a){
  var cnt={},lab={},fixed=PK_TETAP[a];
  recs.forEach(function(r){var o=get(r),v=pkAttr(a,o);if(v===''||v==null)return;cnt[v]=(cnt[v]||0)+1;if(lab[v]===undefined)lab[v]=pkAttrLabel(a,v,o)});
  if(fixed)Object.keys(fixed).forEach(function(v){if(cnt[v]===undefined)cnt[v]=0;lab[v]=fixed[v]});
  var keys=Object.keys(lab);if(!fixed)keys.sort(function(x,y){return String(lab[x]).localeCompare(String(lab[y]),'id')});
  if(!keys.length)return;
  var cur=S0[a]||'';if(cur&&keys.indexOf(cur)<0){cur='';S0[a]=''}
  if(cur){aktif++;out=out.filter(function(r){return pkAttr(a,get(r))===cur})}
  item.push({kunci:a,label:PK_SL[a][0],judul:'Saring: '+PK_SL[a][0],cur:cur,opsi:[{v:'',l:PK_SL[a][1],ket:''}].concat(keys.map(function(v){return {v:v,l:String(lab[v]),ket:cnt[v]+' '+sat}}))});
 });
 (PK.sar=PK.sar||{})[tab]=item;
 return {list:out,aktif:aktif,bar:item.length?'<details class="pk-sar" data-pksar="'+tab+'"'+((PK.sarBuka||{})[tab]?' open':'')+'><summary>Saring'+(aktif?'<span class="pk-sar-n">'+aktif+' aktif</span>':'')+'</summary>'+pkReact('saring','pk-saring-'+tab,{tab:tab,item:item})+'</details>'+(aktif?'<div class="note">Menampilkan '+out.length+' dari '+recs.length+' '+sat+'. <button type="button" class="btn small" data-act="pkl-flt-reset" data-v="'+tab+'">Setel ulang saringan</button></div>':''):''};
}
