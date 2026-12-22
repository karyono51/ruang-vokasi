/* Salinan penguraian impor JavaScript lama, hanya untuk uji pembanding. */
/* Penempatan */
function pkoParseTugas(rows){
 var h=pkoHasil(),pool=pkSiswaAll(),virt=pkList('tugas').map(function(t){return {id:t.id,sid:t.sid,tempatId:t.tempatId,status:t.status||'aktif',o:t,baru:false}});
 function vAkt(sid,exc){return virt.filter(function(v){return v.sid===sid&&v.status==='aktif'&&v.id!==exc})[0]||null}
 function vIsi(tid,exc){return virt.filter(function(v){return v.tempatId===tid&&v.status==='aktif'&&v.id!==exc}).length}
 /* baris Selesai/Dibatalkan diproses lebih dulu agar slot aktif dan kuota terbebas sebelum penempatan aktif baru (siswa pindah tempat) */
 var rank=function(w){return /^(selesai|batal|dibatal)/i.test(pkxTeks(w.r.status))?0:1};
 rows.slice().sort(function(a,b){return rank(a)-rank(b)||a.line-b.line}).forEach(function(w){
  var r=w.r;function bad(m){h.err.push({line:w.line,msg:m})}
  if(pkoContoh(r.nama))return h.contoh++;
  var s=pkoSiswaCari(r,pool);if(s.err)return bad(s.err);var u=s.u;
  if(!pkoPeserta(u))return bad(u.nama+' bukan peserta PKL (kelas XII atau sudah punya penempatan)');
  if(pkxKosong(r.tempat))return bad('Tempat PKL kosong');
  var tc=pkoTempatCari(pkxTeks(r.tempat),pkxTeks(r.kota));if(tc.err)return bad(tc.err);var tp=tc.t;
  var gu=null;if(!pkxKosong(r.guru)){var gc=pkoGuruCari(pkxTeks(r.guru));if(gc.err)return bad(gc.err);gu=gc.g}
  var mulai=pkxTgl(r.mulai),selesai=pkxTgl(r.selesai);
  if(mulai===null)return bad('Tanggal "Mulai" tidak terbaca (tulis yyyy-mm-dd atau dd/mm/yyyy): '+pkxTeks(r.mulai));
  if(selesai===null)return bad('Tanggal "Selesai" tidak terbaca (tulis yyyy-mm-dd atau dd/mm/yyyy): '+pkxTeks(r.selesai));
  var st='';
  if(!pkxKosong(r.status)){var sx=pkxTeks(r.status).toLowerCase();st=/^aktif/.test(sx)?'aktif':/^selesai/.test(sx)?'selesai':/^(batal|dibatal)/.test(sx)?'dibatalkan':null;if(st===null)return bad('Status harus Aktif, Selesai, atau Dibatalkan: '+pkxTeks(r.status))}
  var cands=virt.filter(function(v){return v.sid===u.id&&v.tempatId===tp.id}),ex=null,ev=null;
  if(cands.length===1)ev=cands[0];
  else if(cands.length>1){ev=mulai&&cands.filter(function(c){return c.o.mulai===mulai})[0]||null;if(!ev)return bad('Siswa ini punya '+cands.length+' penempatan di tempat yang sama. Isi Mulai persis seperti data yang ada.')}
  if(ev){if(ev.baru)return bad('Duplikat di dalam berkas: '+u.nama+' di '+tp.nama);ex=ev.o}
  var o;
  if(ex)o=Object.assign({},ex);
  else{if(!mulai||!selesai)return bad('Mulai dan Selesai wajib diisi untuk penempatan baru');o={id:uid(),sid:u.id,status:'aktif'}}
  o.sid=u.id;o.tempatId=tp.id;
  if(gu){o.guruId=gu.id;o.guruNama=gu.nama}
  if(mulai)o.mulai=mulai;if(selesai)o.selesai=selesai;if(st)o.status=st;
  var ins=pkxTeks(r.instruktur);if(ins)o.instruktur=ins;else if(!o.instruktur)o.instruktur=tp.instruktur||'';
  if(o.selesai<o.mulai)return bad('Tanggal selesai lebih awal dari mulai');
  if((o.status||'aktif')==='aktif'){
   var dup=vAkt(u.id,o.id);if(dup)return bad(u.nama+' sudah punya penempatan aktif di '+pkTempatNama(dup.tempatId)+'. Tulis baris penempatan lama sebagai Selesai atau Dibatalkan.');
   if(tp.kuota&&vIsi(tp.id,o.id)>=+tp.kuota)return bad('Kuota '+tp.nama+' ('+tp.kuota+') sudah penuh');
  }
  if(ev){ev.tempatId=o.tempatId;ev.status=o.status||'aktif';ev.o=Object.assign({},ex,o)}
  else virt.push({id:o.id,sid:o.sid,tempatId:o.tempatId,status:o.status||'aktif',o:o,baru:true});
  if(ex&&pkoSama(ex,o,['tempatId','guruId','instruktur','mulai','selesai','status'],{status:'aktif'}))return h.same++;
  h.ok.push({line:w.line,baru:!ex,rec:ex,o:o});
 });
 return pkoAkhir(h,rows);
}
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

