/* lkpd-repo.js: akses database LKPD (pola Repository, acuan Ruang Vokasi). Dimuat sebelum lkpd.js.
   Pemanggilan database langsung untuk koleksi LKPD (lkpd, lkpd_modules, lkpd_bukti) lewat berkas ini; berkas lkpd*.js tidak menyentuh
   Cloud.db, Cloud.list, Cloud.remove, Cloud.flush, Appwrite.Query, atau CFG.DB. Penyimpanan lokal (localStorage) dan sinkron otomatis lewat
   S.lkpd/S.lkpdModules di core.js tidak berubah. Perilaku sama dengan sebelumnya: hanya dipindah. */
var LKKOL={lkpd:'lkpd',modul:'lkpd_modules',bukti:'lkpd_bukti'};
/* Foto bukti satu pengumpulan (dokumen mentah; pemanggil memetakan dengan fromDoc). */
function lkRepoBukti(lkpdId){return Cloud.list(LKKOL.bukti,[Appwrite.Query.equal('lkpdId',[lkpdId])])}
/* Hapus satu dokumen di server. Galat diteruskan (pemanggil yang menanganinya, mis. 404 dianggap sudah terhapus). */
function lkRepoHapusDok(col,id){return Cloud.db.deleteDocument(CFG.DB,col,id)}
/* Hapus satu modul LKPD di server; true bila berhasil. */
function lkRepoHapusModul(id){return Cloud.remove(LKKOL.modul,id)}
/* Dorong antrean sinkron ke server bila awan aktif. */
function lkRepoSinkron(){if(Cloud.on)Cloud.flush()}
