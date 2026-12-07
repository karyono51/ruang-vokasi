# Absen selfie kelas dan link report orangtua

Absen kehadiran harian dengan selfie untuk rombel yang diaktifkan guru (bawaan: **X TSM 1**), mengacu absen selfie PKL, plus halaman laporan untuk orangtua/wali.

## Alur siswa
Beranda siswa: kartu **Kehadiran saya** di bawah ringkasan nilai, berisi status hari ini, tombol **Absen selfie**, dan **Barcode saya**. Kartu hanya muncul bila siswa terdaftar di rombel yang aktif. Pilih Masuk, Pulang, Izin, atau Sakit. Masuk/Pulang wajib selfie dari kamera depan (foto lama dari galeri ditolak), satu kali per hari; Pulang butuh Masuk. Izin/Sakit wajib keterangan, foto surat opsional. Tanpa internet, absen tersimpan di perangkat dan terkirim saat online.

## Alur guru/admin
Menu **Absensi**, kartu **Absen selfie kelas**:
1. **Pengaturan**: pilih rombel, isi batas jam masuk (setelahnya "terlambat"), titik sekolah (tombol *Pilih di peta* untuk menandai sekolah dan menggeser radius dengan lingkaran zona yang terlihat, atau *Pakai lokasi saya* saat di sekolah, atau tempel koordinat Google Maps ke kolom Lintang) dan radius, lalu **Aktifkan**. Menyimpan juga memperbarui daftar siswa dari anggota rombel (ulangi bila ada siswa pindah). Aturan luar zona: tandai atau tolak; zona hanya dicek bila titik sekolah diisi.
2. **Rekap bulanan**: H hadir, T terlambat, I izin, S sakit, A tanpa keterangan. Hari kelas = tanggal yang ada siswa masuk.
3. **Selfie harian**: daftar per siswa dengan miniatur selfie (ketuk untuk memperbesar).
4. **Link report**: *Buat link kelas* (semua siswa) atau *Link ortu* per siswa di tabel rekap. Tombol Salin dan WhatsApp, Cabut untuk mematikan link. Masa berlaku 30/90/180 hari.

## Privasi (penting)
Link bisa dibuka siapa pun yang memegangnya, tanpa login. **Link kelas menampilkan nama, kehadiran, dan foto selfie semua siswa**, jadi semua orangtua di grup melihat anak orang lain. Untuk grup, pertimbangkan hanya menempel link kelas bila sekolah/orangtua sudah menyetujui; pilihan yang lebih aman: kirim **Link ortu** ke orangtua masing-masing. Link kelas tidak memuat keterangan izin/sakit; koordinat GPS tidak pernah ditampilkan.

## Pasang (sekali, tanpa fungsi baru)
Tidak perlu fungsi ketiga: aksi laporan sudah digabung ke fungsi **foto-drive** (`functions/foto-drive/src/laporan.js`).
1. Appwrite, Functions, **foto-drive**: unggah ulang `functions/foto-drive.tar.gz` (kode baru) dan redeploy. Variabel dan scope tidak berubah.
2. Settings fungsi foto-drive, **Execute access: ganti dari Users ke Any**. Aksi lain di fungsi ini tetap menolak tamu (401); hanya `laporan` dan `laporan-foto` yang terbuka, dan keduanya butuh token. Setelah mengganti, uji dari jendela samaran: membuka `laporan.html?t=...` harus berhasil, sedangkan memanggil aksi `upload` tanpa login harus 401.
3. Opsional: di `pkl_catat` tambah indeks `idx_pkc_tgl` (key, atribut `tanggal`) atau jalankan `node tools/setup-appwrite.mjs`. Tanpa indeks laporan tetap jalan, hanya lebih lambat.
4. Push situs seperti biasa (`sh up.sh "absen selfie kelas"`). Link berbentuk `<alamat situs>/laporan.html?t=<token>`.
5. Di aplikasi (guru): Absensi, Absen selfie kelas, pilih X TSM 1, **Aktifkan**, lalu buat link.

## Satu catatan per jenis per hari
Catatan absen kelas memakai ID tetap `k_<YYYYMMDD><m|p|i|s><id siswa>` (Masuk, Pulang, Izin, Sakit). Server menolak catatan kedua dengan jenis yang sama pada hari yang sama (409), jadi absen Pulang tidak bisa tercatat dua kali walau dikirim dari dua perangkat atau tab. Catatan lama ber-ID acak yang sudah ganda tampil dengan tanda "(ganda)" di daftar guru.

