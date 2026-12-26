import { pkSedangJalan } from './cetakPkl';
/* Data, orang dan tempat, rekap kehadiran, dan pilihan PKL. Dipindah apa adanya dari js/pkl.js (tahap 3). */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { PKC, PK_KOLEKSI, pkRepoAmbil, pkRepoBaru, pkRepoDaftar, pkRepoDrive, pkRepoHapus, pkRepoKueri, pkRepoTimpa, pkRepoUbah, pkUploadFoto } from './repo';
import { pkoNis } from './io';
import { pkSet } from './siswaAlat';
/* ---------- Data ---------- */
declare const PKKEY: Dok;
declare const ymd: Dok;
declare const schAkunOk: Dok;
declare const hasRole: Dok;
declare const akunTampil: Dok;
declare const bpO: Dok;
declare const bpG: Dok;
declare const bpNorm: Dok;
declare const bpFlat: Dok;
declare const pkCatatBimbingan: Dok;
declare const pkTempatSaya: Dok;

export function pkToday(): Dok{return ymd(Date.now())}
export function pkJam(ts?: Dok): Dok{return PklInti.bagian3.jam(ts)}
export function pkAbsId(sid?: Dok,tgl?: Dok,tipe?: Dok): Dok{return PklInti.bagian3.absId(sid,tgl,tipe,uid)}
/* Selisih (menit) antara jam server ($createdAt, tersimpan di a.dibuat) dan jam perangkat siswa saat menekan Kirim (ts, epoch ms, tidak bergantung zona waktu).
   Positif: server menerima lebih lambat (offline atau jam HP mundur). Negatif: jam HP lebih maju dari server (tidak bisa disebabkan offline). */
export function pkSelisihMnt(a?: Dok): Dok{return PklInti.tanda.selisihMenit(a)}
export function pkFmtMnt(m?: Dok): Dok{return PklInti.tanda.fmtMenit(m)}
export function pkOk(o?: Dok): Dok{return typeof schAkunOk==='function'?schAkunOk({sekolah:o.sekolah||''}):true}
export function pkListAsli(k?: Dok): Dok[]{return PK.D[k].filter(pkOk)}
export function pkByIdAsli(k?: Dok,id?: Dok): Dok{return PK.D[k].filter(function(x?: Dok){return x.id===id})[0]||null}
export function pkSaveLocal(): Dok{
 const out=PklInti.muatData.salinan(PK.D,Cloud.on);
 try{localStorage.setItem(PKKEY,out)}catch{toast('Penyimpanan perangkat penuh: data PKL tidak tersalin di perangkat.')}
}
export function pkLoadLocal(): Dok{
 try{PklInti.muatData.pulihkan(PK.D,localStorage.getItem(PKKEY))}catch{}
}
export function pkPack(k?: Dok,o?: Dok): Dok{return PklInti.antrean.kemas(k,o,S.user&&S.user.id)}
export function pkParse(d?: Dok): Dok{return PklInti.antrean.urai(d)}
export function pkSlug(x?: Dok,n?: Dok): Dok{return PklInti.bagian3.slug(x,n)}
export function pkFotoOk(s?: Dok): Dok{return PklInti.foto.fotoOk(s)}
export function pkAlatFoto(): Dok{return {antre:PKD,bisaUnduh:function(){return typeof ldCall==='function'},
 ambil:function(docId?: Dok,id?: Dok,tgl?: Dok){return pkRepoDrive({action:'getpkl',docId:docId,fileId:id,tanggal:tgl})},segarkan:function(){if(S.tab==='pkl'&&PK.mode!=='form')render()}}}
export function pkFotoSrc(a?: Dok): Dok{return PklInti.foto.sumber(pkAlatFoto(),a)}
export function pkPump(): Dok{PklInti.foto.pompa(pkAlatFoto())}
/* Tulisan siswa ke pkl_catat lewat Function (aksi 'catat'). false = Function lama, pakai jalur langsung. */
/* staf: catatan dan nilai PKL baru membawa izin label sekolahnya, dan pembuatnya tetap bisa membaca dokumennya sendiri
   (penting setelah izin koleksi guru dikunci, tools/kunci-pkl.mjs). Izin per pembimbing disetel server: izin-sekolah.mjs --pkl-bimbing. */
