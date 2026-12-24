/* Salinan beku sebelum tahap 6 bagian 1; hanya untuk tools/uji-pkl-tahap6.mjs. */
function pkFotoOk(s){return typeof s==='string'&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(s)}
function pkFotoSrc(a){
 var f=a&&a.foto||'';if(typeof f!=='string')return '';if(f.indexOf('drive:')!==0)return pkFotoOk(f)?f:'';
 var id=f.slice(6);if(PKD.cache[id])return pkFotoOk(PKD.cache[id])?PKD.cache[id]:'';
 if(typeof ldCall==='function'&&!PKD.loading[id]&&!(PKD.failed[id]&&Date.now()-PKD.failed[id]<30000)){PKD.loading[id]=1;PKD.q.push([a.id,id,a.tanggal]);pkPump()}
 return '';
}
function pkPump(){
 while(PKD.run<3&&PKD.q.length){
  var j=PKD.q.shift();PKD.run++;
  (function(docId,id,tgl){
   pkRepoDrive({action:'getpkl',docId:docId,fileId:id,tanggal:tgl}).then(function(r){PKD.cache[id]=r.data}).catch(function(){PKD.failed[id]=Date.now()})
    .then(function(){PKD.run--;delete PKD.loading[id];pkPump();if(!PKD.tm){PKD.tm=setTimeout(function(){PKD.tm=0;if(S.tab==='pkl'&&PK.mode!=='form')render()},200)}});
  })(j[0],j[1],j[2]);
 }
}
function pkSet(){
 var r=pkList('setelan')[0]||{};
 return {libur:String(r.libur||''),tolak:r.tolak==='tandai'?'tandai':'tolak',daftar:['selalu','belum','tidak'].indexOf(r.daftar)>-1?r.daftar:'belum',foto:Object.assign({},PK_SET0.foto,r.foto||{})};
}
function pkSetelanData(){
 var st=pkSet(),FT=[['masuk','Absen masuk (selfie)'],['pulang','Absen pulang (selfie)'],['izin','Izin (foto surat/bukti)'],['sakit','Sakit (foto surat/bukti)'],['jurnal','Jurnal kegiatan (foto kegiatan)']];
 return {tolak:st.tolak,daftar:st.daftar,libur:st.libur||'',foto:FT.map(function(x){return [x[0],x[1],!!st.foto[x[0]]]})};
}
function pkLokGalat(e){
 var c=e&&e.code;
 return (c===1?'Izin lokasi ditolak. Izinkan lokasi untuk situs ini di pengaturan peramban.':c===3?'Lokasi belum didapat. Pastikan GPS menyala, lalu coba lagi.':'GPS mati atau tidak tersedia. Nyalakan Lokasi di HP, lalu coba lagi.')+' Bisa juga pilih di peta.';
}
function pkLeaflet(cb){
 if(typeof window!=='undefined'&&window.L&&window.L.map)return cb(true);
 if(PK._leaf){PK._leaf.push(cb);return}
 PK._leaf=[cb];
 var c=document.createElement('link'),s=document.createElement('script'),
  fin=function(ok){var q=PK._leaf;PK._leaf=null;if(!ok){try{c.remove();s.remove()}catch(e){}}q.forEach(function(f){f(ok)})};
 c.rel='stylesheet';c.href=PK_LEAF.css;c.integrity=PK_LEAF.cssSri;c.crossOrigin='anonymous';document.head.appendChild(c);
 s.src=PK_LEAF.js;s.integrity=PK_LEAF.jsSri;s.crossOrigin='anonymous';
 s.onload=function(){fin(!!(window.L&&window.L.map))};s.onerror=function(){fin(false)};document.head.appendChild(s);
}
function pkPeta(){
 var f=PK.f||{},la=parseFloat(String(f.lat==null?'':f.lat).replace(',','.')),ln=parseFloat(String(f.lng==null?'':f.lng).replace(',','.')),
  ada=isFinite(la)&&isFinite(ln)&&Math.abs(la)<=90&&Math.abs(ln)<=180,rad=+f.radius||200,pos=ada?[la,ln]:[-6.9175,107.6191],
  ov=document.createElement('div');
 ov.className='pk-peta';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Pilih lokasi di peta');
 ov.innerHTML='<div class="pk-peta-bar"><form class="pk-peta-cari"><input type="search" placeholder="Cari nama tempat atau alamat" aria-label="Cari lokasi" enterkeyhint="search"><button type="submit" class="btn small">Cari</button></form></div>'+
  '<div class="pk-peta-map" id="pk-peta-map"></div>'+
  '<div class="pk-peta-ft"><div class="note" data-pkp="info">Memuat peta…</div><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-pkp="ok">Gunakan lokasi ini</button><button type="button" class="btn" data-pkp="gps">Lokasi saya</button><button type="button" class="btn" data-pkp="x">Batal</button></div></div>';
 document.body.appendChild(ov);
 var info=ov.querySelector('[data-pkp="info"]'),map=null,cur=null,
  tutup=function(){if(map){try{map.remove()}catch(e){}}ov.remove()};
 ov.querySelector('[data-pkp="x"]').addEventListener('click',tutup);
 pkLeaflet(function(ok){
  if(!ok){info.textContent='Peta gagal dimuat (perlu internet). Gunakan "Pakai lokasi saya" atau tempel koordinat dari Google Maps ke kolom Lintang.';return}
  map=L.map('pk-peta-map').setView(pos,ada?17:13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  var mk=L.marker(pos,{draggable:true,icon:L.divIcon({className:'pk-pin',html:'<span></span>',iconSize:[28,28],iconAnchor:[14,28]})}).addTo(map),
   ring=L.circle(pos,{radius:rad,color:'#0a8f4e',weight:2,fillOpacity:.12}).addTo(map),
   set=function(a,b,geser){cur=[a,b];mk.setLatLng(cur);ring.setLatLng(cur);if(geser)map.setView(cur,Math.max(map.getZoom(),17));
    info.textContent='Lintang '+a.toFixed(6)+' · Bujur '+b.toFixed(6)+' · lingkaran hijau = radius absen '+rad+' m'};
  set(pos[0],pos[1]);if(!ada)info.textContent='Ketuk peta atau geser pin ke tempat PKL. Bisa juga cari alamat di atas.';
  map.on('click',function(e){set(e.latlng.lat,e.latlng.lng)});
  mk.on('dragend',function(){var p=mk.getLatLng();set(p.lat,p.lng)});
  setTimeout(function(){if(map)map.invalidateSize()},60);
  ov.querySelector('form').addEventListener('submit',function(e){
   e.preventDefault();var q=ov.querySelector('input').value.trim();if(!q)return;info.textContent='Mencari…';
   fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q='+encodeURIComponent(q)).then(function(r){return r.json()}).then(function(a){
    if(!a||!a[0]){info.textContent='Tempat tidak ditemukan. Coba kata kunci lain.';return}
    set(+a[0].lat,+a[0].lon,true);
   }).catch(function(){info.textContent='Pencarian gagal (perlu internet).'});
  });
  ov.querySelector('[data-pkp="gps"]').addEventListener('click',function(){
   if(!navigator.geolocation){info.textContent='Perangkat tidak mendukung lokasi.';return}
   info.textContent='Mengambil lokasi…';
   navigator.geolocation.getCurrentPosition(function(p){set(p.coords.latitude,p.coords.longitude,true)},function(){info.textContent='Lokasi tidak tersedia. Aktifkan izin lokasi.'},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  });
  ov.querySelector('[data-pkp="ok"]').addEventListener('click',function(){
   if(!cur)return;var a=cur[0],b=cur[1];tutup();pkLokIsi(a,b,'Lokasi dipilih dari peta.');
  });
 });
}
function pkZoom(id){
 var a=pkById('absen',id)||pkById('jurnal',id),src=a&&pkFotoSrc(a);if(!src){toast('Foto sedang dimuat. Coba lagi sebentar.');return}
 var ov=document.createElement('div');ov.className='pk-zoom';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Selfie absen');
 ov.innerHTML='<img src="'+src+'" alt="Selfie '+esc(a.nama||'')+'">';ov.addEventListener('click',function(){ov.remove()});document.body.appendChild(ov);
}
function pklFotoTerima(file,inp){
 if(!file||!PK.f)return;
 var hdr=PK.f.tipe==='masuk'||PK.f.tipe==='pulang';
 if(hdr&&Math.abs(Date.now()-(file.lastModified||0))>600000){PK.f.foto='';PK.msg='Foto lama tidak bisa dipakai. Ambil selfie langsung dari kamera.';if(inp)inp.value='';render();return}
 pkCompress(file,function(u){if(!u){PK.msg='Foto gagal diproses. Coba lagi.';render();return}PK.f.foto=u;PK.f.fotoTgl=pkToday();PK.f.fotoLangsung=hdr;PK.msg='';render()});
}
function pkPetaData(){
 var d=PK.ft||pkToday(),sy=pkTempatSaya(),A={},T={};
 var angka=function(x){return x===''||x==null||isNaN(+x)?null:+x};
 pkList('absen').forEach(function(a){if(a.tanggal===d&&!a.uji)(A[a.sid]=A[a.sid]||{})[a.tipe]=a});
 (sy||pkList('tempat')).forEach(function(t){T[t.id]={id:t.id,nama:t.nama||'',pembimbing:[],lat:angka(t.lat),lng:angka(t.lng),radius:+t.radius||200,siswa:[]}});
 pkList('tugas').forEach(function(g){
  var b=T[g.tempatId];if(!b||g.status!=='aktif'||(sy&&g.guruId!==S.user.id)||pkContohTersembunyi(g))return;
  var x=A[g.sid]||{},m=x.masuk,gu=g.guruId&&pkUser(g.guruId),nm=(gu&&gu.nama)||g.guruNama||'';
  if(nm&&b.pembimbing.indexOf(nm)<0)b.pembimbing.push(nm);
  b.siswa.push({id:g.sid,nama:pkNm(g),kelas:pkKl(g),status:x.izin?'izin':x.sakit?'sakit':m?(m.lokasi==='tidak'?'luar':'hadir'):pkMasukKerja(d,pkHariTempat(g.tempatId))?'belum':'libur',
   masuk:m?m.jam||'':'',pulang:x.pulang?x.pulang.jam||'':'',lat:m?angka(m.lat):null,lng:m?angka(m.lng):null});
 });
 return {tanggal:d,bengkel:Object.keys(T).map(function(k){var b=T[k];b.pembimbing=b.pembimbing.join(', ');return b}).sort(function(a,b){return a.nama.localeCompare(b.nama,'id')})};
}
