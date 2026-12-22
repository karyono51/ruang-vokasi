/* Salinan JS sebelum evaluasi mingguan pindah ke TypeScript (pembanding uji). */
var AR={m:{}};
function arYmd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function arSenin(t){var d=t?new Date(t+'T00:00:00'):new Date();if(!t)d.setDate(d.getDate()-7);d.setDate(d.getDate()-(d.getDay()+6)%7);return arYmd(d)}
function arAkhir(s){var d=new Date(s+'T00:00:00');d.setDate(d.getDate()+6);return arYmd(d)}
/* baris: satu per siswa. Harian dihitung per sesi kehadiran; PKL per hari. */
function arHitung(j,senin){
 var akhir=arAkhir(senin),M={};
 function B(id,n,k){return M[id]||(M[id]={nama:n,kelas:k,H:0,S:0,I:0,A:0,hari:{}})}
 function dalam(t){return t>=senin&&t<=akhir}
 if(j==='harian'){
  var U={};(S.users||[]).forEach(function(u){U[u.id]=u});
  (typeof schObsList==='function'?schObsList(S.observasi||[]):S.observasi||[]).forEach(function(r){
   if(r.tipe!=='absen'||r.kategori!=='hadir'||!dalam(String(r.tanggal)))return;
   var R=abPay(r).rows;Object.keys(R).forEach(function(id){var u=U[id];if(!u)return;var b=B(id,u.nama,u.kelas||'');if(b[R[id].s]!=null)b[R[id].s]++});
  });
 }else{
  pkList('absen').forEach(function(a){
   if(a.uji||!dalam(a.tanggal)||a.tipe==='pulang')return;
   var b=B(a.sid,pkNm(a),pkKl(a)),k=a.tipe==='masuk'?'H':a.tipe==='sakit'?'S':a.tipe==='izin'?'I':'';
   if(k&&!b.hari[a.tanggal]){b.hari[a.tanggal]=1;b[k]++}
  });
 }
 return Object.keys(M).map(function(id){return M[id]}).sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')});
}
