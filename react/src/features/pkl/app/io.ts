import { pkTgl, pkTglHari } from './cetakPkl';
import { pkToday, pkSelisihMnt, pkPut, pkSiswaAll, pkNisSiswa, pkBandingNis, pkRosterSiswa, pkGuruAll, pkUser, pkTugasSiswa, pkNm, pkKl, pkTempatNama, pkPksStatus, pkKunjunganAkhir, pkHariTempat, pkMasukKerja, pkRekap, pkNilaiAkhir, pkPredikat, pkUrutNama, pkAktifTugas, pkTerisi } from './dataOrang';
import { pkpCetak } from './cetakDaftar';
import { PKX, PKX_MAKS, PKX_TEKS, pkxHdr, pkxNorm, pkxTeks, pkxTgl } from './excelTempat';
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
   Dibangun ke js/pkl-layar-react.js. Bergantung pada pkl.js, pkl-xls.js (pkxHdr, pkxNorm, pkxKosong, pkxTeks, pkxAngka, pkxTgl), dan export.js (needX). */
export const PKO: Dok={busy:false,spec:{}};
export const PKO_PENDEK: Dok=['Pembekalan','Naskah PKS','Jaminan K3','Persetujuan ortu','Program TP-ATP','Penyerahan','Orientasi','Laporan','Presentasi','Asesmen instruktur','Sertifikat'];
export const PKO_NAMA: Dok={tempat:'tempat-pkl',tugas:'penempatan-pkl',absen:'absensi-pkl',jurnal:'jurnal-pkl',kunjungan:'monitoring-pkl',nilai:'nilai-pkl',cek:'kelengkapan-pkl',rekap:'rekap-pkl'};
export const PKO_AKSI: Dok={tugas:['xls','tpl','imp','pdf'],absen:['xls','pdf'],jurnal:['xls','pdf'],kunjungan:['xls','tpl','imp','pdf'],nilai:['xls','tpl','imp','pdf'],cek:['xls','tpl','imp','pdf'],rekap:['xls','pdf'],tempat:['pdf']};
export const PKO_PDFLABEL: Dok={tugas:'Cetak PDF',absen:'Cetak PDF harian',jurnal:'PDF jurnal',kunjungan:'Cetak PDF',nilai:'PDF rekap nilai',cek:'Cetak PDF',rekap:'Cetak PDF',tempat:'Cetak PDF'};

/* ---------- Pembantu umum ---------- */
export function pkoNis(u: Dok){return (typeof akNis==='function'&&akNis(u))||(u&&u.username)||''}
/* NIS dibandingkan sebagai angka tanpa titik/spasi dan tanpa nol di depan (Excel sering menghapus nol di depan); selain angka dibandingkan sebagai teks */
export function pkoNo(s: Dok){const t=String(s==null?'':s).trim(),d=t.replace(/[.\s-]/g,'');return /^\d+$/.test(d)?d.replace(/^0+/,''):pkxNorm(t)}
export function pkoGuruNama(g: Dok){const u=g.guruId&&pkUser(g.guruId);return u?u.nama:(g.guruNama||'')}
export function pkoKota(tid: Dok){const t=pkById('tempat',tid);return t&&t.kota||''}
export function pkoUrutTN(a: Dok,b: Dok){return pkTempatNama(a.tempatId).localeCompare(pkTempatNama(b.tempatId),'id')||pkNm(a).localeCompare(pkNm(b),'id')}
export function pkoAsc(a: Dok,b: Dok){return String(a.tanggal).localeCompare(String(b.tanggal))||(a.ts||0)-(b.ts||0)}
export function pkoStatusTeks(s: Dok){return ({aktif:'Aktif',selesai:'Selesai',dibatalkan:'Dibatalkan'} as Dok)[s||'aktif']||String(s)}
export function pkoPeserta(u: Dok){return typeof pkPeserta==='function'?pkPeserta(u):true}
export function pkoKepsek(){return typeof isLihat==='function'&&isLihat()}
export function pkoTulis(sheets: Dok,nama: Dok){
 const bk=XLSX.utils.book_new();
 sheets.forEach(function(s: Dok){const ws=XLSX.utils.aoa_to_sheet(s[1]);ws['!cols']=(s[2]||[]).map(function(w: Dok){return {wch:w}});XLSX.utils.book_append_sheet(bk,ws,s[0])});
 XLSX.writeFile(bk,nama);
}
export function pkoKode(){return (typeof schKode==='function'&&schKode()||'semua').toLowerCase()}

