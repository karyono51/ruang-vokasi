/* pkl-beranda.js: Beranda PKL, pusat komunikasi guru pembimbing dan siswa. Tampilan digambar React-TS (react/src/features/pkl/Beranda.tsx);
   berkas ini hanya menyiapkan DATA dan mengurus pesan. Tanpa koleksi baru dan tanpa perubahan fungsi server.
   Alur:
   - Pembimbing -> siswa: Pesan (jenis `info` di koleksi `pkl`, satu dokumen per penerima berisi sid siswa itu, sehingga siswa memuatnya lewat kueri sid=dirinya
     yang sudah ada dan tidak menambah pembacaan). Pesan bisa untuk semua siswa bimbingan, satu tempat PKL, atau satu siswa. Catatan pada jurnal tetap jalur per kegiatan.
   - Siswa -> pembimbing: isian "Kendala / pertanyaan untuk pembimbing" pada jurnal (ikut payload jurnal lewat fungsi catat, tanpa perubahan server) yang tampil di Beranda
     pembimbing sampai dijawab lewat Catatan jurnal; dan tombol WhatsApp berisi pesan siap kirim ke pembimbing atau instruktur.
   - Nomor WhatsApp pembimbing disimpan di perangkat pembimbing (bukan di akun) dan ikut pada pesan yang ia kirim; siswa memakai nomor dari pesan terakhir pembimbingnya.
   BATAS: koleksi `pkl` dapat dibaca semua pengguna login (lihat docs-PKL.md), jadi isi pesan bukan rahasia; formulir pesan memperingatkan agar tidak memuat data pribadi.
   Memakai pkl.js (pkList, pkListSaya, pkTugasSiswa, pkById, pkUser, pkNm, pkTempatNama, pkPut, pkDel, PK, S, uid, isStaff, isLihat) dan pkl-mingguan.js (kartu cetak, opsional). */
var PKB={t:0,maks:40};
var PKB_BACA='tbsm-pkl-baca.',PKB_HP='tbsm-pkl-hp.';

/* ---------- Penyimpanan kecil di perangkat ---------- */
function pkbBaca(){try{return +localStorage.getItem(PKB_BACA+((S.user&&S.user.id)||''))||0}catch(e){return 0}}
function pkbTandaiBaca(ts){try{if(S.user)localStorage.setItem(PKB_BACA+S.user.id,String(ts))}catch(e){}}
function pkbHp(){try{return localStorage.getItem(PKB_HP+((S.user&&S.user.id)||''))||''}catch(e){return ''}}
function pkbHpSimpan(v){try{if(S.user)localStorage.setItem(PKB_HP+S.user.id,String(v||'').trim().slice(0,20))}catch(e){}}
/* nomor Indonesia -> format wa.me (62...). Kosong bila tidak masuk akal. */
function pkbWa(no){
 var d=String(no==null?'':no).replace(/[^\d+]/g,'');
 if(d.charAt(0)==='+')d=d.slice(1);
 if(d.slice(0,2)!=='62'){if(d.charAt(0)==='0')d='62'+d.slice(1);else if(d.charAt(0)==='8')d='62'+d}
 return /^62\d{8,13}$/.test(d)?d:'';
}
function pkbTel(no){var d=String(no==null?'':no).replace(/[^\d+]/g,'');return /^\+?\d{6,16}$/.test(d)?d:''}

