/* Penutup PKL: keadaan layar, menu dan tab, penangan ketukan/isian, serta sambungan ke aplikasi utama.
   Dipindah apa adanya dari js/pkl.js (tahap penutup). Nama di `declare` adalah global milik skrip lama. */
/* eslint-disable no-var, prefer-rest-params, @typescript-eslint/no-unused-vars, @typescript-eslint/no-unused-expressions */
declare let AKD_PKL_TP: Dok;
declare let NAVTABS: Dok;
declare let bkBack: Dok;
declare let esc: Dok;
declare let uiInfo: Dok;
declare let uiConfirm: Dok;
declare let isLihat: Dok;
declare let pkById: Dok;
declare let pkTgl: Dok;
declare let ldOpenCam: Dok;
declare let muatMalas: Dok;
declare let pkAbsenBuka: Dok;
declare let pkAbsenData: Dok;
declare let pkAbsenKirim: Dok;
declare let pkAbsenKunci: Dok;
declare let pkAbsenView: Dok;
declare let pkBolehJurnal: Dok;
declare let pkBulananData: Dok;
declare let pkCekData: Dok;
declare let pkCepatData: Dok;
declare let pkCompress: Dok;
declare let pkDrafHapus: Dok;
declare let pkDrafKartu: Dok;
declare let pkDrafLanjut: Dok;
declare let pkDrafSimpan: Dok;
declare let pkDrafTunda: Dok;
declare let pkFormView: Dok;
declare let pkFotoSrc: Dok;
declare let pkGps: Dok;
declare let pkIngatCek: Dok;
declare let pkJam: Dok;
declare let pkJudulData: Dok;
declare let pkJurnalData: Dok;
declare let pkKalender: Dok;
declare let pkKl: Dok;
declare let pkKoordSimpan: Dok;
declare let pkKunjunganData: Dok;
declare let pkLoad: Dok;
declare let pkLokGps: Dok;
declare let pkLokIsi: Dok;
declare let pkLokTempel: Dok;
declare let pkMingguKartu: Dok;
declare let pkNilaiData: Dok;
declare let pkNilaiTeks: Dok;
declare let pkNm: Dok;
declare let pkPdfJurnal: Dok;
declare let pkPdfNilai: Dok;
declare let pkPeta: Dok;
declare let pkPetaData: Dok;
declare let pkPut: Dok;
declare let pkRekapData: Dok;
declare let pkRingkasData: Dok;
declare let pkSetSimpan: Dok;
declare let pkSimpan: Dok;
declare let pkSiswaView: Dok;
declare let pkSuratBuka: Dok;
declare let pkSuratUnggah: Dok;
declare let pkTabAbsenData: Dok;
declare let pkTabBeranda: Dok;
declare let pkTabCekData: Dok;
declare let pkTabJurnalData: Dok;
declare let pkTabKunjunganData: Dok;
declare let pkTabNilaiData: Dok;
declare let pkTabRekapData: Dok;
declare let pkTabSetelan: Dok;
declare let pkTabTempatData: Dok;
declare let pkTabTugasData: Dok;
declare let pkTempatData: Dok;
declare let pkTerapkanKoreksi: Dok;
declare let pkToday: Dok;
declare let pkTugasData: Dok;
declare let pkTugasSiswa: Dok;
declare let pkUser: Dok;
declare let pkXls: Dok;
declare let pklFotoTerima: Dok;
declare let viewKatalog: Dok;
export var PKKEY: Dok='tbsm-pkl',
  PKFOTO=40000;
