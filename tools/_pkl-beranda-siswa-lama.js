/* Salinan beku data Beranda PKL siswa sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
function pkbSiswaData(){
 var me=S.user,tg=pkTugasSiswa(me.id),tp=tg&&pkById('tempat',tg.tempatId),P=pkbPesanSaya(),lastRead=pkbBaca(),
  J=pkList('jurnal').filter(function(x){return x.sid===me.id&&x.cat}).sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))||(b.ts||0)-(a.ts||0)}).slice(0,3),
  mg=(tg&&typeof pkmgNomor==='function')?'Minggu ke-'+pkmgNomor(me.id,pkmgSenin(pkToday())):'';
 return {peran:'siswa',ditempatkan:!!tg,ringkas:tg?[mg,tp?tp.nama:''].filter(Boolean).join(' · '):'',
  pesan:P.slice(0,10).map(function(x){return {id:x.id,judul:x.judul||'',isi:x.isi||'',dari:x.dariNama||'Pembimbing',tanggal:pkbTgl(x.tanggal),penting:!!x.penting,baru:(x.ts||0)>lastRead}}),
  baru:P.filter(function(x){return (x.ts||0)>lastRead}).length,
  catatan:J.map(function(j){return {tanggal:pkbTgl(j.tanggal),cat:j.cat||'',dari:j.diberi||''}})};
}