export function pkRemote(k?: Dok,o?: Dok): Dok{return PklInti.alur.remote(pkAlur(),k,o)}
export function pkAlur(): Dok{
 return {aktif:function(){return Cloud.on},siap:function(){return !!(Cloud.on&&Cloud.db)},data:function(){return PK.D},koleksi:PKC,staf:function(){return isStaff()},
  foto:pkUploadFoto,ambil:pkRepoAmbil,timpa:pkRepoTimpa,baru:pkRepoBaru,ubah:pkRepoUbah,urai:pkParse,kemas:pkPack,simpan:pkSaveLocal,bukanMilik:pkBukanMilik,remote:pkRemote,
  saya:function(){return S.user&&S.user.id},sekolah:function(){return typeof schKode==='function'?schKode():''}};
}
/* Antrean hanya dikirim oleh pemilik catatan. Catatan lama tanpa pm: guru tidak mengirim catatan siswa (kecuali koreksi kr_ buatan staf). */
export function pkBukanMilik(o?: Dok): Dok{return PklInti.antrean.bukanMilik(o,S.user&&S.user.id,actRole())}
export function pkFlush(): Promise<any>{return PklInti.alur.kuras(pkAlur())}
export const PK_PENUH=24*3600000;
export const PK_INC='tbsm-pkl-inc3';
export function pkIncBaca(): Dok{try{return JSON.parse(localStorage.getItem(PK_INC)||'null')}catch{return null}}
export function pkIncTulis(o?: Dok): Dok{try{localStorage.setItem(PK_INC,JSON.stringify(o))}catch{}}
/* Validasi dokumen dari server (skema di react/src/features/pkl/skema.ts). Hanya melaporkan, data tetap dipakai. */
export function pkPeriksa(rows?: Dok): Dok{
 if(typeof PklInti==='undefined'||!PklInti.periksa)return;
 const m=PklInti.periksa(rows);if(!m.length)return;
 console.warn('PKL: dokumen tidak sesuai skema',m);
 if(actRole()==='admin')toast(m.length+' data PKL tidak sesuai format. Data tetap ditampilkan.');
}
export function pkLoad(): Dok{
 return PklInti.muatData.muat({PK:PK,saya:function(){return S.user&&S.user.id},cloud:function(){return Cloud.on},siap:function(){return Cloud.on&&Cloud.db&&navigator.onLine!==false},
  lokal:pkLoadLocal,kuras:pkFlush,staf:function(){return isStaff()},inc:pkIncBaca,tulisInc:pkIncTulis,hapusInc:function(){try{localStorage.removeItem(PK_INC)}catch{}},db:CFG.DB,penuh:PK_PENUH,koleksi:PKC,semua:PK_KOLEKSI,
  kueri:function(a?: Dok,b?: Dok,c?: Dok){return pkRepoKueri(a,b,c)},daftar:function(c?: Dok,q?: Dok){return pkRepoDaftar(c,q)},urai:pkParse,periksa:pkPeriksa,simpan:pkSaveLocal,
  selesai:function(){if(typeof pkSalinKoreksiLama==='function')pkSalinKoreksiLama();if(typeof pkCatatBimbingan==='function')pkCatatBimbingan();if(S.tab==='pkl')render()}});
}
/* Koreksi absen disalin ringkas ke koleksi pkl supaya siswa ikut melihatnya (pkl_nilai hanya untuk staf). */
export function pkPut(k?: Dok,o?: Dok): Promise<any>{const p=PklInti.alur.taruh(pkAlur(),k,o);return k==='koreksi'?pkDenganSalinan(p,o):p}
export function pkDenganSalinan(p?: Dok,o?: Dok): Promise<any>{return Promise.all([p,pkSalinKoreksi([o])]).then(function(r?: Dok){return r[0]&&r[1]})}
export async function pkSalinKoreksi(K?: Dok): Promise<boolean>{
 let beres=true;
 for(const k of K){
  const lama=PK.D.koreksisiswa.filter(function(x?: Dok){return x.id===k.id})[0],s=Object.assign({},PklInti.lain.salinanKoreksi(k),lama&&lama.r?{r:lama.r}:null);
  if(!await PklInti.alur.taruh(pkAlur(),'koreksisiswa',s))beres=false;
 }
 return beres;
}
/* koreksi yang dibuat sebelum ada salinan (atau dari HP lain yang belum diperbarui) disalin sekali setelah muat */
export function pkSalinKoreksiLama(): Dok{
 if(!PK.D.koreksisiswa||!S.user||!isStaff()||(typeof isLihat==='function'&&isLihat())||PK.err.length)return;
 const K=PklInti.lain.koreksiBelumDisalin(pkListAsli('koreksi'),pkListAsli('koreksisiswa'));
 if(K.length)pkSalinKoreksi(K).catch(function(){});
}
export async function pkDelAsli(k?: Dok,id?: Dok): Promise<void>{
 if(typeof isLihat==='function'&&isLihat()){toast('Peran ini hanya dapat melihat data.');return}
 const hapus=function(j?: Dok){return PklInti.muat.hapus(function(){return PK.D[j]},id,{server:!!Cloud.on,hapusServer:function(){return pkRepoHapus(PKC[j],id) as Promise<boolean>},simpan:pkSaveLocal,pesan:toast})};
 await hapus(k);
 if(k==='koreksi'&&!PK.D.koreksi.some(function(x?: Dok){return x.id===id}))await hapus('koreksisiswa');
}

