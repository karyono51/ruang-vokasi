/* pkl-io.js: ekspor Excel di semua tab daftar PKL, serta template dan impor Excel untuk Penempatan, Monitoring, Nilai, dan Kelengkapan.
   (Tempat PKL ada di pkl-xls.js. Cetak PDF ada di pkl-pdf.js, memakai tabel dari pkoTabel di berkas ini.)
   Ekspor mengikuti saringan yang sedang aktif di tab (yang tampil = yang diekspor). Absensi diekspor per tanggal yang dipilih.
   Absensi dan Jurnal sengaja tanpa impor: keduanya dibuat siswa dengan selfie, jam perangkat, dan GPS sebagai bukti.
   Aturan impor (semua jenis):
   - Judul kolom dikenali tanpa memandang huruf besar/kecil dan tanda baca, jadi berkas hasil ekspor bisa diedit lalu diimpor kembali.
   - Siswa dikenali dari NIS/Username (angka dengan atau tanpa titik dan nol di depan) atau, bila kosong, dari nama (plus Kelas bila kembar).
   - Tempat dikenali dari Nama + Kota; guru dari nama akun guru. Yang tidak dikenali ditolak per baris, baris lain tetap jalan.
   - Sel kosong tidak menghapus isi yang sudah ada. Baris yang tidak berubah dilewati. Baris bertanda (CONTOH) dilewati.
   - Pratinjau (baru, diperbarui, tidak berubah, ditolak) tampil dulu; data tersimpan setelah Terapkan, lewat pkPut seperti formulir.
   Bergantung pada pkl.js, pkl-xls.js (pkxHdr, pkxNorm, pkxKosong, pkxTeks, pkxAngka, pkxTgl), dan export.js (needX). */
var PKO={busy:false,spec:{}};
var PKO_PENDEK=['Pembekalan','Naskah PKS','Jaminan K3','Persetujuan ortu','Program TP-ATP','Penyerahan','Orientasi','Laporan','Presentasi','Asesmen instruktur','Sertifikat'];
var PKO_NAMA={tempat:'tempat-pkl',tugas:'penempatan-pkl',absen:'absensi-pkl',jurnal:'jurnal-pkl',kunjungan:'monitoring-pkl',nilai:'nilai-pkl',cek:'kelengkapan-pkl',rekap:'rekap-pkl'};
var PKO_AKSI={tugas:['xls','tpl','imp','pdf'],absen:['xls','pdf'],jurnal:['xls','pdf'],kunjungan:['xls','tpl','imp','pdf'],nilai:['xls','tpl','imp','pdf'],cek:['xls','tpl','imp','pdf'],rekap:['xls','pdf'],tempat:['pdf']};
var PKO_PDFLABEL={tugas:'Cetak PDF',absen:'Cetak PDF harian',jurnal:'PDF jurnal',kunjungan:'Cetak PDF',nilai:'PDF rekap nilai',cek:'Cetak PDF',rekap:'Cetak PDF',tempat:'Cetak PDF'};

/* ---------- Pembantu umum ---------- */
function pkoNis(u){return (typeof akNis==='function'&&akNis(u))||(u&&u.username)||''}
/* NIS dibandingkan sebagai angka tanpa titik/spasi dan tanpa nol di depan (Excel sering menghapus nol di depan); selain angka dibandingkan sebagai teks */
function pkoNo(s){var t=String(s==null?'':s).trim(),d=t.replace(/[.\s-]/g,'');return /^\d+$/.test(d)?d.replace(/^0+/,''):pkxNorm(t)}
function pkoGuruNama(g){var u=g.guruId&&pkUser(g.guruId);return u?u.nama:(g.guruNama||'')}
function pkoKota(tid){var t=pkById('tempat',tid);return t&&t.kota||''}
function pkoUrutTN(a,b){return pkTempatNama(a.tempatId).localeCompare(pkTempatNama(b.tempatId),'id')||pkNm(a).localeCompare(pkNm(b),'id')}
function pkoAsc(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))||(a.ts||0)-(b.ts||0)}
function pkoStatusTeks(s){return {aktif:'Aktif',selesai:'Selesai',dibatalkan:'Dibatalkan'}[s||'aktif']||String(s)}
function pkoPeserta(u){return typeof pkPeserta==='function'?pkPeserta(u):true}
function pkoKepsek(){return typeof isLihat==='function'&&isLihat()}
function pkoTulis(sheets,nama){
 var bk=XLSX.utils.book_new();
 sheets.forEach(function(s){var ws=XLSX.utils.aoa_to_sheet(s[1]);ws['!cols']=(s[2]||[]).map(function(w){return {wch:w}});XLSX.utils.book_append_sheet(bk,ws,s[0])});
 XLSX.writeFile(bk,nama);
}
function pkoKode(){return (typeof schKode==='function'&&schKode()||'semua').toLowerCase()}

