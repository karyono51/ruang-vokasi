function pkSimpan(){
 if(PK.simpan)return;/* penjaga ketukan ganda (lihat aksKirim): jurnal baru berID acak, tanpa ini dua ketukan membuat dua catatan */
 var k=PK.fk,f=PK.f||{},F=pkSchema(k),dk=k==='jurnalcat'?'jurnal':k,me=S.user,miss=F.filter(function(x){return x.r&&!String(f[x.k]==null?'':f[x.k]).trim()}).map(function(x){return x.l});
 if(miss.length){PK.msg='Lengkapi: '+miss.join(', ');return render()}
 if(k==='jurnal'&&pkFotoWajib('jurnal')&&!f.foto){PK.msg='Lampirkan foto kegiatan.';return render()}
 if(k==='jurnal'&&!f.id&&actRole()==='siswa'){var bj=pkBolehJurnal(me.id,f.tanggal||pkToday());if(bj){PK.msg=bj;return render()}}
 if(k==='tugas'&&!pkBolehTempatkan()){PK.msg='Penempatan hanya diatur Admin atau Wakasek Hubin.';return render()}
 var o=Object.assign({},f);
 if(pkHanyaBimbingan()){
  if(k==='nilai'&&!pkSidSaya()[o.sid]){PK.msg='Nilai hanya untuk siswa bimbingan Anda.';return render()}
 }
 if(k==='info')return pkbKirim(o);
 if(!o.id)o.id=(k==='nilai'?'':uid())||uid();
 if(k==='nilai'){
  for(var i=1;i<=4;i++){var v=o['tp'+i];if(v===''||v==null){o['tp'+i]=''}else{v=+v;if(isNaN(v)||v<0||v>100){PK.msg='Nilai TP harus 0 sampai 100.';return render()}o['tp'+i]=v}}
  var ex=pkList('nilai').filter(function(x){return x.sid===o.sid&&x.id!==o.id})[0];if(ex)o.id=ex.id;
 }
 if(['tugas','nilai'].indexOf(k)>-1){var u=pkUser(o.sid);if(u&&k==='nilai'){o.nama=u.nama;o.kelas=u.kelas||''}if(k==='tugas'){delete o.nama;delete o.kelas}
  var tg=pkTugasSiswa(o.sid);if(k==='nilai'&&tg)o.tempatId=tg.tempatId}
 if(k==='tugas'){
  var gu=o.guruId&&pkUser(o.guruId);o.guruNama=gu?gu.nama:'';
  if(!o.instruktur){var tp=pkById('tempat',o.tempatId);o.instruktur=tp&&tp.instruktur||''}
  var salah=PklInti.periksaPenempatan(o,pkList('tugas'),pkById('tempat',o.tempatId));
  if(salah){PK.msg=salah;return render()}
 }
 if(k==='tempat'&&!o.dibuatOleh&&!pkById('tempat',o.id)&&me&&me.id)o.dibuatOleh=me.id;
 if(k==='tempat'){
  /* tempelan di salah satu kolom (pasangan angka atau tautan) dipecah saat simpan */
  var teks=[o.lat,o.lng].map(function(x){return String(x==null?'':x).trim()}),bukan=teks.filter(function(x){return x&&isNaN(+x.replace(',','.'))})[0];
  if(bukan){var ps=pkLokTempel(bukan);if(ps){o.lat=ps[0];o.lng=ps[1]}else if(pkLokPendek(bukan)){var fm=PK.f;PK.msg='Membaca tautan…';render();
    return pkLokBuka(bukan).then(function(p){if(PK.f!==fm||PK.mode!=='form')return;fm.lat=p[0];fm.lng=p[1];pkSimpan()},function(e){if(PK.f===fm){PK.msg=e.message;render()}})}
   else{PK.msg='Koordinat tidak terbaca. Contoh: -6.9175, 107.6191';return render()}}
  if(+o.lat===0&&+o.lng===0){o.lat='';o.lng=''}
  ['lat','lng'].forEach(function(x){if(o[x]!==''&&o[x]!=null){var n=+String(o[x]).replace(',','.');if(isNaN(n)){PK.msg='Koordinat harus berupa angka.';o.__bad=1}else o[x]=n}else delete o[x]});if(o.__bad)return render();
  if(o.kuota!==''&&o.kuota!=null)o.kuota=+o.kuota;else delete o.kuota;o.radius=+o.radius||200}
 if(k==='jurnal'||k==='jurnalcat'){
  if(k==='jurnal'){o.sid=o.sid||me.id;if(!isStaff()){o.nama=me.nama;o.kelas=me.kelas||''}var t3=pkTugasSiswa(o.sid);o.tempatId=o.tempatId||(t3&&t3.tempatId)||''}
  else{o.diberi=me.nama}
 }
 if(k==='kunjungan'){var g2=o.guruId&&pkUser(o.guruId);o.guruNama=g2?g2.nama:''}
 delete o.__bad;
 if(k==='koreksi'){
  var sk=PklInti.periksaKoreksi(isStaff()&&(pkOptKoreksi().some(function(x){return x&&x.v===o.sid})||!!pkTugasSiswa(o.sid)),o.tanggal,pkToday());
  if(sk){PK.msg=sk;return render()}
  o.id='kr_'+o.tanggal.replace(/-/g,'')+o.sid.slice(0,24);o.nama=pkNm(o);o.kelas=pkKl(o);o.oleh=me.nama;
 }
 PK.simpan=1;render();
 pkPut(dk,o).then(function(ok){PK.simpan=0;pkDrafHapus();PK.mode='list';PK.f=null;PK.msg='';if(!ok)toast('Tersimpan di perangkat, akan dikirim saat online.');render()},function(e){PK.simpan=0;PK.msg='Gagal menyimpan. Coba lagi.';render()});
}
