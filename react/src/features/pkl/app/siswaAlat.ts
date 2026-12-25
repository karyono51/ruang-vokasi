import { pkToday, pkJam, pkAbsId, pkList, pkById, pkSlug, pkLoad, pkPut, pkTugasSiswa, pkJarak } from './dataOrang';
import { pkRepoDrive } from './repo';
/* Pengaturan, koordinat, surat perjanjian, aturan absen, dan draf PKL. Dipindah dari js/pkl.js; dibangun ke js/pkl-layar-react.js. */
/* ---------- Pengaturan PKL (admin) ----------
   Satu dokumen jenis 'setelan' per sekolah di koleksi pkl (dibaca semua pengguna login, ditulis guru/admin): zona absen, foto wajib per item, daftar tempat untuk siswa. */
export const PK_SET0: Dok={tolak:'tolak',daftar:'belum',foto:{masuk:1,pulang:1,izin:0,sakit:0,jurnal:1}};
export function pkSet(){return PklInti.petaSetelan.setelan(pkList('setelan')[0]||{},PK_SET0.foto)}
export function pkFotoWajib(k: Dok){return !!pkSet().foto[k]}
export function pkSetSimpan(p: Dok){
 if(actRole()!=='admin')return;
 const o=PklInti.lain2.setelan(pkList('setelan')[0],function(){return (typeof schKode==='function'&&schKode()) as string},p,function(){return pkSet().foto});
 pkPut('setelan',o).then(function(ok: Dok){toast(ok?'Pengaturan tersimpan.':'Pengaturan tersimpan di perangkat, akan dikirim saat online.');render()});
 render();
}
export function pkTabSetelan(){return pkReact('setelan','pk-r-setelan',pkSetelanData)}
export function pkSetelanData(){return PklInti.petaSetelan.dataSetelan(pkSet())}

/* ---------- Koordinat tempat PKL: lokasi saya, peta, atau tempel dari Google Maps ----------
   Peta memakai Leaflet + OpenStreetMap, dimuat dari CDN hanya saat tombol "Pilih di peta" diketuk (tidak menambah beban halaman lain). */
export const PK_LEAF: Dok={css:'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',js:'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
 cssSri:'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=',jsSri:'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='};
export function pkLokData(){return {t:'lok',k:'_lok',ket:PK.lokMsg||'Atau tempel koordinat dari Google Maps (mis. -6.9175, 107.6191) ke kolom Lintang.'}}
export function pkEnvLok(){return {pk:function(){return PK},render:function(){render()},toast:function(m: Dok){toast(m)},galat:function(e: Dok){return pkLokGalat(e)}}}
export function pkLokIsi(lat: Dok,lng: Dok,msg: Dok){PklInti.tombolForm.lokIsi(pkEnvLok(),lat,lng,msg)}
export function pkLokGalat(e: Dok){return PklInti.petaSetelan.galatLokasi(e)}
export function pkLokGps(){PklInti.tombolForm.lokGps(pkEnvLok())}
/* "-6.9175, 107.6191" atau tautan Google Maps lengkap (…@-6.9,107.6,17z, …!3d-6.9!4d107.6, ?q=-6.9,107.6) di kolom Lintang dipecah otomatis ke Lintang dan Bujur.
   Tautan pendek (maps.app.goo.gl) tidak bisa dibaca dari peramban: pkLokPendek memberi tahu agar koordinatnya disalin dari Maps. */
export function pkLokTempel(v: Dok){return PklInti.lokTempel(v)}
export function pkLokPendek(v: Dok){return /https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(String(v||''))}
/* tautan pendek dibaca lewat fungsi foto-drive */
export function pkLokBuka(v: Dok){
 if(typeof Cloud==='undefined'||!Cloud.on||typeof ldCall!=='function')return Promise.reject(new Error('Tautan pendek butuh koneksi ke server. Salin angka koordinatnya.'));
 return pkRepoDrive({action:'peta',url:String(v).trim()}).then(function(r: Dok){return [r.lat,r.lng]},function(e: Dok){throw /Aksi tidak dikenal/.test(e.message)?new Error('Fungsi foto-drive belum diperbarui. Deploy ulang dulu.'):e});
}
/* isian cepat koordinat di daftar Tempat PKL: simpan langsung tanpa membuka formulir */
export function pkKoordSimpan(id: Dok): Dok {
 return PklInti.tombolForm.koordSimpan({lihat:function(){return isLihat!()},toast:function(m: Dok){toast(m)},render:function(){render()},isian:function(){return PK.kq||(PK.kq={})},
  tempat:function(){return pkById('tempat',id)},hitung:function(o: Dok,v: Dok){return PklInti.lain2.koordinat(o,v,pkLokTempel,pkLokPendek)},
  bukaTautan:function(v: Dok){return pkLokBuka(v)},ulang:function(): Dok {return pkKoordSimpan(id)},taruh:function(o: Dok){return pkPut('tempat',o)}},id);
}
export function pkLeaflet(cb: Dok){PklInti.petaPilih.muatLeaflet(PK,PK_LEAF,cb)}
export function pkPeta(){PklInti.petaPilih.pilih({f:PK.f,muat:pkLeaflet,pakai:pkLokIsi})}

