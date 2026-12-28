# Penguncian absen di server

1. (v136) Aksi `absenSimpan` di `akun-admin`. Uji: `node tools/uji-absen-server.mjs`. Belum dipakai aplikasi.
2. Buat koleksi `absen_kelas` (atribut sama dengan `observasi`, Document security aktif, read hanya label admin, tanpa create/update/delete), lalu deploy `akun-admin`.
3. Aplikasi menyimpan dan membaca absen lewat koleksi itu, termasuk antrean offline dan hapus sesi.
4. Absen lama di `observasi` hanya dibaca bila dibuat sebelum tanggal peralihan (`$createdAt`).

Syarat sebelum langkah 3: `foto-drive` (laporan orangtua dan arsip harian) masih membaca `observasi` saja, jadi harus ikut membaca `absen_kelas`. Bila tidak, isian baru hilang dari laporan dan arsip.
Aksi `absenHapus` (v137) sudah ada di `akun-admin` untuk "Hapus sesi".

v141: batas peralihan 11 Januari 2027 00.00 WIB (`BATAS` di `js/kunci-absen.js`, juga di `foto-drive` `arsip.js` dan `laporan.js`). Bacaan per peran lewat aksi `absenBaca`; hapus meninggalkan dokumen tanpa isian.
