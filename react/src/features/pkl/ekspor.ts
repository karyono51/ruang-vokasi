// Isi tabel ekspor PKL: satu sumber untuk Excel (x) dan PDF (p). Dibangun ke js/pkl-inti.js.
// Tanpa DOM dan data global: semua pembacaan data datang dari lingkungan yang disediakan js/pkl-io.js.

export type Sel = string | number;
type Kolom = { cellWidth?: number; halign?: 'center' };
export type Pdf = { judul: string; file: string; land: boolean; head: string[]; body: Sel[][]; cols: Record<number, Kolom>; ttd: string[]; fs?: number; cat?: string };
export type Tabel = { tab: string; n: number; saring: string; x: [string, Sel[][], number[]][]; p: Pdf | null; file?: string[] };

/** Baris data PKL. Isinya berbeda per tab; kolom yang dibaca ekspor didaftar di sini. */
export type Baris = {
  id: string; sid: string; tempatId: string; guruId?: string; guruNama?: string; nama: string; kelas: string; status: string; tanggal: string;
  jam?: string; uji?: boolean; tipe: string; lokasi: string; jarak?: number | null; foto?: string; fotoAda?: boolean; cat: string; catGuru?: string; catInstr?: string;
  bidang?: string; alamat?: string; kota?: string; instruktur?: string; instrTelp?: string; kuota?: number; pksSelesai?: string;
  mulai?: string; selesai?: string; unit?: string; uraian?: string; verif?: string; diberi?: string; kendala?: string;
  mode?: string; temuan?: string; tindak?: string; tp1?: Sel; tp2?: Sel; tp3?: Sel; tp4?: Sel;
  // baris Absensi dan Rekap
  g: { stub?: boolean; tempatId: string }; d: string; nis: string; masuk: string; pulang: string;
  r: Hadir; jurnal: number; cek: number; nilai: number | null; guru: string;
};
type Hadir = { hadir: number; izin: number; sakit: number; alpa: number; luar: number };
type Akun = { nama: string };

export interface Lingkungan {
  ft: string;
  pkoList(tab: string): Baris[];
  pkoSaringTeks(tab: string): string;
  pkoKode(): string;
  pkToday(): string;
  pkTP(): string[];
  pkTgl(t?: string): string;
  pkTglHari(t: string): string;
  pkUser(id: string): Akun | null | undefined;
  pkoNis(u: Akun): string;
  pkNm(x: Baris): string;
  pkKl(x: Baris): string;
  pkTempatNama(id?: string | null): string;
  pkoKota(id: string): string;
  pkoGuruNama(g: Baris): string;
  pkoStatusTeks(s: string): string;
  pkTerisi(id: string, kecuali: string): number;
  pkPksStatus(t: Baris): string[];
  pkKunjunganAkhir(id: string): { tanggal: string } | null | undefined;
  pkSaring(tab: string, daftar: Baris[]): { list: Baris[] };
  pkListSaya(jenis: string): Baris[];
  pkSelisihMnt(a: Baris): number | null;
  pkTugasSiswa(sid: string): Baris | null | undefined;
  pkNilaiAkhir(n: Baris): number | null;
  pkPredikat(v: number | null): string;
  pkRekap(sid: string): Hadir;
  pkoCekItem(sid: string, kunci: string): boolean;
  PK_TIPE: Record<string, string>;
  PK_CEK: string[][];
  PKO_PENDEK: string[];
}

