/* pkl-beranda.js: Beranda PKL, pusat komunikasi guru pembimbing dan siswa. Tampilan digambar React-TS (react/src/features/pkl/Beranda.tsx);
   berkas ini hanya menyiapkan DATA dan mengurus pesan. Tanpa koleksi baru dan tanpa perubahan fungsi server.
   Alur:
   - Pembimbing -> siswa: Pesan (jenis `info` di koleksi `pkl`, satu dokumen per penerima berisi sid siswa itu, sehingga siswa memuatnya lewat kueri sid=dirinya
     yang sudah ada dan tidak menambah pembacaan). Pesan bisa untuk semua siswa bimbingan, satu tempat PKL, atau satu siswa. Catatan pada jurnal tetap jalur per kegiatan.
   - Siswa -> pembimbing: isian "Kendala / pertanyaan untuk pembimbing" pada jurnal (ikut payload jurnal lewat fungsi catat, tanpa perubahan server) yang tampil di Beranda
     pembimbing sampai dijawab lewat Catatan jurnal.
   BATAS: koleksi `pkl` dapat dibaca semua pengguna login (lihat docs-PKL.md), jadi isi pesan bukan rahasia; formulir pesan memperingatkan agar tidak memuat data pribadi.
   Memakai pkl.js (pkList, pkListSaya, pkTugasSiswa, pkById, pkUser, pkNm, pkTempatNama, pkPut, pkDel, PK, S, uid, isStaff, isLihat) dan pkl-mingguan.js (kartu cetak, opsional). */
var PKBR={t:0,maks:40};
var PKB_BACA='tbsm-pkl-baca.';

/* ---------- Penyimpanan kecil di perangkat ---------- */
function pkbBaca(){try{return +localStorage.getItem(PKB_BACA+((S.user&&S.user.id)||''))||0}catch(e){return 0}}
function pkbTandaiBaca(ts){try{if(S.user)localStorage.setItem(PKB_BACA+S.user.id,String(ts))}catch(e){}}

/* ---------- Siswa ---------- */
function pkbPesanSaya(){
 var me=S.user.id;
 return pkList('info').filter(function(x){return x.sid===me}).sort(function(a,b){return (b.ts||0)-(a.ts||0)});
}
function pkbTgl(s){return s?pkTglRingkas(s):''}
function pkbSiswaData(){
 var me=S.user,tg=pkTugasSiswa(me.id),tp=tg&&pkById('tempat',tg.tempatId),P=pkbPesanSaya(),lastRead=pkbBaca(),
  J=pkList('jurnal').filter(function(x){return x.sid===me.id&&x.cat}).sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))||(b.ts||0)-(a.ts||0)}).slice(0,3),
  mg=(tg&&typeof pkmgNomor==='function')?'Minggu ke-'+pkmgNomor(me.id,pkmgSenin(pkToday())):'';
 return {peran:'siswa',ditempatkan:!!tg,ringkas:tg?[mg,tp?tp.nama:''].filter(Boolean).join(' · '):'',
  pesan:P.slice(0,10).map(function(x){return {id:x.id,judul:x.judul||'',isi:x.isi||'',dari:x.dariNama||'Pembimbing',tanggal:pkbTgl(x.tanggal),penting:!!x.penting,baru:(x.ts||0)>lastRead}}),
  baru:P.filter(function(x){return (x.ts||0)>lastRead}).length,
  catatan:J.map(function(j){return {tanggal:pkbTgl(j.tanggal),cat:j.cat||'',dari:j.diberi||''}})};
}
/* Pesan dianggap terbaca setelah Beranda tampil beberapa detik; label "Baru" hilang pada tampilan berikutnya. */
function pkbSiswaTandai(){
 clearTimeout(PKBR.t);
 PKBR.t=setTimeout(function(){
  if(!S.user||S.tab!=='pkl')return;
  var m=0;pkbPesanSaya().forEach(function(x){if((x.ts||0)>m)m=x.ts||0});
  if(m>pkbBaca())pkbTandaiBaca(m);
 },6000);
}
function pkbSiswaView(){
 pkbSiswaTandai();
 return pkReactMod('js/pkl-siswa-react.js','PklSiswa','beranda','pk-beranda',pkbSiswaData);
}