/* ---------- Daftar yang tampil (mengikuti saringan tab) ---------- */
function pkoAbsenHari(){
 var d=PK.ft||pkToday(),F=PK.flt.absen||{},A=pkListSaya('absen').filter(function(x){return x.tanggal===d&&!x.uji}),akt={},sS=pkSidSaya(),R0=pkRosterSiswa().filter(function(u){return !sS||sS[u.id]});
 pkListSaya('tugas').filter(function(g){return g.status==='aktif'}).forEach(function(g){akt[g.sid]=g});
 /* seluruh siswa kelas (termasuk yang belum ditempatkan atau belum absen), tanpa akun contoh "Siswa", urut NIS */
 var G=R0.map(function(u){return akt[u.id]||{sid:u.id,nama:u.nama,kelas:u.kelas,sekolah:u.sekolah||'',tempatId:'',status:'',stub:true}});
 Object.keys(akt).forEach(function(k){if(!R0.some(function(u){return u.id===k})&&akunTampilNama(pkNm(akt[k])))G.push(akt[k])});
 return PklInti.absenHarian({kelas:pkKl,nama:pkNm,nis:function(sid){return pkNisSiswa(pkUser(sid))},
  sudahSelesai:function(sid){return pkList('tugas').some(function(x){return x.sid===sid&&x.status==='selesai'})},
  masukKerja:function(tgl,tid){return pkMasukKerja(tgl,pkHariTempat(tid))}},G,A,F,d).sort(pkBandingNis);
}
/* daftar untuk PDF dan Excel: akun contoh tidak pernah ikut diunduh, walaupun saklar tampilkan menyala */
function pkoList(tab){
 var L=pkoListSemua(tab);
 if(tab==='tempat'||tab==='kunjungan'||typeof akunContohByNama!=='function')return L;
 return L.filter(function(x){return !akunContohByNama(x.g?x.g.nama:x.nama)});
}
function pkoListSemua(tab){
 if(tab==='tempat')return pkSaring('tempat',pkListSaya('tempat').sort(pkUrutNama)).list;
 if(tab==='tugas')return pkSaring('tugas',pkListSaya('tugas').sort(pkoUrutTN)).list;
 if(tab==='jurnal')return pkSaring('jurnal',pkListSaya('jurnal').sort(pkoAsc)).list;
 if(tab==='kunjungan')return pkSaring('kunjungan',pkListSaya('kunjungan').sort(pkoAsc)).list;
 if(tab==='nilai')return pkSaring('nilai',pkListSaya('nilai').sort(pkUrutNama)).list;
 if(tab==='cek')return pkSaring('cek',pkListSaya('tugas').filter(function(x){return x.status!=='dibatalkan'}).sort(function(a,b){return pkNm(a).localeCompare(pkNm(b),'id')})).list;
 if(tab==='rekap')return pkSaring('rekap',pkRekapBaris(),function(x){return x.g}).list;
 if(tab==='absen')return pkoAbsenHari();
 return [];
}
/* Teks saringan aktif untuk keterangan di PDF dan Excel */
function pkoSaringTeks(tab){
 var F=PK.flt[tab]||{},out=[];
 (PK_SARING[tab]||[]).forEach(function(a){
  var v=F[a];if(!v)return;
  var l=PK_TETAP[a]?PK_TETAP[a][v]:a==='tempat'?pkTempatNama(v):(a==='guru'||a==='siswa')?((pkUser(v)||{}).nama||v):v;
  out.push((PK_SL[a]?PK_SL[a][0]:a)+': '+l);
 });
 return out.join('; ');
}

/* ---------- Tabel per tab: satu sumber untuk Excel (x) dan PDF (p) ----------
   x = lembar Excel [[nama,aoa,lebar]]; p = tabel PDF {judul,file,land,head,body,cols,ttd}; n = jumlah baris data. */
