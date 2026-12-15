# Peran Wakasek Hubin (`hubin`)

Berkas: `js/peran-hubin.js` (dimuat setelah `peran-ukk.js`). Uji: `node tools/uji-peran-hubin.mjs`, dan bagian "Wakasek Hubin" di `tools/uji-pkl-io.mjs`.

## Yang boleh
- Melihat dan mengelola PKL seluruh sekolahnya: semua tempat, penempatan, absen, jurnal, monitoring, nilai, kelengkapan, dan Rekap PKL per siswa **termasuk siswa yang belum ditempatkan**. Guru biasa hanya melihat siswa bimbingannya (`pkHanyaBimbingan()` hanya berlaku untuk peran aktif guru).
- Menempatkan siswa, menambah tempat, mengisi nilai dan koreksi PKL, mengunduh Excel dan PDF PKL.
- Rekap nilai, Administrasi akademik (lihat), dan Alumni.
- Pintasan Beranda: PKL, Alumni, Rekap nilai, Akademik.

- Hubin melihat semua tab dan ekspor PKL utuh; guru biasa hanya bimbingannya di semua tab dan ekspor (`pkListSaya()` di `js/pkl.js`).

## Yang tidak boleh
- Tab **Pengaturan** PKL, menghapus absen, dan data contoh: tetap khusus Admin.
- Mengelola akun, hapus nilai, dan observasi guru/UKK (tidak diberi izin `observasi`).
- Bukan hanya-lihat: berbeda dengan Kepala Sekolah dan Pengawas.

## Membuat akun
1. Menu **Akun** > ubah akun > centang **Wakasek Hubin**. Boleh digabung dengan **Guru** (peran ganda); akun Guru + Wakasek Hubin masuk sebagai Guru, lalu pindah lewat tombol peran di header.
2. Ketuk **Sinkron label login**. Peran hubin dihitung sebagai `guru` untuk label Appwrite (perlu agar boleh membaca koleksi), jadi label tidak perlu ditambah manual. Fungsi `akun-admin` tidak berubah dan tidak perlu di-deploy ulang.
3. Impor Excel: kolom peran berisi "hubin" atau "hubungan industri" menjadi `hubin`.

## Batas yang perlu dipahami
- Seperti peran lain, pembatasan ini dijalankan aplikasi, bukan server. Selama izin per dokumen di Appwrite belum selesai (PKL bagian 3), data PKL semua guru tetap sampai ke perangkat guru; yang rapi baru tampilannya.
- Label `hubinmedina` / `hubindarulfatwa` kini bisa dipasang: `node tools/label-sekolah.mjs` (laporan) lalu `--terapkan`. Label ini belum dipakai izin dokumen; itu tahap 2 bagian 3 (izin dokumen mengikuti guru pembimbing).
- Kolom peran muat sampai 64 karakter (docs-PERAN-GANDA.md); `admin,kepsek,guru,hubin,siswa` masih muat.
