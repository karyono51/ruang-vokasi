/* Salinan penguraian impor JavaScript lama, hanya untuk uji pembanding. */
/* Monitoring */
function pkoParseKunjungan(rows){
 var h=pkoHasil(),seen={};
 rows.forEach(function(w){
  var r=w.r;function bad(m){h.err.push({line:w.line,msg:m})}
  if(pkoContoh(r.tempat))return h.contoh++;
  var tgl=pkxTgl(r.tanggal);
  if(pkxKosong(r.tanggal))return bad('Tanggal kosong');
  if(tgl===null)return bad('Tanggal tidak terbaca (tulis yyyy-mm-dd atau dd/mm/yyyy): '+pkxTeks(r.tanggal));
  if(pkxKosong(r.tempat))return bad('Tempat PKL kosong');
  var tc=pkoTempatCari(pkxTeks(r.tempat),pkxTeks(r.kota));if(tc.err)return bad(tc.err);var tp=tc.t;
  var gu=null;if(!pkxKosong(r.guru)){var gc=pkoGuruCari(pkxTeks(r.guru));if(gc.err)return bad(gc.err);gu=gc.g}
  var md='';if(!pkxKosong(r.mode)){var ms=pkxTeks(r.mode).toLowerCase();md=/daring|online|telepon|video/.test(ms)?'daring':/langsung|kunjung|luring|datang/.test(ms)?'luring':null;if(md===null)return bad('Cara harus "Kunjungan langsung" atau "Daring": '+pkxTeks(r.mode))}
  var key=tgl+'|'+tp.id;if(seen[key])return bad('Duplikat di dalam berkas (tanggal dan tempat sama dengan baris '+seen[key]+')');seen[key]=w.line;
  var ex=pkList('kunjungan').filter(function(k){return k.tanggal===tgl&&k.tempatId===tp.id})[0]||null,o=ex?Object.assign({},ex):{id:uid(),mode:'luring'};
  o.tanggal=tgl;o.tempatId=tp.id;if(md)o.mode=md;
  if(gu){o.guruId=gu.id;o.guruNama=gu.nama}
  else if(!ex){var g0=pkList('tugas').filter(function(x){return x.tempatId===tp.id&&x.status==='aktif'&&x.guruId})[0],u0=g0&&pkUser(g0.guruId);if(u0){o.guruId=u0.id;o.guruNama=u0.nama}}
  var tm=pkxTeks(r.temuan,true),tl=pkxTeks(r.tindak,true);
  if(tm.length>PKX_TEKS||tl.length>PKX_TEKS)return bad('Temuan atau tindak lanjut terlalu panjang (maksimal '+PKX_TEKS+' karakter)');
  if(tm)o.temuan=tm;if(tl)o.tindak=tl;
  if(ex&&pkoSama(ex,o,['guruId','mode','temuan','tindak'],{mode:'luring'}))return h.same++;
  h.ok.push({line:w.line,baru:!ex,rec:ex,o:o});
 });
 return pkoAkhir(h,rows);
}
/* Nilai */
function pkoParseNilai(rows){
 var h=pkoHasil(),pool=pkSiswaAll(),seen={};
 rows.forEach(function(w){
  var r=w.r;function bad(m){h.err.push({line:w.line,msg:m})}
  if(pkoContoh(r.nama))return h.contoh++;
  var s=pkoSiswaCari(r,pool);if(s.err)return bad(s.err);var u=s.u;
  if(!pkoPeserta(u))return bad(u.nama+' bukan peserta PKL (kelas XII atau sudah punya penempatan)');
  var p={},gagal='';
  [1,2,3,4].forEach(function(i){
   var v=r['tp'+i];if(gagal||pkxKosong(v))return;
   var n=pkxAngka(v);if(n==null||n<0||n>100)gagal='TP'+i+' harus angka 0 sampai 100: '+pkxTeks(v);else p['tp'+i]=Math.round(n*100)/100;
  });
  if(gagal)return bad(gagal);
  ['catGuru','catInstr'].forEach(function(k){var t=pkxTeks(r[k],true);if(t.length>PKX_TEKS)gagal='Catatan terlalu panjang (maksimal '+PKX_TEKS+' karakter)';else if(t)p[k]=t});
  if(gagal)return bad(gagal);
  if(seen[u.id])return bad('Duplikat di dalam berkas: '+u.nama+' (sama dengan baris '+seen[u.id]+')');seen[u.id]=w.line;
  var ex=pkList('nilai').filter(function(x){return x.sid===u.id})[0]||null,o=ex?Object.assign({},ex):{id:uid(),tp1:'',tp2:'',tp3:'',tp4:''};
  Object.assign(o,p);o.sid=u.id;o.nama=u.nama;o.kelas=u.kelas||'';
  var tg=pkTugasSiswa(u.id);if(tg)o.tempatId=tg.tempatId;
  if(ex&&pkoSama(ex,o,['tp1','tp2','tp3','tp4','catGuru','catInstr']))return h.same++;
  h.ok.push({line:w.line,baru:!ex,rec:ex,o:o});
 });
 return pkoAkhir(h,rows);
}
/* Kelengkapan */
function pkoYa(v){
 if(typeof v==='boolean')return v;
 if(typeof v==='number')return v===1?true:v===0?false:null;
 var s=pkxTeks(v).toLowerCase();
 if(/^(ya|y|iya|sudah|ok|v|x|1|true|✓|✔|lengkap|ada|selesai)$/.test(s))return true;
 if(/^(belum|tidak|t|n|no|0|false|-|kosong)$/.test(s))return false;
 return null;
}
function pkoParseCek(rows){
 var h=pkoHasil(),pool=pkSiswaAll(),seen={};
 var punya={};pkList('tugas').forEach(function(t){if(t.status!=='dibatalkan')punya[t.sid]=1});
 rows.forEach(function(w){
  var r=w.r;function bad(m){h.err.push({line:w.line,msg:m})}
  if(pkoContoh(r.nama))return h.contoh++;
  var s=pkoSiswaCari(r,pool);if(s.err)return bad(s.err);var u=s.u;
  if(!punya[u.id])return bad(u.nama+' belum punya penempatan PKL');
  var p={},gagal='';
  PK_CEK.forEach(function(x,i){var v=r[x[0]];if(gagal||pkxKosong(v))return;var y=pkoYa(v);if(y===null)gagal='Kolom "'+PKO_PENDEK[i]+'" harus Ya atau Belum: '+pkxTeks(v);else p[x[0]]=y});
  if(gagal)return bad(gagal);
  if(seen[u.id])return bad('Duplikat di dalam berkas: '+u.nama+' (sama dengan baris '+seen[u.id]+')');seen[u.id]=w.line;
  var ex=pkCekOf(u.id),items=Object.assign({},ex&&ex.items||{},p),o=ex?Object.assign({},ex):{id:'cek_'+u.id,sid:u.id};
  o.items=items;o.sid=u.id;o.nama=u.nama;
  var beda=Object.keys(p).some(function(k){return !!(ex&&ex.items&&ex.items[k])!==p[k]});
  if(ex&&!beda)return h.same++;
  if(!ex&&!Object.keys(p).some(function(k){return p[k]}))return h.same++;
  h.ok.push({line:w.line,baru:!ex,rec:ex,o:o});
 });
 return pkoAkhir(h,rows);
}