function pkoCekItem(sid,key){var c=pkCekOf(sid);return !!(c&&c.items&&c.items[key])}
/* Isi tabel ada di react/src/features/pkl/ekspor.ts (dibangun ke js/pkl-inti.js); di sini hanya menyediakan lingkungannya. */
function pkoEnv(){
 return {ft:PK.ft,pkoList:pkoList,pkoSaringTeks:pkoSaringTeks,pkoKode:pkoKode,pkToday:pkToday,pkTP:pkTP,pkTgl:pkTgl,pkTglHari:pkTglHari,pkUser:pkUser,pkoNis:pkoNis,pkNm:pkNm,pkKl:pkKl,
  pkTempatNama:pkTempatNama,pkoKota:pkoKota,pkoGuruNama:pkoGuruNama,pkoStatusTeks:pkoStatusTeks,pkTerisi:pkTerisi,pkPksStatus:pkPksStatus,pkKunjunganAkhir:pkKunjunganAkhir,pkSaring:pkSaring,
  pkListSaya:pkListSaya,pkSelisihMnt:pkSelisihMnt,pkTugasSiswa:pkTugasSiswa,pkNilaiAkhir:pkNilaiAkhir,pkPredikat:pkPredikat,pkRekap:pkRekap,pkoCekItem:pkoCekItem,PK_TIPE:PK_TIPE,PK_CEK:PK_CEK,PKO_PENDEK:PKO_PENDEK};
}
function pkoTabel(tab){return PklInti.tabelEkspor(pkoEnv(),tab)}
function pkoEkspor(tab){
 if(!needX())return;
 var T=pkoTabel(tab);
 if(!T.x.length)return;
 if(!T.n&&tab!=='absen'){toast('Belum ada data untuk diekspor'+(T.saring?' (cek saringan yang aktif)':'')+'.');return}
 if(tab==='absen'&&!T.n&&T.x[1][1].length<2){toast('Belum ada data absensi pada tanggal ini.');return}
 var d=tab==='absen'?(PK.ft||pkToday()):pkToday();
 pkoTulis(T.x,PKO_NAMA[tab]+'-'+pkoKode()+'-'+d+'.xlsx');
}