/* ---------- Orang dan tempat ---------- */
export function pkSiswaAll(): Dok[]{return S.users.filter(function(u?: Dok){return hasRole(u,'siswa')&&u.aktif!==false&&(typeof schAkunOk!=='function'||schAkunOk(u))&&akunTampil(u)}).sort(function(a?: Dok,b?: Dok){return String(a.nama).localeCompare(String(b.nama),'id')})}
/* Rekap kelas utuh: akun contoh (Siswa, Siswa X/XI/XII, Siswa 1) tidak ikut; urut kelas lalu NIS */
/* Akun contoh (Siswa, Siswa XII, ...) tidak ikut rekap. Di peta, daftar belum absen, dan hitungan harian hanya admin yang melihatnya (aturan sama dengan absen selfie kelas), supaya guru tidak mengira ada siswa yang belum absen. */
export function pkContohTersembunyi(g?: Dok): Dok{return !akunTampilNama(pkNm(g))}
export function pkAkunUmum(nama?: Dok): Dok{return akunContohByNama(nama)}
export function pkNisSiswa(u?: Dok): Dok{if(!u)return '';let n='';try{n=typeof pkoNis==='function'?pkoNis(u):(typeof akNis==='function'?akNis(u):'')}catch{}return n||''}
export function pkBandingNis(a?: Dok,b?: Dok): Dok{return PklInti.bagian3.bandingNis(a,b)}
export function pkRosterSiswa(): Dok[]{return pkSiswaAll().filter(pkPeserta)}
export function pkGuruAll(): Dok[]{return S.users.filter(function(u?: Dok){return hasRole(u,'guru')&&u.aktif!==false&&(typeof schAkunOk!=='function'||schAkunOk(u))}).sort(function(a?: Dok,b?: Dok){return String(a.nama).localeCompare(String(b.nama),'id')})}
export function pkUser(id?: Dok): Dok{return S.users.filter(function(u?: Dok){return u.id===id})[0]||null}
export function pkTugasSiswa(sid?: Dok): Dok{return PklInti.tugasSiswa(pkList('tugas'),sid)}
/* Penempatan tersimpan di koleksi pkl yang dapat dibaca semua pengguna login, jadi tanpa nama siswa: nama dan kelas diambil dari akun lewat sid. */
export function pkNm(o?: Dok): Dok{const u=pkUser(o.sid);return (u&&u.nama)||o.nama||'(siswa tidak ditemukan)'}
export function pkKl(o?: Dok): Dok{const u=pkUser(o.sid);return (u&&u.kelas)||o.kelas||''}
export function pkTempatNama(id?: Dok): Dok{const t=pkById('tempat',id);return t?t.nama:'(tempat dihapus)'}
export function pkJarak(a?: Dok,b?: Dok,c?: Dok,d?: Dok): Dok{return PklInti.jarak(a,b,c,d)}
export function pkPksStatus(t?: Dok): Dok{return PklInti.statusPks(t,pkToday())}
export function pkKunjunganAkhir(tid?: Dok): Dok{return PklInti.kunjunganAkhir(pkList('kunjungan'),tid)}
export function pkHariSejak(tgl?: Dok): Dok{return PklInti.bagian3.hariSejak(tgl,tgl&&pkToday())}