/* ---------- Daftar yang tampil (mengikuti saringan tab) ---------- */
export function pkoAbsenHari(){
 const d=PK.ft||pkToday(),F=PK.flt.absen||{},A=pkListSaya('absen').filter(function(x: Dok){return x.tanggal===d&&!x.uji}),akt: Dok={},sS=pkSidSaya(),R0=pkRosterSiswa().filter(function(u: Dok){return !sS||sS[u.id]});
 pkListSaya('tugas').filter(function(g: Dok){return g.status==='aktif'}).forEach(function(g: Dok){akt[g.sid]=g});
 /* seluruh siswa kelas (termasuk yang belum ditempatkan atau belum absen), tanpa akun contoh "Siswa", urut NIS */
 const G=R0.map(function(u: Dok){return akt[u.id]||{sid:u.id,nama:u.nama,kelas:u.kelas,sekolah:u.sekolah||'',tempatId:'',status:'',stub:true}});
 Object.keys(akt).forEach(function(k: Dok){if(!R0.some(function(u: Dok){return u.id===k})&&akunTampilNama(pkNm(akt[k])))G.push(akt[k])});
 return PklInti.absenHarian({kelas:pkKl,nama:pkNm,nis:function(sid: Dok){return pkNisSiswa(pkUser(sid))},
  sudahSelesai:function(sid: Dok){return pkList('tugas').some(function(x: Dok){return x.sid===sid&&x.status==='selesai'})},
  masukKerja:function(tgl: Dok,tid: Dok){return pkMasukKerja(tgl,pkHariTempat(tid))}},G,A,F,d).sort(pkBandingNis);
}
/* daftar untuk PDF dan Excel: akun contoh tidak pernah ikut diunduh, walaupun saklar tampilkan menyala */
export function pkoList(tab: Dok){
 const L=pkoListSemua(tab);
 if(tab==='tempat'||tab==='kunjungan'||typeof akunContohByNama!=='function')return L;
 return L.filter(function(x: Dok){return !akunContohByNama(x.g?x.g.nama:x.nama)});
}
export function pkoListSemua(tab: Dok){
 if(tab==='tempat')return pkSaring('tempat',pkListSaya('tempat').sort(pkUrutNama)).list;
 if(tab==='tugas')return pkSaring('tugas',pkListSaya('tugas').sort(pkoUrutTN)).list;
 if(tab==='jurnal')return pkSaring('jurnal',pkListSaya('jurnal').sort(pkoAsc)).list;
 if(tab==='kunjungan')return pkSaring('kunjungan',pkListSaya('kunjungan').sort(pkoAsc)).list;
 if(tab==='nilai')return pkSaring('nilai',pkListSaya('nilai').sort(pkUrutNama)).list;
 if(tab==='cek')return pkSaring('cek',pkListSaya('tugas').filter(function(x: Dok){return x.status!=='dibatalkan'}).sort(function(a: Dok,b: Dok){return pkNm(a).localeCompare(pkNm(b),'id')})).list;
 if(tab==='rekap')return pkSaring('rekap',pkRekapBaris(),function(x: Dok){return x.g}).list;
 if(tab==='absen')return pkoAbsenHari();
 return [];
}
/* Teks saringan aktif untuk keterangan di PDF dan Excel */
export function pkoSaringTeks(tab: Dok){
 return PklInti.pdfNilai.saringTeks(PK.flt[tab]||{},{atribut:PK_SARING[tab]||[],tetap:PK_TETAP,label:PK_SL,tempatNama:pkTempatNama,user:pkUser});
}

/* ---------- Tabel per tab: satu sumber untuk Excel (x) dan PDF (p) ----------
   x = lembar Excel [[nama,aoa,lebar]]; p = tabel PDF {judul,file,land,head,body,cols,ttd}; n = jumlah baris data. */
