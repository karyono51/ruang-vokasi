/* Salinan beku data ringkasan dan layar PKL siswa sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
function pkRingkasData(){
 var t=pkToday(),T=pkListSaya('tempat'),G=pkListSaya('tugas').filter(function(x){return x.status==='aktif'&&!pkContohTersembunyi(x)}),A=pkListSaya('absen').filter(function(x){return x.tanggal===t&&x.tipe==='masuk'&&!x.uji}),
  J=pkListSaya('jurnal').filter(function(x){return !x.verif}),tel=T.filter(function(x){var k=pkKunjunganAkhir(x.id),n=G.filter(function(g){return g.tempatId===x.id&&pkSedangJalan(g,t)}).length;if(!n)return false;var h=k?pkHariSejak(k.tanggal):999;return h>30}).length,
  bel=pkHanyaBimbingan()?null:pkSiswaAll().filter(pkPeserta).filter(function(u){return !pkTugasSiswa(u.id)}).length;
 var hadirSid=A.map(function(x){return x.sid}),wajib=G.filter(function(g){return hadirSid.indexOf(g.sid)>-1||(pkSedangJalan(g,t)&&pkMasukKerja(t,pkHariTempat(g.tempatId)))}).length;
 return {kartu:[[['Tempat PKL',String(T.length)],['Siswa PKL',String(G.length),bel==null?'bimbingan Anda':bel+' belum ditempatkan'],['Hadir hari ini',A.length+'/'+wajib]],
  [['Jurnal baru',String(J.length),'menunggu catatan'],['Perlu dimonitor',String(tel),'> 30 hari'],['Nilai',String(pkListSaya('nilai').length),'sudah diisi']]]};
}
function pkSiswaData(){
 var me=S.user,tg=pkTugasSiswa(me.id),tp=tg&&pkById('tempat',tg.tempatId),t=pkToday(),
  mine=pkList('absen').filter(function(x){return x.sid===me.id}).sort(function(a,b){return b.ts-a.ts}),
  hr=mine.filter(function(x){return x.tanggal===t}),
  jr=pkList('jurnal').filter(function(x){return x.sid===me.id}).sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))||b.ts-a.ts}),
  mulai=tg&&tg.mulai||'',selesai=tg&&tg.selesai||'',
  /* absen di luar periode penempatan (dan data uji admin) tampil di riwayat tetapi tidak masuk hitungan Hadir; pkRekap memakai aturan yang sama */
  luar=function(a){return !a.uji&&!!((mulai&&a.tanggal<mulai)||(selesai&&a.tanggal>selesai))},
  d={idSiswa:me.id,ikonKamera:svg(ICO.camera||'',18),tempat:null,guru:'',instruktur:'',periode:'',
   belum:'Anda belum ditempatkan. Guru pembimbing akan menetapkan tempat PKL Anda'+(pkSet().daftar==='tidak'?'.':'; daftar tempat ada di bawah.'),hariIni:null,rekap:null};
 if(tg&&tp){
  var gu=tg.guruId&&pkUser(tg.guruId);
  d.tempat={nama:tp.nama||'',bidang:tp.bidang||'',alamat:[tp.alamat,tp.kota].filter(Boolean).join(', '),instruktur:tp.instruktur||'',instrTelp:tp.instrTelp||'',jam:tp.jam||'',
   hari:(PK_HARI.filter(function(x){return x[0]===(tp.hari||'12345')})[0]||PK_HARI[0])[1]};
  d.guru=gu?gu.nama:(tg.guruNama||'-');d.instruktur=tg.instruktur||'';d.periode=pkPeriodeTeks(tg);
 }
 if(tg){
  d.hariIni={tanggal:t,chips:Object.keys(PK_TIPE).map(function(k){var a=hr.filter(function(x){return x.tipe===k})[0];return a?{label:PK_TIPE[k],jam:a.jam||''}:null}).filter(Boolean)};
  var r=pkRekap(me.id);
  d.rekap={hadir:r.hadir,izin:r.izin,sakit:r.sakit,alpa:r.alpa,mulai:mulai,selesai:selesai,luarPeriode:mine.filter(luar).length};
 }
 var Kk=pkAbsenKunci(me.id),buka=pkAbsenTerbuka(Kk);d.absen={boleh:!Kk.mulai&&buka.length>0,alasan:Kk.mulai||(buka.length?'':'Absen hari ini sudah lengkap.')};
 var bj0=tg?pkBolehJurnal(me.id):'Anda belum ditempatkan di tempat PKL.';d.jurnalBuka={boleh:!bj0,alasan:Kk.mulai?'':bj0};
 d.riwayat=mine.slice(0,12).map(function(a){
  return {id:a.id,tipe:PK_TIPE[a.tipe]||a.tipe,tanggal:a.tanggal||'',jam:a.jam||'',foto:pkFotoSrc(a),fotoAda:!!(a.foto||a.fotoAda),
   lokasi:a.lokasi==='ya'?['ok','Di lokasi']:a.lokasi==='tidak'?['warn','Di luar lokasi'+(a.jarak!=null?' ±'+a.jarak+' m':'')]:null,
   cat:a.cat||'',terkirim:!!a.r,luarPeriode:luar(a),uji:!!a.uji,nama:a.nama||''};
 });
 d.jurnal=jr.slice(0,15).map(function(j){
  return {id:j.id,tanggal:j.tanggal||'',unit:j.unit||'',uraian:j.uraian||'',kendala:j.kendala||'',cat:j.cat||'',
   diketahui:j.verif?({instruktur:'instruktur',guru:'guru pembimbing',keduanya:'instruktur dan guru'}[j.verif]||j.verif):'',
   terkirim:!!j.r,foto:pkFotoSrc(j),fotoAda:!!(j.foto||j.fotoAda),bolehUbah:!j.verif&&Date.now()-j.ts<7*86400000};
 });
 return d;
}
