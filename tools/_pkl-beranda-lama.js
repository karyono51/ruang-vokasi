/* Salinan beku data Beranda PKL pembimbing sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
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
   if(!G.some(function(g){return g.tempatId===t.id&&!((g.mulai&&g.mulai>tgl)||(g.selesai&&g.selesai<tgl))}))return false;
   var k=pkKunjunganAkhir(t.id),h=k?pkHariSejak(k.tanggal):999;return h>30}),
  P=[];
 if(kendala.length)P.push({kunci:'kendala',teks:kendala.length+' siswa menulis kendala/pertanyaan yang belum dijawab',
  item:kendala.sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))}).slice(0,5).map(function(j){return {id:j.id,sid:j.sid,nama:pkNm(j),ket:pkbPotong(j.kendala,140)}})});
 if(belum.length)P.push({kunci:'belum',teks:belum.length+' siswa belum absen hari ini',item:belum.slice(0,6).map(function(r){return {sid:r.sid,nama:r.nama,ket:r.tempat}})});
 if(menunggu.length)P.push({kunci:'jurnal',teks:menunggu.length+' jurnal menunggu catatan',tab:'jurnal'});
 if(telat.length)P.push({kunci:'monitor',teks:telat.length+' tempat PKL perlu dimonitor (lebih dari 30 hari)',tab:'kunjungan'});
 var me=S.user.id,adm=actRole()==='admin',grup={};
 pkList('info').filter(function(x){return adm||x.dari===me}).forEach(function(x){
  var k=x.grup||x.id,e=grup[k]||(grup[k]={grup:k,judul:x.judul||'',untuk:x.untuk||'',tanggal:pkbTgl(x.tanggal),penting:!!x.penting,jml:0,ts:x.ts||0});
  e.jml++;if((x.ts||0)>e.ts)e.ts=x.ts||0;
 });
 var T=Object.keys(grup).map(function(k){return grup[k]}).sort(function(a,b){return b.ts-a.ts}).slice(0,8);
 return {peran:'staf',tanggal:pkbTgl(tgl),boleh:!isLihat(),
  ringkas:{siswa:baris.length,hadir:baris.filter(function(r){return r.status==='Hadir'}).length,belum:belum.length,menunggu:menunggu.length,kendala:kendala.length},
  perhatian:P,baris:baris.slice(0,PKBR.maks),sisa:Math.max(0,baris.length-PKBR.maks),terkirim:T,
  kosong:pkHanyaBimbingan()?'Anda belum membimbing siswa. Minta Admin atau Wakasek Hubin menetapkan siswa bimbingan Anda.':'Belum ada siswa PKL aktif.'};
}
function pkbPotong(s,n){s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s}