export function pkoCekItem(sid: Dok,key: Dok){const c=pkCekOf(sid);return !!(c&&c.items&&c.items[key])}
/* Isi tabel ada di react/src/features/pkl/ekspor.ts (dibangun ke js/pkl-inti.js); di sini hanya menyediakan lingkungannya. */
export function pkoEnv(){
 return {ft:PK.ft,pkoList:pkoList,pkoSaringTeks:pkoSaringTeks,pkoKode:pkoKode,pkToday:pkToday,pkTP:pkTP,pkTgl:pkTgl,pkTglHari:pkTglHari,pkUser:pkUser,pkoNis:pkoNis,pkNm:pkNm,pkKl:pkKl,
  pkTempatNama:pkTempatNama,pkoKota:pkoKota,pkoGuruNama:pkoGuruNama,pkoStatusTeks:pkoStatusTeks,pkTerisi:pkTerisi,pkPksStatus:pkPksStatus,pkKunjunganAkhir:pkKunjunganAkhir,pkSaring:pkSaring,
  pkListSaya:pkListSaya,pkSelisihMnt:pkSelisihMnt,pkTugasSiswa:pkTugasSiswa,pkNilaiAkhir:pkNilaiAkhir,pkPredikat:pkPredikat,pkRekap:pkRekap,pkoCekItem:pkoCekItem,PK_TIPE:PK_TIPE,PK_CEK:PK_CEK,PKO_PENDEK:PKO_PENDEK};
}
export function pkoTabel(tab: Dok){return PklInti.tabelEkspor(pkoEnv(),tab)}
export function pkoEkspor(tab: Dok){
 if(!needX())return;
 const T=pkoTabel(tab);
 if(!T.x.length)return;
 if(!T.n&&tab!=='absen'){toast('Belum ada data untuk diekspor'+(T.saring?' (cek saringan yang aktif)':'')+'.');return}
 if(tab==='absen'&&!T.n&&T.x[1][1].length<2){toast('Belum ada data absensi pada tanggal ini.');return}
 const d=tab==='absen'?(PK.ft||pkToday()):pkToday();
 pkoTulis(T.x,PKO_NAMA[tab]+'-'+pkoKode()+'-'+d+'.xlsx');
}

/* ---------- Spesifikasi impor ---------- */
export function pkoCekKolom(){return PK_CEK.map(function(x: Dok,i: Dok){return [x[0],PKO_PENDEK[i]||x[1],[x[1],x[0]]]})}
export function pkoSpec(tab: Dok){
 if(PKO.spec[tab])return PKO.spec[tab];
 const sp: Dok=({
  tugas:{dk:'tugas',judul:'Penempatan',sheet:'Penempatan',satuan:'penempatan',tpl:'Template_Impor_Penempatan_PKL.xlsx',wajib:['tempat'],
   kol:[['nama','Nama siswa',['siswa','namasiswa','nama']],['nis','NIS/Username',['nis','nisn','username']],['kelas','Kelas',[]],['tempat','Tempat PKL',['tempat','duniakerja','namaduniakerja']],['kota','Kota tempat',['kota','kotakabupaten']],['guru','Guru pembimbing',['guru','pembimbing']],['instruktur','Instruktur',['pembimbingduniakerja']],['mulai','Mulai',['mulaipkl','tanggalmulai']],['selesai','Selesai',['selesaipkl','tanggalselesai']],['status','Status',[]]],
   id:['kelas','kota'],parse:function(rows: Dok){return pkoParseTugas(rows)}},
  kunjungan:{dk:'kunjungan',judul:'Monitoring',sheet:'Monitoring',satuan:'monitoring',tpl:'Template_Impor_Monitoring_PKL.xlsx',wajib:['tempat'],
   kol:[['tanggal','Tanggal',['tanggalmonitoring','tanggalkunjungan']],['tempat','Tempat PKL',['tempat','duniakerja','namaduniakerja']],['kota','Kota tempat',['kota','kotakabupaten']],['guru','Guru pembimbing',['guru','pembimbing']],['mode','Cara',['carakunjungan','caramonitoring']],['temuan','Temuan',[]],['tindak','Tindak lanjut',['tindaklanjut']]],
   id:['kota'],parse:function(rows: Dok){return pkoParseKunjungan(rows)}},
  nilai:{dk:'nilai',judul:'Nilai',sheet:'Nilai',satuan:'nilai',tpl:'Template_Impor_Nilai_PKL.xlsx',wajib:['nama','nis'],
   kol:[['nama','Nama siswa',['siswa','namasiswa','nama']],['nis','NIS/Username',['nis','nisn','username']],['kelas','Kelas',[]],['tempat','Tempat PKL',['tempat']],['catGuru','Catatan guru',['catatanguru','catatanpembimbing']],['catInstr','Catatan instruktur',['catataninstruktur','catatanduniakerja']]],
   res:function(hn: Dok){const m=hn.match(/^tp([1-4])/);return m?'tp'+m[1]:''},id:['nama','nis','kelas','tempat'],data:['tp1','tp2','tp3','tp4','catGuru','catInstr'],parse:function(rows: Dok){return pkoParseNilai(rows)}},
  cek:{dk:'cek',judul:'Kelengkapan',sheet:'Kelengkapan',satuan:'siswa',tpl:'Template_Impor_Kelengkapan_PKL.xlsx',wajib:['nama','nis'],
   kol:[['nama','Nama siswa',['siswa','namasiswa','nama']],['nis','NIS/Username',['nis','nisn','username']],['kelas','Kelas',[]],['tempat','Tempat PKL',['tempat']]].concat(pkoCekKolom()),
   id:['nama','nis','kelas','tempat'],data:PK_CEK.map(function(x: Dok){return x[0]}),parse:function(rows: Dok){return pkoParseCek(rows)}}
 } as Dok)[tab];
 if(!sp)return null;
 sp.tab=tab;sp.map=PklInti.berkas.petaKolom(sp.kol);
 return PKO.spec[tab]=sp;
}
/* Pengenalan judul kolom dan pembacaan baris: react/src/features/pkl/berkas.ts. */
export function pkoBaris(raw: Dok,sp: Dok){return PklInti.berkas.baris(raw,sp)}
export function pkoSiswaCari(r: Dok,pool: Dok){return PklInti.cariSiswa({teks:pkxTeks,norm:pkxNorm,no:pkoNo,nis:pkoNis},r,pool)}
export function pkoTempatCari(nama: Dok,kota: Dok){return PklInti.cariTempat(pkxNorm,pkList('tempat'),nama,kota)}
export function pkoGuruCari(nama: Dok){return PklInti.cariGuru(pkxNorm,pkGuruAll(),nama)}
export function pkoHasil(){return {ok:[],err:[],same:0,contoh:0,kosong:0}}
export function pkoAkhir(h: Dok,rows: Dok){h.kosong=rows.kosong||0;h.ok.sort(function(a: Dok,b: Dok){return a.line-b.line});h.err.sort(function(a: Dok,b: Dok){return a.line-b.line});return h}
export function pkoContoh(v: Dok){return /^\(contoh\)/i.test(pkxTeks(v))}
export function pkoSama(ex: Dok,o: Dok,keys: Dok,def: Dok){return keys.every(function(k: Dok){let a=ex[k],b=o[k];if(a==null||a==='')a=def&&def[k]!==undefined?def[k]:'';if(b==null||b==='')b=def&&def[k]!==undefined?def[k]:'';return String(a)===String(b)})}

