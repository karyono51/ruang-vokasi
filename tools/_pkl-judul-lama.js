/* Salinan beku judul dan pesan kosong tab PKL sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
function pkTabTempatData(){
 var sy=pkTempatSaya(),T0=(sy||pkList('tempat')).sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')}),Z=pkSaring('tempat',T0),T=Z.list;
 PK._tempat={T:T,kosong:T0.length?'Tidak ada tempat PKL yang cocok dengan saringan.':(sy?'Anda belum membimbing bengkel mana pun.':'Belum ada tempat PKL.')};
 return {judul:(sy?'Bengkel bimbingan saya':'Daftar tempat PKL')+' ('+T.length+(Z.aktif?' dari '+T0.length:'')+')',bimbingan:!!sy,
  tombol:typeof pkxTombol==='function'?pkxTombol():[],koord:pkKoordData(T0),saring:pkKotakSaring('tempat',Z,T0.length),daftar:pkTempatData()};
}
function pkTabTugasData(){
 var G0=pkListSaya('tugas').sort(function(a,b){return pkTempatNama(a.tempatId).localeCompare(pkTempatNama(b.tempatId),'id')||pkNm(a).localeCompare(pkNm(b),'id')}),Z=pkSaring('tugas',G0),G=Z.list,bel=pkHanyaBimbingan()?[]:pkSiswaAll().filter(pkPeserta).filter(function(u){return !pkTugasSiswa(u.id)});
 PK._tugas={G:G,kosong:G0.length?'Tidak ada penempatan yang cocok dengan saringan.':'Belum ada penempatan.'};
 return {judul:'Penempatan siswa ('+G.length+(Z.aktif?' dari '+G0.length:'')+')',cepat:pkBolehTempatkan()?pkCepatData():null,
  tombol:pkTombolEkspor('tugas'),saring:pkKotakSaring('tugas',Z,G0.length),
  belum:bel.length?{jumlah:bel.length,nama:bel.map(function(u){return u.nama+(u.kelas?' ('+u.kelas+')':'')}).join(', ')}:null,daftar:pkTugasData()};
}
function pkTabJurnalData(){
 var J0=pkListSaya('jurnal').sort(function(a,b){return (a.verif?1:0)-(b.verif?1:0)||String(b.tanggal).localeCompare(String(a.tanggal))}),Z=pkSaring('jurnal',J0),J=Z.list.slice(0,60);
 PK._jurnal={J:J,kosong:J0.length?'Tidak ada jurnal yang cocok dengan saringan.':'Belum ada jurnal.'};
 return {jumlah:(Z.aktif?Z.list.length+' dari ':'')+J0.length,tombol:pkTombolEkspor('jurnal'),saring:pkKotakSaring('jurnal',Z,J0.length),daftar:pkJurnalData()};
}
function pkTabKunjunganData(){
 var K0=pkListSaya('kunjungan').sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))}),Z=pkSaring('kunjungan',K0),K=Z.list;
 PK._kunjungan={K:K,kosong:K0.length?'Tidak ada monitoring yang cocok dengan saringan.':'Belum ada monitoring.'};
 return {jumlah:K.length+(Z.aktif?' dari '+K0.length:''),tombol:pkTombolEkspor('kunjungan'),saring:pkKotakSaring('kunjungan',Z,K0.length),daftar:pkKunjunganData()};
}
function pkTabNilaiData(){
 var N0=pkListSaya('nilai').sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')}),Z=pkSaring('nilai',N0),N=Z.list;
 PK.vis.nilai=N.map(function(x){return x.sid});
 PK._nilai={N:N,kosong:N0.length?'Tidak ada nilai yang cocok dengan saringan.':'Belum ada nilai.'};
 return {jumlah:N.length+(Z.aktif?' dari '+N0.length:''),semua:N.length?(Z.aktif?'PDF nilai yang tampil ('+N.length+')':'PDF semua nilai'):'',tombol:pkTombolEkspor('nilai'),saring:pkKotakSaring('nilai',Z,N0.length),daftar:pkNilaiData()};
}
function pkTabCekData(){
 var G0=pkListSaya('tugas').filter(function(x){return x.status!=='dibatalkan'}).sort(function(a,b){return pkNm(a).localeCompare(pkNm(b),'id')}),Z=pkSaring('cek',G0),G=Z.list;
 PK._cek={G:G,kosong:G0.length?'Tidak ada siswa yang cocok dengan saringan.':'Belum ada penempatan.'};
 return {tombol:pkTombolEkspor('cek'),saring:pkKotakSaring('cek',Z,G0.length),daftar:pkCekData()};
}
function pkTabRekapData(){
 var R0=pkRekapBaris(),Z=pkSaring('rekap',R0,function(x){return x.g}),R=Z.list;
 PK._rekap=R;
 return {judul:'Rekap PKL per siswa'+(Z.aktif?' ('+R.length+' dari '+R0.length+')':''),
  catatan:(pkHanyaBimbingan()?'Hanya siswa bimbingan Anda yang tampil, urut NIS.':'Seluruh siswa kelas tampil, termasuk yang belum ditempatkan (Tempat "-"), urut NIS.')+' Tanpa keterangan = hari kerja bengkel sejak mulai PKL sampai kemarin, dikurangi hadir, izin, dan sakit. Libur yang diisi di Pengaturan PKL atau data tempat tidak dihitung.',
  tombol:pkTombolEkspor('rekap'),saring:pkKotakSaring('rekap',Z,R0.length),bulanan:pkBulananData(),daftar:pkRekapData()};
}
