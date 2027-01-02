/* Sumber js/lkpd-siswa.js: tampilan tab Materi dan Evaluasi LKPD v2 (layar siswa). Skrip biasa tanpa import/export. Dibangun dengan: node skrip.mjs */
/* eslint-disable */
type Lk2Draf = Record<string, any>;
interface Lk2Modul {
  objectives: string[];
  theory: [string, string][];
  tools: string[];
  quiz: any[];
  v2: {
    umum?: boolean;
    gate: { qs: any[] };
    obs: {
      aspek: { id: string; n: string; b: number; stop?: boolean; ket?: string; d: Record<number, string> }[];
      panduan?: { k: string; lihat?: string; salah?: string }[];
      indikator: { t: string; bukti: string }[];
    };
    [lain: string]: any;
  };
  [lain: string]: any;
}
function lk2Materi(m: Lk2Modul, d: Lk2Draf): string {
 var V=m.v2,g=lk2Gate(m,d);
 return lk2Bn('tujuan','Tujuan pembelajaran','<ul class="plain">'+m.objectives.map(function(x){return '<li>'+lkEsc(x)+'</li>'}).join('')+'</ul>')+
  lk2Rencana(m)+
  lk2Bn('teori','Teori singkat',m.theory.map(function(x){return '<p><b>'+lkEsc(x[0])+'</b><br>'+lkEsc(x[1])+'</p>'+(typeof lkvMateriImg==='function'?lkvMateriImg(x):'')}).join(''))+
  lk2Bn('gate','Prasyarat masuk praktik','<p class="note">'+(g.auto?'Jawab semua soal. Penilaian mengikuti soal TKA: pilihan ganda benar bernilai 1; PG kompleks dan PG kategori bernilai sebagian sesuai pilihan yang tepat. Lembar Kerja terbuka bila nilai prasyarat minimal '+g.kkm+'.':'Jawab semua soal agar Lembar Kerja terbuka.')+'</p>'+
  V.gate.qs.map(function(x,i){if(lk2GPG(x))return lkqRender(x,LK2_GOFF+i,d).replace('<b>'+(LK2_GOFF+i+1)+'. ','<b>'+(i+1)+'. ');return '<label class="f">'+(i+1)+'. '+lkEsc(x.q)+'<textarea data-lk-field="gate'+i+'" rows="2">'+lkEsc(d['gate'+i]||'')+'</textarea></label>'}).join('')+
  '<p class="note">Terjawab '+g.n+' dari '+g.total+(g.auto?' · Nilai prasyarat <b class="mono">'+g.nilai+'</b> (KKM '+g.kkm+'): '+(g.lulus?'lulus, Lembar Kerja terbuka.':'belum lulus, Lembar Kerja masih terkunci.'):(g.ok?'. Lembar Kerja terbuka.':'.'))+'</p>',' id="lk2-gate"','Terjawab '+g.n+' dari '+g.total+(g.auto?' · nilai '+g.nilai+' (KKM '+g.kkm+')':''))+
  lk2Bn('alat','Alat dan bahan','<ul class="plain">'+m.tools.map(function(x){return '<li>'+lkEsc(x)+'</li>'}).join('')+'</ul>')+
  lk2K3(m,d);
}
function lk2EvalBuka(m: Lk2Modul): boolean {return isStaff()||LK.preview||!!LK2.cetak||lk2Status(m).lulus}
function lk2EvalSoal(m: Lk2Modul, d: Lk2Draf): string {
 if(lk2EvalBuka(m))return '<section class="card"><h2>'+(m.v2.umum?'Soal evaluasi':'Latihan membaca skala')+'</h2><p class="note">'+(m.v2.umum?'Jawab semua soal. Dinilai otomatis.':'Hitung dari soal, lalu isi angkanya. Dinilai otomatis dengan toleransi pembulatan kecil.')+'</p>'+lkqQuizHtml(m,d)+'</section>';
 var s=lk2Status(m);
 return '<section class="card"><h2>Evaluasi terkunci</h2><p>'+(!s.ada?'Kirim Lembar Kerja (Kirim LKPD) dulu. Evaluasi terbuka setelah guru memverifikasi praktikmu dengan nilai minimal '+s.kkm+'.':!s.verif?'Lembar Kerja sudah terkirim. Menunggu verifikasi dan penilaian guru. Evaluasi terbuka bila nilai praktik terverifikasi minimal '+s.kkm+'.':'Nilai praktik terverifikasimu '+s.praktik+', belum mencapai KKM '+s.kkm+'. Perbaiki praktik sesuai arahan guru, lalu kirim ulang Lembar Kerja.')+'</p></section>';
}
function lk2Eval(m: Lk2Modul, d: Lk2Draf): string {
 const ukk=typeof oblSiswaHtml==='function'?oblSiswaHtml(m):'';
 if(ukk)return lk2EvalSoal(m,d)+ukk;
 var O=m.v2.obs,nm=['','Kurang','Cukup','Baik','Sangat baik'],
  asp=O.aspek.map(function(a,i){
   var lv=[4,3,2,1].map(function(s){return '<li><b>Skor '+s+'</b> ('+nm[s]+'): '+lkEsc(a.d[s])+'</li>'}).join('');
   return lk2Det('a'+a.id,(i+1)+'. '+lkEsc(a.n),'Bobot '+a.b+'%'+(a.stop?' · aspek penghenti':''),(a.ket?'<p>'+lkEsc(a.ket)+'</p>':'')+'<ul class="plain">'+lv+'</ul>'+(a.stop?'<p class="note"><b>Penting:</b> skor 1 pada aspek ini menghentikan praktik dan keputusan menjadi Belum kompeten.</p>':''));
  }).join(''),
  pg=(O.panduan||[]).map(function(x,i){return lk2Det('g'+i,lkEsc(x.k),'',(x.lihat?'<p><b>Yang diamati:</b> '+lkEsc(x.lihat)+'</p>':'')+(x.salah?'<p><b>Kesalahan umum:</b> '+lkEsc(x.salah)+'</p>':''))}).join('');
 return lk2EvalSoal(m,d)+
  '<section class="card"><h2>Penilaian kinerja oleh guru</h2><p class="note">Guru menilai selama praktik (Pertemuan '+lk2PertPraktik(m.v2)+') dan menyaksikan langkah bertanda saksi guru. Tiap aspek diberi skor 1–4. Ketuk aspek untuk melihat poin yang dinilai dan arti tiap skor.</p>'+asp+
  '<p class="note"><b>Cara hitung:</b> nilai = jumlah dari (skor ÷ 4 × bobot), maksimum 100. Contoh: skor 3 pada Prosedur kerja (30%) memberi 3 ÷ 4 × 30 = 22,5.</p></section>'+
  '<section class="card"><h2>Syarat kompeten</h2><p class="note">Kompeten bila semua indikator di bawah tercapai, semua aspek sudah dinilai, dan skor Persiapan dan K3 bukan 1. Ketuntasan nilai mengikuti KKTP sekolah.</p><ul class="plain">'+O.indikator.map(function(x){return '<li><b>'+lkEsc(x.t)+'</b><br><small class="note">Bukti: '+lkEsc(x.bukti)+'</small></li>'}).join('')+'</ul></section>'+
  (pg?'<section class="card"><h2>Yang diamati dan kesalahan umum</h2><p class="note">Pelajari sebelum praktik agar kesalahan umum bisa dihindari.</p>'+pg+'</section>':'')+
  '<section class="card"><div class="note">Nilai otomatis di aplikasi hanya perkiraan awal dari kelengkapan pengisian. Nilai akhir ditentukan guru lewat Observasi LKPD Praktik v2 dan nilai guru yang diisi pada Detail pengumpulan (menggantikan nilai otomatis).</div></section>';
}
