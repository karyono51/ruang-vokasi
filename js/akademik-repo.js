/* akademik-repo.js: akses koleksi Akademik (pola Repository, acuan Ruang Vokasi). Dimuat sebelum akademik.js.
   Semua pemanggilan database Akademik (akademik, akademik_sdm) lewat berkas ini; akademik.js tidak menyentuh Cloud.db, Cloud.list,
   Cloud.remove, atau Appwrite.Query langsung. Perilaku sama dengan sebelumnya: hanya dipindah. */
var AKC={tahun:'akademik',kelas:'akademik',mapel:'akademik',tugas:'akademik',guru:'akademik_sdm'};
/* Simpan satu dokumen. sudahAda=false: buat dulu, bila 409 (sudah ada) ubah. sudahAda=true: ubah dulu, bila 404 (belum ada) buat. Galat lain diteruskan. */
async function akRepoSimpan(col,id,data,sudahAda){
 var db=Cloud.db;
 if(!sudahAda){try{await db.createDocument(CFG.DB,col,id,data)}catch(e){if(e&&e.code===409)await db.updateDocument(CFG.DB,col,id,data);else throw e}}
 else{try{await db.updateDocument(CFG.DB,col,id,data)}catch(e){if(e&&e.code===404)await db.createDocument(CFG.DB,col,id,data);else throw e}}
}
/* Hapus satu dokumen; true bila berhasil. */
function akRepoHapus(col,id){return Cloud.remove(col,id)}
/* Daftar dokumen koleksi. sejakIso (opsional): hanya yang $updatedAt-nya lebih baru. */
function akRepoDaftar(col,sejakIso){
 if(!sejakIso)return Cloud.list(col);
 return Cloud.list(col,[Appwrite.Query.greaterThan('$updatedAt',sejakIso)]);
}