/* ---------- Pembimbing / admin / hubin ---------- */
function pkbBimbingan(){
 return pkListSaya('tugas').filter(function(g){return g.status==='aktif'&&!pkContohTersembunyi(g)}).sort(function(a,b){return pkNm(a).localeCompare(pkNm(b),'id')});
}
function pkbStatusHari(g,tgl,A,hr){
 return PklInti.statusHari(g,tgl,A.map(function(x){return x.tipe}),function(){return pkMasukKerja(tgl,hr)});
}
/* Baris siswa, daftar "perlu perhatian", dan pesan terkirim disusun di react/src/features/pkl/berandaData.ts. */
function pkbStafData(){
 var tgl=pkToday(),G=pkbBimbingan(),Aall=pkListSaya('absen').filter(function(x){return x.tanggal===tgl&&!x.uji}),Jall=pkListSaya('jurnal'),me=S.user.id,adm=actRole()==='admin';
 var R=PklInti.beranda.staf({tugas:G,absen:Aall,jurnal:Jall,tempat:pkListSaya('tempat'),info:pkList('info').filter(function(x){return adm||x.dari===me})},tgl,
  {nama:pkNm,kelas:pkKl,namaTempat:pkTempatNama,status:function(g,A){return pkbStatusHari(g,tgl,A,pkHariTempat(g.tempatId))},kunjunganAkhir:pkKunjunganAkhir,hariSejak:pkHariSejak,tgl:pkbTgl});
 return {peran:'staf',tanggal:pkbTgl(tgl),boleh:!isLihat(),
  ringkas:R.ringkas,perhatian:R.perhatian,baris:R.baris.slice(0,PKBR.maks),sisa:Math.max(0,R.baris.length-PKBR.maks),terkirim:R.terkirim,
  kosong:pkHanyaBimbingan()?'Anda belum membimbing siswa. Minta Admin atau Wakasek Hubin menetapkan siswa bimbingan Anda.':'Belum ada siswa PKL aktif.'};
}
function pkTabBeranda(){
 return pkReact('beranda','pk-r-beranda',pkbStafData)+(typeof pkMingguKartu==='function'?pkMingguKartu():'');
}

/* ---------- Pesan: penerima, kirim, hapus ---------- */
function pkbOptUntuk(){
 var G=pkbBimbingan(),tm={},opt=[pkO('semua','Semua siswa bimbingan ('+G.length+')')];
 G.forEach(function(g){tm[g.tempatId]=(tm[g.tempatId]||0)+1});
 var T=Object.keys(tm).map(function(id){return pkO('t:'+id,pkTempatNama(id),tm[id]+' siswa')}).sort(function(a,b){return a.l.localeCompare(b.l,'id')});
 if(T.length>1)opt.push(pkG('Per tempat PKL',T));
 opt.push(pkG('Per siswa',G.map(function(g){return pkO(g.sid,pkNm(g),pkTempatNama(g.tempatId))})));
 return opt;
}
function pkbPenerima(untuk){
 var G=pkbBimbingan(),u=String(untuk||'');
 return u==='semua'?G:u.indexOf('t:')===0?G.filter(function(g){return g.tempatId===u.slice(2)}):G.filter(function(g){return g.sid===u});
}
function pkbUntukTeks(untuk,R){
 var u=String(untuk||'');
 if(u==='semua')return 'Semua siswa bimbingan';
 if(u.indexOf('t:')===0)return 'Siswa di '+pkTempatNama(u.slice(2));
 return R.length?pkNm(R[0]):'Siswa';
}
/* dipanggil dari pkSimpan (k==='info') setelah isian wajib terperiksa */
function pkbKirim(o){
 if(!isStaff()||isLihat()){PK.msg='Hanya guru, Wakasek Hubin, atau admin yang dapat mengirim pesan.';return render()}
 var R=pkbPenerima(o.untuk);
 if(!R.length){PK.msg='Tidak ada siswa penerima. Pilih penerima lain.';return render()}
 if(R.length>60){PK.msg='Terlalu banyak penerima ('+R.length+'). Kirim per tempat PKL (maks 60 siswa).';return render()}
 var judul=String(o.judul||'').trim().slice(0,80),isi=String(o.isi||'').trim().slice(0,800);
 if(!judul||!isi){PK.msg='Lengkapi: judul dan isi pesan';return render()}
 var me=S.user,grup=uid(),untuk=pkbUntukTeks(o.untuk,R),tgl=pkToday();
 PK.simpan=1;render();
 Promise.all(R.map(function(g){
  return pkPut('info',{id:uid(),grup:grup,sid:g.sid,judul:judul,isi:isi,penting:o.prioritas==='penting'?1:0,dari:me.id,dariNama:me.nama||'',untuk:untuk,jml:R.length,tanggal:tgl});
 })).then(function(r){
  PK.simpan=0;PK.mode='list';PK.f=null;PK.msg='';PK.tab='beranda';
  if(r.some(function(x){return !x}))toast('Sebagian pesan tersimpan di perangkat dan dikirim saat online.');else toast('Pesan terkirim ke '+R.length+' siswa.');
  render();
 },function(){PK.simpan=0;PK.msg='Gagal mengirim. Coba lagi.';render()});
}
function pkbHapusGrup(grup){
 var me=S.user.id,adm=actRole()==='admin',L=pkList('info').filter(function(x){return (x.grup||x.id)===grup&&(adm||x.dari===me)});
 if(!L.length)return;
 var kerja=function(){Promise.all(L.map(function(x){return pkDel('info',x.id)})).then(render)};
 if(typeof uiConfirm==='function')uiConfirm('Hapus pesan ini untuk semua penerima ('+L.length+' siswa)?\nPesan yang dihapus hilang dari Beranda siswa.').then(function(ok){if(ok)kerja()});else kerja();
}

document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act^="pkl-pesan"]');if(!b||!S.user)return;
 var a=b.dataset.act,v=b.dataset.v;
 if(a==='pkl-pesan-baru'||a==='pkl-pesan-siswa'){
  if(!isStaff()||isLihat()){toast('Peran ini tidak dapat mengirim pesan.');return}
  PK.pesanUntuk=a==='pkl-pesan-siswa'?v:'';pkFormBuka('info');
 }else if(a==='pkl-pesan-hapus'){if(isStaff()&&!isLihat())pkbHapusGrup(v)}
});