export var PKD: Dok={cache:{},loading:{},failed:{},q:[],run:0,off:false,tm:0};
/* tab PKL diingat selama sesi peramban, agar muat ulang tidak kembali ke Tempat PKL */
export function pkTabTersimpan(){try{return sessionStorage.getItem('pkTab')||'beranda'}catch(e){return 'beranda'}}
export var PK: Dok={D:{tempat:[],tugas:[],absen:[],jurnal:[],kunjungan:[],nilai:[],cek:[],setelan:[],koreksi:[],koreksisiswa:[],info:[]},loaded:false,loading:false,err:[],tab:pkTabTersimpan(),mode:'list',f:null,fk:'',gps:null,gpsMsg:'',ft:'',flt:{},vis:{},tOpen:false};
export var PK_TIPE: Dok={masuk:'Masuk',pulang:'Pulang',izin:'Izin',sakit:'Sakit'};
export var PK_CEK: Dok=[['pembekalan','Pembekalan PKL selesai'],['pks','Naskah perjanjian kerja sama ditandatangani'],['jaminan','Jaminan kesehatan dan keselamatan kerja tercantum di naskah'],
 ['ortu','Persetujuan orang tua/wali'],['program','Program PKL (TP-ATP) disahkan sekolah dan dunia kerja'],['serah','Penyerahan siswa ke dunia kerja'],['orientasi','Orientasi kerja oleh instruktur'],
 ['laporan','Laporan PKL dikumpulkan'],['presentasi','Presentasi laporan PKL'],['asesInstr','Asesmen instruktur diterima'],['sertifikat','Sertifikat/surat keterangan PKL dari dunia kerja']];
export function pkTP(){return (typeof AKD_PKL_TP!=='undefined'&&AKD_PKL_TP.length===4)?AKD_PKL_TP:['Soft skills','Norma, POS, dan K3LH','Kompetensi teknis','Alur bisnis dan wawasan wirausaha']}
export var PK_SARING: Dok={tempat:['kota','bidang','pks','monitor','koord'],tugas:['tempat','kelas','guru','status'],absen:['tempat','kelas','siswa','tipe'],jurnal:['tempat','kelas','siswa','verif'],
 kunjungan:['tempat','guru','mode'],nilai:['kelas','tempat','siswa'],cek:['tempat','kelas','siswa'],rekap:['tempat','kelas','guru'],daftar:['kota','bidang']};
export var PK_SL: Dok={tempat:['Tempat PKL','Semua tempat'],kelas:['Kelas','Semua kelas'],siswa:['Siswa','Semua siswa'],guru:['Guru pembimbing','Semua guru'],status:['Status','Semua status'],tipe:['Jenis absen','Semua jenis'],
 verif:['Catatan','Semua jurnal'],mode:['Cara','Semua cara'],kota:['Kota','Semua kota'],bidang:['Bidang usaha','Semua bidang'],pks:['Perjanjian','Semua status'],monitor:['Monitoring','Semua tempat'],koord:['Koordinat','Semua tempat']};
export var PK_SATUAN: Dok={tempat:'tempat',tugas:'penempatan',absen:'catatan',jurnal:'jurnal',kunjungan:'monitoring',nilai:'nilai',cek:'siswa',rekap:'siswa',daftar:'tempat'};
export var PK_TETAP: Dok={status:{aktif:'Aktif',selesai:'Selesai',dibatalkan:'Dibatalkan'},tipe:PK_TIPE,verif:{belum:'Belum diberi catatan',sudah:'Sudah diberi catatan'},mode:{luring:'Kunjungan langsung',daring:'Daring'},monitor:{perlu:'Perlu monitoring',aman:'Tidak perlu'},koord:{belum:'Belum berkoordinat',ada:'Sudah berkoordinat'}};
export var PK_TABS: Dok=[['beranda','Beranda'],['tempat','Tempat PKL'],['tugas','Penempatan'],['absen','Absensi'],['peta','Peta'],['jurnal','Jurnal'],['kunjungan','Monitoring'],['nilai','Nilai'],['cek','Kelengkapan'],['rekap','Rekap']];
export var PK_IKON: Dok={tempat:'<path d="M12 21s-6.5-5.600-6.500-11a6.500 6.500 0 0 1 13 0c0 5.4-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
 tugas:'<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6M16 11l2 2 3.500-4"/>',
 absen:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/>',
 jurnal:'<path d="M5 4.500h13v15H8a3 3 0 0 1-3-3zM9 9h6M9 12.500h6"/>',
 kunjungan:'<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="6" r="2.500"/><path d="M8.500 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.500"/>',
 nilai:'<path d="m12 4 2.400 5 5.400.700-4 3.800 1 5.400-4.800-2.700L7.200 19l1-5.400-4-3.800 5.400-.700z"/>',
 cek:'<path d="M4 7l1.700 1.700L9 5.500M4 16l1.700 1.700L9 14.500M12 7h8M12 16h8"/>',
 rekap:'<path d="M5 20V10M12 20V4M19 20v-7"/>',saya:'<circle cx="12" cy="8" r="3.500"/><path d="M5 20c0-3.900 3.100-7 7-7s7 3.100 7 7"/>'};
