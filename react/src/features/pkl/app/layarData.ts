/* eslint-disable @typescript-eslint/no-explicit-any */
/* Data layar siswa dan staf PKL. Dipindah apa adanya dari js/pkl.js (tahap 5).
   pkList, pkById, pkDel sengaja TIDAK diimpor: skrip lama membungkus global-nya (arsip dan koreksi absen). */
import { pkoAbsenHari, pkoTombol } from './io';
import { pkMingguKartu } from './mingguan';
import { pkSet, pkAbsenKunci, pkBolehJurnal, pkAbsenTerbuka, pkTempatBerkoordinat } from './siswaAlat';
import { pkbSiswaView } from './beranda';
import { pkxTombol } from './excelTempat';
import { pkIngatHtml, pkKoreksiData } from './pengingat';
import { pkTglRingkas, pkPeriodeTeks, pkSedangJalan } from './cetakPkl';
import { pkParse, pkOk, pkToday, pkFotoSrc, pkPut, pkSiswaAll, pkContohTersembunyi, pkNisSiswa, pkBandingNis, pkRosterSiswa, pkGuruAll, pkUser, pkTugasSiswa, pkNm, pkKl, pkTempatNama, pkPksStatus, pkKunjunganAkhir, pkHariSejak, PK_HARI, pkHariTempat, pkMasukKerja, pkRekap, pkAlpa, pkNilaiAkhir, pkPredikat, pkUrutNama, pkAktifTugas, pkTerisi, pkTerisiJalan } from './dataOrang';
import { pkRepoDaftar } from './repo';
declare const esc: Dok;
declare const PK_SATUAN: Dok;
declare const PK_SEMESTER: Dok;
declare const pkTingkatXII: Dok;
declare const pkSemesterTeks: Dok;
declare const pkTabs: Dok;
declare const pkIkon: Dok;
declare const PK_TABS: Dok;
declare const schNama: Dok;
export function pkAlatSaring(): Dok{return {kelas:pkKl,namaSiswa:pkNm,namaTempat:pkTempatNama,guru:pkUser,berkoordinat:pkTempatBerkoordinat,statusPks:pkPksStatus,kunjunganAkhir:pkKunjunganAkhir,hariSejak:pkHariSejak,terisiJalan:function(id?: Dok){return pkTerisiJalan(id,'')}}}
export function pkSaring(tab?: Dok,recs?: Dok,get?: Dok): Dok{
 const sat=PK_SATUAN[tab]||'data',H=PklInti.saring(pkAlatSaring(),{atribut:PK_SARING[tab]||[],label:PK_SL,tetap:PK_TETAP,satuan:sat},PK.flt[tab]=PK.flt[tab]||{},recs,get),item=H.item,aktif=H.aktif,out=H.list;
 (PK.sar=PK.sar||{})[tab]=item;
 return {list:out,aktif:aktif,bar:item.length?'<details class="pk-sar" data-pksar="'+tab+'"'+((PK.sarBuka||{})[tab]?' open':'')+'><summary>Saring'+(aktif?'<span class="pk-sar-n">'+aktif+' aktif</span>':'')+'</summary>'+pkReact('saring','pk-saring-'+tab,{tab:tab,item:item})+'</details>'+(aktif?'<div class="note">Menampilkan '+out.length+' dari '+recs.length+' '+sat+'. <button type="button" class="btn small" data-act="pkl-flt-reset" data-v="'+tab+'">Setel ulang saringan</button></div>':''):''};
}
/* Formulir PKL: react/src/features/pkl/app/formulir.ts. */