/* ---------- Spesifikasi impor ---------- */
function pkoCekKolom(){return PK_CEK.map(function(x,i){return [x[0],PKO_PENDEK[i]||x[1],[x[1],x[0]]]})}
function pkoSpec(tab){
 if(PKO.spec[tab])return PKO.spec[tab];
 var sp={
  tugas:{dk:'tugas',judul:'Penempatan',sheet:'Penempatan',satuan:'penempatan',tpl:'Template_Impor_Penempatan_PKL.xlsx',wajib:['tempat'],
   kol:[['nama','Nama siswa',['siswa','namasiswa','nama']],['nis','NIS/Username',['nis','nisn','username']],['kelas','Kelas',[]],['tempat','Tempat PKL',['tempat','duniakerja','namaduniakerja']],['kota','Kota tempat',['kota','kotakabupaten']],['guru','Guru pembimbing',['guru','pembimbing']],['instruktur','Instruktur',['pembimbingduniakerja']],['mulai','Mulai',['mulaipkl','tanggalmulai']],['selesai','Selesai',['selesaipkl','tanggalselesai']],['status','Status',[]]],
   id:['kelas','kota'],parse:function(rows){return pkoParseTugas(rows)}},
  kunjungan:{dk:'kunjungan',judul:'Monitoring',sheet:'Monitoring',satuan:'monitoring',tpl:'Template_Impor_Monitoring_PKL.xlsx',wajib:['tempat'],
   kol:[['tanggal','Tanggal',['tanggalmonitoring','tanggalkunjungan']],['tempat','Tempat PKL',['tempat','duniakerja','namaduniakerja']],['kota','Kota tempat',['kota','kotakabupaten']],['guru','Guru pembimbing',['guru','pembimbing']],['mode','Cara',['carakunjungan','caramonitoring']],['temuan','Temuan',[]],['tindak','Tindak lanjut',['tindaklanjut']]],
   id:['kota'],parse:function(rows){return pkoParseKunjungan(rows)}},
  nilai:{dk:'nilai',judul:'Nilai',sheet:'Nilai',satuan:'nilai',tpl:'Template_Impor_Nilai_PKL.xlsx',wajib:['nama','nis'],
   kol:[['nama','Nama siswa',['siswa','namasiswa','nama']],['nis','NIS/Username',['nis','nisn','username']],['kelas','Kelas',[]],['tempat','Tempat PKL',['tempat']],['catGuru','Catatan guru',['catatanguru','catatanpembimbing']],['catInstr','Catatan instruktur',['catataninstruktur','catatanduniakerja']]],
   res:function(hn){var m=hn.match(/^tp([1-4])/);return m?'tp'+m[1]:''},id:['nama','nis','kelas','tempat'],data:['tp1','tp2','tp3','tp4','catGuru','catInstr'],parse:function(rows){return pkoParseNilai(rows)}},
  cek:{dk:'cek',judul:'Kelengkapan',sheet:'Kelengkapan',satuan:'siswa',tpl:'Template_Impor_Kelengkapan_PKL.xlsx',wajib:['nama','nis'],
   kol:[['nama','Nama siswa',['siswa','namasiswa','nama']],['nis','NIS/Username',['nis','nisn','username']],['kelas','Kelas',[]],['tempat','Tempat PKL',['tempat']]].concat(pkoCekKolom()),
   id:['nama','nis','kelas','tempat'],data:PK_CEK.map(function(x){return x[0]}),parse:function(rows){return pkoParseCek(rows)}}
 }[tab];
 if(!sp)return null;
 sp.tab=tab;sp.map=PklInti.berkas.petaKolom(sp.kol);
 return PKO.spec[tab]=sp;
}
/* Pengenalan judul kolom dan pembacaan baris: react/src/features/pkl/berkas.ts. */
function pkoBaris(raw,sp){return PklInti.berkas.baris(raw,sp)}
function pkoSiswaCari(r,pool){return PklInti.cariSiswa({teks:pkxTeks,norm:pkxNorm,no:pkoNo,nis:pkoNis},r,pool)}
function pkoTempatCari(nama,kota){return PklInti.cariTempat(pkxNorm,pkList('tempat'),nama,kota)}
function pkoGuruCari(nama){return PklInti.cariGuru(pkxNorm,pkGuruAll(),nama)}
function pkoHasil(){return {ok:[],err:[],same:0,contoh:0,kosong:0}}
function pkoAkhir(h,rows){h.kosong=rows.kosong||0;h.ok.sort(function(a,b){return a.line-b.line});h.err.sort(function(a,b){return a.line-b.line});return h}
function pkoContoh(v){return /^\(contoh\)/i.test(pkxTeks(v))}
function pkoSama(ex,o,keys,def){return keys.every(function(k){var a=ex[k],b=o[k];if(a==null||a==='')a=def&&def[k]!==undefined?def[k]:'';if(b==null||b==='')b=def&&def[k]!==undefined?def[k]:'';return String(a)===String(b)})}

/* Penempatan, Monitoring, Nilai, Kelengkapan: aturan barisnya di TypeScript (react/src/features/pkl/impor.ts). */
function pkoLingkungan(){
 var pool=null;
 return {maksTeks:PKX_TEKS,tgl:pkxTgl,uid:uid,daftar:pkList,cariSiswa:function(r){return pkoSiswaCari(r,pool||(pool=pkSiswaAll()))},
  cariTempat:pkoTempatCari,tempatNama:pkTempatNama,cariGuru:pkoGuruCari,peserta:pkoPeserta,user:pkUser,tugasSiswa:pkTugasSiswa,cekOf:pkCekOf,
  kolomCek:PK_CEK.map(function(x){return x[0]}),labelCek:PKO_PENDEK};
}
function pkoParseTugas(rows){return PklInti.impor.tugas(rows,pkoLingkungan())}
function pkoParseKunjungan(rows){return PklInti.impor.kunjungan(rows,pkoLingkungan())}
function pkoParseNilai(rows){return PklInti.impor.nilai(rows,pkoLingkungan())}
function pkoParseCek(rows){return PklInti.impor.cek(rows,pkoLingkungan())}

