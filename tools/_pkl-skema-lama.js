// salinan JS lama (v65)
function PF(k,l,t,x){return Object.assign({k:k,l:l,t:t||'text'},x||{})}
function pkSchema(k){
 var tp=pkTP(),
  S1=function(ctx){return {o:function(f){return pkOptSiswa(ctx,f)},jd:'Pilih siswa',cari:true,fb:'(siswa tidak ditemukan)'}},
  T1=function(ctx){return {o:function(f){return pkOptTempat(ctx,f)},jd:'Pilih tempat PKL',fb:'(tempat dihapus)'}},
  G1=function(){return {o:function(f){return pkOptGuru(f)},jd:'Pilih guru pembimbing',fb:'(guru tidak ditemukan)'}};
 return {
  koreksi:[PF('sid','Siswa','select',{r:1,o:pkOptKoreksi,jd:'Pilih siswa',cari:true}),PF('tanggal','Tanggal','date',{r:1}),PF('tipe','Catat sebagai','select',{r:1,o:PK_KOREKSI,jd:'Jenis koreksi'}),PF('cat','Alasan / keterangan','textarea',{r:1})],
  tempat:[PF('nama','Nama dunia kerja','text',{r:1}),PF('bidang','Bidang usaha / kompetensi yang dilatih'),PF('alamat','Alamat','textarea'),PF('kota','Kota/kabupaten'),
   PF('negeri','Lokasi','select',{o:PK_NEGERI,jd:'Lokasi tempat PKL'}),PF('telp','Telepon/WA kantor'),PF('pimpinan','Pimpinan/HRD'),PF('instruktur','Instruktur (pembimbing dunia kerja)'),
   PF('instrTelp','Kontak instruktur'),PF('kuota','Kuota siswa','number'),PF('jam','Jam kerja (siswa hanya shift pagi/siang)','text',{ph:'mis. 08.00-16.00'}),PF('hari','Hari kerja bengkel','select',{o:PK_HARI,jd:'Hari kerja'}),PF('libur','Tanggal libur bengkel (satu per baris: 2027-02-10, atau 2027-02-10 2027-02-12)','textarea'),
   PF('pks','No. perjanjian kerja sama (sekolah)'),PF('pksMitra','No. perjanjian kerja sama (dunia kerja)'),PF('pksMulai','Perjanjian berlaku mulai','date'),PF('pksSelesai','Perjanjian berlaku sampai','date'),
   PF('fasilitas','Fasilitas/insentif (transport, konsumsi, uang saku)','textarea'),PF('lat','Lintang lokasi (untuk cek lokasi absen)','text',{ph:'mis. -6.9175'}),PF('lng','Bujur lokasi','text',{ph:'mis. 107.6191'}),
   PF('radius','Radius lokasi absen (meter)','number',{ph:'200'}),PF('cat','Catatan','textarea')],
  tugas:[PF('sid','Siswa','select',Object.assign({r:1},S1('tugas'))),PF('tempatId','Tempat PKL','select',Object.assign({r:1},T1('tugas'))),PF('guruId','Guru pembimbing','select',G1('tugas')),PF('instruktur','Instruktur (kosongkan = ikut tempat)'),
   PF('mulai','Mulai PKL','date',{r:1}),PF('selesai','Selesai PKL','date',{r:1}),PF('status','Status','select',{o:PK_STATUS,jd:'Status penempatan'})],
  jurnal:[PF('tanggal','Tanggal','date',{r:1}),PF('unit','Unit kerja / pekerjaan','text',{r:1}),PF('uraian','Uraian kegiatan','textarea',{r:1}),PF('kendala','Kendala / pertanyaan untuk pembimbing (opsional)','textarea',{ph:'Tulis bila ada hambatan atau hal yang ingin ditanyakan'}),PF('foto','Foto kegiatan','foto')],
  info:[PF('untuk','Kepada','select',{r:1,o:function(){return pkbOptUntuk()},jd:'Kepada siapa',fb:'(penerima tidak ditemukan)'}),PF('judul','Judul pesan','text',{r:1,ph:'mis. Jadwal kunjungan pembimbing'}),PF('isi','Isi pesan','textarea',{r:1}),PF('prioritas','Prioritas','select',{o:[['biasa','Biasa'],['penting','Penting']],jd:'Prioritas'})],
  jurnalcat:[PF('cat','Catatan instruktur / pembimbing','textarea'),PF('verif','Diketahui oleh','select',{o:PK_VERIF,jd:'Diketahui oleh'})],
  kunjungan:[PF('tanggal','Tanggal','date',{r:1}),PF('tempatId','Tempat PKL','select',Object.assign({r:1},T1('kunjungan'))),PF('guruId','Guru pembimbing','select',G1('kunjungan')),
   PF('mode','Cara','select',{o:PK_MODE,jd:'Cara monitoring'}),PF('temuan','Temuan (penempatan, kesesuaian pekerjaan, kondisi siswa)','textarea'),PF('tindak','Tindak lanjut','textarea')],
  nilai:[PF('sid','Siswa','select',Object.assign({r:1},S1('nilai'))),PF('tp1','TP 1 · '+tp[0],'number',{ph:'0-100'}),PF('tp2','TP 2 · '+tp[1],'number',{ph:'0-100'}),PF('tp3','TP 3 · '+tp[2],'number',{ph:'0-100'}),PF('tp4','TP 4 · '+tp[3],'number',{ph:'0-100'}),
   PF('catGuru','Catatan guru pembimbing','textarea'),PF('catInstr','Catatan instruktur dunia kerja','textarea')]
 }[k]||[];
}