/* ---------- Siswa ---------- */
function pkbPesanSaya(){
 var me=S.user.id;
 return pkList('info').filter(function(x){return x.sid===me}).sort(function(a,b){return (b.ts||0)-(a.ts||0)});
}
function pkbTemplat(u,tp,namaGuru,wa){
 var id=(u.nama||'saya')+(u.kelas?' ('+u.kelas+')':''),tempat=tp&&tp.nama?'di '+tp.nama:'',
  dasar='Assalamualaikum '+(namaGuru?namaGuru:'Bapak/Ibu guru pembimbing')+', saya '+id+', siswa PKL '+tempat+'. ',
  buat=function(label,isi){return {label:label,href:'https://wa.me/'+(wa||'')+'?text='+encodeURIComponent(dasar+isi)}};
 return [buat('Izin terlambat / berhalangan','Mohon izin, hari ini saya terlambat/tidak bisa hadir karena ... Terima kasih.'),
  buat('Ada kendala di tempat PKL','Saya ingin melaporkan kendala: ... Mohon arahan Bapak/Ibu.'),
  buat('Minta dikunjungi / konsultasi','Mohon waktu untuk konsultasi/kunjungan mengenai ... Terima kasih.')];
}
function pkbSiswaData(){
 var me=S.user,tg=pkTugasSiswa(me.id),tp=tg&&pkById('tempat',tg.tempatId),gu=tg&&tg.guruId&&pkUser(tg.guruId),
  P=pkbPesanSaya(),lastRead=pkbBaca(),namaGuru=gu?gu.nama:(tg&&tg.guruNama)||'',
  dariGuru=P.filter(function(x){return !tg||!tg.guruId||x.dari===tg.guruId}),
  waGuru=(dariGuru.filter(function(x){return pkbWa(x.hp)})[0]||{}).hp||'',
  kontak=[];
 if(tg){
  if(namaGuru)kontak.push({label:'Guru pembimbing',nama:namaGuru,wa:pkbWa(waGuru),tel:''});
  var ins=(tg.instruktur||(tp&&tp.instruktur)||'');
  if(ins||(tp&&tp.instrTelp))kontak.push({label:'Instruktur dunia kerja',nama:ins||'(nama belum diisi)',wa:pkbWa(tp&&tp.instrTelp),tel:pkbTel(tp&&tp.instrTelp)});
  if(tp&&tp.telp)kontak.push({label:'Kantor/bengkel',nama:tp.nama||'',wa:'',tel:pkbTel(tp.telp)});
 }
 var J=pkList('jurnal').filter(function(x){return x.sid===me.id&&x.cat}).sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))||(b.ts||0)-(a.ts||0)}).slice(0,3),
  mg=(tg&&typeof pkmgNomor==='function')?'Minggu ke-'+pkmgNomor(me.id,pkmgSenin(pkToday())):'';
 return {peran:'siswa',ditempatkan:!!tg,ringkas:tg?[mg,tp?tp.nama:''].filter(Boolean).join(' · '):'',kontak:kontak,
  templat:tg?pkbTemplat(me,tp,namaGuru,pkbWa(waGuru)):[],
  pesan:P.slice(0,10).map(function(x){return {id:x.id,judul:x.judul||'',isi:x.isi||'',dari:x.dariNama||'Pembimbing',tanggal:x.tanggal||'',penting:!!x.penting,baru:(x.ts||0)>lastRead}}),
  baru:P.filter(function(x){return (x.ts||0)>lastRead}).length,
  catatan:J.map(function(j){return {tanggal:j.tanggal||'',cat:j.cat||'',dari:j.diberi||''}})};
}
/* Pesan dianggap terbaca setelah Beranda tampil beberapa detik; label "Baru" hilang pada tampilan berikutnya. */
function pkbSiswaTandai(){
 clearTimeout(PKB.t);
 PKB.t=setTimeout(function(){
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
 if(g.mulai&&tgl<g.mulai)return ['Belum mulai','plain'];
 if(g.selesai&&tgl>g.selesai)return ['Selesai','plain'];
 var ada=function(t){return A.some(function(x){return x.tipe===t})};
 if(ada('izin'))return ['Izin','warn'];
 if(ada('sakit'))return ['Sakit','warn'];
 if(ada('masuk'))return ['Hadir','ok'];
 return pkMasukKerja(tgl,hr)?['Belum absen','warn']:['Libur','plain'];
}
function pkbStafData(){
 var tgl=pkToday(),G=pkbBimbingan(),Aall=pkListSaya('absen').filter(function(x){return x.tanggal===tgl&&!x.uji}),Jall=pkListSaya('jurnal'),
  menunggu=Jall.filter(function(j){return !j.verif&&!j.cat}),kendala=menunggu.filter(function(j){return String(j.kendala||'').trim()}),
  baris=G.map(function(g){
   var A=Aall.filter(function(x){return x.sid===g.sid}),st=pkbStatusHari(g,tgl,A,pkHariTempat(g.tempatId)),
    jh=Jall.some(function(j){return j.sid===g.sid&&j.tanggal===tgl});
   return {sid:g.sid,nama:pkNm(g),kelas:pkKl(g),tempat:pkTempatNama(g.tempatId),status:st[0],tone:st[1],
    jurnal:st[0]==='Hadir'?(jh?'Jurnal terisi':'Jurnal belum'):'',menunggu:menunggu.filter(function(j){return j.sid===g.sid}).length};
  }),
  rank={'Belum absen':0,'Izin':1,'Sakit':1,'Hadir':2};
 baris.sort(function(a,b){var ra=rank[a.status]==null?3:rank[a.status],rb=rank[b.status]==null?3:rank[b.status];return ra-rb||a.nama.localeCompare(b.nama,'id')});
 var belum=baris.filter(function(r){return r.status==='Belum absen'}),
  telat=pkListSaya('tempat').filter(function(t){
   if(!G.some(function(g){return g.tempatId===t.id}))return false;
   var k=pkKunjunganAkhir(t.id),h=k?pkHariSejak(k.tanggal):999;return h>30}),
  P=[];
 if(kendala.length)P.push({kunci:'kendala',teks:kendala.length+' siswa menulis kendala/pertanyaan yang belum dijawab',
  item:kendala.sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))}).slice(0,5).map(function(j){return {id:j.id,sid:j.sid,nama:pkNm(j),ket:pkbPotong(j.kendala,140)}})});
 if(belum.length)P.push({kunci:'belum',teks:belum.length+' siswa belum absen hari ini',item:belum.slice(0,6).map(function(r){return {sid:r.sid,nama:r.nama,ket:r.tempat}})});
 if(menunggu.length)P.push({kunci:'jurnal',teks:menunggu.length+' jurnal menunggu catatan',tab:'jurnal'});
 if(telat.length)P.push({kunci:'monitor',teks:telat.length+' tempat PKL perlu dimonitor (lebih dari 30 hari)',tab:'kunjungan'});
 var me=S.user.id,adm=actRole()==='admin',grup={};
 pkList('info').filter(function(x){return adm||x.dari===me}).forEach(function(x){
  var k=x.grup||x.id,e=grup[k]||(grup[k]={grup:k,judul:x.judul||'',untuk:x.untuk||'',tanggal:x.tanggal||'',penting:!!x.penting,jml:0,ts:x.ts||0});
  e.jml++;if((x.ts||0)>e.ts)e.ts=x.ts||0;
 });
 var T=Object.keys(grup).map(function(k){return grup[k]}).sort(function(a,b){return b.ts-a.ts}).slice(0,8);
 return {peran:'staf',tanggal:tgl,boleh:!isLihat(),hp:pkbHp(),
  ringkas:{siswa:baris.length,hadir:baris.filter(function(r){return r.status==='Hadir'}).length,belum:belum.length,menunggu:menunggu.length,kendala:kendala.length},
  perhatian:P,baris:baris.slice(0,PKB.maks),sisa:Math.max(0,baris.length-PKB.maks),terkirim:T,
  kosong:pkHanyaBimbingan()?'Anda belum membimbing siswa. Minta Admin atau Wakasek Hubin menetapkan siswa bimbingan Anda.':'Belum ada siswa PKL aktif.'};
}
function pkbPotong(s,n){s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s}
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
 var me=S.user,grup=uid(),hp=pkbWa(pkbHp()),untuk=pkbUntukTeks(o.untuk,R),tgl=pkToday();
 PK.simpan=1;render();
 Promise.all(R.map(function(g){
  return pkPut('info',{id:uid(),grup:grup,sid:g.sid,judul:judul,isi:isi,penting:o.prioritas==='penting'?1:0,dari:me.id,dariNama:me.nama||'',hp:hp,untuk:untuk,jml:R.length,tanggal:tgl});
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
document.addEventListener('change',function(e){
 var t=e.target;if(!t||!t.dataset||t.dataset.pkbhp===undefined||!S.user)return;
 var v=String(t.value||'').trim();
 if(v&&!pkbWa(v)){toast('Nomor WhatsApp tidak valid. Contoh: 081234567890');return}
 pkbHpSimpan(v);toast(v?'Nomor WhatsApp tersimpan di perangkat ini.':'Nomor WhatsApp dihapus.');
});