/* ---------- Surat perjanjian (PDF) ----------
   Pemindai kamera sudah dihapus dari aplikasi. Surat yang sudah terlanjur terlampir (pksFile: 'drive:<fileId>' atau data lokal) tetap
   bisa dibuka dan dilepas; surat baru diunggah sebagai berkas PDF dari HP (guru/admin). */
export function pkSuratData(f: Dok){return {t:'surat',k:'_surat',ada:!!f.pksFile,hal:Number(f.pksHal)||0,boleh:!isLihat!()}}
// Surat yang baru diunggah disimpan di memori: server baru mau mengirimnya setelah data tempat PKL disimpan.
let suratBaru: Dok = null;
export function pkSuratUnggah(file: Dok){
 PklInti.tombolForm.suratUnggah({pk:function(){return PK},render:function(){render()},toast:function(m: Dok){toast(m)},lihat:function(){return isLihat!()},
  kirim:typeof ldCall==='function'?function(p: Dok){return pkRepoDrive(p).then(function(x: Dok){suratBaru={id:'drive:'+x.fileId,data:p.data};return x})}:null},file);
}
export function pkBukaPdf(dataUrl: Dok,nama: Dok){
 // eslint-disable-next-line prefer-const
 let a=String(dataUrl).split(','),b=atob(a[1]||''),u=new Uint8Array(b.length),i;
 for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([u],{type:'application/pdf'})),w=window.open(url,'_blank');
 if(!w){const l=document.createElement('a');l.href=url;l.download=nama||'surat-perjanjian.pdf';document.body.appendChild(l);l.click();l.remove()}
 setTimeout(function(){URL.revokeObjectURL(url)},60000);
}
export function pkSuratBuka(t: Dok){
 if(!t)return;
 const H=PklInti.lanjut.sumberSurat(t,function(n: Dok){return pkSlug(n,30)},typeof ldCall==='function');
 if(H.cara==='data')return pkBukaPdf(H.data,H.nama);
 if(H.cara==='drive'&&suratBaru&&t.pksFile===suratBaru.id)return pkBukaPdf(suratBaru.data,H.nama);
 if(H.cara==='drive'){
  toast('Mengambil surat perjanjian…');
  pkRepoDrive({action:'getpks',docId:t.id,fileId:H.fileId}).then(function(r: Dok){pkBukaPdf(r.data,H.nama)}).catch(function(e: Dok){toast((e&&e.message)||'Surat tidak bisa dibuka.')});
  return;
 }
 toast('Belum ada surat perjanjian terlampir.');
}

/* ---------- Absen dengan selfie ---------- */
export function pkAlatGps(){
 return {geo:navigator.geolocation,isi:function(g: Dok,pesan: Dok){PK.gps=g;PK.gpsMsg=pesan},gambar:function(){render()},diAbsen:function(){return S.tab==='pkl'&&PK.mode==='absen'}};
}
export function pkGps(){PklInti.perangkat.gps(pkAlatGps())}
export function pkCompress(file: Dok,cb: Dok,cap: Dok){PklInti.perangkat.kecilkan(file,cb,cap||(pkToday()+' '+pkJam()),PKFOTO)}
/* Shift malam: pulang setelah tengah malam dicatat pada tanggal masuknya (masuk belum pulang, kurang dari 18 jam). */
export function pkMasukMalam(sid: Dok){return PklInti.masukMalam(pkList('absen'),sid,pkToday(),Date.now())}
/* Masa PKL: absen harian kelas (js/absen-selfie.js) berlaku di luar masa ini, dan selama masa ini absen lewat Selfie PKL.
   pkSedangPkl = PKL berjalan SEKARANG (penempatan aktif, tanggal di antara Mulai dan Selesai) -> penempatan, atau null.
   pkMasaPkl = tanggal itu tercakup masa PKL siswa (untuk rekap harian lampau; penempatan yang sudah selesai tetap dihitung menurut tanggalnya). */
