# Soal untuk siswa lewat fungsi server (tahap 4)

Sebelumnya siswa membaca koleksi `banksoal` langsung dari aplikasi, sehingga semua akun yang login bisa membaca seluruh soal kapan saja
lewat API. Sekarang siswa membaca soal lewat aksi `soalBaca` pada fungsi CBT (`akun-admin`).

## Aturan di server
- Siswa mendapat soal hanya bila ada akses: latihan yang sedang dibuka guru untuk kelas dan sekolahnya, ujian terbuka atau terjadwal
  yang belum dikerjakan (peserta tetap `pes` dan ruang/gelombang ikut dihitung), atau ujian yang sedang berjalan.
- Soal nonaktif, soal khusus ujian saat hanya latihan yang dibuka (dan sebaliknya), dan soal kelas lain dikirim sebagai kerangka kosong
  (`aktif:false`, tanpa isi). Kerangka ini menimpa salinan lama di HP.
- Kunci, pembahasan, rubrik, kunci jawaban uraian, dan benar/salah PG kategori tidak pernah ikut.
- Pengaturan soal bawaan (dokumen `{"bawaan":1}`) ikut apa adanya karena tidak berisi soal.
- Guru dan admin tetap membaca `banksoal` langsung (butuh izin Read untuk `guru` dan `admin`).

## Klien
`bsBacaSoalSiswa` (js/banksoal.js) memanggil `soalBaca`. Bacaan penuh diulang tiap 24 jam, atau bila `sig` akses berubah
(L = latihan, U = ujian); selain itu hanya soal yang berubah sejak titik baca terakhir. Bila fungsi server belum diperbarui
(aksi tidak dikenal) atau `CBT_AMAN:false`, klien memakai pembacaan langsung seperti sebelumnya.

## Urutan pasang (jangan ubah izin sebelum langkah 4 lolos)
1. Deploy ulang fungsi `akun-admin` dari `akun-admin-soal.tar.gz`.
2. Pasang aplikasi (`sh up.sh "soal siswa lewat Function"`), lalu ketuk Perbarui aplikasi.
3. Uji sebagai siswa: Latihan soal (latihan dibuka guru) dan satu CBT. Di `akun-admin` > Executions harus ada eksekusi `soalBaca` berstatus 200.
4. Ubah izin `banksoal`: centang Read untuk `guru` dan `admin`, Update; baru hapus baris All users, Update.
5. Uji ulang sebagai siswa dan sebagai guru (buka Bank soal, ketuk Segarkan). Bila ada yang gagal: tambahkan lagi All users > Read.

## Uji
`node tools/uji-soal-siswa.mjs` (server) dan `node tools/uji-soal-siswa-klien.mjs` (klien).