/* ---------- Tampilan siswa ---------- */
export function pkPill(c?: Dok,t?: Dok): Dok{return '<span class="pill '+c+'">'+esc(t)+'</span>'}
export function pkTempatCard(t?: Dok,kecil?: Dok): Dok{
 const ps=pkPksStatus(t),n=pkList('tugas').filter(function(x){return x.tempatId===t.id&&x.status==='aktif'}).length;
 return '<div class="note"><b>'+esc(t.nama)+'</b>'+(t.bidang?' · '+esc(t.bidang):'')+'<br>'+esc([t.alamat,t.kota].filter(Boolean).join(', '))+
  (t.instruktur?'<br>Instruktur: '+esc(t.instruktur)+(t.instrTelp?' ('+esc(t.instrTelp)+')':''):'')+(t.jam?'<br>Jam kerja: '+esc(t.jam):'')+'<br>Hari kerja: '+esc((PK_HARI.filter(function(x){return x[0]===(t.hari||'12345')})[0]||PK_HARI[0])[1])+
  (kecil?'':'<br>'+pkPill(ps[0],ps[1])+' '+pkPill('plain',n+(t.kuota?'/'+t.kuota:'')+' siswa'))+'</div>';
}
export function pkSiswaData(): Dok{
 const me=S.user,tg=pkTugasSiswa(me.id),tp=tg&&pkById('tempat',tg.tempatId),t=pkToday(),
  mine=pkList('absen').filter(function(x){return x.sid===me.id}).sort(function(a,b){return b.ts-a.ts}),
  hr=mine.filter(function(x){return x.tanggal===t}),
  jr=pkList('jurnal').filter(function(x){return x.sid===me.id}).sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))||b.ts-a.ts}),
  mulai=tg&&tg.mulai||'',selesai=tg&&tg.selesai||'',
  luar=function(a?: Dok){return PklInti.siswaData.luarPeriode(a,mulai,selesai)},
  d: Dok={idSiswa:me.id,ikonKamera:svg(ICO.camera||'',18),tempat:null,guru:'',instruktur:'',periode:'',
   belum:'Anda belum ditempatkan. Guru pembimbing akan menetapkan tempat PKL Anda'+(pkSet().daftar==='tidak'?'.':'; daftar tempat ada di bawah.'),hariIni:null,rekap:null};
 if(tg&&tp){
  const gu=tg.guruId&&pkUser(tg.guruId);
  d.tempat={nama:tp.nama||'',bidang:tp.bidang||'',alamat:[tp.alamat,tp.kota].filter(Boolean).join(', '),instruktur:tp.instruktur||'',instrTelp:tp.instrTelp||'',jam:tp.jam||'',
   hari:(PK_HARI.filter(function(x){return x[0]===(tp.hari||'12345')})[0]||PK_HARI[0])[1]};
  d.guru=gu?gu.nama:(tg.guruNama||'-');d.instruktur=tg.instruktur||'';d.periode=pkPeriodeTeks(tg);
 }
 if(tg){
  d.hariIni={tanggal:t,chips:Object.keys(PK_TIPE).map(function(k){const a=hr.filter(function(x){return x.tipe===k})[0];return a?{label:PK_TIPE[k],jam:a.jam||''}:null}).filter(Boolean)};
  const r=pkRekap(me.id);
  const al=pkAlpa(me.id);if(al.length)d.alpa=al;d.rekap={hadir:r.hadir,izin:r.izin,sakit:r.sakit,alpa:r.alpa,mulai:mulai,selesai:selesai,luarPeriode:mine.filter(luar).length};
 }
 const Kk=pkAbsenKunci(me.id),buka=pkAbsenTerbuka(Kk);d.absen={boleh:!Kk.mulai&&buka.length>0,alasan:Kk.mulai||(buka.length?'':'Absen hari ini sudah lengkap.')};
 const bj0=tg?pkBolehJurnal(me.id,undefined):'Anda belum ditempatkan di tempat PKL.';d.jurnalBuka={boleh:!bj0,alasan:Kk.mulai?'':bj0};
 d.riwayat=PklInti.siswaData.riwayat(mine,PK_TIPE,pkFotoSrc,luar);
 d.jurnal=PklInti.siswaData.jurnalSaya(jr,pkFotoSrc,Date.now());
 return d;
}
/* Tambahan untuk Beranda siswa: kemajuan, status hari ini, peta, dan telepon instruktur. */
export function pkBerandaTambahan(): Dok{
 const me=S.user,tg=pkTugasSiswa(me.id);if(!tg)return null;
 const tp=pkById('tempat',tg.tempatId),t=pkToday(),jr=pkList('jurnal').filter(function(x){return x.sid===me.id}),
  tipe=pkList('absen').filter(function(x){return x.sid===me.id&&x.tanggal===t&&!x.uji}).map(function(x){return x.tipe});
 const titik=tp&&tp.lat!==''&&tp.lat!=null&&tp.lng!==''&&tp.lng!=null?tp.lat+','+tp.lng:tp?[tp.nama,tp.alamat,tp.kota].filter(Boolean).join(' '):'';
 return {kemajuan:PklInti.siswaData.kemajuan(tg.mulai||'',tg.selesai||'',t),jurnalHariIni:jr.some(function(x){return x.tanggal===t}),jumlahJurnal:jr.length,
  masuk:tipe.indexOf('masuk')>=0,pulang:tipe.indexOf('pulang')>=0,libur:!pkMasukKerja(t,pkHariTempat(tg.tempatId)),
  peta:titik?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(titik):'',telp:String((tp&&tp.instrTelp)||'').replace(/[^\d+]/g,'')};
}
/* Jumlah siswa per tempat. Akun siswa hanya memuat penempatannya sendiri, jadi daftar tempat membaca koleksi pkl_tugas
   (terbaca semua pengguna login, tanpa nama) saat tabnya dibuka saja, lalu disimpan 5 menit. */