/* ---------- Rekap kehadiran ---------- */
/* Hari kerja mengikuti kebijakan tiap bengkel: deretan angka hari (0=Minggu ... 6=Sabtu). Kosong = Senin-Jumat. */
export const PK_HARI=[['12345','Senin - Jumat'],['123456','Senin - Sabtu'],['234560','Selasa - Minggu (libur Senin)'],['012346','Libur hari Jumat saja'],['0123456','Setiap hari']];
/* Jadwal = 'angkahari|tanggal libur,...': libur sekolah (Pengaturan) dan libur mendadak bengkel (formulir tempat). */
export function pkIso(d?: Dok): Dok{return PklInti.iso(d)}
export function pkTglLibur(teks?: Dok): Dok{return PklInti.tglLibur(teks)}
export function pkHariTempat(tid?: Dok): Dok{
 const t=pkById('tempat',tid),l=pkTglLibur((typeof pkSet==='function'?pkSet().libur||'':'')+'\n'+((t&&t.libur)||''));
 return ((t&&t.hari)||'12345')+(l.length?'|'+l.join(','):'');
}
/* Aturan hitung ada di react/src/features/pkl/aturan.ts (js/pkl-inti.js); di sini hanya mengambil datanya. */
export function pkMasukKerja(tgl?: Dok,jadwal?: Dok): Dok{return PklInti.masukKerja(tgl,jadwal)}
export function pkHariKerja(a?: Dok,b?: Dok,hari?: Dok): Dok{return PklInti.hariKerja(a,b,hari)}
export function pkRekap(sid?: Dok): Dok{
 const t=pkTugasSiswa(sid),A=pkList('absen').filter(function(x?: Dok){return x.sid===sid&&!x.uji});
 return PklInti.rekap(t,A,pkToday(),pkHariTempat(t&&t.tempatId));
}
export function pkAlpa(sid?: Dok): Dok{
 const t=pkTugasSiswa(sid),A=pkList('absen').filter(function(x?: Dok){return x.sid===sid&&!x.uji});
 return PklInti.tanggalAlpa(t,A,pkToday(),pkHariTempat(t&&t.tempatId));
}
export function pkNilaiAkhir(n?: Dok): Dok{return PklInti.nilaiAkhir(n)}
export function pkPredikat(v?: Dok): Dok{return PklInti.predikat(v)}

/* ---------- Pilihan (select) ----------
   Semua <select> PKL (isian formulir, saringan tab, dan pengaturan) dibuat lewat SATU pembangun bersama, bpSelect di js/komponen.js,
   supaya lembar pilihan buatan aplikasi (js/bank-pilihan.js) terpakai penuh: judul lembar (data-judul), keterangan kecil tiap pilihan
   (data-ket), kelompok (optgroup), pilihan kosong terpisah (value=""), pilihan nonaktif, dan kotak Cari (otomatis bila 8 pilihan atau lebih).
   Di sini hanya nama pendek PKL yang meneruskan ke pembangun itu, jadi sisa kode PKL tidak berubah. Bentuk data dan opsi: lihat komponen.js. */
