# Penguncian absen di server

1. (v136) Aksi `absenSimpan` di `akun-admin`. Uji: `node tools/uji-absen-server.mjs`. Belum dipakai aplikasi.
2. Buat koleksi `absen_kelas` (atribut sama dengan `observasi`, Document security aktif, read hanya label admin, tanpa create/update/delete), lalu deploy `akun-admin`.
3. Aplikasi menyimpan dan membaca absen lewat koleksi itu, termasuk antrean offline dan hapus sesi.
4. Absen lama di `observasi` hanya dibaca bila dibuat sebelum tanggal peralihan (`$createdAt`).

Selama langkah 3 dan 4 belum selesai, aturan walikelas masih berlaku di layar saja.
