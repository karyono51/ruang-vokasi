/* pkl-pdf.js: cetak PDF daftar PKL per tab (jsPDF + autoTable, kop sekolah dan footer sama dengan Lampiran 2 dan 5 di pkl.js).
   Isi tabel diambil dari pkoTabel (pkl-io.js), jadi yang tercetak = yang tampil di tab sesuai saringan, dan selaras dengan Excel.
   Tab: Tempat, Penempatan, Absensi (daftar hadir per tanggal terpilih), Jurnal (banyak siswa, satu siswa per halaman),
   Monitoring, Nilai (rekap), Kelengkapan (matriks), Rekap. Cetak per siswa (Nilai Lampiran 5, Jurnal Lampiran 2) tetap di pkl.js.
   Kepala Sekolah dan Guru/Admin boleh mencetak; siswa tidak melihat tombolnya.    Logikanya di react/src/features/pkl/pdf.ts; berkas ini hanya menyambungkan.*/
function pkpCetak(tab){
 PklInti.cetakPdf({staf:function(){return typeof isStaff!=='function'||isStaff()},siap:function(){return pkPdfSiap()},toast:function(s){toast(s)},
  tabel:function(t){return pkoTabel(t)},doc:function(o){return new window.jspdf.jsPDF(o)},kop:function(d,j){pkKop(d,j)},ascii:function(s){return pkAscii(s)},
  gayaKepala:function(){return PK_TH},ttd:function(d,y,a,b){pkTtd(d,y,a,b)},kaki:function(d){pkPdfFoot(d)},jurnal:function(){return pkoList('jurnal')},
  pengguna:function(s){return pkUser(s)},saringTeks:function(t){return pkoSaringTeks(t)},halaman:function(d,s){pkPdfJurnalHal(d,s)},kode:function(){return pkoKode()},hariIni:function(){return pkToday()}},tab);
}
