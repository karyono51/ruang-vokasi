// salinan JS lama (v63)
function pkAbsenFormData(){
 var f=PK.f||{},tg=pkTugasSiswa(S.user.id),tp=tg&&pkById('tempat',tg.tempatId),hadir=f.tipe==='masuk'||f.tipe==='pulang',wajib=pkFotoWajib(f.tipe),st=pkSet(),ada=pkTempatBerkoordinat(tp),g=PK.gps;
 return {sesi:PK.absenSesi||0,tanggal:pkToday(),jam:pkJam(),tempat:tp?tp.nama:'',tipe:f.tipe||'',
  jenis:Object.keys(PK_TIPE).map(function(k){return {k:k,l:PK_TIPE[k]}}),
  foto:f.foto||'',kosong:wajib?(hadir?'Selfie wajib':'Foto wajib'):'Foto surat/bukti (opsional)',tombol:f.foto?'Ulangi foto':(hadir?'Ambil selfie':'Ambil foto'),ikonKamera:svg(ICO.camera||'',18),
  lokasi:g?'Lokasi terbaca (akurasi ±'+g.acc+' m).':(PK.gpsMsg||'Lokasi belum terbaca.'),jarak:g&&ada?pkJarak(+tp.lat,+tp.lng,g.lat,g.lng):null,
  zona:hadir&&ada&&st.tolak==='tolak'?'Absen '+PK_TIPE[f.tipe].toLowerCase()+' hanya diterima di dalam zona tempat PKL (radius '+(+tp.radius||200)+' m).':'',
  cat:f.cat||'',labelCat:'Catatan'+(hadir?' (opsional)':' / keterangan *'),pesan:PK.msg||'',kirim:!!PK.kirim,tombolKirim:(function(K,tp){return PK.kirim?'Mengirim…':!K[tp]?'Kirim absen':K.mulai?'Belum dibuka':/lengkap/.test(K[tp])?'Sudah lengkap':/sudah/.test(K[tp])?PK_TIPE[tp]+' sudah tercatat':PK_TIPE[tp]+' belum bisa'})(pkAbsenKunci(S.user.id),f.tipe),kunci:pkAbsenKunci(S.user.id),kunciTeks:(function(K){var u=[];['masuk','pulang','izin','sakit'].forEach(function(k){if(K[k]&&u.indexOf(K[k])<0)u.push(K[k])});return u})(pkAbsenKunci(S.user.id))};
}