/* Penempatan, Monitoring, Nilai, Kelengkapan: aturan barisnya di TypeScript (react/src/features/pkl/impor.ts). */
export function pkoLingkungan(){
 let pool: Dok=null;
 return {maksTeks:PKX_TEKS,tgl:pkxTgl,uid:uid,daftar:pkList,cariSiswa:function(r: Dok){return pkoSiswaCari(r,pool||(pool=pkSiswaAll()))},
  hariIni:pkToday(),cariTempat:pkoTempatCari,tempatNama:pkTempatNama,cariGuru:pkoGuruCari,peserta:pkoPeserta,user:pkUser,tugasSiswa:pkTugasSiswa,cekOf:pkCekOf,
  kolomCek:PK_CEK.map(function(x: Dok){return x[0]}),labelCek:PKO_PENDEK};
}
export function pkoParseTugas(rows: Dok){return PklInti.impor.tugas(rows,pkoLingkungan() as Dok)}
export function pkoParseKunjungan(rows: Dok){return PklInti.impor.kunjungan(rows,pkoLingkungan() as Dok)}
export function pkoParseNilai(rows: Dok){return PklInti.impor.nilai(rows,pkoLingkungan() as Dok)}
export function pkoParseCek(rows: Dok){return PklInti.impor.cek(rows,pkoLingkungan() as Dok)}

