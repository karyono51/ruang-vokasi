/* Salinan beku susunan baris tab PKL sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
function pkTempatData(){
 var L=PK._tempat||{T:[],kosong:''};
 return {kosong:L.kosong,tempat:L.T.map(function(t){
  var n=pkList('tugas').filter(function(x){return x.tempatId===t.id&&x.status==='aktif'}).length,nj=pkTerisiJalan(t.id,''),k=pkKunjunganAkhir(t.id),h=k?pkHariSejak(k.tanggal):null;
  return {id:t.id,nama:t.nama||'',bidang:t.bidang||'',alamat:[t.alamat,t.kota].filter(Boolean).join(', '),instruktur:t.instruktur||'',instrTelp:String(t.instrTelp||''),jam:t.jam||'',
   hari:(PK_HARI.filter(function(x){return x[0]===(t.hari||'12345')})[0]||PK_HARI[0])[1],pks:pkPksStatus(t),jumlah:n+(t.kuota?'/'+t.kuota:'')+' siswa',
   info:[t.pks&&'PKS sekolah: '+t.pks,t.pksMitra&&'PKS mitra: '+t.pksMitra,t.pksSelesai&&'berlaku s.d. '+t.pksSelesai].filter(Boolean).join(' · '),fasilitas:t.fasilitas||'',
   monitor:k?'Monitoring terakhir '+pkTglRingkas(k.tanggal)+' ('+h+' hari lalu)':'Belum pernah dimonitor',perluMonitor:!!(nj&&(h==null||h>30)),
   koord:!!(t.lat&&t.lng),bolehIsi:!isLihat(),isi:(PK.kq&&PK.kq[t.id])||'',surat:!!t.pksFile,aksi:pkAksi('tempat',t.id)};
 })};
}
function pkTugasData(){
 var L=PK._tugas||{G:[],kosong:''};
 return {kosong:L.kosong,tugas:L.G.map(function(g){var gu=g.guruId&&pkUser(g.guruId);
  return {id:g.id,nama:pkNm(g)||'',kelas:pkKl(g)||'',tempat:pkTempatNama(g.tempatId),pembimbing:gu?gu.nama:(g.guruNama||'-'),instruktur:g.instruktur||'',
   periode:pkPeriodeTeks(g)+(g.mulai&&g.mulai>pkToday()?' (belum mulai)':''),status:g.status||'aktif',aksi:pkBolehTempatkan()?pkAksi('tugas',g.id):''};
 })};
}
function pkAbsenData(){
 var L=PK._absen||{A:[],blm:[],total:0},H=typeof pkoAbsenHari==='function'?pkoAbsenHari():[];
 return {
  harian:H.map(function(r,i){return {no:i+1,nis:String(r.nis||'-'),nama:r.nama||'',kelas:r.kelas||'',tempat:r.g.stub?'-':pkTempatNama(r.g.tempatId),status:r.status,masuk:r.masuk||'-',pulang:r.pulang||'-',lokasi:r.lokasi||'-'}}),
  ringkas:L.A.length+(L.aktif?' dari '+L.total:'')+' catatan · '+L.blm.length+' siswa belum absen'+(L.blm.length?': '+L.blm.map(pkNm).join(', '):''),
  kosong:L.total?'Tidak ada catatan yang cocok dengan saringan.':'Belum ada absen pada tanggal ini.',
  catatan:L.A.map(function(a){
   return {id:a.id,foto:pkThumb(a),tipe:PK_TIPE[a.tipe]||a.tipe,tanggal:a.tanggal||'',jam:a.jam||'',nama:a.nama&&isStaff()?a.nama+(a.kelas?' ('+a.kelas+')':''):'',
    lokasi:a.lokasi==='ya'?['ok','Di lokasi']:a.lokasi==='tidak'?['warn','Di luar lokasi'+(a.jarak!=null?' ±'+a.jarak+' m':'')]:null,
    cat:a.cat||'',terkirim:!!a.r,tanda:pkTandaAbsen(a),hapus:actRole()==='admin'&&!a.koreksi};
  })};
}
function pkJurnalData(){
 var L=PK._jurnal||{J:[],kosong:''};
 return {kosong:L.kosong,jurnal:L.J.map(function(j){
  return {id:j.id,tanggal:j.tanggal?pkTglRingkas(j.tanggal):'',unit:j.unit||'',nama:j.nama||'',uraian:j.uraian||'',kendala:j.kendala||'',cat:j.cat||'',diketahui:j.verif?({instruktur:'instruktur',guru:'guru pembimbing',keduanya:'instruktur dan guru'}[j.verif]||j.verif):'',terkirim:!!j.r,foto:pkThumb(j)};
 })};
}
function pkKunjunganData(){
 var L=PK._kunjungan||{K:[],kosong:''};
 return {kosong:L.kosong,kunjungan:L.K.map(function(k){var gu=k.guruId&&pkUser(k.guruId);
  return {id:k.id,tanggal:k.tanggal?pkTglRingkas(k.tanggal):'',tempat:pkTempatNama(k.tempatId),daring:k.mode==='daring',guru:gu?gu.nama:(k.guruNama||'-'),temuan:k.temuan||'',tindak:k.tindak||'',aksi:pkAksi('kunjungan',k.id)};
 })};
}
function pkNilaiData(){
 var L=PK._nilai||{N:[],kosong:''};
 return {kosong:L.kosong,nilai:L.N.map(function(n){var v=pkNilaiAkhir(n),r=pkRekap(n.sid);
  return {id:n.id,nama:n.nama||'',kelas:n.kelas||'',tempat:pkTempatNama(n.tempatId),tp:[1,2,3,4].map(function(i){return 'TP'+i+': '+(n['tp'+i]===''||n['tp'+i]==null?'-':n['tp'+i])}).join(' · '),
   akhir:v==null?null:v,predikat:v==null?'':pkPredikat(v),hadir:'Kehadiran: sakit '+r.sakit+', izin '+r.izin+', tanpa keterangan '+r.alpa,catGuru:n.catGuru||'',catInstr:n.catInstr||'',
   aksi:pkAksi('nilai',n.id).replace('</div>','<button type="button" class="btn small" data-act="pkl-pdf-nilai" data-v="'+esc(n.sid)+'">PDF</button></div>')};
 })};
}
function pkCekData(){
 var L=PK._cek||{G:[],kosong:''};
 return {kosong:L.kosong,daftar:PK_CEK.map(function(x){return [x[0],x[1]]}),siswa:L.G.map(function(g){var c=pkCekOf(g.sid)||{items:{}};
  return {sid:g.sid,nama:pkNm(g),tempat:pkTempatNama(g.tempatId),items:PK_CEK.map(function(x){return !!(c.items&&c.items[x[0]])})};
 })};
}
function pkRekapData(){
 return {baris:(PK._rekap||[]).map(function(x){return {sid:x.g.sid,nis:String(x.nis||'-'),nama:x.nama||'',kelas:x.kelas||'',tempat:x.g.stub?'-':pkTempatNama(x.g.tempatId),stub:!!x.g.stub,
  angka:[x.r.hadir,x.r.izin,x.r.sakit,x.r.alpa,x.r.luar,x.jurnal,x.cek+'/'+PK_CEK.length,x.nilai==null?'-':x.nilai]}})};
}
