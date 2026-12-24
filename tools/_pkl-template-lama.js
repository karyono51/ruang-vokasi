/* ---------- Template ---------- */
function pkoPetunjuk(tab){
 var umum=[['Sel kosong','Tidak menghapus isi yang sudah ada.'],['Baris contoh','Baris yang namanya diawali (CONTOH) dilewati otomatis.'],['Batas','Maksimal '+PKX_MAKS+' baris per impor. Hanya untuk Guru dan Admin. Ada pratinjau (baru, diperbarui, ditolak) sebelum diterapkan; baris yang salah tidak menggagalkan baris lain.']];
 var siswa=['Nama siswa, NIS/Username','Isi salah satunya. NIS/Username lebih pasti (angka boleh dengan atau tanpa titik dan nol di depan). Bila hanya nama: harus sama dengan nama akun; isi Kelas bila ada nama kembar.'];
 var A={
  tugas:[['Kolom','Aturan'],siswa,['Tempat PKL, Kota tempat','Wajib. Nama harus sama dengan yang ada di tab Tempat PKL; isi Kota bila ada nama kembar. Lihat lembar Rujukan.'],['Guru pembimbing','Boleh kosong. Nama harus sama dengan akun guru (lembar Rujukan Guru).'],['Instruktur','Kosong = ikut instruktur di data tempat.'],['Mulai, Selesai','Wajib untuk penempatan baru. yyyy-mm-dd, dd/mm/yyyy, atau sel tanggal Excel.'],['Status','Aktif, Selesai, atau Dibatalkan. Kosong pada penempatan baru = Aktif.'],['Pencocokan','Siswa + Tempat yang sudah ada = memperbarui penempatan itu (tanggal dan guru boleh diubah). Selain itu = penempatan baru.'],['Aturan','Satu penempatan aktif per siswa dan kuota tempat tetap dijaga. Memindahkan siswa: tulis baris tempat lama dengan Status Selesai, lalu baris tempat baru; baris Selesai diproses lebih dulu.'],['Peserta','Hanya siswa kelas XII atau yang sudah punya penempatan.']],
  kunjungan:[['Kolom','Aturan'],['Tanggal','Wajib. yyyy-mm-dd, dd/mm/yyyy, atau sel tanggal Excel.'],['Tempat PKL, Kota tempat','Wajib. Nama harus sama dengan tab Tempat PKL (lembar Rujukan Tempat).'],['Guru pembimbing','Kosong pada monitoring baru = guru pembimbing siswa aktif di tempat itu.'],['Cara','Kunjungan langsung atau Daring. Kosong pada monitoring baru = Kunjungan langsung.'],['Temuan, Tindak lanjut','Teks bebas.'],['Pencocokan','Tanggal + Tempat yang sama dengan data yang ada = memperbarui; selain itu = monitoring baru.']],
  nilai:[['Kolom','Aturan'],siswa,['TP1 sampai TP4','Angka 0-100 (desimal boleh). Nilai akhir dihitung otomatis dari TP yang terisi; kolom Nilai akhir dan Predikat di berkas ini hanya informasi.'],['Catatan guru, Catatan instruktur','Teks bebas.'],['Pencocokan','Satu nilai per siswa; yang sudah ada diperbarui. Baris tanpa TP dan catatan dilewati.'],['Berkas ini','Berisi siswa yang sudah ditempatkan beserta nilai saat ini, jadi tinggal diisi lalu diimpor.']],
  cek:[['Kolom','Aturan'],siswa,['11 kolom tahapan','Ya atau Belum (juga: Y, Sudah, V, 1 / Tidak, T, 0, -). Kosong = tidak diubah.'],['Pencocokan','Hanya siswa yang punya penempatan (selain Dibatalkan).'],['Berkas ini','Berisi kondisi saat ini, jadi tinggal diubah lalu diimpor.']]
 }[tab];
 return A.concat(umum);
}
function pkoRujukan(){
 var sw=pkSiswaAll().filter(pkoPeserta).map(function(u){var tg=pkTugasSiswa(u.id),a=pkAktifTugas(u.id,'');return [u.nama,pkoNis(u),u.kelas||'',a?'Aktif di '+pkTempatNama(a.tempatId):tg?'Pernah ditempatkan':'Belum ditempatkan']});
 var tm=pkList('tempat').slice().sort(pkUrutNama).map(function(t){var n=pkTerisi(t.id,'');return [t.nama,t.kota||'',t.kuota||'',n,t.kuota?Math.max(0,+t.kuota-n):'']});
 var gr=pkGuruAll().map(function(u){return [u.nama]});
 return [['Rujukan Siswa',[['Nama siswa','NIS/Username','Kelas','Status']].concat(sw),[28,16,10,30]],['Rujukan Tempat',[['Tempat PKL','Kota','Kuota','Terisi','Sisa']].concat(tm),[32,16,8,8,8]],['Rujukan Guru',[['Guru pembimbing']].concat(gr),[30]]];
}
function pkoTemplate(tab){
 if(!needX())return;
 if(pkoKepsek()){toast('Peran ini hanya dapat melihat data.');return}
 var sp=pkoSpec(tab),tp=pkTP(),sheets;
 if(tab==='tugas'){
  sheets=[[sp.sheet,[['Nama siswa','NIS/Username','Kelas','Tempat PKL','Kota tempat','Guru pembimbing','Instruktur','Mulai','Selesai','Status'],['(CONTOH) Ahmad Fauzi','2603.0390','XII','PT Mitra Otomotif Sejahtera','Bandung','Bapak Guru','Bapak Dedi','2026-07-01','2027-06-30','Aktif']],[28,16,10,30,16,24,22,12,12,12]]].concat(pkoRujukan());
 }else if(tab==='kunjungan'){
  sheets=[[sp.sheet,[['Tanggal','Tempat PKL','Kota tempat','Guru pembimbing','Cara','Temuan','Tindak lanjut'],['2026-11-20','(CONTOH) PT Mitra Otomotif Sejahtera','Bandung','Bapak Guru','Kunjungan langsung','Siswa mengerjakan servis berkala sesuai kompetensi.','Tambah variasi pekerjaan kelistrikan.']],[12,34,16,24,18,60,44]]].concat(pkoRujukan().slice(1));
 }else if(tab==='nilai'){
  var G=pkListSaya('tugas').filter(function(x){return x.status!=='dibatalkan'}).sort(pkoUrutTN),seen={},rows=[];
  G.forEach(function(g){if(seen[g.sid])return;seen[g.sid]=1;var u=pkUser(g.sid),n=pkListSaya('nilai').filter(function(x){return x.sid===g.sid})[0]||{},v=pkNilaiAkhir(n);
   rows.push([pkNm(g),u?pkoNis(u):'',pkKl(g),pkTempatNama(g.tempatId)].concat([1,2,3,4].map(function(i){var s=n['tp'+i];return s===''||s==null?'':s}),[v==null?'':v,pkPredikat(v),n.catGuru||'',n.catInstr||'']))});
  sheets=[[sp.sheet,[['Nama siswa','NIS/Username','Kelas','Tempat PKL'].concat([1,2,3,4].map(function(i){return 'TP'+i+' '+tp[i-1]}),['Nilai akhir','Predikat','Catatan guru','Catatan instruktur'])].concat(rows),[28,16,10,30,16,16,16,16,12,16,40,40]]];
 }else{
  var G2=pkListSaya('tugas').filter(function(x){return x.status!=='dibatalkan'}).sort(pkoUrutTN),seen2={},r2=[];
  G2.forEach(function(g){if(seen2[g.sid])return;seen2[g.sid]=1;var u=pkUser(g.sid);r2.push([pkNm(g),u?pkoNis(u):'',pkKl(g),pkTempatNama(g.tempatId)].concat(PK_CEK.map(function(x){return pkoCekItem(g.sid,x[0])?'Ya':'Belum'})))});
  sheets=[[sp.sheet,[['Nama siswa','NIS/Username','Kelas','Tempat PKL'].concat(PKO_PENDEK)].concat(r2),[28,16,10,30].concat(PKO_PENDEK.map(function(){return 14}))]];
 }
 sheets.push(['Petunjuk',pkoPetunjuk(tab),[30,110]]);
 pkoTulis(sheets,sp.tpl);
}