export const PKISI: Dok={u:'',t:0,st:0,n:null};
export function pkIsiTempat(): Dok{
 const hitung=function(L?: Dok){const n: Dok={};L.forEach(function(x?: Dok){if(x.status==='aktif')n[x.tempatId]=(n[x.tempatId]||0)+1});return n};
 if(!Cloud.on)return {st:2,n:hitung(pkList('tugas'))};
 if(PKISI.u!==S.user.id){PKISI.u=S.user.id;PKISI.st=0;PKISI.n=null}
 if(PKISI.st!==1&&(!PKISI.st||Date.now()-PKISI.t>300000)){
  PKISI.st=1;const u=S.user.id;
  Promise.resolve(pkRepoDaftar('pkl_tugas',[])).then(function(d?: Dok){if(PKISI.u!==u)return;PKISI.n=hitung(d.map(pkParse).filter(pkOk));PKISI.st=2},function(){PKISI.st=3}).then(function(){
   PKISI.t=Date.now();if(S.tab==='pkl'&&PK.tab==='tempat'&&PK.mode==='list')render()});
 }
 return {st:PKISI.st,n:PKISI.n};
}
export function pkTempatSiswa(t?: Dok,isi?: Dok): Dok{
 const k=PklInti.siswaData.kuotaTempat(t.kuota,isi);
 return '<div class="dv"><div class="note"><b>'+esc(t.nama)+'</b><br>'+esc([t.bidang,t.kota].filter(Boolean).join(' · '))+'<br>'+pkPill(k.nada,k.teks)+'</div></div>';
}
/* Layar siswa digambar React-TS (js/pkl-siswa-react.js). Daftar tempat PKL tetap HTML karena memuat saringan bersama. */
export function pkSiswaView(): Dok{
 const tg=pkTugasSiswa(S.user.id),sd=pkSet().daftar,adaDaftar=sd==='selalu'||(sd==='belum'&&!tg);
 const tabs=[['beranda','Beranda','saya'],['absen','Absen','absen'],['jurnal','Jurnal','jurnal']].concat(adaDaftar?[['tempat','Tempat PKL','tempat']]:[]);
 const tab=tabs.some(function(x){return x[0]===PK.tab})?PK.tab:'beranda';
 let h=pkReactMod('js/pkl-siswa-react.js','PklSiswa','menu','pk-tab-siswa',{tab:tab,daftar:tabs.map(function(x){return {k:x[0],l:x[1],ikon:pkIkon(x[2],16)}})});
 if(tab!=='tempat')h+=pkReactMod('js/pkl-siswa-react.js','PklSiswa','siswa','pk-siswa',Object.assign(pkSiswaData(),{bagian:tab},tab==='beranda'?{lanjutan:pkBerandaTambahan()}:{}));
 if(tab==='beranda')h+=(typeof pkbSiswaView==='function'?pkbSiswaView():'')+pkIngatHtml();
 if(tab==='jurnal'&&typeof pkMingguKartu==='function')h+=pkMingguKartu();
 if(tab==='tempat'){
  const T0=pkList('tempat').sort(pkUrutNama),Z=pkSaring('daftar',T0),I=pkIsiTempat();
  const isi=function(x?: Dok){return I.n?I.n[x.id]||0:null};
  const penuh=function(x?: Dok){return PklInti.siswaData.kuotaTempat(x.kuota,isi(x)).sisa===0?1:0};
  const T=Z.list.slice().sort(function(a?: Dok,b?: Dok){return penuh(a)-penuh(b)});
  h+='<div class="card"><b>Daftar tempat PKL ('+T.length+(Z.aktif?' dari '+T0.length:'')+')</b>'+
   (I.st===1&&!I.n?'<div class="note">Memuat jumlah siswa…</div>':I.st===3&&!I.n?'<div class="note">Jumlah siswa belum bisa dimuat. Periksa internet, lalu buka lagi nanti.</div>':'')+
   Z.bar+(T.length?T.map(function(x?: Dok){return pkTempatSiswa(x,isi(x))}).join(''):'<div class="note">'+(T0.length?'Tidak ada tempat PKL yang cocok dengan saringan.':'Belum ada tempat PKL.')+'</div>')+'</div>';
 }
 return h;
}
export function pkThumb(a?: Dok): Dok{const src=pkFotoSrc(a);return src?'<img class="pk-th" data-act="pkl-zoom" data-v="'+esc(a.id)+'" src="'+src+'" alt="Foto">':((a.foto||a.fotoAda)?'<div class="pk-th pk-kosong">foto</div>':'')}
/* tab aktif digeser ke tengah setelah layar digambar ulang */
export function pkAksi(k?: Dok,id?: Dok): Dok{return '<div class="row" style="gap:6px"><button type="button" class="btn small" data-act="pkl-edit" data-k="'+k+'" data-v="'+esc(id)+'">Ubah</button><button type="button" class="btn small danger" data-act="pkl-del" data-k="'+k+'" data-v="'+esc(id)+'">Hapus</button></div>'}
/* Hitungan ringkasan dan baris layar siswa ada di react/src/features/pkl/siswaData.ts. */
export function pkRingkasData(): Dok{
 const t=pkToday(),T=pkListSaya('tempat'),G=pkListSaya('tugas').filter(function(x?: Dok){return x.status==='aktif'&&!pkContohTersembunyi(x)}),
  bel=pkHanyaBimbingan()?null:pkSiswaAll().filter(pkPeserta).filter(function(u){return !pkTugasSiswa(u.id)}).length;
 return PklInti.siswaData.ringkas({tempat:T,tugas:G,absen:pkListSaya('absen'),jurnal:pkListSaya('jurnal'),nilai:pkListSaya('nilai').length,belum:bel},t,
  {jalan:function(g){return pkSedangJalan(g,t)},masuk:function(g){return pkMasukKerja(t,pkHariTempat(g.tempatId))},kunjunganAkhir:pkKunjunganAkhir,hariSejak:pkHariSejak});
}
/* Guru hanya melihat bengkel yang dibimbingnya (ada penempatan siswa atas namanya) dan bengkel yang ia tambahkan sendiri. Admin melihat semua. */
export function pkTempatSaya(): Dok{
 if(actRole()!=='guru'||!S.user)return null;
 return PklInti.daftar.tempatGuru(S.user.id,pkList('tugas'),pkList('kunjungan'),pkList('tempat'));
}
/* Daftar untuk layar dan ekspor: guru biasa hanya memuat bimbingannya (penempatan atas namanya, siswa, absen, jurnal, nilai) dan tempat yang ia bimbing. Peran lain memuat semuanya.
   pkList tetap memuat semua untuk hitungan (kuota, penempatan) yang butuh data utuh. */