export function pkO(v?: Dok,l?: Dok,ket?: Dok,off?: Dok): Dok{return bpO(v,l,ket,off)}
export function pkG(g?: Dok,o?: Dok): Dok{return bpG(g,o)}
export function pkNorm(L?: Dok): Dok{return bpNorm(L)}
export function pkFlat(L?: Dok): Dok{return bpFlat(L)}
export function pkSelectHtml(attr?: Dok,L?: Dok,cur?: Dok,opt?: Dok): Dok{return bpSelect(attr,L,cur,opt)}
export function pkUrutNama(a?: Dok,b?: Dok): Dok{return String(a.nama).localeCompare(String(b.nama),'id')}
export function pkAktifTugas(sid?: Dok,exc?: Dok): Dok{return pkList('tugas').filter(function(t?: Dok){return t.sid===sid&&t.status==='aktif'&&t.id!==exc})[0]||null}
export function pkTerisi(tid?: Dok,exc?: Dok): Dok{return PklInti.terisi(pkList('tugas'),tid,exc)}
/* hanya penempatan aktif yang sedang berjalan hari ini (dasar aturan monitoring; yang belum mulai tidak perlu dipantau) */
export function pkTerisiJalan(tid?: Dok,exc?: Dok): Dok{const t=pkToday();return pkList('tugas').filter(function(g?: Dok){return g.tempatId===tid&&g.status==='aktif'&&g.id!==exc&&pkSedangJalan(g,t)}).length}
export function pkBimbing(gid?: Dok,exc?: Dok): Dok{return PklInti.bimbingan(pkList('tugas'),gid,exc)}
/* Siswa. ctx 'tugas': yang belum punya penempatan aktif lebih dulu, yang sudah punya dinonaktifkan (aturan satu penempatan aktif). ctx 'nilai': belum dinilai, sudah dinilai, belum ditempatkan. */
export function pkOptSiswa(ctx?: Dok,f?: Dok): Dok{
 return PklInti.bagian3.optSiswa({ctx:ctx,id:f&&f.id,sid:f&&f.sid,bimbingan:pkSidSaya(),siswa:pkSiswaAll(),peserta:pkPeserta,nilai:function(s?: Dok){return pkList('nilai').filter(function(x?: Dok){return x.sid===s})[0]},akhir:function(n?: Dok){return pkNilaiAkhir(n)},tugas:pkTugasSiswa,aktif:pkAktifTugas,tempat:pkTempatNama,user:pkUser,o:pkO,g:pkG});
}
/* Tempat. ctx 'tugas': yang masih ada kuota lebih dulu, yang penuh dinonaktifkan. ctx 'kunjungan': yang perlu monitoring (lebih dari 30 hari tanpa monitoring) lebih dulu. */
export function pkOptTempat(ctx?: Dok,f?: Dok): Dok{
 const exc=ctx==='tugas'&&f&&f.id||'';
 const R=PklInti.pilihanTempat(ctx,(ctx==='kunjungan'&&pkTempatSaya()||pkList('tempat')),function(t?: Dok){
  const k=pkKunjunganAkhir(t.id);
  return {n:pkTerisi(t.id,exc),jalan:pkTerisiJalan(t.id,exc),pks:pkPksStatus(t),kunjungan:!!k,hari:k?pkHariSejak(k.tanggal):null};
 });
 return [pkO('','(pilih tempat PKL)')].concat(R.map(function(g?: Dok){return pkG(g.judul,g.isi.map(function(x?: Dok){return pkO(x.v,x.l,x.ket,x.off)}))}));
}
/* Guru biasa hanya bisa memilih dirinya (dan nilai yang sudah tersimpan saat mengubah catatan). */
export function pkGuruPilihan(cur?: Dok): Dok[]{return pkHanyaBimbingan()?pkGuruAll().filter(function(u?: Dok){return u.id===S.user.id||u.id===cur}):pkGuruAll()}
export function pkOptGuru(f?: Dok): Dok{
 return [pkO('','(pilih guru pembimbing)')].concat(pkGuruPilihan(f&&f.guruId).map(function(u?: Dok){return pkO(u.id,u.nama,PklInti.bagian3.ketBimbing(pkBimbing(u.id,'')))}));
}
export const PK_NEGERI=[['dalam','Dalam negeri'],['luar','Luar negeri']];
export const PK_STATUS=[['aktif','Aktif','Dihitung dalam kuota tempat'],['selesai','Selesai','Tidak dihitung dalam kuota'],['dibatalkan','Dibatalkan','Tidak dihitung dalam kuota dan rekap']];
export const PK_VERIF=[['','Belum diketahui'],['instruktur','Instruktur'],['guru','Guru pembimbing'],['keduanya','Instruktur dan guru']];
export const PK_MODE=[['luring','Kunjungan langsung','Datang ke tempat PKL'],['daring','Daring (telepon/video)','Tanpa datang ke tempat PKL']];
