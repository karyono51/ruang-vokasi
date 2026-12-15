/* peran-hubin.js: peran Wakasek Hubin (Hubungan Industri). Dimuat setelah peran-ukk.js.
   - Mengelola PKL seluruh sekolahnya: melihat semua tempat, penempatan, rekap, dan siswa yang belum ditempatkan
     (guru biasa hanya melihat siswa bimbingannya), serta boleh menempatkan siswa dan mengisi data PKL.
   - Tab Pengaturan PKL tetap khusus Admin. Bukan hanya-lihat (bukan Kepala Sekolah/Pengawas) dan tidak mengelola akun.
   - Hak aplikasi sama seperti guru untuk Rekap nilai dan Alumni (`nilai`); tanpa observasi dan tanpa akun.
   - Boleh berperan ganda dengan Guru (pindah peran lewat tombol peran di header). Urutan: sesudah Guru, jadi akun
     Guru + Wakasek Hubin tetap masuk sebagai Guru sampai berganti peran.
   - Syarat di Appwrite: label `guru` (agar boleh MEMBACA koleksi). Sinkron label login memberi label itu otomatis
     (label-proktor.js). Lihat docs-HUBIN.md. */
(function(){
 if(typeof PERAN==='undefined'||typeof PERM==='undefined')return;
 PERAN.hubin='Wakasek Hubin';
 PERM.hubin=['nilai'];
 URUT=URUT.filter(function(r){return r!=='hubin'});
 var g=URUT.indexOf('guru');URUT.splice(g<0?URUT.length:g+1,0,'hubin');
})();