/* ---------- Template ---------- */
/* Isi lembar: react/src/features/pkl/template.ts. */
function pkoDataTemplate(){
 function saya(k){return pkListSaya(k)}
 return {maks:PKX_MAKS,tp:pkTP(),kolomCek:PK_CEK.map(function(x){return x[0]}),judulCek:PKO_PENDEK,
  siswa:function(){return pkSiswaAll().filter(pkoPeserta)},guru:pkGuruAll,
  tempat:function(){return pkList('tempat').slice().sort(pkUrutNama)},
  nis:pkoNis,tempatNama:pkTempatNama,terisi:function(id){return pkTerisi(id,'')},
  tugasSiswa:pkTugasSiswa,tugasAktif:function(sid){return pkAktifTugas(sid,'')},
  penempatan:function(){return saya('tugas').filter(function(x){return x.status!=='dibatalkan'}).sort(pkoUrutTN)},
  nilai:function(){return saya('nilai')},user:pkUser,nama:pkNm,kelas:pkKl,
  nilaiAkhir:pkNilaiAkhir,predikat:pkPredikat,cek:pkoCekItem}
}
function pkoTemplate(tab){
 if(!needX())return;
 if(pkoKepsek()){toast('Peran ini hanya dapat melihat data.');return}
 var sp=pkoSpec(tab);
 pkoTulis(PklInti.template.susun(tab,sp.sheet,pkoDataTemplate()),sp.tpl);
}

/* ---------- Impor ---------- */
/* Pesan, konfirmasi, dan penyimpanan hasil impor: react/src/features/pkl/terapkan.ts. */
function pkoIo(){return {
 simpan:function(dk,o){return pkPut(dk,o)},
 info:function(m){if(typeof uiInfo==='function')return uiInfo(m);toast(m.split('\n')[0])},
 tanya:function(m,t){return typeof uiConfirm==='function'?uiConfirm(m,{ok:t}):true},
 lapor:function(m){toast(m)},
 gambar:function(){render()}
}}
async function pkoImpor(tab,file){
 var sp=pkoSpec(tab);if(!sp||!file)return;
 if(pkoKepsek()||!isStaff()){toast('Hanya Guru atau Admin yang dapat mengimpor data PKL.');return}
 if(tab==='tugas'&&!pkBolehTempatkan()){toast('Penempatan hanya diatur Admin atau Wakasek Hubin.');return}
 if(PKO.busy||PKX.busy)return;
 if(!needX())return;
 if(PK.loading||!PK.loaded){toast('Data PKL masih dimuat. Coba lagi sebentar.');return}
 PKO.busy=true;
 try{
  var wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
  if(!wb.SheetNames||!wb.SheetNames.length){toast('Berkas tidak berisi lembar data.');return}
  var nm=wb.SheetNames.filter(function(n){return pkxHdr(n)===pkxHdr(sp.sheet)})[0]||wb.SheetNames[0];
  var raw=XLSX.utils.sheet_to_json(wb.Sheets[nm],{defval:'',raw:true});
  var salah=PklInti.berkas.periksa(raw,sp,PKX_MAKS);
  if(salah){toast(salah);return}
  var rows=pkoBaris(raw,sp),h=sp.parse(rows);
  await PklInti.lanjutkan(h,sp,pkoIo());
 }catch(e){
  toast('Gagal membaca berkas: '+String((e&&e.message)||e).slice(0,100));
 }finally{PKO.busy=false}
}

/* ---------- Tombol dan peristiwa ---------- */
/* daftar tombol ekspor/impor per tab (digambar React: Bingkai.tsx) */
/* Daftar tombolnya disusun di react/src/features/pkl/tombolTab.ts. */
function pkoTombol(tab){
 return PklInti.tombol.tab(tab,PKO_AKSI[tab]||[],pkoKepsek()||(tab==='tugas'&&!pkBolehTempatkan()),PKO_PDFLABEL[tab]);
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act^="pkl-"]');if(!b||!S.user)return;
 var a=b.dataset.act,v=b.dataset.v;
 if(a==='pkl-xls-tab'&&PKO_NAMA[v])pkoEkspor(v);
 else if(a==='pkl-tpl-tab'&&pkoSpec(v))pkoTemplate(v);
 else if(a==='pkl-pdf-tab'&&PKO_NAMA[v]){if(typeof pkpCetak==='function')pkpCetak(v);else toast('Modul cetak PDF belum termuat.')}
});
document.addEventListener('change',function(e){
 var t=e.target;if(!t||!t.dataset||t.dataset.pkoimp===undefined||!S.user)return;
 var f=t.files&&t.files[0],tab=t.dataset.pkoimp;t.value='';pkoImpor(tab,f);
});