export function pkSedangPkl(sid: Dok,tgl: Dok){
 if(pkSiswaBukanXII(sid))return null;   /* tetap absen kelas biasa */
 return PklInti.lanjut.sedangPkl(pkTugasSiswa(sid),tgl||pkToday());
}
export function pkMasaPkl(sid: Dok,tgl: Dok){return PklInti.lanjut.masaPkl(pkList('tugas'),sid,tgl)}
/* Kunci absen: sebelum Mulai PKL semua jenis terkunci; sesudahnya jenis yang sudah tercatat terkunci (aturan sama dengan pemeriksaan di pkAbsenKirim) */
export function pkAbsenKunci(sid: Dok){
 const t=pkToday();
 return PklInti.kunci.absen({hariIni:t,tugas:pkTugasSiswa(sid),malam:pkMasukMalam(sid),absen:pkList('absen').filter(function(x: Dok){return x.sid===sid}),
  sedangPkl:function(){return pkSedangPkl(sid,t)},label:PK_TIPE});
}
/* Jurnal baru siswa dibuka setelah absen masuk pada tanggal itu (atau, lewat tengah malam, masuk kemarin yang belum pulang). Alasan kosong = boleh. Server memeriksa aturan yang sama (functions/foto-drive/src/catat.js). */
export function pkBolehJurnal(sid: Dok,tgl: Dok){
 return PklInti.bolehJurnal({tugas:pkTugasSiswa(sid),hariIni:pkToday(),tanggal:tgl,sedangPkl:function(t: Dok){return pkSedangPkl(sid,t)},malam:function(){return pkMasukMalam(sid)},
  sudahMasuk:function(t: Dok){return pkList('absen').some(function(x: Dok){return x.sid===sid&&x.tanggal===t&&x.tipe==='masuk'&&!x.uji})}});
}
export function pkAbsenTerbuka(K: Dok){return ['masuk','pulang','izin','sakit'].filter(function(k: Dok){return !K[k]})}
/* Draf isian formulir: tersimpan otomatis di perangkat agar tidak hilang saat aplikasi ditutup atau dimuat ulang (tab dibuang peramban) */
export const PK_DRAF: Dok='tbsm-pkl-draf',PK_DRAFNAMA={jurnal:'Jurnal kegiatan',jurnalcat:'Catatan jurnal',tempat:'Tempat PKL',tugas:'Penempatan',kunjungan:'Kunjungan',nilai:'Nilai'};
export function pkDrafBaca(){try{return PklInti.lain2.drafSah(localStorage.getItem(PK_DRAF),S.user?S.user.id:undefined)}catch{return null}}
export function pkDrafHapus(){clearTimeout(PK.drafT);PK.drafKotor=0;try{localStorage.removeItem(PK_DRAF)}catch{}}
export function pkDrafSimpan(){PklInti.sesiForm.drafSimpan(pkSesi())}
export function pkDrafTunda(){PK.drafKotor=1;clearTimeout(PK.drafT);PK.drafT=setTimeout(pkDrafSimpan,500)}
export function pkDrafData(){return PklInti.isiForm.draf(pkDrafBaca(),PK_DRAFNAMA)}
export function pkDrafKartu(){
 const d=pkDrafData();if(!d)return '';
 return isStaff()?pkReact('draf','pk-draf',function(){return d}):pkReactMod('js/pkl-siswa-react.js','PklSiswa','draf','pk-draf',d as Dok);
}
export function pkDrafLanjut(){PklInti.isiForm.lanjutDraf(PK,pkDrafBaca(),pkFormBuka,function(){render()})}
export function pkAbsenBuka(){
 const me=S.user.id;
 PklInti.layarAbsen.buka(PK,PklInti.perangkat.pilihBuka(me,pkToday(),pkAbsenKunci(me),pkList('absen'),function(){return !!pkMasukMalam(me)}),toast,pkGps,function(){render()});
}
export function pkAbsenFormData(){
 const f=PK.f||{},tg=pkTugasSiswa(S.user.id),tp=tg&&pkById('tempat',tg.tempatId);
 return PklInti.dataFormAbsen({sesi:PK.absenSesi,tanggal:pkToday(),jam:pkJam(),f:f,tempat:tp,wajib:pkFotoWajib(f.tipe),tolak:pkSet().tolak,berkoordinat:pkTempatBerkoordinat(tp),
  gps:PK.gps,gpsPesan:PK.gpsMsg,jenis:PK_TIPE,ikonKamera:svg(ICO.camera||'',18),pesan:PK.msg,kirim:PK.kirim,kunci:pkAbsenKunci(S.user.id),jarak:pkJarak});
}
export function pkAbsenView(){return pkReactMod('js/pkl-siswa-react.js','PklSiswa','absenform','pk-absenform',pkAbsenFormData)}
export function pkTempatBerkoordinat(tp: Dok){return !!(tp&&tp.lat&&tp.lng&&!isNaN(+tp.lat)&&!isNaN(+tp.lng))}
/* Lokasi dianggap segar bila dibaca kurang dari 90 detik lalu; bila tidak, dibaca ulang sebelum zona absen masuk/pulang diperiksa. */
export function pkGpsSegar(cb: Dok){PklInti.perangkat.gpsSegar(pkAlatGps(),cb)}
export function pkAbsenKirim(){
 PklInti.layarAbsen.kirim({PK:PK,user:function(){return S.user},hariIni:pkToday,jam:function(){return pkJam()},peran:actRole,tugas:pkTugasSiswa,tempat:function(id: Dok){return pkById('tempat',id)},
  wajib:pkFotoWajib,tolak:function(){return pkSet().tolak},berkoordinat:pkTempatBerkoordinat,kunci:pkAbsenKunci,malam:pkMasukMalam,absen:function(){return pkList('absen')},nama:PK_TIPE,jarak:pkJarak,
  id:pkAbsId,simpan:function(o: Dok){return pkPut('absen',o)},muat:function(){pkLoad()},gpsSegar:function(cb: Dok){pkGpsSegar(cb)},gambar:function(){render()},toast:function(m: Dok){toast(m)},tunggu:function(cb: Dok,ms: Dok){setTimeout(cb,ms)}});
}