export function pkSidSaya(): Dok{
 return pkHanyaBimbingan()?PklInti.daftar.sidGuru(S.user.id,pkList('tugas')):null;
}
export function pkListSaya(k: Dok): Dok{
 let L=pkList(k);
 /* jurnal akun contoh: sama seperti absen, tidak tampil ke guru; admin melihatnya bila saklar contoh menyala */
 if(k==='jurnal'&&isStaff())L=L.filter(function(x){return akunTampilNama(x.nama)});
 if(!pkHanyaBimbingan())return L;
 return PklInti.daftar.lingkupGuru(k,L,S.user.id,{tempat:pkTempatSaya,sid:pkSidSaya});
}
/* Hitungan koordinat, absen harian per tanggal, dan cetak bulanan ada di react/src/features/pkl/absenTab.ts. */
export function pkKoordData(L?: Dok): Dok{
 const n=L.filter(function(t?: Dok){return !pkTempatBerkoordinat(t)}).length;
 return PklInti.absenTab.koord(n,L.length,!!n&&isLihat!(),(PK.flt.tempat||{}).koord);
}
/* Susunan baris tiap tab ada di react/src/features/pkl/susunTab.ts; di sini hanya sambungan datanya. */
export function pkAlatTab(): Dok{return {nama:pkNm,kelas:pkKl,namaTempat:pkTempatNama,guru:pkUser,tglRingkas:pkTglRingkas,hari:PK_HARI,cek:PK_CEK,tipe:PK_TIPE,
 statusPks:pkPksStatus,aktifDi:function(id?: Dok){return pkList('tugas').filter(function(x){return x.tempatId===id&&x.status==='aktif'}).length},terisiJalan:function(id?: Dok){return pkTerisiJalan(id,'')},kunjunganAkhir:pkKunjunganAkhir,hariSejak:pkHariSejak,
 esc:esc,aksi:pkAksi,thumb:pkThumb,tanda:pkTandaAbsen,periode:pkPeriodeTeks,nilaiAkhir:pkNilaiAkhir,predikat:pkPredikat,rekap:pkRekap,cekSiswa:pkCekOf}}
