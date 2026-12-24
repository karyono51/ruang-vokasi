function pkAbsenBuka(){
 var me=S.user.id,A=PklInti.perangkat.pilihBuka(me,pkToday(),pkAbsenKunci(me),pkList('absen'),function(){return !!pkMasukMalam(me)});
 if(A.pesan!==undefined){toast(A.pesan);return}
 PK.mode='absen';PK.msg='';PK.absenSesi=(PK.absenSesi||0)+1;PK.f={tipe:A.tipe,cat:'',foto:''};pkGps();render();
}
function pkAbsenKirim(){
 if(PK.kirim)return;
 var f=PK.f||{},me=S.user,tg=pkTugasSiswa(me.id),t=pkToday(),tipe=f.tipe,hadir=tipe==='masuk'||tipe==='pulang',needFoto=pkFotoWajib(tipe);
 var H=PklInti.periksaKirim({f:f,sid:me.id,hariIni:t,peran:actRole(),ditempatkan:!!tg,wajib:needFoto,nama:PK_TIPE[tipe]||'',
  belumDibuka:function(){return pkAbsenKunci(me.id).mulai},masukMalam:function(){return pkMasukMalam(me.id)},absen:function(){return pkList('absen')}});
 if(H.pesan!==undefined){if(H.hapusFoto)f.foto='';PK.msg=H.pesan;return render()}
 var hariIni=t;t=H.tanggal;
 var tp=pkById('tempat',tg.tempatId),ada=pkTempatBerkoordinat(tp),cek=hadir&&ada&&pkSet().tolak==='tolak';
 /* PK.kirim = penjaga ketukan ganda (lihat aksKirim): terkunci sejak ketukan pertama, sebelum cek lokasi yang bisa sampai 12 detik. gagal() membukanya lagi. */
 var tok=Date.now(),gagal=function(m){PK.kirim=0;PK.msg=m;render()};
 PK.kirim=tok;PK.msg='';render();
 setTimeout(function(){if(PK.kirim===tok&&PK.mode==='absen'){PK.kirim=0;PK.msg='Pengiriman terlalu lama. Periksa koneksi, lalu coba lagi.';render()}},30000);
 var lanjut=function(){
  if(PK.kirim!==tok)return;
  var g=PK.gps,L=PklInti.periksaLokasi(g,tp,ada,cek,PK_TIPE[tipe],pkJarak),lok=L.lok,jarak=L.jarak;
  if(L.galat)return gagal(L.galat);
  var o={id:pkAbsId(me.id,t,tipe),sid:me.id,nama:me.nama,kelas:me.kelas||'',tanggal:t,jam:pkJam(),tipe:tipe,foto:f.foto||'',cat:String(f.cat||'').trim(),tempatId:tg.tempatId,lokasi:lok,
   lat:g?+g.lat.toFixed(5):null,lng:g?+g.lng.toFixed(5):null,acc:g?g.acc:null,jarak:jarak};
  if(t!==hariIni)o.malam=1;
  pkPut('absen',o).then(function(ok){if(PK.kirim!==tok)return;PK.kirim=0;PK.mode='list';PK.f=null;PK.msg='';if(o.dup){PK.loaded=true;setTimeout(pkLoad,0)}toast(o.dup?'Absen '+PK_TIPE[tipe].toLowerCase()+' hari ini sudah tercatat sebelumnya.':ok?'Absen '+PK_TIPE[tipe].toLowerCase()+' tercatat.':'Absen tersimpan di perangkat, akan dikirim saat online.');render()},function(e){if(PK.kirim!==tok)return;PK.kirim=0;toast('Absen gagal dikirim. Coba lagi.');render()});
 };
 if(cek&&(!PK.gps||(PK.gps.t&&Date.now()-PK.gps.t>90000)))return pkGpsSegar(lanjut);
 lanjut();
}

function pkPilihJenis(v){var Kt=pkAbsenKunci(S.user.id);if(Kt[v]){toast(Kt[v]);return}PK.f.tipe=v;PK.msg='';render()}
