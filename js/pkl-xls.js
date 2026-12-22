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
function pkxRakit(it){
 var o=it.rec?Object.assign({},it.rec,it.p):Object.assign({id:uid(),negeri:'dalam',radius:200,dibuatOleh:(typeof S!=='undefined'&&S.user&&S.user.id)||''},it.p);
 if(!o.radius)o.radius=200;
 return o;
}
function pkxRingkas(h){
 var b=h.ok.filter(function(x){return x.baru}).length,u=h.ok.length-b,t=[];
 if(b)t.push(b+' tempat baru');if(u)t.push(u+' diperbarui');if(h.same)t.push(h.same+' tidak berubah');if(h.err.length)t.push(h.err.length+' ditolak');
 return t.join(', ');
}
function pkxGalat(h){
 return h.err.slice(0,6).map(function(x){return 'Baris '+x.line+': '+x.msg}).join('\n')+(h.err.length>6?'\n…dan '+(h.err.length-6)+' lainnya':'');
}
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
  var wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
  if(!wb.SheetNames||!wb.SheetNames.length){toast('Berkas tidak berisi lembar data.');return}
  var nm=wb.SheetNames.filter(function(n){return /^tempat\s*pkl$/i.test(n)})[0]||wb.SheetNames[0];
  var raw=XLSX.utils.sheet_to_json(wb.Sheets[nm],{defval:'',raw:true});
  if(!raw.length){toast('Berkas kosong atau judul kolom tidak terbaca. Pakai tombol Template.');return}
  if(!Object.keys(raw[0]).some(function(h){var c=PklInti.xls.kolom(h);return c&&c.k==='nama'})){toast('Kolom "Nama dunia kerja" tidak ditemukan. Pakai tombol Template.');return}
  if(raw.length>PKX_MAKS){toast('Maksimal '+PKX_MAKS+' baris per impor.');return}
  var h=pkxParse(raw,pkList('tempat'));
  if(!h.ok.length){
   var m0='Tidak ada baris yang dapat diimpor.'+(h.same?' '+h.same+' baris sama dengan data yang sudah ada.':'')+(h.contoh&&!h.err.length&&!h.same?' Hanya baris contoh yang ditemukan.':'')+(h.err.length?'\n\n'+pkxGalat(h):'');
   if(typeof uiInfo==='function')await uiInfo(m0);else toast(m0.split('\n')[0]);
   return;
  }
  var msg='Impor Tempat PKL: '+pkxRingkas(h)+'.'+(h.err.length?'\n\nBaris yang ditolak tidak diimpor:\n'+pkxGalat(h):'')+'\n\nSel kosong tidak menghapus data yang sudah ada.';
  var go=typeof uiConfirm==='function'?await uiConfirm(msg,{ok:'Terapkan '+h.ok.length}):true;
  if(!go)return;
  var r=await pkxTerapkan(h.ok);
  toast('Impor selesai: '+r.baru+' baru, '+r.ubah+' diperbarui'+(h.same?', '+h.same+' tidak berubah':'')+(h.err.length?', '+h.err.length+' ditolak':'')+(r.tunda?'. '+r.tunda+' tersimpan di perangkat dan dikirim saat online.':''));
  render();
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
 var T=pkList('tempat').slice().sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')});
 if(!T.length){toast('Belum ada tempat PKL untuk diekspor. Pakai Template untuk mengisi data awal.');return}
 var data=[pkxJudul().concat(PKX_INFO)].concat(T.map(function(t){
  var k=pkKunjunganAkhir(t.id);
  return pkxBaris(t).concat([pkTerisi(t.id,''),pkPksStatus(t)[1],k?k.tanggal:'']);
 }));
 pkxTulis({data:data,lebar:pkxLebar(true)},'tempat-pkl-'+(typeof schKode==='function'&&schKode()||'semua').toLowerCase()+'-'+pkToday()+'.xlsx');
}
function pkxTemplate(){
 if(!needX())return;
 var contoh=PklInti.xls.contoh();
 pkxTulis({data:[pkxJudul(),contoh],lebar:pkxLebar(false)},'Template_Impor_Tempat_PKL.xlsx');
}

/* ---------- Tombol dan peristiwa ---------- */
function pkxTombol(){
 var lihat=typeof isLihat==='function'&&isLihat(),t=[];
 if(!lihat)t.push({impor:true,xls:true,act:'',v:'',label:'Impor Excel'},{act:'pkl-tpl-tempat',v:'',label:'Template'});
 t.push({act:'pkl-xls-tempat',v:'',label:'Ekspor Excel'},{act:'pkl-pdf-tab',v:'tempat',label:'Cetak PDF'});
 return t;
}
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
