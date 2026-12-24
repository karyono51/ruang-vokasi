function pkSetSimpan(p){
 if(actRole()!=='admin')return;
 var cur=pkList('setelan')[0],o=cur?Object.assign({},cur):{id:'setelan_'+String((typeof schKode==='function'&&schKode())||'x').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,20)};
 if(p.foto)o.foto=Object.assign({},pkSet().foto,p.foto);
 ['tolak','daftar','libur'].forEach(function(k){if(p[k]!=null)o[k]=p[k]});
 pkPut('setelan',o).then(function(ok){toast(ok?'Pengaturan tersimpan.':'Pengaturan tersimpan di perangkat, akan dikirim saat online.');render()});
 render();
}
function pkKoordSimpan(id){
 if(isLihat()){toast('Peran ini hanya dapat melihat data.');return}
 var o=pkById('tempat',id),v=(PK.kq&&PK.kq[id])||'';if(!o)return;
 var tp=pkLokTempel(v);
 if(!tp&&pkLokPendek(v)){toast('Membaca tautan…');return pkLokBuka(v).then(function(p){PK.kq[id]=p.join(', ');return pkKoordSimpan(id)},function(e){toast(e.message)})}
 if(!tp){toast('Koordinat tidak terbaca. Tempel angka seperti -6.9175, 107.6191 atau tautan Google Maps lengkap.');return}
 o.lat=+tp[0].toFixed(6);o.lng=+tp[1].toFixed(6);delete PK.kq[id];
 return pkPut('tempat',o).then(function(ok){toast('Koordinat '+(o.nama||'tempat')+(ok?' tersimpan.':' baru tersimpan di HP ini, belum terkirim: '+(o.err||'gagal')));render()});
}
function pkDrafBaca(){try{var d=JSON.parse(localStorage.getItem(PK_DRAF)||'null');return d&&S.user&&d.uid===S.user.id&&d.k&&d.f?d:null}catch(e){return null}}
async function pkCepatSimpan(ids,tempatId,guruId,mulai,selesai){
 if(!pkBolehTempatkan())return 'Penempatan hanya diatur Admin atau Wakasek Hubin.';
 var tp=pkById('tempat',tempatId);
 if(!tp||!mulai||!selesai)return 'Pilih bengkel, tanggal mulai, dan tanggal selesai.';
 if(selesai<mulai)return 'Tanggal selesai lebih awal dari mulai.';
 var baru=ids.filter(function(sid){return !pkAktifTugas(sid,'')});
 if(+tp.kuota&&pkTerisi(tp.id,'')+baru.length>+tp.kuota)return 'Melebihi kuota bengkel ('+tp.kuota+').';
 var gu=guruId&&pkUser(guruId),tunda=0;
 for(var i=0;i<baru.length;i++){
  var ok=await pkPut('tugas',{id:uid(),sid:baru[i],tempatId:tp.id,guruId:guruId,guruNama:gu?gu.nama:'',instruktur:tp.instruktur||'',mulai:mulai,selesai:selesai,status:'aktif'});
  if(!ok)tunda++;
 }
 render();
 return baru.length+' siswa ditempatkan di '+tp.nama+(tunda?' ('+tunda+' menunggu kirim).':'.');
}
