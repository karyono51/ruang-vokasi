/** Daftar kolom tiap formulir PKL. Sumber pilihan (siswa, tempat, guru) dikirim dari js/pkl.js. */
type F = object;
type Sumber = (f: F) => unknown;
export type Sambungan = {
  tp: string[]; optSiswa: (ctx: string, f: F) => unknown; optTempat: (ctx: string, f: F) => unknown; optGuru: Sumber;
  optKoreksi: unknown; optUntuk: () => unknown;
  koreksi: unknown; negeri: unknown; hari: unknown; status: unknown; mode: unknown; verif: unknown;
};

const PF = (k: string, l: string, t = 'text', x: object = {}) => ({ k, l, t, ...x });

export function skemaFormulir(k: string, a: Sambungan) {
  const tp = a.tp;
  const S1 = (ctx: string) => ({ o: (f: F) => a.optSiswa(ctx, f), jd: 'Pilih siswa', cari: true, fb: '(siswa tidak ditemukan)' });
  const T1 = (ctx: string) => ({ o: (f: F) => a.optTempat(ctx, f), jd: 'Pilih tempat PKL', fb: '(tempat dihapus)' });
  const G1 = () => ({ o: (f: F) => a.optGuru(f), jd: 'Pilih guru pembimbing', fb: '(guru tidak ditemukan)' });
  const semua: Record<string, ReturnType<typeof PF>[]> = {
  koreksi:[PF('sid','Siswa','select',{r:1,o:a.optKoreksi,jd:'Pilih siswa',cari:true}),PF('tanggal','Tanggal','date',{r:1}),PF('tipe','Catat sebagai','select',{r:1,o:a.koreksi,jd:'Jenis koreksi'}),PF('cat','Alasan / keterangan','textarea',{r:1})],
  tempat:[PF('nama','Nama dunia kerja','text',{r:1}),PF('bidang','Bidang usaha / kompetensi yang dilatih'),PF('alamat','Alamat','textarea'),PF('kota','Kota/kabupaten'),
   PF('negeri','Lokasi','select',{o:a.negeri,jd:'Lokasi tempat PKL'}),PF('telp','Telepon/WA kantor'),PF('pimpinan','Pimpinan/HRD'),PF('instruktur','Instruktur (pembimbing dunia kerja)'),
   PF('instrTelp','Kontak instruktur'),PF('kuota','Kuota siswa','number'),PF('jam','Jam kerja (siswa hanya shift pagi/siang)','text',{ph:'mis. 08.00-16.00'}),PF('hari','Hari kerja bengkel','select',{o:a.hari,jd:'Hari kerja'}),PF('libur','Tanggal libur bengkel (satu per baris: 2027-02-10, atau 2027-02-10 2027-02-12)','textarea'),
   PF('pks','No. perjanjian kerja sama (sekolah)'),PF('pksMitra','No. perjanjian kerja sama (dunia kerja)'),PF('pksMulai','Perjanjian berlaku mulai','date'),PF('pksSelesai','Perjanjian berlaku sampai','date'),
   PF('fasilitas','Fasilitas/insentif (transport, konsumsi, uang saku)','textarea'),PF('lat','Lintang lokasi (untuk cek lokasi absen)','text',{ph:'mis. -6.9175'}),PF('lng','Bujur lokasi','text',{ph:'mis. 107.6191'}),
   PF('radius','Radius lokasi absen (meter)','number',{ph:'200'}),PF('cat','Catatan','textarea')],
  tugas:[PF('sid','Siswa','select',{r:1,...S1('tugas')}),PF('tempatId','Tempat PKL','select',{r:1,...T1('tugas')}),PF('guruId','Guru pembimbing','select',G1()),PF('instruktur','Instruktur (kosongkan = ikut tempat)'),
   PF('mulai','Mulai PKL','date',{r:1}),PF('selesai','Selesai PKL','date',{r:1}),PF('status','Status','select',{o:a.status,jd:'Status penempatan'})],
  jurnal:[PF('tanggal','Tanggal','date',{r:1}),PF('unit','Unit kerja / pekerjaan','text',{r:1}),PF('uraian','Uraian kegiatan','textarea',{r:1}),PF('kendala','Kendala / pertanyaan untuk pembimbing (opsional)','textarea',{ph:'Tulis bila ada hambatan atau hal yang ingin ditanyakan'}),PF('foto','Foto kegiatan','foto')],
  info:[PF('untuk','Kepada','select',{r:1,o:function(){return a.optUntuk()},jd:'Kepada siapa',fb:'(penerima tidak ditemukan)'}),PF('judul','Judul pesan','text',{r:1,ph:'mis. Jadwal kunjungan pembimbing'}),PF('isi','Isi pesan','textarea',{r:1}),PF('prioritas','Prioritas','select',{o:[['biasa','Biasa'],['penting','Penting']],jd:'Prioritas'})],
  jurnalcat:[PF('cat','Catatan instruktur / pembimbing','textarea'),PF('verif','Diketahui oleh','select',{o:a.verif,jd:'Diketahui oleh'})],
  kunjungan:[PF('tanggal','Tanggal','date',{r:1}),PF('tempatId','Tempat PKL','select',{r:1,...T1('kunjungan')}),PF('guruId','Guru pembimbing','select',G1()),
   PF('mode','Cara','select',{o:a.mode,jd:'Cara monitoring'}),PF('temuan','Temuan (penempatan, kesesuaian pekerjaan, kondisi siswa)','textarea'),PF('tindak','Tindak lanjut','textarea')],
  nilai:[PF('sid','Siswa','select',{r:1,...S1('nilai')}),PF('tp1','TP 1 · '+tp[0],'number',{ph:'0-100'}),PF('tp2','TP 2 · '+tp[1],'number',{ph:'0-100'}),PF('tp3','TP 3 · '+tp[2],'number',{ph:'0-100'}),PF('tp4','TP 4 · '+tp[3],'number',{ph:'0-100'}),
   PF('catGuru','Catatan guru pembimbing','textarea'),PF('catInstr','Catatan instruktur dunia kerja','textarea')]
  };
  return semua[k] || [];
}
