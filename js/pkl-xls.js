/* pkl-xls.js: ekspor, template, dan impor Excel (xlsx/xls/csv) untuk daftar Tempat PKL, tab Tempat PKL di menu PKL.
   Guru dan Admin: Impor Excel, Template, Ekspor Excel. Kepala Sekolah: hanya Ekspor Excel. Siswa tidak melihat tombolnya.
   Aturan impor:
   - Kolom dikenali dari judulnya (huruf besar/kecil dan tanda baca diabaikan), jadi berkas hasil Ekspor Excel bisa diedit lalu diimpor kembali.
   - Kunci pencocokan: Nama dunia kerja + Kota. Sama dengan data yang ada = memperbarui, selain itu = tempat baru.
     Bila Kota di berkas kosong dan hanya satu tempat bernama sama, tempat itu yang diperbarui.
   - Sel kosong tidak menghapus isi yang sudah ada. Baris yang tidak berubah dilewati.
   - Pratinjau (jumlah baru, diperbarui, ditolak) ditampilkan dulu; data baru tersimpan setelah Terapkan.
   - Penyimpanan lewat pkPut('tempat', ...) seperti formulir, jadi mode lokal, Appwrite, dan antrean offline mengikuti aturan yang sama.
   Bergantung pada pkl.js (pkList, pkPut, pkLoad, PK, pkPksStatus, pkKunjunganAkhir, pkTerisi, pkToday) dan export.js (needX). */
var PKX={busy:false};
/* Aturan kolom, penguraian baris, dan isi ekspor ada di react/src/features/pkl/tempatXls.ts (dibangun ke js/pkl-inti.js). */
var PKX_MAKS=PklInti.xls.BATAS_BARIS;
var PKX_TEKS=PklInti.xls.BATAS_TEKS;
var PKX_KOL=PklInti.xls.KOL;
var PKX_INFO=PklInti.xls.INFO;
var pkxHdr=PklInti.xls.hdr;
var pkxNorm=PklInti.xls.norm;
var pkxKosong=PklInti.xls.kosong;
var pkxTeks=PklInti.xls.teks;
var pkxAngka=PklInti.xls.angka;
function pkxSeri(){return window.XLSX&&XLSX.SSF&&XLSX.SSF.parse_date_code?function(n){return XLSX.SSF.parse_date_code(n)}:null}
function pkxTgl(v){return PklInti.xls.tgl(v,pkxSeri())}
function pkxParse(raw,ada){return PklInti.xls.urai(raw,ada,PK_HARI,pkxSeri())}
function pkxRakit(it){return PklInti.xls.rakit(it,uid,(typeof S!=='undefined'&&S.user&&S.user.id)||'')}
function pkxRingkas(h){return PklInti.xls.ringkas(h)}
function pkxGalat(h){return PklInti.xls.galat(h)}
async function pkxTerapkan(items){
 var baru=0,ubah=0,tunda=0;
 for(var i=0;i<items.length;i+=5){
  await Promise.all(items.slice(i,i+5).map(function(it){
   return pkPut('tempat',pkxRakit(it)).then(function(ok){return ok},function(){return false}).then(function(ok){if(it.baru)baru++;else ubah++;if(!ok)tunda++});
  }));
 }
 return {baru:baru,ubah:ubah,tunda:tunda};
}
async function pkxImpor(file){
 if(!file)return;
 if(typeof isLihat==='function'&&isLihat()||!isStaff()){toast('Hanya Guru atau Admin yang dapat mengimpor data PKL.');return}
 if(PKX.busy)return;
 if(!needX())return;
 if(PK.loading||!PK.loaded){toast('Data PKL masih dimuat. Coba lagi sebentar.');return}
 PKX.busy=true;
 try{
  var raw=await PklInti.imporBerkas.bacaLembar(XLSX,file,function(n){return /^tempat\s*pkl$/i.test(n)});
  if(!raw){toast('Berkas tidak berisi lembar data.');return}
  await PklInti.imporBerkas.imporTempat(raw,{maks:PKX_MAKS,kolom:PklInti.xls.kolom,urai:function(r){return pkxParse(r,pkList('tempat'))},ringkas:pkxRingkas,galat:pkxGalat,
   info:typeof uiInfo==='function'?uiInfo:null,tanya:typeof uiConfirm==='function'?uiConfirm:null,toast:toast,terapkan:pkxTerapkan,gambar:function(){render()}});
 }catch(e){
  toast('Gagal membaca berkas: '+String((e&&e.message)||e).slice(0,100));
 }finally{PKX.busy=false}
}

/* ---------- Ekspor dan template ---------- */
function pkxJudul(){return PklInti.xls.judul()}
function pkxBaris(t){return PklInti.xls.baris(t,PK_HARI)}
function pkxPetunjuk(){return PklInti.xls.petunjuk()}
function pkxLebar(extra){return PklInti.xls.lebar(extra)}
function pkxTulis(wb,nama){
 var ws=XLSX.utils.aoa_to_sheet(wb.data);ws['!cols']=wb.lebar;
 var ps=XLSX.utils.aoa_to_sheet(pkxPetunjuk());ps['!cols']=[{wch:30},{wch:110}];
 var bk=XLSX.utils.book_new();XLSX.utils.book_append_sheet(bk,ws,'Tempat PKL');XLSX.utils.book_append_sheet(bk,ps,'Petunjuk');
 XLSX.writeFile(bk,nama);
}
function pkxEkspor(){
 if(!needX())return;
 var E=PklInti.susunEkspor(pkList('tempat'),pkxJudul().concat(PKX_INFO),function(t){
  var k=pkKunjunganAkhir(t.id);
  return pkxBaris(t).concat([pkTerisi(t.id,''),pkPksStatus(t)[1],k?k.tanggal:'']);
 },typeof schKode==='function'&&schKode(),pkToday());
 if(!E){toast('Belum ada tempat PKL untuk diekspor. Pakai Template untuk mengisi data awal.');return}
 pkxTulis({data:E.data,lebar:pkxLebar(true)},E.nama);
}
function pkxTemplate(){
 if(!needX())return;
 var contoh=PklInti.xls.contoh();
 pkxTulis({data:[pkxJudul(),contoh],lebar:pkxLebar(false)},'Template_Impor_Tempat_PKL.xlsx');
}

/* ---------- Tombol dan peristiwa ---------- */
function pkxTombol(){return PklInti.tombol.tempat(typeof isLihat==='function'&&isLihat())}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act^="pkl-"]');if(!b||!S.user)return;
 var a=b.dataset.act;
 if(a==='pkl-xls-tempat')pkxEkspor();
 else if(a==='pkl-tpl-tempat'){if(typeof isLihat==='function'&&isLihat()){toast('Peran ini hanya dapat melihat data.');return}pkxTemplate()}
});
document.addEventListener('change',function(e){
 var t=e.target;if(!t||!t.dataset||t.dataset.pkximp===undefined||!S.user)return;
 var f=t.files&&t.files[0];t.value='';pkxImpor(f);
});