/* ---------- Template ---------- */
/* Isi lembar: react/src/features/pkl/template.ts. */
export function pkoDataTemplate(){
 function saya(k: Dok){return pkListSaya(k)}
 return {maks:PKX_MAKS,tp:pkTP(),kolomCek:PK_CEK.map(function(x: Dok){return x[0]}),judulCek:PKO_PENDEK,
  siswa:function(){return pkSiswaAll().filter(pkoPeserta)},guru:pkGuruAll,
  tempat:function(){return pkList('tempat').slice().sort(pkUrutNama)},
  nis:pkoNis,tempatNama:pkTempatNama,terisi:function(id: Dok){return pkTerisi(id,'')},
  tugasSiswa:pkTugasSiswa,tugasAktif:function(sid: Dok){return pkAktifTugas(sid,'')},
  penempatan:function(){return saya('tugas').filter(function(x: Dok){return x.status!=='dibatalkan'}).sort(pkoUrutTN)},
  nilai:function(){return saya('nilai')},user:pkUser,nama:pkNm,kelas:pkKl,
  nilaiAkhir:pkNilaiAkhir,predikat:pkPredikat,cek:pkoCekItem}
}
export function pkoTemplate(tab: Dok){
 if(!needX())return;
 if(pkoKepsek()){toast('Peran ini hanya dapat melihat data.');return}
 const sp=pkoSpec(tab);
 pkoTulis(PklInti.template.susun(tab,sp.sheet,pkoDataTemplate() as Dok),sp.tpl);
}

/* ---------- Impor ---------- */
/* Pesan, konfirmasi, dan penyimpanan hasil impor: react/src/features/pkl/terapkan.ts. */
export function pkoIo(){return {
 simpan:function(dk: Dok,o: Dok){return pkPut(dk,o)},
 info:function(m: Dok){if(typeof uiInfo==='function')return uiInfo(m);toast(m.split('\n')[0])},
 tanya:function(m: Dok,t: Dok){return typeof uiConfirm==='function'?uiConfirm(m,{ok:t}):true},
 lapor:function(m: Dok){toast(m)},
 gambar:function(){render()}
}}
export async function pkoImpor(tab: Dok,file: Dok){
 const sp=pkoSpec(tab);if(!sp||!file)return;
 if(pkoKepsek()||!isStaff()){toast('Hanya Guru atau Admin yang dapat mengimpor data PKL.');return}
 if(tab==='tugas'&&!pkBolehTempatkan()){toast('Penempatan hanya diatur Admin atau Wakasek Hubin.');return}
 if(PKO.busy||PKX.busy)return;
 if(!needX())return;
 if(PK.loading||!PK.loaded){toast('Data PKL masih dimuat. Coba lagi sebentar.');return}
 PKO.busy=true;
 try{
  const raw=await PklInti.imporBerkas.bacaLembar(XLSX,file,function(n: Dok){return pkxHdr(n)===pkxHdr(sp.sheet)});
  if(!raw){toast('Berkas tidak berisi lembar data.');return}
  const salah=PklInti.berkas.periksa(raw,sp,PKX_MAKS);
  if(salah){toast(salah);return}
  const rows=pkoBaris(raw,sp),h=sp.parse(rows);
  await PklInti.lanjutkan(h,sp,pkoIo());
 }catch(e: Dok){
  toast('Gagal membaca berkas: '+String((e&&e.message)||e).slice(0,100));
 }finally{PKO.busy=false}
}

/* ---------- Tombol dan peristiwa ---------- */
/* daftar tombol ekspor/impor per tab (digambar React: Bingkai.tsx) */
/* Daftar tombolnya disusun di react/src/features/pkl/tombolTab.ts. */
export function pkoTombol(tab: Dok){
 return PklInti.tombol.tab(tab,PKO_AKSI[tab]||[],pkoKepsek()||(tab==='tugas'&&!pkBolehTempatkan()),PKO_PDFLABEL[tab]);
}
export function pasangIo(){
document.addEventListener('click',function(e: Dok){
 const b=e.target.closest&&e.target.closest('[data-act^="pkl-"]');if(!b||!S.user)return;
 const a=b.dataset.act,v=b.dataset.v;
 if(a==='pkl-xls-tab'&&PKO_NAMA[v])pkoEkspor(v);
 else if(a==='pkl-tpl-tab'&&pkoSpec(v))pkoTemplate(v);
 else if(a==='pkl-pdf-tab'&&PKO_NAMA[v]){if(typeof pkpCetak==='function')pkpCetak(v);else toast('Modul cetak PDF belum termuat.')}
});
document.addEventListener('change',function(e: Dok){
 const t=e.target;if(!t||!t.dataset||t.dataset.pkoimp===undefined||!S.user)return;
 const f=t.files&&t.files[0],tab=t.dataset.pkoimp;t.value='';pkoImpor(tab,f);
});
}
