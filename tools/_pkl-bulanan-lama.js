/* Salinan beku data koordinat, absen bulanan, dan tab Absensi sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
function pkKoordData(L){
 var n=L.filter(function(t){return !pkTempatBerkoordinat(t)}).length;if(!n||isLihat())return null;
 return {jumlah:n,total:L.length,saringAktif:(PK.flt.tempat||{}).koord==='belum'};
}
function pkBulananData(){
 var sy=pkTempatSaya(),A={};
 pkList('absen').forEach(function(a){
  if(a.uji)return;var c={masuk:a.lokasi==='tidak'?'L':'H',izin:'I',sakit:'S'}[a.tipe];if(!c)return;
  var x=A[a.sid]=A[a.sid]||{};if(c==='I'||c==='S'||!x[a.tanggal])x[a.tanggal]=c;
 });
 var T=pkList('tugas').filter(function(g){return g.status!=='dibatalkan'&&akunTampilNama(pkNm(g))&&(!sy||g.guruId===S.user.id)});
 return {hariIni:pkToday(),siswa:T.map(function(g){return {id:g.id,nama:pkNm(g),kelas:pkKl(g),tempat:pkTempatNama(g.tempatId),mulai:g.mulai||'',selesai:g.selesai||'',hari:pkHariTempat(g.tempatId).split('|')[0],libur:(pkHariTempat(g.tempatId).split('|')[1]||'').split(','),catat:A[g.sid]||{}}}).sort(function(a,b){return a.nama.localeCompare(b.nama,'id')})};
}
function pkTabAbsenData(){
 var d=PK.ft||pkToday(),A0=pkListSaya('absen').filter(function(x){return x.tanggal===d&&akunTampilNama(x.nama)}).sort(function(a,b){return String(a.jam).localeCompare(String(b.jam))}),Z=pkSaring('absen',A0),A=Z.list,G=pkListSaya('tugas').filter(function(x){return x.status==='aktif'&&!pkContohTersembunyi(x)}),
  sdh={};A.forEach(function(x){if(!x.uji&&(x.tipe==='masuk'||x.tipe==='izin'||x.tipe==='sakit'))sdh[x.sid]=1});var blm=G.filter(function(g){return !sdh[g.sid]&&!(g.mulai&&d<g.mulai)&&!(g.selesai&&d>g.selesai)&&pkMasukKerja(d,pkHariTempat(g.tempatId))});
 PK._absen={A:A,blm:blm,total:A0.length,aktif:Z.aktif};
 return {uji:pkUjiData(),tanggal:d,koreksi:pkKoreksiData(d),
   tombol:pkTombolEkspor('absen'),
   saring:pkKotakSaring('absen',Z,A0.length),
   absen:pkAbsenData()};
}
