/* Salinan beku tanda peringatan absen sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
function pkSelisihMnt(a){
 if(!a||!a.dibuat||!a.ts)return null;
 var sv=Date.parse(a.dibuat);if(isNaN(sv))return null;
 return Math.round((sv-a.ts)/60000);
}
function pkFmtMnt(m){m=Math.abs(m);return m>=60?Math.floor(m/60)+' j '+(m%60)+' mnt':m+' mnt'}
function pkTandaAbsen(a){
 if(a.koreksi)return '<div class="note"><span class="pill warn">Koreksi guru</span> '+esc(a.olehNama||'')+'</div>';
 if(a.malam)return '';
 if(a.uji)return '<div class="note"><span class="pill warn">Data uji coba admin</span> tidak dihitung di rekap</div>';
 if(!a.dibuat)return '';
 var s=new Date(Date.parse(a.dibuat)+7*3600000).toISOString().slice(0,10);
 if(s!==a.tanggal)return '<div class="note"><span class="pill warn">Periksa tanggal</span> diterima server '+esc(s)+' (offline atau jam HP tidak sesuai)</div>';
 /* tanggal cocok: periksa selisih menit. Toleransi: maju 5 menit (selisih jam kecil), terlambat 15 menit (unggah selfie di sinyal lemah). */
 var m=pkSelisihMnt(a);
 if(m===null)return '';
 if(m<-5)return '<div class="note"><span class="pill warn">Jam HP maju</span> ±'+pkFmtMnt(m)+' lebih awal dari jam server (jam HP tidak sesuai)</div>';
 if(m>15)return '<div class="note"><span class="pill warn">Terkirim terlambat</span> ±'+pkFmtMnt(m)+' setelah absen ditekan (offline, atau jam HP dimundurkan)</div>';
 return '';
}