## Laporan mingguan dan arsip Drive (hemat bacaan Appwrite)
- **Laporan orangtua per minggu** (Senin-Minggu, tombol minggu sebelumnya/berikutnya). Tiap pembukaan hanya memuat satu minggu.
- **Minggu terarsip dibaca dari Drive**, bukan Appwrite: fungsi `foto-drive` membaca berkas `arsip-absen_selfie_<Senin>_<sekolah>_<rombel>.json` di folder Drive yang sama dengan arsip PKL. Hanya minggu yang belum diarsipkan (biasanya minggu berjalan) dibaca dari Appwrite. Foto selfie tetap di Drive; bila catatannya sudah dihapus dari Appwrite, fotonya dibuka lewat penanda `drive:<id>` di arsip.
- **Mengarsipkan** (admin): Absensi, Absen selfie kelas, kartu **Arsip mingguan**. Pilih tanggal dalam minggu (bawaan: minggu lalu), **Arsipkan ke Drive** (ditulis, dibaca ulang, dicocokkan), lalu **Hapus dari Appwrite** bila ingin mengosongkan Appwrite. Hapus hanya menghapus catatan yang ada di arsip dan belum berubah sejak diarsipkan, dan dibatalkan bila arsip gagal dibaca. Minggu berjalan tidak bisa diarsipkan.
- **Kunci tombol**: Arsipkan ke Drive terkunci bila minggu sudah terarsip (manual atau oleh arsip otomatis) atau sudah dihapus, dan selama minggu belum selesai. Hapus dari Appwrite aktif hanya setelah terarsip dan tidak ada catatan baru; sesudah tuntas keduanya terkunci. Catatan yang masuk terlambat membuka kunci arsip lagi (arsipkan ulang, lalu hapus). Tanda "terhapus" disimpan di perangkat admin; di perangkat lain tombol Hapus tetap aktif tetapi aman (server hanya melaporkan "sudah terhapus sebelumnya").
- Rekap di lembar guru menggabungkan arsip yang dibaca ke memori (tidak ikut sinkron), jadi minggu yang sudah dihapus dari Appwrite tetap terhitung.
- Arsipkan **setelah minggu berakhir**. Catatan yang masuk terlambat sesudah minggu diarsipkan tidak muncul di laporan (laporan memilih arsip); arsipkan ulang untuk memasukkannya, hasilnya digabung menurut ID dokumen.
- Pasang: unggah ulang `functions/foto-drive.tar.gz` ke fungsi **foto-drive** (variabel dan Execute access **Any** tidak berubah), lalu push situs.

## Data
`pkl_catat` jenis `absenkelas` (dibuat siswa; payload: rombel, tanggal, jam, tipe, foto `drive:<id>`, lokasi, telat). `pkl` jenis `selfiekelas` (satu per rombel, dibaca semua pengguna login: id siswa, bukan nama). `pkl_nilai` jenis `tautan` (id = token, hanya guru/admin). Arsip mingguan PKL hanya memproses jenis `absen`, jadi catatan kelas tidak ikut terarsip.

## Batas
Siswa yang bukan anggota teknisnya bisa menulis `absenkelas` ke database (sama seperti absen PKL), tetapi rekap dan laporan hanya menghitung siswa dalam daftar rombel. Foto selfie memakai kuota Drive yang sama dengan PKL (sekitar 40 KB per foto).
Uji: `node tools/uji-absen-selfie.mjs`. Yang belum bisa diuji di sini: kamera dan GPS asli, serta eksekusi fungsi di Appwrite sungguhan.

## Kamera
Tombol **Ambil selfie** membuka kamera langsung di dalam aplikasi: kamera depan untuk masuk/pulang, kamera belakang untuk foto surat/bukti (izin/sakit). Foto tidak disimpan ke galeri ponsel, jadi tetap bisa dipakai saat memori ponsel hampir penuh. Ikon balik kamera tersedia bila perangkat punya lebih dari satu kamera. Bila izin kamera ditolak atau halaman bukan https, aplikasi memakai aplikasi kamera perangkat sebagai cadangan (butuh ruang penyimpanan). Izin/sakit juga bisa **Pilih dari galeri** untuk surat lama. Absen PKL memakai pola yang sama.

## Perilaku lembar siswa (hasil uji UX)
- Jenis yang sudah tercatat hari ini bertanda ✓; memilihnya lagi menonaktifkan Kirim ("Masuk sudah tercatat").
- Masuk dan Pulang masing-masing wajib selfie baru. Berpindah jenis mengosongkan foto; hanya Izin dan Sakit yang berbagi foto surat.
- Izin/Sakit: Keterangan wajib diisi (kolom di atas), foto opsional.
- Selama pengiriman (termasuk cek lokasi) tombol terkunci dan berlabel "Mengirim…".
- Sesudah mengirim, toast menyebut bila absen ditandai terlambat atau di luar zona.
- Kamera dalam aplikasi dibuka di atas lembar (z-index 3200). Bila menambah lapisan baru di atas lembar ini, beri z-index lebih tinggi dari 3000 lewat `.aks-ov~.<kelas>` di `css/absen-selfie.css`.

## Rapikan catatan ganda (admin)
Catatan lama berID acak bisa ganda (siswa, tanggal, dan jenis sama). Server kini menolak yang baru, dan kartu **Catatan ganda** di lembar guru membersihkan yang sudah ada.
- Hanya admin yang melihat kartu dan bisa menghapus (juga dijaga di logika aksi). Kartu muncul hanya bila ada ganda atau ada pesan hasil.
- Per kelompok: yang paling awal dipertahankan; ketuk **Pertahankan ini** untuk memilih salinan lain (foto selfie tiap salinan terlihat). **Hapus N catatan ganda** meminta konfirmasi lalu menghapus sisanya dari Appwrite.
- Tidak menyentuh salinan arsip Drive, sekolah lain, atau siswa di luar rombel yang dibuka. Foto di Drive tidak ikut dihapus.
- Minggu yang sudah diarsipkan: arsip Drive masih memuat salinan ganda, jadi status minggu itu menjadi "ubah" dan tombol Arsipkan terbuka lagi. Arsipkan ulang, baru hapus dari Appwrite.