export function tabelEkspor(E: Lingkungan, tab: string): Tabel {
 const { pkoList, pkoSaringTeks, pkoKode, pkToday, pkTP, pkTgl, pkTglHari, pkUser, pkoNis, pkNm, pkKl, pkTempatNama, pkoKota, pkoGuruNama, pkoStatusTeks, pkTerisi, pkPksStatus, pkKunjunganAkhir, pkSaring, pkListSaya, pkSelisihMnt, pkTugasSiswa, pkNilaiAkhir, pkPredikat, pkRekap, pkoCekItem, PK_TIPE, PK_CEK, PKO_PENDEK } = E;
 const L = pkoList(tab), tp = pkTP(), kd = pkoKode(), tg = pkToday();
 const T: Tabel = { tab, n: L.length, saring: pkoSaringTeks(tab), x: [], p: null };
 const S = (nm: string, head: Sel[], body: Sel[][], w: number[]) => {T.x.push([nm,[head].concat(body),w])};
 if(tab==='tempat'){
  T.p={judul:'DAFTAR TEMPAT PRAKTIK KERJA LAPANGAN',file:'Tempat-PKL-'+kd+'-'+tg,land:true,head:['No','Nama dunia kerja','Bidang','Alamat','Instruktur / kontak','Kuota','Perjanjian (PKS)','Monitoring terakhir'],
   body:L.map(function(t,i){const k=pkKunjunganAkhir(t.id),ps=pkPksStatus(t);return [i+1,t.nama,t.bidang||'-',[t.alamat,t.kota].filter(Boolean).join(', ')||'-',(t.instruktur||'-')+(t.instrTelp?' ('+t.instrTelp+')':''),pkTerisi(t.id,'')+(t.kuota?'/'+t.kuota:''),ps[1]+(t.pksSelesai?' s.d. '+pkTgl(t.pksSelesai):''),k?pkTgl(k.tanggal):'Belum pernah']}),
   cols:{0:{cellWidth:9,halign:'center'},5:{cellWidth:16,halign:'center'}},ttd:['Koordinator PKL','Kepala Sekolah']};
 }else if(tab==='tugas'){
  S('Penempatan',['Nama siswa','NIS/Username','Kelas','Tempat PKL','Kota tempat','Guru pembimbing','Instruktur','Mulai','Selesai','Status'],L.map(function(g){const u=pkUser(g.sid);return [pkNm(g),u?pkoNis(u):'',pkKl(g),pkTempatNama(g.tempatId),pkoKota(g.tempatId),pkoGuruNama(g),g.instruktur||'',g.mulai||'',g.selesai||'',pkoStatusTeks(g.status)]}),[28,16,10,30,16,24,22,12,12,12]);
  T.p={judul:'DAFTAR PENEMPATAN SISWA PRAKTIK KERJA LAPANGAN',file:'Penempatan-PKL-'+kd+'-'+tg,land:true,head:['No','Siswa','Kelas','Tempat PKL','Guru pembimbing','Instruktur','Periode','Status'],
   body:L.map(function(g,i){return [i+1,pkNm(g),pkKl(g),pkTempatNama(g.tempatId),pkoGuruNama(g)||'-',g.instruktur||'-',pkTgl(g.mulai)+' s.d. '+pkTgl(g.selesai),pkoStatusTeks(g.status)]}),cols:{0:{cellWidth:9,halign:'center'},2:{cellWidth:16}},ttd:['Koordinator PKL','Kepala Sekolah']};
 }else if(tab==='absen'){
  const d=E.ft||tg;
  S('Absensi '+d,['No','NIS','Nama Lengkap','Kelas','Tanggal','Tempat PKL','Masuk','Pulang','Status','Lokasi masuk','Keterangan'],L.map(function(r,i){return [i+1,r.nis,r.nama,r.kelas,r.d,r.g.stub?'':pkTempatNama(r.g.tempatId),r.masuk,r.pulang,r.status,r.lokasi,r.cat]}),[5,14,28,10,12,30,8,8,12,22,36]);
  const raw=pkSaring('absen',pkListSaya('absen').filter(function(x){return x.tanggal===d&&!x.uji}).sort(function(a,b){return String(a.jam).localeCompare(String(b.jam))})).list;
  S('Catatan absen',['Tanggal','Jam','Siswa','Kelas','Jenis','Tempat PKL','Lokasi','Jarak (m)','Selfie','Catatan','Selisih jam server (mnt)'],raw.map(function(a){const m=pkSelisihMnt(a);return [a.tanggal,a.jam||'',a.nama||pkNm(a),a.kelas||pkKl(a),PK_TIPE[a.tipe]||a.tipe,pkTempatNama(a.tempatId),a.lokasi==='ya'?'Di lokasi':a.lokasi==='tidak'?'Di luar lokasi':'Tidak diketahui',a.jarak==null?'':a.jarak,(a.foto||a.fotoAda)?'Ada':'Tidak',a.cat||'',m===null?'':m]}),[12,8,28,10,10,30,16,10,8,36,14]);
  T.p={judul:'DAFTAR HADIR PESERTA DIDIK PKL - '+pkTglHari(d).toUpperCase(),file:'Daftar-Hadir-PKL-'+kd+'-'+d,land:true,head:['No','NIS','Nama Lengkap','Kelas','Tempat PKL','Masuk','Pulang','Status','Lokasi masuk','Keterangan'],
   body:L.map(function(r,i){return [i+1,r.nis||'-',r.nama,r.kelas,r.g.stub?'-':pkTempatNama(r.g.tempatId),r.masuk||'-',r.pulang||'-',r.status,r.lokasi||'-',r.cat||'']}),cols:{0:{cellWidth:9,halign:'center'},1:{cellWidth:24,halign:'center'},3:{cellWidth:14,halign:'center'},5:{cellWidth:14,halign:'center'},6:{cellWidth:14,halign:'center'}},ttd:['Guru Pembimbing','Koordinator PKL']};
  T.file=['absensi-pkl-'+kd+'-'+d];
 }else if(tab==='jurnal'){
  S('Jurnal',['Tanggal','Siswa','Kelas','Tempat PKL','Unit kerja','Uraian kegiatan','Catatan','Diketahui oleh','Diberi catatan oleh','Kendala/pertanyaan siswa'],L.map(function(j){const t=pkTugasSiswa(j.sid);return [j.tanggal,j.nama||pkNm(j),j.kelas||pkKl(j),pkTempatNama(j.tempatId||(t&&t.tempatId)),j.unit||'',j.uraian||'',j.cat||'',{instruktur:'Instruktur',guru:'Guru pembimbing',keduanya:'Instruktur dan guru'}[j.verif as string]||'',j.diberi||'',j.kendala||'']}),[12,28,10,30,24,60,40,20,22,44]);
 }else if(tab==='kunjungan'){
  S('Monitoring',['Tanggal','Tempat PKL','Kota tempat','Guru pembimbing','Cara','Temuan','Tindak lanjut'],L.map(function(k){const gu=k.guruId&&pkUser(k.guruId);return [k.tanggal,pkTempatNama(k.tempatId),pkoKota(k.tempatId),gu?gu.nama:(k.guruNama||''),k.mode==='daring'?'Daring':'Kunjungan langsung',k.temuan||'',k.tindak||'']}),[12,30,16,24,18,60,44]);
  T.p={judul:'LAPORAN MONITORING PRAKTIK KERJA LAPANGAN',file:'Monitoring-PKL-'+kd+'-'+tg,land:true,head:['No','Tanggal','Tempat PKL','Guru pembimbing','Cara','Temuan','Tindak lanjut'],
   body:L.map(function(k,i){const gu=k.guruId&&pkUser(k.guruId);return [i+1,pkTgl(k.tanggal),pkTempatNama(k.tempatId),gu?gu.nama:(k.guruNama||'-'),k.mode==='daring'?'Daring':'Langsung',k.temuan||'-',k.tindak||'-']}),cols:{0:{cellWidth:9,halign:'center'},1:{cellWidth:28}},ttd:['Guru Pembimbing','Koordinator PKL']};
 }else if(tab==='nilai'){
  S('Nilai',(['Nama siswa','NIS/Username','Kelas','Tempat PKL'] as Sel[]).concat([1,2,3,4].map(function(i){return 'TP'+i+' '+tp[i-1]}),['Nilai akhir','Predikat','Catatan guru','Catatan instruktur']),L.map(function(n){const u=pkUser(n.sid),v=pkNilaiAkhir(n);return ([n.nama||pkNm(n),u?pkoNis(u):'',n.kelas||pkKl(n),pkTempatNama(n.tempatId)] as Sel[]).concat([1,2,3,4].map(function(i){const s=n[('tp' + i) as 'tp1'];return s===''||s==null?'':s}),[v==null?'':v,pkPredikat(v),n.catGuru||'',n.catInstr||''])}),[28,16,10,30,16,16,16,16,12,16,40,40]);
  T.p={judul:'REKAP NILAI PESERTA DIDIK MATA PELAJARAN PKL',file:'Rekap-Nilai-PKL-'+kd+'-'+tg,land:true,head:['No','Siswa','Kelas','Tempat PKL','TP1','TP2','TP3','TP4','Nilai akhir','Predikat','S','I','A'],
   body:L.map(function(n,i){const v=pkNilaiAkhir(n),r=pkRekap(n.sid);return [i+1,n.nama||pkNm(n),n.kelas||pkKl(n),pkTempatNama(n.tempatId)].concat([1,2,3,4].map(function(j){const s=n[('tp' + j) as 'tp1'];return s===''||s==null?'-':s}),[v==null?'-':v,pkPredikat(v)||'-',r.sakit,r.izin,r.alpa])}),
   cols:{0:{cellWidth:9,halign:'center'},4:{halign:'center'},5:{halign:'center'},6:{halign:'center'},7:{halign:'center'},8:{halign:'center'},10:{halign:'center'},11:{halign:'center'},12:{halign:'center'}},ttd:['Guru Pembimbing','Koordinator PKL'],cat:'S = sakit, I = izin, A = tanpa keterangan (hari).'};
 }else if(tab==='cek'){
  S('Kelengkapan',['Nama siswa','NIS/Username','Kelas','Tempat PKL'].concat(PKO_PENDEK,['Jumlah']),L.map(function(g){const u=pkUser(g.sid),n=PK_CEK.filter(function(x){return pkoCekItem(g.sid,x[0])}).length;return [pkNm(g),u?pkoNis(u):'',pkKl(g),pkTempatNama(g.tempatId)].concat(PK_CEK.map(function(x){return pkoCekItem(g.sid,x[0])?'Ya':'Belum'}),[n+'/'+PK_CEK.length])}),[28,16,10,30].concat(PKO_PENDEK.map(function(){return 14}),[9]));
  T.p={judul:'KELENGKAPAN DOKUMEN DAN TAHAPAN PKL',file:'Kelengkapan-PKL-'+kd+'-'+tg,land:true,head:['No','Siswa','Tempat PKL'].concat(PKO_PENDEK,['Jml']),
   body:L.map(function(g,i){const n=PK_CEK.filter(function(x){return pkoCekItem(g.sid,x[0])}).length;return [i+1,pkNm(g),pkTempatNama(g.tempatId)].concat(PK_CEK.map(function(x){return pkoCekItem(g.sid,x[0])?'v':'-'}),[n+'/'+PK_CEK.length])}),
   cols:(function(){const c: Record<number, Kolom> = {0:{cellWidth:8,halign:'center'}};for(let i=3;i<15;i++)c[i]={halign:'center',cellWidth:i===14?12:15};return c})(),fs:7,ttd:['Koordinator PKL','Kepala Sekolah'],cat:'v = sudah terpenuhi, - = belum.'};
 }else if(tab==='rekap'){
  S('Rekap',['No','NIS','Nama Lengkap','Kelas','Tempat PKL','Hadir','Izin','Sakit','Tanpa keterangan','Masuk di luar lokasi','Jurnal','Kelengkapan','Nilai akhir','Guru pembimbing'],L.map(function(x,i){return [i+1,x.nis,x.nama,x.kelas,x.g.stub?'':pkTempatNama(x.g.tempatId),x.r.hadir,x.r.izin,x.r.sakit,x.r.alpa,x.r.luar,x.jurnal,x.cek+'/'+PK_CEK.length,x.nilai==null?'':x.nilai,x.guru]}),[5,14,28,10,30,8,8,8,12,14,8,12,10,24]);
  T.p={judul:'REKAP KEHADIRAN DAN NILAI PESERTA DIDIK PKL',file:'Rekap-PKL-'+kd+'-'+tg,land:true,head:['No','NIS','Nama Lengkap','Kelas','Tempat PKL','Hadir','Izin','Sakit','T.ket','Luar lokasi','Jurnal','Kelengkapan','Nilai'],
   body:L.map(function(x,i){return [i+1,x.nis||'-',x.nama,x.kelas,x.g.stub?'-':pkTempatNama(x.g.tempatId),x.r.hadir,x.r.izin,x.r.sakit,x.r.alpa,x.r.luar,x.jurnal,x.cek+'/'+PK_CEK.length,x.nilai==null?'-':x.nilai]}),
   cols:{0:{cellWidth:9,halign:'center'},1:{cellWidth:24,halign:'center'},3:{halign:'center'},5:{halign:'center'},6:{halign:'center'},7:{halign:'center'},8:{halign:'center'},9:{halign:'center'},10:{halign:'center'},11:{halign:'center'},12:{halign:'center'}},ttd:['Guru Pembimbing','Koordinator PKL'],cat:'Tanpa keterangan (T.ket) = hari kerja tiap bengkel sejak mulai PKL sampai kemarin dikurangi hadir, izin, dan sakit (perkiraan).'};
 }
 return T;
}