export function pkTabs(){return PK_TABS.concat(actRole()==='admin'?[['setelan','Pengaturan']]:[])}
export function pkIkon(k: Dok,n: Dok){return typeof svg==='function'?svg(PK_IKON[k],n):''}
export function pkMenuData(){return {tab:PK.tab,daftar:pkTabs().map(function(x: Dok){return {k:x[0],l:x[1],ikon:pkIkon(x[0],16)}})}}
export function pkRingkas(){return pkReact('ringkas','pk-r-ringkas',pkRingkasData)}
export function pkStaffView(){
 if(PK.tab==='setelan'&&actRole()!=='admin')PK.tab='tempat';
 try{sessionStorage.setItem('pkTab',PK.tab)}catch(e){}
 var f=({beranda:function(){return typeof pkTabBeranda==='function'?pkTabBeranda():''},tempat:pkTabTempat,tugas:pkTabTugas,absen:pkTabAbsen,peta:pkTabPeta,jurnal:pkTabJurnal,kunjungan:pkTabKunjungan,nilai:pkTabNilai,cek:pkTabCek,rekap:(globalThis as Dok).pkTabRekap,setelan:pkTabSetelan} as Dok)[PK.tab]||pkTabTempat;
 return pkReact('menu','pk-menu',pkMenuData)+(PK.tab==='beranda'?pkRingkas():'')+f();
}
export function pkTabTempat(){return pkReact('tabtempat','pk-tabtempat',pkTabTempatData())}
export function pkTabTugas(){return pkReact('tabtugas','pk-tabtugas',pkTabTugasData())}
export function pkTabAbsen(){return pkReact('tababsen','pk-tababsen',pkTabAbsenData())}
/* Koreksi banyak siswa sekaligus dari daftar "Tanpa keterangan" (misalnya ada kegiatan di sekolah). */
export function pkAlpaSimpan(b?: Dok): Dok{
 if(isLihat!()){toast('Peran ini hanya dapat melihat data.');return}
 const w=b.closest('details'),tgl=b.dataset.v,tipe=w.querySelector('select').value,cat=w.querySelector('input[type=text]').value.trim();
 const sids=Array.from(w.querySelectorAll('input[type=checkbox]:checked'),function(x?: Dok){return String(x.value)});
 if(!sids.length){toast('Pilih minimal satu siswa.');return}
 if(!cat){toast('Isi alasan atau keterangan.');return}
 const simpan=async function(){
  b.disabled=true;let gagal=0;
  for(const sid of sids){
   const g=pkTugasSiswa(sid);
   const id='kr_'+tgl.replace(/-/g,'')+sid.slice(0,24),lama=pkById('koreksi',id);
   const o=Object.assign({id:id,sid:sid,nama:pkNm(g),kelas:pkKl(g),sekolah:g.sekolah||'',tanggal:tgl,tipe:tipe,cat:cat,oleh:S.user.nama},lama&&lama.r?{r:lama.r}:null);
   if(!await pkPut('koreksi',o))gagal++;
  }
  toast(gagal?gagal+' koreksi belum terkirim. Dikirim ulang saat data dimuat lagi.':sids.length+' siswa dikoreksi.');render();
 };
 const pesan='Simpan koreksi?\n'+sids.length+' siswa pada '+pkTgl(tgl)+'.';
 if(typeof uiConfirm==='function')uiConfirm(pesan,{ok:'Simpan'}).then(function(ok?: Dok){if(ok)simpan()});else simpan();
}
export function pkUjiBuat(){
 if(actRole()!=='admin')return toast('Hanya admin.');
 var sid=(document.getElementById('pkuji-sid') as Dok||{}).value,tgl=(document.getElementById('pkuji-tgl') as Dok||{}).value,tg=sid&&pkTugasSiswa(sid);
 if(!tg||!/^\d{4}-\d{2}-\d{2}$/.test(tgl)||tgl>pkToday())return toast('Pilih siswa dan tanggal yang tidak melewati hari ini.');
 pkPut('absen',{id:uid(),sid:sid,nama:pkNm(tg),kelas:pkKl(tg),sekolah:tg.sekolah||'',tanggal:tgl,jam:pkJam(),tipe:'masuk',foto:'',cat:'Uji coba admin',tempatId:tg.tempatId,lokasi:'?',uji:true})
  .then(function(ok: Dok){toast(ok?'Data uji dibuat.':'Data uji tersimpan di perangkat, belum terkirim.');render()});
}
export function pkTabJurnal(){
 var d=pkTabJurnalData();
 return (typeof pkMingguKartu==='function'?pkMingguKartu():'')+pkReact('tabjurnal','pk-tabjurnal',d);
}
export function pkTabKunjungan(){return pkReact('tabkunjungan','pk-tabkunjungan',pkTabKunjunganData())}
export function pkTabNilai(){return pkReact('tabnilai','pk-tabnilai',pkTabNilaiData())}
export function pkTabCek(){return pkReact('tabcek','pk-tabcek',pkTabCekData())}
export function pkTabRekap(){return pkReact('tabrekap','pk-tabrekap',pkTabRekapData())}
export var PK_SEMESTER: Dok={DF:6,MEDINA:5};
export function pkSemesterTeks(k: Dok){var n=PK_SEMESTER[String(k||'').toUpperCase()];return n?n+(n%2?' (ganjil)':' (genap)'):'-'}
export function pkTingkatXII(kl: Dok){return /^\s*(XII|12)(?![IVX0-9])/i.test(String(kl||''))}
export function viewPkl(){
 if(!PK.loaded&&!PK.loading)setTimeout(pkLoad,0);
 var h=isStaff()?pkReact('judul','pk-kepala',pkJudulData):pkReactMod('js/pkl-siswa-react.js','PklSiswa','judul','pk-kepala',pkJudulData);
 if(PK.err.length)h+='<div class="err">'+PK.err.map(esc).join('<br>')+(PK.err.some(function(e: Dok){return /collection|not found|could not be found/i.test(e)})?'<br>Koleksi PKL belum dibuat di Appwrite. Jalankan: node tools/setup-appwrite.mjs --only=pkl,pkl_catat,pkl_nilai':'')+'</div>';
 if(PK.mode==='form')return h+pkFormView();
 if(PK.mode==='absen'&&!isStaff())return h+pkAbsenView();
 return h+pkDrafKartu()+(isStaff()?pkStaffView():pkSiswaView());
}
export function pkCekToggle(sid: Dok,key: Dok,val: Dok){
 var c=pkCekOf(sid)||{id:'cek_'+sid,sid:sid,items:{}};c.items=c.items||{};c.items[key]=!!val;
 var u=pkUser(sid);c.nama=u?u.nama:c.nama||'';pkPut('cek',c);
}
export function pkZoom(id: Dok){
 var a=pkById('absen',id)||pkById('jurnal',id);
 PklInti.foto.perbesar(a,a&&pkFotoSrc(a),{toast:toast,esc:esc});
}
export var PKB: Dok={id:''};
export function pkBimbingKunci(){return 'tbsm-pkl-bimb.'+((S.user&&S.user.id)||'')}
export function pkAdaBimbingan(){return PklInti.lanjut.adaBimbingan(pkList('tugas'),S.user.id)}
export function pkSiswaBukanXII(sid?: Dok){return !!S.user&&actRole()==='siswa'&&(sid==null||sid===S.user.id)&&!pkTingkatXII(S.user.kelas)}
export function pkSembunyi(){
 if(pkSiswaBukanXII())return true;
 if(!S.user||actRole()!=='guru')return false;
 if(pkAdaBimbingan())return false;
 try{return localStorage.getItem(pkBimbingKunci())==='0'}catch(e){return false}
}
export function pkCatatBimbingan(){
 if(!S.user||actRole()!=='guru')return;
 PKB.id=S.user.id;
 if(PK.err.length||(Cloud.on&&navigator.onLine===false))return;
 try{localStorage.setItem(pkBimbingKunci(),pkAdaBimbingan()?'1':'0')}catch(e){}
}
export function pkCekBimbingan(){
 if(!S.user||actRole()!=='guru'||PKB.id===S.user.id||PK.loading)return;
 var dulu=pkSembunyi();PKB.id=S.user.id;
 Promise.resolve(pkLoad()).then(function(){if(pkSembunyi()!==dulu&&(S.tab==='beranda'||S.tab==='pkl'))render()},function(){});
}
export function pkTabPeta(){
 return pkReact('tabpeta','pk-tabpeta',{tanggal:PK.ft||pkToday(),peta:pkPetaData()});
}
export var PK_REACT: Dok={};
export function pkReactMod(modul: Dok,glob: Dok,metode: Dok,id: Dok,data: Dok){
 var pasang=function(){var slot=document.getElementById(id);if(!slot)return null;var el=PK_REACT[id]||(PK_REACT[id]=document.createElement('div'));if(el.parentNode!==slot)slot.appendChild(el);slot.style&&(slot.style.minHeight='');return el};
 Promise.resolve().then(pasang);
 setTimeout(function(){
  var el=pasang();if(!el)return;
  muatMalas(modul).then(function(){(window as Dok)[glob][metode](el,typeof data==='function'?data():data)},function(e: Dok){el.textContent=e.message});
 },0);
 var lama=PK_REACT[id],t=lama&&lama.isConnected?lama.offsetHeight:0;
 return '<div id="'+id+'"'+(t?' style="min-height:'+t+'px"':'')+'></div>';
}
export function pkReact(metode: Dok,id: Dok,data: Dok){
 return pkReactMod('js/pkl-peta-react.js','PklPeta',metode,id,data?data:function(){return metode==='rekap'?pkBulananData():metode==='tempat'?pkTempatData():metode==='tugas'?pkTugasData():metode==='kunjungan'?pkKunjunganData():metode==='nilai'?pkNilaiData():metode==='jurnal'?pkJurnalData():metode==='cek'?pkCekData():metode==='absen'?pkAbsenData():metode==='rekapsiswa'?pkRekapData():pkCepatData()});
}

