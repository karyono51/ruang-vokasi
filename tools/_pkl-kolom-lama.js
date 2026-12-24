// salinan JS lama (v62)
function pkKolom(fl,val,f){
 var v=val==null?'':String(val);
 if(fl.t==='foto')return {t:'html',k:fl.k,html:pkField(fl,val,f)};
 var x={t:fl.t,k:fl.k,l:fl.l+(fl.r?' *':''),cur:v,ph:fl.ph};
 if(fl.t==='select'){
  var L=pkNorm(typeof fl.o==='function'?fl.o(f||{}):fl.o);
  if(v&&!pkFlat(L).some(function(o){return String(o.v)===v}))L=L.concat([pkO(v,fl.fb||'(data tidak ditemukan)','Pilih ulang')]);
  var sel=pkFlat(L).filter(function(o){return String(o.v)===v})[0];
  x.opsi=L;x.ket=sel&&sel.ket||'';x.judul=fl.jd||fl.l;x.cari=!!fl.cari;
 }
 return x;
}
function pkDefault(k){
 var t=pkToday(),sy=pkHanyaBimbingan()?S.user.id:'';
 if(sy&&k==='kunjungan')return {tanggal:t,mode:'luring',guruId:sy};
 if(k==='tempat')return {negeri:'dalam',radius:200};
 if(k==='tugas')return {status:'aktif',mulai:t};
 if(k==='koreksi')return {tanggal:PK.ft||t,tipe:'masuk'};
 if(k==='info'){var un=PK.pesanUntuk||'semua';PK.pesanUntuk='';return {untuk:un,prioritas:'biasa'}}
 if(k==='jurnal'||k==='kunjungan')return {tanggal:t,mode:'luring'};
 return {};
}
