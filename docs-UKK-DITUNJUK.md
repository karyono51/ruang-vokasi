# Ujian UKK hanya untuk siswa yang ditunjuk

Berkas: `js/ukk-kelola.js` (`ukkDitunjuk`, `ukkKunciUntuk`, `ukkPesRoster`, `ukkPesHtml`). Uji: `node tools/uji-ukk-ditunjuk.mjs`. Tidak ada perubahan skema Appwrite.

## Aturan
- Mode **Ujian**: hanya akun siswa yang ID-nya ada di `pes` unit yang bisa mulai. Selain itu kartu unit menampilkan "Ujian ini hanya untuk siswa yang ditunjuk guru. Kamu belum ditunjuk." dan tombol Mulai tidak muncul.
- Mode **Latihan**: tidak dibatasi.
- **Daftar kosong = tidak ada siswa yang bisa mengerjakan** (pesan yang sama). Guru melihat penanda "Belum ada siswa ditunjuk" di kartu unit dan peringatan di Pengaturan.
- Urutan pesan kunci untuk siswa: belum tampil, jadwal belum dibuka, jadwal sudah ditutup, belum ditunjuk, kesempatan habis.
- Siswa yang sudah punya pengerjaan berjalan (draf, tombol Lanjutkan) tetap bisa melanjutkan walau kemudian dicabut penunjukannya. Pratinjau guru tidak terkena pembatasan.

## Mengatur (guru dan admin)
Kelola UKK > **Pengaturan** > pilih mode Ujian. Bagian **Siswa yang ditunjuk mengikuti ujian** memuat siswa aktif kelas unit pada sekolah aktif, urut nama, dengan **Pilih semua**, **Kosongkan**, dan hitungan "n dari N siswa ditunjuk". Perubahan baru tersimpan setelah **Simpan pengaturan**.

## Penyimpanan
`doc.pes = [id akun, ...]` (maks. 500, tiap ID teks maks. 64 karakter) di dokumen unit, disinkronkan bersama unit (`lkpd_modules`). Dokumen tanpa `pes` dibaca sebagai daftar kosong.
- Tidak ikut "Terapkan ke semua UKK kelas ini" (diatur per unit).
- Tidak ada di Excel; impor unit yang sudah ada mempertahankan daftarnya. Unit baru dari Excel atau hasil Duplikat mulai dengan daftar kosong.
- Hasil lama tidak berubah.

## Batas
Pembatasan dijalankan di aplikasi, bukan di server: penghitung kesempatan dan prasyarat juga begitu. Pengguna yang memodifikasi klien masih bisa menyimpan hasil. Untuk pengamanan di server perlu pemeriksaan di fungsi atau izin koleksi `hasil`.
