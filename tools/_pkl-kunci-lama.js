/* Salinan beku aturan kunci tombol absen sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
function pkAbsenKunci(sid){
 var t=pkToday(),tg=pkTugasSiswa(sid),mm=pkMasukMalam(sid),L=pkList('absen').filter(function(x){return x.sid===sid}),
  A=function(tgl){return L.filter(function(x){return x.tanggal===tgl})},cari=function(D,tp){return D.filter(function(x){return x.tipe===tp})[0]},
  hari=A(t),malam=mm?A(mm.tanggal):hari,K={masuk:'',pulang:'',izin:'',sakit:'',mulai:''},/* K.mulai = alasan kunci total: PKL belum mulai atau sudah selesai */
  tx=function(tp,a){return PK_TIPE[tp]+' sudah tercatat'+(a&&a.jam?' ('+a.jam+')':'')+'.'};
 if(tg&&!pkSedangPkl(sid,t)){
  var alasan=tg.status==='aktif'&&tg.mulai&&t<tg.mulai?'Absen PKL dibuka mulai '+tg.mulai+'. Sebelum itu, gunakan absen harian di Beranda.':'PKL sudah selesai. Gunakan absen harian di Beranda.';
  if(mm&&tg.status==='aktif'){K.masuk=K.izin=K.sakit=alasan;return K}/* masuk semalam yang belum pulang: Pulang masih boleh, sisanya terkunci */
  K.mulai=alasan;['masuk','pulang','izin','sakit'].forEach(function(k){K[k]=alasan});return K;
 }
 var m=cari(hari,'masuk'),pl=cari(malam,'pulang'),iz=cari(hari,'izin'),sk=cari(hari,'sakit');
 if(m)K.masuk=tx('masuk',m);
 if(pl)K.pulang=tx('pulang',pl);else if(!cari(malam,'masuk'))K.pulang='Absen masuk belum tercatat.';
 if(iz)K.izin=tx('izin',iz);if(sk)K.sakit=tx('sakit',sk);
 if(m&&pl){K.izin=K.izin||'Absen hari ini sudah lengkap.';K.sakit=K.sakit||'Absen hari ini sudah lengkap.'}
 return K;
}