/* Pasang sambungan ke skrip lama. Urutan sama dengan js/pkl.js dahulu. */
export function pasangPenutup(){
 ICO.pkl='<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>';
 /* ---------- Saringan (select) per tab ----------
    Tiap tab daftar punya baris saringan dari satu tabel (PK_SARING). Pilihannya diambil dari data tab itu sendiri, dengan jumlah data di keterangannya,
    dan saringan yang nilainya sudah tidak ada otomatis dikosongkan. Keadaan disimpan di PK.flt[tab][atribut]. */
 /* ---------- Tampilan guru dan admin ---------- */
 /* Judul dan menu mengikuti tampilan Administrasi Akademik (kelas akd-*). Urutan tab = urutan tahap PKL. */
 PK_IKON.beranda='<path d="M4 11.500 12 5l8 6.500M6 10v9h12v-9M10 19v-5h4v5"/>';
 PK_IKON.peta='<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>';
 PK_IKON.setelan='<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>';
 /* seluruh tab digambar React (TabAbsen.tsx); di sini hanya datanya */
 /* ---------- Tampilan utama ---------- */
 var PK_CSS=document.createElement('style');
 PK_CSS.textContent='.pk-judul{display:flex;flex-direction:column;gap:10px;margin-bottom:12px}.pk-judul .akd-ctx{flex-wrap:wrap}'+
  '.stats.pk-stats{gap:8px}.stats.pk-stats .card{padding:8px 10px;gap:0;align-content:start}.pk-stats .label,.pk-stats .note{font-size:12px;line-height:1.3;margin:0}.pk-stats b{font-size:18px;line-height:1.35}'+
  '.pk-row{display:flex;gap:10px;align-items:flex-start}.pk-pv{width:150px;aspect-ratio:3/4;object-fit:cover;border-radius:14px;border:1px solid var(--line);flex:none}'+
  '.pk-th{width:44px;height:58px;object-fit:cover;border-radius:8px;cursor:zoom-in;flex:none;border:1px solid var(--line)}.pk-kosong{display:flex;align-items:center;justify-content:center;text-align:center;font-size:12px;color:var(--muted);background:var(--surface)}'+
  '.pk-bar{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0}.pk-bar .f{margin:0}.pk-ket{display:block;margin:4px 0 14px;font-size:12px;line-height:1.45;color:var(--muted)}#pk-tugas .dv>.note{line-height:1.65}#pk-tugas .dv>.note+div{margin-top:10px}.pk-ket[hidden]{display:none}.pk-sar{margin:8px 0}.pk-sar>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;min-height:40px;padding:0 12px;border:1px solid var(--line);border-radius:10px;font-size:14px;font-weight:600}.pk-sar>summary::-webkit-details-marker{display:none}.pk-sar>summary::after{content:"\\25BE";margin-left:auto;color:var(--muted);transition:transform .15s}.pk-sar[open]>summary::after{transform:rotate(180deg)}.pk-sar-n{font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--warn-bg,rgba(230,126,34,.15));color:var(--warn,#b8610f)}.pk-sar .pk-bar{margin:10px 0 4px}'+
  '.pk-bd-msg{border-left:4px solid var(--line);padding:6px 10px;margin:6px 0;border-radius:8px;background:var(--surface)}.pk-bd-msg.penting{border-left-color:var(--warn)}.pk-bd-msg.baru{border-left-color:var(--ok)}.pk-bd-msg b{display:block}'+
  '.pk-zoom{position:fixed;inset:0;z-index:1200;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:14px}.pk-zoom img{max-width:100%;max-height:100%;border-radius:12px}';
 PK_CSS.textContent+='main:has(#pk-kepala) :is(.note,.pk-bd-msg,.pk-bd-msg *){overflow-wrap:anywhere}main:has(#pk-kepala) :is(.pk-row>.grow,.pk-bd-msg,.card){min-width:0}';
 document.head.appendChild(PK_CSS);
 /* Jadwal penyelenggaraan: peserta tingkat XII; Darul Fatwa semester 6, Medina semester 5. */
 /* Pemeriksaan dan penyiapan data: react/src/features/pkl/siapSimpan.ts. */
 document.addEventListener('click',function(e: Dok){
  var b=e.target.closest&&e.target.closest('[data-act^="pkl-"]');if(!b||!S.user)return;
  var a=b.dataset.act,k=b.dataset.k,v=b.dataset.v;
  var tl=PklInti.sesiForm.tolak(a,k,{lihat:(isLihat as Dok)(),admin:actRole()==='admin',bolehTempatkan:function(){return pkBolehTempatkan()}});
  if(tl){toast(tl);return}
  if(a==='pkl-tab'){PK.tab=v;render()}
  else if(a==='pkl-new'){var Kj=k==='jurnal'&&!isStaff()?pkBolehJurnal(S.user.id):'';if(Kj){toast(Kj);return}pkFormBuka(k)}
  else if(a==='pkl-edit')pkFormBuka(k,v);
  else if(a==='pkl-cancel'){if(PK.mode==='form')pkDrafHapus();PK.mode='list';PK.f=null;PK.msg='';render()}
  else if(a==='pkl-save')pkSimpan();
  else if(a==='pkl-del'){
   var dk=k;var isi=dk==='tempat'?pkList('tugas').filter(function(x: Dok){return x.tempatId===v&&x.status==='aktif'}).length:0;
   if(isi){var pesan='Tempat PKL tidak bisa dihapus\n'+isi+' siswa masih ditempatkan di sini.\nPindahkan atau selesaikan penempatannya di tab Penempatan, lalu hapus lagi.';if(typeof uiInfo==='function')uiInfo(pesan,{ok:'Mengerti'});else toast(pesan);return}
   if(typeof uiConfirm==='function')uiConfirm('Hapus data ini?\nData yang dihapus tidak bisa dikembalikan.').then(function(ok: Dok){if(ok)pkDel(dk,v).then(render)});else pkDel(dk,v).then(render);
  }
  else if(a==='pkl-alpa')pkAlpaSimpan(b);
  else if(a==='pkl-uji')pkUjiBuat();
  else if(a==='pkl-absen')pkAbsenBuka();
  else if(a==='pkl-tipe')PklInti.layarAbsen.pilihJenis(PK,v,pkAbsenKunci(S.user.id),toast,function(){render()});
  else if(a==='pkl-draf-lanjut')pkDrafLanjut();
  else if(a==='pkl-draf-buang'){pkDrafHapus();render()}
  else if(a==='pkl-gps'){pkGps();render()}
  else if(a==='pkl-lok-gps')pkLokGps();
  else if(a==='pkl-fotoj'){var fj=document.querySelector('[data-pklfotoj]') as Dok;if(fj)fj.click()}
  else if(a==='pkl-fotoj-hapus'){PK.f.foto='';render()}
  else if(a==='pkl-surat-buka')pkSuratBuka(PK.f);
  else if(a==='pkl-surat-lihat')pkSuratBuka(pkById('tempat',v));
  else if(a==='pkl-surat-hapus'){PK.f.pksFile='';PK.f.pksHal='';render()}
  else if(a==='pkl-lok-peta')pkPeta();
  else if(a==='pkl-selfie'){
   var hd3=PK.f&&(PK.f.tipe==='masuk'||PK.f.tipe==='pulang');
   /* kamera langsung di dalam aplikasi (tanpa menyimpan ke galeri): selfie = kamera depan, foto bukti = kamera belakang */
   if(typeof ldOpenCam==='function')ldOpenCam(function(file: Dok){pklFotoTerima(file,null)},hd3?'user':'environment');
   else{var inp=document.querySelector('[data-pklfoto]') as Dok;if(inp)inp.click()}}
  else if(a==='pkl-absen-kirim')pkAbsenKirim();
  else if(a==='pkl-zoom')pkZoom(v);
  else if(a==='pkl-xls')pkXls();
  else if(a==='pkl-pdf-nilai'){if(!isStaff())return;pkPdfNilai(v==='semua'?(PK.vis.nilai||pkList('nilai').map(function(x: Dok){return x.sid})):[v])}
  else if(a==='pkl-flt-reset'){PK.flt[v]={};render()}
  else if(a==='pkl-koord-belum'){(PK.flt.tempat=PK.flt.tempat||{}).koord='belum';render()}
  else if(a==='pkl-koord-simpan')pkKoordSimpan(v)
  else if(a==='pkl-pdf-jurnal'){if(!isStaff()&&v!==S.user.id)return;pkPdfJurnal(v)}
 });
 document.addEventListener('input',function(e: Dok){
  var t=e.target;if(t&&t.dataset&&t.dataset.pkkoord){(PK.kq=PK.kq||{})[t.dataset.pkkoord]=t.value;return}
  if(!t||!t.dataset||PK.mode==='list')return;
  PklInti.isiForm.ketik(PK,t,pkLokTempel,pkLokIsi,pkDrafTunda,function(){return pkNilaiTeks(PK.f)});
 });
 document.addEventListener('toggle',function(e: Dok){var d=e.target;if(d&&d.getAttribute){if(d.getAttribute('data-pkd')==='daftar')PK.tOpen=!!d.open;var ts=d.getAttribute('data-pksar');if(ts)(PK.sarBuka=PK.sarBuka||{})[ts]=!!d.open}},true);
 document.addEventListener('change',function(e: Dok){
  if(e.target&&e.target.dataset&&e.target.dataset.pksurat!==undefined){pkSuratUnggah(e.target.files&&e.target.files[0]);return}
  var t=e.target;if(!t||!t.dataset||!S.user)return;
  if(t.dataset.pkset!==undefined){var sp: Dok={};sp[t.dataset.pkset]=t.value;pkSetSimpan(sp);return}
  if(t.dataset.pksetf!==undefined){var sf: Dok={};sf[t.dataset.pksetf]=t.checked?1:0;pkSetSimpan({foto:sf});return}
  if(t.dataset.pkfilter!==undefined&&t.tagName==='SELECT'){
   var pf=String(t.dataset.pkfilter).split(':');(PK.flt[pf[0]]=PK.flt[pf[0]]||{})[pf[1]]=t.value;render();
  }else if(t.dataset.pkl&&PK.f&&t.tagName==='SELECT'){
   PklInti.isiForm.pilih(PK,t,function(id: Dok){return pkById('tempat',id)},function(){return pkList('tugas')},pkDrafTunda,function(){render()});
  }else if(t.dataset.pklfoto!==undefined&&t.files&&t.files[0]){
   pklFotoTerima(t.files[0],t);
  }else if(t.dataset.pklfotoj!==undefined&&t.files&&t.files[0]){
   pkCompress(t.files[0],function(u: Dok){if(!u){PK.msg='Foto gagal diproses. Coba lagi.';render();return}PK.f.foto=u;PK.msg='';if(PK.mode==='form')pkDrafTunda();render()});
  }else if(t.dataset.pkft!==undefined){PK.ft=t.value;render()}
  else if(t.dataset.pkcek!==undefined){if((isLihat as Dok)()){toast('Peran ini hanya dapat melihat data.');t.checked=!t.checked;return}pkCekToggle(t.dataset.pkcek,t.dataset.i,t.checked)}
 });
 /* ---- Menu, tab, dan tombol kembali ---- */
 var _viewKatP=viewKatalog;
 viewKatalog=function(this: Dok){
  if(S.tab==='pkl'&&S.user)return (globalThis as Dok).viewPkl();
  return _viewKatP.apply(this,arguments);
 };
 if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('pkl')<0)NAVTABS.push('pkl');
 /* Menu PKL disembunyikan dari siswa bukan kelas XII, dan dari guru yang bukan pembimbing (tidak ada penempatan atas namanya, selain yang dibatalkan).
    Hasil terakhir diingat per akun agar menu tidak berkedip. Belum pernah diketahui (mis. offline) = tetap tampil. */
 /* PKL hanya untuk kelas XII: true bila yang login siswa bukan XII (dan sid, bila diisi, adalah dirinya). Data penempatan lama tidak dihapus. */
 /* Sekali per akun tiap aplikasi dibuka: ambil data PKL agar status pembimbing diketahui sebelum tab PKL dibuka. */
 var _renderP=render;
 (globalThis as Dok).render=function(this: Dok){
  if(S.user&&S.tab==='pkl'&&pkSembunyi())S.tab='beranda';
  pkCekBimbingan();
  _renderP.apply(this,arguments as Dok);
  try{
   if(!S.user)return;
   var sb=document.querySelector('.sbody');if(!sb||pkSembunyi()||sb.querySelector('[data-v="pkl"]'))return;
   var cur=S.tab==='pkl'?'pkl':'';
   var html='<button type="button" class="srow" data-act="menu" data-v="pkl"'+(cur?' aria-current="page"':'')+'><span class="ico">'+svg(ICO.pkl,22)+'</span><span class="st"><b>PKL</b><small>'+(isStaff()?'Tempat, penempatan, absensi selfie, nilai':'Absen selfie, jurnal, tempat PKL')+'</small></span>'+svg(ICO.chev,18)+'</button>';
   var ks=sb.querySelectorAll('[data-v^="kelas:"]'),ref=ks.length?ks[ks.length-1]:null;
   if(ref)ref.insertAdjacentHTML('afterend',html);else sb.insertAdjacentHTML('beforeend',html);
  }catch(err){}
 };
 window.addEventListener('load',function(){
  if(typeof bkBack!=='function')return;
  var b0=bkBack;
  bkBack=function(this: Dok){
   if(S.user&&S.tab==='pkl'&&PK.mode!=='list'&&!document.querySelector('.ui-ov,.pk-zoom')){PK.mode='list';PK.f=null;PK.msg='';render();return}
   return b0.apply(this,arguments);
  };
 });
 /* ---------- Tempat PKL, Kehadiran bulanan, dan Penempatan cepat (React-TS, berkas yang sama dengan Peta) ---------- */
 /* Penyisip: isi lama (React sudah tergambar) dipasang kembali segera setelah render() selesai, sebelum layar digambar,
    jadi daftar tidak kosong sekejap dan posisi gulir tidak melompat; data baru menyusul begitu modul siap. */
