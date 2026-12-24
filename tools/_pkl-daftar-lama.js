/* Salinan beku sebelum tahap 4; hanya untuk tools/uji-pkl-daftar.mjs. */
function pkTempatSaya(){
 if(actRole()!=='guru'||!S.user)return null;
 var id=S.user.id,ada={};
 pkList('tugas').forEach(function(g){if(g.guruId===id&&g.status!=='dibatalkan')ada[g.tempatId]=1});
 pkList('kunjungan').forEach(function(k){if(k.guruId===id)ada[k.tempatId]=1});
 return pkList('tempat').filter(function(t){return ada[t.id]||t.dibuatOleh===id});
}
function pkSidSaya(){
 if(!pkHanyaBimbingan())return null;
 var id=S.user.id,s={};
 pkList('tugas').forEach(function(g){if(g.guruId===id&&g.status!=='dibatalkan')s[g.sid]=1});
 return s;
}
function pkListSaya(k){
 var L=pkList(k);
 /* jurnal akun contoh: sama seperti absen, tidak tampil ke guru; admin melihatnya bila saklar contoh menyala */
 if(k==='jurnal'&&isStaff())L=L.filter(function(x){return akunTampilNama(x.nama)});
 if(!pkHanyaBimbingan())return L;
 var id=S.user.id,m={};
 if(k==='tugas')return L.filter(function(g){return g.guruId===id});
 if(k==='tempat'||k==='kunjungan'){
  (pkTempatSaya()||[]).forEach(function(t){m[t.id]=1});
  return L.filter(function(x){return k==='tempat'?m[x.id]:(m[x.tempatId]||x.guruId===id)});
 }
 if(k==='absen'||k==='jurnal'||k==='nilai'){var s=pkSidSaya();return L.filter(function(x){return s[x.sid]})}
 if(k==='info')return L.filter(function(x){return x.dari===id});
 return L;
}
function pkRekapBaris(){
 var T=pkList('tugas').filter(function(x){return x.status!=='dibatalkan'}),ada={},kt=pkHanyaBimbingan();
 T.forEach(function(g){ada[g.sid]=1});
 var G=T.filter(function(g){return akunTampilNama(pkNm(g))&&(!kt||g.guruId===S.user.id)});
 /* siswa kelas yang belum ditempatkan tetap muncul (baris tanpa tempat), kecuali bagi guru biasa */
 if(!kt)pkRosterSiswa().forEach(function(u){if(!ada[u.id])G.push({sid:u.id,nama:u.nama,kelas:u.kelas,sekolah:u.sekolah||'',tempatId:'',status:'',stub:true})});
 return G.map(function(g){
  var r=pkRekap(g.sid),n=pkList('nilai').filter(function(x){return x.sid===g.sid})[0],c=pkCekOf(g.sid),nc=c?PK_CEK.filter(function(x){return c.items&&c.items[x[0]]}).length:0,gu=g.guruId&&pkUser(g.guruId);
  return {g:g,r:r,nis:pkNisSiswa(pkUser(g.sid)),nama:pkNm(g),kelas:pkKl(g),nilai:n?pkNilaiAkhir(n):null,jurnal:pkList('jurnal').filter(function(x){return x.sid===g.sid}).length,cek:nc,guru:gu?gu.nama:(g.guruNama||'')};
 }).sort(pkBandingNis);
}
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