export function pkTempatData(): Dok{
 const L=PK._tempat||{T:[],kosong:''};
 return {kosong:L.kosong,tempat:PklInti.tab.tempat(pkAlatTab(),L.T,!isLihat!(),PK.kq||{})};
}
export function pkTabTempatData(): Dok{
 const sy=pkTempatSaya(),T0=PklInti.daftar.urut.tempat(sy||pkList('tempat')),Z=pkSaring('tempat',T0),T=Z.list;
 const K=PklInti.judul.tempat(T.length,T0.length,Z.aktif,!!sy);
 PK._tempat={T:T,kosong:K.kosong};
 return {judul:K.judul,bimbingan:!!sy,
  tombol:typeof pkxTombol==='function'?pkxTombol():[],koord:pkKoordData(T0),saring:pkKotakSaring('tempat',Z,T0.length),daftar:pkTempatData()};
}
export function pkTugasData(): Dok{
 const L=PK._tugas||{G:[],kosong:''};
 return {kosong:L.kosong,tugas:PklInti.tab.tugas(pkAlatTab(),L.G,pkToday(),pkBolehTempatkan())};
}
export function pkTabTugasData(): Dok{
 const G0=PklInti.daftar.urut.tugas(pkListSaya('tugas'),pkTempatNama,pkNm),Z=pkSaring('tugas',G0),G=Z.list,bel=pkHanyaBimbingan()?[]:pkSiswaAll().filter(pkPeserta).filter(function(u){return !pkTugasSiswa(u.id)});
 const K=PklInti.judul.tugas(G.length,G0.length,Z.aktif);
 PK._tugas={G:G,kosong:K.kosong};
 return {judul:K.judul,cepat:pkBolehTempatkan()?pkCepatData():null,
  tombol:pkTombolEkspor('tugas'),saring:pkKotakSaring('tugas',Z,G0.length),
  belum:bel.length?{jumlah:bel.length,nama:bel.map(function(u){return u.nama+(u.kelas?' ('+u.kelas+')':'')}).join(', ')}:null,daftar:pkTugasData()};
}
/* Daftar hadir satu kelas pada tanggal terpilih: semua siswa, termasuk yang belum absen */
export function pkAbsenData(): Dok{
 const L=PK._absen||{A:[],blm:[],total:0},H=typeof pkoAbsenHari==='function'?pkoAbsenHari():[];
 return PklInti.tab.absen(pkAlatTab(),L,H,isStaff(),actRole()==='admin');
}
export function pkTabAbsenData(): Dok{
 const d=PK.ft||pkToday(),A0=PklInti.absenTab.padaTanggal(pkListSaya('absen'),d,function(x){return akunTampilNama(x.nama)}),Z=pkSaring('absen',A0),A=Z.list,G=pkListSaya('tugas').filter(function(x?: Dok){return x.status==='aktif'&&!pkContohTersembunyi(x)}),
  blm=PklInti.absenTab.belum(G,A,d,function(g){return pkMasukKerja(d,pkHariTempat(g.tempatId))});
 PK._absen={A:A,blm:blm,total:A0.length,aktif:Z.aktif};
 return {uji:pkUjiData(),tanggal:d,koreksi:pkKoreksiData(d),alpa:pkAlpaData(),
   tombol:pkTombolEkspor('absen'),
   saring:pkKotakSaring('absen',Z,A0.length),
   absen:pkAbsenData()};
}
/* Semua tanggal tanpa keterangan siswa yang boleh dilihat akun ini, untuk dikoreksi sekaligus. */
export function pkAlpaData(): Dok{
 const G=pkListSaya('tugas').filter(function(g?: Dok){return g.status!=='dibatalkan'&&!pkContohTersembunyi(g)});
 const L=G.filter(function(g?: Dok,i?: Dok){return G.findIndex(function(y?: Dok){return y.sid===g.sid})===i}).map(function(g?: Dok){return {sid:g.sid,nama:pkNm(g),tanggal:pkAlpa(g.sid)}});
 return {boleh:!isLihat!(),hari:PklInti.lain.alpaPerTanggal(L)};
}
/* tanda untuk guru: data uji, atau tanggal absen berbeda dengan tanggal diterima server (WIB) */
/* Jenis peringatan dan kalimatnya ditentukan di react/src/features/pkl/tandaAbsen.ts. */
export function pkTandaAbsen(a?: Dok): Dok{
 const t=PklInti.tanda.peringatan(a);
 return t?'<div class="note"><span class="pill warn">'+t[0]+'</span> '+esc(t[1])+'</div>':'';
}
/* fasilitas uji coba: hanya admin, tanpa selfie, selalu bertanda uji */
export function pkUjiData(): Dok{
 if(actRole()!=='admin')return null;
 const G=pkList('tugas').filter(function(g){return g.status==='aktif'&&!pkContohTersembunyi(g)});
 return {hari:pkToday(),siswa:G.map(function(g){return {sid:g.sid,nama:pkNm(g)}})};
}
export function pkJurnalData(): Dok{
 const L=PK._jurnal||{J:[],kosong:''};
 return {kosong:L.kosong,jurnal:PklInti.tab.jurnal(pkAlatTab(),L.J)};
}
export function pkTombolEkspor(tab?: Dok): Dok{return typeof pkoTombol==='function'?pkoTombol(tab):[]}
export function pkKotakSaring(tab?: Dok,Z?: Dok,total?: Dok): Dok{
 return PklInti.tombol.kotak(tab,(PK.sar||{})[tab],(PK.sarBuka||{})[tab],Z.aktif,Z.list.length,total,PK_SATUAN);
}
export function pkTabJurnalData(): Dok{
 const J0=PklInti.daftar.urut.jurnal(pkListSaya('jurnal')),Z=pkSaring('jurnal',J0),J=Z.list.slice(0,60);
 const K=PklInti.judul.jurnal(Z.list.length,J0.length,Z.aktif);
 PK._jurnal={J:J,kosong:K.kosong};
 return {jumlah:K.jumlah,tombol:pkTombolEkspor('jurnal'),saring:pkKotakSaring('jurnal',Z,J0.length),daftar:pkJurnalData()};
}
export function pkKunjunganData(): Dok{
 const L=PK._kunjungan||{K:[],kosong:''};
 return {kosong:L.kosong,kunjungan:PklInti.tab.kunjungan(pkAlatTab(),L.K)};
}
export function pkNilaiData(): Dok{
 const L=PK._nilai||{N:[],kosong:''};
 return {kosong:L.kosong,nilai:PklInti.tab.nilai(pkAlatTab(),L.N)};
}
export function pkCekOf(sid?: Dok): Dok{return pkById('cek','cek_'+sid)}
export function pkCekData(): Dok{
 const L=PK._cek||{G:[],kosong:''};
 return {kosong:L.kosong,daftar:PK_CEK.map(function(x?: Dok){return [x[0],x[1]]}),siswa:PklInti.tab.cek(pkAlatTab(),L.G)};
}
export function pkTabKunjunganData(): Dok{
 const K0=PklInti.daftar.urut.kunjungan(pkListSaya('kunjungan')),Z=pkSaring('kunjungan',K0),K=Z.list;
 const H=PklInti.judul.kunjungan(K.length,K0.length,Z.aktif);
 PK._kunjungan={K:K,kosong:H.kosong};
 return {jumlah:H.jumlah,tombol:pkTombolEkspor('kunjungan'),saring:pkKotakSaring('kunjungan',Z,K0.length),daftar:pkKunjunganData()};
}
export function pkTabNilaiData(): Dok{
 const N0=PklInti.daftar.urut.nilai(pkListSaya('nilai')),Z=pkSaring('nilai',N0),N=Z.list;
 PK.vis.nilai=N.map(function(x?: Dok){return x.sid});
 const K=PklInti.judul.nilai(N.length,N0.length,Z.aktif);
 PK._nilai={N:N,kosong:K.kosong};
 return {jumlah:K.jumlah,semua:K.semua,tombol:pkTombolEkspor('nilai'),saring:pkKotakSaring('nilai',Z,N0.length),daftar:pkNilaiData()};
}
export function pkTabCekData(): Dok{
 const G0=PklInti.daftar.urut.nama(pkListSaya('tugas').filter(function(x?: Dok){return x.status!=='dibatalkan'}),pkNm),Z=pkSaring('cek',G0),G=Z.list;
 PK._cek={G:G,kosong:PklInti.judul.cek(G0.length).kosong};
 return {tombol:pkTombolEkspor('cek'),saring:pkKotakSaring('cek',Z,G0.length),daftar:pkCekData()};
}
/* Guru biasa (peran aktif guru) hanya memuat siswa bimbingannya; siswa yang belum ditempatkan hanya tampil bagi peran lain (admin). */
/* Penempatan siswa (tambah, ubah, hapus, impor) hanya Admin dan Wakasek Hubin; peran lain hanya melihat. */
export function pkBolehTempatkan(): Dok{const r=actRole();return r==='admin'||r==='hubin'}
export function pkHanyaBimbingan(): Dok{return actRole()==='guru'&&!!S.user}
export function pkRekapBaris(): Dok{
 const kt=pkHanyaBimbingan();
 return PklInti.daftar.rekapBaris({tugas:pkList('tugas'),nilai:pkList('nilai'),jurnal:pkList('jurnal'),cek:PK_CEK,hanyaBimbingan:kt,guruId:kt?S.user.id:'',
  tampil:akunTampilNama,nama:pkNm,kelas:pkKl,roster:pkRosterSiswa,rekap:pkRekap,cekSiswa:pkCekOf,nilaiAkhir:pkNilaiAkhir,guru:pkUser,nis:function(sid){return pkNisSiswa(pkUser(sid))},banding:pkBandingNis});
}
export function pkRekapData(): Dok{
 return {baris:PklInti.tab.rekap(pkAlatTab(),PK._rekap||[])};
}
export function pkTabRekapData(): Dok{
 const R0=pkRekapBaris(),Z=pkSaring('rekap',R0,function(x?: Dok){return x.g}),R=Z.list;
 PK._rekap=R;
 const K=PklInti.judul.rekap(R.length,R0.length,Z.aktif,pkHanyaBimbingan());
 return {judul:K.judul,
  catatan:K.catatan,
  tombol:pkTombolEkspor('rekap'),saring:pkKotakSaring('rekap',Z,R0.length),bulanan:pkBulananData(),daftar:pkRekapData()};
}
/* Siswa XI ke bawah tidak ditawarkan; yang sudah punya penempatan tetap tampil. */
export function pkPeserta(u?: Dok): Dok{return pkTingkatXII(u.kelas)||!!pkTugasSiswa(u.id)}
export function pkJudulData(): Dok{
 const sk=typeof schNama==='function'?schNama():'',kd=typeof schKode==='function'?schKode():'',staf=isStaff();
 const d=new Date(),y=d.getMonth()>=6?d.getFullYear():d.getFullYear()-1;
 const tab=pkTabs().filter(function(x?: Dok){return x[0]===PK.tab})[0]||PK_TABS[0];
 const pil=[{t:'Tahun ajaran '+y+'/'+(y+1)+(PK_SEMESTER[kd]?' · Semester '+pkSemesterTeks(kd):''),polos:false}];
 if(sk)pil.push({t:sk,polos:true});pil.push({t:'Kelas XII',polos:true});if(isLihat!())pil.push({t:'Hanya lihat',polos:true});
 return {ikon:pkIkon(staf?tab[0]:'saya',18),judul:staf?tab[1]:'PKL saya',pil:pil};
}
/* ---------- Peta Pantau PKL (React-TS, sumber di react/src; dimuat hanya saat tab dibuka) ---------- */
/* Disusun dari data yang sudah dimuat: tidak menambah read Appwrite. Guru hanya bengkel bimbingannya. */
export function pkPetaData(): Dok{
 const d=PK.ft||pkToday();
 return PklInti.petaSetelan.dataPeta({tanggal:d,bengkelSaya:pkTempatSaya(),absen:pkList('absen'),tempat:pkList('tempat'),tugas:pkList('tugas'),guruId:function(){return S.user.id},tersembunyi:pkContohTersembunyi,
  guru:pkUser,nama:pkNm,kelas:pkKl,masukKerja:function(tid){return pkMasukKerja(d,pkHariTempat(tid))}});
}
export function pkBulananData(): Dok{
 const sy=pkTempatSaya(),abs=pkList('absen'),
  T=pkList('tugas').filter(function(g){return g.status!=='dibatalkan'&&akunTampilNama(pkNm(g))&&(!sy||g.guruId===S.user.id)});
 return {hariIni:pkToday(),siswa:PklInti.absenTab.bulanan(abs,T,{nama:pkNm,kelas:pkKl,namaTempat:pkTempatNama,hariTempat:pkHariTempat})};
}
export function pkCepatData(): Dok{
 return {hariIni:pkToday(),
  siswa:pkRosterSiswa().filter(function(u){return !pkTugasSiswa(u.id)}).sort(pkBandingNis).map(function(u){return {id:u.id,nama:u.nama,kelas:u.kelas||''}}),
  bengkel:pkList('tempat').sort(pkUrutNama).map(function(t){return {id:t.id,nama:t.nama,sisa:+t.kuota?Math.max(0,+t.kuota-pkTerisi(t.id,'')):null}}),
  guru:pkGuruAll().map(function(u){return {id:u.id,nama:u.nama}}),simpan:pkCepatSimpan};
}
export async function pkCepatSimpan(ids?: Dok,tempatId?: Dok,guruId?: Dok,mulai?: Dok,selesai?: Dok): Promise<any>{
 const boleh=pkBolehTempatkan(),tp=boleh?pkById('tempat',tempatId):null;
 return PklInti.tombolForm.cepatSimpan({
  hitung:function(){return PklInti.lain2.cepat({boleh:boleh,tempat:tp,mulai:mulai,selesai:selesai,ids:ids,aktif:function(sid){return pkAktifTugas(sid,'')},terisi:function(t){return pkTerisi(t,'')}})},
  guru:function(){return pkUser(guruId!)},id:function(){return uid()},taruh:function(o){return pkPut('tugas',o)},render:function(){render()},
  pesan:function(n,nama,tunda){return PklInti.lain2.pesanCepat(n,nama||'',tunda)}},tp,guruId!,mulai,selesai);
}