/* Pengingat, koreksi, dan foto absen: react/src/features/pkl/app/pengingat.ts. */
 /* ---------- Penyambung ---------- */
 if(typeof setInterval==='function')setInterval(function(){pkIngatCek()},5*60000);
 if(typeof setTimeout==='function')setTimeout(function(){pkIngatCek()},8000);
 document.addEventListener('visibilitychange',function(){if(document.hidden)pkDrafSimpan();else pkIngatCek()});
 window.addEventListener('pagehide',function(){pkDrafSimpan()});
 document.addEventListener('click',function(e: Dok){
  var b=e.target.closest&&e.target.closest('[data-act^="pkl-ingat-"]');if(!b||!S.user)return;
  if(b.dataset.act==='pkl-ingat-kal')pkKalender();
  else if(b.dataset.act==='pkl-ingat-izin'&&typeof Notification!=='undefined')Notification.requestPermission().then(function(){pkIngatCek();render()});
 });
 /* dipasang paling luar setelah semua skrip (arsip absen juga membungkus pkList), agar absen arsip ikut terkoreksi */
 if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('load',function(){
  var asal=pkList;(globalThis as Dok).pkList=function(k: Dok){var L=asal(k);if(k!=='absen')return L;var K=asal(isStaff()?'koreksi':'koreksisiswa');return K.length?pkTerapkanKoreksi(L,K):L};
 });
}
