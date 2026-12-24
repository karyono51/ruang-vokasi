// salinan JS lama (v64)
function pkAbsenKirim(){
 if(PK.kirim)return;
 var f=PK.f||{},me=S.user,tg=pkTugasSiswa(me.id),t=pkToday(),tipe=f.tipe,hadir=tipe==='masuk'||tipe==='pulang',needFoto=pkFotoWajib(tipe);
 if(hadir&&f.foto&&!f.fotoLangsung){f.foto='';PK.msg='Ambil selfie langsung dari kamera.';return render()}
 if(actRole()!=='siswa'){PK.msg='Absen PKL hanya bisa diisi oleh siswa.';return render()}
 if(f.foto&&f.fotoTgl!==t){f.foto='';PK.msg='Foto bukan diambil hari ini. Ambil ulang.';return render()}
 if(!tg){PK.msg='Anda belum ditempatkan di tempat PKL. Hubungi guru pembimbing.';return render()}
 var K0=pkAbsenKunci(me.id);if(K0.mulai){PK.msg=K0.mulai;return render()}
 if(needFoto&&!f.foto){PK.msg=hadir?'Ambil selfie terlebih dahulu.':'Lampirkan foto terlebih dahulu.';return render()}
 if(!hadir&&!String(f.cat||'').trim()){PK.msg='Isi keterangan '+PK_TIPE[tipe].toLowerCase()+'.';return render()}
 var mm=tipe==='pulang'?pkMasukMalam(me.id):null,hariIni=t;if(mm)t=mm.tanggal;
 var A=pkList('absen').filter(function(x){return x.sid===me.id&&x.tanggal===t});
 if(A.some(function(x){return x.tipe===tipe&&(tipe==='masuk'||tipe==='pulang')})){PK.msg='Absen '+PK_TIPE[tipe].toLowerCase()+' hari ini sudah tercatat.';return render()}
 if(tipe==='pulang'&&!A.some(function(x){return x.tipe==='masuk'})){PK.msg='Absen masuk hari ini belum tercatat.';return render()}
 if((tipe==='izin'||tipe==='sakit')&&A.some(function(x){return x.tipe===tipe})){PK.msg='Keterangan '+PK_TIPE[tipe].toLowerCase()+' hari ini sudah tercatat.';return render()}
 var tp=pkById('tempat',tg.tempatId),ada=pkTempatBerkoordinat(tp),cek=hadir&&ada&&pkSet().tolak==='tolak';
 /* PK.kirim = penjaga ketukan ganda (lihat aksKirim): terkunci sejak ketukan pertama, sebelum cek lokasi yang bisa sampai 12 detik. gagal() membukanya lagi. */
 var tok=Date.now(),gagal=function(m){PK.kirim=0;PK.msg=m;render()};
 PK.kirim=tok;PK.msg='';render();
 setTimeout(function(){if(PK.kirim===tok&&PK.mode==='absen'){PK.kirim=0;PK.msg='Pengiriman terlalu lama. Periksa koneksi, lalu coba lagi.';render()}},30000);
 var lanjut=function(){
  if(PK.kirim!==tok)return;
  var g=PK.gps,jarak=null,lok='?',rad=tp&&(+tp.radius||200);
  if(g&&ada){jarak=pkJarak(+tp.lat,+tp.lng,g.lat,g.lng);lok=jarak<=rad+Math.min(g.acc||0,200)?'ya':'tidak'}
  if(cek){
   if(!g)return gagal('Lokasi belum terbaca. Aktifkan izin lokasi, ketuk Muat ulang lokasi, lalu kirim lagi.');
   if((g.acc||0)>500)return gagal('Akurasi lokasi terlalu rendah (±'+g.acc+' m). Pindah ke area terbuka, ketuk Muat ulang lokasi, lalu kirim lagi.');
   if(lok==='tidak')return gagal('Absen ditolak: Anda ±'+jarak+' m dari titik tempat PKL (batas '+rad+' m). Absen '+PK_TIPE[tipe].toLowerCase()+' hanya bisa di dalam zona tempat PKL. Bila Anda sudah di sana, ketuk Muat ulang lokasi lalu kirim lagi.');
  }
  var o={id:pkAbsId(me.id,t,tipe),sid:me.id,nama:me.nama,kelas:me.kelas||'',tanggal:t,jam:pkJam(),tipe:tipe,foto:f.foto||'',cat:String(f.cat||'').trim(),tempatId:tg.tempatId,lokasi:lok,
   lat:g?+g.lat.toFixed(5):null,lng:g?+g.lng.toFixed(5):null,acc:g?g.acc:null,jarak:jarak};
  if(t!==hariIni)o.malam=1;
  pkPut('absen',o).then(function(ok){if(PK.kirim!==tok)return;PK.kirim=0;PK.mode='list';PK.f=null;PK.msg='';if(o.dup){PK.loaded=true;setTimeout(pkLoad,0)}toast(o.dup?'Absen '+PK_TIPE[tipe].toLowerCase()+' hari ini sudah tercatat sebelumnya.':ok?'Absen '+PK_TIPE[tipe].toLowerCase()+' tercatat.':'Absen tersimpan di perangkat, akan dikirim saat online.');render()},function(e){if(PK.kirim!==tok)return;PK.kirim=0;toast('Absen gagal dikirim. Coba lagi.');render()});
 };
 if(cek&&(!PK.gps||(PK.gps.t&&Date.now()-PK.gps.t>90000)))return pkGpsSegar(lanjut);
 lanjut();
}
