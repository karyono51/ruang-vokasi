## 2 Jan 2027 (v246): tombol pratinjau LKPD
- Pratinjau LKPD: satu baris tombol Keluar, Edit, Cetak, Cetak kunci. Tombol Editor Guru dan Rekap LKPD tidak tampil di pratinjau.
- Tombol "Edit isi" di Kelola LKPD menjadi "Edit".
- Editor LKPD: tombol Pratinjau di antara Kembali dan Simpan LKPD. Bila ada perubahan, diminta simpan dulu.

## 2 Jan 2027 (v245): rekap nilai observasi praktik per kelas
- Tombol "Rekap per kelas" di Observasi LKPD Praktik: satu tabel siswa × job untuk kelas yang dipilih, nilai dari observasi terbaru, rata-rata per siswa, unduh Excel dan PDF. Siswa yang belum dinilai ikut tampil.
- Modul `js/observasi-rekap.js` dimuat malas (tidak menambah berkas muat awal) dan tersedia offline. Tidak perlu deploy ulang fungsi Appwrite.

## 2 Jan 2027 (v244): draf observasi LKPD tersimpan otomatis
- Observasi LKPD baru (semua tab job) disimpan di perangkat per akun selama 24 jam dan dipulihkan saat menu dibuka lagi. Dihapus setelah disimpan atau dibatalkan. Mengubah catatan lama tidak memakai draf.
- Anggaran muat awal dinaikkan dari 928 ke 929 KB gzip. Tidak perlu deploy ulang fungsi Appwrite.

## 2 Jan 2027 (v243): butir observasi menyesuaikan jenis LKPD
- Lembar A-D: "Memposisikan sepeda motor" dan "Menangani oli bekas" hanya muncul bila judul, unit, alat, atau langkah LKPD menyangkut motor (dikenali dari kata kunci). Catatan lama tidak berubah. Tidak perlu deploy ulang fungsi Appwrite.

## 2 Jan 2027 (v242): tampilan siswa dan cetakan selaras dengan observasi
- LKPD guru berstruktur yang observasinya memakai lembar A-D kini menampilkan lembar itu di tab penilaian siswa dan di cetakan, bukan rubrik berbobot. LKPD bawaan dan rubrik yang diubah guru tetap seperti semula. Tidak perlu deploy ulang fungsi Appwrite.

## 2 Jan 2027 (v241): observasi LKPD untuk beberapa job dan siswa
- Tombol "+ Job lain" di formulir observasi LKPD baru: sampai 4 tab, tiap tab satu LKPD dengan siswa dan nilainya sendiri. Guru, kelas, tanggal, dan siswa terbawa ke tab baru.
- Simpan menyimpan tab yang dibuka lalu pindah ke tab berikutnya. Isian tab yang belum disimpan hilang bila aplikasi ditutup.
- Format data tidak berubah. Tidak perlu deploy ulang fungsi Appwrite.

## 2 Jan 2027 (v240): Kelas saringan utama, tampilan observasi LKPD seperti Observasi UKK
- Editor E-LKPD: Kelas paling atas. Pilihan Kode LKPD dan daftar "Mulai dari LKPD" hanya menampilkan kelas itu. Pada LKPD baru, ganti kelas melepas kode kelas lain beserta isian otomatisnya.
- Observasi LKPD: skala dan nilai sebaris, Catatan dilipat, seperti Observasi UKK. Data tidak berubah. Tidak perlu deploy ulang fungsi Appwrite.

## 2 Jan 2027 (v239): observasi LKPD mengikuti Observasi UKK XII
- LKPD buatan guru (termasuk yang tidak berstruktur pertemuan) kini bisa diobservasi. Lembar terisi dari isi LKPD: A Persiapan, B Proses kerja (langkah), C K3 dan lingkungan, D Hasil dan waktu. Skala 1-4, nilai = rata-rata aspek. K3 berskala 1 = Belum Kompeten.
- Lembar disimpan bersama nilai, sehingga LKPD yang diubah sesudahnya tidak menggeser nilai lama.
- LKPD bawaan dan rubrik yang sudah diubah guru tetap memakai rubrik berbobot; bentuk lembar bisa diganti di formulir. Catatan lama tidak diubah. Tidak perlu deploy ulang fungsi Appwrite.
- Anggaran muat awal dinaikkan dari 925 ke 928 KB gzip dan dari 150 ke 151 skrip (`tools/uji-anggaran-muat.mjs`).

## 1 Jan 2027 (v238): pemeriksaan dan soal otomatis
- Memilih Kode LKPD mengisi tabel pemeriksaan (Modul ajar, atau LKPD contoh berkode sama) dan soal dari Bank Soal yang cocok dengan judul kode (paling banyak 6 PG, 2 PG kompleks, 2 PG kategori).
- Modul ajar punya isian Tabel pemeriksaan. Tab Soal punya tombol "Isi otomatis dari Bank Soal". Isian dan soal buatan guru tidak ditimpa.
- Tidak perlu deploy ulang fungsi Appwrite.

## 1 Jan 2027 (v237): E-LKPD sinkron dengan Peta LKPD dan Modul ajar
- ID LKPD disembunyikan (tetap unik, dibuat otomatis). Pilihan Kode LKPD mengisi judul, kelas, fase, elemen, JP (menit), dan standar kompetensi.
- Modul ajar (opsional) di bawah Judul LKPD mengisi tujuan, teori, alat dan bahan, K3, serta langkah per pertemuan. Isian guru tidak ditimpa tanpa tombol "Ganti dengan isi sumber".
- Modul ajar punya isian baru: Teori ringkas, Alat dan bahan, K3. Peta LKPD menandai LKPD berkode sebagai "Ada di aplikasi". Tidak perlu deploy ulang fungsi Appwrite.

- Anggaran JS muat awal dinaikkan dari 920 ke 925 KB gzip (`tools/uji-anggaran-muat.mjs`).

## 1 Jan 2027 (v236): layar siswa, tab Materi dan Evaluasi ke TypeScript
- Sumber baru `react/src/skrip/lkpd-siswa.ts` (hasil build `js/lkpd-siswa.js`), HTML sama dengan versi lama (`tools/uji-lkpd-siswa.mjs`).
- Lembar Kerja dan soal Evaluasi belum dipindah. Tidak perlu deploy ulang fungsi Appwrite.

## 1 Jan 2027 (v235): pemilik LKPD
- Draf hanya tampil untuk pemilik dan admin. LKPD terbit milik guru lain hanya bisa dipratinjau dan diduplikat.
- LKPD lama: pemilik diambil dari pengubah terakhir; admin bisa memindahkan di halaman Kelola LKPD.
- Server, berurutan: (1) tunggu deploy hijau; (2) deploy ulang fungsi akun-admin; (3) admin: Tata Kelola LKPD, Rapikan izin server (tiap kelas cukup sekali untuk semua); (4) Console, koleksi lkpd_modules: create label:lkpdeditor, sedangkan read, update, delete hanya label:admin.

## 1 Jan 2027 (v234): rincian hasil LKPD diperbaiki
- Rincian kiriman Ujian tidak lagi memuat Prasyarat masuk yang kosong; kiriman Latihan tetap memuatnya.
- Rincian Evaluasi LKPD berstruktur umum berjudul "Soal evaluasi", bukan "latihan membaca skala".
- Uji baru `tools/uji-lkpd-alur-salin-peramban.py`: salin, terbitkan, kerjakan, verifikasi, nilai, Evaluasi, dan observasi. Tidak perlu deploy ulang fungsi Appwrite.

## 1 Jan 2027 (v233): sunting analisis, refleksi, dan observasi
- Tab baru Analisis & observasi di grup Lembar Kerja. Pertanyaan bisa diubah, ditambah, dan dihapus dari bawah.
- Aspek observasi: nama, bobot (jumlah 100), keterangan, dan rubrik skor. Tidak perlu deploy ulang fungsi Appwrite.

## 1 Jan 2027 (v232): tambah pertemuan dan kegiatan
- Tab Rencana pertemuan: tombol + Pertemuan dan + Kegiatan; yang terakhir bisa dihapus bila masih kosong.
- Jumlah kegiatan paling banyak sama dengan jumlah langkah. Tidak perlu deploy ulang fungsi Appwrite.

## 1 Jan 2027 (v231): struktur lengkap untuk LKPD dari kosong
- Tab Info LKPD baru: tombol Aktifkan (setelah Langkah, K3, dan Pemeriksaan diisi) membuka tab Rencana pertemuan, Prasyarat masuk, Tabel data, dan Syarat kirim. Sesudah aktif, jumlah dan urutan butirnya terkunci.
- Bawaan: 1 pertemuan, 1 kegiatan. Analisis, refleksi, dan aspek observasi memakai teks umum yang belum bisa disunting. Butir Diagnosis (ya/tidak) tidak tampil pada LKPD berstruktur ini.
- Prasyarat hanya mengunci Lembar Kerja pada mode Latihan. Tidak perlu deploy ulang fungsi Appwrite.

## 1 Jan 2027 (v230): nama baris tabel data
- Tabel data yang ditambahkan di editor: bila "label kolom baris" kosong tetapi barisnya bernama, kolomnya diberi judul "Bagian" sehingga nama baris tampil.
- LKPD yang sudah tersimpan dengan masalah ini cukup dibuka lalu disimpan ulang. Tidak perlu deploy ulang fungsi Appwrite.

## 1 Jan 2027 (v229): siswa mengerjakan, guru menyalin
- Melonggarkan v228: siswa kembali melihat LKPD bawaan yang terbit; guru bisa memilih LKPD bawaan di "Mulai dari LKPD yang sudah ada".
- LKPD bawaan tetap tidak tampil di daftar guru dan staf selain admin. Tidak perlu deploy ulang fungsi Appwrite.

## 1 Jan 2027 (v228): LKPD bawaan hanya untuk admin
- LKPD bawaan hanya tampil untuk peran aktif admin: daftar LKPD per kelas, pilihan salin, tugas di beranda siswa, Peta LKPD, dan ekspor.
- Guru dan siswa hanya melihat LKPD buatan atau salinan (ID baru). Riwayat pengerjaan lama tidak diubah.
- Pembatasan ada di tampilan; isi modul bawaan tetap ikut terkirim bersama aplikasi. Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v227): perbaikan deploy v226
- Progres E-LKPD di menu React-TS diukur ulang (`tools/ukur-migrasi.mjs`) dan bundel React dibangun ulang. v226 gagal terbit karena uji `uji-ukur-migrasi`.
- Isi aplikasi sama dengan v226. Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v226): salin LKPD membawa pertemuan, prasyarat, dan tabel
- Salinan LKPD v2 mempertahankan rencana pertemuan, soal prasyarat, tabel data, dan observasi.
- Kode lama dan jadwal LKPD asal tidak ikut.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v225): Tata Kelola dan Pengaturan LKPD dirapikan
- Panel Tata Kelola LKPD terbuka tepat di bawah tombolnya (sebelumnya sesudah daftar), dikelompokkan: tampil ke siswa, lalu Excel.
- Pengaturan LKPD: bagian 1 terbuka, bagian lain dilipat; judul ganda dihilangkan.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v224): catatan v223 di menu React-TS
- Riwayat memuat catatan v223 (tab Info) dan v224; hasil uji HP sampai v222 ditandai.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v223): tab Info LKPD baru di React-TS
- Tampilan dan perilaku sama. Bila bundel React gagal dimuat, layar lama tetap dipakai.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v222): LKPD baru menjadi dasar E-LKPD Mandiri
- ID LKPD dibuat otomatis, salin dari LKPD yang ada, ambil soal pilihan ganda dari Bank Soal.
- Tab Mandiri di menu React-TS dihapus.
- Ambil dari Bank Soal: soal PG buatan guru ikut muncul, stimulus dan gambar ikut tersalin.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v221): editor E-LKPD Mandiri
- Menu React-TS, tab Mandiri: buat LKPD kosong atau salin draf, urutkan butir, cek sebelum terbit. Draf di perangkat saja.
- Aturan hak koreksi: pemilik, guru kelas, admin.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v220): rancangan E-LKPD Mandiri
- react/src/features/lkpd-mandiri: skema data, hak akses, salin, urutkan, cek sebelum terbit, beserta uji.
- Menu React-TS, tab Acuan: ringkasan rancangan. LKPD yang sekarang tidak diubah.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v215): tahap 1 E-LKPD, gambar soal
- js/lkpd-gambar.js dibangun dari react/src/skrip/lkpd-gambar.ts. Perilaku tidak diubah.
- Menu React-TS: kartu target Absen selfie, target PKL, dan acuan Absensi Selfie dihapus.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v214): acuan E-LKPD
- Menu React-TS, tab Progres: target E-LKPD (lima tahap kode terukur otomatis, tujuh mutu).
- Berkas sisa uji features/lkpd/__mutan_panel_19107.tsx dihapus.
- Fitur LKPD tidak berubah. Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v213): perbaikan absensi lintas rombel
- Isi absen menunggu daftar rombel termuat, sehingga tidak ada lagi isian ke "Kelas X" sebelum rombel muncul.
- Isi absen ikut menampilkan isian sendiri yang tersimpan di rombel lain, sama dengan Rekap.
- Hapus data absensi (admin) memuat semua tanggal yang dihitung Rekap; dari isian rombel lain hanya siswa rombel terpilih yang dihapus.
- Wali kelas hanya ditawari sesi yang memang boleh ia hapus.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v212): fungsi Appwrite ke Node 26
- akun-admin memakai node-appwrite 33.0.0. Versi 14 gagal (fetch failed) di Node 26.
- foto-drive tidak berubah kodenya.
- Wajib: ubah runtime kedua fungsi ke node-26, lalu deploy ulang akun-admin.tar.gz dan foto-drive.tar.gz.

## 31 Des 2026 (v211): tahap J selesai
- Selektor CSS yang tidak dipakai kode dibuang (sekitar 3,6 KB). Tampilan tidak berubah.
- tools/_ts-beranda.mjs dihapus karena tidak dirujuk.
- Ukuran migrasi diukur ulang.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v210): tahap I selesai
- Sambungan scan barcode Observasi UKK ke Absensi (abUrai, abKamera) diberi tipe. Perilaku tidak diubah.
- Uji baru tools/uji-sambung-ukk.mjs memakai kode Absensi asli, bukan tiruan.
- Tahap I ditandai selesai di menu React-TS.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v209): tahap I, bagian Absensi
- js/absensi.js kini dibangun dari TypeScript (react/src/skrip/absensi.ts). Tampilan dan perilaku tidak diubah.
- Tahap H2 ditandai selesai di menu React-TS.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v208): tahap H2
- js/absen-selfie.js kini dibangun dari TypeScript (react/src/features/absen-selfie/app). Tampilan dan perilaku tidak diubah.
- Tidak perlu deploy ulang fungsi Appwrite.

## 31 Des 2026 (v207): foto ikut terhapus, Isi absen memuat selfie
- Hapus catatan selfie (termasuk catatan ganda) juga menghapus fotonya di Drive.
- Tab Isi absen memuat absen selfie sendiri, tanpa harus membuka tab Selfie.
- Wajib deploy ulang fungsi foto-drive (foto-drive.tar.gz).

## 30 Des 2026 (v206): hapus absen selfie tidak muncul lagi
- Hapus catatan selfie minggu lalu atau lebih lama ikut membuang salinannya di arsip Drive.
- Wajib deploy ulang fungsi foto-drive (foto-drive.tar.gz).

## 30 Des 2026 (v205): rekap dan Excel per tanggal
- Tab Rekap: tabel kembali memuat status per tanggal.
- Excel bulanan: lembar pertama memuat kolom tiap tanggal dan jumlahnya.
- Excel mingguan: satu lembar per kelas, urut NIS, kolom tiap tanggal.

## 30 Des 2026 (v204): tabel rekap dan hapus data
- Tab Rekap: tabel No, Nama (terkunci), NIS, H, S, I, A, %; rincian per tanggal dihapus.
- Hapus data absensi: centang tanggal, satu konfirmasi; ikut membaca catatan arsip.

## 30 Des 2026 (v201): tahap G
- Penguncian absen, arsip, dan evaluasi mingguan pindah ke TypeScript/React. v200 aman di HP.

## 30 Des 2026 (v200): saringan absensi seragam
- Tab Rekap dan Selfie memakai tata letak saringan Isi absen; ketukan saringan ditangani React-TS.

## 30 Des 2026 (v199): hapus sesi menyeluruh dan rincian rekap
- Hapus sesi (admin) ikut menghapus selfie rombel pada tanggal itu.
- Rekap bulanan: rincian per tanggal, kolom nama terkunci.

## 30 Des 2026 (v198): hapus absen untuk admin
- Tab Selfie, daftar harian: tombol Hapus per catatan (khusus admin, saat online).

## 30 Des 2026 (v197): tahap F
- Kamera bersama (selfie, foto bukti LKPD dan UKK) dan pengecil foto pindah ke TypeScript.
- Tahap A sampai F selesai dikerjakan. v196 aman di HP; v197 belum dicoba.

## 30 Des 2026 (v196): tahap E
- Pemindai barcode (kamera, galeri, hasil pindai) pindah ke TypeScript.
- Tahap F belum. v195 aman di HP; v196 belum dicoba.

## 30 Des 2026 (v195): tahap D
- Layar Absensi, tombol dan isian, serta sisipan menu pindah ke TypeScript.
- Tahap E dan F belum. v194 aman di HP; v195 belum dicoba.

## 30 Des 2026 (v194): tahap C bagian 2
- Rekap bulanan, isi sheet Excel, pilihan rombel, dan aturan muat data absensi pindah ke TypeScript.
- Tahap C selesai dikerjakan; D sampai F belum. v193 aman di HP; v194 belum dicoba.

## 30 Des 2026 (v193): tahap C bagian 1
- Barcode, ID sesi, gabungan isian, dan susunan sesi absensi pindah ke TypeScript.
- Tahap C belum selesai; v193 belum dicoba di HP. v192 aman.

## 30 Des 2026 (v192): tahap B bagian 7
- Muat data siswa, GPS, buka/tutup lembar, dan kartu Beranda pindah ke TypeScript.
- Tahap B selesai dikerjakan; C sampai F belum. v192 belum dicoba di HP.

## 30 Des 2026 (v191): tahap B bagian 6
- ID catatan, pemilihan foto, dan buka lembar selfie siswa pindah ke TypeScript.
- Tahap B belum selesai; C sampai F belum. v191 belum dicoba di HP.

## 30 Des 2026 (v190): tahap B bagian 5
- Alur kirim absen selfie siswa pindah ke TypeScript.
- v189 aman; v190 belum dicoba di HP.

## 30 Des 2026 (v189): tahap B bagian 4
- Gabung dan muat data absen selfie (siswa, harian, daftar link, foto) pindah ke TypeScript.
- v188 aman; v189 belum dicoba di HP.

## 30 Des 2026 (v188): tahap B bagian 3
- Kartu kehadiran siswa di Beranda (kelas dan PKL) pindah ke TypeScript.
- v187 aman; v188 belum dicoba di HP.

## 30 Des 2026 (v187): tahap B bagian 2
- Rekap bulanan, form pengaturan, pilihan rombel, kartu catatan ganda, dan muat penempatan pindah ke TypeScript.
- v186 aman; v187 belum dicoba di HP.

## 30 Des 2026 (v186): tahap B bagian 1
- Baca arsip, gabung jurnal, Segarkan, dan status kartu PKL siswa pindah ke TypeScript.
- Tahap B belum selesai; v186 belum dicoba di HP.

## 29 Des 2026 (v185): tahap A, arsip dan layar guru
- Arsip mingguan dan susunan layar guru pindah ke TypeScript.
- Tahap A selesai dikerjakan; v185 belum dicoba di HP.

## 29 Des 2026 (v184): tahap A, catatan ganda
- Pilih dan hapus catatan ganda pindah ke TypeScript.
- v183 aman; v184 belum dicoba di HP.

## 29 Des 2026 (v183): tahap A, simpan dan link
- Simpan pengaturan dan buat link report pindah ke TypeScript.
- v182 aman; v183 belum dicoba di HP.

## 29 Des 2026 (v182): tombol tab Selfie
- Pengaturan, Link report, dan Segarkan bisa diketuk lagi.
- Kepala kartu dan bilah penyegaran dirapikan.

## 29 Des 2026 (v181): tahap A, pesan dan isian guru
- Pesan link orangtua/grup dan aturan isian layar guru pindah ke TypeScript.
- Belum dicoba di HP.

## 29 Des 2026 (v180): tahap A dimulai
- Tombol bagikan, cabut, dan lokasi guru pindah ke TypeScript.
- Bukti foto untuk siswa; daftar harian guru dirapikan.

## 29 Des 2026 (v179): menu React-TS
- Status acuan Absensi Selfie dan cara ukurnya diperbaiki.
- Rekap mingguan siswa memuat absen selfie.
- Tombol foto disembunyikan bila sudah tercatat.

## 29 Des 2026 (v178): absen selfie, tombol siswa
- Sambungan tombol siswa pindah ke TypeScript; uji peramban kirim siswa ditambahkan.
- v177 aman; v178 belum dicoba di HP.

## 29 Des 2026 (v177): absen selfie, layar dan kiriman siswa
- Data layar, jenis awal, catatan kiriman, dan pesan hasil pindah ke TypeScript.
- Belum dicoba di HP.

## 29 Des 2026 (v176): absen selfie tahap 5, peta dan pemuatan data
- Peta titik sekolah, bacaan data siswa, daftar link, dan keterangan penyegaran pindah ke TypeScript.
- v175 aman; v176 belum dicoba di HP.

## 29 Des 2026 (v175): absen selfie tahap 4, arsip dan penyimpanan
- Status arsip, kunci tombol, hapus bertahap, isi pengaturan, dan link report pindah ke TypeScript.
- v174 aman; v175 belum dicoba di HP.

## 29 Des 2026 (v174): absen selfie tahap 3, data guru
- Status harian, keterangan, tanda waktu, daftar link, dan catatan ganda pindah ke TypeScript.
- v173 aman; v174 belum dicoba di HP.

## 29 Des 2026 (v173): perbaikan build
- Angka progres migrasi diperbarui; uji-ukur-migrasi yang menggagalkan build sudah lolos.
- Tidak ada perubahan fitur.

## 29 Des 2026 (v172): absen selfie tahap 2
- Pembacaan GPS dan aturan foto selfie siswa pindah ke TypeScript.
- v171 aman di HP; v172 belum dicoba.

## 29 Des 2026 (v171): absen selfie tahap 1
- Aturan kirim siswa (isian dan zona lokasi) pindah ke TypeScript.
- v170 aman di HP; v171 belum dicoba.

## 29 Des 2026 (v170): tab Selfie disamakan
- Selfie guru tampil di halaman Absensi, bukan lagi lembar layar penuh.
- Daftar harian digabung: satu baris per siswa (status, jam, foto). Rekap bulanan memakai baris seperti tab Rekap.
- Belum dicoba di HP.

## 29 Des 2026 (v169): migrasi, layar absen selfie siswa
- Layar absen selfie siswa digambar React-TS; logika GPS, kamera, dan pengiriman tidak diubah.
- Kartu Catatan ganda dan Arsip mingguan digambar React-TS.
- Perbaikan: siswa tidak lagi bisa memilih Alpa (Alpa hanya dari isian guru).
- v168 aman di HP (admin); v169 belum dicoba di HP.

## 29 Des 2026 (v168): migrasi, bingkai halaman Selfie guru
- Bingkai halaman Selfie digambar React-TS.
- Perbaikan: tab di halaman Selfie hilang sejak v166.
- v167 aman di HP; v168 belum dicoba di HP.

## 29 Des 2026 (v167): migrasi, peta dan zoom foto selfie
- v166 aman di HP; tahap 7 (tampilan Absensi) selesai.
- Layar pilih titik di peta dan zoom foto digambar React-TS; belum dicoba di HP.

## 29 Des 2026 (v166): migrasi, bingkai Isi absen dan Rekap
- Tab, wadah, pesan kosong, dan catatan selfie digambar React-TS.
- v165 aman di HP; v166 belum dicoba di HP.

## 29 Des 2026 (v165): migrasi, bagian bawah Isi absen
- Hasil pindai terakhir, Hapus sesi, Cara pakai, dan bingkai lembar Keterangan digambar React-TS.
- v164 aman di HP; v165 belum dicoba di HP.

## 29 Des 2026 (v164): migrasi, layar scan kamera
- Layar scan (juga dipakai Observasi UKK) digambar React-TS.
- v163 aman di HP; v164 belum dicoba di HP.

## 29 Des 2026 (v163): migrasi, lembar barcode
- Tahap 5 dan 6 target Absensi Selfie dinyatakan aman.
- Lembar barcode digambar React-TS; belum dicoba di HP.

## 28 Des 2026 (v162): perbaikan uji peramban
- v161 gagal di uji peramban (masih membandingkan dengan cadangan HTML yang sudah dihapus) sehingga tidak ter-deploy.
- Uji diganti memeriksa isi Pengaturan dan "Perlu diperiksa".
- Belum dicoba di HP.

## 28 Des 2026 (v161): migrasi, Perlu diperiksa di tab Selfie
- Peringatan "Perlu diperiksa" digambar React-TS.
- v160 aman di HP; cadangan HTML Pengaturan dihapus.
- Belum dicoba di HP.

## 28 Des 2026 (v160): migrasi, Pengaturan tab Selfie
- Kartu Pengaturan digambar React-TS. HTML lama masih cadangan.
- v159 aman di HP; cadangan HTML kepala kartu dari v158 dihapus.
- Belum dicoba di HP.

## 28 Des 2026 (v159): perbaikan tab Selfie dan laporan orangtua
- Muat ulang tidak lagi mengembalikan Rekap atau Selfie ke Isi absen.
- Laporan orangtua, Harian: siswa yang tidak masuk tampil dengan status (Izin, Sakit, PKL, Tanpa keterangan, atau Belum absen untuk hari ini), aturannya sama dengan mingguan.
- v158 aman di HP. Belum dicoba di HP.

## 28 Des 2026 (v158): migrasi, kepala kartu tab Selfie
- Tanggal dan ringkasan Selfie harian, daftar Belum absen, serta bulan Rekap bulanan digambar React-TS. HTML lama masih cadangan.
- v157 aman di HP, jadi HTML cadangan link report dihapus.
- Belum dicoba di HP.

## 28 Des 2026 (v157): migrasi, Link report orangtua
- Kartu Link report orangtua/wali di tab Selfie digambar React-TS. Tampilan dan tombol tetap; HTML lama masih cadangan.
- v156 aman di HP, jadi HTML cadangan tabel status harian dihapus.
- Belum dicoba di HP.

## 28 Des 2026 (v156): migrasi, tabel status harian Selfie
- Tabel status harian digambar React-TS.
- HTML cadangan daftar siswa harian dan rekap bulanan dihapus. Bila modul gagal dimuat, muncul tombol Coba lagi.

## 28 Des 2026 (v155): migrasi, daftar siswa tab Selfie
- Daftar siswa harian dan tabel rekap bulanan digambar React-TS. Tampilan tetap; HTML lama tetap cadangan.

## 28 Des 2026 (v154): migrasi, lembar Keterangan siswa
- Lembar Keterangan (barcode, tanggal, jenis, status, catatan) digambar React-TS. Tampilan tetap.
- HTML cadangan kontrol Rekap dihapus.

## 28 Des 2026 (v153): migrasi, kontrol Rekap; HTML cadangan dihapus
- Rombel, bulan, jenis, dan Ekspor Excel di Rekap digambar React-TS.
- Daftar Isi absen dan Rekap, saringan, tombol massal, bagian atas, dan bilah scan tidak lagi punya HTML cadangan. Bila modul gagal dimuat, muncul tombol Coba lagi.

## 28 Des 2026 (v152): migrasi, bilah scan
- Hitungan, Scan kamera, dan Scan dari galeri di bawah Isi absen digambar React-TS. Tampilan tetap.

## 28 Des 2026 (v151): migrasi, bagian atas Isi absen
- Rombel, Kehadiran/Praktik, tanggal, dan kegiatan praktik digambar React-TS. Tampilan tetap.

## 28 Des 2026 (v150): migrasi, saringan Isi absen
- Saringan dan tombol Sisanya Hadir/Alpa digambar React-TS. Tampilan tetap.

## 28 Des 2026 (v149): format rekap absensi, Isi absen React
- Rekap dan Excel: No, NIS, Nama Lengkap, Kelas; urut NIS; akun contoh tidak ikut.
- Daftar siswa di Isi absen digambar React-TS.

## 28 Des 2026 (v148): migrasi, Rekap absensi
- Daftar siswa di tab Rekap digambar React-TS (`js/absensi-react.js`). Tampilan dan hitungan tetap.

## 28 Des 2026 (v147): PKL tidak dibaca penuh tiap hari
- Staf: sekali sehari cukup cocokkan jumlah data (4 bacaan); baca penuh hanya bila berbeda atau sudah 7 hari.

## 28 Des 2026 (v146): penempatan PKL tidak terbaca ulang
- Data PKL yang disimpan serentak tidak lagi ditarik ulang tiap muat (staf).
- Menu Absensi guru hanya membaca penempatan yang berubah, plus 1 hitungan untuk mendeteksi penghapusan.

## 28 Des 2026 (v145): akademik tidak dibaca ulang tiap masuk
- Keluar menyimpan salinan akademik per akun (tanpa data guru); masuk lagi hanya membaca yang berubah.
- Perubahan akademik yang belum terkirim tidak lagi hilang saat Keluar.

## 28 Des 2026 (v144): hemat bacaan lanjutan
- `absenBaca` membaca rombel dan penempatan PKL hanya bila ada Kehadiran isian orang lain. **Deploy ulang `akun-admin`.**
- Bank soal staf: data serentak tidak terbaca ulang, penghapusan dicek dengan hitungan server, baca penuh berkala 7 hari.

## 28 Des 2026 (v143): hemat bacaan saat masuk
- Data yang diubah serentak tidak lagi terbaca ulang tiap masuk.
- Keluar menyimpan salinan per akun (maks. 3 akun, 7 hari); masuk lagi hanya membaca yang berubah.
- Penghapusan dideteksi dengan hitungan server, sehingga baca penuh berkala jadi 7 hari.

## 28 Des 2026 (v142): pusat arsip
- Menu Backup dan arsip: cek minggu lama, arsipkan, hapus (selfie, PKL, absensi guru termasuk `absen_kelas`).
- Laporan orangtua membaca absensi guru minggu lama dari Drive; `baca-arsip` mengikuti hak wali dan Hubin.
- **Deploy ulang `foto-drive`.**

## 28 Des 2026 (v141, gelombang 5): absen sesuai hak
- `akun-admin` aksi `absenBaca`: wali membaca Kehadiran rombelnya, Hubin siswa PKL, pengisi sesinya sendiri.
- Hapus sesi meninggalkan penanda kosong di `absen_kelas`, jadi ikut hilang di perangkat lain.
- Absen di `observasi` yang dibuat mulai 11 Januari 2027 diabaikan.
- **Deploy ulang `akun-admin` dan `foto-drive`.** Arsip otomatis belum memindahkan `absen_kelas`.

## 28 Des 2026 (v140, gelombang 5): Isi absen memuat isian pengisi lain
- Admin melihat isian guru di Isi absen, dengan nama pengisi. Isian terbaru menang.

## 28 Des 2026 (v139, gelombang 5): absen lewat koleksi terkunci
- `js/kunci-absen.js`: simpan, baca, antrean offline, dan hapus sesi absen lewat `akun-admin` dan `absen_kelas`. Data lama di `observasi` masih dibaca.

## 28 Des 2026 (v138, gelombang 5): foto-drive membaca absen terkunci
- Laporan orangtua, "absen saya", dan cadangan ikut membaca `absen_kelas`; aman bila koleksinya belum ada. **Deploy ulang `foto-drive`.** Arsip otomatis belum memindahkan koleksi ini.

## 28 Des 2026 (v137, gelombang 5): aksi hapus absen di server
- `akun-admin` mendapat aksi `absenHapus` (admin semua, pengisi hanya sesinya sendiri). Belum dipakai aplikasi; absensi berjalan seperti biasa.

## 28 Des 2026 (v136, gelombang 5): penguncian absen tahap 1
- Function `akun-admin` mendapat aksi `absenSimpan`. Aplikasi belum memakainya; absensi berjalan seperti biasa.
- Tabel Selfie di layar sempit: kolom NIS disembunyikan (Excel tetap lengkap).

## 28 Des 2026 (v135, gelombang 5): aturan Absensi ke TypeScript
- Saringan rombel per peran, hitungan hari, dan rekap per siswa pindah ke `react/src/features/absen-selfie/rekap.ts`. Tampilan dan data tidak berubah. Belum dicoba di HP.

## 27 Des 2026 (v134, gelombang 5): absen kelas untuk wali kelas dan Hubin
- Kehadiran, rekapnya, dan selfie kelas: guru hanya kelas walinya (Akademik, Kelas); admin semua. Praktik tetap untuk semua guru.
- Hubin: menu Absensi baru, hanya siswa yang sedang PKL, hanya Kehadiran.
- Absen PKL (hadir, izin, sakit, sesudah koreksi) terhitung di Kehadiran bagi Hubin dan admin. Bagi wali kelas siswa PKL ditandai PKL: tidak ikut Sisanya Hadir/Alpa dan tidak mengurangi persen.
- Guru pembimbing hanya siswa bimbingannya (menu PKL, tidak berubah).
- Saringan di layar; izin dokumen server tidak diubah. Belum dicoba di HP.

## 27 Des 2026 (v133): sinkron label dirinci per sekolah
- Hasil Sinkron label login tampil per sekolah, dengan nama akun yang belum punya login atau gagal.
- Diuji di Chromium dengan data tiruan. Belum dicoba di HP.

## 27 Des 2026 (v132, gelombang 5): menu Absensi lebih ringkas
- Satu baris tab: Isi absen, Rekap, Selfie. Kartu "Absen selfie kelas" dan tombol "Rekap dan Excel" diganti tab.
- Isi absen: rombel, jenis, dan tanggal diringkas; enam penyaring satu baris; siswa pertama tampil utuh pada layar 360×740. "Sisanya Hadir/Alpa" dan "Segarkan" pindah ke bawah daftar.
- Rekap: filter, Excel, dan daftar siswa lebih dulu; Evaluasi mingguan dan Segarkan arsip di bawah.
- Hemat baca: catatan selfie per tanggal dan daftar link orangtua dibaca ulang paling cepat 5 menit sekali.
- Diuji di Chromium dengan data contoh. Belum dicoba di HP.

## 27 Des 2026 (v131, gelombang 5): rekap absensi satu data
- Manual guru, scan barcode, dan absen selfie digabung: satu status per siswa per hari; isian guru diutamakan, antar guru yang terbaru menang, selfie mengisi yang kosong.
- Evaluasi mingguan kini menghitung selfie, sama dengan rekap bulanan. Arsip selfie di Drive ikut dibaca.
- Excel: sheet Data (sumber, jam, pengisi, catatan) dan jumlah per sumber di sheet Rekap.
- Belum dicoba di HP.

## 27 Des 2026 (v130, gelombang 5): export Excel absensi
- Rekap bulanan (layar dan Excel) Kehadiran: beberapa pengisi pada tanggal yang sama menjadi satu hari; isian terbaru menang. Sebelumnya terhitung ganda dan persen hadir salah. Praktik tetap per sesi.
- Evaluasi mingguan harian memakai aturan yang sama (`react/src/features/absen-selfie/harian.ts`).
- Ekspor tidak lagi diam-diam tanpa data arsip yang sedang atau gagal dimuat.
- Tanggal pada nama berkas Excel memakai waktu HP, bukan UTC.
- Belum dicoba di HP.

## 27 Des 2026 (v129, gelombang 5): satu aturan kehadiran untuk guru dan orangtua
- Laporan orangtua ikut membaca isian menu Absensi. Aturannya satu berkas TypeScript, dibangun juga untuk fungsi `foto-drive`.
- Antar guru, koreksi terbaru yang dipakai. Link per siswa menghitung hari kelas dari seluruh kelas.
- Daftar peserta lewat pilihan rombel tidak memuat siswa sekolah lain.
- **Deploy ulang fungsi `foto-drive`.** Data tidak dipindah.

## 27 Des 2026 (v128, gelombang 5): up.sh lebih aman
- Menolak zip rusak, salah susunan, atau lebih lama daripada yang terpasang (paksa versi lama: `TURUN=1`).
- Bila pemeriksaan gagal, isi folder dikembalikan seperti semula. Push gagal dicoba ulang sampai 3 kali.
- Bundel baru dari GitHub tidak lagi tertimpa saat HP dan GitHub sama-sama punya commit.
- `sh up.sh --cek`, pesan commit otomatis, dan tautan Actions di akhir.

## 27 Des 2026 (v127, gelombang 5): satu saringan anggota rombel
- Akun contoh dan akun sekolah lain tidak dihitung di rombel, rekap absen selfie, dan link orangtua baru.
- Atur anggota menampilkan anggota tidak sesuai agar bisa dikeluarkan.

## 27 Des 2026 (v126, gelombang 5): uji peramban lembar absen selfie
- `tools/uji-absen-selfie-peramban.py`: isian Sakit di menu Absensi masuk tabel harian dan rekap, kolom Nama terkunci (360 px). Dicatat di menu React-TS. Memuat perubahan v125.

## 27 Des 2026 (v125, gelombang 5): alur deploy dirapikan, isian Absensi tidak disaring per sekolah
- Push yang mengubah sumber React tidak lagi menjalankan deploy dengan bundel lama.

## 27 Des 2026 (v124, gelombang 5): isian Absensi masuk rekap selfie, kolom nama terkunci
- Lembar Absen selfie kelas ikut menghitung isian guru di menu Absensi. Laporan orangtua (server) belum ikut.

## 27 Des 2026 (v123, gelombang 5): data absen selfie, tahap 1
- Penggabungan catatan dan ID tetap memakai TypeScript. Fungsi lama tetap sebagai cadangan.

## 27 Des 2026 (v122, gelombang 5): target Absen selfie 100%
- Kartu target di tab Progres; hitungan minggu pindah ke TypeScript.
- `bangun-bundel.yml` jalan otomatis saat sumber React berubah.

## 27 Des 2026 (v121, gelombang 5): ukuran absen selfie dihitung
- `ukur-migrasi.mjs` membaca `features/absen-selfie`. Zip tidak lagi membawa bundel hasil build.

## 27 Des 2026 (v120, gelombang 5): perbaikan tes menu migrasi
- Penanda Berjalan gelombang 5 memakai `berjalan`, bukan `status` (v118 membuat tes `migrasi.test.tsx` gagal).

## 27 Des 2026 (v119, gelombang 5): uji isian PKL dipercepat
- `uji-pkl-isiform.mjs` mengompilasi skrip sekali saja karena di CI lewat batas 120 detik. Batas waktunya di `uji-semua.mjs` jadi 300 detik. Jumlah kasus tetap; aplikasi tidak berubah.

## 27 Des 2026 (v118, gelombang 5): absen selfie memakai aturan TypeScript
- Gelombang 5 Berjalan (disetujui pemilik). `js/absen-selfie.js` memakai `PklInti.absen`; fungsi lama tetap sebagai cadangan.

## 27 Des 2026 (v117, gelombang 5): aturan absen selfie ke TypeScript
- `react/src/features/absen-selfie/inti.ts` (tanggal, telat, rekap bulanan) dan tesnya. Belum dipakai aplikasi; `js/absen-selfie.js` tidak berubah.

## 27 Des 2026 (v116, gelombang 2): ditandai Selesai
- Penolakan guru bukan pembimbing (`koreksi`, `pkl-nilai`) lolos di server asli. Gelombang 2 ditandai Selesai dengan persetujuan pemilik; aksi lain baru diuji tiruan.

## 27 Des 2026 (v116, gelombang 2): hak tulis koreksi absen
- Koreksi hanya bisa disimpan admin, hubin sekolah, atau pembimbing siswa (sebelumnya semua guru satu sekolah). Deploy ulang `foto-drive`.

## 27 Des 2026 (v115, gelombang 2): label pembimbing otomatis
- Saat penempatan disimpan, aksi `label-pembimbing` di `foto-drive` memasang label `pb<ID akun>` pada guru pembimbingnya. Deploy ulang `foto-drive` dan beri scope `users.write`.
- Uji aksi `koreksi`, `peta`, `get`, `hapus-dok-arsip`; daftar kontrak di `docs/docs-KONTRAK-FUNGSI.md`.

## 27 Des 2026 (v114, gelombang 2): alat cek izin
- `cek-izin-guru.mjs` mengenali hubin dan menyembunyikan sandi; `izin-sekolah.mjs` mendaftar dokumen tanpa sekolah.

## 27 Des 2026 (v113, gelombang 2): nilai PKL lewat server
- Nilai, kunjungan, dan kelengkapan disimpan lewat aksi `pkl-nilai` di `foto-drive`: izin langsung per guru pembimbing dan hubin, hak tulis diperiksa server. Deploy ulang `foto-drive`.
- `appwrite.json`: `pkl_catat` dan `pkl_nilai` tidak lagi terbaca/terubah semua guru.
- Belum diuji dengan Appwrite asli.

## 27 Des 2026 (v112, gelombang 2): alat izin PKL
- `izin-sekolah.mjs --pkl-bimbing`: koreksi absen dibatasi pembimbing dan hubin (sebelumnya akan jadi izin seluruh sekolah).

## 27 Des 2026 (v111, gelombang 2): izin koreksi absen
- Perbaikan v107: koreksi tidak terbaca guru non-admin. Kini berizin pembimbing, hubin, dan siswa pemiliknya.
- Deploy ulang `foto-drive`.

## 27 Des 2026 (v110, gelombang 2): cek izin guru cukup email
- `tools/cek-izin-guru.mjs` mencari ID akun sendiri.

## 26 Des 2026 (v109): kartu Beranda siswa lebih hemat baca
- Hanya tempat PKL milik siswa yang dibaca (sebelumnya semua tempat).
- Koreksi absen hari ini ikut diambil.

## 26 Des 2026 (v108): tombol Pulihkan di daftar cadangan Drive
- Tiap cadangan punya tombol Pulihkan: isi diambil dari Drive (aksi `cadangan-isi`), lalu pratinjau seperti biasa.

## 26 Des 2026 (v107): koreksi absen satu dokumen
- Koreksi disimpan di `pkl_catat` lewat aksi `koreksi` di `foto-drive`; dibaca staf dan siswa pemiliknya (termasuk alasan).
- Salinan di `pkl` dihapus. Koreksi lama dipindah dengan `tools/pindah-koreksi.mjs`.
- Pratinjau pemulihan menampilkan nama, tanggal, status.

## 26 Des 2026 (v106, gelombang 2): tombol Pulihkan di menu Backup
- Pilih berkas cadangan, lihat data yang hilang, centang yang dipulihkan, ketik PULIHKAN. Data yang ada tidak ditimpa.
- Aksi baru `cadangan-cek` dan `cadangan-pulihkan` di fungsi `foto-drive` (perlu deploy ulang).
- Belum diuji dengan Appwrite asli.

## 26 Des 2026 (v105, gelombang 2): pulihkan cadangan data
- `tools/pulihkan-cadangan.mjs`: buat kembali dokumen Appwrite yang hilang dari `cadangan-tbsm_*.json`. Simulasi bawaan; `--terapkan` untuk menulis; data yang ada tidak ditimpa.
- `tools/uji-pulihkan-cadangan.mjs`: bolak-balik dengan fungsi cadangan asli, Appwrite tiruan.
- Tidak dipulihkan: akun login, tabel Neon, dan waktu pembuatan asli dokumen.
- Belum untuk lulus: uji dengan Appwrite asli (pulihkan dan izin per peran).

## 26 Des 2026 (v104, gelombang 4): kalender hari libur
- Pengaturan PKL dan formulir Tempat PKL: libur ditandai di kalender (satu hari atau rentang, dengan keterangan), ada daftar libur dengan tombol Hapus. Ketik manual tetap tersedia.
- Formulir Tempat PKL menandai libur sekolah dan hari bukan kerja bengkel.
- Pengaturan: libur disimpan sekali lewat tombol Simpan libur.
- Format teks `libur`, ID, dan izin tidak berubah. Berkas: `libur.ts`, `KalenderLibur.tsx`, `libur.test.ts`. Belum dicoba di HP.

## 26 Des 2026 (v103, gelombang 4): status salinan koreksi absen
- Daftar Koreksi absen menampilkan tanggal dan status kirim ke akun siswa, beserta pesan galatnya.
- Salinan yang belum terkirim tidak lagi dianggap sudah ada.
- Selisih Izin antara admin dan siswa belum dipastikan penyebabnya.

## 26 Des 2026 (v102, gelombang 2): kontrak fungsi server
- `tools/uji-kontrak-fungsi.mjs` (52 pemeriksaan, Appwrite tiruan): pintu masuk `akun-admin` dan `foto-drive`.
- Menu React-TS: gelombang 2 menjadi Berjalan; catatan versi 98-101 dilengkapi.
- Kode fitur dan fungsi server tidak berubah.
- Belum untuk lulus: uji kontrak dengan Appwrite asli (izin koleksi per peran) dan uji pulihkan cadangan.

## 26 Des 2026 (v101, gelombang 4): tanpa keterangan bisa dilihat dan dikoreksi
- Akun siswa (tab Absen) menampilkan tanggal-tanggal tanpa keterangan.
- Tab Absensi guru/admin: kartu "Tanpa keterangan" per tanggal, koreksi banyak siswa sekaligus (Hadir, Izin, atau Sakit beserta alasan).
- Perbaikan: koreksi absen dulu tidak terlihat di akun siswa. Kini disalin ringkas (tanpa nama dan alasan) ke koleksi `pkl`; koreksi lama tersalin saat guru/admin membuka PKL. Belum dicoba dengan Appwrite.

## 26 Des 2026 (v100, gelombang 4): Beranda siswa, daftar tempat, notifikasi
- Menghapus tempat yang masih berisi siswa menampilkan dialog, bukan notifikasi bulat. Notifikasi panjang kini kotak bersudut tumpul dan tampil lebih lama.
- Daftar tempat di akun siswa hanya nama, bidang, kota, jumlah siswa, dan kuota. Jumlahnya dibaca dari `pkl_tugas` saat tab dibuka (dulu salah: siswa hanya memuat penempatannya sendiri).
- Beranda siswa: tindakan hari ini, kemajuan PKL, penempatan (peta dan telepon), lalu pesan dan pengingat. Belum dicoba di HP.

## 26 Des 2026: gelombang 1 ditandai Selesai
- Router React-TS sudah diuji pemilik aplikasi di HP dan aman. Kode fitur tidak berubah.

## 26 Des 2026 (gelombang 1): router React-TS
- `js/rute.js` diganti `react/src/app/router/` (dibangun ke `js/rute-react.js`). Perilaku dipertahankan.
- Syarat lulus gelombang 1 kini mencantumkan router, atas permintaan pemilik aplikasi. Status masih Berjalan.
- `ErrorBoundary`: catatan galat tidak lagi menyebut PKL.

## 26 Des 2026: gelombang 0 ditandai Selesai
- Status di tab Rencana diubah atas persetujuan pemilik aplikasi. Baseline: `docs/docs-BASELINE-GELOMBANG-0.md`. Kode fitur tidak berubah.

## 26 Des 2026 (v99, gelombang 4): perbaikan hasil periksa PKL
- Tempat PKL yang masih berisi siswa aktif tidak bisa dihapus.
- Formulir Tempat PKL menolak kuota, radius, dan koordinat di luar batas, serta nama dan kota yang sudah ada. Monitoring bertanggal masa depan ditolak.
- Teks panjang tanpa spasi tidak lagi melebarkan layar.
- Kehadiran bulanan: hari ini tidak lagi ditandai tanpa keterangan sebelum harinya lewat.
- PDF Daftar Nilai: tanda tangan tidak terlempar sendirian ke halaman 2. Catatan kaki PDF Rekap dibetulkan.
- Layar siswa menulis tanggal seperti "23 Des 2026". Belum dicoba di HP.

## 26 Des 2026: baseline sambungan global dan penyimpanan (gelombang 0)
- `docs/docs-BASELINE-GELOMBANG-0.md` ditambahkan. Kode tidak berubah; status gelombang belum diubah.

## 26 Des 2026 (v98): pembimbing otomatis dan tab PKL siswa
- Memilih bengkel di Penempatan mengisi guru pembimbing dari penempatan yang sudah ada; pilihan sendiri tidak ditimpa.
- PKL siswa dibagi tab Beranda, Absen, Jurnal, dan Tempat PKL (bila daftar tempat diaktifkan). Belum dicoba di HP.

## 26 Des 2026 (v97, gelombang 4): tahap penutup PKL
- `js/pkl.js` dipindah ke `react/src/features/pkl/app/penutup.ts`, dibangun ke `js/pkl-menu-react.js` (dimuat di posisi lama). Isi dipindah apa adanya; data, ID, dan izin tidak berubah.
- Uji lama kini membaca sumber TypeScript lewat `tools/_ts-pkl.mjs`. CI juga memeriksa `pkl-layar-react.js` dan `pkl-menu-react.js` sama dengan sumbernya.
- Belum: tipe penyambung masih `Dok` (any), uji per peran, dan uji di HP. Gelombang 4 belum ditandai Selesai.

## 25 Des 2026 (v96, perbaikan): tab menu React-TS tidak meluber
- `css/app.css`: tombol tab Rencana/Progres/Riwayat/Acuan boleh menyusut, sehingga uji peramban CI (gulir samping 1 px pada admin reactts) lolos. Belum dicoba di HP.

## 25 Des 2026 (v96): rencana menjadi acuan utama migrasi (gelombang 0)
- `docs/docs-RENCANA-MIGRASI.md`, `tools/uji-rencana.mjs` (dipanggil periksa.mjs dan uji-semua). Tab Rencana tampil pertama. Kode fitur tidak berubah. Belum dicoba di HP.

## 25 Des 2026 (v95): rencana migrasi di menu React-TS
- Tab Rencana (gelombang 0 sampai 6 dan gerbang rilis). `tools/migration-safety-gate.mjs` ditambahkan; laporannya di `artifacts/` (tidak ikut git). Kode fitur tidak berubah. Belum dicoba di HP.

## 25 Des 2026 (v94): tahap 5, data layar siswa dan staf ke TypeScript
- `react/src/features/pkl/app/layarData.ts`. Data, ID, dan izin tidak berubah. Belum dicoba di HP.
- Perbaikan sejak v92: kode TypeScript melewati bungkus `pkList`, `pkById`, `pkDel` (arsip dan koreksi absen), sehingga rekap bisa tidak menghitungnya. Uji: `tools/uji-pkl-bungkus.mjs`.

## 25 Des 2026 (v93): tahap 4, PDF dan Excel ke TypeScript
- `react/src/features/pkl/app/cetakPkl.ts`. Perilaku, data, ID, dan izin tidak berubah. Belum dicoba di HP.

## 25 Des 2026 (v92): tahap 3, data, orang, dan rekap ke TypeScript
- `react/src/features/pkl/app/dataOrang.ts`. Perilaku, data, ID, dan izin tidak berubah. Belum dicoba di HP.
- Perbaikan deploy v91 merah: `js/migrasi-react.js` di zip tertinggal dari sumbernya.

## 25 Des 2026 (v91): tahap 2, pengingat, koreksi, dan foto absen ke TypeScript
- `react/src/features/pkl/app/pengingat.ts`. Perilaku, data, ID, dan izin tidak berubah. Pewaktu dan penangan ketukan tetap di `js/pkl.js`. Belum dicoba di HP.

## 25 Des 2026 (v90): tahap 1, formulir PKL ke TypeScript
- `react/src/features/pkl/app/formulir.ts` (dibangun ke `js/pkl-layar-react.js`). Perilaku, data, ID, dan izin tidak berubah. Menu React-TS diperbarui. Belum dicoba di HP.

## 25 Des 2026 (v89): menu React-TS dirombak
- Tab Progres, Riwayat, Acuan. Angka diukur dari sumber (`tools/ukur-migrasi.mjs`), sisa `pkl.js` dibagi 6 tahap, `tools/uji-ukur-migrasi.mjs` menolak progres PKL yang basi. Kode PKL tidak berubah. Belum dicoba di HP.

## 25 Des 2026 (v85): tahap 6 penutup, 4 dari 7 berkas JavaScript PKL dihapus
- Dihapus: `js/pkl-repo.js`, `js/pkl-pdf.js`, `js/pkl-mingguan.js`, `js/pkl-xls.js`. Gantinya `react/src/features/pkl/app/*.ts`, dibangun ke `js/pkl-layar-react.js` (`vite.pklapp.config.ts`).
- Perilaku, data, ID, dan izin tidak berubah. Uji yang membaca berkas lama disesuaikan (`tools/_layar.mjs`). Belum dicoba di HP.
- Tersisa: `js/pkl.js`, `js/pkl-io.js`, `js/pkl-beranda.js`.

## 25 Des 2026 (v84): tahap 6 bagian 6, muat data PKL ke TypeScript
- `react/src/features/pkl/muatData.ts`: muat dari server, gabung, tanda muat bertahap, dan salinan perangkat. Perilaku, data, ID, dan izin tidak berubah. Anggaran JS tetap 900 KB.
- Uji pembanding `tools/uji-pkl-muatdata.mjs` (4000 kasus). `uji-absen-selfie` dan `uji-pkl-gantiakun` disesuaikan dengan lokasi baru aturan muat. Menu React-TS diperbarui. Belum dicoba di HP. PKL belum 100%.

## 25 Des 2026 (v83): tahap 6 bagian 5, isian formulir PKL ke TypeScript
- `react/src/features/pkl/isiForm.ts`: pilihan yang mengisi isian lain, ketikan (koordinat Maps, nilai akhir), foto jurnal, dan draf. Perilaku, data, ID, dan izin tidak berubah.
- Komentar yang sudah ada padanannya di TypeScript dan satu baris mati di `js/pkl.js` dibuang agar anggaran JS 900 KB tetap cukup.
- Uji pembanding `tools/uji-pkl-isiform.mjs` (20000 kasus). Menu React-TS diperbarui. Belum dicoba di HP. PKL belum 100%.

## 24 Des 2026 (v82): tahap 6 bagian 4, layar absen ke TypeScript
- `react/src/features/pkl/layarAbsen.ts`: buka layar, pilih jenis, dan urutan kirim absen (penjaga ketukan ganda, cek zona, susun catatan, pesan hasil). Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-layarabsen.mjs` (6000 kasus). Menu React-TS diperbarui. Belum dicoba di HP. PKL belum 100%.

## 24 Des 2026 (v81): tahap 6 bagian 3, urutan NIS, pilihan siswa/guru, dan ID absen ke TypeScript
- `react/src/features/pkl/bagian3.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-bagian3.mjs` (2000 kasus). Menu React-TS diperbarui. Belum dicoba di HP. PKL belum 100%.

## 24 Des 2026 (v80): tahap 6 bagian 2, masa PKL, koreksi, pengingat, dan surat perjanjian ke TypeScript
- `react/src/features/pkl/lanjut.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-tahap6b.mjs`. Belum dicoba di HP.

## 24 Des 2026 (v79): tahap 6 bagian 1, peta, foto, dan pengaturan PKL ke TypeScript
- `fotoPkl.ts`, `petaPilih.ts`, `petaSetelan.ts`. Berkas `js/pkl*.js` belum dihapus. Belum dicoba di HP.
- Uji pembanding `tools/uji-pkl-tahap6.mjs`.

## 24 Des 2026 (v78): tahap 5, ekspor dan impor Excel/PDF PKL ke TypeScript
- `bukuKerja.ts` (Excel lengkap), `pdfNilai.ts` (kop, tanda tangan, Daftar Nilai, keterangan saringan), `imporBerkas.ts` (baca berkas impor). Tabel ekspor, template, aturan impor, dan PDF daftar sudah di TypeScript sebelumnya.
- Uji pembanding `tools/uji-pkl-tahap5.mjs`. Belum dicoba di HP.

## 24 Des 2026 (v77): tahap 4, daftar, rekap, dan penerima pesan PKL ke TypeScript
- `react/src/features/pkl/daftarData.ts`: urutan daftar tiap tab, lingkup guru pembimbing, baris rekap, penerima pesan Beranda. Saringan dan isi Beranda sudah di TypeScript sebelumnya.
- Uji pembanding `tools/uji-pkl-daftar.mjs`. Belum dicoba di HP.

## 24 Des 2026 (v76): tampilan tombol lokasi formulir Tempat PKL
- Tombol "Pakai lokasi saya" dan "Pilih di peta" tidak lagi menimpa kotak Bujur (`css/app.css`).

## 24 Des 2026 (v75): tahap 3 bagian 3, koordinat cepat dan tempatkan massal ke TypeScript
- `react/src/features/pkl/tombolForm.ts`. Belum dicoba di HP.

## 24 Des 2026 (v74): tahap 3 bagian 2, tombol khusus formulir PKL ke TypeScript
- `react/src/features/pkl/tombolForm.ts`: koordinat, GPS, unggah surat PKS, susunan isian. Belum dicoba di HP.

## 24 Des 2026 (v73): tahap 3 bagian 1, sesi formulir PKL ke TypeScript
- `react/src/features/pkl/sesiForm.ts`: buka, simpan, simpan draf, izin tombol. Belum dicoba di HP.

## 24 Des 2026 (57): tahap 2, cetak jurnal PKL ke TypeScript (versi 70)
- `react/src/features/pkl/cetakMingguan.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji `tools/uji-pkl-cetak.mjs`. Belum dicoba di HP. Versi 69 sudah diuji di HP dan aman.

## 24 Des 2026 (56): tahap 1, penggerak antrean dan perangkat absen ke TypeScript (versi 69)
- `react/src/features/pkl/alur.ts` dan `perangkat.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji `tools/uji-pkl-alur.mjs` dan `perangkat.test.ts`. Belum dicoba di HP. Kembali: `git revert` commit ini lalu push.

## 24 Des 2026 (55): baca dan timpa dokumen PKL ke TypeScript (versi 68)
- `react/src/features/pkl/repo.ts`. Perilaku, data, ID, dan izin tidak berubah. Belum dicoba di HP.

## 24 Des 2026 (54): kepala formulir PKL ke TypeScript (versi 67)
- `react/src/features/pkl/layarForm.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-layarform.mjs`. Belum dicoba di HP.

## 24 Des 2026 (53): daftar kolom formulir PKL ke TypeScript (versi 66)
- `react/src/features/pkl/skemaForm.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-skema.mjs`. Belum dicoba di HP.

## 24 Des 2026 (52): pemeriksaan kirim absen ke TypeScript (versi 65)
- `react/src/features/pkl/kirimAbsen.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-kirim.mjs`. Belum dicoba di HP.

## 24 Des 2026 (51): data formulir absen ke TypeScript (versi 64)
- `react/src/features/pkl/absenForm.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-absenform.mjs`. Belum dicoba di HP.

## 24 Des 2026 (50): susunan isian formulir PKL ke TypeScript (versi 63)
- `react/src/features/pkl/kolom.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-kolom.mjs`. Belum dicoba di HP.

## 24 Des 2026 (49): pengaturan, koordinat, penempatan cepat, draf PKL ke TypeScript (versi 62)
- `react/src/features/pkl/siapLain.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-lain2.mjs`. Belum dicoba di HP.

## 24 Des 2026 (48): tombol Simpan formulir PKL ke TypeScript (versi 61)
- `react/src/features/pkl/siapSimpan.ts`: pemeriksaan dan penyiapan data 8 formulir. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-simpan-ts.mjs` (30.000 keadaan). Menu React-TS diperbarui. Belum dicoba di HP.

## 24 Des 2026 (47): template impor PKL ke TypeScript (versi 60)
- `react/src/features/pkl/template.ts`: baris contoh, data terisi, rujukan, dan petunjuk. Isi berkas, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-template.mjs` (2.000 template). Belum dicoba di HP.

## 24 Des 2026 (46): penyimpanan hasil impor PKL ke TypeScript (versi 59)
- `react/src/features/pkl/terapkan.ts`: pesan, konfirmasi, penyimpanan per lima baris, dan laporan hasil. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-terapkan.mjs` (2.000 keadaan). Belum dicoba di HP.

## 24 Des 2026 (45): baca berkas impor PKL ke TypeScript (versi 58)
- `react/src/features/pkl/berkas.ts`: pengenalan judul kolom, pembacaan baris, dan pesan penolakan berkas. Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-berkas.mjs` (3.000 keadaan). Belum dicoba di HP.

## 24 Des 2026 (44): muat dan hapus data PKL ke TypeScript
- `react/src/features/pkl/muat.ts`: syarat muat inkremental, gabung data, tanda waktu, hapus.
- Perbaikan: hapus yang gagal kini kembali ke daftar terbaru walau data dimuat ulang di tengah jalan.
- Pesan arsip absen saat offline diperjelas. Versi 56 sudah diuji di HP. Versi 57 belum.

## 24 Des 2026 (43): antrean kirim PKL ke TypeScript dan perbaikan kirim ganda
- `react/src/features/pkl/antrean.ts`: kemas/urai dokumen, pemilik antrean, ID absen tetap.
- Perbaikan: `pkPut` dan `pkFlush` dapat mengirim catatan yang sama bersamaan (absen baru bisa hilang sementara dari HP karena dianggap bentrok). Kini satu pengiriman per catatan; perubahan susulan dikirim sesudahnya.
- Uji `tools/uji-pkl-kirim-ganda.mjs` dan `tools/uji-pkl-antrean-ts.mjs`. Belum dicoba di HP. PKL belum 100%.

## 24 Des 2026 (42): koreksi absen dan kalender jurnal PKL ke TypeScript
- Penerapan koreksi absen, jam pulang, dan berkas kalender pengingat ada di `react/src/features/pkl/lain.ts`. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-lain.mjs` (3.000 keadaan). Belum dicoba di HP.

## 24 Des 2026 (41): kunci tombol absen PKL ke TypeScript
- Alasan tombol Masuk, Pulang, Izin, dan Sakit terkunci ditentukan di `react/src/features/pkl/kunciAbsen.ts`. Aturan dan kalimatnya tidak berubah.
- Uji pembanding `tools/uji-pkl-kunci.mjs` (30.000 keadaan) dan `kunciAbsen.test.ts`. Belum dicoba di HP.

## 24 Des 2026 (40): Beranda PKL siswa ke TypeScript
- Pesan pembimbing dan catatan jurnal di Beranda siswa disusun di `react/src/features/pkl/berandaData.ts`. Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-beranda-siswa.mjs` (2.000 keadaan). Belum dicoba di HP.

## 24 Des 2026 (39): Beranda PKL pembimbing ke TypeScript
- Status siswa hari ini, daftar "perlu perhatian", dan pesan terkirim disusun di `react/src/features/pkl/berandaData.ts`. Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-beranda-data.mjs` (2.000 keadaan) dan `berandaData.test.ts`. Belum dicoba di HP.

## 24 Des 2026 (38): ringkasan dan layar siswa PKL ke TypeScript
- Kartu ringkasan staf serta riwayat absen dan jurnal siswa disusun di `react/src/features/pkl/siswaData.ts`. Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-siswa-data.mjs` (3.000 keadaan) dan `siswaData.test.ts`. Belum dicoba di HP.

## 24 Des 2026 (37): peringatan absen PKL ke TypeScript
- Penentuan "Koreksi guru", "Data uji coba", "Periksa tanggal", "Jam HP maju", dan "Terkirim terlambat" ada di `react/src/features/pkl/tandaAbsen.ts`. Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-tanda.mjs` dan `tandaAbsen.test.ts`. Belum dicoba di HP.

## 24 Des 2026 (36): data absen dan koordinat PKL ke TypeScript
- Daftar absen per tanggal, siswa belum absen, data cetak bulanan, dan ringkasan koordinat ada di `react/src/features/pkl/absenTab.ts`. Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-bulanan.mjs` (3.000 keadaan) dan `absenTab.test.ts`. Belum dicoba di HP.

## 24 Des 2026 (35): tombol dan kotak saringan PKL ke TypeScript
- Susunan tombol Impor/Template/Ekspor/PDF dan data kotak saringan ada di `react/src/features/pkl/tombolTab.ts`. Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-tombol.mjs` (salinan JS lama) dan `tombolTab.test.ts`. Belum dicoba di HP.

## 23 Des 2026 (34): judul tab PKL ke TypeScript
- Judul, jumlah, pesan kosong, dan catatan Rekap dipindah ke `react/src/features/pkl/judulTab.ts` (ikut `js/pkl-inti.js`). Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-judul.mjs` (salinan JS lama) dan `judulTab.test.ts`. Belum dicoba di HP.

## 23 Des 2026 (33): susunan baris tab PKL ke TypeScript
- Baris layar Tempat PKL, Penempatan, Absensi, Jurnal, Monitoring, Nilai, Kelengkapan, dan Rekap disusun di `react/src/features/pkl/susunTab.ts` (ikut `js/pkl-inti.js`). Saringan, judul tab, dan tombol tetap JS. Tampilan, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-tab.mjs` (3.000 keadaan, salinan JS lama) dan `susunTab.test.ts`. Belum dicoba di HP.

## 23 Des 2026 (32): saringan daftar PKL ke TypeScript
- Nilai atribut, pilihan beserta jumlahnya, dan daftar tersaring pindah ke `react/src/features/pkl/saring.ts` (ikut `js/pkl-inti.js`). Tampilan saringan tetap seperti semula. Data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-saring.mjs` (3.000 keadaan, salinan JS lama) dan `saring.test.ts`. Menu React-TS diperbarui. Belum dicoba di HP.

## 23 Des 2026 (31): lint dan Vitest di workflow bangun bundel
- `bangun-bundel.yml` menjalankan `npm run lint` dan `npm test` sebelum build; bila gagal, bundel tidak disimpan. Menu React-TS: versi 25-30 ditandai sudah diuji di HP.

## 23 Des 2026 (30): evaluasi mingguan ke TypeScript
- Hitungan hadir/sakit/izin/alpa mingguan (harian dan PKL) pindah ke `react/src/features/pkl/evaluasi.ts`. Tampilan, ekspor Excel, arsip, dan hapus tetap JS. Data, ID, dan izin tidak berubah.
- `tools/uji-pkl-eval-ts.mjs` (4.000 keadaan, Asia/Jakarta dan UTC). `js/pkl-inti.js` ditambah fungsi hasil esbuild; Vitest, lint, dan build Vite belum dijalankan. Belum dicoba di HP.

## 23 Des 2026 (29): hitungan minggu jurnal PKL ke TypeScript
- Tambah hari, Senin, nomor minggu, daftar minggu, dan rekap hadir mingguan pindah ke `react/src/features/pkl/mingguan.ts`. Gambar PDF dan kartu tetap JS. Perilaku, data, ID, dan izin tidak berubah.
- `tools/uji-pkl-mg-ts.mjs` (5.000 keadaan, Asia/Jakarta dan UTC). `js/pkl-inti.js` ditambah fungsi hasil esbuild; Vitest, lint, dan build Vite belum dijalankan. Belum dicoba di HP.

## 23 Des 2026 (28): catatan progres menu React-TS
- Angka baris dan PKL dihitung ulang (TS 5.164, JS 31.220); catatan LKPD E5 dan peran bertipe ditambahkan. Hanya isi menu React-TS; perilaku, data, dan izin tidak berubah. Bundel disunting langsung; Vitest, lint, dan build belum dijalankan.

## 23 Des 2026 (27): impor Penempatan PKL ke TypeScript
- Aturan baris impor Penempatan (kuota, satu penempatan aktif, pindah tempat, duplikat) pindah ke `react/src/features/pkl/impor.ts`. Membaca berkas, pratinjau, dan simpan tetap JS. Perilaku, data, ID, dan izin tidak berubah.
- `tools/uji-pkl-impor-ts.mjs` kini 120.000 perbandingan dengan salinan JS lama. Menu React-TS diperbarui. Belum dicoba di HP.

## 22 Des 2026 (26): impor tiga tab PKL ke TypeScript
- Penguraian baris impor Monitoring, Nilai, dan Kelengkapan pindah ke `react/src/features/pkl/impor.ts` (ikut `js/pkl-inti.js`). Membaca berkas, pratinjau, simpan, dan impor Penempatan tetap JS. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-impor-ts.mjs` (90.000 perbandingan dengan salinan JS lama). Menu React-TS diperbarui. Belum dicoba di HP.

## 22 Des 2026 (25): baris jurnal mingguan
- PDF minggu terpilih (dan semua minggu) mengikuti pilihan **Baris tabel** (5, 6, atau 7), sama dengan format kosong: tiap hari punya baris bertanggal, kosong bila belum diisi. Dua jurnal sehari menambah baris; data di hari di luar pilihan tetap tercetak. Kota pada tanda tangan mengikuti sekolah: Darul Fatwa **Jatinangor**, Medina **Bandung** (PDF PKL, rekap, UKK, LKPD). Rentang tanggal di kepala halaman mengikuti tabel.
- Aturan baris di `react/src/features/pkl/mingguan.ts`. Menu React-TS diperbarui. Belum dicoba di HP.

## 22 Des 2026 (24): aturan Excel Tempat PKL ke TypeScript
- Daftar kolom, pembacaan sel, penguraian baris impor, serta isi ekspor, template, dan petunjuk Tempat PKL pindah ke `react/src/features/pkl/tempatXls.ts` (ikut `js/pkl-inti.js`). Membaca/menulis berkas dan menyimpan tetap JS. Perilaku, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-xls-ts.mjs` (20.000 keadaan) dan `tempatXls.test.ts`. Menu React-TS diperbarui. Belum dicoba di HP.

## 22 Des 2026 (23): isi tabel ekspor PKL ke TypeScript
- Isi Ekspor Excel dan Cetak PDF tiap tab (`pkoTabel`) pindah ke `react/src/features/pkl/ekspor.ts` (ikut `js/pkl-inti.js`). Menggambar PDF, menulis berkas, template, impor, dan Excel Tempat PKL tetap JS. Hasil, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-ekspor.mjs` (3.000 keadaan) dan `ekspor.test.ts`. Menu React-TS diperbarui. Belum dicoba di HP.

## 22 Des 2026 (22): kunci nama siswa
- Tabel Absensi harian: saat digeser ke samping, yang tetap terlihat kini Nama Lengkap, bukan No.
- Menu React-TS memuat kartu Catatan progres.

## 22 Des 2026 (21): akses database PKL ke TypeScript
- Kueri, izin dokumen, dan jalur fungsi server pindah ke `react/src/features/pkl/repo.ts` (ikut `js/pkl-inti.js`); `js/pkl-repo.js` tinggal menyediakan lingkungan. Perilaku, data, ID, dan izin tidak berubah (`tools/uji-pkl-repo.mjs`, 6.486 keadaan).

## 22 Des 2026 (20): impor CSV
- Huruf beraksen di CSV tidak rusak lagi (UTF-8, windows-1252, UTF-16).
- Tanggal dan angka di CSV diteruskan seperti diketik; impor PKL tidak lagi menukar tanggal dengan bulan. Diperbaiki di `js/pustaka.js`, uji `tools/uji-csv.mjs`. Berkas .xlsx/.xls tidak berubah.

## 22 Des 2026 (19): xlsx 0.20.3 dan action Node 24
- xlsx 0.18.5 (cdnjs) diganti 0.20.3, disimpan di `js/vendor/`, dengan SRI. Berkas identik dengan `@e965/xlsx@0.20.3` di npm.
- Baca .xlsx/.xls sama dengan versi lama. Impor CSV: tanggal kini diteruskan seperti diketik (versi lama mengubah 2026-07-01 menjadi 7/1/26, yang dibaca 7 Januari oleh impor nilai).
- Action GitHub dinaikkan ke versi Node 24.

## 22 Des 2026 (18): jsPDF 4.2.1 dan perbaikan pemuat pustaka
- jsPDF 2.5.1 ke 4.2.1, jspdf-autotable 3.8.2 ke 5.0.9 (jsdelivr, SRI baru). 16 PDF (48 halaman) sama secara visual dengan versi lama.
- `js/pustaka.js`: `Pustaka.muat()` selalu melapor gagal karena memeriksa hasil ketiga yang tidak ada. Diperbaiki; uji `tools/uji-pustaka.mjs`.
- xlsx belum diganti: berkas resmi 0.20.3 tidak terjangkau.

## 22 Des 2026 (17): Laporan teknologi dan catatan Rekap
- Catatan tab Rekap diperbaiki: libur yang diisi memang tidak dihitung. Hitungan tidak berubah.
- zod 4.6.7, vitest 4.1.12, typescript-eslint 8.75.0; lockfile dibuat ulang; `npm audit` 0. Validasi zod lama dan baru sama pada 30.000 masukan acak.
- Laporan `docs/docs-TEKNOLOGI.md`; menu React-TS diperbarui.

## 22 Des 2026 (16): Aturan hitung PKL ke TypeScript
- Hari kerja bengkel, hari libur, rekap kehadiran, nilai akhir, dan predikat pindah ke `react/src/features/pkl/aturan.ts` (ikut `js/pkl-inti.js`). Fungsi di `js/pkl.js` tinggal mengambil data. Hasil, data, ID, dan izin tidak berubah.
- Uji pembanding `tools/uji-pkl-aturan.mjs` (24.000 perbandingan dengan salinan JS lama) dan `aturan.test.ts`. Tiga uji PKL lama kini memuat `pkl-inti.js`.
- Menu React-TS diperbarui. Belum dicoba di HP.

## 22 Des 2026 (15): Menu React-TS diperbarui
- Angka baris per modul dihitung ulang, ditambah kartu Rincian PKL dan langkah berikutnya.

## 22 Des 2026 (14): Tab Tempat, Penempatan, Rekap PKL ke React
- Bingkai ketiga tab digambar React (`TabUtama.tsx`). Logika dan data tetap JS. Data, ID, dan izin tidak berubah.
- `pkoBar`, `pkTambah`, `pkxBar`, `pkKoordBanner` (pembuat HTML yang tidak dipakai lagi) dihapus.
- Uji PKL di Node memakai `tools/bingkai-pkl.mjs` untuk mengisi slot React.

## 22 Des 2026 (13): Tab Monitoring, Nilai, Kelengkapan PKL ke React
- Bingkai ketiga tab digambar React (`TabDaftar.tsx`). Logika dan data tetap JS. Data, ID, dan izin tidak berubah.

## 22 Des 2026 (12): Tab Jurnal dan Peta PKL ke React
- Bingkai tab Jurnal (`TabJurnal.tsx`) dan Peta (`TabPeta.tsx`) digambar React; tombol ekspor dan saringan dipakai bersama (`Bingkai.tsx`). Kartu jurnal mingguan, logika, dan data tetap JS. Data, ID, dan izin tidak berubah.

## 22 Des 2026 (11): Bingkai tab absensi PKL ke React
- Kartu uji coba, koreksi, tanggal, tombol ekspor, saringan, dan daftar di tab Absensi digambar satu komponen (`TabAbsen.tsx`). Logika dan data tetap di JS. Data, ID, dan izin tidak berubah.
- Uji baru `tabAbsen.test.tsx`; menu React-TS diperbarui.

## 22 Des 2026 (10): Menu React-TS
- Menu baru **React-TS** di Sistem dan acuan (khusus Admin): Progres Migrasi dan Acuan Ruang Vokasi, ditulis React-TS (`react/src/features/migrasi/`, `js/migrasi-react.js` dimuat malas; penghubung di akhir `js/judul-menu.js`).
- Angka di layar adalah potret, diperbarui di `data.ts`. Data, ID, dan izin tidak berubah.

## 22 Des 2026 (9): Warna status absensi harian PKL
- Status "Belum mulai" dan "Selesai" di tabel absensi harian kembali netral (`Absen.tsx`), sama dengan aturan lama. Data tidak berubah.
- `pkTabelHarian` (tidak dipakai lagi) dihapus dari `js/pkl.js`.
- Uji baru `react/src/features/pkl/absen.test.tsx`.

## 22 Des 2026 (8): Observasi LKPD Praktik pindah ke Pembelajaran
Di laci menu, "Observasi LKPD Praktik" kini di bawah LKPD Kelas pada kelompok Pembelajaran; Supervisi berisi Observasi guru. Judul halaman mengikuti ("Pembelajaran"). Hak akses, alamat, dan data tidak berubah.

## 22 Des 2026 (7): PKL hanya untuk kelas XII; uji peramban di GitHub Actions
- **PKL:** siswa selain kelas XII (termasuk yang isian Kelas-nya kosong) tidak melihat menu, pintasan, atau pengingat PKL; membuka alamat PKL kembali ke Beranda; absen tetap lewat absen kelas. Staf tidak berubah dan data penempatan lama tidak dihapus. Ini pembatasan tampilan: izin Appwrite dan fungsi server tidak diubah.
- **`pages.yml`:** job `peramban` menjalankan `tools/uji-*.py` di Chromium; `deploy` menunggu job ini. Bila perlu memasang tanpa uji peramban, ubah `needs: [build, peramban]` menjadi `needs: build`.
- **Uji:** baru `tools/uji-pkl-kelas-peramban.py`; `uji-layar-peramban.py` menambah siswa XII; tiga uji UKK kini memblokir jaringan luar.

## 22 Des 2026 (6): Audit render seluruh layar, uji layar tetap, tiga perbaikan kecil
Sesuai acuan Ruang Vokasi (pengujian nyata sebelum dinyatakan selesai). Data, ID, dan izin tidak berubah.
- **Diperiksa:** `npm ci`, lint, Vitest 233/233, build (hasil sama dengan `js/`); halaman publik di 360 px dan desktop; menu aplikasi untuk 9 peran; teks berisi HTML pada data contoh tidak ada yang terbaca sebagai HTML. Ini termasuk bagian E5c yang dahulu belum melewati tsc, lint, Vitest, dan build.
- **Tata kelola:** butir yang lolos kini berbunyi positif (misalnya "Tahun ajaran aktif sudah diatur"), bukan judul masalah bertanda OK.
- **laporan.html:** tautan tidak lengkap kini berjudul "Laporan kehadiran".
- **Arsip semester:** isian berkas diberi nama untuk pembaca layar.
- **`tools/uji-layar-peramban.py` (baru):** merender halaman publik dan semua menu tiap peran; gagal bila ada galat JavaScript, gulir samping, layar kosong, atau teks pengguna jadi HTML. Dengan `esc()` dimatikan sementara, uji ini gagal (terbukti menangkap). Jalan lewat `node tools/uji-semua.mjs --peramban`.
- **Batas:** semua dengan data contoh dan tanpa jaringan luar; Appwrite, CDN, font, dan HP sungguhan belum diuji.

## 22 Des 2026 (5): Detail Observasi UKK, daftar aspek digambar React
`DetailUkk.tsx` lewat `ObservasiReact.detail`; hitungan, PDF, dan Ubah tetap JavaScript. Lint, Vitest 233/233, build, dan pembanding di Chromium (skala 1-4 dan Kompeten/Belum, data tiruan) lolos. Uji di HP menyusul.

## 22 Des 2026 (4): Rekap nilai UKK, kolom Nama Lengkap dikunci
Saat tabel digeser ke kanan, nama siswa tetap terlihat (`css/rapi.css`). Diuji di Chromium 360 px terang dan gelap (`tools/uji-ukk-rekap-kunci-peramban.py`). Data tidak berubah.

## 22 Des 2026 (3): E4 Observasi, baris Rekap nilai UKK digambar React
`RekapUkk.tsx` lewat `ObservasiReact.rekap`; data, hitungan, dan unduhan tetap JavaScript. Lint bersih, Vitest 233/233, build Vite, dan pembanding DOM di Chromium (`tools/uji-ukk-rekap-peramban.py`, data tiruan) lolos. Uji di HP menyusul.

## 22 Des 2026 (2): E5c, kartu tersaring mode dan kunci pertemuan digambar React
`lk2Saring` membaca hasil penyaring dari DOM; React hanya mengganti kartu bila hasilnya sama persis. Bundel lama tetap memakai pengaman `lk2Asli`. Diuji di Chromium dengan bundel esbuild (132 pemeriksaan); tsc, lint, Vitest, dan build Vite belum dijalankan. Setelah push: Actions > Bangun bundel React.

## 22 Des 2026: Hitungan centang K3 langsung berubah
Dilaporkan dari HP: butir dicentang, judul kartu K3 tetap "0 dari 10". Judul hanya dihitung saat halaman digambar. Kini diperbarui pada setiap centang (`js/lkpd-v2.js`). Data dan izin tidak berubah.

## 21 Des 2026 (14): Pemasangan: push ditolak setelah "Bangun bundel React"
Dilaporkan dari HP: `! [rejected] main -> main (fetch first)`, lalu `git pull` berhenti karena cabang bercabang. Sesuai acuan Ruang Vokasi (pemasangan tetap satu perintah dari Termux). Kode aplikasi, data, ID, dan izin tidak berubah.
- **Penyebab:** workflow "Bangun bundel React" menyimpan commit sendiri di `main`, sedangkan `up.sh` memasang zip tanpa mengambil commit itu lebih dahulu. (Disimpulkan dari keluaran Termux dan isi workflow; riwayat di GitHub tidak bisa dibaca dari lingkungan ini.)
- **`up.sh`:** sebelum memasang zip, menyamakan diri dengan GitHub. Hanya berkas hasil build (`index.html`, `service-worker.js`, `js/*-react.js`, `js/pkl-inti.js`) yang boleh ditimpa zip; bila GitHub punya perubahan lain, skrip berhenti sebelum memasang apa pun. Commit yang gagal terkirim sebelumnya kini ikut terkirim.
- **`tools/uji-up.mjs` (baru):** 13 pernyataan pada repo tiruan (tertinggal, bercabang, perubahan lain, sisa pemasangan gagal, commit belum terkirim). `up.sh` lama gagal di kasus pertama dengan galat yang sama seperti di HP.

## 21 Des 2026 (13): E5 LKPD: Analisa dan baris langkah Lembar Kerja digambar React, plus pengaman penyaring tampilan (perbaikan E4)
Sesuai acuan Ruang Vokasi: pembuktian sama dengan HTML lama dahulu, baru dipasang. Tanpa perubahan data, ID, atau izin.
- **Perbaikan E4 (penting):** uji peramban tampilan siswa menemukan bahwa kartu Pemeriksaan hasil E4 melewati penyaring tampilan yang bekerja pada HTML jadi: mode Ujian/Latihan (`lk2ModeFilter`, `lkpPandu`, `lkpMandiri` di `js/lkpd-v2.js` dan `js/lkpd-pandu.js`) menyembunyikan poin kritis, petunjuk, dan angka acuan, dan kunci pertemuan (`js/lkpd-kunci.js`) menambahkan `disabled` pada isian terkunci. Kartu React menggambar ulang tanpa penyaring itu, sehingga angka acuan bisa muncul lagi di Ujian dan isian terkunci bisa diedit. Uji E4 sebelumnya hanya menjalankan tampilan guru tanpa penyaring, jadi tidak melihatnya. Bundel E4 belum seharusnya dibangun dari zip sebelumnya; bila sudah, pasang zip ini.
- **Pengaman umum `lk2Asli` (`js/lkpd-v2.js`):** React hanya menggantikan kartu yang DOM-nya masih sama persis dengan HTML aslinya (HTML asli disimpan di `LK2.h0` saat dibuat). Kartu yang sudah disaring mode atau kunci, atau yang `open`/atributnya sudah berubah, dibiarkan dengan HTML lama. Berlaku untuk Pemeriksaan, Analisa, dan langkah, serta untuk penyaring baru yang mungkin ditambah kelak.
- **`react/src/features/lkpd/Analisa.tsx` (baru):** `Analisa` (kartu Analisa: judul bernomor, pil Belum/Sudah diisi, soal, kolom jawaban `ana<j>`) dan `Langkah` (baris langkah: kotak `step<i>`, judul, saksi guru, menit, poin kritis). Isian tidak dikendalikan (`defaultValue`, `defaultChecked`), jadi draf, hitung nilai, cetak, dan label langkah dari CSS tidak berubah. Dipasang lewat `LkpdReact.ana` dan `LkpdReact.langkah` (`main-lkpd.tsx`).
- **Pemicu di `js/lkpd-v2.js`:** `lk2AnaHtml` dan `lk2StepWadah` membungkus HTML lama dengan `.lk2-ax` dan `.lk2-lx` (tanpa pembungkus saat cetak); data mentah di `LK2.ax` dan `LK2.lx`; `lk2ReactCek` kini memasang ketiga jenis kartu. Dilewati bila bundel belum ada, gagal dimuat, atau bundel lama tanpa `ana`/`langkah`; kartu yang sedang difokus atau sudah diubah siswa tidak digambar ulang.
- **`css/ux.css`:** `.lk2-ax,.lk2-lx` ikut `display:contents`; aturan kartu langkah memakai selektor turunan (`.lk2-sg label.lk-step`) menggantikan anak langsung, supaya pembungkus tidak memutus gaya.
- **Bukti:** `Analisa.test.tsx` (1.500 keadaan Analisa dan 1.500 keadaan langkah dibandingkan dengan `lk2AnaHtml`/`lk2StepWadah` asli, markup sama; 12 dari 12 perubahan sengaja terdeteksi). `tools/uji-lkpd-kerja-peramban.py` (baru, 123 pemeriksaan di Chromium: `index.html` asli, 5 modul LKPD v2, 390 px terang dan 360 px gelap, mode Ujian standar, Ujian terbuka, dan Latihan; DOM React sama dengan tampilan lama; kartu tersaring tetap HTML lama; ketik Analisa, tandai langkah, keterangan "Ditandai, tetapi isian belum lengkap", draf pulih setelah render ulang; bundel terlambat tidak menghapus ketikan; bundel lama; `disabled` tidak ditimpa; tanpa galat JS, tanpa gulir samping). Dengan pengaman dimatikan sementara, 33 pemeriksaan gagal.
- **Dijalankan di lingkungan ini dengan `npm ci` sungguhan:** `npm run lint` bersih, `tsc --noEmit` strict bersih, Vitest 233 dari 233, `npm run build` lolos; `js/lkpd-react.js` sudah dibangun ulang dan ikut di zip, jadi langkah "Hasil build di js/ harus sama" di `pages.yml` tidak gagal dan tidak perlu menjalankan "Bangun bundel React". `rilis.mjs`, `periksa.mjs`, `audit-izin.mjs` bersih; `uji-semua` 136 dari 136, dengan `--peramban` 145 dari 145. Batas waktu uji `*.py` di `tools/uji-semua.mjs` dinaikkan ke 300 detik.
- **Belum:** kartu yang disaring mode Ujian/Latihan atau kunci pertemuan masih HTML lama (React belum menirukan penyaringnya); tampilan siswa asli (gerbang prasyarat) belum dicoba di HP.

## 21 Des 2026 (12): E4 LKPD: kartu Pemeriksaan di Lembar Kerja digambar React (bundel malas, cadangan HTML lama)
Sesuai acuan Ruang Vokasi: pembuktian sama dengan HTML lama dahulu, baru dipasang. Tanpa perubahan data, ID, atau izin.
- `react/src/features/lkpd/Pemeriksaan.tsx` (baru): kartu Pemeriksaan (judul, keterangan Belum/Sudah diisi, nama dan petunjuk, Hasil, Standar, Status, Catatan). Markup, kelas, dan `data-lk-field` sama dengan `lk2CekHtml`, jadi simpan draf, hitung nilai, dan pembaruan keterangan lipatan tetap bekerja. Isian tidak dikendalikan (defaultValue); baris kamera dari `ldRowCam` disisipkan apa adanya.
- `js/lkpd-v2.js`: `lk2CekHtml` membungkus kartu dengan `.lk2-rx` dan menyimpan data mentah di `LK2.rx` (`lk2CekData`); `lk2ReactCek` memasang React per kartu bila bundel `lkpd-react.js` memuat `cek`. Dilewati bila bundel belum ada, gagal dimuat, atau bundel lama. Kartu yang sudah diisi atau sedang difokus tidak digambar ulang, jadi ketikan tidak hilang bila bundel datang terlambat. Cetak tidak berubah (tanpa wadah). `css/ux.css`: `.lk2-rx,.lk2-rxcam{display:contents}`.
- `react/src/app/main-lkpd.tsx`: `LkpdReact.cek`.
- Bukti: `Pemeriksaan.test.tsx` (1.500 keadaan acak dibandingkan dengan `lk2CekHtml` asli; 5 dari 5 perubahan sengaja terdeteksi). Uji peramban memakai bundel sementara di salinan repo: Chromium 390 dan 360 px terang/gelap (React terpasang, ketik, ganti status, keterangan dan label langkah berubah, `lkRead` membaca isian, gambar ulang memulihkan draf), bundel diblokir (HTML lama tetap), bundel terlambat saat siswa mengetik (isian utuh).
- `tools/uji-lkpd-penempatan.mjs` disesuaikan dengan wadah baru. `uji-semua` 136 dari 136, dengan peramban 144 dari 144.
- **Penting:** sumber React berubah, jadi `js/lkpd-react.js` di repo belum sama dengan sumber dan langkah "Hasil build di js/ harus sama" di `pages.yml` gagal sampai bundel dibangun. Setelah push, jalankan Actions > Bangun bundel React > Run workflow, lalu deploy ulang. Selama bundel lama terpasang, Lembar Kerja memakai HTML lama (aman).
- Belum dijalankan di lingkungan ini (npm tidak terjangkau): `tsc --noEmit` strict, ESLint, dan Vitest asli; uji dijalankan lewat esbuild dengan penyesuai Vitest. Belum dicoba di HP.

## 21 Des 2026 (11): Lembar Kerja LKPD: keterangan langkah jujur, Status dan Catatan beda baris, Catatan terbaca semua
Dilaporkan dari HP (guru, LKPD Transmisi Manual). Sesuai acuan Ruang Vokasi; tanpa perubahan data, ID, atau izin.
- **Keterangan langkah:** langkah yang sudah ditandai tetapi pemeriksaan atau analisisnya belum diisi kini bertuliskan "Ditandai, tetapi isian belum lengkap" (merah), bukan "Sudah dikerjakan". Tulisan berganti sendiri saat isian dilengkapi.
- **Baris isian:** Hasil pemeriksaan dan Standar manual tetap sebaris; Status dan Catatan masing-masing satu baris penuh (`css/ux.css`).
- **Catatan:** kolom satu baris diganti kolom beberapa baris yang tinggi mengikuti isi (`js/lkpd-v2.js`, nama isian `note<i>` sama, jadi draf, cetak, dan kunci tidak berubah).
- Diuji di Chromium 390 px terang dan 360 px gelap (tampilan guru): 26 pemeriksaan, tanpa galat JS, tidak meluber; `uji-semua --peramban` lolos. Tampilan siswa memakai CSS sama, tetapi terkunci prasyarat di uji ini. Belum dicoba di HP.

## 21 Des 2026 (10): LKPD: judul lipatan dan keterangan kartu disederhanakan
Perubahan tampilan saja. Langkah: Belum/Sudah dikerjakan. Lipatan: "Pemeriksaan" atau "Analisa" dengan Belum/Sudah diisi (nomor hanya bila lebih dari satu berderet; cetak tetap memakai nama butir). Penanda foto wajib pindah ke isi lipatan. Pilihan Status tidak lagi terpotong.

## 21 Des 2026 (9): LKPD: kalimat dan perintah kerja tidak berulang
Sesuai acuan Ruang Vokasi. Urutan dan jumlah langkah, pemeriksaan, dan analisis tetap, jadi jawaban lama tetap pada tempatnya.
- Diperiksa 5 modul LKPD v2. Kalimat "catat pada Pemeriksaan dan bukti" diganti satu petunjuk di atas langkah; pertanyaan analisis yang mengulang langkah ditulis ulang.
- Status kartu diringkas; pertanyaan analisis tidak tampil dua kali saat dibuka.

## 21 Des 2026 (8): Lembar Kerja LKPD: kartu langkah seringkas kartu Observasi, warna pengganti centang
Sesuai acuan Ruang Vokasi (perubahan tampilan saja; tanpa perubahan data, ID, atau izin).
- Kartu langkah bernomor; kotak centang disembunyikan, ketuk kartu untuk menandai. Merah = belum, hijau = sudah, disertai teks status.
- Pemeriksaan dan analisis menyatu dalam kartu langkahnya. Kartu hijau bila langkah ditandai dan semua isiannya terisi.
- Hanya `css/ux.css` (dan versi cache dari `tools/rilis.mjs`). Cetak tidak berubah.
- Diuji di Chromium 360/390 px, terang dan gelap, tampilan guru (Pratinjau) dan siswa; `uji-semua --peramban` 144 dari 144. Belum dicoba di HP.

## 21 Des 2026 (7): Observasi UKK: nama manual hilang dari daftar, dan tombol enter keyboard
Dilaporkan dari HP (uji kelas X). Tanpa perubahan data atau izin.
- **Tersimpan tetapi tidak tampil:** pada rombel Administrasi Akademik, observasi dengan nama siswa yang diketik manual disaring keluar (tidak punya akun). Kini ikut tampil pada rombel setingkat; catatan lama yang tersembunyi muncul kembali. Bila kelas di formulir berbeda dari rombel yang dipilih, setelah Simpan daftar pindah ke rombel yang memuatnya.
- **Enter di kolom nilai:** pindah ke aspek berikutnya (ke tombol skala bila kolomnya masih terkunci), tidak lagi melompat ke Catatan penguji.
- Diuji di Chromium; perilaku keyboard Android belum bisa diuji di sini.

## 21 Des 2026 (6): E3 Observasi UKK: identitas dan daftar aspek formulir digambar React
Sesuai acuan Ruang Vokasi. Tanpa perubahan data, ID, atau izin.
- `react/src/features/observasi/FormulirUkk.tsx` (baru) menggambar identitas (lembar, siswa, NIS, kelas, tanggal, penguji) dan daftar aspek (skala 1-4, nilai, catatan). Pengisian, validasi, draf otomatis, dan Simpan tetap dikelola JavaScript lama; HTML lama menjadi isi awal dan cadangan.
- `js/observasi-ukk.js`: `obuFormSiswa` (daftar siswa, satu sumber untuk HTML lama dan React), `obuFormData`, `obuReactForm`. Bila bundel datang terlambat saat penguji sedang mengisi, tampilan lama dibiarkan.
- Bukti: `formukk.test.tsx` (1.000 keadaan acak, 18 dari 18 perubahan sengaja terdeteksi); `tools/uji-observasi-ukk-form-peramban.py` (Chromium 360 dan 390 px, terang dan gelap: tangkapan layar sama persis dengan tampilan lama; isi, pindah siswa, muat ulang, Simpan, Ubah).
- Belum: ringkasan, catatan penguji, tanda tangan, bilah Simpan, halaman detail, dan Rekap nilai masih JavaScript. Belum dicoba di HP.

## 21 Des 2026 (5): CI gagal (deploy #835): batas waktu uji daftar Observasi UKK
- Uji 3.000 keadaan di `ukk.test.tsx` berjalan 5,4 detik di runner GitHub, melewati batas bawaan 5 detik. Batas uji itu dinaikkan menjadi 60 detik; isi uji dan kode aplikasi tidak berubah.

## 21 Des 2026 (4): Perbaikan pemasangan: berkas (3) masuk ke folder tbsm/, belum aktif di situs
- Commit `d2f19e2` ("E1 Observasi UKK React") hanya menambah 14 berkas di `tbsm/`, sehingga daftar Observasi UKK React pada (3) belum terpasang walau deploy hijau. Berkas dipindahkan ke akar proyek dan `tbsm/` dihapus. Tanpa perubahan data, ID, atau izin.
- `tools/periksa.mjs` kini gagal bila ada folder `tbsm/` di dalam proyek.

## 21 Des 2026 (3): E2 Observasi UKK: daftar Observasi UKK digambar React (bundel malas, cadangan HTML lama)
Lanjutan E1 Observasi (21 Des (2)) sesuai acuan Ruang Vokasi: pembuktian sama dengan HTML lama dahulu, baru dipasang. Tanpa perubahan data, ID, atau izin. Dikerjakan di atas zip terbaru (sudah memuat (2); deploy #833 dan Bangun bundel React #6 hijau).
- **Dugaan dari (2) diperiksa dahulu, tidak terbukti:** tombol redup peran hanya-lihat pada daftar LKPD dan Akademik versi React. Di Chromium (Kepala Sekolah): daftar kartu LKPD (`#lkpd-daftar`) tidak dipakai peran staf (mereka memakai `lksList`), tombol Akademik memakai `data-akd` yang memang tidak ditandai `kepsek.js`, dan panel Pengaturan LKPD hasil React memberi penanda redup yang sama dengan HTML lama (3 dari 3 sama). Tidak ada kode diubah untuk ini. Catatan: tombol `lkm-save` di panel itu tidak redup, baik di tampilan lama maupun React (sudah begitu sebelumnya; klik tetap ditolak oleh `kepsek.js`).
- **`react/src/features/observasi/inti.ts`:** `modelDaftarUkk` dan `kelasPillUkk` (padanan kartu dan statistik `obuListView`). Beda dengan daftar guru: pencarian hanya pada nama, kelas, penguji (tanpa mapel), kategori dihitung dari skor menurut kriteria yang berlaku (bukan kolom `kategori`), dan ambang Kompeten pada statistik tetap 75.
- **`react/src/features/observasi/DaftarUkk.tsx` (baru):** `StatistikUkk` dan `KartuUkk`; markup, kelas CSS, dan atribut `data-act`/`data-v` sama dengan HTML lama, jadi semua penangan klik (`obu-view`, `obu-pdf`, `obu-edit`, `obu-del`) tetap bekerja tanpa diubah. Teks dari data di-escape React. Dipasang lewat `ObservasiReact.ukk` di `react/src/app/main-observasi.tsx` (bundel `js/observasi-react.js` yang sama dengan daftar guru; tidak ada bundel baru).
- **`js/observasi-ukk.js`:** wadah diberi `id` (`obu-statistik`, `obu-daftar`); `obuReactData()` memberi data mentah dan `obuReactDaftar()` memasang React (timer 0 dari `obuListView`). Daftar sudah disaring rombel di JS; izin ubah memakai `obsBoleh` yang berlaku (peran-ukk.js menggantinya untuk Pengawas); nama lembar dan kriteria dari data lembar di berkas ini. **Aman:** bila bundel belum terdaftar, belum dimuat, gagal dimuat, atau bundel lama (cache offline) tanpa `ukk`, HTML lama tetap dipakai.
- **Perbaikan kecil di daftar guru (E1):** catatan tanpa kelas tampil `Kelas undefined` di React padahal HTML lama `Kelas ` (tidak terjadi pada data asli karena formulir mewajibkan kelas).
- **Bukti:** `ukk.test.tsx` menjalankan `obuListView` lama pada 3.000 keadaan acak (rombel kelas atau rombel Akademik tanpa tingkat, pencarian, peran Admin/Guru/Kepala Sekolah/Pengawas, kriteria diubah, teks berbahaya, catatan tanpa kelas atau tanpa nama, lembar tak dikenal, catatan bukan UKK) dan membandingkan HTML statistik dan kartu huruf demi huruf: 0 berbeda (1.650 keadaan dengan kartu, 976 kosong, 374 tanpa daftar karena rombel belum dipilih); `modelDaftarUkk` juga diuji dengan hitungan tangan. Uji mutasi: 19 perubahan sengaja pada `DaftarUkk.tsx` dan `inti.ts` semuanya terdeteksi (satu sempat lolos, yaitu kelas kosong; generator uji diperbaiki lalu 19 dari 19). `tools/uji-observasi-ukk-peramban.py` (baru, masuk `uji-semua --peramban`) merender `index.html` asli di Chromium 390 px: DOM React sama dengan DOM lama pada Admin, Guru, Kepala Sekolah, Pengawas (termasuk tombol Ubah/Hapus dan penanda redup), aturan peran (Admin 5 kartu dan boleh ubah semua, Guru hanya miliknya, Kepala Sekolah semua Ubah/Hapus redup dan ketukannya ditolak), kategori dari skor, Lihat, Ubah, pencarian, Hapus dengan konfirmasi, tanpa rombel, bundel lama tanpa `ukk`, tanpa gulir samping 360 px, mode gelap: 41 dari 41.
- **Hasil di lingkungan ini (dengan `npm ci` sungguhan):** `npm run lint` bersih, `tsc --noEmit` bersih, Vitest asli 220 dari 220, `npm run build` lolos dan lima bundel lain identik byte demi byte dengan yang ada di repo (hanya `js/observasi-react.js` berubah); `tools/rilis.mjs` dijalankan (hash `observasi-ukk.js`, `observasi-react.js`, cache offline), `periksa.mjs` bersih, `audit-izin.mjs` tanpa temuan baru, `uji-semua` 136 dari 136 dan dengan `--peramban` 143 dari 143.
- **Tidak perlu menjalankan "Bangun bundel React":** bundel hasil build sudah ada di zip.
- **Belum dicoba di HP.** Setelah pasang dan deploy hijau, buka Observasi UKK, pilih rombel, lalu periksa kartu, statistik, pencarian, Lihat, PDF, Ubah, Hapus; dan sebagai Kepala Sekolah tombol Ubah/Hapus harus redup.
- **Belum:** formulir Observasi UKK (`obuFormView`), halaman detail, Rekap nilai UKK, formulir guru/LKPD, detail Observasi guru; rincian per bagian dan Nilai Akhir UKK belum di inti TypeScript.

## 21 Des 2026 (2): E1 Observasi (inti, skema) dan daftar Observasi guru/LKPD Praktik digambar React
Sesuai acuan Ruang Vokasi. Tanpa perubahan data, ID, atau izin.
- **E1:** `react/src/features/observasi/inti.ts` (butir, hitungan 1-4, hitungan LKPD v2, kriteria/skala/nilai awal/rekap UKK, penyaring dan model daftar) dan `skema.ts` (Zod koleksi `observasi`, hanya melaporkan).
- **Daftar:** `Daftar.tsx` mengisi statistik dan kartu lewat bundel malas baru `js/observasi-react.js` (`ObservasiReact.daftar`). HTML lama tetap isi awal dan cadangan. Izin ubah berasal dari `obsBoleh` di JS; `kepsek.js` membuka `lihatTandai` agar tombol redup dipasang ulang sesudah React menggambar.
- **Bukti:** `inti.test.tsx` menjalankan JS lama (termasuk 2.000 keadaan markup daftar), 18 dari 18 mutasi terdeteksi; `tools/uji-observasi-peramban.py` merender `index.html` asli di Chromium 390 px, DOM React sama dengan DOM lama pada Admin, Guru, Kepala Sekolah, Pengawas.
- **Ditemukan saat uji peramban dan diperbaiki sebelum rilis:** React sempat menghitung izin sendiri sehingga Pengawas mendapat tombol Ubah/Hapus untuk catatan orang lain (aturan ada di `peran-ukk.js`).
- **Perbaikan bug lama:** `observasi-ukk.js` mendeklarasikan `obuKet` dua kali; versi PDF menimpa teks skala sehingga formulir Observasi UKK gagal dibuka (`doc.setFont is not a function`). Fungsi PDF diganti nama `obuKetPdf`; dijaga `tools/uji-fungsi-ganda.mjs`.
- **Uji:** tiruan `uji-observasi-ganda.py` dilengkapi; `uji-lkpd-panel.mjs` memakai nama berkas sementara unik (dulu bertabrakan saat paralel).
- **Beda yang disengaja:** hitungan TypeScript hanya menghitung skor bertipe angka (formulir selalu menyimpan angka).
- **Belum:** daftar dan formulir Observasi UKK, formulir guru/LKPD, detail; rincian per bagian dan Nilai Akhir UKK belum di inti. Belum dicoba di HP.

## 21 Des 2026 (1): E3b LKPD: panel Pengaturan LKPD digambar React (bundel malas, cadangan HTML lama)
Lanjutan E3a (20 Des (13)) dan E2b (20 Des (12)), sesuai acuan Ruang Vokasi: pembuktian sama dengan HTML lama dahulu, baru dipasang. Tanpa perubahan data, ID, atau izin. Dikerjakan di atas zip terbaru (sudah memuat E3a dan perubahan (14)).
- **`react/src/features/lkpd/PanelPengaturan.tsx` (baru):** isi `#lkm-panel` (judul, Ringkasan untuk siswa, bagian bernomor Paket dan mode, Aturan Latihan atau Aturan Ujian dan Latihan sebelum Ujian, Jadwal dan kunci pertemuan, Foto bukti per komponen, Terapkan dan simpan, plus status kunci siswa). Markup, kelas CSS, dan atribut `data-act`, `data-v`, `data-lkm`, `data-lkm-foto` sama dengan `lkpLayout`, `lkkPanel`, dan `lkmFotoPanel` lama, jadi semua penangan klik dan ubah di dokumen (`lkpd-mode.js`, `lkpd-pandu.js`, `lkpd-kunci.js`) tetap bekerja tanpa diubah. Isian tidak dikendalikan React (`defaultChecked`, `defaultValue`, tanpa state): draf tetap di `LKM.d` dan dicatat penangan lama persis seperti sekarang. Ringkasan memakai `ringkasanSiswa` dari `pengaturan.ts` (E3a). Teks dari data di-escape React (tanpa HTML mentah). Entri `main-lkpd.tsx` kini memasang `LkpdReact.panel` di samping `LkpdReact.daftar`; tidak ada bundel baru, hanya `js/lkpd-react.js` yang dibangun ulang.
- **Pemicu di `js/lkpd-mode.js`:** `lkmPanel()` menjadwalkan `lkReactPanel()` (timer 0); `lkmPanelReactData()` memberi data mentah (modul, draf `LKM.d` yang sama, KKM, judul kelas, data kunci). **Aman:** bila bundel belum terdaftar, belum dimuat, gagal dimuat, bundel lama tanpa `panel`, atau panel sudah ditutup saat penggambaran berjalan, HTML lama tetap dipakai. `js/lkpd-kunci.js` mendapat `lkkReactData()` (padanan `lkkPanel` berupa data: pilihan "Sampai ...", status kunci per siswa, mode server, pesan).
- **`tools/uji-lkpd-panel.mjs` (baru, masuk `uji-semua` dan job `react` di CI):** A. isi `#lkm-panel` dari `lkmPanel()` lama dibandingkan dengan HTML React pada 2.500 keadaan acak (mode, draf termasuk nilai aneh, modul tanpa atau dengan pertemuan dan kegiatan per kartu, status kunci siswa, mode server, pesan galat, teks berbahaya): 0 berbeda. Urutan atribut dan penulisan atribut boolean dinormalkan (tidak bermakna); selebihnya sama persis. Uji mutasi: 18 perubahan sengaja pada komponen (teks, KKM, pilihan, bawaan, nomor bagian, urutan, `aria-pressed`, `data-v`, dan lain-lain) semuanya terdeteksi. B. pemasangan dan data mentah. C. berkas dan CI. `tools/_dunia-lkpd.mjs` bisa ikut memuat `lkpd-kunci.js`.
- **`tools/uji-lkpd-panel-peramban.py` (baru, jalan dengan `uji-semua --peramban`):** 300 keadaan yang sama di Chromium sungguhan: pohon DOM hasil React dibandingkan dengan HTML lama yang dibaca peramban (tag, atribut, teks, dan keadaan kontrol: `checked`, nilai pilihan, nilai isian jadwal), lalu kotak centang, pilihan, isian jadwal, dan semua tombol terbukti sampai ke pendengar dokumen dengan target, `data-act`, dan `data-v` yang benar. 305 dari 305 lolos.
- **Uji Vitest** `PanelPengaturan.test.tsx` (9), dihitung dengan tangan.
- **Hasil di lingkungan ini (kali ini dengan `npm ci` sungguhan):** `npm run lint` bersih, `tsc --noEmit` bersih, Vitest asli 204 dari 204, `npm run build` lolos dan lima bundel lain identik byte demi byte dengan yang ada di repo (build bisa diulang). `js/lkpd-react.js` dibangun ulang (200 KB menjadi 212 KB) dan `tools/rilis.mjs` dijalankan (hash `lkpd-react.js`, `lkpd-mode.js`, `lkpd-kunci.js`, cache offline), jadi `git diff --exit-code` di CI tidak merah. `uji-semua`: 135 dari 135 lolos.
- **Belum dicoba di HP.** Setelah pasang, buka Kelola LKPD > Pengaturan sebagai guru: panel harus sama dengan sebelumnya; ganti mode, Paket Latihan atau Ujian, centang isian, isi jadwal, lalu Simpan. Ringkasan untuk siswa ikut berubah saat mengisi.
- Berikutnya (usulan): lanjutkan modul lain lewat pola yang sama, yaitu E1 Observasi; sisa LKPD: kunci cetak (`lkpd-format.js`), struktur modul v2, editor.

## 20 Des 2026 (14): LKPD v2: tabel pengukuran dihapus; pemeriksaan, bukti, dan analisis tepat di bawah langkahnya
Tanpa perubahan kunci data siswa (`actual`, `status`, `ana`), ID, atau izin. Dikerjakan di atas zip (13).
- **Tabel F1–F3 LKPD-DDO-ELK-01 dihapus** (`tabel:[]`). Sebelumnya tabel dan kartu Pemeriksaan meminta Standar dan Status dua kali untuk pengukuran yang sama. Kini bacaan, standar, status, dan foto hanya diisi sekali, di kartu Pemeriksaan. Mesin tabel di `js/lkpd-v2.js` tidak dibuang (masih diuji lewat `tools/fixtur-tabel-x06.js`). Akibat: rata-rata tidak lagi dihitung otomatis (siswa menulis sendiri) dan "Tabel %" tidak ada di penilaian ELK-01; nilai pemeriksaan hanya dari Pemeriksaan dan bukti (cabang `tb===null` yang sudah ada). Teks langkah, deskripsi pemeriksaan, rubrik, dan indikator yang menyebut "tabel F1–F3" disesuaikan.
- **Penempatan per langkah.** Field baru `v2.cekL` (langkah untuk tiap pemeriksaan) dan `v2.anaL` (langkah untuk tiap pertanyaan analisis, `null` = tetap di bagian Analisis) diisi di kelima modul v2 (ALT-02, PMT-02, PMT-03, ELK-01, KOM-03). `lk2Peta` membaca keduanya; nilai tidak sah jatuh ke langkah terakhir kegiatan (pemeriksaan) atau ke bagian Analisis (pertanyaan). Tampilan siswa: tiap langkah dibungkus `.lk2-sg`, lalu "Pemeriksaan dan bukti" dan "Analisis" di bawahnya. Heading "Pemeriksaan dan bukti" per kegiatan hilang.
- **Detail guru:** pemeriksaan, foto bukti, dan jawaban analisis tampil di bawah langkahnya; bagian "Pemeriksaan" terpisah sudah hilang sejak (7). Bagian Analisis di akhir hanya memuat pertanyaan umum (mis. perbandingan waktu) dan refleksi.
- **Penyebab perubahan data tidak tampil (penting):** LKPD yang pernah disembunyikan/ditampilkan atau diedit tersimpan utuh (Appwrite `lkpd_modules` dan localStorage) dan menimpa modul bawaan menurut id (`lkRefreshModules`). Pembaruan data di kode tidak pernah sampai ke layar untuk LKPD seperti itu. Kini tiap modul v2 bawaan membawa `v2.rev`; bila rev salinan tersimpan berbeda, `lk2PakaiBawaan` mengambil isi (langkah, pemeriksaan, analisis, soal, rubrik, `v2`) dari bawaan, sedangkan status, aktif, mode, kelas, dan judul salinan tetap. Hasil siswa tidak tersentuh. **Sekali ini**, hasil edit isi pada kelima LKPD v2 lewat Editor kembali ke bawaan. Setelah guru menekan Tampilkan/Sembunyikan atau menyimpan, salinan tersimpan ikut versi baru. Isi bawaan berikutnya yang diubah cukup menaikkan `v2.rev` di berkas data modulnya.
- **Pemeriksaan dan analisis jadi lipatan ringkas** (`lk2CekHtml`, `lk2AnaHtml`; isian dan kunci data tidak berubah). Tertutup: satu baris berisi nama, ringkasan ("Pemeriksaan · 12,6 V · foto wajib") dan penanda keadaan (Belum / Baik / Perlu tindakan / Tidak aman; analisis: Belum / Terisi). Terbuka: deskripsi, foto, lalu isian dua kolom (Hasil | Standar, Status | Catatan). Ringkasan ikut berubah saat mengetik tanpa menggambar ulang; keadaan buka tutup disimpan di `LK2.open` (`ck-<i>`, `an-<i>`) dan terbuka otomatis saat dicetak atau bila syarat kirim belum terpenuhi. Label "Pemeriksaan dan bukti" dan "Analisis" per langkah dihapus karena sudah ada di baris. Kegiatan 1 ELK-01 turun dari sekitar 3.100 px ke sekitar 1.750 px (390 px, satu pemeriksaan terbuka).
- **Penomoran analisis tetap** (1–6) supaya cocok dengan rubrik ("analisis 1 dan 3").
- **Tetap di akhir:** pertanyaan analisis yang menyangkut seluruh kegiatan (ELK-01: 5 dan 6; ALT-02: 1, 4, 6; PMT-03: 3 dan 6; KOM-03: 1 dan 6; PMT-02: 6) dan Refleksi.
- **Uji:** `uji-lkpd-penempatan.mjs` baru (44 uji: semua pemeriksaan dan analisis tepat satu tempat, cekL sekegiatan dengan cekK, tanpa sebutan tabel F, jalur cadangan). `uji-lkpd-nilai.mjs` kini memakai fixture tabel karena tidak ada lagi modul asli bertabel. Dirender di Chromium 390 px (siswa dan detail guru), belum dicoba di HP.

## 20 Des 2026 (13): E3a LKPD: logika panel Pengaturan LKPD (belum dipasang ke layar) dan perbaikan penjaga daftar E2b
Lanjutan E2b (20 Des (12)). Tanpa perubahan data, ID, atau izin.
- **Perbaikan untuk E2b (penting):** `viewLKPD` di `js/lkpd-mode.js` memakai `h.indexOf('<div class="jobs">')` untuk tidak menyisipkan spanduk mode ke halaman daftar. Di E2b wadah kartu diberi `id`, sehingga teks itu tidak lagi cocok dan penjaga itu mati diam-diam. Sekarang mencari `'<div class="jobs"'` (tanpa tanda tutup), dan `tools/uji-lkpd-react.mjs` punya uji regresi (gagal dengan penjaga lama, lolos dengan yang baru). Dampaknya terbatas pada jalur yang jarang (daftar yang lewat pembungkus), tetapi zip E2b sebaiknya tidak dipasang tanpa perbaikan ini.
- **Kenapa panel Pengaturan, dan kenapa dipecah:** E3 LKPD = formulir. Formulir LKPD yang cocok adalah panel Pengaturan guru (`lkmPanel`, `lkpLayout` di `lkpd-pandu.js`, `lkkPanel` di `lkpd-kunci.js`): sebelas penyusun HTML, panel kunci pertemuan yang memuat data dari server, dan ringkasan yang diperbarui lewat `innerHTML` langsung. Menggambarnya ulang dengan React tanpa bisa membangun dan mencobanya di browser terlalu berisiko, jadi sama seperti E2 dipecah: E3a (logika murni, dibuktikan sama) sekarang, E3b (tampilan React) menyusul.
- **`react/src/features/lkpd/pengaturan.ts` (baru):** `pengaturanAwal` (draf saat panel dibuka), `terapkanPaket` (Paket Latihan dan Ujian), `ringkasanSiswa` (ringkasan efek untuk siswa), `kesalahanJadwal`, `terapkanPengaturan` (lkmApply tanpa penyimpanan, penuh atau "terapkan ke semua"), `rencanaSimpan`, `pesanSimpan`, dan perubahan kecil pada draf (`ubahIsian`, `pilihMode`, `kosongkanJadwal`, `ubahFotoWajib`, `fotoWajibSemua`, `fotoWajibKosong`). Fungsi murni, mengembalikan objek baru. Impor hanya tipe.
- **`tools/uji-lkpd-pengaturan.mjs` (baru, 15.578 pernyataan, masuk `uji-semua`):** menjalankan penangan lama sungguhan (pendengar dokumen `lkpd-mode.js` dan `lkpd-pandu.js` direkam, dipicu dengan kejadian tiruan) dan `lkmApply`, `lkmSave`, `lkpRingkas` asli pada ribuan keadaan acak, lalu membandingkan hasilnya (`LKM.d`, modul yang disimpan beserta urutannya, pesan toast, penolakan jadwal) dengan fungsi TypeScript. Liputan: 583 simpan berhasil (189 ke banyak LKPD), 217 ditolak karena jadwal. Uji mutasi: 12 perubahan sengaja pada `pengaturan.ts` semuanya terdeteksi. `tools/_dunia-lkpd.mjs` kini merekam pendengar dokumen dan mendefinisikan fungsi yang kurang di awal, supaya berkas lama dimuat tepat sekali.
- **Uji Vitest** `pengaturan.test.ts` (14), dihitung dengan tangan.
- **Hasil di lingkungan ini:** `uji-semua` lolos semua; `tsc --strict --noUnusedLocals` bersih; Vitest lewat shim sederhana (bukan Vitest asli). ESLint, `npm run build`, dan Vitest asli belum dijalankan; CI yang menjalankannya. Belum dicoba di HP.
- Kode lama belum membaca `pengaturan.ts`; ia hanya dijaga olehnya lewat uji.
- Berikutnya (usulan): E3b (panel Pengaturan digambar React, markup dibandingkan dengan `lkpLayout`) setelah bundel E2b terbukti jalan di HP, atau E1 Observasi.

## 20 Des 2026 (12): E2b LKPD: kartu daftar LKPD digambar React (bundel malas, cadangan HTML lama)
Lanjutan E2a (20 Des (11)). Kartu LKPD per kelas digambar React-TS bila bundelnya tersedia; selama belum, tampilan lama yang dipakai persis seperti sekarang. Pola sama dengan Akademik (E2): HTML lama menjadi isi awal dan cadangan, React menimpa satu wadah. Tanpa perubahan data, ID, atau izin.
- **`js/lkpd-mode.js`:** wadah kartu diberi `id="lkpd-daftar"`; sesudah `lkListView()` dikembalikan, `lkReactDaftar()` (timer 0) memuat `js/lkpd-react.js` lewat `muatMalas` lalu memanggil `window.LkpdReact.daftar(el, lkmReactData())`. Data mentah dari `lkmReactData()`: guru atau siswa, modul kelas, kiriman (sudah disaring sekolah), KKM, waktu, peta Elemen CP, tanda Ekspor dan Analisis. **Aman sebelum bundel ada:** bila `js/lkpd-react.js` belum terdaftar di JSON `muat-malas` (index.html), tidak ada unduhan dan tidak ada yang digambar ulang; gagal dimuat juga membiarkan tampilan lama.
- **`react/src/features/lkpd/DaftarKartu.tsx` (baru):** komponen kartu; markup, kelas CSS, dan atribut `data-act`, `data-v`, `data-lkio` sama dengan HTML lama, jadi penangan klik dokumen (`lkpd-kelas.js`, `lkpd-mode.js`, `lkpd-io.js`, `lkpd-analisis.js`) tetap bekerja tanpa diubah. Teks dari data selalu di-escape React (tanpa `dangerouslySetInnerHTML`). Entri `react/src/app/main-lkpd.tsx` (global `LkpdReact`), konfigurasi `react/vite.lkpd.config.ts` (bundel keenam, keluaran `js/lkpd-react.js`), dan `npm run build` ikut membangunnya. `daftar.ts` mendapat `daftarKartu` dan `teksKosong`.
- **`tools/uji-lkpd-react.mjs` (baru, masuk `uji-semua`):** A. isi wadah `.jobs` dari `lkListView()` lama (dengan pembungkus `lkpd-analisis.js` dan `lkpd-io.js`) dibandingkan dengan HTML React (`renderToStaticMarkup`) pada 1.500 keadaan acak guru dan siswa: 0 berbeda; uji mutasi (7 perubahan sengaja pada komponen) semuanya terdeteksi. B. pemasangan: belum terdaftar, terdaftar, gagal muat, sudah dimuat, tanpa wadah, tanpa pemuat, dan bentuk data yang dikirim. C. berkas, build, dan CI. Bagian A butuh `react`, `react-dom`, dan `esbuild` (ada di job `react` CI setelah `npm ci`; di job `build` dilewati dengan pemberitahuan). `tools/_dunia-lkpd.mjs` (baru) memuat dunia lama bersama dengan `uji-lkpd-daftar.mjs`.
- **Uji Vitest** `DaftarKartu.test.tsx` (8) dengan React asli lewat `renderToStaticMarkup`.
- **CI:** `pages.yml` menjalankan uji markup di job `react` dan ikut membandingkan hasil build `js/lkpd-react.js`. Workflow baru **`bangun-bundel.yml`** (manual, Actions > Bangun bundel React > Run workflow): `npm ci && npm run build`, mendaftarkan `js/lkpd-react.js` di JSON `muat-malas` bila berkasnya ada, menjalankan `tools/rilis.mjs`, menyimpan hasil ke `main`, lalu menjalankan Deploy ke GitHub Pages. Perlu karena bundel hasil build ikut disimpan di repo dan HP tidak punya npm. Langkah pendaftaran dan stempel versi diuji pada salinan repo dengan bundel tiruan (132 dari 132 uji lolos pada keadaan itu).
- **Yang belum dibuktikan di lingkungan ini:** `npm ci`, ESLint, `tsc` proyek penuh (dengan `@types/react` asli), `vite build`, dan Vitest asli tidak bisa dijalankan (tanpa `node_modules` dan jaringan). Yang dijalankan: markup React asli dibandingkan dengan HTML lama, uji komponen lewat shim, `tsc --strict --noUnusedLocals` untuk berkas `.ts`, dan `tsc` untuk berkas `.tsx` dengan deklarasi React tiruan. Bundel `js/lkpd-react.js` belum ada; ia dihasilkan oleh `bangun-bundel.yml`. Cache offline berganti sendiri lewat `tools/rilis.mjs` di CI (`js/lkpd-mode.js` berubah).
- **Belum dicoba di HP.** Urutan pasang: (1) pasang zip dan push; deploy memakai tampilan lama. (2) Jalankan "Bangun bundel React"; ia menyimpan commit ke `main`, jadi di Termux jalankan `git pull` sebelum push berikutnya. (3) Setelah deploy hijau, buka daftar LKPD sebagai guru dan siswa dan bandingkan dengan sebelumnya.
- Berikutnya (usulan): E1 Observasi dengan pola yang sama, atau E3 LKPD (formulir).

## 20 Des 2026 (11): E2a LKPD: model daftar LKPD per kelas (belum dipasang ke layar)
Lanjutan E1b (20 Des (10)) sesuai acuan Ruang Vokasi: pembuktian sama dengan JS lama dahulu, layar belakangan. Tanpa perubahan perilaku, data, ID, atau izin; tidak ada berkas yang dimuat aplikasi yang berubah (cache tetap `tbsm-v2612200749`).
- **Mengapa E2 dipecah:** tampilan React (E2b) butuh bundel baru `js/lkpd-react.js` yang harus dibangun dengan `npm ci && npm run build` (CI memeriksa hasilnya lewat `git diff --exit-code`). Lingkungan ini tidak punya `node_modules` dan jaringan, jadi E2b menunggu build bisa dijalankan. Model data daftar, yang sama dengan JS lama, bisa dibuktikan sepenuhnya sekarang.
- **`react/src/features/lkpd/daftar.ts` (baru):** padanan murni `lkListView` (`js/lkpd-mode.js`) beserta `lkmCfgBase`, `lkmCfg`, `lkmLock`, `lkmModeOf`, `lkmWaktuLabel`, `lkpGate`, `lkpCardExtra`, `lkpStaffTag`, `lkcModules`, `lkcRecs`, `lkElGroup`, `lkHasK`, `lkNilai`. Hasilnya model data (judul, penanda, status, kunci jadwal, tombol, Elemen CP), bukan HTML: `kartuLkpd`, `halamanDaftar`, `gerbangTahap`, `konfigBerlaku`, `kunciJadwal`, `modulKelas`, `urutkanElemen`. Mencakup tombol Ekspor (`lkpd-io.js`) dan Analisis (`lkpd-analisis.js`) per kartu lewat opsi, dengan urutan seperti hasil pembungkus lama. Waktu sekarang, KKM, kiriman, dan data Elemen CP lewat argumen. Tanpa impor.
- **`tools/uji-lkpd-daftar.mjs` (baru, 13.168 pernyataan, masuk `uji-semua`):** memuat `lkpd-mode.js`, `lkpd-kelas.js`, `lkpd-pandu.js`, `lkpd-elemen.js`, dan data Akademik asli, lalu membandingkan HTML asli dari `lkListView()` huruf demi huruf dengan HTML yang dibangun dari model pada 1.500 keadaan acak (guru dan siswa, kelas, KKM, jadwal, mode, bertahap, jatah kesempatan, kiriman rusak). Pembangun HTML-nya hanya ada di berkas uji. Liputan dicatat (kartu, Elemen CP, SKKNI, Tahap 1 dan 2, Remedial, Kompeten, Menunggu guru, jadwal terkunci, Lihat materi, daftar kosong). Fungsi pendukung dibandingkan langsung, termasuk kasus tangan gerbang tahap (waktu sama, remedial, jatah habis) dan batas jadwal tepat pada detik buka dan tutup. Uji mutasi: 11 perubahan sengaja pada `daftar.ts` (jatah kesempatan, KKM bawaan, jadwal, urutan, teks, kasus tepi gerbang) semuanya terdeteksi.
- **Uji Vitest** `daftar.test.ts` (21), dihitung dengan tangan.
- **Hasil di lingkungan ini:** `tsc --strict` bersih untuk `daftar.ts` dan `daftar.test.ts`; Vitest dijalankan lewat shim sederhana (21 lulus), bukan Vitest sungguhan. ESLint, `npm run build`, dan Vitest asli belum dijalankan; CI yang menjalankannya.
- **Yang tersisa di LKPD:** E2b (tampilan React daftar + bundel, perlu build), kunci cetak, struktur modul v2, formulir (E3). Kode lama belum membaca `daftar.ts`; ia hanya dijaga olehnya lewat uji.
- Berikutnya (usulan): E1 Observasi dengan pola yang sama (inti murni dan uji perbandingan), atau E2b begitu build bisa dijalankan.

## 20 Des 2026 (10): E1b LKPD: inti nilai dan gerbang LKPD v2 (belum dipasang ke layar)
Sesuai acuan Ruang Vokasi (migrasi bertahap, uji perbandingan dengan JS lama), lanjutan E1 LKPD (20 Des (9)). Tanpa perubahan perilaku, data, ID, atau izin; tidak ada berkas yang dimuat aplikasi yang berubah (cache tetap `tbsm-v2612200749`).
- **`react/src/features/lkpd/nilai.ts` (baru):** padanan murni logika nilai di `js/lkpd-v2.js`, `js/lkpd-soal.js`, dan `js/lkpd-v2-soal.js`: penilai soal (`tipeSoal`, `terjawab`, `poin`, `vonis` untuk PG, kompleks, kategori, dan isian angka), `bilangan`, `format`, `hitungTabel` (rata-rata dikurangi nol alat, selisih), `hasilOtomatis`, `persenTabel`, `barisOk`, gerbang prasyarat (`hitungGerbang`, KKM tidak pernah di bawah 75), `praktikTerverifikasi` (langkah bersaksi dan APD hanya dihitung bila diverifikasi guru), `statusSiswa` (Evaluasi terbuka), `skorLkpd`, `jumlahAnalisis`, dan `nilaiEvaluasi`. Modul, jawaban, KKM sekolah, dan daftar kiriman lewat argumen, bukan `S`, `LK`, atau global lain. Tanpa impor (seperti `inti.ts` fitur lain).
- **`tools/uji-lkpd-nilai.mjs` (baru, 59.727 pernyataan, masuk `uji-semua`):** memuat `lkpd-v2.js`, `lkpd-soal.js`, `lkpd-v2-soal.js`, dan `lkRowOk` asli dengan 5 modul LKPD v2 asli, lalu membandingkan kedua sisi pada 2.000 draf acak (benih tetap; termasuk isian rusak: teks, null, tipe salah), 12 nilai KKM sekolah, 600 daftar kiriman untuk status siswa, 300 kiriman Evaluasi (memanggil `lk2KirimEvaluasi` lama dan membaca nilai yang benar-benar tercatat), dan 65 soal asli ditambah soal sintetis (17.520 perbandingan soal). Uji mutasi: lima perubahan sengaja pada `nilai.ts` (KKM 75 menjadi 70, bobot analisis, ambang 15 huruf, pembagi gerbang, nol alat sekali) semuanya terdeteksi.
- **Satu keanehan lama dipertahankan agar sama persis:** `dec` bernilai `null` pada `format` dan `hitungTabel` dibaca 0 (perilaku `null >= 0` di JavaScript lama). Data modul asli selalu angka, jadi tidak berdampak, tetapi kalau kelak diubah harus disengaja.
- **Uji Vitest** `nilai.test.ts` (22), dihitung dengan tangan, tidak bergantung pada kode lama.
- **Hasil di lingkungan ini:** `uji-semua` 130 dari 130 lolos; `tsc --strict` bersih untuk `nilai.ts` dan `nilai.test.ts`; Vitest dijalankan lewat shim sederhana (22 lulus), bukan Vitest sungguhan. ESLint, `npm run build`, dan Vitest asli belum dijalankan (tanpa `node_modules` proyek); CI yang menjalankannya.
- **Yang belum di LKPD:** kunci cetak (`lkpd-format.js`, pembangun HTML cetak), struktur modul v2 (`lkpd-v2-struktur.js`), lalu daftar dan formulir (E2, E3). Kode lama belum membaca `nilai.ts`; ia hanya dijaga olehnya lewat uji.
- Berikutnya (usulan): E2 LKPD (daftar LKPD lewat bundel malas, memakai `kode.ts`, `skema.ts`, dan `nilai.ts`), baru sesudahnya Observasi.

## 20 Des 2026 (9): E1 LKPD: inti kode LKPD dan skema Zod koleksi LKPD (belum dipasang ke layar)
Sesuai acuan Ruang Vokasi (migrasi bertahap, uji perbandingan dengan JS lama), lanjutan Persiapan LKPD (19 Des (13)). Tanpa perubahan perilaku, data, ID, atau izin; tidak ada berkas yang dimuat aplikasi yang berubah (cache tetap `tbsm-v2612200749`).
- **`react/src/features/lkpd/kode.ts` (baru):** padanan murni `js/lkpd-kode.js`: `kodeUrai`, `kodeBaru`, `kodeLama`, `kodeSama`, `namaProdi`, `daftarProdi`, `namaCp`, `daftarCp`, `kodeBerikut`, `normalisasiKode`. Data (peta alias, modul bawaan, modul berlaku, nama prodi dan CP) lewat argumen `Konteks`, bukan global. Tanpa impor.
- **`tools/uji-lkpd-inti.mjs` (baru, 501 pernyataan, masuk `uji-semua`):** memuat `js/lkpd-kode.js` lama dengan data asli (54 alias, 5 modul LKPD v2, 4 prodi, semua CP) dan membandingkan hasil kedua sisi untuk 117 id plus nilai bukan teks (null, 0, 12, true), semua prodi dan CP, `kodeBerikut` tiap prodi-CP (termasuk nomor 09 menjadi 10 dan nomor bukan angka), alias yang hanya ada pada modul, data kosong, dan normalisasi data lama di tiga koleksi. Hasil: sama semua.
- **`react/src/features/lkpd/skema.ts` (baru):** Zod (`zod/v4-mini`, `jitless`, pola sama dengan Akademik) untuk dokumen `lkpd`, `lkpd_modules`, `lkpd_bukti` menurut atribut `appwrite.json` (batas ukuran, nilai bulat 0 sampai 100, durasi 1 sampai 600, `payload` harus objek JSON, atribut opsional boleh `null`). `periksaLkpd(koleksi, daftar)` hanya melaporkan kolom yang salah per dokumen; data tidak diubah, dokumen bukan objek tidak melempar galat. Belum dipakai di layar.
- **Uji Vitest** `kode.test.ts` (7) dan `skema.test.ts` (7).
- **Hasil di lingkungan ini:** `uji-semua` lulus semua; `tsc --strict` bersih untuk keempat berkas (dengan Zod 3.25.76 yang sama dengan proyek); uji Vitest dijalankan lewat shim sederhana dengan Zod asli (14 lulus), bukan Vitest sungguhan. ESLint, `npm run build`, dan Vitest asli belum dijalankan (tanpa `node_modules` proyek); CI yang menjalankannya.
- **Yang belum di E1:** hanya kode LKPD dan skema. Belum dipindah: logika nilai dan gerbang (`lk2KkmGerbang`, `lk2KkmEvaluasi` di `js/lkpd-v2.js`, 60 KB), kunci jawaban cetak (`js/lkpd-format.js`), dan struktur modul v2 (`js/lkpd-v2-struktur.js`). `lkpd-format.js` ternyata sebagian besar pembangun HTML cetak dan fungsinya tersembunyi di dalam IIFE, sehingga bukan kandidat inti murni pertama seperti yang diperkirakan blueprint.
- Berikutnya: E1b inti nilai LKPD v2 (selesai, lihat 20 Des (10)); lalu E2 (daftar LKPD lewat bundel malas).

## 20 Des 2026 (8): Peran bertipe (React-TS), matriks hak akses semua peran, dan perbaikan Sinkron label login
Sesuai acuan Ruang Vokasi (J: RBAC, "Typed role dan permissions"; Phase 1 peta hak akses). Tanpa perubahan ID, data, atau izin koleksi.
- **`react/src/types/peran.ts` (baru):** satu daftar bertipe untuk 9 peran (admin, kepsek, pengawassek, guru, hubin, pengujiin, penguji, proktor, siswa): label, izin aplikasi, urutan, hanya-lihat, staf, dan label Appwrite yang dibutuhkan; fungsi `uraiPeran`, `labelPeran`, `bisa`, `labelServerUntuk`. Tanpa impor dan tanpa enum. Uji Vitest `peran.test.ts`.
- **`tools/uji-peran-registri.mjs` (baru, 89 pernyataan, masuk `uji-semua`):** memuat core.js, kepsek.js, pengawas.js, peran-ukk.js, peran-hubin.js lalu membandingkan PERAN, PERM, URUT, `can`, `isStaff`, `isLihat`, `roleList`, dan `peranLabel` dengan daftar bertipe (9 peran, 14 kombinasi peran), serta pemetaan label di `label-proktor.js`. Node 22 membaca `.ts` langsung (type stripping).
- **Celah nyata ditemukan dan diperbaiki (`js/label-proktor.js`):** `peranKelola` hanya menghitung `hubin` sebagai `guru`. Untuk akun yang hanya berperan Kepala Sekolah, Pengawas Sekolah, atau penguji (eksternal/internal), hasilnya daftar kosong, sehingga aksi `setlabel` (Sinkron label login dan simpan akun) mencabut label `guru` yang dipasang manual dan akun itu kehilangan izin baca koleksi. Uji gagal 6 pernyataan sebelum perbaikan, lulus sesudahnya. Server tidak berubah. Efek samping yang benar: akun-akun itu kini juga mendapat label sekolah (medina/darulfatwa) lewat jalur `guru`.
- **Hak akses semua peran:** `uji-hak-akses.mjs --matriks-peran` mencetak tabel izin aplikasi dan akses koleksi per peran; bagian 5 baru (7 pernyataan). `docs-HAK-AKSES.md` memuat tabelnya dan mencatat dua hal yang sebelumnya tidak tertulis: peran Hanya-lihat dibatasi aplikasi saja (akses server sama dengan Guru), dan proktor di koleksi sama dengan Siswa (docs-PENGAWAS menyebut "tidak punya izin baca koleksi apa pun", itu tidak tepat untuk `pkl`, `pkl_tugas`, `soal_sesi`).
- **Yang belum:** kode lama belum membaca `peran.ts` (dijaga olehnya lewat uji); belum dicoba di HP. Setelah dipasang, coba Menu Akun > Sinkron label login dengan akun Kepala Sekolah/penguji, lalu pastikan akun itu masih bisa membuka Rekap nilai/Observasi UKK. Vitest, lint, dan build React tidak bisa dijalankan di lingkungan ini (tanpa `node_modules`); CI yang menjalankannya.

## 20 Des 2026 (7): Detail LKPD v2: waktu dan tabel pengukuran masuk ke tiap kegiatan, tidak lagi bagian terpisah
Tanpa perubahan data tersimpan, ID, nilai, atau izin. Pekerjaan ini mengulang perubahan yang belum sampai ke zip sebelumnya.
- **Waktu per kegiatan dihapus sebagai bagian.** Waktu kini di kepala tiap kegiatan pada Langkah kerja: "Kegiatan 1 · Jangka sorong", lalu "25 dari 35 menit" atau "Waktu belum diisi · target 35 menit". Penanda "Melebihi target" hanya muncul bila waktu lewat target. Status "Sesuai" dihapus karena menyesatkan (1 menit dari target 35 tampil Sesuai). Kartu tanpa kegiatan yang waktunya terisi tampil sebagai satu baris "Pertemuan n". Total waktu ada di ringkasan bagian; catatan "tidak masuk nilai" tampil sekali.
- **Tabel pengukuran tidak dihapus, dipindah.** Bacaan per ulangan tetap terlihat guru karena nilai "Tabel %" dan isian otomatis Hasil pemeriksaan bergantung padanya; menghapus tampilannya akan menyisakan angka tanpa bukti. Tabel kini di dalam kegiatannya, sama dengan urutan di Lembar Kerja siswa (`lk2TabelDetail`).
- **Lencana K1, K2 di tiap langkah dihapus** (sudah ada di kepala kegiatan). `lk2WaktuKartu` diganti `lk2WaktuInfo`; gaya `.lk2-wk` diganti `.lk2-kg` dan `.lk2-wkt` di `css/ux.css`.
- **Hasil pemeriksaan dan foto bukti juga masuk ke kegiatannya** (`lk2CekDetail`, dipetakan lewat `V.cekK`), jadi urutan di detail sama dengan alur siswa: langkah, tabel, pemeriksaan, waktu. Tiap komponen: nama, status, foto, lalu hanya isian yang terisi (belum diperiksa = satu baris, tanpa empat baris "-"). Ringkasan bagian memuat "diperiksa a/b".
- **Susunan detail:** 1 Prasyarat masuk, 2 Daftar APD, 3 Langkah kerja (berisi semua kegiatan), 4 Latihan membaca skala, 5 Analisis dan refleksi.
- **Sengaja tidak diubah:** catatan "Alokasi praktik X dari total Y menit" di kartu siswa (dikunci uji; beda isi dengan lencana Target) dan daftar langkah di Rencana pertemuan (tab Materi), yang berfungsi sebagai pratinjau.
- **Uji:** `uji-lkpd-v2.mjs` 290 lulus (4 pernyataan disesuaikan, 1 baru untuk waktu terisi dan Melebihi). `uji-semua` 127 dari 127; `periksa` bersih. Tidak dirender di Chromium (tidak tersedia di lingkungan ini) dan belum dicoba di HP.

## 20 Des 2026 (6): Detail LKPD v2: info praktik ringkas, nama bagian tidak mirip, nama kegiatan di tabel waktu; kalimat berulang antarmodul disatukan
Sesuai acuan Ruang Vokasi. Tanpa perubahan data tersimpan, ID, nilai, atau izin.
- **Identitas dihapus sebagai blok.** Sekolah, Nama siswa, dan Kelas sudah ada di judul kartu. Yang tersisa satu baris info praktik (`lk2-info`): Tanggal praktik, Kelompok, Guru/instruktur, Alat ukur, hanya yang terisi. Teks "Belum diisi" tidak lagi tampil; bila semuanya kosong, blok tidak muncul.
- **Nama bagian tidak mirip:** "Data hasil pengukuran" menjadi "Tabel pengukuran"; "Hasil pemeriksaan dan foto bukti" tetap. Nomor tetap otomatis.
- **Waktu pengerjaan:** tiap baris menyebut nama kegiatan di bawah nomornya (mis. Kegiatan 1 / Jangka sorong), diambil dari `V.kegiatan`. Total dan status tidak berubah.
- **Kalimat berulang disatukan** (`var LK2_UMUM` di awal `js/lkpd-v2-x06.js`, berkas modul yang dimuat paling awal): 18 kalimat yang sama di 3 sampai 5 modul (butir APD, pertanyaan refleksi, rubrik Observasi, kalimat penutup acuan waktu) kini disimpan satu kali; 80 pemakaian diganti rujukan. Isi tiap modul identik: `LKPD_EXTRA_MODULES` sebelum dan sesudah dibandingkan sebagai JSON, hasilnya sama persis. Urutan butir dan indeks tidak berubah. Kalimat yang sama di hanya dua modul (xi17 dan xi18) sengaja belum disatukan.
- **Uji:** `uji-lkpd-v2.mjs` 289 lulus (+2 penjaga: tidak ada kalimat 40+ huruf di 3 modul atau lebih di luar `LK2_UMUM`, dan `LK2_UMUM` didefinisikan sebelum data; penjaga dicoba dengan kalimat ganda sementara dan terbukti gagal). `uji-semua` 127 dari 127; `periksa` bersih; `audit-izin` 0 temuan baru; `rilis.mjs` dijalankan. Dirender di Chromium 390 px (siswa dan guru), tanpa galat dan tanpa gulir mendatar. Belum dicoba di HP.

## 20 Des 2026 (5): Skema detail LKPD v2 dirapikan: berurutan, tanpa pengulangan
Pemeriksaan menyeluruh layar hasil LKPD (siswa dan guru). Tanpa perubahan data, ID koleksi, atau nilai.
- **Bug nyata:** dua bagian memakai id lipatan yang sama (`da`: "Daftar APD" dan "Analisis dan refleksi"), sehingga membuka satu ikut membuka yang lain dan keadaan buka tersimpan bersama. Analisis kini ber-id `an` (untuk guru tetap terbuka bawaan). Diuji: membuka Daftar APD tidak membuka Analisis.
- **Urutan bernomor:** bagian detail kini 1 Prasyarat masuk, 2 Daftar APD, 3 Langkah kerja, 4 Data hasil pengukuran, 5 Hasil pemeriksaan dan foto bukti, 6 Waktu per kegiatan, 7 Latihan membaca skala, 8 Analisis dan refleksi; lalu Verifikasi praktik oleh guru dan Nilai akhir dari guru. Nomor dihitung otomatis (bagian Data hasil pengukuran dilewati bila modul tidak punya tabel).
- **Tidak berulang:** Identitas tidak lagi mengulang Nama siswa dan Kelas (sudah di judul kartu); "Tanggal" menjadi "Tanggal praktik" (beda dengan tanggal kirim di judul). Detail Evaluasi sama. Judul "Foto bukti praktik" yang kosong dihapus karena foto per item sudah di bagian 5. Dua kartu guru dibedakan jelas: "Verifikasi praktik oleh guru" (nilai analisis dan saksi) dan "Nilai akhir dari guru" (nilai koreksi dan umpan balik). Kotak "Waktu" di ringkasan diganti "Lama dikerjakan" agar tidak tertukar dengan "Waktu per kegiatan".
- **Uji baru** di `tools/uji-lkpd-v2.mjs` (3 pernyataan): id lipatan unik, nomor berurutan, Identitas tanpa nama dan kelas. `uji-semua` 127 dari 127; `periksa` dan `audit-izin` bersih; `rilis.mjs` dijalankan. Dirender di Chromium 390 px sebagai siswa tanpa galat konsol. Belum dicoba di HP.
- **Tidak diubah (sengaja):** teks soal K3 dan refleksi yang sama di beberapa modul (9 kalimat dipakai 3 sampai 5 modul); ini bawaan yang dikunci uji, penyatuannya perlu rencana tersendiri.

## 20 Des 2026 (4): Waktu per kegiatan di detail LKPD v2 dibuat tabel ringkas
- **Sebelumnya:** satu kalimat panjang "K1: 1 / 35 menit · K2: - / 34 menit …" (singkatan tidak jelas, tanpa total dan status).
- **Kini** (`lk2WaktuKartu` di `js/lkpd-v2.js`, gaya `.lk2-wk` di `css/ux.css`): judul "Waktu pengerjaan", tabel 4 kolom (Kegiatan, Target, Aktual, Status) dengan baris Total dan catatan "Satuan menit. Diisi siswa; hanya catatan, tidak masuk nilai." Status: Kosong (abu-abu), Sesuai (hijau, aktual sampai target), Melebihi (kuning, aktual di atas target). Data dan nilai tidak berubah.
- Uji `uji-lkpd-v2.mjs` disesuaikan dengan format baru. `uji-semua` 127 dari 127; `periksa` dan `audit-izin` bersih. Dirender di Chromium 390 px, tanpa galat konsol. Belum dicoba di HP.

## 20 Des 2026 (3): Perbaikan layar hasil LKPD siswa (dari 4 tangkapan layar HP, Siswa XdF)
Sesuai acuan Ruang Vokasi. Tanpa perubahan data, ID, atau izin.
- **Tombol Ke atas** (`js/ux.js`): kini muncul hanya saat menggulir ke atas (dan sudah lewat 900 px), sehingga tidak menutupi teks atau kartu footer saat membaca. Diperiksa di Chromium 390 px: tersembunyi saat menggulir turun, muncul saat naik.
- **Kartu ganda** (`js/lkpd.js`): untuk siswa pada LKPD v2, kartu "Penilaian guru" yang belum diverifikasi tidak lagi ditampilkan (isinya sama dengan "Penilaian praktik oleh guru"). Untuk LKPD non-v2, siswa melihat kalimat singkat "Menunggu penilaian guru"; guru tetap melihat form koreksi.
- **Teks untuk staf** ("perlu diperiksa guru sebelum dipakai sebagai nilai rapor") tidak lagi tampil ke siswa; diganti catatan "Nilai otomatis di atas masih perkiraan awal" di kartu penilaian praktik.
- **Tanggal** (`js/lkpd-v2.js`, `js/lkpd.js`): 2026-12-20 tampil 20/12/2026, sama dengan format stempel waktu kartu. Nilai tersimpan tetap ISO.
- **Waktu**: label kartu menjadi "Waktu (mnt:dtk)".
- **Isian kosong**: kolom Kelompok, Guru/instruktur, dan Alat ukur di formulir siswa diberi contoh isian (placeholder). Kolom tetap opsional; tidak ada pemblokiran kirim.
- **Hasil:** `uji-semua` 127 dari 127; `periksa` dan `audit-izin` bersih; `tools/rilis.mjs` dijalankan. Dirender di Chromium headless: tanggal 20/12/2026, tidak ada kartu ganda, tidak ada galat konsol. Belum dicoba di HP.

## 20 Des 2026 (2): Perbaikan UI LKPD sisi siswa dan guru (hasil pemeriksaan di Chromium: 320, 360, 390, 1280 px; terang dan gelap)
- **Kontras mode gelap:** `--surface-2` belum terdefinisi, sehingga chip progres (`.lk-prog`: Prasyarat, K3, Langkah, Periksa, Soal) berlatar terang dengan teks abu-abu (sekitar 2:1). Kini `--surface-2` didefinisikan untuk terang dan gelap (`css/ux.css`). Label chip tidak lagi terpotong (wadah flex-wrap, bukan 4 kolom bertitik-titik).
- **Area ketuk 44 px:** tombol di layar LKPD (Mulai latihan, Kelola LKPD, Sembunyikan, + LKPD baru, Rekap, Ambil foto, Periksa jawaban, Simpan/Kirim/Cetak) dan pil tab Materi/Lembar Kerja diberi `min-height:44px` (`body:has(...) main :is(.btn,.chips button)`, `.lk-ov button`).
- **Elemen melayang di HP (<=700 px):** header tidak lagi sticky pada layar yang memiliki bilah aksi LKPD (hemat sekitar 105 px); tombol Ke atas dinaikkan di atas pil tab dan bilah aksi sehingga tidak menimpa tombol Cetak.
- **Teks kecil:** angka skala gambar jangka sorong/mikrometer/dial 8,5 px menjadi 9,5 px (`js/lkpd-skala-gambar.js`); lencana "saksi guru" 12 px.
- **Bahasa dan konsistensi:** judul kartu "Kegiatan 1 jangka Sorong" menjadi "jangka sorong" (`lkpd-v2-x06.js`, uji disesuaikan); kolom Tanggal memakai `type=date` (nilai tersimpan tetap ISO); kalimat pengantar daftar LKPD siswa tanpa istilah "label".
- **Belum diubah:** pil "Tahap 1: Latihan 0/1" (teksnya dikunci uji; dijelaskan di banner mode) dan kartu Kode SKKNI.
- **Hasil:** `uji-semua` 127 dari 127.

## 20 Des 2026 (1): Perbaikan tampilan kartu detail LKPD staf (teks menyatu), dari tangkapan layar HP
Temuan dari tiga tangkapan layar uji di HP (guru: Rekap pengumpulan; admin: kartu LKPD dan detail pengumpulan).
- **Gejala:** pada kartu detail LKPD (admin dan guru), baris ringkas menyatu: "...dan kopling36 JP · 9 pertemuanUjian" (unit, jam pelajaran, dan jenis tampil tanpa jarak).
- **Penyebab:** `js/lkpd-staff.js` (baris 93) memakai `<div class="meta">` berisi tiga `<span>`, tetapi gaya `.meta` di `css/app.css` hanya ada untuk `.job .meta`; kartu ini `.card.lks-card` tanpa `.job`. Bukan akibat perubahan repository atau simbol sebelumnya (berkas itu tidak disentuh). Kartu daftar (`class="card job lks-card"`) tidak terpengaruh.
- **Perbaikan:** `css/app.css`: `.job .meta,.lks-card .meta{...}` (flex, jarak 4px 12px, ukuran dan warna sama dengan kartu daftar).
- **Uji baru `tools/uji-lkpd-tampilan.mjs`** (6 pernyataan, masuk `uji-semua`): aturan `.meta` harus mencakup `.job` dan `.lks-card` dan memberi jarak; tiap berkas LKPD yang memakai `.meta` harus berada di kartu yang tercakup. Pemeriksaan statis; tampilan akhir belum dilihat setelah perbaikan.
- **Hasil:** `uji-semua` 127 dari 127; `periksa` dan `audit-izin` bersih; `tools/rilis.mjs` dijalankan (hash `app.css`).
- **Yang tampak benar di tangkapan layar:** Rekap pengumpulan (1 data, rata-rata 30, status belum diverifikasi), kelengkapan master 14/14, dan detail pengumpulan dengan foto bukti tampil. Tangkapan layar tidak menunjukkan versi aplikasi mana yang dipasang, jadi belum bisa dipakai sebagai bukti bahwa jalur repository LKPD (butir 13 kemarin) bekerja; uji hapus, kunci, dan koreksi tetap perlu dicoba.

## 19 Des 2026 (13): Persiapan LKPD: lapisan repository (`js/lkpd-repo.js`) dan pembersihan `lkListView`
Sesuai acuan Ruang Vokasi dan urutan blueprint audit (LKPD dan editor didahulukan sebelum Observasi, Bank soal, CBT), dengan pola yang sama seperti persiapan Akademik. Tanpa perubahan perilaku yang terlihat.
- **Pemetaan:** modul LKPD = 35 berkas `lkpd*.js` (574 KB). Akses database langsung ternyata sedikit: 12 titik panggil di 6 berkas (`lkpd.js` 3, `lkpd-kunci.js` 4, `lkpd-hapus.js` 1, `lkpd-samakan.js` 1, `lkpd-mode.js` 2, `lkpd-io.js` 1) pada tiga koleksi (`lkpd`, `lkpd_modules`, `lkpd_bukti`). Penyimpanan lokal (`localStorage`, 14 titik) dan sinkron otomatis `S.lkpd`/`S.lkpdModules` lewat `core.js` tidak termasuk dan tidak diubah, sama seperti Akademik.
- **`js/lkpd-repo.js` (baru, dimuat sebelum `lkpd.js`):** `LKKOL` (peta nama koleksi), `lkRepoBukti(lkpdId)` (daftar foto bukti), `lkRepoHapusDok(col,id)` (hapus dokumen; galat diteruskan, 404 tetap ditangani `lkpd-hapus.js`), `lkRepoHapusModul(id)`, `lkRepoSinkron()` (flush bila awan aktif). Dua titik yang membuat kueri `Appwrite.Query.equal('lkpdId',..)` di `lkpd-kunci.js` dan satu di `lkpd.js` kini memakai `lkRepoBukti`. Nama `LKKOL` dipilih karena `LKC` sudah dipakai `lkpd-cetak.js` dan `LKR` oleh `lkpd-rekap-mode.js`.
- **`lkListView` mati dihapus:** salinan lama di `js/lkpd-kelas.js` (27 baris) sepenuhnya digantikan `js/lkpd-mode.js`; kini hanya `lkpd-mode.js` yang mendefinisikannya (`lkpd-analisis.js` dan `lkpd-io.js` tetap membungkusnya). Pemanggilnya di `lkpd-kelas.js` (`viewLKPD`) tidak berubah dan memakai versi `lkpd-mode.js` seperti selama ini (sebelumnya pun begitu setelah semua berkas termuat). Entri `lkListView` dihapus dari daftar `DITERIMA` di `tools/uji-simbol-ganda.mjs`.
- **Uji baru `tools/uji-lkpd-repo.mjs`** (29 pernyataan, masuk `uji-semua`): perilaku tiap fungsi repository dengan `Cloud` tiruan (filter kueri, galat diteruskan, hasil true/false, flush hanya saat awan aktif); penjaga arsitektur (tidak ada `lkpd*.js` selain repo yang memakai `Cloud.db/list/remove/flush`, `Appwrite.Query`, `create/update/deleteDocument`, atau `CFG.DB`; 12 titik repository dihitung per berkas; `index.html` memuat repo sebelum `lkpd.js`); kebersihan (satu definisi `lkListView`, simbol repository tidak bentrok).
- **Hasil:** `uji-semua` 126 dari 126; Vitest 110 dari 110; `tsc` bersih; `periksa` dan `audit-izin` bersih; `tools/rilis.mjs` dijalankan (hash, daftar cache offline memuat `lkpd-repo.js`); `bangun-dist` menghasilkan 238 berkas, 25 halaman ber-CSP.
- **Batas pembuktian:** perilaku fungsi repository diuji; pemanggilannya dari layar (hapus pengumpulan, hapus modul, simpan modul, kunci dan koreksi, impor dan ekspor) dibuktikan hanya secara statis (penjaga di atas) karena tidak ada uji klik untuk alur itu. Belum dicoba di HP. Setelah dipasang, coba: hapus satu pengumpulan LKPD (guru), hapus satu LKPD (admin), buka detail pengumpulan yang punya foto bukti, simpan koreksi, dan buka daftar LKPD tiap kelas.
- Berikutnya (usulan): E1 LKPD (inti dan skema Zod modul LKPD beserta uji perbandingan dengan JS lama, belum dipasang ke layar), dimulai dari yang paling kecil dan paling murni (`lkpd-format.js`, `lkpd-kode.js`).

## 19 Des 2026 (12): Simbol global ganda: satu bug nyata (Impor nilai) diperbaiki, sisanya diperiksa satu per satu
Sesuai acuan Ruang Vokasi dan audit arsitektur (butir 2 risiko: selesaikan simbol ganda sebelum modul dipindah).
- **Bug nyata, diperbaiki:** `HN` dideklarasi dua kali. `js/nilai.js` memakainya sebagai peta alias judul kolom (impor nilai Excel), lalu `js/hapus-nilai.js` (dimuat sesudahnya) menimpanya dengan objek status layar. Akibatnya tombol **Impor nilai** (Rekap nilai) menolak SEMUA baris dengan "Nama siswa kosong" pada urutan muat produksi. Dibuktikan dengan memuat kedua berkas berurutan: sebelum perbaikan 0 baris lolos, sesudahnya baris terbaca penuh (siswa, unit, skor, status, catatan). Peta alias di `nilai.js` kini bernama `HN_KOLOM`; `HN` milik `hapus-nilai.js` tidak berubah (dipakai `uji-hapus-sekolah`). Sejak kapan rusak tidak saya telusuri (riwayat git tidak ada di zip); menu Hapus nilai ditambahkan 14 Des (8), jadi paling lambat sejak itu bila urutan muatnya sama.
- **Rapuh, dirapikan:** `PKB` dideklarasi di `js/pkl.js` (penanda `id` guru yang sudah dimuat) dan `js/pkl-beranda.js` (timer dan batas baris Beranda). Berjalan karena properti ditambah dinamis, tetapi dua arti dalam satu nama. Di `pkl-beranda.js` kini `PKBR`; `PKB` milik `pkl.js` tidak berubah.
- **26 simbol di tabel audit, setelah dibaca satu per satu:** 20 adalah pembungkus sengaja (berkas belakang menyimpan versi sebelumnya lalu memanggilnya: `lkRefreshModules`, `obsBoleh`, `pkMenu`, `saveAkun`, `viewAkun`, `ukkHub`, `ukkMakeJob`, `ukkSimpanDoc`, `ukkValidateDoc`, `ukgTutup`, `uoTabEditor`, `viewObservasiUkk`, `ukkCardAction`, `ukkSimpanRincian`, `jenisTampil`, `bsCbtRingkas`, `bsViewResult`, `startExam`, `finishExam`, `bsMulaiUjian` yang berantai `ujian-server` lalu `cbt` lalu `pra-unduh`); urutan muat di `index.html` sudah benar untuk semuanya (pembungkus selalu sesudah aslinya). 3 bukan bentrokan: `TBSM_PENUH` hanya muncul di komentar, `tglPanjang` dua-duanya di dalam IIFE (lokal), `LKPD_EXTRA_MODULES` dijaga `typeof` dan berbagi satu larik. 2 adalah penggantian penuh: `startTimer` dan `stopTimer` di `util.js` digantikan `uji-waktu.js` (salinan di `util.js` kini mati; `stopTimer` identik, `startTimer` ditambah syarat mode ujian). 1 adalah salinan mati: `lkListView` di `lkpd-kelas.js` digantikan seluruhnya oleh `lkpd-mode.js`, lalu dibungkus `lkpd-analisis.js` dan `lkpd-io.js`. Salinan mati sengaja tidak dihapus sekarang (risiko lebih besar dari manfaatnya); dibersihkan saat modul LKPD dipindah.
- **Tidak ada di tabel audit** (pemindai audit hanya menghitung `function`): `HN` dan `PKB` di atas, serta `LKS` (`lkpd-v2-struktur.js` menggabung lewat `Object.assign(window.LKS||{}, ...)`, aman). Pemindai baru memeriksa `var`, `let`, `const`, dan `function` di lingkup global.
- **Uji baru `tools/uji-simbol-ganda.mjs`** (masuk `uji-semua`): gagal bila ada nama global baru yang dideklarasi di dua berkas `<script>` (kecuali daftar `DITERIMA` bersama alasannya: `LKS`, `lkListView`), dan menguji Impor nilai setelah `nilai.js` lalu `hapus-nilai.js` dimuat. Pada kode lama uji ini gagal (4 pernyataan); pada kode baru 8 dari 8 lolos. Pembungkus (`X=function`, `window.X=`) sengaja tidak dihitung bentrokan.
- **Hasil:** `uji-semua` 125 dari 125 (+1); Vitest 110 dari 110; `periksa` dan `audit-izin` bersih; `tools/rilis.mjs` dijalankan (hash `nilai.js` dan `pkl-beranda.js`). Belum dicoba di HP: coba **Rekap nilai > Impor nilai** dengan file template (Template nilai), dan Beranda PKL guru.
- Berikutnya (usulan): persiapan LKPD (repository dan pembersihan `lkListView`), sebelum E1 LKPD.

## 19 Des 2026 (11): Tinjauan innerHTML (audit bagian 10 dan 11, butir 8): satu perbaikan, sisanya aman
Sesuai acuan Ruang Vokasi dan audit arsitektur (peninjauan per berkas sebelum modul dipindah ke React). Tanpa perubahan perilaku yang terlihat.
- **Cara:** semua `js/*.js` (kecuali bundel React, `vendor/`, `soal-lkpd/`, dan `logo.js`) dipindai untuk sambungan string HTML (`'<..'+nilai+'..'`) yang nilainya bukan hasil `esc()`; temuan disaring dengan menelusuri sumber datanya satu per satu. Pemindai hanya alat bantu (tidak masuk repo); kesimpulan berdasar pembacaan kode, bukan hasil pemindai saja. Templat `${}` hanya ada di `js/pkl-inti.js`, yang merupakan bundel pustaka (Zod), bukan kode aplikasi.
- **Sink pusat aman:** `toast()` memakai `textContent`; `dialog.js` memakai `esc2` untuk judul dan isi; komponen `komponen.js` memakai `h()` (=`esc`).
- **Penelusuran sumber:** angka 73 "tanpa esc pada baris yang sama" di audit hampir seluruhnya palsu positif: nilai yang disisipkan berupa konstanta (`AK_GRUP`, `AKNAMA`, `BS_TIPE`, `SCH_LIST`, `KELAS`), angka, hasil pembangun HTML sendiri, atau teks yang sudah dibungkus `esc` beralias (`lkEsc`, `E`, `t`, `e`, `h`). `absen-selfie.js`: `src` foto berisi data URL buatan kanvas di perangkat sendiri. `arsip-absen.js`: pesan galat sudah `esc(x.message)`. `banksoal-io.js`: id soal impor dibatasi `^[A-Za-z0-9][A-Za-z0-9._-]{0,35}$` sebelum dipakai di atribut `data-q`/`data-id`.
- **Diperbaiki:** `js/ui.js` (`viewRekap`, rekap penilaian UKK): `r.kelas` (diambil dari akun siswa) sekarang lewat `esc()`; sebelumnya satu-satunya nilai teks akun yang disisipkan mentah. Risikonya kecil (CSP tidak mengizinkan skrip inline dan atribut `on*`), tetapi tetap dirapikan.
- **Catatan, tidak diubah:** `esc()` (`js/util.js`) tidak melolos kutip tunggal `'`. Tidak ditemukan atribut berkutip tunggal yang memuat `esc(...)`, jadi belum ada celah; aturan untuk kode baru: atribut selalu berkutip ganda. Mengubah `esc` menjadi melolos `'` juga mengubah keluaran semua uji perbandingan HTML, jadi tidak dikerjakan sekarang.
- **Belum ditinjau:** baris yang tidak memuat nama kolom teks yang dikenal pemindai (mis. nama variabel lokal yang berasal dari data pengguna) dan berkas selain lima yang disebut audit hanya lewat pemindai, tidak satu per satu. Tinjauan tambahan tetap berguna saat modulnya (LKPD, Observasi, Bank soal) dipindah ke React, yang melolos otomatis.
- Uji: `uji-semua` dan `periksa` dijalankan ulang (lihat hasil di bawah).
- Berikutnya (usulan): simbol global ganda (26, audit bagian 8), lalu persiapan LKPD (repository dan simbol ganda) sebelum E1 LKPD.

## 19 Des 2026 (10): E3 Akademik: isian formulir Rombel, Profil guru, dan panel Tugas mengajar lewat React-TS
Sesuai acuan Ruang Vokasi, tahap migrasi E3. Perilaku lama dijaga; pola sama dengan D3 Alumni (isian tidak dikendalikan React, penangan lama tetap menyimpan nilai).
- **Terpasang di layar:** isian formulir Rombel (nama, tingkat, sekolah, tahun ajaran, wali kelas, catatan), isian Profil guru (NIP, NUPTK, status, pendidikan, bidang, sertifikasi, tugas tambahan, catatan), dan seluruh panel Tugas mengajar (daftar tugas, tombol Hapus, pilihan mapel, rombel, JP, tombol Tambah) kini digambar `js/akademik-react.js`. Formulir Mapel dan Tahun ajaran tidak diubah (tetap JavaScript).
- **Tetap di `js/akademik.js`:** judul formulir, tombol Tutup, Simpan, dan Batal, validasi (`akSimpan`), simpan ke database (`akPut`), penangan `input`/`change` (`akFieldSet`, `AKD.tgf`), dan semua aksi klik. Tidak ada akses database baru di React.
- **Berkas baru:** `react/src/features/akademik/Formulir.tsx` (`IsianRombel`, `IsianProfil`, `PanelTugas`, pilihan tahun dan guru, daftar status kepegawaian dan pendidikan), `formulir.test.tsx`; penambahan di `react/src/app/main-akademik.tsx` (`isianRombel`, `isianProfil`, `panelTugas`) dan `tools/uji-akademik-react.mjs`; `lama.ts` mengekspor `akFormHtml`, `akTugasHtml` dan pembantunya untuk perbandingan.
- **Perubahan di `js/akademik.js`:** isian Rombel dan Profil dibungkus `#akd-isian`, panel tugas dibungkus `#akd-tugas` (HTML lama tetap menjadi isi awal dan cadangan, mis. offline pada kunjungan pertama); fungsi `akIsiForm` dipanggil dari kait `render()` dan memberi data mentah ke React; `akReact` kini memeriksa metode ada di bundel sebelum memanggilnya, sehingga bundel lama yang masih tersimpan di cache tidak menimbulkan galat.
- **Uji, dijalankan sungguhan di lingkungan terpisah (npm ci):** `tsc --noEmit` bersih; `eslint` bersih; Vitest 110 dari 110 (baru `formulir.test.tsx`: 10 uji perbandingan kontrol, nilai awal, opsi terpilih, placeholder, teks, dan tombol antara React dan HTML lama, termasuk nilai berkarakter khusus, nilai di luar daftar, tugas pada rombel arsip atau mapel hilang, peran admin dan guru); `npm run build` lolos dan tiga bundel lain identik byte-per-byte dengan sebelumnya; `uji-akademik-react` +8 pernyataan (pemasangan, peran guru, bundel lama tanpa metode baru); `uji-akademik` 166 lulus; `uji-semua` 124 dari 124 setelah `tools/rilis.mjs` (hash `akademik-react.js` dan cache offline diperbarui); `periksa` dan `audit-izin` bersih. Uji terbukti menangkap selisih: mengubah satu label di `Formulir.tsx` membuat 2 uji gagal.
- **Belum:** tampilan di HP belum dilihat di layar; Playwright tidak ada. Bundel `akademik-react.js` bertambah sekitar 4 KB (±203 KB). Cek setelah dipasang: Tambah rombel dan Ubah rombel (isian terisi benar, Simpan tetap menolak nama kosong dan nama ganda), Ubah profil (isian terisi, Simpan jalan), Tugas mengajar (daftar, Hapus, tambah tugas, pesan tolak untuk mapel non-produktif).
- Berikutnya (usulan): uji di HP; lalu tinjau `innerHTML` pada berkas berisi teks buatan pengguna dan 26 simbol global ganda (audit bagian 10 dan 11), sebelum LKPD dan editor.

## 19 Des 2026 (9): Label wali difilter sesuai sekolah yang dibuka (menggantikan akhiran sekolah dari butir 7)
- Keputusan pengguna: di aplikasi Darul Fatwa, rombel milik Medina tidak boleh memunculkan "Wali X TSM-1"; akhiran "· Medina" dihapus lagi. Kini label wali hanya berasal dari rombel yang lolos `akOk` (padanan `schAkunOk`: rombel sekolah yang dibuka, atau rombel tanpa sekolah). Di aplikasi Medina label tampil "Wali X TSM-1" tanpa akhiran.
- `js/akademik.js` (`akGuruCards`) dan React (`kartuGuru(..., kelasWali)`, prop `kelasWali` di `DaftarGuru`) memakai aturan yang sama; JP dan tugas mengajar tidak diubah (tetap dihitung dari semua rombel).
- Uji: `uji-akademik` 3b (Medina dibuka, DF dibuka), `uji-akademik-react` (kelasWali tersaring), Vitest 100/100 (perbandingan React dengan HTML lama untuk kedua sekolah); `uji-semua` 124/124; tsc, lint, build bersih; empat bundel lama tetap identik. Bundel `akademik-react.js` dibangun ulang.
- Catatan: butir 7 dan 8 di atas menyebut akhiran sekolah; itu diganti oleh butir ini.

## 19 Des 2026 (8): E2 Akademik: daftar dan dasbor Guru dan Rombel lewat bundel malas
Sesuai acuan Ruang Vokasi, tahap migrasi E2. Perilaku lama dijaga; pola sama dengan D2 Alumni.
- **Terpasang di layar:** tab Guru (tiga angka ringkasan dan kartu guru, termasuk pencarian) dan tab Kelas (tiga angka dan kartu rombel, termasuk saringan tingkat) kini digambar React-TS lewat `js/akademik-react.js` (global `AkademikReact`), dimuat malas oleh `js/akademik.js`. Tab Siswa, Mapel, Peta LKPD, Tata kelola, formulir, dan simpan tetap JavaScript.
- **Berkas baru:** `react/src/features/akademik/Guru.tsx`, `Rombel.tsx`, penambahan di `inti.ts` (`ringkasGuru`, `saringGuru`, `kartuGuru`, `kartuRombel`, `sekLabel`), `react/src/app/main-akademik.tsx`, `react/vite.akademik.config.ts`; `npm run build` menjalankan bundel kelima.
- **Perubahan di `js/akademik.js`:** `akReact` (muat malas, cadangan bila modul gagal), penampung `#akd-dasbor`, `#akd-list`, `#akd-kdasbor`, `#akd-rombel`; HTML lama tetap menjadi isi awal dan cadangan (offline kunjungan pertama); daftar rombel dipisah ke `akRombelCards`; `akRerenderList` memanggil React untuk tab Guru; kait `render()` menggambar ulang; modul diunduh lebih awal saat menu dibuka. Data diberikan mentah; penghitungan JP, tugas berlaku, dan label di `inti.ts`.
- **Label wali** ("Wali X TSM-1 · Medina", butir 7) ikut di React; rombel tanpa sekolah tanpa akhiran.
- **Pendaftaran:** `index.html` (muat-malas, hash 328da207), cache offline lewat `tools/rilis.mjs`, CI `pages.yml` ikut membandingkan hasil build `akademik-react.js`. Bundel ±199 KB (React ikut di bundel, sama seperti Alumni); hanya diunduh saat menu Akademik dibuka.
- **Uji, dijalankan sungguhan di lingkungan terpisah (npm ci):** `tsc --noEmit` bersih; `eslint` bersih; Vitest 100 dari 100 (baru `tampil.test.tsx`: 13 uji perbandingan teks dan tombol React dengan `akGuruCards`/`akRombelCards` lama untuk peran admin dan guru, pencarian, tingkat, kosong, escape teks); `npm run build` lolos dan empat bundel lama identik byte-per-byte dengan sebelumnya; `tools/uji-akademik-react.mjs` baru (wiring, modul gagal, pencarian, peran guru, render); `uji-semua` 124 dari 124; `periksa`, `rilis --cek`, `audit-izin` bersih. Uji terbukti menangkap selisih: menghapus akhiran sekolah dari label wali di React membuat 4 uji gagal.
- **Belum:** tampilan di HP belum dilihat di layar; Playwright tidak ada. Cek setelah dipasang: tab Guru dan Kelas tampil sama seperti sebelumnya, pencarian guru jalan, tombol Tugas mengajar, Ubah profil, Daftar siswa, Atur anggota tetap membuka layarnya.
- Berikutnya (usulan): E3, isian formulir (rombel, tugas mengajar, profil); simpan tetap di JavaScript.

## 19 Des 2026 (7): Label wali kelas di kartu guru memuat nama sekolah
Perbaikan kecil sebelum E2 (sesuai acuan Ruang Vokasi, perilaku lama dijaga).
- Masalah: di daftar Guru (Akademik), pil wali hanya berbunyi "Wali X TSM-1". Untuk guru yang mengajar di dua sekolah (akun Karyono, S.T., cakupan Semua sekolah) tidak jelas rombel itu milik sekolah mana; padahal wali kelasnya di SMK Medina.
- Perbaikan: `akGuruCards` (`js/akademik.js`) kini menulis "Wali X TSM-1 · Medina" (nama pendek sekolah dari rombel). Rombel tanpa sekolah tetap tanpa akhiran. Data, izin, dan penetapan wali tidak diubah.
- Uji: `uji-akademik.mjs` +2 pernyataan (166 lulus); seluruh `uji-semua` 123 dari 123 lolos. Tampilan di HP belum dilihat di layar.
- Perlu dicek di data nyata: kolom Sekolah pada rombel X TSM-1 harus terisi MEDINA (Kelas > Ubah rombel). Bila kosong, label tetap tanpa sekolah.
- Berikutnya: E2 (daftar dan dasbor lewat bundel malas).

## 19 Des 2026 (6): E1 Akademik: inti TypeScript, skema Zod, dan uji perbandingan dengan JS lama
Sesuai acuan Ruang Vokasi, tahap migrasi E1. Belum dipasang ke layar: tidak ada bundel baru, `index.html` dan perilaku aplikasi tidak berubah.
- Folder baru `react/src/features/akademik/`:
  - `inti.ts`: logika murni padanan fungsi `ak*` di `js/akademik.js`, tanpa keadaan global (data dan penyaring akun dikirim lewat parameter): `layakUlang`, `urai` dan `kemas` (payload), `dariDokumen`, `mundurIso` dan `terbaruIso` (baca bertahap), `grupTampil`, `grupKunci`, `bukanMapel`, `produktif`, `mapelUrut`, `kelasUrut`, tugas per guru/mapel/kelas, `berlaku`, `jp`, `anggotaPeta`, `daun`, `norm`, `kataCocok`, serta konstanta (kolom koleksi, tingkat, urutan mapel, kelompok).
  - `skema.ts`: Zod (`zod/v4-mini`, jitless) untuk koleksi `akademik` dan `akademik_sdm`; batas ukuran mengikuti `appwrite.json`; `guru` hanya sah di `akademik_sdm`. Hanya melaporkan, data tidak diubah (pola yang sama dengan PKL dan Alumni).
  - `lama.ts`: menjalankan `js/akademik-data.js` dan `js/akademik.js` yang lama dengan lingkup global tiruan, untuk perbandingan.
  - `inti.test.ts` (13 uji perbandingan: hasil TypeScript sama dengan kode lama pada data contoh, termasuk kasus tepi seperti payload rusak, tahun ajaran tidak ada, rombel nonaktif, judul LKPD/UKK) dan `skema.test.ts` (7 uji).
- Yang sudah dijalankan di lingkungan terpisah (tanpa jaringan): `tsc` strict bersih (TypeScript 6.0.3 global, bukan 5.9.3 milik proyek); semua 20 uji lulus memakai tiruan sederhana `describe/it/expect` dan zod 3.25.76 (sama dengan proyek). Sebagai pembuktian uji mampu menangkap perbedaan, mengubah `>= 500` menjadi `> 500` di `layakUlang` membuat uji perbandingan gagal.
- Belum dijalankan: `vitest` dan `eslint` sungguhan serta `npm run build` (tidak terpasang di lingkungan ini). Jalankan di Termux: `cd react && npm test && npm run lint && npm run build`. Bila ada uji yang gagal di vitest asli, kirim keluarannya.
- Berikutnya (usulan): E2, pasang daftar dan dasbor lewat bundel malas; simpan dan impor/ekspor tetap di JavaScript.

## 19 Des 2026 (5): Persiapan Akademik: hak akses diperbarui, akses database lewat repository, bentrok AKD diperbaiki
Sesuai acuan Ruang Vokasi, persiapan sebelum E1 (modul Akademik). Urutan yang dipilih: hak akses dulu, lalu repository, lalu E1.
- **`docs/docs-HAK-AKSES.md` ditulis ulang.** Tabel dibangkitkan dari `appwrite.json` dengan `node tools/uji-hak-akses.mjs --matriks` (5 baris yang sebelumnya usang: `hasil`, `lkpd`, `banksoal`, `pkl_catat`, dan `pkl_tugas` yang belum ada). Teks aturan dan risiko disesuaikan: nilai siswa kini lewat fungsi `nilaiSimpan`, siswa hanya menambah di `lkpd_bukti`. Hanya dokumen; izin di server tidak diubah.
- **Repository Akademik.** Berkas baru `js/akademik-repo.js` (dimuat sebelum `akademik.js`) memuat `AKC`, `akRepoSimpan` (buat/ubah dengan cadangan 409 dan 404), `akRepoHapus`, dan `akRepoDaftar` (penuh atau bertahap menurut `$updatedAt`). `akademik.js` tidak lagi memanggil `Cloud.db`, `Cloud.list`, `Cloud.remove`, `Appwrite.Query`, atau `CFG.DB`. Perilaku, antrean offline, dan baca hemat tidak berubah.
- **Bentrok simbol `AKD`.** `absen-selfie.js` (alat rapikan catatan ganda, admin) dan `akademik.js` sama-sama mendefinisikan `var AKD`; karena `akademik.js` dimuat belakangan, status alat ganda (`keep`, `sibuk`, `hasil`) hilang dan `AKD.keep[k]` akan galat saat ada kelompok catatan ganda. Di `absen-selfie.js` diganti menjadi `AKG` (termasuk ekspor `AKSX.gandaState`). Bagian Akademik tidak berubah. Dugaan galat di atas dibuktikan dengan memuat kedua definisi berurutan; alat itu belum dicoba di layar nyata.
- Uji: `tools/uji-akademik-repo.mjs` baru (20 pernyataan: perilaku repository, penjaga arsitektur, tidak ada simbol global Akademik yang ganda); `uji-akademik` dan `uji-akademik-bertahap` memuat `akademik-repo.js`.
- Belum: E1 (inti dan skema Zod Akademik). Izin di server Appwrite belum diperiksa dari sini.

## 19 Des 2026 (4): Phase 1 dilengkapi: laporan audit arsitektur (`docs/docs-AUDIT-ARSITEKTUR.md`)
Hanya dokumentasi, tidak ada perubahan kode atau perilaku. Sesuai acuan Ruang Vokasi, Phase 1: melengkapi `docs-AUDIT-REACT-TS.md` dengan peta dependensi, database, API, autentikasi, hak akses, modul React, JavaScript lama, analisis performa dan keamanan, dan risiko, dihitung dari kode di zip.
- Temuan utama: `docs-HAK-AKSES.md` usang (5 dari 20 baris berbeda dari `appwrite.json`, baris `pkl_tugas` belum ada); 26 simbol global didefinisikan di lebih dari satu berkas; 32 berkas melakukan operasi data langsung dan baru PKL yang punya repository; 148 skrip lokal (2,4 MB) dimuat berurutan tanpa `defer`; 82 penugasan `innerHTML` perlu ditinjau per berkas; mode lokal membuat akun admin bawaan bila SDK Appwrite gagal dimuat; kode CBT ada di dua tempat.
- Yang belum diaudit: izin dan data di server asli, Neon, Drive, fungsi yang terpasang, performa nyata di HP.
- Usulan berikutnya: persiapan dan E1 modul Akademik.

## 19 Des 2026 (3): Enam kartu ringkasan PKL hanya di Beranda (butir 5)
- Kartu Tempat PKL, Siswa PKL, Hadir hari ini, Jurnal baru, Perlu dimonitor, dan Nilai tidak lagi diulang di bawah setiap tab. Kartu kini tampil sekali, di Beranda PKL, langsung di bawah menu tab (sebelumnya di bagian paling bawah). Kartu tetap bisa diketuk untuk membuka tab terkait. Hitungan tidak berubah.
- Dikerjakan di `pkStaffView` (`js/pkl.js`); komponen `Ringkas.tsx` dan bundel React tidak diubah. Layar siswa tidak terpengaruh.
- Uji: `uji-pkl` menambah dua pernyataan (kartu hanya muncul di Beranda dan tidak di sembilan tab lain; kartu berada di bawah menu tab). Tampilan di HP belum dilihat di layar.
- Dengan ini butir 1-6 dari pemeriksaan menu PKL 19 Des selesai.

## 19 Des 2026 (2): Saringan PKL dilipat dalam satu "Saring" (butir 4)
- Tiap tab daftar PKL (Tempat, Penempatan, Absen, Jurnal, Monitoring, Nilai, Cek, Rekap, dan Daftar tempat di layar siswa) tidak lagi menampilkan 3-5 pilihan penuh lebar di atas daftar (sekitar 330 px di HP). Semuanya masuk satu lipatan "Saring" yang tertutup bawaan; lencana "n aktif" muncul di barisnya bila ada saringan yang dipakai. Catatan "Menampilkan n dari total" dan tombol "Setel ulang saringan" tetap terlihat di luar lipatan.
- Buka/tutup diingat per tab (`PK.sarBuka`), jadi lipatan yang sedang dibuka tidak menutup sendiri ketika pilihan diganti dan layar digambar ulang. Pilihan, `data-pkfilter`, dan penangan 'change' tidak berubah.
- Dikerjakan di `js/pkl.js` (pembungkus `<details class="pk-sar">` di `pkSaring`, gaya di blok CSS PKL). Komponen `Saring.tsx` dan bundel React tidak diubah.
- Uji: `uji-pkl` menambah dua pernyataan (lipatan tertutup bawaan dengan lencana; status buka diingat). Tampilan di HP belum dilihat di layar.
- Belum dikerjakan: enam kartu ringkasan hanya di Beranda (butir 5).

## 19 Des 2026: Perapihan tampilan PKL di HP 360 px (hasil cek menu PKL sebagai admin)
- **Kaki halaman**: di lebar sampai 420 px, "© 2026 nama sekolah" dan "supported by @pakar1501" turun menjadi dua baris rata tengah (sebelumnya satu baris yang terpotong di kiri dan kanan kapsul). Aturan di `css/rapi.css`.
- **Pill panjang**: pill di dalam kartu dan catatan boleh membungkus bila lebih lebar dari kartu. Pill "Koordinat belum diisi" dipendekkan; penjelasan "Tanpa koordinat, lokasi absen tidak bisa dicek" pindah ke baris teks di bawahnya.
- **Isian koordinat**: placeholder diganti contoh format (`-6.9175, 107.6191`) supaya tidak terpotong; petunjuk "Tempel koordinat atau tautan Google Maps" tampil sebagai teks di atas isian. `Tempat.tsx`, bundel `js/pkl-peta-react.js` dibangun ulang.
- **Tanggal**: judul Beranda PKL pembimbing, "Monitoring terakhir", baris daftar Monitoring, tanggal jurnal di daftar, serta tanggal pesan dan catatan di Beranda PKL kini berformat "19 Des 2026" (sebelumnya 2026-12-19). Data tersimpan tidak berubah.
- Uji: `uji-pkl-beranda` menambah pernyataan format tanggal; `uji-semua` 122 dari 122, Vitest 68, lint dan build React bersih. Tampilan 360 px belum saya lihat di layar (tidak ada peramban di lingkungan ini); cek di HP setelah deploy.
- Belum dikerjakan (menunggu keputusan): saringan Tempat dan Penempatan dijadikan satu lipatan "Saring" (butir 4), dan enam kartu ringkasan hanya di Beranda (butir 5).

## 18 Des 2026 (6): Akun contoh satu aturan, tersembunyi dari semua rekap, dengan kartu admin
Siswa XdF, XIdF, XIIdF, XmD, XImD, XIImD (dan Siswa, Siswa X/XI/XII, Siswa 1) tidak lagi bocor ke rekap kelas, hitungan "Semua", rata-rata, sebaran kompetensi, daftar hadir, ekspor, dan jumlah anggota rombel.
- **Satu sumber aturan**: `js/akun-contoh.js` (`akunContoh`, `akunTampil`, `akunHitung`, `akunContohHasil`). Salinan lama di `pkl.js` dan `observasi-ukk.js` kini memanggilnya. Penanda tegas per akun (peta di perangkat admin) menang atas tebakan nama; tidak ada kolom baru di Appwrite.
- **Bawaan**: disembunyikan untuk semua peran (admin di peta PKL tidak lagi pengecualian). Hasil/LKPD akun contoh disaring di `schHasilList` dan `visibleResults`; siswa contoh tetap melihat hasilnya sendiri.
- **Kartu admin** (Administrasi Akademik > Tata kelola): daftar akun contoh, saklar "Tampilkan akun contoh di rekap" (hanya tampilan admin, per perangkat), tandai/lepas tanda, "Bersihkan data uji". Akun yang ditampilkan berlencana "Contoh" dan tidak ikut rata-rata, sebaran, maupun unduhan.
- Uji: `tools/uji-akun-contoh.mjs` (34 lulus); pemuat uji lain diberi `akun-contoh.js`; dua uji PKL/pantau disesuaikan dengan aturan baru.

## 18 Des 2026 (5): Modul PKL React-TS diselaraskan dengan acuan dan beranda Ruang Vokasi, render dioptimalkan
Mengikuti `docs-ACUAN-RUANG-VOKASI.md` (komponen bersama, design token, tanpa dependensi baru) dan bahasa desain beranda (`.card`, `.card-h`, `.btn-row`, token warna). Perilaku, `data-act`, ID data, dan penangan di `js/pkl.js` tidak berubah.
- **Komponen bersama baru** (`react/src/components/ui/`): `Kartu` (setara `uiCard()`), `BarisDaftar` (kelas `.dv`), `KelompokTombol` (kelas `.btn-row`), `bandingkan.ts` (`samaIsi`, `samaProps`). Kelas `.dv` dan `.opsi` ditambah ke `css/komponen.css`.
- **Gaya inline dan warna tetap dibuang dari fitur PKL**: garis pemisah `padding/borderTop` (10 tempat, jaraknya sebelumnya campur 6 dan 8 px) menjadi `.dv`; `<button className="btn">` mentah (Siswa, Absen, Rekap, RekapSiswa, AlatFormulir) menjadi `TombolAksi`; `<span className="pill ...">` menjadi `Pill`; kartu `<div className="card"><b>` menjadi `Kartu`. `KeadaanGalat` kini memakai `.err` (sebelumnya `#c0392b`). Kode absen di Rekap bulanan memakai kelas `k-H/L/I/S/A` dengan token tema dan varian gelap (sebelumnya hex tetap). Warna pesan Beranda di `js/pkl.js` memakai `--warn` dan `--ok`.
- **Optimasi render**: `Rekap` memakai `useMemo` (hari, daftar rombel, perhitungan baris) dan baris tabel `memo`, jadi menekan Unduh atau mengubah pesan tidak menggambar ulang 31 kolom x semua siswa. Butir daftar Beranda (siswa hari ini, perhatian, pesan terkirim, pesan) dan layar Siswa (riwayat absen, jurnal) dibungkus `memo` dengan `samaProps`, karena `js/pkl.js` menyusun objek baru di setiap gambar ulang sehingga `memo` bawaan tidak pernah menghemat. Terbukti di uji sementara: tiga gambar ulang dengan isi sama menghasilkan 1 render (pembanding isi) lawan 3 (memo bawaan). Waktu nyata di HP belum diukur.
- **Aksesibilitas Menu PKL**: pola tablist WAI-ARIA (tab terpilih `tabIndex=0`, lainnya `-1`; panah kiri/kanan, Home, End memindah fokus dan mengaktifkan tab lewat klik, sehingga `pkl-tab` di `pkl.js` tetap satu-satunya jalur); `aria-pressed` yang tidak valid pada `role=tab` dihapus. Dicek di jsdom (uji sementara, tidak dimasukkan karena jsdom bukan dependensi). Daftar tabel Rekap memakai `th scope="row"`.
- **Perubahan tampilan kecil yang disengaja**: jarak antartombol 6 menjadi 8 px (baku `.btn-row`); kartu "Perlu perhatian" memakai garis kiri `.warn`; PDF jurnal siswa pindah ke kanan kepala kartu Jurnal kegiatan; tombol Absen dengan selfie dan Tulis jurnal kini membawa tinggi sentuh baku 40 px dari `.btn`.
- **Sengaja tidak diubah**: warna titik di `Peta.tsx` (data penanda Leaflet); `dangerouslySetInnerHTML` untuk ikon SVG dan HTML aksi dari `js/pkl.js`. Pemecahan kode (`lazy`) tidak dipakai: bundel berformat IIFE, jadi impor dinamis tetap ikut terbundel dan tidak mengecilkan muatan awal. Ukuran bundel: peta 398,3 menjadi 398,9 KB, siswa 206,2 menjadi 206,5 KB, alumni 203,5 menjadi 203,4 KB.
- Uji: Vitest 68 lolos (baru: `baru.test.tsx`, termasuk penjaga yang melarang hex, `borderTop`, dan `<button className="btn` di fitur PKL), `tsc` dan ESLint bersih, `node tools/regresi.mjs --cepat` bersih (124 langkah, 4338 pemeriksaan). Belum dicoba di HP asli.
- Pasang: `cd react && npm run lint && npm test && npm run build`, `node tools/rilis.mjs`, lalu `up.sh`.

## 18 Des 2026 (4): Pemeriksaan penggunaan kata beranda dan halaman pendukung
- Menu "TeFa" menjadi "Ruang TeFa" (beranda dan halaman TeFa); menu dan kaki halaman memakai nama lengkap "Business Center Otomotif".
- Tombol "Masuk ke aplikasi" di Tentang menjadi "Masuk ke Platform" (sama dengan beranda dan TeFa); "ponsel" menjadi "HP"; "kamu" menjadi "Anda"; "teaching factory" menjadi "Teaching Factory".
- Kaki halaman statis (TeFa, Tentang, Business Center, panduan) memakai dua baris yang sama dengan beranda: "Hak cipta dilindungi" dan "Supported by @pakar1501".

## 18 Des 2026 (3): Business Center dan panduan motor diselaraskan dengan beranda
- Business Center interaktif (`#business-center`, `bcPage()`): navbar, hero serif (label Sub Ruang TeFa), judul bagian bergaris oranye, dan kaki halaman seperti beranda. Alat bantu, gejala, tips, teknologi, panduan, dan FAQ tetap memakai komponen lama; bilah lompat tetap ada.
- `business-center.html` dan 17 halaman panduan motor (dibangun `tools/bangun-seo.mjs`): satu gaya dengan `tefa.html` dan `tentang.html` (logo di header, hero berkicker, judul serif, penutup, kaki halaman). Isi, JSON-LD, dan SEO tetap.
- Uji `uji-publik`: header panduan kini wajib berlogo Ruang Vokasi (sebelumnya dilarang); penanda `pb-bc` diganti `rv-bc`.

## 18 Des 2026 (2): Tentang Ruang Vokasi diselaraskan dengan beranda
- `tentang.html` (dibangun `tools/bangun-seo.mjs`) memakai gaya yang sama dengan `tefa.html`: header berlogo, hero serif, kartu merek bersudut bulat, bagian Tiga Pilar baru, struktur nama, modul dalam kolom, dan kaki halaman beranda. Isi lama, JSON-LD, dan SEO tidak berubah. Blok gaya bersama dipindah ke atas agar dipakai kedua halaman.

## 18 Des 2026: Ruang TeFa diselaraskan dengan beranda Ruang Vokasi
- Halaman interaktif (`#tefa`, `tefaPage()` di js/publik.js): kini memakai bahasa desain beranda (`.rv`): navbar berlogo dan menu, hero serif dengan penanda tiga warna, bagian `rv-sec` (kicker oranye Berkarya), alur kerja enam langkah sebagai blok biru tua bernomor seperti Ekosistem, peran dan bagian dalam kolom `rv-tr`, FAQ, penutup `rv-cta`, dan kaki halaman sama dengan beranda. Tampilan lama (`pb-bch`, `pb-steps`, `pb-jump`) dibuang dari halaman ini; Business Center tidak diubah.
- Halaman statis `tefa.html` (dibangun `tools/bangun-seo.mjs`): gaya selaras (logo, huruf serif, warna navy dan oranye, blok alur, penutup, kaki), isi, JSON-LD, dan SEO tetap.
- Uji: `uji-publik` 338 lulus, `uji-semua` 121 dari 121, `periksa` lolos. Tangkapan layar HP dicek di Chrome tanpa jaringan font.

## 17 Des 2026: perbaikan dari cek sisi pengguna
- Tombol kembali HP di layar Masuk kembali ke beranda (sebelumnya terjebak).
- Layar Masuk: tautan "Belum punya akun? Daftar" disembunyikan selama `PENDAFTARAN_TERBUKA` bernilai false; pesan terkait disesuaikan.
- Tabel halaman panduan tidak melebar di HP 360px.

## 17 Des 2026: Kartu alumni sejajar (nama di kiri, tombol di kanan)
- Perbaikan tata letak daftar Alumni: kartu `card row sb` ikut `flex-direction:column` dari `.card` (css/app.css baris 28), sehingga nama bergeser ke tengah dan tombol Buka turun ke baris bawah. Kini kartu diberi `flex-direction:row` (inline) di `alBaris()` (cadangan) dan `Daftar.tsx` (React). Tampilan lama dan baru sama.
- Uji baru memastikan arah baris ada di kedua versi (Vitest 38 lolos, `uji-semua` 121 dari 121 lolos).
- Belum dicoba di HP; bagian yang sama sengaja tidak diubah di `js/hapus-nilai.js` baris 152 (`card row sb` serupa, di luar permintaan). Periksa tampilannya bila perlu.

## 17 Des 2026: React-TS tahap D3, isian formulir tracer Alumni
- Isian formulir tracer (langkah 1 sampai 4: identitas, data lulusan, bekerja, umpan balik; sekitar 35 pertanyaan) kini digambar React-TS (`Formulir.tsx`, bundel `js/alumni-react.js`, naik sekitar 3,5 KB menjadi 203 KB). Tombol langkah, Sebelumnya/Berikutnya, Simpan, dan Hapus tetap dari `js/alumni.js`.
- Isian tidak dikendalikan React (`defaultValue`): penangan `change`/`input` di `js/alumni.js` tetap menulis ke `ALM.cur`, dan lembar pilihan `bank-pilihan.js` tetap bekerja pada `<select>` lewat penangan globalnya. Data pertanyaan `AL_Q`, `AL_PIL`, daftar status/dudi/prodi tetap satu sumber di `js/alumni.js` dan dikirim ke React sebagai data.
- Digambar ulang tanpa kehilangan isian: node isian dipertahankan (fokus dan kursor tidak lompat), dicek di jsdom. Modul diunduh lebih awal saat menu Alumni dibuka, supaya formulir tidak berganti saat sedang diketik.
- Cadangan: HTML formulir lama tetap menjadi isi awal di dalam `#al-form`; bila modul gagal dimuat, formulir lama tetap berfungsi.
- Validasi dan penyimpanan (`alSimpan`: NISN 10 digit, nama, tahun, tautan, NISN ganda), impor/ekspor Excel, dan WhatsApp sengaja tetap di `js/alumni.js` (belum ada alasan memindahkannya tanpa uji penyimpanan ke Appwrite).
- Uji: `Formulir.test.tsx` (13 uji) membandingkan markup React dengan `viewAlumniForm()` lama untuk 3 kondisi data dan 4 langkah (atribut, teks, urutan); pemasangan diuji `tools/uji-alumni-react.mjs` (25 pemeriksaan). Hasil lokal: Vitest 37 lolos, `uji-semua` 121 dari 121 lolos, lint dan `tsc` bersih, build empat bundel berhasil.
- Dua perbedaan yang disengaja: `<option>` kosong kini ditandai terpilih oleh React (lama: tidak ditandai, peramban memilih yang pertama; tampilan sama), dan nama atribut memakai huruf campuran (`inputMode`), yang setara di HTML.
- Belum dicoba: formulir di peramban HP asli (keyboard, lembar pilihan, simpan ke Appwrite). Uji ini perlu dilakukan sebelum D4.
- Pasang: `cd react && npm run lint && npm test && npm run build`, lalu `up.sh`.

## 17 Des 2026: React-TS tahap D2, daftar dan dasbor Alumni dipasang
- Daftar alumni dan ringkasan dasbor kini digambar React-TS lewat bundel malas `js/alumni-react.js` (global `AlumniReact`, sekitar 200 KB, 63 KB gzip). Diunduh hanya saat menu Alumni dibuka, lalu masuk cache offline.
- `js/alumni.js` memberi data mentah (baris alumni dan nilai saringan); penyaringan dan perhitungan dasbor dikerjakan `inti.ts`. Kolom cari, filter (lembar pilihan `bank-pilihan`), formulir tracer, impor/ekspor Excel, dan WhatsApp tetap di `js/alumni.js`; klik tombol tetap lewat `data-act`.
- Aman bila modul gagal: HTML lama (`alDaftarHtml()`, isi dasbor lama dalam `#al-dasbor`) tetap menjadi isi awal dan cadangan, jadi layar tidak kosong saat offline pada kunjungan pertama. Rollback: pasang zip sebelumnya lewat `up.sh`.
- Pendaftaran: `muat-malas` di index.html (hash diisi `tools/rilis.mjs`), `vite.alumni.config.ts`, skrip build, dan pemeriksaan hasil build di `pages.yml`.
- Uji baru `tools/uji-alumni-react.mjs` (19 pemeriksaan: tanpa modul, modul gagal, modul siap, pemicu, pendaftaran berkas). Hasil lokal di atas zip 17 Des: `uji-semua` 121 dari 121 lolos, Vitest 24 lolos, lint dan `tsc` bersih, build empat bundel berhasil (tiga bundel PKL sama persis dengan yang sudah ada di repo).
- Belum dicoba: tampilan di peramban HP asli, dan waktu muat di jaringan lambat.
- Pasang: `cd react && npm run lint && npm test && npm run build`, lalu `up.sh` (rilis mengisi hash `alumni-react.js`).

## 17 Des 2026: Pemeriksaan layar Rekap PKL (Evaluasi mingguan dan Kehadiran bulanan)
- **Evaluasi mingguan** (`js/arsip-absen.js`): rentang minggu tampil dalam bahasa Indonesia ("14 Desember 2026 s.d. 20 Desember 2026"), bukan 2026-12-14.
- **Kehadiran bulanan** (`Rekap.tsx`): pada bulan berjalan tabel otomatis menggeser ke kolom hari ini (sebelumnya selalu mulai dari tanggal 1, sehingga hari ini tidak terlihat di HP); garis tabel dan kolom Siswa yang menempel tidak lagi terpotong; pesan "Pustaka Excel belum termuat" memakai PesanStatus, bukan `alert` bawaan peramban.
- Tidak diubah: tombol "Hapus dari Appwrite" (sudah memakai dialog konfirmasi), perhitungan H/I/S/A.
- Belum dicoba di peramban HP (tidak ada peramban di lingkungan kerja); perbaikan gulir dan garis tabel diperiksa dari kode saja.

## 17 Des 2026: Beranda PKL, komunikasi pembimbing-siswa, dan cetak jurnal mingguan
- **Regulasi dicek** (`docs/docs-REGULASI-PKL.md`): dasar Permendikbud 50/2020 dan Panduan PKL sebagai Mapel (Ditjen Vokasi, 2024). Panduan SMK **tidak** memuat formulir jurnal mingguan; yang resmi adalah Jurnal Kegiatan PKL (Lampiran 2: No, Hari/Tanggal, Unit Kerja/Pekerjaan, Catatan). Tabel Lampiran 2 pada PDF tidak dapat diekstrak; kolom diambil dari salinan formulir dan perlu dicocokkan dengan PDF resmi.
- **Cetak jurnal mingguan** (`js/pkl-mingguan.js`): PDF terisi per minggu (satu halaman per minggu; pilih satu minggu, semua minggu, atau satu minggu untuk semua siswa bimbingan) dan **format kosong** (5/6/7 baris, identitas terisi bila satu siswa dipilih). Kolom mengikuti Lampiran 2 ditambah rekap kehadiran minggu itu dan tanda tangan peserta didik, instruktur, guru pembimbing. Kartu ada di Beranda siswa dan tab Jurnal/Beranda guru. Siswa hanya dirinya; guru hanya bimbingannya.
- **Beranda PKL** (`js/pkl-beranda.js`, `react/src/features/pkl/Beranda.tsx`): siswa melihat pesan pembimbing dan catatan jurnal terbaru (blok Hubungi/WhatsApp sengaja tidak ada); pembimbing melihat Perlu perhatian, siswa hari ini, menulis pesan (semua/tempat/siswa), dan menghapus pesan. Pesan = dokumen `info` di koleksi `pkl` (tanpa koleksi baru, tanpa deploy fungsi). Tab bawaan staf kini Beranda.
- Jurnal: kolom opsional **Kendala / pertanyaan untuk pembimbing** (tampil di Beranda pembimbing, formulir Catatan jurnal, dan Excel Jurnal kolom baru di paling kanan).
- BATAS: koleksi `pkl` terbaca semua pengguna login, jadi isi pesan bukan rahasia secara teknis (lihat `docs-PKL-BERANDA.md`).
- Uji: `uji-pkl-mingguan` (21), `uji-pkl-beranda` (24), `beranda.test.tsx` (3), `uji-pkl` dan `uji-pkl-io` disesuaikan (tab bawaan, kolom Excel). Belum dicoba: tampilan di peramban HP dan PDF di jsPDF asli (uji memakai tiruan).
- Pasang: `sh up.sh "beranda pkl dan jurnal mingguan"` (bundel `js/pkl-*.js` sudah dibangun ulang).

## 17 Des 2026 (3): Ruang TeFa untuk semua program keahlian
- Hero TeFa tanpa gambar motor dan tanpa tombol Business Center. Business Center Otomotif ditempatkan sebagai contoh di bagian Unit usaha; tautannya di kaki beranda dihapus.

## 17 Des 2026 (2): Kalimat beranda untuk semua SMK
- Kalimat beranda, deskripsi SEO, dan data terstruktur tidak lagi merujuk satu program keahlian. FAQPage hanya memuat pertanyaan yang tampil di beranda. Halaman panduan tidak diubah.

## 17 Des 2026: Beranda publik dirapikan
- Dihapus isi ganda: daftar 4 fokus di kartu utama, blok Infrastruktur bersama, kotak Panggilan/Peran/Bidang/Fokus di profil, tombol Ruang TeFa di kaki beranda.
- Dihapus juga: tombol Ruang TeFa di kartu utama dan ringkasan Ruang TeFa di beranda; menu TeFa di bilah atas tetap.
- Fitur, halaman, dan menu tidak berubah. `tools/uji-publik.mjs` disesuaikan; 118 dari 118 uji lolos. Belum dicoba di peramban HP.

## 16 Des 2026 (21): React-TS tahap D1, inti Alumni (belum dipasang ke layar)
- Folder baru `react/src/features/alumni/`: `inti.ts` (status turunan, saringan, dasbor, nomor HP/NISN, pemetaan dokumen Appwrite), `Daftar.tsx` dan `Dasbor.tsx` (komponen React), `skema.ts` (Zod untuk koleksi `alumni`, hanya melaporkan).
- Sengaja belum dipasang: `js/alumni.js`, index.html, dan bundel `js/` tidak berubah, jadi perilaku aplikasi sama persis. Pemasangan (D2) dilakukan setelah kesamaan terbukti.
- Bukti kesamaan: `inti.test.tsx` menjalankan `js/alumni.js` yang lama dan membandingkan hasilnya dengan versi TypeScript pada 6 data contoh: konstanta, status turunan, saringan (8 kombinasi), tahun, persen, `alDariDoc`/`alKeDoc`, teks daftar (3 kasus), dan teks dasbor (3 filter tahun). Satu perbedaan ditemukan dan disengaja: bila `payload` rusak, versi lama membiarkan hp/email/tautan `undefined`, versi baru memberi teks kosong. Perbedaan lain: rata-rata aspek hanya menghitung angka (kode lama juga menerima teks angka).
- `Pill` mendapat varian `dasar` (tanpa warna, seperti `.pill` polos) dan `bad`.
- Tanpa dependensi baru. Lingkungan terpisah: `tsc` bersih, lint bersih, 21 uji lolos (6 berkas), build tiga bundel berhasil.
- Belum dicoba: tampilan di peramban. Belum ada uji untuk formulir tracer, impor/ekspor Excel, pengingat WhatsApp (tetap di `js/alumni.js`).
- Pasang: `cd react && npm run lint && npm test && npm run build`, lalu `up.sh`.

## 16 Des 2026 (20): React-TS tahap C, komponen bersama
- Folder baru `react/src/components/ui/`: `TombolAksi` (nada biasa/utama/bahaya, ukuran kecil; atribut `data-*` untuk penangan di pkl.js diteruskan), `Pill` (+ `nadaPill` untuk nilai dari data luar, nilai tak dikenal jadi `plain`), `KeadaanKosong`, `PesanStatus`, `KeadaanGalat`.
- Dipakai ulang di fitur PKL: Koreksi, Jurnal, Tugas, Nilai, Kunjungan, Cek, Tempat, Tempatkan, AbsenForm, Rangka (Ingat, Tombol, Draf), dan ErrorBoundary. Kelas CSS dan urutan atribut sama dengan markup lama, jadi tampilan dan klik tidak berubah.
- Uji baru `ui.test.tsx` (4 uji, tanpa dependensi baru: `renderToStaticMarkup`) membandingkan markup komponen dengan markup lama.
- Tanpa dependensi baru. Hasil di lingkungan terpisah: `tsc` bersih, lint bersih, 12 uji lolos (4 berkas), build berhasil untuk tiga bundel.
- Belum dibuat (sengaja): Modal, Toast, ConfirmDialog, Drawer, DataTable. Belum ada layar yang memakainya; ditambahkan saat konsumen pertama ada, agar tidak jadi kode mati.
- Belum dicoba: tampilan di peramban HP.
- Pasang: `cd react && npm run lint && npm test && npm run build`, lalu `up.sh`.

## 16 Des 2026 (19): React-TS tahap B selesai diuji, peringatan lint dibereskan
- Hasil di Termux (16 Des 2026): `npm run lint` 0 galat dan 1 peringatan, `npm test` 8 dari 8 lolos (3 berkas), `npm run build` berhasil untuk tiga bundel.
- Peringatan `react-hooks/exhaustive-deps` di `Peta.tsx` (efek kamera) dibereskan dengan `useEffectEvent` (React 19.2): isi terbaru dibaca tanpa membuat kamera berpindah tiap render; kamera tetap hanya bergerak saat `kunci` berubah. Perilaku peta tidak berubah.
- Dicek ulang di lingkungan terpisah: lint bersih, `tsc --noEmit` bersih, 8 uji lolos, build berhasil dengan ukuran bundel sama (peta 393,66 KB, siswa 201,96 KB, inti 17,85 KB).
- Belum dicoba: tampilan peta di peramban HP (tidak ada uji berperamban untuk React).
- Pasang: `cd react && npm run lint && npm test && npm run build`, lalu `up.sh`. Hasil build `js/pkl-*.js` ikut dikomit (CI membandingkannya dengan sumber).

## 16 Des 2026 (18): React-TS tahap B, validasi data PKL
- `react/src/features/pkl/skema.ts` (Zod 3.25.76) memeriksa dokumen PKL dari server. Hanya melaporkan (console, dan pemberitahuan untuk Admin); tidak ada data yang dibuang atau diubah.
- Perlu `cd react && npm install && npm run lint && npm test && npm run build` sebelum up.sh.

## 16 Des 2026 (17): Perhitungan PKL ke TypeScript
- Jarak, baca koordinat, dan aturan pengingat jurnal pindah ke `react/src/features/pkl/inti.ts` (dibangun menjadi `js/pkl-inti.js`), dengan uji Vitest.

## 16 Des 2026 (16): Tombol formulir dan kartu draf PKL ke React
- Simpan/Batal dan "Isian belum disimpan" kini komponen React.

## 16 Des 2026 (15): Lokasi PKL dan pengingat jurnal di Beranda
- Layar tidak lagi melompat ke atas saat digambar ulang (mis. "Pakai lokasi saya").
- GPS mati atau izin ditolak kini memunculkan pemberitahuan.
- Kartu Kehadiran PKL di Beranda siswa menampilkan "Jurnal hari ini belum diisi" setelah absen masuk.

## 16 Des 2026 (14): Sisa tampilan PKL ke React
- Judul, menu tab, pengingat jurnal, tombol lokasi, dan surat PKS kini komponen React (`Rangka.tsx`, `AlatFormulir.tsx`).
- Masih HTML: tombol Simpan/Batal formulir dan beberapa wadah kecil. Logika tetap di `js/pkl.js`.

## 16 Des 2026 (13): Akses server PKL terkumpul di repository
- Unggah foto, panggilan fungsi Drive, dan daftar dokumen dipindah ke `js/pkl-repo.js`. Perilaku tidak berubah.

## 16 Des 2026 (12): Repository PKL, kirim dan hapus
- Ambil, kirim, ubah, dan hapus dokumen dipindah ke `js/pkl-repo.js`. Perilaku tidak berubah.

## 16 Des 2026 (11): Lapisan repository PKL
- `js/pkl-repo.js` baru: peta koleksi, kueri muat, dan pembuatan dokumen dipindah dari `js/pkl.js`. Perilaku tidak berubah.
- Belum dipindah: kirim, ubah, dan hapus (`pkRemote`, `pkDel`).

## 16 Des 2026 (10): Penempatan dikunci di server
- Penempatan pindah ke koleksi `pkl_tugas`: hanya label `admin`, `hubinmedina`, `hubindarulfatwa` yang boleh menulis. Entri `tugas` di koleksi `pkl` disimpan sebagai cadangan dan tidak dibaca lagi.
- Pasang berurutan: `setup-appwrite.mjs --only=pkl_tugas`, `label-sekolah.mjs --terapkan`, `pindah-tugas.mjs --terapkan`, `up.sh`, lalu pasang ulang fungsi `foto-drive`.
- Belum dibatasi per sekolah di server (sama seperti koleksi `pkl`).

## 16 Des 2026 (9): Menu PKL disembunyikan dari guru non-pembimbing
- Guru tanpa siswa bimbingan PKL tidak melihat menu dan pintasan PKL; alamat #pkl dialihkan ke Beranda. Peran lain tidak berubah.
- Data dicek sekali tiap aplikasi dibuka. Bila belum pernah berhasil dicek, menu tetap tampil. Ini penyembunyian tampilan, bukan izin server.

## 16 Des 2026 (8): Form PKL guru hanya berisi bimbingannya
- Penyebab: daftar di tab sudah disaring, tetapi pilihan di form Nilai, Monitoring, dan Penempatan masih memuat semua siswa, bengkel, dan guru.
- Guru: Nilai hanya siswa bimbingan (simpan ditolak di luar itu); Monitoring hanya bengkel yang ia bimbing atau tambahkan; Guru pembimbing hanya dirinya (terisi otomatis), Penempatan (tambah, ubah, hapus, penempatan cepat, impor, template) hanya untuk Admin dan Wakasek Hubin; guru hanya melihat dan mengekspor bimbingannya. Admin dan Hubin tidak berubah.
- Ada keterangan di form bila guru belum membimbing siswa. Ini penyaring tampilan, bukan izin server.

## 16 Des 2026 (7): Nama situs di Google
- Hasil Google masih menampilkan "GitHub" sebagai nama situs. Ditambah `karyono51.github.io` sebagai alternateName terakhir (cadangan yang disarankan Google bila nama pilihan belum dipakai).
- tools/bangun-seo.mjs kini mempertahankan canonical, hreflang, dan og:url beranda di akar domain, serta tidak lagi memasukkan /ruang-vokasi/ ke sitemap (sebelumnya menjalankannya mengembalikan setelan lama).
- Setelah up.sh, jalankan `sh tools/akar.sh` agar halaman depan akar ikut diperbarui.

## 16 Des 2026 (6): PKL bagian 3: cek izin dari sisi server
- Baru: `node tools/cek-izin-guru.mjs --email=guru@... --akun=<ID akun>` masuk sebagai akun itu lewat REST dan menghitung dokumen pkl_catat dan pkl_nilai yang benar-benar terbaca (bukan penyaring tampilan). Dengan --akun, dokumen siswa di luar bimbingan dihitung sebagai kebocoran (keluar dengan kode 2).
- tools/kunci-pkl.mjs kini menampilkan izin koleksi lengkap dan memperingatkan bila masih terbuka untuk `any` atau `users`.
- Uji: uji-cek-izin-guru (baru), uji-kunci-pkl (+1).

## 16 Des 2026 (5): PKL bagian 3, tahap 3: dokumen lama per pembimbing dan kunci koleksi
- Baru: `node tools/izin-sekolah.mjs --pkl-bimbing` (laporan; `--terapkan`; `--cabut` kembali ke izin sekolah). Menyetel ulang izin SEMUA dokumen pkl_catat dan pkl_nilai: absen, jurnal, nilai, kelengkapan, koreksi = semua guru pembimbing siswa itu (aktif dan selesai, tanpa yang dibatalkan) + hubin sekolah; kunjungan = guru kunjungan + guru di tempat itu + hubin; tanpa pembimbing = izin sekolah + hubin; absenkelas dan refleksi tetap izin sekolah. Aman diulang (setelah pembimbing diganti). Melaporkan guru pembimbing yang belum berlabel `pb<ID>`.
- Baru: `node tools/kunci-pkl.mjs` (laporan; `--terapkan`; `--cabut`). Mencabut read/update/delete label guru di izin koleksi pkl_catat dan pkl_nilai dan mengaktifkan documentSecurity. Menolak bila ada dokumen tanpa izin label (kecuali `--paksa`).
- js/pkl.js `pkBuat`: dokumen PKL yang dibuat staf kini juga berizin baca/ubah/hapus untuk pembuatnya sendiri, agar tetap terbaca setelah koleksi dikunci (login tanpa label sekolah mencoba ulang dengan izin pembuat saja).
- appwrite.json BELUM diubah: perbarui sesudah kunci berhasil dan dicoba (kalau tidak, `appwrite push` membuka kunci lagi).
- Uji: uji-izin-bimbing, uji-kunci-pkl, uji-pkl-buat (baru). Lihat docs/docs-IZIN-PKL.md.

## 16 Des 2026 (4): PKL bagian 3, tahap 2: izin dokumen baru mengikuti pembimbing
- Baru: functions/foto-drive/src/izin-pkl.js. Absen PKL dan jurnal baru dari siswa diberi izin label pembimbing (`pb<ID akun>`) dan label hubin sekolah; tanpa pembimbing tetap izin sekolah + hubin. absenkelas dan refleksi tidak berubah (wali kelas membacanya).
- tools/label-sekolah.mjs: akun berperan guru mendapat label `pb<ID akun>`; --cabut melepasnya.
- Izin koleksi TIDAK diubah, jadi tidak ada yang kehilangan akses. Dokumen lama dan dokumen yang dibuat staf dari aplikasi belum per pembimbing (tahap 3). Perlu deploy ulang fungsi foto-drive (v1.3.1) dan label-sekolah --terapkan.
- Uji: uji-pkl-catat (+5), uji-label-sekolah (+1). Lihat docs/docs-IZIN-PKL.md.

## 16 Des 2026 (3): PKL bagian 3, tahap 1: label hubin per sekolah
- Baru: tools/label-sekolah.mjs memberi akun berperan hubin label `hubinmedina` atau `hubindarulfatwa` sesuai sekolahnya, di samping label sekolah dan label guru. `--cabut` melepasnya. Hubin tanpa sekolah jelas dilaporkan, tidak diberi label.
- Label ini baru dipasang di Auth; belum dipakai izin dokumen (tahap 2). Fungsi akun-admin tidak berubah: setlabel hanya mengatur admin, guru, proktor dan membiarkan label lain.
- Uji: uji-label-sekolah (+3).

## 16 Des 2026 (2): Semua tab PKL hanya siswa bimbingan untuk guru
- Penyebab: hanya Peta, Kehadiran bulanan, Koreksi, dan Rekap per siswa yang menyaring pembimbing; tab Penempatan, Absensi, Jurnal, Monitoring, Nilai, Kelengkapan, kartu ringkasan, serta Excel/PDF/template masih memuat semua siswa.
- Perbaikan: pkListSaya() di js/pkl.js. Bila peran aktif guru, tab dan ekspor hanya memuat penempatan atas namanya dan absen, jurnal, nilai siswa itu, tempat yang ia bimbing, serta monitoring di tempat itu. Daftar hadir harian hanya siswa bimbingan; daftar "belum ditempatkan" dan hitungannya hanya untuk peran lain. Admin, Wakasek Hubin, Kepsek, dan Pengawas tetap melihat semua. pkList() tetap utuh untuk hitungan kuota dan penempatan.
- Ini baru penyaring tampilan: data tetap terkirim ke HP guru sampai izin per dokumen (PKL bagian 3) selesai.
- Uji: uji-pkl-io 115 (+10), uji-pkl 204; uji lama yang mengandaikan guru melihat seluruh data kini memakai peran admin.

## 16 Des 2026: Peran Wakasek Hubin
- Peran baru `hubin` (Wakasek Hubin): mengelola PKL seluruh sekolahnya, termasuk Rekap PKL per siswa yang memuat siswa belum ditempatkan (guru biasa hanya siswa bimbingan). Tab Pengaturan PKL tetap khusus Admin; tidak mengelola akun dan tidak hanya-lihat.
- Baru: js/peran-hubin.js, docs/docs-HUBIN.md. Menu Beranda hubin: PKL, Alumni, Rekap nilai, Akademik. Impor Excel mengenali "hubin"/"hubungan industri". Sinkron label login memberi label guru untuk hubin (klien saja; fungsi akun-admin tidak berubah). tools/label-sekolah.mjs mengenal hubin.
- Baru penyaring tampilan, belum izin server: label hubin per sekolah dan izin per dokumen (PKL bagian 3) belum dikerjakan.
- Uji: tools/uji-peran-hubin.mjs (15), uji-pkl-io (+5, jadi 106), uji-label (+1).

## 15 Des 2026 (4): Rekap PKL per siswa hanya siswa bimbingan untuk guru
- Penyebab: kartu Rekap PKL per siswa (pkRekapBaris) tidak menyaring pembimbing, jadi guru biasa melihat seluruh kelas XII, termasuk siswa yang belum ditempatkan dan tempat PKL siswa guru lain; Unduh Excel, Excel tabel ini, dan Cetak PDF memakai daftar yang sama.
- Perbaikan: bila peran aktif guru, Rekap (layar, Excel tabel, PDF, lembar Rekap kehadiran) hanya memuat siswa dengan guruId = guru itu, dan siswa yang belum ditempatkan tidak ditampilkan. Admin dan peran hanya-lihat (kepsek, pengawas) tetap melihat seluruh kelas. Catatan di kartu menyesuaikan.
- Ini baru penyaring tampilan: data tetap terkirim ke HP guru sampai izin per dokumen di Appwrite diselesaikan. Lembar lain di Unduh Excel (Penempatan, Absensi, Jurnal, Nilai, Kelengkapan) serta tab Nilai, Kelengkapan, Penempatan, Jurnal, dan Monitoring belum disaring.
- Uji: tools/uji-pkl-io.mjs (101, termasuk 9 uji baru; uji lama yang mengandaikan seluruh kelas kini memakai peran admin).

## 15 Des 2026 (3): React-TS tahap A, struktur folder
- react/src dipecah: app/ (titik masuk, pasang, ErrorBoundary), features/pkl/ (semua komponen PKL dan hitung), types/, styles/. Perilaku PKL tidak berubah.
- Baru: ErrorBoundary membungkus tiap layar React; komponen yang galat menampilkan pesan, bukan layar kosong, dan dicoba lagi saat data baru masuk.
- Konfigurasi vite menunjuk src/app/main.tsx dan src/app/main-siswa.tsx. Jalur di uji pkl diperbarui. Wajib bangun ulang bundel: cd react && npm run lint && npm test && npm run build, lalu up.sh.

## 15 Des 2026 (2): Phase 1 audit React-TS
- Laporan audit sumber dan blueprint migrasi di docs/docs-AUDIT-REACT-TS.md (inventaris, temuan, risiko, urutan tahap). Tanpa perubahan kode; uji-semua 110 dari 110 lolos.

## 15 Des 2026: Acuan pengembangan Ruang Vokasi
- Naskah acuan React + TypeScript disimpan di docs/acuan/Acuan_Pengembangan_Ruang_Vokasi.txt, dengan catatan ringkasan dan perbandingan kondisi repo di docs/docs-ACUAN-RUANG-VOKASI.md (masuk indeks README). Tanpa perubahan kode.

## 15 Des 2026: Hapus akun ikut menghapus login di Auth

## 15 Des 2026: React-TS tahap 0
- CI: lint, uji, dan build React; deploy batal bila hasil di js/ tidak sama dengan sumber.
- Vite 7.3.8, Vitest, ESLint. Hitungan rekap bulanan PKL dipindah ke react/src/hitung.ts dan diuji.
- Penyebab: menu Akun hanya menghapus dokumen di daftar akun, sedangkan login di Auth dibiarkan (dan sebaliknya, menghapus di Auth tidak mengubah daftar). Fungsi `akun-admin` mendapat aksi `hapusLogin`: menghapus login Auth dan pemetaan uid_map bila email tidak dipakai akun lain, bukan admin pusat, bukan pemanggil sendiri; login yang sudah tidak ada dianggap beres. Aplikasi memanggilnya sesudah dokumen akun terhapus; bila gagal (fungsi belum dipasang ulang) muncul pesan jelas. Wajib pasang ulang fungsi: `functions/akun-admin.tar.gz`. Tanpa scope atau variabel baru. Uji: tools/uji-hapus-login.mjs (9).

## 14 Des 2026 (8): Hapus nilai per sekolah
- Menu Hapus nilai kini hanya menghitung dan menghapus data sekolah yang sedang dibuka (sebelumnya menghapus kedua sekolah walau logonya satu sekolah). Kotak centang kosong dari awal, kata konfirmasi memuat nama sekolah (HAPUS MEDINA / HAPUS DARUL FATWA), data tanpa sekolah pasti dilewati dan dilaporkan, admin lintas sekolah wajib memilih sekolah dulu. Uji: tools/uji-hapus-sekolah.mjs (docs/docs-HAPUS-NILAI.md).

## 14 Des 2026 (7): Soal siswa lewat Function (tahap 4)
- Siswa membaca bank soal lewat aksi soalBaca di fungsi akun-admin, bukan langsung dari koleksi banksoal. Server memeriksa akses (latihan dibuka, ujian terbuka/terjadwal, ujian berjalan) dan membuang kunci. Setelah fungsi dan aplikasi teruji, izin Read All users di banksoal bisa dicabut (docs/docs-SOAL-SISWA.md).

## 14 Des 2026 (6): Kenyamanan layar PKL
- Kartu ringkasan bisa diketuk ke tab terkait; Pengaturan memakai pilihan radio besar dan pratinjau tanggal libur; Koreksi punya keterangan bila kosong.

## 14 Des 2026 (5): PKL ke React-TS
- Ringkasan angka, Pengaturan PKL, dan kartu Koreksi absen digambar React (Ringkas.tsx, Setelan.tsx, Koreksi.tsx). Perilaku simpan dan tombol tetap.

## 14 Des 2026 (4): Menu Backup admin
- Menu baru Sistem dan acuan > Backup: cadangkan ke Drive, unduh ke perangkat, daftar cadangan.
- Jadwal foto-drive kini juga mencadangkan data tiap minggu (perlu deploy ulang foto-drive; docs/docs-CADANGAN.md).

## 14 Des 2026 (3): Peralihan otomatis absen harian dan Selfie PKL
- Absen harian kelas tetap berlaku. Selama PKL siswa berjalan (penempatan aktif, tanggal di antara Mulai dan Selesai), kartu Beranda berganti menjadi "Kehadiran PKL" dengan tombol Selfie PKL; setelah PKL selesai (tanggal Selesai lewat atau status selesai) kartu absen harian kembali sendiri. Sebelum PKL mulai, absen harian tetap dipakai dan Selfie PKL terkunci.
- Selfie PKL kini juga terkunci setelah PKL selesai (aplikasi dan server). Masuk semalam yang belum pulang tetap bisa dipulangkan.
- Absen harian ditolak selama PKL berjalan (aplikasi dan server `catat`). Dinilai dari tanggal absen, jadi antrean offline sebelum PKL mulai tetap diterima.
- Rekap kelas (lembar guru, daftar hadir harian, dan laporan orang tua di server): hari saat siswa sedang PKL tidak dihitung alpa; daftar hadir harian menampilkan status "PKL" dan keterangan "N siswa sedang PKL" menggantikan "Belum absen".
- Beranda siswa memuat penempatan, tempat, dan absen PKL hari ini (3 pembacaan kecil) agar peralihan akurat.

## 14 Des 2026 (2): Jurnal setelah absen masuk, pemeriksaan menyeluruh modul PKL
- Tombol "Tulis jurnal" siswa aktif setelah absen masuk pada tanggal itu (atau masuk kemarin yang belum pulang, lewat tengah malam). Berlaku juga untuk tombol di pengingat, simpan jurnal baru (termasuk dari draf), dan jurnal tanggal lain. Mengubah jurnal lama tetap boleh. Sebelum Mulai PKL jurnal ikut terkunci. Pengingat jurnal tidak muncul sebelum absen masuk.
- Server (`functions/foto-drive/src/catat.js`, perlu deploy ulang foto-drive) memeriksa aturan yang sama, jadi kunci tidak bisa dilewati lewat peramban: absen hanya sejak Mulai PKL dan hanya bagi siswa yang sudah ditempatkan; jurnal baru hanya bila ada absen masuk (absen uji tidak dihitung). Galat baca data: pemeriksaan dilewati supaya siswa tidak terkunci karena server.
- Perbaikan rekap: Tanpa ket. (alpa) tidak lagi menghitung hari ini sebelum hari selesai (pagi hari sebelumnya langsung tampil 1). Dihitung sampai kemarin; bila PKL sudah selesai, seluruh periode.
- Daftar belum absen guru dan status Absensi harian: siswa yang PKL-nya belum mulai tampil "Belum mulai", yang sudah selesai tampil "Selesai", dan keduanya tidak masuk daftar belum absen.
- Absen ganda dari perangkat lain (409): aplikasi memuat ulang data supaya kunci jenis absen akurat.

## 14 Des 2026: Kunci absen PKL, penjaga ketukan ganda, draf isian
- Absen selfie PKL terkunci sebelum tanggal Mulai PKL (tombol nonaktif, alasan tampil; juga ditolak di `pkAbsenKirim`).
- Jenis absen yang sudah tercatat hari itu terkunci (Masuk, Pulang, Izin, Sakit); Pulang menunggu Masuk; bila Masuk dan Pulang sudah ada, Izin dan Sakit ikut terkunci. Ditandai di chip dan keterangan.
- Meniru absen selfie harian (`AKS.kirim`): tombol Kirim terkunci sejak ketukan pertama dan berlabel "Mengirim…" (sebelumnya baru terkunci setelah cek lokasi yang bisa 12 detik); kamera, lokasi, Batal, dan pilihan jenis ikut nonaktif; dibuka lagi bila gagal atau lewat 30 detik.
- Simpan formulir (jurnal dll.) kini punya penjaga ketukan ganda: sebelumnya dua ketukan cepat menggandakan jurnal baru (ID acak). Tombol berubah "Menyimpan…".
- Draf isian formulir tersimpan otomatis di perangkat (`tbsm-pkl-draf`); setelah aplikasi dimuat ulang muncul kartu "Isian belum disimpan" dengan Lanjutkan dan Buang. Dihapus setelah Simpan atau Batal.

## 13 Des 2026: Layar siswa PKL ke React, penjelasan Hadir 0, siswa contoh
- `react/src/Siswa.tsx` dan `AbsenForm.tsx` menggambar layar siswa dan formulir absen; bundel terpisah `js/pkl-siswa-react.js` (tanpa Leaflet, dimuat malas dan masuk cache offline). Kamera, GPS, validasi, dan antrean offline tetap di `js/pkl.js`. `npm run build` kini membangun kedua bundel.
- Kartu Hadir 0 padahal riwayat ada: absen sebelum Mulai PKL (atau setelah Selesai) memang tidak dihitung. Kini riwayat menandainya "Di luar periode PKL, tidak dihitung", dan di bawah kartu ada keterangan "Dihitung sejak ...". Data uji admin juga bertanda.
- Siswa contoh ("Siswa", "Siswa XII") tidak lagi muncul di peta pantau dan daftar belum absen untuk guru; admin tetap melihatnya. Rekap tetap tanpa akun contoh.
- Layar yang sudah tergambar dipasang kembali segera saat render ulang, jadi daftar tidak berkedip dan gulir tidak melompat.

## 13 Des 2026: Semua formulir PKL ke React
- `react/src/Formulir.tsx` merender kolom semua formulir PKL (guru, admin, siswa).

## 13 Des 2026: Saringan PKL ke React
- Baris saringan semua tab PKL kini di `react/src/Saring.tsx`.

## 13 Des 2026: Tautan pendek Google Maps
- Aksi `peta` di foto-drive (perlu deploy ulang fungsi). Guru/admin bisa menempel `maps.app.goo.gl`.

## 13 Des 2026: Koordinat tempel tidak tersimpan
- Koordinat 0,0 dikosongkan di formulir; tempelan dipecah saat Simpan; pesan khusus tautan pendek; gagal kirim tidak lagi disebut tersimpan.

## 13 Des 2026: Tab PKL tidak kembali ke awal saat dimuat ulang
- Tab PKL terakhir disimpan di `sessionStorage`.

## 13 Des 2026: Absensi ke React
- Daftar hadir harian dan catatan absen guru kini di `react/src/Absen.tsx`.

## 13 Des 2026: Kelengkapan dan Rekap ke React, Simpan/Batal di bawah formulir
- `react/src/Cek.tsx` dan `react/src/RekapSiswa.tsx`. Tombol Simpan/Batal formulir PKL kini di bawah.

## 13 Des 2026: Nilai dan Jurnal ke React
- Daftar di `react/src/Nilai.tsx` dan `react/src/Jurnal.tsx` (tampilan guru).

## 13 Des 2026: Monitoring ke React
- Daftar monitoring kini di `react/src/Kunjungan.tsx`.

## 13 Des 2026: Penempatan ke React, saringan rombel dan Pilih semua
- Daftar penempatan kini di `react/src/Tugas.tsx`. Penempatan cepat mendapat saringan rombel dan tombol Pilih semua.

## 13 Des 2026: Unggah PDF surat perjanjian
- Formulir Tempat PKL: guru/admin bisa memilih berkas PDF (maks 4 MB) untuk surat perjanjian; tekan Simpan setelah terunggah. Function tidak berubah (`upload` kind `pks` sudah ada).

## 13 Des 2026: Daftar Tempat PKL pindah ke React + TypeScript
- Baris daftar tempat kini di `react/src/Tempat.tsx` (bagian migrasi bertahap modul PKL). Saringan, spanduk, dan tombol tambah masih di `js/pkl.js`; tampilan dan tombol tidak berubah.

## 13 Des 2026: Melengkapi koordinat Tempat PKL lebih cepat
- **Tempel tautan Google Maps lengkap**: kolom Lintang (formulir Tempat PKL), isian cepat, dan pemilih lokasi Absen selfie kelas kini membaca angka (`-6.9175, 107.6191`) **dan** tautan Maps lengkap (`!3d..!4d..` lebih diutamakan daripada `@lat,lng`, juga `?q=`, `ll=`, `query=`). Tautan pendek `maps.app.goo.gl` tidak bisa dibaca dari peramban; aplikasi memberi petunjuk agar koordinatnya disalin dari Maps (`pkLokTempel`, `pkLokPendek`).
- **Daftar Tempat PKL** (staf selain kepsek/pengawas): spanduk "N dari M tempat belum berkoordinat" dengan tombol **Tampilkan yang belum**, saringan baru **Koordinat** (belum/sudah), dan kolom **isian cepat** di tiap tempat yang belum berkoordinat (tempel lalu Simpan, tanpa membuka formulir). Ketikan tidak hilang bila layar dirender ulang. Tersimpan lewat jalur biasa `pkPut('tempat')`.
- **Saringan jurnal** "Belum diberi catatan" kini juga menganggap jurnal yang sudah ada catatan guru sebagai sudah diberi catatan (selaras dengan label), dan namanya jadi "Sudah diberi catatan".
- Uji: `node tools/uji-pkl-koord.mjs` (baru); 97 uji lolos. Function tidak berubah.

## 13 Des 2026: Selfie dan foto absen/jurnal harus unggahan akun pemiliknya
- **Sebelumnya** Function `catat` menerima penanda foto `drive:<id>` apa pun, jadi siswa yang sengaja menulis lewat konsol bisa menempelkan selfie temannya (atau berkas lain di folder Drive) ke absennya. Kini catatan baru dengan foto `drive:<id>` diperiksa ke Drive: berkas harus punya `appProperties.uid` = akun pemanggil (dicatat saat unggah), bukan berkas soal/surat (`kind`), dan tidak di tempat sampah. Ditolak 403 bila bukan; 400 bila berkas tidak ada; 502 bila Drive tidak bisa diperiksa (antrean mengulang nanti).
- Mengubah jurnal yang sudah menyimpan foto yang sama tidak memeriksa ulang. Absen izin/sakit tanpa foto tidak terpengaruh. Foto berbentuk data URL (Function unggah belum dipasang) tidak diperiksa.
- **Perlu deploy ulang Function `foto-drive`** (`foto-drive.tar.gz`); tanpa itu pemeriksaan ini belum berlaku. Tidak ada scope atau variabel baru.
- Batas: ini membuktikan selfie diunggah akun itu, bukan bahwa wajahnya milik siswa tersebut; GPS dan jam tetap dari HP siswa.
- Uji: `node tools/uji-pkl-catat.mjs` (9 pemeriksaan baru).

## 13 Des 2026: Antrean PKL hanya dikirim pemiliknya, label "Menunggu catatan" hilang setelah catatan terisi
- **Antrean**: catatan baru yang belum terkirim kini ditandai pemiliknya (`pm`, akun pembuat) di `pkPut`. `pkFlush` melewati catatan yang `pm`-nya bukan akun yang sedang masuk (`pkBukanMilik`), jadi guru, admin, atau siswa lain di HP yang sama tidak mengirimnya; catatan tetap antre sampai siswanya masuk lagi. Sebelumnya guru yang masuk di HP siswa bisa mengirim jurnal atau absen siswa lewat jalur langsung dengan pemilik akun guru.
- **Catatan lama tanpa `pm`** (antrean yang dibuat sebelum versi ini): akun **guru** tidak mengirim catatan siswa, kecuali koreksi `kr_` buatan staf. Admin tidak dibatasi (data uji).
- `pm` tidak ikut ke server (dikeluarkan dari `pkPack`). Catatan yang sudah terkirim lalu diubah guru (Beri catatan) tetap terkirim seperti biasa.
- **Label jurnal** (`pkJurnalBaris`): "Menunggu catatan" di tampilan guru hilang begitu kolom Catatan terisi, tanpa harus memilih "Diketahui oleh". Label "Diketahui oleh ..." tetap muncul bila dipilih.
- Uji: `node tools/uji-pkl-antrean.mjs` (baru); seluruh rangkaian 96 uji lolos. Function `foto-drive` tidak berubah, tidak perlu deploy ulang.

## 12 Des 2026: Absen PKL: ID tetap anti-ganda dan penanda selisih jam server
- **Sebelumnya** absen PKL memakai ID acak dan pemeriksaan "sudah absen" hanya membaca data di perangkat, jadi kirim ulang, dua perangkat, atau dua tab bisa menghasilkan catatan ganda. Kini absen PKL memakai **ID tetap** `p_<YYYYMMDD><m|p|i|s><id siswa>` (pola yang sama dengan absen selfie kelas `k_...`): Appwrite menolak yang kedua (409). `pkRemote` memperlakukan 409 pada ID tetap sebagai "sudah tercatat": catatan server dipertahankan (tanpa update), salinan lokal dibuang, dan siswa melihat pesan "sudah tercatat sebelumnya", bukan sukses palsu (`js/pkl.js`: `pkAbsId`, `pkRemote`, `pkAbsenKirim`). Catatan lama ber-ID acak tidak berubah perilakunya.
- **Antrean**: `pkFlush` kini berjalan pada salinan daftar, supaya catatan ganda yang dibuang di tengah antrean tidak membuat catatan berikutnya terlewat.
- **Penanda selisih jam** di lembar guru (`pkTandaAbsen`): selisih menit antara jam server (`$createdAt`) dan jam HP siswa saat Kirim (`ts`, bebas zona waktu). **Jam HP maju** bila lebih dari 5 menit mendahului server (offline tidak bisa menyebabkannya); **Terkirim terlambat** bila lebih dari 15 menit (offline, atau jam HP dimundurkan). Penanda "Periksa tanggal" yang lama tetap dipakai bila tanggalnya berbeda. Excel absensi (workbook lengkap dan tab Absensi) mendapat kolom **Selisih jam server (mnt)**.
- Batas: ini mencegah ganda tidak sengaja, bukan siswa yang sengaja menulis lewat konsol peramban (ID acak masih bisa dibuat); selisih jam adalah petunjuk bagi guru, bukan bukti.
- Uji: `node tools/uji-pkl.mjs` (201 lulus, 15 pemeriksaan baru), `uji-pkl-io`, `uji-pkl-xls`, `uji-pkl-bertahap`, `uji-absen-selfie` tetap lulus.

## 11 Des 2026: Kolom nilai Observasi UKK tidak terpotong di HP
- Placeholder kolom nilai kini hanya rentang (mis. 75-90), sama dengan tampilan awal; sebelumnya setelah skala dipilih berubah jadi "Nilai 75-90" dan terpotong. Kolom dilebarkan 92 ke 104 px (`js/observasi-ukk.js`, `css/app.css`).

## 11 Des 2026: Rekap Observasi UKK: PDF kelas dan PDF individu
- **Sebelumnya** halaman Rekap nilai Observasi UKK hanya punya Excel. Kini ada **Unduh rekap nilai (PDF)** (kelas) dan tombol **PDF individu** di tiap kartu siswa; Excel kelas tidak berubah.
- **PDF kelas** (A4 mendatar, `obuRekapPdfKelas`): kop UKK, kelas, satu baris per siswa, kolom nilai tiap lembar yang sudah terpakai, lembar dinilai, rata-rata, kesimpulan, baris rata-rata per lembar, ringkasan jumlah siswa per kesimpulan, pengesahan penguji. Kelas besar berlanjut ke halaman berikutnya dengan judul kolom diulang.
- **PDF individu** (A4 tegak, `obuRekapPdfSiswa`): identitas peserta, nilai tiap lembar (tanggal, penguji, nilai, kesimpulan), rata-rata akhir, rata-rata per bagian A sampai D, catatan penguji, pengesahan. Berkas `Rekap_Observasi_UKK_<nama>.pdf`.
- Sumber data sama dengan layar dan Excel (`obuRekapData`: observasi terbaru tiap lembar per siswa, mengikuti filter kelas). PDF per observasi (lembar lengkap) tidak berubah.
- Uji: `node tools/uji-ukk-rekap-pdf.mjs` (11 pemeriksaan); tampilan juga diperiksa dengan jsPDF asli.

## 11 Des 2026: UKK kelas XII bawaan (UKK-1 sampai UKK-4) disamakan dengan Excel, observasi menyesuaikan
- **Sumber**: `Unit_UKK-1..4_2026-12-11.xlsx` (hasil ekspor Kelola UKK). Isi butir bawaan di `js/data.js` kini sama persis dengan sheet Butir: UKK-1 13 butir (dulu 16; oli transmisi, saringan oli, celah klep dihapus, urutan baru dimulai dari shock), UKK-2 9 butir (urutan baru), UKK-3 12 butir (butir pedal rem belakang ganda dihapus), UKK-4 10 butir. Baterai UKK-1: standar **12,0 V**, wajib foto.
- **Wajib foto** (`f:true`): UKK-1 butir 7, 10, 11, 12, 13; UKK-2 butir 3, 4, 6, 7; UKK-3 butir 6, 7, 8, 9; UKK-4 butir 1, 2, 4, 5. Kolom Wajib kosong semua, jadi tidak ada butir bertanda wajib.
- **Aturan penilaian otomatis** (`UKK_ATURAN`, `js/ukk-aturan.js`) disusun ulang menurut posisi butir yang baru, angkanya tidak berubah kecuali baterai: nilai tetap 12 V toleransi 5% (rentang 11,4 sampai 12,6 V), mengikuti pola butir satu angka lain seperti tekanan 294 kPa. Ubah di editor Kelola UKK bila perlu.
- **Mode bawaan kelas XII = Ujian** (kesempatan tak terbatas, terbit), sesuai Excel; kelas X dan XI tetap Latihan (`ukkRebuild`, `js/ukk-kelola.js`). Unit yang sudah disimpan guru di server tidak terpengaruh.
- **Lembar observasi** (`js/observasi-ukk.js`): bagian B tiap lembar mengikuti butir baru, teks petunjuk "Siswa ...; standar: ..." dari standar baru. Jumlah aspek: Vario 23 (4+13+3+3), Beat 19, Supra X 22 (4+12+3+3), Supra Fit 20. ID aspek lama dipertahankan (butir yang sama membawa ID yang sama; bagian A, C, D tidak berubah), jadi nilai observasi tersimpan tidak bergeser.
- **Uji**: bahan tetap UKK-1 versi lama dipindah ke `tools/_fixture-ukk1-lama.mjs` untuk uji mekanisme editor (`uji-ukk-kunci`, `uji-ukk-aturan-editor`, `uji-ukk-io-aturan`); uji lain disesuaikan jumlah aspek. Regresi penuh bersih (90 langkah, 4095 pemeriksaan).

## 11 Des 2026: Observasi UKK XII ramping dengan nilai awal, plus SEO beranda
- **Nilai awal** (lembar XII saja): aspek **A. Persiapan** dan **C. K3 dan lingkungan** terisi **85** (skala 3 Kompeten), aspek lain (B dan D) terisi **61** (skala 2 Cukup Kompeten). Berlaku untuk observasi baru, tombol + Siswa lain / + Job lain, dan saat lembar diganti. Observasi tersimpan tidak diubah. Lembar kelas X dan XI tetap kosong. `obuAwal`, `obuIsiAwal` di `js/observasi-ukk.js`. Uji: `node tools/uji-ukk-nilai-awal.mjs`.
- **Tampilan ramping**: skala 1-4 dan kolom nilai satu baris, keterangan rentang kecil di bawahnya, Catatan dilipat (terbuka otomatis bila sudah terisi), petunjuk standar lebih kecil. Teks kedua pada tab siswa aktif tidak lagi hijau di atas hijau.
- **SEO**: judul beranda "Ruang Vokasi SMK: Platform Belajar, Praktik, Asesmen", deskripsi berkata kunci, nama alternatif di data terstruktur (`tools/bangun-seo.mjs`).

## Penunjukan ujian UKK kelas XII (per siswa, per unit) dan barcode UKK
- **Aturan**: unit UKK bermode **Ujian** untuk **kelas XII** hanya bisa dikerjakan siswa yang ditunjuk untuk unit itu. Kelas X dan XI tidak berubah. Mode Latihan tidak dibatasi. Daftar centang siswa (`pes`) di Kelola UKK dihapus.
- **Menunjuk**: di Observasi UKK, admin atau penguji memilih siswa (urut nama) dan unit lalu menekan **Tunjuk ujian**; bisa **Cabut**. Satu siswa bisa ditunjuk untuk beberapa unit, dan beberapa siswa berurutan.
- **Siswa**: Beranda menampilkan "Kamu ditunjuk mengikuti Ujian UKK: [unit]" dengan tombol **Mulai ujian**. Siswa yang tidak ditunjuk tidak melihat apa pun. Penunjukan dianggap terpakai setelah siswa menyimpan hasil Penilaian unit itu; penguji bisa menunjuk ulang.
- **Barcode**: admin menyalakan **Barcode UKK siswa** di Tata Kelola. Siswa XII lalu punya kartu barcode di Beranda. Penguji memindainya (atau barcode absensi), memilih unit, langsung masuk lembar observasi, dan notifikasi ujian muncul di Beranda siswa. Penguji internal tetap punya dua slot (Siswa A/B).
- **Tampilan penguji**: urutan Pindai barcode, kriteria penilaian ringkas, kartu Penunjukan (berisi Rombel / Kelas, siswa, unit), lalu + Observasi baru. Pilihan lembar dan kartu Judul tugas di daftar dihapus (lembar mengikuti unit). Tombol Kelola lembar hanya untuk admin. Scan kedua mengisi slot B penguji internal (draf kosong tidak dianggap penuh).
- **Nilai siswa**: staf tidak lagi otomatis memilih siswa, jadi "Siswa XII" tidak muncul lagi.
- **Penyimpanan hemat kuota baca**: satu dokumen `soal_sesi` per penguji (`ukt_<id akun>`) dan satu dokumen setelan per sekolah (`ukt_cfg_<kode>`), bukan per siswa. Tanpa perubahan skema Appwrite. Siswa XII di Beranda hanya membaca perubahan (inkremental, tiap 5 detik; melambat jadi 20 detik bila 10 menit tanpa perubahan; berhenti saat layar mati atau sedang ujian).
- **Batas**: dijalankan di aplikasi (klien), seperti kesempatan ujian; belum ada pemeriksaan di server.
- Berkas: `js/ukk-tunjuk.js` (baru), `js/ukk-kelola.js`, `js/observasi-ukk.js`, `js/actions.js`, `js/views.js`, `js/uji-waktu.js`, `js/ukk-io.js`. Uji: `node tools/uji-ukk-tunjuk.mjs` (62 pemeriksaan). Dokumen: `docs-UKK-DITUNJUK.md`.

## 11 Des 2026: Konfirmasi sebelum siswa menyelesaikan ujian UKK
- Tombol Hitung hasil pada ujian siswa meminta konfirmasi dulu.

## 11 Des 2026: Observasi UKK beberapa siswa dan job
- Semua pengisi dapat membuka sampai 4 observasi bersamaan: + Siswa lain atau + Job lain (siswa ini).

## 11 Des 2026: Barcode UKK dan penunjukan ujian UKK XII dihapus
- Ujian UKK kelas XII kini terbuka untuk semua siswa XII (tetap mengikuti status tampil, jadwal, dan batas kesempatan).
- Barcode absensi tidak berubah.

## Aturan angka Baterai (UKK-1-0) disamakan dengan standar di pratinjau
- **Masalah**: editor Kelola UKK menampilkan aturan Baterai Rentang 12,3–12,8, padahal standar manual dan pratinjau siswa memuat 13,0–13,2 V (penuh); perlu diisi bila di bawah 12,3 V. Siswa yang mengisi 13,1 V dinilai Tidak sesuai. Peringatan "Standar manual belum memuat angka aturan ini" tidak muncul karena angka 12,3 kebetulan ada di kalimat standar.
- **Perbaikan**: `UKK_ATURAN['UKK-1-0']` kini 13,0–13,2; standar bawaan di `js/data.js`, teks bagian B lembar observasi (`js/observasi-ukk.js`), contoh isian editor, dan `docs-OBSERVASI-UKK.md` disamakan. `ukkArStdCocok` kini mensyaratkan kedua ujung rentang (atau titik tengahnya) ada di teks standar.
- **Unit tersimpan diperbaiki otomatis** (`ukkSelaras` di `js/ukk-kelola.js`, dipakai `ukkDocs`): untuk unit yang menimpa unit bawaan, nama komponen yang terpotong dari nama bawaan (mis. "Baterai") dikembalikan, dan aturan angka yang bertentangan dengan Standar butir diganti aturan bawaan bila itu yang cocok. Nama buatan guru dan aturan yang cocok dengan standarnya tidak disentuh. Tersimpan permanen saat unit disimpan lagi.
- Tes baru `tools/uji-ukk-std-sinkron.mjs`: tiap aturan bawaan harus cocok dengan standar butirnya, dan tiap teks standar di lembar observasi harus ada di butir.
- Tes baru `tools/uji-ukk-putar-balik.mjs` (280 pemeriksaan): tiap butir semua unit bawaan dibawa data bawaan → editor → simpan → lembar siswa dan harus sama (nama, standar, wajib, foto, aturan, pratinjau mini).

## Aturan penilaian otomatis UKK diatur di editor, per butir
- **Masalah**: aturan angka yang menentukan Status Sesuai/Tidak sesuai tertulis di kode (`UKK_ATURAN` di `js/ukk-aturan.js`), terkunci ke ID butir. Guru hanya bisa mengubah teks Standar manual, jadi butir baru atau standar yang diubah tidak dinilai otomatis, dan teks standar bisa berbeda dari aturan yang dipakai sistem.
- **Perbaikan**: aturan kini disimpan di data butir (`item.ar = {p, h, tk}`) dan diatur di editor Kelola UKK, tab **Butir pemeriksaan**, bagian **Penilaian otomatis** tiap butir: Tanpa angka / Berangka; jenis rentang, minimal, maksimal, nilai tetap ± %, atau salah satu nilai; sampai 4 angka (mis. IN dan EX); petunjuk isian; centang hasil memuat teks; **kotak uji coba** (ketik contoh isian siswa, langsung terlihat Sesuai/Tidak sesuai per angka); peringatan bila Standar manual belum memuat angka aturan, dengan tombol untuk menambahkannya.
- **Jadikan bawaan (khusus admin, izin `kkm`)**: menyimpan aturan semua butir unit sebagai acuan (`arBawaan` di dokumen unit, berlaku setelah unit disimpan). Semua guru punya **Kembalikan semua ke bawaan** dan **Kembalikan butir ini ke bawaan** (hanya muncul bila berbeda). Tanpa bawaan admin, acuannya tabel sistem untuk unit bawaan.
- **Kompatibilitas**: dokumen lama tanpa `ar` tetap memakai `UKK_ATURAN` menurut ID (`ukkAr`). Saat unit bawaan disimpan dari editor, aturan lamanya dipindah ke data butir (34 aturan lolos putar balik tanpa berubah). `ar: null` = tanpa angka dan tidak jatuh balik ke tabel. Draf lama di perangkat yang belum memuat aturan tetap aman. Duplikat unit kini ikut membawa aturan (dulu hilang). Impor Excel membawa aturan butir lama menurut posisi.
- Fungsi baru di `js/ukk-aturan.js`: `ukkAr`, `ukkArKeForm`, `ukkFormKeAr`, `ukkArCek`, `ukkArTeks`, `ukkArUji`, `ukkArStdCocok`. Validasi `ukkValidateDoc` memeriksa `ar` dan `arBawaan`.
- Tes baru `tools/uji-ukk-aturan-editor.mjs` (67 pemeriksaan) dan `tools/uji-ukk-io-aturan.mjs` (3); `uji-ukk-gerbang-editor` kini memuat `ukk-aturan.js`. Regresi penuh bersih (3824 pemeriksaan).

## Lembar observasi mengikuti lembar kerja UKK
- **Baru `js/ukk-obs-sinkron.js`**: saat unit disimpan dari editor Kelola UKK dan unit terhubung ke lembar observasi (pasangan atau paket), **bagian B (Proses kerja)** lembar itu disusun ulang mengikuti butir lembar kerja: urutan sama, butir baru jadi aspek baru (ID baru dari penghitung `nid`), butir dihapus ikut dihapus, teks aspek = nama komponen, petunjuk otomatis "Siswa …; standar: …" ikut diperbarui, judul "(N item)" ikut jumlah. Bagian A, C, D tidak disentuh. Petunjuk yang ditulis sendiri oleh guru dipertahankan.
- Pasangan butir-aspek disimpan di butir (`ob` = ID aspek). Pertama kali dipasangkan menurut teks yang sama, sisanya menurut urutan. ID aspek tetap, jadi nilai observasi lama tetap menempel pada aspek yang sama.
- Sebelum menyimpan, dialog menampilkan ringkasan perubahan bagian B (ditambah, dihapus, urutan, teks) dan jumlah observasi tersimpan yang pembagi nilainya ikut berubah. Batal = kembali ke editor.
- Tidak disinkronkan bila lembar observasi dipakai lebih dari satu unit (diberi tahu di pesan simpan) atau mode Tanpa observasi. Arah sinkron satu jalan: lembar kerja ke lembar observasi.
- Tab Butir pemeriksaan menampilkan keterangan lembar observasi yang tersambung.
- Tes baru `tools/uji-ukk-obs-sinkron.mjs` (15 pemeriksaan). Regresi penuh bersih (3754 pemeriksaan).

## Kunci tetap butir UKK: urutan butir aman diubah
- **Masalah**: ID butir dibentuk dari nomor urut (`UKK-1-0`, `UKK-1-1`, ...). Aturan angka (`UKK_ATURAN`) dan isian siswa menempel pada ID itu, jadi memindah butir dengan ↑↓ membuat aturan tertukar (mis. butir oli dinilai dengan batas tegangan baterai).
- **Perbaikan (`js/ukk-kelola.js`)**: tiap butir kini menyimpan **kunci tetap** `kid`. `ukkMakeJob` memakai `kid` sebagai ID butir; nomor tampilan (`no`) tetap mengikuti posisi. Dokumen lama tanpa `kid` memakai ID lama (ID unit-nomor), jadi aturan, hasil, dan rekap lama tetap cocok tanpa migrasi.
- Editor: saat dibuka, butir lama langsung diberi kid = ID lamanya; butir baru di unit yang sudah ada mendapat kunci unik baru (`ID-n…`); unit baru dan hasil Duplikat memakai pola ID unit-nomor. Kid ganda diperbaiki otomatis, `ukkValidateDoc` menolak kid ganda atau tak valid.
- Menghapus butir yang punya aturan angka kini meminta konfirmasi. Pratinjau mini butir baru tidak lagi meminjam aturan dari nomor posisinya.
- Hasil siswa yang sudah tersimpan aman: setiap hasil menyimpan salinan daftar butirnya sendiri.
- Tes baru `tools/uji-ukk-kunci.mjs` (12 pemeriksaan: tukar butir baterai, aturan ikut pindah, penilaian tetap benar, dokumen lama, butir baru, kid ganda, validasi). Regresi penuh bersih (3739 pemeriksaan).

## Editor butir UKK disesuaikan dengan Lembar pemeriksaan
- Tab **Butir pemeriksaan** di editor Kelola UKK: label **Komponen** dan **Standar manual** kini selalu terlihat (dulu hanya placeholder, hilang setelah diisi).
- **Pratinjau mini per butir** (kotak hijau): chip "Standar: …" persis seperti di HP siswa, jenis penilaian (butir berangka + petunjuk isian, atau butir tanpa angka), dan aturan Catatan (opsional dilipat / wajib terbuka), plus pil Wajib dan Foto. Diperbarui langsung saat mengetik atau mencentang.
- Butir wajib diberi **tepi kiri jingga**. Catatan bagian menjelaskan urutan tampilan di kartu Lembar pemeriksaan siswa.
- Catatan: aturan angka terikat pada nomor urut butir (ID unit-nomor), jadi pratinjau ikut berubah bila butir dipindah urutannya.
- Uji UKK editor, gerbang, peran, XI-1, observasi editor, UX, CSP lulus.

## Lembar pemeriksaan UKK lebih ringkas di HP
- Judul kartu "Hasil pemeriksaan" diganti **"Lembar pemeriksaan"** (form UKK siswa dan Pratinjau Kelola UKK) agar tidak dobel dengan label kolom.
- **Chip standar** di bawah nama butir (HP); kolom Standar manual terpisah disembunyikan di HP, tetap tampil di layar lebar.
- **Catatan dilipat** menjadi "+ Tambah catatan" untuk butir berangka; butir tanpa angka (catatan wajib) dan catatan yang sudah berisi tetap terbuka. Placeholder: "Wajib: temuan atau tindakan" / "Temuan atau tindakan (opsional)".
- **Pratinjau** memakai petunjuk isian per butir yang sama dengan form siswa (bukan lagi "Nilai ukur / hasil"); isian nonaktif tampak redup dengan kursor terlarang.
- **Tepi kiri berwarna** per butir: abu (belum), hijau (Sesuai), merah (Tidak sesuai).
- Fungsi baru di `js/ukk-aturan.js`: `ukkButirAngka`, `ukkStdChip`, `ukkCatInput`. CSS di akhir `css/app.css`. Uji UKK (gerbang, editor, peran, XI-1, XI-2/3), UX, CSP lulus.

## Label "Hasil aktual" diganti "Hasil pemeriksaan"
- Berlaku di seluruh aplikasi: form UKK siswa dan Pratinjau Kelola UKK, Lembar Kerja LKPD v1 dan v2, detail nilai, analisis, cek integritas, editor LKPD, PDF lembar UKK/LKPD, dan kolom rekap Excel butir UKK. Keterangan petunjuk ("Isi hasil pemeriksaan, pilih status...") ikut disesuaikan.
- Deteksi tabel di `js/lkpd-cetak.js` kini mencari judul kolom baru. Data tersimpan tidak berubah (kunci `actual0`, `actual1`, ... tetap), jadi isian lama tetap terbaca.
- Tes yang memeriksa teks ikut diperbarui; uji LKPD format, struktur, v2, xi18, cetak, UKK gerbang, peran UKK, dan UKK XI-1 lulus.

## Ruang TeFa jadi halaman tersendiri (#tefa dan tefa.html)
- **Masalah**: Ruang TeFa hanya sebuah bagian panjang di beranda (empat kartu dan kartu Business Center). Tidak punya alamat sendiri, jadi tidak bisa dibagikan atau dicari, dan beranda terlalu panjang.
- **Aplikasi (`js/publik.js`)**: halaman baru **`#tefa`** berisi hero, "Apa itu Teaching Factory?", empat hal yang dikelola, **alur kerja enam langkah**, peran peserta didik, kartu Business Center (unit usaha), dan FAQ TeFa. Beranda kini hanya memuat ringkasan (empat kartu) dan tombol **Buka halaman Ruang TeFa**. Tombol TeFa di bilah atas dan kartu utama membuka halaman itu, bukan menggulir.
- **Hierarki**: Beranda, Ruang TeFa, Business Center. Tombol kembali Business Center kini bertuliskan **Ruang TeFa**; kembali dari Business Center menggulir ke kartunya di halaman TeFa, kembali dari TeFa menggulir ke ringkasannya di beranda. Tautan langsung `#tefa` dan tombol Back HP ditangani seperti Business Center (guard `state.pg`).
- **Tautan yang bisa dirayapi**: tombol ke TeFa dan Business Center kini `<a href="tefa.html">` dan `<a href="business-center.html">`. Klik biasa tetap dibuka di dalam aplikasi; klik dengan Ctrl/Cmd/Shift atau tab baru membuka halaman statisnya.
- **SEO (`tools/bangun-seo.mjs`)**: halaman statis baru **`tefa.html`** (canonical, judul 46 huruf, deskripsi 147 huruf, `CollectionPage`, `BreadcrumbList`, `FAQPage`, daftar isi, byline), masuk `sitemap.xml` (23 alamat), `<noscript>` beranda, `404.html`, `tentang.html`, dan footer semua halaman. `business-center.html` kini punya breadcrumb tiga tingkat (Beranda, Ruang TeFa, Business Center) dan `isPartOf` ke TeFa. Tanggal `lastmod` hanya naik pada empat halaman yang isinya berubah (`TGL2`); halaman lain tetap `TGL`.
- Data TeFa satu sumber di `js/publik.js` (`TFU`, `TFALUR`, `TFPERAN`, `TFFAQ`), dipakai halaman aplikasi dan `tefa.html`. Ubah teksnya di sana lalu jalankan `node tools/bangun-seo.mjs`.
- CSS: kisi dua kolom untuk empat kartu (`.pb-mod4`) agar tidak ada kartu yatim di layar lebar.
- Tes: `tools/uji-publik.mjs` bertambah (333 pemeriksaan): halaman TeFa, beranda ringkas, rute dan guard, `tefa.html`, sitemap, breadcrumb. Regresi penuh bersih (3742 pemeriksaan). Lighthouse lokal `tefa.html`: Performa, Aksesibilitas, Praktik terbaik, SEO semuanya 100.
- Catatan: isi alur kerja dan peran adalah uraian umum model TeFa. Sesuaikan dengan alur TeFa sekolah bila berbeda.

## Hapus arsip mingguan: tahan batas laju Appwrite (429)
- **Masalah**: "Hapus dari Appwrite" gagal di tengah dengan "Appwrite menolak penghapusan (429)" bila puluhan dokumen dihapus beruntun (tiap dokumen = baca, hapus, baca ulang).
- **Fungsi `foto-drive` (aksi `hapus-arsip`)**: jeda 150 ms antar dokumen; permintaan yang kena 429/502/503/504 dicoba ulang dengan jeda bertahap (0,8 s, 1,6 s, 3,2 s, 6,4 s; anggaran 15 detik per panggilan). Bila tetap dibatasi, fungsi **tidak lagi melempar galat**: ia berhenti di dokumen itu dan mengembalikan yang sudah terhapus beserta `tertahan:true`, `tunggu` dan `lanjut`. Dokumen tidak pernah dihitung terhapus tanpa pembuktian baca ulang (404).
- **Aplikasi (`akaHapus`)**: menunggu sesuai `tunggu` lalu melanjutkan dari posisi yang sama, maksimal 6 kali; pesan "Appwrite membatasi laju, menunggu N detik…" tampil di kartu. Berlaku juga untuk **fungsi lama** yang masih melempar 429 (menunggu 10 detik lalu mengulang), jadi perbaikan klien bekerja walau fungsi belum dideploy ulang. Galat lain tetap langsung dilaporkan.
- Perlu **deploy ulang fungsi `foto-drive`** (folder `functions/foto-drive`, berkas `foto-drive.tar.gz`) agar jeda dan percobaan ulang sisi server aktif.
- Tes: `tools/uji-arsip-absen.mjs` (429 sebentar, 429 terus-menerus, dilanjutkan dari posisi tertahan, 401 tetap dilempar) dan `tools/uji-absen-selfie.mjs` (4 tes klien). Semua uji proyek lolos.

## Absen selfie: alat Rapikan catatan ganda (khusus admin)
- Kartu baru **Catatan ganda** di lembar guru (di bawah Selfie harian), hanya tampil untuk **admin** dan hanya bila ada ganda. Ganda = siswa, tanggal, dan jenis (Masuk/Pulang/Izin/Sakit) yang sama tercatat lebih dari sekali, mis. data lama Hanif (Pulang dua kali, jam sama, foto beda).
- Tiap kelompok menampilkan semua salinan dengan foto selfie dan jam. Bawaan: yang **paling awal** dipertahankan (sama dengan aturan server: yang pertama diterima); ketuk **Pertahankan ini** untuk memilih salinan lain. Satu tombol **Hapus N catatan ganda** menghapus sisanya setelah dialog konfirmasi.
- Aman: hanya catatan yang masih di Appwrite atau perangkat (salinan arsip Drive tidak dihitung), hanya sekolah aktif, hanya siswa rombel yang dibuka. Penjagaan admin dan peran hanya-lihat ada di logika aksi, klik ganda saat proses diabaikan, penghapusan yang gagal dilaporkan dan salinannya tetap ada. Foto selfie di Drive tidak ikut dihapus.
- Sesudah menghapus, tanggal yang berubah dibaca ulang dari server untuk memastikan hasil. Bila minggunya sudah punya arsip Drive, salinan ganda di arsip yang termuat ikut dibuang dari memori dan tombol **Arsipkan** dibuka lagi (status "ubah") supaya minggu itu bisa diarsipkan ulang sebelum dihapus dari Appwrite.
- Tes: `tools/uji-absen-selfie.mjs` (26 tes baru: pengelompokan, arsip dan sekolah lain tidak disentuh, pilihan dipertahankan, guru dan peran lihat ditolak, konfirmasi dulu, gagal server, klik ganda, tiga salinan, arsip dibuka kuncinya). Semua uji proyek lolos (80 dari 80).

## Absen selfie: siswa masih bisa absen pulang dua kali
- **Penyebab utama (balapan data)**: saat siswa menekan Kirim, kartu Beranda sedang membaca absen hari ini dari server. Hasil baca yang dimulai SEBELUM absen terkirim tidak memuat catatan baru itu, dan penggabungan membuang catatan lokal yang sudah tersinkron tetapi tidak ada di hasil baca. Absen Pulang jadi "hilang" dari daftar, tombol Kirim terbuka lagi, dan siswa mengirim selfie kedua (jam sama, foto beda). Kini `aksGabung` mempertahankan catatan yang ditulis sesudah pembacaan dimulai, dan pembacaan ditunda selama pengiriman berjalan.
- **Server menolak duplikat**: absen selfie kelas memakai ID tetap `k_<tanggal><m|p|i|s><id siswa>` (satu catatan per siswa, tanggal, dan jenis). Pengiriman kedua dari perangkat atau tab lain ditolak server (409); catatan pertama tidak ditimpa, salinan lokal dibuang, siswa diberi tahu dan data dimuat ulang. Catatan lama ber-ID acak tetap berfungsi (409 pada ID acak tetap diperbarui seperti sebelumnya, `js/pkl.js`).
- **Daftar guru**: catatan Masuk/Pulang yang ganda (data lama) diberi tanda "(ganda)". Rekap bulanan dan Laporan orangtua sudah menghitung per siswa per hari (Laporan memakai jam pulang terakhir), jadi angkanya tidak berubah.
- Tes: `tools/uji-absen-selfie.mjs` (balapan baca-kirim tereproduksi lalu lulus, ID tetap, penundaan baca) dan `tools/uji-pkl.mjs` (409 pada ID tetap vs ID acak). Semua uji proyek lolos (80 dari 80).

## Absen selfie: tombol Arsip mingguan dikunci menurut status minggu (selaras arsip otomatis)
- **Status per minggu dan sekolah**: belum diarsipkan, terarsip, ada catatan baru/berubah, terhapus, minggu berjalan, memuat, gagal baca. Status dibaca dari arsip Drive yang termuat, jadi minggu yang diarsipkan oleh **arsip otomatis (cron Senin)** langsung terkunci tanpa admin menekan apa pun.
- **Arsipkan ke Drive**: terkunci (label "Sudah diarsipkan ✓") bila minggu sudah terarsip atau terhapus, dan selama minggu belum selesai. Terbuka lagi bila ada catatan baru yang belum masuk arsip (sinkron terlambat) atau hapus melaporkan catatan berubah.
- **Hapus dari Appwrite**: aktif hanya bila minggu sudah terarsip dan tidak ada catatan baru. Terkunci (label "Sudah dihapus ✓") sesudah penghapusan tuntas tanpa yang gagal atau berubah; tanda disimpan di perangkat (`tbsm_aka_status`) agar tetap terkunci sesudah muat ulang. Hapus yang gagal sebagian tetap bisa diulang.
- Penjagaan juga di logika aksi (bukan hanya tombol nonaktif), klik ganda saat proses diabaikan, dan keterangan status tampil di bawah tombol.
- **Bug**: dialog konfirmasi Hapus tidak menjalankan penghapusan (`uiOk` hanya menjalankan ulang aksi lewat parameter ketiga, di sini `null`). Kini aksi dijalankan ulang sesudah OK.
- Tes: `tools/uji-absen-selfie.mjs` memakai tiruan `uiOk` yang setia pada `js/dialog.js`; 16 tes baru untuk kunci arsip/hapus. Semua uji proyek lolos (80 dari 80).

## Absen selfie: perbaikan hasil uji sisi siswa (kamera, selfie terbawa, keyboard, tombol Kirim)
- **Kamera tersembunyi (paling penting)**: kamera dalam aplikasi (`.ld-ov`, z-index 1000) terbuka di BELAKANG lembar absen selfie (z-index 3000), jadi Ambil selfie terlihat tidak berfungsi dan tombol rana tertutup. `css/absen-selfie.css`: `.aks-ov~.ld-ov{z-index:3200}`.
- **Selfie Masuk terbawa ke Pulang**: pindah jenis Masuk ke Pulang (atau sebaliknya) tidak mengosongkan foto, jadi selfie yang sama bisa dikirim dua kali. Kini tiap jenis hadir wajib selfie baru; Izin dan Sakit tetap boleh berbagi foto surat.
- **Keyboard menutup sendiri**: saat GPS tiba, seluruh lembar dirender ulang dan kolom Keterangan kehilangan fokus. Kini hanya catatan lokasi yang diperbarui (`data-aks-gps`), dan render ulang lain memulihkan fokus dan kursor.
- **Tombol Kirim**: terkunci dan berlabel "Mengirim…" selama proses, termasuk selama cek lokasi (sampai 12 detik); Tutup, Batal, dan tombol foto ikut terkunci. Bila gagal, tombol terbuka lagi.
- **Jenis yang sudah tercatat**: chip bertanda ✓, baris "Tercatat hari ini", dan Kirim menjadi "Masuk sudah tercatat" (dinonaktifkan).
- **Izin/Sakit**: kolom Keterangan (wajib) dipindah di atas foto (opsional) supaya tidak terdorong keluar layar di HP kecil (360x640). Kotak foto lebih kecil.
- **Umpan balik**: toast sesudah absen menyebut bila ditandai terlambat atau di luar zona sekolah (dulu hanya guru yang melihat tandanya).
- **Tanggal ramah baca** ("Senin, 7 Desember 2026") di kartu Beranda dan lembar.
- **Tata letak dan tap target**: tombol tunggal (Ambil selfie) selebar penuh; tombol, chip, dan tautan di lembar minimal 44 px; kotak foto dibatasi 42% tinggi layar.
- **Guru**: Cabut link dan Bagikan ke grup memakai dialog dalam aplikasi (`uiOk`) bukan `confirm` bawaan; pesan WhatsApp memakai nama sekolah aktif (dulu selalu "SMK Medina", salah untuk Darul Fatwa); tombol Link di tabel rekap punya `aria-label` dengan nama siswa.
- Diuji di Chromium (kamera dan GPS tiruan) pada lebar 360 dan 390 px. `tools/uji-absen-selfie.mjs`: 14 tes baru dan 1 disesuaikan.

## PKL: guru hanya melihat bengkel yang dibimbingnya
- Tab Tempat PKL untuk peran Guru kini bernama "Bengkel bimbingan saya" dan hanya memuat tempat yang punya penempatan siswa (selain Dibatalkan) atau monitoring atas nama guru itu, ditambah tempat yang ia tambahkan sendiri (kolom baru `dibuatOleh`, juga terisi pada impor Excel). Admin tetap melihat semua tempat.
- Penempatan tidak dibatalkan memakai `guruId`; bengkel tanpa siswa bimbingan guru itu tidak tampil. Tes: `tools/uji-pkl.mjs` (3 tes baru), `tools/uji-pkl-xls.mjs` disesuaikan.

## Header halaman dalam (belum digulir) disamakan dengan header mini
- Sebelumnya hanya header yang sudah digulir (`.mini`) yang memakai nama lengkap dan baris peran sendiri; header halaman dalam di posisi atas masih memotong nama ("Tubagus Hida…") dan menaruh peran sebaris dengan nama. Kini `header.top:not(.big)` memakai tata letak yang sama: nama lengkap (dikecilkan agar satu baris oleh `hdrMuatNama`), tombol Segarkan di kanan, peran di baris sendiri, bar status jaringan (`.netslot`) paling bawah. Menggulir hanya mengurangi jarak atas dan bawah.
- Diuji di lebar 320 dan 360 px: nama pendek, sedang, dan sangat panjang, peran tunggal dan ganda, dengan pil sekolah dan bar status.

## Nama di header muat satu baris
- `hdrMuatNama()` di `js/ui.js`: nama lengkap di header Beranda dan header mini dikecilkan bertahap (batas bawah 13 px Beranda, 12,5 px mini) sampai muat satu baris. Bila tetap tidak muat (nama sangat panjang), nama turun ke baris berikutnya (Beranda dua baris, mini sampai tiga baris). Diukur ulang saat render, saat header berubah ke/dari mini, saat font selesai dimuat, dan saat layar diputar.
- Header mini: lebar kolom nama tetap (`flex:1 1 0`) agar ukuran huruf tidak bergantung panjang nama; diperiksa di lebar 320, 360, dan 412 px dengan nama pendek, sedang, dan sangat panjang, peran tunggal dan ganda, serta pil sekolah.

## Header Beranda berbaris, header mini dengan baris peran, riwayat hanya dari perangkat
- **Header Beranda** (`css/ux.css`): "Halo," satu baris, nama lengkap (dengan gelar) di baris berikutnya, boleh dua baris. Saat digulir, header mini tetap seperti sebelumnya.
- **Header mini**: peran tampil di baris sendiri di bawah nama (pil kecil, tetap bisa diketuk untuk ganti peran); tombol Segarkan tetap di kanan nama. Pil sekolah dan kelas tetap disembunyikan. Header mini kini sedikit lebih tinggi daripada sebelumnya karena baris peran.
- **Terakhir dibuka**: sumber tunggal `window.riwayatMenu()` di `js/menu-dasbor.js`, yang hanya membaca `localStorage` perangkat (kunci `tbsm.menu.recent.<id akun>`), disaring (teks, tanpa ganda, maks 6). `js/ux.js` (kartu di Beranda) memakainya; tidak ada data server atau akun lain. Uji `tools/uji-ux.mjs` 31 menjadi 39 pemeriksaan.

## Header mini, kartu profil menu, dan kunci Hapus PKL untuk peran hanya-lihat
- **Hapus PKL terkunci** (`js/kepsek.js`, `js/pkl.js`): aksi `pkl-del` tidak dikenali penjaga hanya-lihat, sehingga tombol Hapus di PKL (tempat, penempatan, monitoring, nilai, jurnal) tampak aktif bagi Pengawas Sekolah dan Kepala Sekolah dan baru ditolak setelah dikonfirmasi. Kini nama aksi berakhiran `del` ikut dikenali (`ld-del`, `lk-foto-del`, `ob-del`, `obu-del` juga), tombolnya diredupkan, berstatus `aria-disabled`, diberi keterangan *Terkunci: Peran ini hanya dapat melihat data.*, dan tombol merah berubah abu-abu agar jelas terkunci. `pkDel` ikut menolak sebagai penjaga kedua.
- **Header mini** (`js/ui.js`, `css/ux.css`, `css/app.css`): menampilkan nama lengkap (maksimal dua baris, dengan gelar) dan tetap memuat tombol Segarkan; pil peran, sekolah, dan kelas tetap disembunyikan. Header besar di Beranda yang diringkas saat digulir kini berbentuk sama (tanpa kata Halo, logo 36 px, jarak bawah 8 px). Header besar dan header biasa tetap memakai nama singkat.
- **Kartu profil di menu** (`js/ui.js`, `css/ux.css`): nama, email, dan peran tersusun tiga baris di sebelah avatar; peran tidak lagi menyempitkan nama dan email di kanan. Peran ganda tetap berupa tombol ganti peran.
- Uji: `tools/uji-lihat.mjs` 108 menjadi 137 pemeriksaan, `tools/uji-ux.mjs` 31 menjadi 36.

## Pengawas Sekolah: penjaga hanya-lihat, teks sesuai peran, menu dan Beranda supervisi
- **Penjaga hanya-lihat ditambal** (`js/kepsek.js`). Dulu Kepala Sekolah dan Pengawas Sekolah masih bisa menerbitkan/menyembunyikan LKPD (`lk-toggle`, `lkt-toggle`), menyembunyikan unit UKK (`ukm-toggle`, `ukf-toggle`), membuka akses latihan (`data-lat`), mengunci, menggandakan, mengimpor, dan mengedit lalu menyimpan lembar Observasi UKK (`data-obe`); layar menampilkan "berhasil" dan data lokal ikut berubah. Kini semua aksi itu ditolak dengan pesan *Peran ini hanya dapat melihat data.* Tombol yang akan ditolak diberi kelas `lihat-off` (redup, `aria-disabled`), kecuali di tab Observasi guru milik Pengawas. Tombol *Kelola lembar* tidak lagi ditampilkan untuk peran hanya-lihat. `window.kpTulisEl` dipakai uji.
- **Teks sesuai peran:** catatan kaki dan teks kosong observasi (`obsCatatan`, `obsKosong` di `js/observasi.js`) tidak lagi menyebut Admin atau mengajak mengetuk *+ Observasi baru* bagi peran hanya-lihat; Observasi UKK tidak lagi menulis "Hanya untuk Admin dan Guru" untuk peran hanya-lihat; Akademik > Guru tidak menyuruh membuka menu Akun bila perannya tidak punya; catatan halaman UKK memakai *Mode pemantau*. Badge di Observasi guru kini *Boleh mengisi supervisi* untuk Pengawas, bukan *Hanya lihat*.
- **Menu Pengawas Sekolah:** kelompok Supervisi dan Nilai dan laporan tampil paling atas (`js/menu-dasbor.js`).
- **Beranda Pengawas Sekolah** (`js/peran-ukk.js`): ringkasan supervisi (observasi saya, guru diobservasi, rata-rata nilai, observasi guru terbaru) menggantikan ringkasan nilai siswa; pintasan diurut Observasi guru, Observasi LKPD Praktik, Observasi UKK, Rekap nilai, Riwayat latihan, CBT Online, Administrasi akademik, Menu; ada catatan bahwa selain Observasi guru semuanya hanya-lihat.
- **Lanjutan setelah dicoba di server sungguhan (Pengawas Sekolah):** (1) CBT Online dan Riwayat latihan menampilkan banner merah `soal_hasil: Peran ini hanya dapat melihat data` karena penjaga fungsi server menolak semua aksi `dok`, termasuk membaca lewat jalur Neon. Kini `dok` dengan `op` `list` atau `get` lolos; `create`, `update`, `delete` tetap ditolak (`js/kepsek.js`). (2) Galat izin Appwrite berbahasa Inggris (`akademik: The current user is not authorized...`) diganti petunjuk berbahasa Indonesia lewat `pesanGalat()` di `js/core.js`, dipakai di Akademik dan Bank soal. (3) Catatan "Belum ada nilai tercatat" tidak lagi muncul di Beranda Pengawas; catatan supervisi memakai kelas `ux-note` sehingga "Terakhir dibuka" tampil sesudahnya. (4) Observasi UKK ikut kelompok Supervisi di menu Pengawas. (5) Subjudul menu Guru untuk peran hanya-lihat tidak lagi "Tugas mengajar saya".
- Uji baru `tools/uji-lihat.mjs` (108 pemeriksaan). Cloud/Appwrite tetap menolak penulisan di sisi server; perubahan ini menutup celah di sisi tampilan.

## Pemindai PDF dihapus
- Dihapus: `js/pindai.js` (pemindai kamera/galeri ke PDF, filter Dokumen/Ajaib/Hitam putih, OCR), `tools/uji-pindai.mjs`, `docs-PINDAI.md`, CSS `.pk-sc*` di `css/app.css`, tile **Pindai PDF** di dasbor admin, tombol **Pindai dengan kamera** dan fungsi `pkScan`, `pkPindaiMandiri`, `pkUnduhPdf`, `pkSuratUnggah` di `js/pkl.js`.
- Surat perjanjian PKL yang sudah terlampir tetap bisa dibuka (*Buka PDF*) dan dilepas; surat baru tidak bisa dibuat dari aplikasi. Fungsi `foto-drive` (`upload kind:'pks'`, `getpks`) tidak diubah.
- `js/muat-malas.js` tetap ada tanpa stub; daftar `muat-malas` di `index.html` kosong. Uji `uji-malas` dan `uji-pkl` disesuaikan; 78 dari 78 uji lolos. `dist/` dibangun ulang.

## Pemindai: hasil lebih tajam, teks miring diluruskan sampai 20 derajat
- `js/pindai.js`: anggaran ukuran per halaman mengikuti batas total PDF (`pdBatasHal`), mutu JPEG minimal 0,56 pada anggaran longgar, resolusi sumber 3600 px dan keluaran 3200 px; halaman penuh teks naik dari sekitar 143 ke 250 DPI pada unggahan server.
- OCR memakai `user_defined_dpi=300` dan menjaga spasi antarkata.
- Pelurusan teks miring: rentang +-6 menjadi +-20 derajat (dulu kertas yang miring 7 derajat ke atas tidak diluruskan sama sekali).
- Uji: `tools/uji-pindai.mjs` 97 menjadi 101 pemeriksaan.

- Business Center Otomotif (halaman #business-center), empat perbaikan UX dan satu tautan baru:
  1. **Tombol Beranda dan back HP**: dulu butuh dua ketukan (back.js ikut menambah entri riwayat saat hash diubah). Sekarang masuk lewat pushState bertanda `bc`, jadi satu ketukan kembali ke beranda dan kartu Business Center tetap terlihat. Tautan langsung ke #business-center juga kembali ke beranda saat back HP.
  2. **Alat bantu naik ke atas**: urutan menjadi alat bantu, gejala, tips, lalu Bedah teknologinya (dulu alat baru muncul setelah sekitar 5 layar gulir).
  3. **Janji "layanan servis" dipenuhi**: tombol utama hero "Layanan servis" menuju https://business-center-tbsm-smk-df.appwrite.network/ (tab baru, rel noopener), dengan catatan pengelolanya SMKS Darul Fatwa.
  4. **Label tidak membingungkan**: kartu di Ruang TeFa kini berisi "Buka Business Center" (halaman pustaka) dan "Layanan servis" (situs luar).
## Alat interaktif baru di beranda: kelistrikan, kode MIL, jarak pengereman, panas pendingin
- Empat alat di Business Center Otomotif (alat jadi 12), tanpa login dan dihitung di HP: **Hitung kelistrikan** (tab Hukum Ohm, Beban lampu, Baterai S/P), **Kode kedip MIL** (kedipan panjang dan pendek ke arti kode Honda PGM-FI), **Jarak pengereman** (aspal kering, basah, licin) dan **Panas pendingin** (kW dari aliran dan kenaikan suhu).
- Alamat langsung `#alat-listrik`, `#alat-mil`, `#alat-rem`, `#alat-panas`. Halaman panduan terkait (motor listrik, multimeter, pengisian dan pengapian, injeksi/ECU, ABS, pendingin) memuat tombol "Buka alatnya".
- Tabel kode MIL kini satu sumber: data `MIL` di `js/publik.js` dipakai alat dan dibaca `tools/bangun-seo.mjs` untuk halaman panduan.
- Uji: `tools/uji-publik.mjs` 301 menjadi 319 pemeriksaan (angka contoh sama dengan halaman panduan: 973 Wh, 39 m, 3,9 kW); `uji-semua` 78 dari 78.

## Dua panduan TBSM baru: pengisian dan pengapian, sistem pendingin
- `sistem-pengisian-pengapian-motor.html`: spul, kiprok, aki, CDI atau ECU, koil, busi; contoh hitung beban listrik, tegangan koil, dan waktu per derajat poros engkol; tabel gejala dan urutan pemeriksaan.
- `sistem-pendingin-motor.html`: pendingin udara dan cairan, radiator, pompa, termostat, kipas, tutup radiator; contoh hitung panas yang dibuang; tabel gejala, perawatan, dan keselamatan.
- Daftar PAGES di `js/publik.js`, SEO dan BAGIAN di `tools/bangun-seo.mjs`, serta daftar cache `service-worker.js` ditambah. Jumlah panduan 17 dan alamat sitemap 21.
- Uji: `tools/uji-publik.mjs` 277 menjadi 301 pemeriksaan; `uji-semua` 78 dari 78.

## UI/UX: area ketuk header dan tombol Ke atas
- Audit 29 layar menu (admin, mode lokal) di lebar 390, 360, dan 320 px: tidak ada layar yang melebar ke samping dan tidak ada galat JavaScript. Temuan: tombol header (Buka menu 36x36, pilih sekolah 68x34, Segarkan 30x34) di bawah 44 px, dan halaman panjang (Peta LKPD 7.900 px, Mata pelajaran 5.100 px) tanpa jalan cepat kembali ke atas.
- `css/ux.css`: area ketuk ketiga tombol header diperluas ke 44 px lewat pseudo-elemen (tampilan tidak berubah).
- `js/ux.js` langkah 7: tombol bulat Ke atas muncul setelah gulir 900 px, memperhatikan reduced-motion, disembunyikan saat ujian (`V.mode==='exam'`, `body.bs-run`) dan saat cetak.
- Tidak diubah: tombol "Hapus semua" di Rekap nilai (hanya tampil di mode lokal, tidak di produksi).

## Ruang Vokasi: merek baru, alamat ruang-vokasi, pintu masuk sekolah
- Merek publik Pakar1501 diganti **Ruang Vokasi** (nama produk), dengan Sistem Pembelajaran dan Asesmen Vokasi (SIPAV) sebagai nama sistem, sasaran SMK/MAK, identitas sekolah dapat dikonfigurasi per sekolah. Halaman Tentang memuat kartu merek (tagline Belajar. Berkarya. Berkompetensi., deskripsi, empat tag) dan struktur nama.
- Aset baru: `assets/og-ruang-vokasi.jpg` (1200x630, bergaya kartu merek), `assets/favicon.png`, `assets/icon-192.png` dan `icon-512.png` (topi wisuda putih di tile, latar biru `#0F2B50`). `assets/logo.jpg` dan `assets/og-pakar1501.jpg` dibuang (`up.sh` ikut menghapusnya dari repo). Palet halaman panduan statis dan `theme-color` beralih ke biru tua.
- Alamat `praktik-tbsm` menjadi `ruang-vokasi` di canonical, og:image, JSON-LD, sitemap, 404, dokumentasi, dan uji. Langkah dan repo pengalih alamat lama: `docs-PINDAH-REPO.md`. `up.sh` menolak jalan bila `origin` masih `praktik-tbsm`.
- Judul tab, kepala layar login, topbar beranda sekolah, judul bagikan, dan nama manifest sekolah memakai Ruang Vokasi. Nama database `tbsm`, kunci `tbsm-*`, dan teks dokumen cetak/ekspor tidak diubah.
- Pintu masuk sekolah `smk-medina/` dan `smk-darul-fatwa/` (dibuat `tools/bangun-seo.mjs` dari `SCH_LIST`): pratinjau tautan hanya satu sekolah dengan logo apa adanya, `noindex`, tidak masuk sitemap, lalu langsung membuka `../?s=`. Ikut terbit di `dist/` dan diperiksa uji CSP.
- Uji: `tools/uji-publik.mjs` 202 menjadi 217 pemeriksaan (pintu sekolah, kartu merek, struktur nama, manifest, aset lama dibuang).

## Muat awal lebih ringan: modul malas (pemindai dokumen)
- `js/pindai.js` (75 KB) tidak lagi dimuat saat aplikasi dibuka. `js/muat-malas.js` memasang stub `pkScan` yang memuat modul saat pemindai pertama kali dipakai (menu PKL: surat perjanjian dan Pindai dokumen), lalu meneruskan pemanggilan. Daftar modul malas ada di `index.html` (`id="muat-malas"`); `tools/rilis.mjs` mengisi hash isinya dan memasukkannya ke cache service worker, jadi tetap jalan offline setelah dimuat sekali.
- Muat awal turun dari 135 ke 134 skrip berurutan. Modul lain sengaja tidak diubah: banyak yang saling memanggil atau menimpa `render` dan `viewKatalog`, sehingga urutan muatnya menentukan perilaku.
- Berkas: `js/muat-malas.js`, `tools/uji-malas.mjs`.

## Keamanan penerbitan: dist/, Content-Security-Policy, uji di CI
- GitHub Pages kini menerbitkan folder `dist/`, bukan seluruh repo. `tools/bangun-dist.mjs` hanya menyalin berkas publik (halaman, `js/`, `css/`, `assets/`, manifest, service worker, tiga templat `.xlsx` yang diunduh aplikasi). `appwrite.json`, `functions/`, `tools/`, `*.sql`, `up.sh`, `docs-*.md`, README, dan CHANGELOG tidak lagi terbit.
- Tiap halaman HTML di `dist/` mendapat `<meta http-equiv="Content-Security-Policy">` (`tools/csp.mjs`). Skrip inline diizinkan lewat hash isi, tanpa `unsafe-inline` untuk skrip. Halaman panduan statis tidak boleh memuat skrip luar dan hanya boleh menghubungi server sendiri; `index.html` dan `laporan.html` boleh memuat jsdelivr/cdnjs dan menghubungi Appwrite, Nominatim, dan data bahasa Tesseract.
- Atribut inline yang akan diblokir CSP diganti: `onload`/`onclick` di `index.html` menjadi `js/awal.js`; tiga `onsubmit="return false"` dihapus (penangan submit di `js/ui.js` sudah memanggil `preventDefault`).
- Nama cache service worker kini ikut berganti bila `tools/csp.mjs` berubah, supaya perangkat yang sudah memasang aplikasi mengambil halaman ber-CSP.
- CI menjalankan semua `tools/uji-*.mjs` lewat `tools/uji-semua.mjs` (72 uji, ditambah `tools/uji-csp.mjs`). `tools/uji-pra.mjs` kini keluar tegas karena pewaktu nyata menahan prosesnya.
- `firebase.json`: daftar `ignore` ditambah (docs, SQL, `tools/`, `functions/`); `templates/**` tidak lagi diabaikan karena aplikasi mengunduh templat impor dari sana.

## Login beranda: popup ringkas dengan animasi
- Form login tidak lagi tertanam di halaman beranda (tanpa `?s=`). Tombol **Masuk** di bilah atas membuka popup: sheet dari bawah di HP, kartu di tengah di layar lebar, dengan latar buram, animasi muncul/tutup, dan getar saat gagal.
- Subjudul "Untuk guru, siswa, penguji eksternal UKK, dan pengawas sekolah." dihapus.
- Isi popup hanya Email, Kata sandi (tombol Lihat), dan Masuk. Tutup lewat tombol X, ketuk latar, Esc, atau tombol Kembali. Galat tampil di dalam popup, email tetap terisi, tombol menampilkan indikator saat memproses. Animasi dihormati `prefers-reduced-motion`.
- Berkas: `js/publik.js`, `css/publik.css`, `tools/uji-publik.mjs` (202 uji). Tautan `#masuk` dan mode `?s=` tidak berubah.

## Modul Ajar: sinkron ke Neon, ekspor/impor JSON
- Isian modul ajar kini tersimpan juga di Neon (tabel `modul_ajar`, dibuat otomatis) lewat fungsi `akun-admin`: aksi `maSimpan`, `maBaca`, `maDaftar`, `maHapus`; hanya guru dan admin, tiap pengguna hanya miliknya. Berkas mandiri `functions/akun-admin/src/modul-ajar.js` (tidak tertimpa `gabung-cbt`); `main.js` hanya menambah satu `import` dan satu `if`.
- Klien: ambil dari server saat dibuka, kirim 1,5 detik setelah mengetik, penguncian versi (409) dengan pilihan pakai server atau timpa, status di bilah atas, tetap jalan offline atau tanpa Neon. Data lokal versi sebelumnya (tanpa penanda sinkron) tidak ditimpa diam-diam.
- **Ekspor modul ini / semua** dan **Impor JSON** (`tbsm-modul-ajar`); semua isian dari impor, server, dan penyimpanan dirapikan (`rapikan`) agar jenis data salah tidak merusak tampilan.
- Berkas: `neon-modul-ajar.sql`, `tools/uji-modul-ajar-sinkron.mjs` (33 uji), `functions/akun-admin.tar.gz` dibangun ulang. Tanpa variabel atau scope baru.

## Modul Ajar per LKPD dari Matriks LKPD (Permendikdasmen 1/2026, Pembelajaran Mendalam)
- Tombol **Modul ajar** di Peta LKPD (kartu dan tabel). Lembar 5 langkah: Identifikasi, Desain, Pengalaman (per pertemuan: awal, memahami, mengaplikasi, merefleksi, penutup, dengan prinsip), Asesmen, Periksa dan cetak. Data matriks (kode, TP, elemen CP, kelas, JP, SKKNI, jumlah pertemuan dari JP per pertemuan kelas) terisi otomatis; isi awal mengikuti jenis LKPD.
- Daftar periksa: tiga komponen wajib (tujuan, langkah, penilaian) dan empat anjuran. Cetak/simpan PDF, salin teks, setel ulang. Simpan di `localStorage` per perangkat; belum ke Appwrite.
- Berkas: `js/modul-ajar.js`, `tools/uji-modul-ajar.mjs` (121 uji), `docs-MODUL-AJAR.md`; `index.html` dan `service-worker.js` diperbarui oleh `tools/rilis.mjs`.

## Observasi UKK: edit lembar kelas XII dan kriteria penilaian
- Lembar Observasi 1-4 (kelas XII) kini dapat diedit dan dikembalikan ke bawaan lewat Kelola lembar; lembar baru kelas XII juga bisa dibuat.
- Kartu **Kriteria penilaian** di Kelola lembar: batas Cukup/Kompeten/Sangat Kompeten (bawaan 61/75/91) dapat diatur admin. Observasi baru menyimpan salinan batas (`payload.kr`) sehingga observasi lama tidak bergeser. Berkas: `js/observasi-ukk.js`, `js/observasi-editor.js`, `js/ukk-akhir.js`, `docs-OBSERVASI-UKK.md`.

## Observasi UKK: unduh lembar kosong (PDF)
- Tombol **Lembar kosong** di daftar Observasi UKK: PDF lembar observasi tanpa data (satu lembar atau semua lembar tingkat itu) untuk dicetak dan diisi tangan. Mengikuti sekolah aktif (nama, tahun, kota tanda tangan). `obuPdf` dipecah menjadi `obuPdfLembar` dan `obuPdfFooter`; PDF observasi tersimpan tidak berubah. Berkas: `js/observasi-ukk.js`, `docs-OBSERVASI-UKK.md`.

## Menu dan Pengaturan dirapikan; panel Tampilan memakai tema terang/gelap
- Pengelompokan: "Pengaturan" lama menjadi **Sistem dan acuan** (acuan, akun, hapus nilai, log audit, sinkronisasi), dan "Akun dan aplikasi" menjadi **Pengaturan** (Tampilan, ganti sandi, segarkan, perbarui) berikon roda gigi. Key `sys` dan `app` tidak berubah.
- Laci menu: kelompok tertutup menampilkan subjudul nama menunya, tombol **Buka semua / Tutup semua**, `aria-controls` dan `role="group"`. Cari menu mengenali kata lain (`MENU_KATA`: "password", "tema gelap", "magang"), semua kata harus cocok, Enter membuka hasil pertama, Esc mengosongkan, jumlah hasil ditulis.
- Panel Tampilan: tiga kelompok bernama, setelan baru **Warna aplikasi** (Ikut perangkat / Terang / Gelap, lewat `data-theme`, juga mengganti `theme-color`), penanda "diubah", tombol Kembalikan aktif hanya bila ada yang diubah, perubahan langsung terlihat di belakang panel, tanpa menyusun ulang panel saat memilih. Fokus terkunci, Esc dan tombol Back HP menutup, gulir halaman dikunci, di layar lebar tampil di tengah. `index.html` memasang tema lebih awal agar tidak berkedip.
- Uji: `tools/uji-menu.mjs` (+7), `tools/uji-tampilan.mjs` baru (15). Diuji juga di Chromium (laci dan panel, HP dan desktop): 31 pemeriksaan lulus.

## SEO dimaksimalkan (beranda Pakar1501, 10 panduan, tentang, 404)
- Judul semua halaman paling panjang 60 huruf dan deskripsi 110 sampai 160 huruf (sebelumnya judul sampai 82 huruf dan deskripsi panduan hanya 50 sampai 110). `tools/bangun-seo.mjs` berhenti bila batas dilanggar.
- Gambar pratinjau **1200x630** baru (`assets/og-pakar1501.jpg`, 113 KB, foto Kang Nono) dengan `og:image:width/height/alt` dan kartu Twitter `summary_large_image` + `twitter:image`; sebelumnya ikon 512 persegi dan tanpa gambar Twitter di panduan.
- Data terstruktur: `Person` (Kang Nono) dan `Organization`, `image`, `mainEntityOfPage`, `author` pada tiap artikel; `FAQPage` pada 6 panduan dan beranda (pertanyaannya tampil di halaman); beranda ditambah `WebPage`, `offers` gratis, dan daftar 10 panduan; `tentang.html` kini `AboutPage` dengan NPSN kedua sekolah dan breadcrumb.
- Halaman baru **Teknologi motor terbaru** (`teknologi-motor.html`): 16 topik injeksi, motor listrik, ABS, dan fitur pintar dari data `TEK`, yang sebelumnya hanya tampil lewat JavaScript di beranda.
- Isi halaman: jejak halaman, byline penulis dan tanggal pembaruan, daftar isi dengan `id` pada tiap h2, `hreflang`, `max-snippet`/`max-image-preview`, tautan footer ke beranda dan peta situs. `tentang.html` kini menaut ke semua 10 panduan (sebelumnya 5 dari 9).
- `404.html` baru (`noindex`, tautan absolut) untuk alamat yang tidak ada; `sitemap.xml` 12 alamat dengan tanggal terbaru; `<noscript>` dan JSON-LD beranda disinkronkan dari `PAGES` oleh generator.
- Uji `tools/uji-publik.mjs`: 113 menjadi 195 pemeriksaan (panjang judul dan deskripsi, gambar pratinjau, hreflang, tautan daftar isi, FAQ tampil, sitemap, 404, tentang, beranda).

## Absen selfie: cegah absen ganda, rapikan daftar harian
- `js/absen-selfie.js`, `js/pkl.js`: ketukan Kirim berulang saat pengiriman masih berjalan kini diabaikan (`AKS.kirim`, `PK.kirim`). Sebelumnya satu siswa bisa tercatat Masuk 2-3 kali dalam menit yang sama bila jaringan lambat. Bila pengiriman gagal, muncul pesan dan siswa bisa mengirim lagi.
- `css/absen-selfie.css`: pada daftar selfie harian, kolom nama minimal 150 px; foto turun ke baris berikutnya bila tidak muat (nama tidak lagi terpotong per kata saat ada banyak foto).
- Data ganda yang sudah tercatat sebelumnya tidak diubah.

## Selfie dan foto bukti lewat kamera langsung (tanpa galeri ponsel)
- `js/lkpd-drive.js`: `ldOpenCam(cb, mode)` menerima mode `'user'` untuk kamera depan (selfie, pratinjau dicerminkan); bawaan tetap kamera belakang (foto bukti). Hasil dibungkus File dengan `lastModified` saat dipotret, sehingga cek "selfie harus baru" tetap lolos. Input cadangan (`capture`) mengikuti kamera yang diminta.
- `js/absen-selfie.js` (Absen selfie kelas) dan `js/pkl.js` (Absen PKL): tombol Ambil selfie / Ambil foto kini membuka kamera langsung di aplikasi: masuk/pulang memakai kamera depan, foto surat/bukti memakai kamera belakang. Foto tidak disimpan ke galeri, jadi tetap bisa saat memori ponsel hampir penuh. Bila kamera langsung tidak tersedia (izin ditolak, bukan https), otomatis jatuh ke aplikasi kamera perangkat seperti sebelumnya.
- Absen selfie kelas, izin/sakit: tombol baru **Pilih dari galeri** untuk surat lama (perilaku sebelumnya tetap ada).
- Foto bukti LKPD dan UKK tidak berubah (sudah kamera belakang).

## UKK: Latihan dan Ujian hanya menyimpan hasil terbaik
- `js/ukk-kelola.js`: `ukkTerbaik` kini berlaku untuk mode Latihan maupun Ujian: satu data terbaik per siswa per unit, dihitung terpisah untuk tipe Latihan dan Penilaian (nilai sama: yang terbaru). Daftar hasil, rata-rata, dan ekspor Excel unit memakai data itu.
- `ukkGabungAdmin` (Tata Kelola UKK > Gabungkan nilai terbaik) kini menggabungkan percobaan ganda Latihan dan Ujian; percobaan lain dihapus dan jumlah percobaan dicatat pada data yang tersisa (kesempatan ujian tetap benar).
- `js/ukk-akhir.js`: nilai unit pada Nilai Akhir UKK memakai hasil terbaik (sebelumnya terbaru). Observasi tetap memakai yang terbaru.
- Siswa tetap hanya boleh membuat data hasil (izin server), jadi data ganda baru terhapus fisik saat admin menjalankan Gabungkan nilai terbaik.

## Koreksi guru: lembar kerja dan lembar observasi UKK kelas XII (UKK-1 sampai UKK-4)
- `js/data.js`: aspek dan standar 48 butir diganti sesuai berkas koreksi (Lembar_Kerja_UKK_Kelas_XII_Koreksi.xlsx). Aspek kini berawalan "Memeriksa" (UKK-4: sebagian "Merangkai dan memeriksa"). Nilai antara dua angka ditulis dengan tanda "–".
- `js/ukk-aturan.js`: baterai 12,3-12,8 V; oli mesin 0,8 L dan oli transmisi 0,12 L (tanpa 0,9 L / 0,14 L, kini butir campuran: angka dan kondisi oli); tekanan bahan bakar hanya 294 kPa dan tidak bocor (syarat aliran 98 cm3 dihapus); kampas rem depan (UKK-3-2) kini berangka, batas servis min. 2 mm.
- `js/observasi-ukk.js`: 48 aspek bagian B pada Observasi 1 sampai 4 disamakan dengan aspek dan standar unit (petunjuk memuat standar).
- UKK-1 no. 16 disamakan menjadi "Memeriksa kerja (tekan-lepas) shock belakang". UKK-3 no. 9 kini berbunyi sama dengan no. 7 (jarak main bebas pedal rem belakang 20-30 mm), sesuai koreksi.
- Hasil lama tetap tersimpan; di Analisis butir, hasil yang dibuat sebelum perubahan tampil sebagai "versi lama" karena butir dicocokkan lewat teks judul. Unit yang pernah disimpan dari editor (salinan penimpa) perlu Kembalikan bawaan agar memakai isi baru.

## Butir lembar kerja dan lembar observasi UKK kelas XII ditulis sebagai kalimat kerja
- `js/data.js`: judul 48 butir UKK-1 sampai UKK-4 (16 + 9 + 13 + 10) diubah dari frasa benda ("Baterai", "Puli primer", "Rem depan: ...") menjadi kalimat perintah berawalan kata kerja dasar (Periksa, Ukur, Setel, Ganti, Bersihkan, Lepas, Pasang), mis. "Periksa tegangan baterai". ID butir, urutan, standar, aturan angka (`UKK_ATURAN`), dan butir kritis tidak berubah, sehingga cara menilai tetap sama.
- `js/observasi-ukk.js`: 30 aspek proses kerja (bagian B) pada Observasi 2 (CVT, 7 aspek), Observasi 3 (Rem, 13), dan Observasi 4 (Bodi, 10) diubah dari frasa benda ("V-belt (lebar dan keausan)", "Rem depan: ...", "Lampu sein: ...") menjadi kalimat kerja berawalan Memeriksa, Mengukur, atau Menyetel, mengikuti bentuk Observasi 1 dan bagian A, C, D yang sudah berawalan kata kerja. Nomor aspek (ID `u<nomor>`), petunjuk, jumlah aspek, dan rumus nilai tidak berubah, sehingga observasi yang sudah tersimpan tetap menempel pada aspek yang sama dan PDF/Excel memakai teks baru. Observasi kelas X dan XI tidak diubah.
- Judul kolom tabel tetap "Komponen". Hasil lama tetap tersimpan; di Analisis butir, hasil yang dibuat sebelum perubahan tampil sebagai "versi lama" karena butir dicocokkan lewat teks judul.

## Dialog "Instal" di beranda Pakar1501 tidak lagi berlogo Medina
- Penyebab: sekolah yang diingat di perangkat (`tbsm-sch`) dipakai untuk memilih manifest dan ikon, baik oleh skrip di `<head>` `index.html` maupun oleh `schTerap()` di `js/sekolah.js` (yang juga mengganti judul tab). Kini beranda tanpa `?s=` dan belum masuk selalu memakai `manifest.json`, `assets/icon-192.png`, dan judul Pakar1501. Setelah masuk, atau lewat `?s=df` / `?s=medina`, identitas sekolah tetap dipakai.
- Diuji di Chromium: `/` dengan sekolah tersimpan Medina tetap berikon dan manifest Pakar1501; `?s=` tetap berikon sekolahnya.

## Ikon Pakar1501 menggantikan logo Medina di layar muat dan pemasangan
- `assets/icon-192.png`, `assets/icon-512.png` (layar muat, manifest `manifest.json`, og:image) dan `assets/logo.jpg` (favicon halaman panduan) sebelumnya berisi logo SMKS Medina. Kini ikon Pakar1501: foto figur Kang Nono dalam lingkaran di atas indigo `#2C3E8F`. Ikon sekolah (`*-df-*`, `*-medina-*`) tidak berubah.
- Logo layar muat diberi sudut membulat.

## Layar muat tanpa nama sekolah di beranda Pakar1501; foto profil tersedia offline
- Penyebab: skrip layar muat di `index.html` memakai sekolah yang diingat di perangkat (`tbsm-sch`) bila alamat tanpa `?s=`, sehingga muncul "KBM Praktik TBSM / SMKS Darul Fatwa" lalu berganti ke beranda Pakar1501. Kini hanya `?s=` yang dipakai.
- `assets/kang-nono.jpg` ditambahkan ke `LOCAL` di `service-worker.js` (cache offline). Diuji di Chromium: layar muat benar pada 4 kasus dan foto tampil saat offline.

## Beranda pribadi: profil dirapikan, lipatan FAQ dipoles, bagian sekolah dihapus
- Dihapus dari beranda tanpa `?s=`: judul "Anak sekolah? Masuk lewat sini" dan kartu SMKS Darul Fatwa / SMKS Medina. Tautan `?s=df` dan `?s=medina` tidak berubah.
- Profil Kang Nono ditata ulang (`profilHtml` di `js/publik.js`, `css/publik.css`): monogram bercincin indigo, kutipan serif miring, daftar fakta rapat kiri dengan sekolah per baris dan chip Fokus.
- Lipatan Pertanyaan umum: gaya garis tipis dengan pertanyaan serif, tanda plus berputar, satu terbuka sekaligus, isi turun halus, fokus keyboard jelas, hormati reduced motion. Kotak "Buat bengkel" di Bedah teknologinya bergaris indigo.
- `tools/uji-publik.mjs` disesuaikan (112 pemeriksaan). Regresi penuh bersih.

## Lembar pilihan (bank-pilihan.js): UI/UX dimaksimalkan, satu pembangun untuk select dan mapel
- `js/bank-pilihan.js` ditulis ulang: lembar select dan lembar Mata pelajaran kini memakai satu pembangun (`lembar`), jadi perilakunya sama dan mapel ikut mendapat kotak Cari (8 pilihan atau lebih).
- Tampilan: tanda centang pada pilihan terpilih (bukan hanya warna), pegangan geser di atas lembar, judul lebih jelas, tombol Tutup 40px, hover/tekan/fokus, pilihan nonaktif tampak nonaktif; di layar lebar (720px ke atas) lembar tampil di tengah.
- Pencarian: semua kata harus cocok (urutan bebas), huruf besar dan aksen diabaikan, Enter memilih hasil pertama, kotak Cari menyebut jumlah pilihan. Pada mapel, bila tidak ada yang cocok, tombol bawah menjadi "Pakai ... sebagai mapel baru" dan langsung mengisi kolom.
- Keyboard dan aksesibilitas: panah, Home/End, PageUp/PageDown, ketik huruf untuk melompat, Tab terkunci di dalam lembar, Esc menutup, fokus kembali ke select asal, `role=dialog/listbox/option/status`.
- Sentuh: geser kepala lembar ke bawah untuk menutup; gulir halaman di belakang dikunci; keyboard layar mengangkat lembar dan membatasi tingginya (visualViewport, dvh); di HP fokus tidak langsung ke kotak Cari agar daftar tidak tertutup.
- Perilaku data tidak berubah: nilai tetap ditulis ke `<select>` lalu `input` dan `change` dikirim. `css/banksoal.css` diperbarui, `tools/uji-pilihan.mjs` ditambah 14 pemeriksaan (43). Diuji juga di Chromium (HP dan desktop): 37 pemeriksaan lulus. Regresi penuh bersih.

## Arsip mingguan otomatis (jadwal di fungsi foto-drive; WAJIB deploy ulang foto-drive + pasang jadwal)
- Tidak perlu fungsi ketiga dan tidak perlu menggabung fungsi: jadwal (cron) dipasang pada fungsi `foto-drive` yang sudah ada. Eksekusi terjadwal tidak punya pemanggil dan tidak punya isi, dan hanya jalur itu yang masuk ke `arsipOtomatis` (`functions/foto-drive/src/arsip.js`, cabang di `main.js`).
- Setiap Senin 01.00 WIB, dua minggu terakhir yang sudah selesai (minggu lalu dan sebelumnya) diarsipkan ke Drive untuk SMKS Darul Fatwa dan SMKS Medina. Dua minggu karena absen yang tersinkron terlambat tetap tertangkap. Arsip idempoten: digabung menurut ID dan dibaca ulang.
- Hanya menulis ke Drive. **Tidak menghapus apa pun dari Appwrite**; tombol Hapus dari Appwrite tetap dijalankan admin.
- Jenis yang diarsipkan dari variabel fungsi `ARSIP_OTOMATIS_JENIS` (bawaan `selfie`; contoh `selfie,pkl,harian`).
- Dibatasi sekali per 6 jam per instans fungsi.
- Pemasangan: lihat `docs-ARSIP-OTOMATIS.md`.
- `tools/uji-arsip-otomatis.mjs` (17 pemeriksaan) baru. `functions/foto-drive.tar.gz` dibangun ulang.

## Laporan ortu: cache link di server dan aksi `bulan` (WAJIB deploy ulang foto-drive)
- `functions/foto-drive/src/laporan.js`: dokumen link (`pkl_nilai` jenis `tautan`) disimpan di memori fungsi 60 detik per token, sehingga banyak panggilan dengan token yang sama membaca dokumen itu sekali. Masa berlaku (`exp`) tetap diperiksa tiap pemakaian dan galat tidak disimpan. Konsekuensi: link yang dicabut guru bisa masih terbaca sampai 60 detik.
- Aksi baru `bulan` (`{action:'bulan', t, minggu:[Senin,...]}`, maksimal 6 minggu, bisa tanpa login seperti `laporan`): hasil tiap minggu sama dengan aksi `laporan`. Laporan bulanan jadi 1 panggilan fungsi (sebelumnya sampai 6).
- `laporan.html`: bulanan memakai aksi `bulan` untuk minggu yang belum ada di cache. Bila fungsi belum dideploy ulang atau panggilan gagal, otomatis kembali ke satu-satu (3 sekaligus) dan tidak mencoba `bulan` lagi selama halaman terbuka. Jadi aman memasang halaman dulu sebelum fungsi.
- `functions/foto-drive.tar.gz` dibangun ulang. `tools/uji-laporan-server.mjs` (12 pemeriksaan) baru, `tools/uji-laporan.mjs` disesuaikan.

## Laporan ortu: hemat panggilan fungsi
- `laporan.html`: minggu yang sudah lewat disimpan di `sessionStorage` (berlaku 30 menit) dan foto selfie yang sudah dibuka disimpan selama tab terbuka. Membuka ulang halaman atau berpindah tab tidak memanggil `foto-drive` lagi untuk data yang sama. `sessionStorage` hilang saat tab ditutup, jadi foto anak tidak tertinggal di perangkat orang tua. Minggu berjalan tetap dibaca ulang (jeda 1 menit).
- Bulanan sudah memuat 3 minggu sekaligus (perubahan sebelumnya). Fungsi server tidak berubah, tidak perlu deploy ulang.

## Absen selfie ikut terhitung di layar Absensi (Kehadiran)
- `js/absensi.js`: untuk jenis Kehadiran, `abBaris` menggabungkan sesi Absensi (scan/manual) dengan absen selfie kelas (`pkl_catat`, jenis `absenkelas`) sebagai **data turunan**; tidak ada dokumen baru yang disimpan. Aturan: status scan/manual lebih utama; selfie hanya mengisi siswa yang belum punya status (masuk = Hadir, izin = Izin, sakit = Sakit; hanya pulang tidak dihitung hadir). Praktik tidak terpengaruh.
- Baris siswa menampilkan "selfie 06:50" (dan "terlambat"). Ringkasan, filter Belum/Hadir/Sakit/Izin/Alpa, "Sisanya Hadir/Alpa", dan bilah bawah memakai data gabungan, sehingga siswa yang sudah selfie tidak ikut ditandai massal. Scan siswa yang sudah selfie dijawab "sudah hadir (selfie …)" tanpa catatan ganda. Mengetuk status lain membuat catatan manual yang menggantikan selfie.
- Saat layar dibuka atau tanggal diganti, catatan selfie tanggal itu dibaca dari server (`AKSX.muatHari`, maksimal sekali per menit per tanggal); tombol **Segarkan** di bawah ringkasan memaksa muat ulang.
- Rekap bulanan dan Excel: sesi manual pada hari yang sama diperkaya selfie, dan hari yang hanya punya selfie menjadi sesi tambahan. Selfie bulan itu diambil dari salinan lokal (`pkLoad` bertahap), tanpa bacaan tambahan yang besar.
- `tools/uji-absensi.mjs`: 10 pemeriksaan baru.

## Lembar guru: baca catatan per tanggal langsung dari server
- `js/absen-selfie.js` (`aksMuatHari`): saat lembar dibuka, saat Segarkan, dan saat tanggal diganti, semua catatan `absenkelas` pada tanggal itu dibaca langsung dari server (indeks `jenis` + `tanggal`), tanpa bergantung pada penanda pembacaan bertahap. Catatan lokal yang belum terkirim tetap dipertahankan; yang sudah tersinkron tetapi tidak ada di server dibuang.
- Keterangan di atas lembar menampilkan "server mengembalikan N catatan tanggal … (M masuk, P pulang)" supaya selisih dengan laporan ortu mudah dilacak. Bila angka ini jauh lebih kecil dari laporan, akun guru kemungkinan tidak berlabel `guru`/`admin` di Appwrite Auth, atau izin koleksi `pkl_catat` berubah.
- `tools/uji-absen-selfie.mjs`: 4 pemeriksaan baru.

## Lembar guru: baca langsung catatan satu tanggal dari server
- `js/absen-selfie.js` (`aksMuatHari`): saat lembar dibuka, saat Segarkan, dan saat tanggal Selfie harian diganti, semua catatan absen kelas pada tanggal itu dibaca langsung dari server (saringan `jenis` + `tanggal`, memakai indeks yang ada), tidak bergantung pada penanda pembacaan bertahap. Catatan lokal yang belum terkirim dipertahankan.
- Keterangan di atas lembar menampilkan jumlah yang dikembalikan server, mis. "server mengembalikan 46 catatan tanggal 2026-12-03 (22 masuk, 24 pulang)", untuk melacak selisih dengan laporan. Galat baca ditampilkan sebagai pesan.
- `tools/uji-absen-selfie.mjs`: 4 pemeriksaan baru.

## Lembar guru: baca catatan per tanggal langsung dari server
- Temuan dari pemakaian XII TBSM: lembar guru hanya memuat sebagian catatan Masuk (Rekap Desember: hanya 2 siswa hadir) sementara laporan menunjukkan 22 masuk; catatan Pulang siswa lain tampil. `js/absen-selfie.js` (`aksMuatHari`): saat lembar dibuka, saat Segarkan, dan saat tanggal diganti, semua catatan `absenkelas` pada tanggal terpilih dibaca langsung dari server (saringan `jenis` + `tanggal`, indeks yang sudah ada), tanpa bergantung pada penanda pembacaan bertahap, lalu digabung ke salinan lokal (yang belum terkirim tidak disentuh).
- Keterangan di atas lembar menampilkan jumlah yang dikembalikan server, mis. "server mengembalikan 46 catatan tanggal 2026-12-03 (22 masuk, 24 pulang)", sehingga bila angkanya tetap tidak cocok dengan laporan, penyebabnya bisa dipersempit (izin akun, bukan pembacaan bertahap).
- `tools/uji-absen-selfie.mjs`: 4 pemeriksaan baru.

## Perbaikan dari pemakaian nyata (XII TBSM)
- Lembar guru: jarak antar kolom di Pengaturan yang terbuka dipulihkan (hilang setelah pelipatan).
- Lembar guru: kartu "Perlu diperiksa" muncul bila daftar siswa tersimpan berbeda dari anggota rombel saat ini, atau ada siswa rombel ini yang absen pada tanggal yang dipilih tetapi tidak ada di daftar (tidak terhitung di rekap). Tombol "Perbarui daftar siswa" menjalankan Simpan pengaturan. Ini diagnostik atas selisih "3 dari 24" di lembar vs "22 dari 24" di laporan.
- Laporan harian: satu baris per siswa (nama + jam masuk di kanan, pulang di bawah nama) menggantikan nama + kumpulan chip yang tinggi.
- Uji: 4 pemeriksaan baru.

## Laporan bulanan lebih cepat
- `laporan.html`: minggu-minggu dalam satu bulan dimuat 3 sekaligus (sebelumnya satu per satu), jumlah pemanggilan fungsi tetap sama. Progres tampil "minggu 3 dari 6".
- `tools/uji-laporan.mjs`: pemeriksaan batas 3 pemanggilan serentak.

## Lembar guru: tombol Segarkan dan waktu pembaruan
- `js/absen-selfie.js`: tombol **Segarkan** di bilah atas lembar guru dan keterangan "Diperbarui pukul HH:MM". Memakai `pkLoad` (pembacaan bertahap, hanya dokumen yang berubah), jadi ringan. Waktu hanya dicatat bila semua koleksi berhasil dimuat; bila sebagian gagal atau offline, tampil peringatan beserta waktu terakhir yang berhasil. Tombol menahan ketukan berulang (10 detik) dan nonaktif saat memuat.
- `tools/uji-absen-selfie.mjs`: 5 pemeriksaan baru.

## Absen selfie: tanda jam HP tidak cocok dengan server
- Tanggal, jam, dan status terlambat absen selfie berasal dari jam HP siswa. `js/absen-selfie.js` (`aksTandaWaktu`) kini membandingkannya dengan waktu terima server (`$createdAt`, WIB). Beda tanggal, atau beda jam lebih dari 15 menit, diberi tanda "Periksa tanggal/jam" pada baris siswa di Selfie harian lembar guru, dan dihitung "N perlu dicek" di ringkasan. Penyebab yang wajar: HP offline saat absen lalu tersinkron belakangan; yang lain: jam HP diubah.
- Hanya penanda untuk guru. Status terlambat dan laporan ortu tetap memakai jam yang tercatat; belum ada koreksi otomatis.
- `tools/uji-absen-selfie.mjs`: 5 pemeriksaan baru.

## Laporan ortu: harian, mingguan, dan bulanan
- `laporan.html`: tiga tab di atas laporan. **Harian** (bawaan) hanya menampilkan siswa yang masuk pada tanggal itu, urut jam masuk, dengan ringkasan "N dari M siswa masuk" dan jumlah terlambat; chip Masuk/Terlambat dan Pulang, ketuk nama untuk foto. Link per siswa menampilkan jam masuk dan jam pulang anak itu. **Mingguan** seperti sebelumnya. **Bulanan** memuat minggu-minggu bulan itu (maks 6, minggu yang belum tiba tidak dibaca), lalu menghitung H/T/I/S/A dengan aturan yang sama seperti server dan lembar guru (satu status per hari, alpa = hari kelas tanpa status), hanya tanggal dalam bulan itu.
- Hanya `laporan.html` yang berubah. Fungsi `foto-drive` tidak perlu dideploy ulang. Minggu lama disimpan selama halaman terbuka; minggu berjalan dipakai ulang maksimal 1 menit.
- `tools/uji-laporan.mjs` (baru): 20 pemeriksaan untuk ketiga mode dan link per siswa.

## Lembar guru Absen selfie kelas dibuat ringkas
- `js/absen-selfie.js` (`aksRenderStaf`): Pengaturan, Arsip mingguan, dan Link report kini terlipat secara bawaan dengan satu baris ringkasan (ketuk untuk membuka). Terbuka otomatis bila ada perubahan belum disimpan atau pesan galat.
- Selfie harian hanya menampilkan siswa yang sudah absen ("N dari M siswa sudah absen"); yang belum cukup satu baris nama lewat tombol "Belum absen (n)", tidak lagi 31 baris "Belum ada catatan".
- Rekap bulanan: baris lebih rapat dan tombol "Link ortu" disingkat "Link". `css/absen-selfie.css` diperbarui.
- Link ortu: setelah dibuat, tombol Salin dan WA langsung muncul di baris siswa pada tabel rekap (tidak perlu menggulir ke bagian Link report); link kedaluwarsa kembali jadi tombol Link. Daftar link di bagian Link report ditata menurun supaya nama tidak menyempit.
- `tools/uji-absen-selfie.mjs`: 8 pemeriksaan baru untuk lembar ringkas.

## Absensi: daftar siswa lebih ringkas, ringkasan bisa menyaring, tombol pindai selalu terjangkau
- `js/absensi.js`: baris siswa dipadatkan dalam satu kartu berdaftar (sekitar sepertiga lebih pendek), dengan garis penanda warna status di tepi kiri. Tombol status terpilih diberi tanda centang dan kontras yang benar; **Izin kini biru**, tidak lagi sama hijau dengan Hadir.
- Ringkasan baru: bilah kemajuan berwarna dan enam penyaring (Semua, Belum, Hadir, Sakit, Izin, Alpa) yang menampilkan jumlah; ketuk untuk menyaring daftar. Nomor urut siswa tetap sesuai daftar penuh. Penyaring kembali ke Semua saat rombel, tanggal, atau jenis berganti.
- Aksi massal **Sisanya Hadir (n)** (baru, dengan konfirmasi) dan **Sisanya Alpa (n)** pindah ke bawah ringkasan, tidak lagi di dasar daftar.
- **Scan kamera** dan **Scan dari galeri** kini di bilah yang menempel di dasar layar dan memuat hitungan "tercatat". Tombol Hapus sesi dan teks bantuan (dilipat jadi "Cara pakai") tetap di bawah daftar.
- Tanggal: kolom tanggal diberi ruang lebih lebar sehingga tidak terpotong, ditambah nama hari lengkap dan tombol ‹ › untuk pindah satu hari.
- Tidak ada perubahan data, koleksi Appwrite, atau fungsi. Nama tindakan lama (`abst`, `abkode`, `abscan`, `abalpa`, `abhapus`) tetap.
- `tools/uji-absensi.mjs`: 10 pemeriksaan baru (ringkasan, penyaring, hari, aksi massal).

## Beranda publik: UI/UX dirapikan, tombol login dikurangi
- Tombol Masuk dikurangi dari 4 menjadi 1 yang terlihat sekaligus: tombol besar di kartu utama. Tombol "Masuk warga sekolah" di kartu sekolah dan tombol melayang di bawah (menutupi isi) dihapus. Setelah kartu utama tergulir, muncul bilah atas tipis berisi nama aplikasi dan satu tombol Masuk kecil (`.pb-top`); keduanya tidak pernah tampak bersamaan.
- Kartu utama: tombol Masuk selebar kartu, "Coba alat bantu gratis" (gulir halus ke alat), tombol Pasang di HP pindah ke kaki halaman, chip dipadatkan agar muat satu baris, dekorasi tidak menimpa tombol.
- Baru: baris statistik (jumlah alat, gejala, istilah, dihitung dari data), saran pencarian (busi, aki, torsi, CVT, rem), panah di kartu alat, subjudul bagian di baris sendiri.
- Tips rawat jadi karusel geser bernomor (tiga kolom di layar lebar); Panduan lengkap jadi daftar ringkas satu kolom dengan panah; deretan gejala diberi pudar tepi; target sentuh minimal 44 px.
- `js/publik.js`, `css/publik.css`, `tools/uji-publik.mjs` (104 pemeriksaan, termasuk jumlah tombol Masuk).

## Hemat kuota baca Appwrite: absen selfie siswa
- `js/absen-selfie.js` (`aksMuatSiswa`): kartu Kehadiran di Beranda hanya memakai absen hari ini, jadi pembacaan `pkl_catat` kini disaring `sid` + `jenis=absenkelas` + `tanggal=hari ini` (1-3 dokumen, bukan seluruh riwayat yang bertambah tiap hari). Jeda muat ulang dinaikkan dari 60 detik ke 10 menit, tetapi 2 menit di jam padat selfie (masuk 06.30-07.00, pulang 14.00-14.30); ganti hari tetap memuat segera. Memakai indeks yang sudah ada (`idx_pkc_sid`, `idx_pkc_jenis`, `idx_pkc_tgl`), tidak perlu mengubah Appwrite.
- `js/pkl.js` (`pkLoad`): menu PKL siswa membaca `pkl_catat` hanya jenis `absen` dan `jurnal`, jadi absen kelas tidak terbaca ulang lewat jalur PKL. Untuk siswa, `pkLoad` tidak lagi mengosongkan `absenkelas` dan `selfiekelas` (dimuat oleh `absen-selfie.js`), supaya kartu Beranda tidak hilang sampai muat ulang berikutnya.
- Tidak berubah untuk guru/admin: pembacaan bertahap dan penuh tiap 24 jam. Untuk memperkecil pembacaan penuh, jalankan Arsipkan ke Drive lalu Hapus dari Appwrite tiap minggu (fitur sudah ada).
- `tools/uji-absen-selfie.mjs`: 8 pemeriksaan baru (saringan, jeda 10 menit, ganti hari, force, pkLoad siswa).

## Absen selfie kelas: laporan mingguan dan arsip Drive
- `functions/foto-drive/src/laporan.js`: aksi `laporan` kini per **minggu** (`minggu` = Senin). Minggu yang sudah diarsipkan dibaca dari arsip Drive TANPA membaca absen dari Appwrite; hanya minggu tanpa arsip yang dibaca dari Appwrite, satu minggu saja. `laporan-foto` menerima `tgl` dan membuka foto dari arsip bila catatannya sudah dihapus dari Appwrite.
- `functions/foto-drive/src/arsip.js`: jenis arsip baru `selfie` (pkl_catat `absenkelas`) untuk `arsip-absen` dan `hapus-arsip` (pola sama dengan PKL: per sekolah dan rombel, dibaca ulang dan dicocokkan, hapus hanya yang tidak berubah), serta aksi `baca-arsip-selfie` (guru/admin) di `main.js`. `foto-drive.tar.gz` dibuat ulang: **redeploy fungsi foto-drive**.
- `laporan.html`: navigasi minggu (bukan bulan).
- `js/absen-selfie.js`: kartu **Arsip mingguan** (admin): Arsipkan ke Drive, Hapus dari Appwrite, Segarkan arsip; arsip dibaca ke memori dan digabung di rekap guru.
- `tools/uji-absen-selfie.mjs` dan `tools/uji-arsip-absen.mjs`: uji minggu terarsip (tanpa pembacaan Appwrite), foto dari arsip, arsip/hapus selfie, hak akses.

## Absen selfie kelas: pengaturan tidak lagi kembali ke awal saat dibuka
- `js/absen-selfie.js`: lembar guru dirender sebelum data pengaturan selesai dimuat, lalu formnya menempel di nilai bawaan (lintang/bujur kosong, radius 150, \"Terima, tandai\") walau status sudah **Aktif**. Menekan Simpan dalam keadaan itu bahkan menimpa pengaturan tersimpan. Kini form dibangun ulang dari data tersimpan begitu tiba, selama belum diubah pengguna (`aksFormSinkron`).
- Koordinat salinan Google Maps yang ditempel ke kolom Lintang kini benar-benar dipecah ke Lintang dan Bujur (sebelumnya tertulis di catatan rilis peta tetapi belum terpasang).
- `tools/uji-absen-selfie.mjs`: 8 pemeriksaan baru.

## Absen selfie kelas: tombol Bagikan ke grup untuk link kelas
- `js/absen-selfie.js`: baris link kelas (bukan Link ortu) mendapat tombol **Bagikan ke grup**. Memakai menu bagikan perangkat (pilih grup WhatsApp), atau wa.me bila tidak tersedia. Ada konfirmasi privasi karena link kelas menampilkan semua siswa; pesan memuat nama rombel dan tautan.
- `tools/uji-absen-selfie.mjs`: 3 pemeriksaan baru.

## Absen selfie kelas: pilih titik sekolah di peta
- `js/absen-selfie.js`: tombol **Pilih di peta** di Pengaturan, memakai pemuat Leaflet + OpenStreetMap yang sama dengan menu PKL (`pkLeaflet`, dimuat hanya saat diketuk). Di peta: ketuk atau geser pin, cari nama tempat/alamat (atau tempel koordinat), tombol Lokasi saya dengan akurasi GPS, dan **geser radius** dengan lingkaran zona yang langsung berubah. **Gunakan titik ini** mengisi Lintang, Bujur, dan Radius di form; pengaturan baru tersimpan setelah tombol Simpan/Aktifkan ditekan.
- Tambahan: koordinat salinan Google Maps ditempel ke kolom Lintang dipecah otomatis ke Lintang dan Bujur; tombol **Hapus titik** untuk mematikan cek zona; pesan status di bawah tombol lokasi.
- `css/absen-selfie.css`: lapisan peta 3300, di atas lembar absen selfie, lembar pilihan, dan toast.
- `tools/uji-absen-selfie.mjs`: 12 pemeriksaan baru (tempel koordinat, pengisian form dari peta, radius, batal, peta gagal dimuat, urutan lapisan).

## Absen selfie kelas: dropdown Rombel dan Absen di luar zona bisa dipilih
- `css/absen-selfie.css`: lembar pilihan dropdown (`.ui-ov`, z-index 1100) dan toast (40) tampil di belakang lembar absen selfie (3000), sehingga Rombel dan \"Absen di luar zona\" tidak bisa dipilih. Kini `.aks-ov~.ui-ov` 3200 dan `.aks-ov~.toast` 3100 (cara yang sama dengan pemindai PDF).
- `tools/uji-absen-selfie.mjs`: pemeriksaan urutan lapisan.

## Login: pesan galat jelas saat fungsi akun-admin bermasalah
- `js/core.js`: bila fungsi `akun-admin` (aksi `profil`) tidak bisa dipakai lalu koleksi `akun` menolak (401), login berhenti dengan pesan penyebabnya dan sesi keluar, bukan teks mentah Appwrite. Alasan teknis tercatat di konsol (`Cloud.fnAlasan`). Galat selain 401 tidak diubah.

## Absen selfie kelas X TSM 1 dan link report untuk orangtua/wali
- `js/absen-selfie.js`, `css/absen-selfie.css`: kartu **Kehadiran saya** di Beranda siswa, tepat di bawah ringkasan nilai, menyatu dengan tombol **Barcode saya**. Hanya muncul untuk siswa di rombel yang diaktifkan guru (bawaan: X TSM 1). Absen Masuk/Pulang dengan selfie langsung dari kamera (berkas lama >10 menit ditolak), jam perangkat, dan GPS; Izin/Sakit boleh tanpa foto. Alur mengacu absen selfie PKL; zona sekolah dan batas jam masuk (terlambat) opsional.
- Guru/admin: kartu **Absen selfie kelas** di menu Absensi (pengaturan rombel, rekap bulanan H/T/I/S/A, selfie harian, pembuatan link). Tanpa koleksi baru: `pkl_catat` jenis `absenkelas`, `pkl` jenis `selfiekelas`, `pkl_nilai` jenis `tautan`.
- `functions/foto-drive/src/laporan.js` (digabung ke fungsi foto-drive, tanpa fungsi baru karena jatah Appwrite 2 fungsi): aksi `laporan` dan `laporan-foto` untuk halaman `laporan.html` tanpa login; aksi lain di foto-drive tetap wajib login. **Execute access foto-drive diubah dari Users ke Any.** Token = ID dokumen `tautan` (hanya terbaca guru/admin), bisa dicabut dan kedaluwarsa. Link kelas menampilkan semua siswa tanpa keterangan izin/sakit; **Link ortu** per siswa menampilkan satu siswa dengan keterangannya. Koordinat GPS tidak pernah dikirim. Foto hanya milik siswa dalam cakupan token.
- `js/pkl.js`: unggah selfie ke Drive juga untuk `absenkelas`. `appwrite.json`: indeks `idx_pkc_tgl` (tanggal) pada `pkl_catat`; tanpa indeks fungsi tetap jalan, hanya lebih lambat.
- `tools/uji-absen-selfie.mjs`: 56 pemeriksaan (cakupan token, privasi, rekap, paginasi, foto, gerbang rombel). Dokumen: `docs-ABSEN-SELFIE.md`.

## SEO: empat halaman panduan baru dan data terstruktur diperbarui
- `tools/bangun-seo.mjs`, `js/publik.js`: halaman statis **cek-aki-motor**, **rasio-gir-motor**, **torsi-tenaga-motor**, **konversi-satuan-motor** (rumus, contoh hitung, tabel acuan, tautan istilah ke kamus), tiga tanya jawab baru di beranda, tanggal sitemap 2026-12-02.
- `index.html`: deskripsi, Open Graph, dan Twitter memuat alat baru; ItemList JSON-LD menjadi 9 panduan; tautan di splash dan noscript. `service-worker.js`: halaman baru masuk cache offline.
- `tools/uji-publik.mjs`: 70 menjadi 97 pemeriksaan (canonical, h1, panjang judul, JSON-LD, sitemap, contoh hitung sama dengan alat). Dokumen: `docs-PUBLIK.md`.

## Beranda publik: alat bertambah menjadi delapan, pencarian cepat, dan interaksi baru
- `js/publik.js`, `css/publik.css`: empat alat baru untuk teknik sepeda motor: **Cek aki dan pengisian**, **Gir dan kecepatan**, **Torsi dan tenaga**, **Konversi satuan** (kolom saling terhubung). Ditambah kolom **Cari cepat** (alat, istilah kamus, gejala), deretan **Motor bermasalah?** yang langsung membuka langkah periksa, tombol **Salin hasil**, tombol **Masuk** melayang saat menggulir, lembar alat bisa ditutup dengan menggeser gagang, dan tautan langsung `#alat-aki`, `#alat-gear`, `#alat-daya`, `#alat-konv`.
- `index.html`: featureList data terstruktur ditambah empat alat.
- `tools/uji-publik.mjs`: dari 54 menjadi 70 pemeriksaan (rumus aki, gir, tenaga, konversi, pencarian, tab awal). Dokumen: `docs-PUBLIK.md`.

## Beranda publik: logo kartu utama dihapus, kartu utama dilengkapi
- `js/publik.js`, `css/publik.css`: logo sekolah di kartu hijau utama dihapus (logo tetap ada di bagian Sekolah kami). Label prodi diberi titik merah penanda, ditambah tiga chip (Gratis, Tanpa login, Data tetap di HP), kartu diberi `aria-labelledby`, fokus keyboard tombol terlihat, dan tombol **Pasang di HP** disembunyikan bila aplikasi sudah terpasang.
- `tools/bangun-seo.mjs`: header 5 halaman panduan statis tanpa logo (halaman dibangun ulang).
- `tools/uji-publik.mjs`: 4 pemeriksaan baru. Dokumen: `docs-PUBLIK.md`.

## Beranda publik: header dihapus
- `js/publik.js`, `css/publik.css`: bilah atas (logo, judul, tombol Masuk) dihapus. Logo sekolah pindah ke atas kartu utama, jarak atas mengikuti area aman layar (poni/status bar), dan akses login tetap lewat tombol **Masuk aplikasi sekolah** di kartu utama.
- `tools/uji-publik.mjs`: memastikan tidak ada `pb-top`. Dokumen: `docs-PUBLIK.md`.

## Penggabungan dua cabang: beranda publik + UKK terbaru dengan akses latihan tertutup
- Dasar: cabang dengan beranda publik, halaman panduan SEO, Pindai PDF, UKK XI-2/XI-3, nilai UKK terbesar, dan penanganan 401 pada data hasil.
- Dari cabang lain: `js/banksoal.js` (pembacaan sesi 30 menit, tombol Kembali terpusat, akses latihan tertutup), `js/akses-latihan.js` (hapus akses = tutup + hapus), uji dan dokumennya, serta 11 entri riwayat perubahan yang hilang.
- Ditambah perbaikan UI/UX (entri di bawah).

## Audit UI/UX menyeluruh: Bank soal, tab geser, area ketuk, istilah Prodi
- `js/ux.js` + `css/ux.css` (bagian 11): blok aksi Bank soal, petunjuk geser pada tab, area ketuk (ringkasan lipatan, pil, kotak centang), footer 12 px, petak beranda guru, panah pada lipatan kecil, tombol nonaktif jelas.
- `js/ui.js`: Unduh Excel/PDF di Rekap nilai nonaktif saat data kosong. `js/alumni.js`: "Jurusan" menjadi "Prodi". `js/lkpd-mode.js`: pengantar LKPD siswa lebih ringkas, spanduk mode Latihan/Ujian tidak lagi muncul di daftar LKPD (hanya di dalam LKPD).
- Uji: `uji-ux` (bertambah), `uji-alumni` disesuaikan. Rincian: `docs-UX.md`.

## Beranda publik: perapian tampilan HP
- `css/publik.css`: ornamen motor di kartu utama dipindah ke kanan bawah agar tidak menimpa teks (terlihat pada tautan `?s=df`), dan tab Kalkulator mesin dipendekkan (Volume cc, Kompresi, BBM, Servis) agar muat satu baris.

## SEO beranda publik: halaman panduan statis, data terstruktur, dan FAQ
- **Lima halaman statis** yang bisa diindeks (`kalkulator-motor.html`, `cek-gejala-motor.html`, `siap-berkendara.html`, `kamus-otomotif.html`, `tips-rawat-motor.html`), dibangun oleh `tools/bangun-seo.mjs` dari data yang sama dengan alat di `js/publik.js` (satu sumber). Tiap halaman punya judul dan deskripsi unik, canonical, Open Graph, JSON-LD (Article atau DefinedTermSet, BreadcrumbList), dan satu h1. Tombol "Buka alatnya" membuka alat interaktif lewat `#alat-kalk`, `#alat-siap`, `#alat-gejala`, `#alat-kamus`.
- `index.html`: judul dan deskripsi baru berisi kata kunci, twitter card, JSON-LD ditambah WebSite, CollectionPage (ItemList panduan), dan featureList; tautan panduan ada di HTML mentah (splash dan noscript), bukan hanya setelah JavaScript jalan.
- Beranda publik: `<main>`, bagian **Panduan lengkap** (tautan `<a>` sungguhan) dan **Pertanyaan umum** (`<details>`). `js/sekolah.js` memakai judul bawaan yang sama agar tidak menimpa judul baru.
- `sitemap.xml` berisi 7 alamat dengan lastmod; `tentang.html` menaut ke panduan; service worker menyimpan halaman baru untuk offline. Uji: `tools/uji-publik.mjs` (50).

## Beranda publik: sesuai link sekolah, Siap berkendara, dan tips hemat BBM
- `js/publik.js`: tautan `?s=df` atau `?s=medina` kini hanya menampilkan sekolah itu (logo di hero, nama di footer, satu kartu sekolah); tanpa parameter, dua sekolah tampil.
- Alat **Lampu indikator** diganti **Siap berkendara**: 10 butir daftar periksa sebelum jalan dengan bilah kemajuan dan tombol mulai ulang.
- Bagian **Untuk warga sekolah** diganti **Tips rawat dan hemat BBM** (6 tips). Uji: `tools/uji-publik.mjs` diperbarui.

## Beranda publik sebelum login dengan alat bantu otomotif
- `js/publik.js` (baru) dan `css/publik.css` (baru): tampilan awal bukan lagi formulir login. Pengunjung melihat hero, **empat alat bantu otomotif gratis** (kalkulator mesin: volume silinder, rasio kompresi, konsumsi BBM, jadwal servis; arti lampu indikator; cek gejala per langkah dengan ceklis; kamus istilah), ringkasan fitur untuk warga sekolah, serta kartu dua sekolah dengan tautan peta dan tombol masuk.
- Login dibuka lewat tombol **Masuk** (alamat `#masuk`, tombol back kembali ke Beranda). Tautan `tentang.html` ke `?s=df#masuk` dan `?s=medina#masuk` langsung ke login sekolah itu. Pengguna yang sesinya masih aktif tetap langsung masuk.
- Semua alat berjalan di perangkat: tanpa server, tanpa data pengguna, ikut tersimpan di cache offline. Lembar alat memakai state `{sheet:'pb'}` sehingga tombol back HP menutup lembar (back.js mengabaikannya). Mode gelap, reduced-motion, dan tombol Pasang di HP dan Bagikan ikut didukung.
- `viewLogin()` dibungkus; layar login lama tidak berubah selain tombol Beranda. Uji: `tools/uji-publik.mjs` (17). Dokumen: `docs-PUBLIK.md`.

## Hemat database reads: siswa hanya membaca LKPD terbit dan aktif
- `core.js` (`muatData`): untuk siswa, `lkpd_modules` dibaca dengan saringan `status=published` dan `active=true` (memakai indeks `idx_lkpd_modules_status`), jadi draf dan LKPD nonaktif tidak lagi dihitung sebagai reads. Guru/admin tetap membaca semuanya. Bila saringan gagal (indeks hilang), otomatis kembali membaca semua modul seperti semula.
- Uji: `uji-baca-bertahap` bertambah (draf tidak terbaca siswa; cadangan saat saringan gagal).

## Lapisan UI/UX: header ringkas, satu baris Kembali, target sentuh, beranda, layar lebar
- Baru `css/ux.css` dan `js/ux.js` (dimuat terakhir, sebelum `rute.js`); layar ujian tidak disentuh. Rincian dan angka audit: `docs-UX.md`.
- Header sub-halaman 154 menjadi 85 px; Kembali dan breadcrumb satu baris; baris konteks tersusun dua baris (sekolah dulu, lalu tahun ajaran).
- Input 16 px / 44 px, target sentuh diperluas, teks minimal 12 px, label otomatis untuk kolom tanpa label, tombol Lihat sandi.
- Beranda: catatan nilai kosong, Kelas saya (siswa), Terakhir dibuka. Layar 1024 px ke atas: wadah 1120 px, pintasan 4 kolom, laci menu panel samping.
- Dari uji di HP: tombol Lanjut ujian tidak terpotong, kepala kartu soal ringkas, jarak formulir admin, kotak peringatan, lencana Soal siap.
- Beranda lebih padat di HP: hero lebih rendah, motor dekoratif disembunyikan, pintasan lebih ringkas, petunjuk geser di Terakhir dibuka.
- Uji: `tools/uji-ux.mjs` (21). Regresi penuh bersih (2762 pemeriksaan).

## Tombol Kembali terpusat di bawah breadcrumb, tanpa tombol ganda
- `js/back.js`: logika "naik satu tingkat" kini satu tabel (`BK_LANGKAH`) dengan `bkLangkah()`, `bkLabel()`, dan `bkKlik()`; tombol back HP dan tombol baru memakai tabel yang sama, jadi konfirmasi dan nonaktif-saat-ujian selalu sama. Tingkat baru yang kini dikenali: rekap absensi, form alumni, detail kompetensi, hub LKPD guru, kelola unit UKK, pratinjau unit, Observasi UKK, nilai akhir UKK, sesi dan soal uraian, PKL (sebelumnya sebagian jatuh ke Beranda).
- `js/breadcrumb.js` + `css/app.css`: tombol `‹ <tujuan>` tepat di bawah breadcrumb (halaman dalam tanpa breadcrumb dapat tombol yang sama di paling atas). Tidak tampil di Beranda, layar formulir/editor, layar penilaian/hasil, dan saat ujian. Nama tujuan mengikuti tingkat yang aktif.
- Dihapus karena ganda: tombol Kembali/‹ Daftar di LKPD (daftar, hub guru, analisis, detail pengumpulan), kelola dan pratinjau UKK, detail dan rekap observasi (guru, v2, UKK), rekap absensi, form alumni, detail kompetensi, nilai akhir UKK, sesi dan soal uraian, serta Riwayat, Atur latihan, dan Hasil di Bank soal dan CBT. Tombol `Kembali` pada soal berurutan menjadi `Sebelumnya`. Dipertahankan: layar gagal kirim CBT, layar penilaian/hasil, Batal di formulir, tombol reset.
- Perbaikan: `js/lkpd-v2-struktur.js` mendeklarasikan ulang `var LKS={...}` sehingga menimpa status hub LKPD guru dari `js/lkpd-staff.js` (`LKS.tab`, `LKS.f`, `LKS.tata` hilang saat dimuat). Kini objek yang ada diperluas dengan `Object.assign`.
- Uji: `tools/uji-back.mjs` (61). Rincian dan cara menambah halaman dalam baru: `docs-KEMBALI.md`.

## Fungsi akun-admin: aksi CBT tidak lagi memanggil users.get dua kali
- `functions/akun-admin/src/main.js`: aksi CBT dilayani sebelum `users.get`; kode CBT sudah memeriksa login dan mengambil pengguna sendiri (`whoami`, dengan cache). Mengurangi panggilan `/v1/users/{id}` per aksi ujian. Perilaku tidak berubah. Uji: `tools/uji-verifikasi-email.mjs` (11).

## Email akun login wajib terverifikasi (opsional) dan skrip pengisian ulang
- `functions/akun-admin/src/main.js`: `setpw` menandai email terverifikasi (akun baru dan lama). Variabel fungsi `WAJIB_VERIF=1` (bawaan mati) membuat `claim` dan `profil` menolak akun login yang belum terverifikasi; `functions/cbt/src/main.js` (`whoami`) sama, disalin ke `akun-admin/src/cbt.js` lewat `tools/gabung-cbt.mjs`.
- Baru `tools/verifikasi-akun.mjs` (daftar dulu, `--terapkan` untuk menandai) dan `docs-VERIFIKASI-EMAIL.md` (urutan pasang, pemulihan, dan langkah mengisi `SEB_CONFIG_KEYS`).
- Uji: `tools/uji-verifikasi-email.mjs` (9). `functions/akun-admin.tar.gz` dibangun ulang.

## Perbaikan keamanan: sumber gambar foto dan paket fungsi akun-admin
- `js/pkl.js` (`pkFotoSrc`), `js/lkpd-drive.js` (`ldImgHtml`), `js/soal-gambar.js` (`sgIsData`): nilai `foto`/`data` dari database dipakai sebagai `src` gambar tanpa disaring. Siswa boleh menulis dokumen `pkl_catat` dan `lkpd_bukti` sendiri, jadi isian berisi tanda kutip bisa menyisipkan HTML ke tampilan guru (XSS tersimpan). Kini hanya data URL gambar base64 yang diterima; selain itu dibuang.
- `functions/akun-admin.tar.gz` dibangun ulang dari `functions/akun-admin/` (sebelumnya `src/main.js` di arsip belum memuat aksi `profil`).

## Komponen bersama: pilihan, tombol, kartu, lipatan
- Baru `js/komponen.js` (pembangun `bpSelect`, `bpField`, `bpO`, `bpG`, `uiBtn`, `uiBtns`, `uiCard`, `uiLip`) dan `css/komponen.css` (varian tombol `ghost`, `danger.solid`, `block`, `grow`, `btn-row`; kartu `card-h`, `card-f`, `flat`, `tint`, `warn`, `bad`, `ok`; lipatan `details.lip`). Dokumen: `docs-KOMPONEN.md`.
- `js/pkl.js`: semua `<select>` PKL lewat satu pembangun bersama; dua pilihan di tab Pengaturan (zona absen, daftar tempat) yang tadinya manual kini memakai judul lembar dan keterangan pilihan.
- `js/bank-pilihan.js`: judul lembar terbaca juga bila teks label tidak di simpul pertama.
- Lipatan `<details>` polos (Akademik, LKPD, PKL) otomatis seragam; tinggi sentuh tombol 40 px (small 34 px) dan cincin fokus terlihat.
- Temuan audit: 22 tombol `class="btn"` tanpa `type="button"` diperbaiki (di dalam formulir bisa mengirim formulir tanpa sengaja). Tombol Masuk/Daftar tetap `type="submit"`.
- Uji: `tools/uji-komponen.mjs` (22 pemeriksaan); `uji-pkl`, `uji-pkl-xls`, `uji-pkl-io` memuat `komponen.js`.

## Optimalisasi pembacaan database Appwrite (tahap uji, sebelum akses guru dan siswa dibuka)
- `js/core.js`: jeda pembacaan penuh login: siswa 3 jam menjadi **24 jam**, staf 8 jam menjadi **12 jam** (hasil, LKPD, modul LKPD, akun, observasi). Di antaranya hanya dokumen yang berubah yang dibaca.
- `js/banksoal.js`: pembacaan penuh bank soal dan sesi: siswa 6 jam menjadi **24 jam**, staf tetap 6 jam.
- `js/pkl.js`: **PKL staf kini bertahap**. Sebelumnya tiap muat membaca seluruh `pkl`, `pkl_catat` (absen dan jurnal harian), dan `pkl_nilai`. Sekarang setelah pembacaan penuh, hanya dokumen berubah; penuh lagi tiap 24 jam. Dokumen lokal yang belum terkirim tidak ditimpa. Siswa tetap hanya membaca miliknya.
- Akibat: dokumen yang dihapus di perangkat lain baru hilang di perangkat ini pada pembacaan penuh berikutnya (siswa 24 jam, staf 12 jam, PKL 24 jam). Akses latihan sudah memakai penanda hapus, jadi tidak terpengaruh.
- Uji: `tools/uji-pkl-bertahap.mjs` (11 pemeriksaan); `tools/uji-baca-bertahap.mjs` dan `tools/uji-akses-latihan.mjs` disesuaikan. Dokumen: `docs-OPTIMASI-APPWRITE.md`.

## Gerbang latihan ditutup rapat dan sapaan dua kata
- `js/ui.js`: sapaan header menampilkan dua kata pertama nama (mis. "Halo, Budi Santoso"); teks setelah koma tetap dibuang.
- `js/banksoal.js`: layar **Atur latihan** sebelumnya bisa terbuka tanpa akses lewat tiga jalur (pintasan Latihan soal di Beranda, pemulihan draf formulir, sisa tampilan setelah akses ditutup). Semuanya kini memeriksa `bsLatBuka()`. `bsPool('latihan')` kosong untuk siswa tanpa akses, jadi salinan bank soal di perangkat tidak lagi dihitung atau ditampilkan.
- **Hapus akses latihan** tidak lagi menghapus dokumen di server: ditandai tutup + `hapus`. Sebelumnya siswa dengan salinan lama tetap melihat akses terbuka sampai pembacaan penuh (paling lama 6 jam), karena pembacaan bertahap tidak mengetahui dokumen yang terhapus.
- Batas yang tetap ada: gerbang ini mengatur alur di aplikasi. Koleksi `banksoal` tetap terbaca semua pengguna login lewat API (kunci jawaban dipisah di `soal_kunci`).
- Uji: `tools/uji-akses-latihan.mjs` (27).

## Koleksi akun tertutup untuk siswa (profil lewat fungsi)
- `functions/akun-admin/src/main.js`: aksi **`profil`**; `js/core.js`: `Cloud.resolve` memakainya (cadangan ke cara lama bila fungsi belum diperbarui).
- `appwrite.json` (`akun`): create hanya admin, read guru dan admin. **Pasang berurutan: fungsi, aplikasi, baru izin** (lihat `docs-AKUN-TERTUTUP.md`).
- Uji: `tools/uji-profil-fungsi.mjs` (8); `tools/uji-hak-akses.mjs` dan baseline `tools/audit-izin.baseline.json` disesuaikan.

## Administrasi Akademik: pembacaan bertahap
- `js/akademik.js`: `akLoad` tidak lagi membaca seluruh koleksi `akademik` (dan `akademik_sdm` untuk admin) tiap halaman dibuka atau dimuat ulang. Setelah pembacaan penuh, berikutnya hanya dokumen yang berubah sejak cap `$updatedAt` server terbaru (mundur 2 detik) yang diambil dan digabung ke salinan di perangkat. Pembacaan penuh diulang tiap 6 jam (mendeteksi dokumen yang dihapus pengguna lain) dan bila pembacaan bertahap gagal. Perubahan lokal yang belum terkirim tidak ditimpa. `akClear` (keluar) menghapus status bertahap.
- Latar belakang: Cek sinkronisasi menunjukkan `akademik` 360 dokumen dalam 10 permintaan (sekitar 73% pembacaan perangkat admin hari itu), karena tiap pemuatan membaca semua 36 dokumen.
- Uji: `tools/uji-akademik-bertahap.mjs` (14 pemeriksaan). Dokumen: `docs-OPTIMASI-APPWRITE.md`.

## Akses latihan dibuka guru dan pembacaan bank soal lebih hemat (CBT tetap mode aman)
- `js/akses-latihan.js` (baru) dan `js/banksoal.js`: siswa hanya bisa memulai **Latihan** bila guru/admin membuka aksesnya (per tingkat X/XI/XII atau semua, jadwal buka/tutup opsional). Tanpa akses, kartu Latihan menampilkan "Latihan belum dibuka oleh guru" dan aksi Mulai latihan ditolak. Ujian tetap lewat sesi (aktif, jadwal, token).
- Kartu **Akses latihan siswa** ada di CBT Online guru (tab Sesi): Buka akses latihan, Tutup/Buka, Hapus.
- Penyimpanan: dokumen `soal_sesi` dengan `payload.jenis='latihan'` (disimpan di `BS.D.lat`, terpisah dari sesi ujian), tanpa perubahan skema Appwrite.
- **Baca Appwrite lebih hemat**: saat Beranda dibuka, siswa hanya membaca `sesi` dan `hasil` miliknya. Koleksi `soal` (seluruh bank soal) baru dibaca bila ada akses: latihan dibuka, ujian terbuka atau terjadwal yang belum dikerjakan, atau pengerjaan yang belum selesai. Staf tetap membaca semuanya.
- `js/cek-sinkron.js`: hitungan soal_sesi menyertakan akses latihan.
- Batas: gerbang latihan berlaku di aplikasi (klien); fungsi server belum memeriksa akses saat latihan dikirim. Uji: `tools/uji-akses-latihan.mjs` (23). Dokumen: `docs-AKSES-LATIHAN.md`.

## Editor lembar Observasi UKK kelas X dan XI
- `js/observasi-editor.js` (baru): guru dan admin mengubah **nama lembar, judul tugas, alokasi waktu, tipe kendaraan, bagian (judul dan urutan), dan aspek (teks, petunjuk, urutan, tambah, hapus)** untuk Observasi X-1 dan XI-1, membuat **lembar baru** (susunan standar 4 bagian A-D atau salinan lembar setingkat) untuk unit buatan sendiri, **mengembalikan lembar bawaan**, dan menghapus lembar buatan (diarsipkan, observasi lama tetap terbaca; ditolak bila masih dipakai unit). Lembar kelas XII (Observasi 1-4) tidak dapat diubah.
- Batas: 1-8 bagian, 3-60 aspek, teks aspek maks. 200 dan petunjuk maks. 300 karakter; nama lembar unik. Draf otomatis di perangkat dan konfirmasi sebelum menutup.
- Pintu masuk: tombol **Kelola lembar** di daftar Observasi UKK (setelah rombel dipilih) dan, di Edit isi unit tab Observasi, **Edit lembar ini** dan **+ Buat lembar baru** (lembar baru otomatis terpilih untuk unit itu).
- Penyimpanan: dokumen `jenis:'obsukk'` (id `OBSUKK-<kode>`, status draft sehingga siswa tidak membacanya) di koleksi `lkpd_modules`, ikut sinkronisasi, antrean offline, dan penyimpanan lokal tanpa perubahan skema Appwrite. `lkRefreshModules` menyaring dokumen ini dari daftar LKPD.
- **ID aspek tetap**: `js/observasi-ukk.js` memakai `obuBangun` yang membaca ID aspek dari `t[3]` (bawaan tetap `u<nomor>`). Nomor tampil selalu berurutan menurut posisi, jadi mengubah urutan atau menghapus aspek tidak menggeser nilai observasi yang sudah tersimpan. Penghitung `nid` tidak memakai ulang ID aspek yang sudah dihapus.
- Uji: `tools/uji-observasi-editor.mjs` (107 pemeriksaan); `tools/uji-ukk-xi1.mjs` tetap lulus. Dokumen: `docs-OBSERVASI-UKK.md`.

## LKPD v2: istilah gerbang masuk diganti prasyarat masuk, maksimal 20 soal
- Semua teks di layar, pesan, cetak, kunci guru, dan dokumen LKPD: "Gerbang masuk" menjadi **Prasyarat masuk** (nama tab, banner, kartu Lembar Kerja terkunci, detail guru, kunci dan pembahasan, pesan galat, panduan Latihan dan Ujian, master LKPD). Pengenal di kode dan data (`m.v2.gate`, tab `gerbang`, `payload.v2.gerbang`, `lk2KkmGerbang`) tidak diganti agar LKPD, hasil siswa, dan sinkronisasi tetap terbaca.
- `js/lkpd-v2-editor.js`: batas soal prasyarat masuk per LKPD dari 10 menjadi **20** (`LKV.MAXG`); minimal tetap 3. Tombol tambah dan duplikat menolak di soal ke-21 dengan pesan "Maksimal 20 soal prasyarat".
- Uji: `tools/uji-lkpd-gerbang.mjs` (49) kini memeriksa penambahan sampai 20 soal dan penolakan soal ke-21; teks uji lain disesuaikan.

## Kelola prasyarat: cetak PDF soal dan kunci, menu disatukan, istilah gerbang diganti prasyarat
- `js/ukk-prasyarat-pdf.js` (baru): **Cetak soal (PDF)** dan **Cetak kunci jawaban (PDF)** untuk prasyarat praktik UKK kelas X dan XI. PDF soal berisi kop sekolah, identitas isi tangan, petunjuk dan KKM, soal bernomor (PG berhuruf, PG kompleks berkotak, PG kategori berkotak Benar/Salah) tanpa kunci. PDF kunci berisi tabel kunci, pembahasan, aturan penilaian, dan KKM, khusus guru. Memakai soal yang sedang diedit (maks. 20 soal, harus lengkap seperti saat Simpan). Dibuka di tab baru; bila pop-up diblokir, diunduh.
- Menu disatukan: tombol **Kelola prasyarat** di kartu unit dan di halaman Kelola unit menggantikan Pratinjau dan Editor yang terpisah. Di dalamnya: saklar aktif, Pratinjau siswa, Cetak soal (PDF), Cetak kunci jawaban (PDF), daftar soal, dan Simpan prasyarat.
- Istilah di layar, pesan, dan dokumen: gerbang diganti **prasyarat** (UKK saja; "Gerbang masuk" LKPD v2 tidak berubah). Nama berkas dan pengenal di kode, kunci penyimpanan, dan `doc.gerbang` dipertahankan agar jawaban siswa, draf, dan data unit tidak hilang.
- Uji: `tools/uji-ukk-prasyarat-pdf.mjs` (29 pemeriksaan, jsPDF diganti perekam), menu baru di `tools/uji-ukk-gerbang-editor.mjs` (114), `tools/uji-ukk-gerbang.mjs` (78). Dokumen: `docs-UKK-GERBANG.md`.

## Editor gerbang praktik UKK kelas X dan XI (maks. 20 soal)
- `js/ukk-gerbang-editor.js` (baru): guru dan admin menyusun sendiri soal gerbang tiap unit UKK kelas X dan XI (bawaan, buatan sendiri, hasil Duplikat): PG (2-5 pilihan), PG kompleks (3-5 pilihan, satu atau lebih kunci), PG kategori (2-8 pernyataan). **Maksimal 20 soal per unit**, minimal 1 bila gerbang aktif. Tambah, edit, naik, turun, duplikat, hapus, kosongkan, muat soal bawaan, kembalikan ke bawaan, saklar Gerbang aktif, Pratinjau memakai draf (dengan kunci dan pembahasan), draf otomatis di perangkat. Tombol Editor gerbang ada di kartu unit dan di kartu Gerbang praktik pada halaman Kelola unit.
- Soal disimpan di dokumen unit (`doc.gerbang = {on, soal, v}`), sehingga ikut sinkronisasi `lkpd_modules` tanpa perubahan skema Appwrite. `ukkStore` kini menolak gerbang di atas 20 soal atau berisi soal tidak sah; `ukkSimpanDoc` mewariskan gerbang saat unit disimpan dari Edit isi (`gerbang:null` = hapus).
- `js/ukk-gerbang.js`: sumber soal berurutan (pratinjau draf, gerbang buatan guru, bawaan `UKK_GERBANG`); rekaman jawaban siswa membawa tanda tangan soal, jadi perubahan teks, pilihan, kunci, atau urutan soal membuat siswa mengerjakan gerbang lagi (perubahan pembahasan tidak). Rekaman lama tanpa tanda tangan tetap berlaku untuk soal bawaan. Tombol Editor gerbang muncul di kartu staf.
- Terdaftar di `index.html` setelah `ukk-gerbang.js`. Uji: `tools/uji-ukk-gerbang-editor.mjs` (109 pemeriksaan, memakai fungsi simpan unit asli dari `ukk-kelola.js`), `tools/uji-ukk-gerbang.mjs` tetap 78. Dokumen: `docs-UKK-GERBANG.md`.

## Gerbang praktik UKK kelas X dan XI
- `js/ukk-gerbang.js` (baru): siswa harus lulus gerbang praktik (5 soal TKA: 3 PG, 1 PG kompleks, 1 PG kategori; KKM max(75, KKM aplikasi); tanpa batas percobaan) sebelum memulai `UKK-X-1` dan `UKK-XI-1`, di mode Latihan dan Ujian. Gerbang bukan komponen nilai UKK.
- Kartu unit menampilkan status gerbang; guru punya tombol Pratinjau gerbang (dengan kunci dan pembahasan, tidak disimpan). Nilai gerbang ikut di rincian hasil (`payload.gb`) dan tampil di Hasil penilaian.
- Terdaftar di `index.html` setelah `ukk-butir.js`. Uji: `tools/uji-ukk-gerbang.mjs`. Dokumen: `docs-UKK-GERBANG.md`. Tanpa perubahan skema Appwrite.

## Unit UKK kelas XI: Pemeriksaan Komponen Sistem CVT
- `js/data.js`: unit `UKK-XI-1` (kelas XI, Honda Beat Pop, 30 menit, 10 butir: lepas cover dan komponen, V-belt, roller, weight set clutch, puli primer, puli sekunder, mangkok kopling, per CVT, pasang kembali, keputusan Layak pakai atau Ganti).
- `js/ukk-aturan.js`: aturan angka butir V-belt, roller, kanvas dan pegas, mangkok kopling, per CVT (batas servis, sama dengan UKK-2).
- `js/observasi-ukk.js`: lembar **Observasi XI-1** (`cvt11`, tingkat XI, 20 aspek: 4+10+3+3); `js/ukk-observasi.js`: berpasangan otomatis dengan UKK-XI-1.
- Tanpa perubahan skema Appwrite. Uji: unit, aturan nilai, dan lembar (`tools/uji-ukk-xi1.mjs`).

## Skema: payload banksoal dan soal_kunci 20000
- `appwrite.json`: atribut `payload` pada `banksoal` dan `soal_kunci` dari 12000 ke 20000. Project Appwrite baru menolak 12000 ("maximum number or size of attributes") karena kolom varchar sebesar itu melampaui batas ukuran baris; ukuran di atas sekitar 16000 disimpan sebagai teks dan lolos. Tidak ada kode yang membatasi 12000, jadi ini hanya melonggarkan.

## Pindah ke project Appwrite Pakar 1501
- `js/config.js`, `appwrite.json`: project `6b08f9a2001e88fb5ac6` (sgp). Alat `tools/pindah-project.mjs <ID>` mengganti ID di tiga berkas. Panduan: `docs-PINDAH-PROJECT.md`. **Jangan push sebelum langkah 1 sampai 6 di panduan selesai**, karena situs langsung memakai project kosong dan login gagal.

## CBT_LEGACY dimatikan
- `js/config.js`: `CBT_LEGACY:false`. Jalur CBT hanya membaca Neon. Di Console Appwrite, variabel fungsi `akun-admin` harus diisi `CBT_LEGACY=0` lalu fungsi dideploy ulang. Hasil ujian lama yang hanya ada di Appwrite tidak tampil lagi.

## Offline dan monitoring (dipasang di atas hemat baca)
- `js/pwa.js`: catatan belum terkirim yang identik (mis. tombol simpan dua kali) dijadikan satu; ID tidak sah ditandai `bad` dan tidak dikirim; peringatan bila penyimpanan perangkat penuh.
- `js/pantau-db.js` (baru): penghitung dokumen dibaca/ditulis/dihapus per koleksi per hari, tampil di Cek sinkronisasi; batas peringatan opsional `DB_BATAS_BACA` di `config.js`; meminta penyimpanan persisten.
- `js/core.js`: `can()` tidak error untuk peran tanpa daftar izin.
- Pembacaan bertahap (`core.js`, `nav.js`, `hasil-izin.js`, `hapus-nilai.js`) dikembalikan ke versi #456 yang sempat tertimpa.

## Hemat kuota baca Appwrite: login, Segarkan, dan izin nilai bertahap
- **Login dan Segarkan** (`Cloud.muatData` di `js/core.js`, `js/nav.js`): setelah pembacaan penuh pertama, hanya dokumen yang berubah ($updatedAt) yang dibaca, digabung ke salinan di perangkat (snapshot `tbsm-snap`, kini memuat penanda `inc`). Guru/admin: akun, nilai, LKPD, modul LKPD, observasi. Siswa: nilai dan LKPD miliknya, modul LKPD. Pembacaan penuh diulang tiap 8 jam (staf) atau 3 jam (siswa), setelah penghapusan di perangkat ini (`tbsm-hapus-ts`), setelah Hapus nilai (`window.TBSM_PENUH`), dan bila pembacaan bertahap gagal. Dokumen terhapus di perangkat lain baru hilang saat pembacaan penuh berikutnya.
- **Izin nilai** (`js/hasil-izin.js`): sebelumnya tiap login staf (10 detik sesudahnya) dan tiap sinkron (maksimal tiap 2 menit) membaca SELURUH koleksi hasil dan uid_map. Kini daftar uid_map disimpan di perangkat (`tbsm-izin`), hasil yang berubah dibaca bertahap, hasil siswa yang baru mendaftarkan login dibaca per siswa, dan pembacaan penuh hanya tiap 3 hari.
- **up.sh**: zip kecil (berkas langsung di akar) kini dipasang di folder repo; zip penuh (berisi folder `tbsm/`) tetap dipasang di folder induk. Sebelumnya zip kecil jatuh ke folder induk sehingga git melihat "tidak ada perubahan".
- Uji: `tools/uji-baca-bertahap.mjs` (25), `tools/uji-izin-bertahap.mjs` (11).

## PKL: Pengaturan, tolak absen di luar zona, foto jurnal, pindai surat perjanjian
- **Tab Pengaturan (Admin)**: absen di luar zona Tolak atau Tandai, foto wajib per item (masuk, pulang, izin, sakit, jurnal), dan tampilan daftar tempat PKL untuk siswa (bawaan: hanya sebelum ditempatkan). Disimpan sebagai dokumen `setelan` di koleksi `pkl`; tanpa perubahan skema.
- **Absen masuk/pulang ditolak di luar zona tempat PKL** (bawaan). Lokasi dibaca ulang bila usang; GPS tidak terbaca atau akurasi di atas 500 m ditolak; tempat tanpa koordinat tetap diterima dan diberi peringatan di daftar tempat.
- **Jurnal**: kolom Foto kegiatan (wajib menurut Pengaturan), unggah ke Drive, miniatur di daftar jurnal.
- **Surat perjanjian**: Pindai dengan kamera, jadi PDF, diunggah ke Drive, hanya dibuka guru/admin. **Deploy ulang fungsi `foto-drive`** (aksi `upload kind:'pks'` dan `getpks`).
- Pemindai surat memakai kamera langsung (bingkai pemandu, lampu, deretan halaman, mode Dokumen/Warna) dengan cadangan kamera perangkat dan galeri bila kamera tidak terdeteksi atau izin ditolak.
- Uji: `tools/uji-pkl.mjs` 191 lulus (zona, akurasi, pengaturan, foto jurnal, surat, fungsi). Dokumen: `docs-PKL.md`.

## PKL: Excel dan PDF di semua tab
- Tempat PKL: tombol **Impor Excel**, **Template**, **Ekspor Excel**, **Cetak PDF** (`js/pkl-xls.js`, baru).
- Penempatan, Monitoring, Nilai, Kelengkapan: ekspor, template, impor (dengan pratinjau dan alasan penolakan per baris), dan cetak PDF (`js/pkl-io.js`, `js/pkl-pdf.js`, baru). Penempatan menjaga kuota dan satu penempatan aktif per siswa; template Nilai dan Kelengkapan sudah berisi siswa dan kondisi saat ini.
- Absensi (daftar hadir harian per tanggal), Jurnal (semua yang tampil, PDF banyak siswa), dan Rekap (sesuai saringan): ekspor Excel dan cetak PDF. Absensi dan Jurnal sengaja tanpa impor karena dibuat siswa dengan bukti selfie/GPS.
- Ekspor dan PDF mengikuti saringan tab. Kepala Sekolah hanya ekspor dan cetak. PDF jurnal per siswa (Lampiran 2) dipecah per halaman agar bisa dipakai banyak siswa; hasilnya sama.
- Tidak ada perubahan skema Appwrite. Uji baru: `tools/uji-pkl-xls.mjs`, `tools/uji-pkl-io.mjs`.

## Layar muat
- Layar sebelum login kini berisi logo sekolah, penanda memuat, dan tombol Muat ulang bila lebih dari 12 detik.

## Menu sistematis dan SEO
- `js/menu-peta.js`: satu sumber susunan menu untuk laci, breadcrumb, dan judul. LKPD dan UKK dipisah; Observasi UKK masuk UKK; ujian dan nilai dipisah; Absensi masuk Pembelajaran; Cari menu.
- `js/rute.js`: alamat dan judul tab per menu.
- Perbaikan: gambar pertama mendahului modul yang belum dimuat (`boot()` kini setelah semua skrip); baris Tampilan tidak terhitung di jumlah kelompok.
- SEO: deskripsi, canonical, Open Graph, data terstruktur, konten awal, `tentang.html`, `sitemap.xml`. Lihat `docs-MENU-SEO.md`.

## Breadcrumb Beranda | Menu | Menu
- `js/breadcrumb.js` (baru) dan gaya `.bc` di `css/app.css`: jejak halaman di atas judul tiap menu, mis. *Beranda | Ujian dan nilai | Bank soal*, *Beranda | Administrasi Akademik | Guru*, *Beranda | Praktik Kerja Lapangan | Tempat PKL*.
- Memakai label kelompok dan nama menu yang sudah ada (judul-menu.js, akademik.js, pkl.js), jadi tidak ada daftar menu baru. *Beranda* bisa diketuk (kembali ke beranda, tetap meminta konfirmasi bila ada hasil yang belum disimpan). Bila nama kelompok dan menu sama (mis. Alumni dan Tracer), kelompok dilewati.

## Absensi per rombel (bukan tingkat kelas)
- Pilihan kelas pada Absensi dan Rekap diganti **rombel** dari Administrasi Akademik (rombel aktif tahun ajaran aktif; anggota dari daftar anggota rombel). Siswa tanpa rombel masuk pilihan *Belum punya rombel*; tanpa rombel sama sekali, pilihan jatuh ke Kelas X/XI/XII. Scan menolak siswa yang bukan anggota rombel terpilih dan menyebut rombelnya.
- Penyimpanan: `payload.rb` dan `payload.rn` memuat rombel, `kelas` berisi tingkat, nama rombel ikut di `mapel`; id dokumen memakai hash rombel. Tidak ada perubahan skema. `tools/uji-absensi.mjs` ditulis ulang (49 uji).

## Absensi kehadiran dan praktik lewat barcode
- **Siswa**: menu *Barcode saya* dan kartu di beranda siswa menampilkan kartu QR pribadi (nama, kelas, NIS) yang bisa disimpan sebagai gambar.
- **Guru/admin**: menu *Absensi* (kelas, tanggal, jenis Kehadiran atau Praktik). Scan kamera, scan dari galeri (beberapa gambar, beberapa barcode per gambar), status Hadir/Sakit/Izin/Alpa per siswa, ikon barcode di tiap siswa untuk keterangan, tombol Alpa untuk sisa siswa, dan rekap bulanan dengan ekspor Excel. Admin juga mendapat ikon barcode di daftar Akun.
- Penyimpanan di koleksi `observasi` dengan `tipe='absen'` (satu dokumen per guru, kelas, tanggal, jenis): tidak ada koleksi atau atribut Appwrite baru; sinkron dan antrean offline ikut yang ada. Observasi guru/LKPD/UKK tidak menampilkan sesi absensi.
- `js/qr.js` (baru): pembuat QR tanpa pustaka luar; diuji dengan pembaca QR untuk semua versi 1-20. `js/absensi.js` (baru). Uji baru `tools/uji-absensi.mjs`. Dokumen: `docs-ABSENSI.md`.
- Pemindai memakai `BarcodeDetector` peramban (Chrome); di Safari iPhone dipakai jsQR cadangan (`js/vendor/jsqr.js`, dimuat saat Scan; pasang dengan `sh tools/pasang-jsqr.sh`). Tanpa itu guru memakai tombol status manual.

## PKL: Kunjungan menjadi Monitoring
- Nama tab, judul, tombol, ringkasan, dan nama lembar Excel diganti. Kunci data tetap `kunjungan`, jadi data dan Appwrite tidak berubah. Pilihan cara "Kunjungan langsung" dipertahankan.

## Perbaikan label tertinggal di bawah judul
- Label sekolah atau peran dari judul lama (mis. MEDINA di Alumni, Admin di Hapus nilai) tidak lagi muncul sendirian.

## Pusat pengaturan tampilan
- `js/tampilan.js` (bawaan dan panel menu Tampilan) dan `css/tampilan.css` (gaya). Pilihan pengguna tersimpan per perangkat.
- Judul menu tidak lagi muncul untuk menu yang tidak tersedia bagi peran aktif.

## Judul gaya Akademik di semua menu
- `js/judul-menu.js` (baru): label kelompok, nama menu, pil tahun ajaran dan sekolah; judul lama yang kembar disembunyikan.

## PKL: judul dan menu gaya Administrasi Akademik
- Judul: ikon, label PKL, nama tab; pil tahun ajaran dan semester, sekolah, kelas XII.
- Menu: satu baris tab berikon yang bisa digeser, berurutan sesuai tahap.

## Perbaikan header ringkas
- Header tidak mengecil di halaman pendek (syarat panjang gulir 300 px dibuang; tinggi diganti margin bawah).

## Header ringkas dan PKL lebih padat
- Sapaan tidak lagi diakhiri koma dari nama bergelar.
- Header mengecil saat halaman digulir (basmalah, logo, nama) dan kembali penuh di posisi paling atas.
- Kartu judul PKL dan enam kartu ringkasan dipadatkan; label "Tempat" menjadi "Perlu dikunjungi".

## PKL: menu di atas, jadwal per sekolah, basmalah artistik
- Basmalah selebar bar atas, rata tengah, kaligrafi emas (Aref Ruqaa) dengan ornamen kiri-kanan.
- Menu PKL guru/admin pindah ke atas, dikelompokkan Persiapan, Pelaksanaan, Penilaian; ringkasan angka pindah ke bawah.
- Peserta PKL kelas XII: Darul Fatwa semester 6, Medina semester 5 (judul PKL dan PDF nilai). Pilihan siswa hanya kelas XII atau yang sudah ditempatkan.

## Lembar pilihan untuk semua dropdown
- `js/bank-pilihan.js` sekarang berlaku untuk semua `<select>` di aplikasi (sebelumnya hanya daftar filter Bank soal dan Atur latihan siswa), sehingga dialog bawaan Android yang hurufnya besar diganti lembar pilihan bertema. Huruf pilihan 14px seperti menu samping (`css/banksoal.css`).
- Fitur baru lembar pilihan: judul eksplisit (`data-judul`), keterangan kecil per pilihan (`option[data-ket]`, dipakai untuk nama lengkap jurusan), pilihan kosong tampil redup, dan kotak Cari otomatis untuk 8 pilihan atau lebih (`data-cari` memaksa, `data-tanpa-cari` menyembunyikan).
- Dikecualikan: select di dalam tabel (cetak dan UKK), `select multiple`, `select size`, dan select ber-atribut `data-native`. Nilai tetap ditulis ke select aslinya dengan peristiwa input dan change, jadi logika halaman tidak berubah.
- Uji baru: `tools/uji-pilihan.mjs`.

## Alumni: jurusan per sekolah
- Daftar jurusan di form Alumni mengikuti sekolah: Darul Fatwa = TSM, TKJ; Medina = TSM, TKR, TKJ, OTKP (admin lintas sekolah melihat keempatnya). Kode tetap disimpan di kolom `prodi`. Kolom Jurusan berupa pilihan (select), bukan daftar saran, karena daftar saran tidak tampil di sebagian Chrome Android.
- Daftar Alumni punya filter Jurusan (ikut sekolah) di samping tahun dan status; ekspor Excel mengikuti filter itu. Template impor memuat petunjuk kolom Jurusan.
- Semua dropdown modul Alumni (form: Jurusan, Status alumni, Status tautan atasan, pertanyaan tracer berpilihan banyak; daftar dan dasbor: filter Jurusan, Tahun, Status) lewat satu fungsi `alSel` dan registri `AL_PIL` di `js/alumni.js`, dan lembar pilihannya digambar `bank-pilihan.js`. Pilihan tunggal dengan 4 opsi atau lebih menjadi dropdown (`AL_AMBANG_DROPDOWN`); ya/tidak dan skala 1-4 tetap radio. Label isian memakai gaya `label.f`, teks pertanyaan sedikit dikecilkan (`.al-q`).
- Impor Excel menerima nama lengkap jurusan selain kodenya. Alumni baru tidak lagi diisi TSM otomatis di Darul Fatwa.

## Modul Alumni dan Tracer
- `js/alumni.js` (baru, dimuat sebelum `menu-dasbor.js`): menu Alumni dan Tracer untuk admin, guru, dan Kepala Sekolah (hanya lihat). Data alumni, form tracer empat langkah meniru Tracer Vokasi, dasbor (status, kesesuaian, 15 aspek, belum mengisi + WhatsApp), impor/ekspor Excel, template.
- **Appwrite**: koleksi baru `alumni` di `appwrite.json` (baca/buat/ubah label guru dan admin, hapus admin). Jalankan `appwrite push collections` atau `node tools/setup-appwrite.mjs` sebelum memakai menu. Tidak ada perubahan fungsi server, Neon, atau koleksi lain.
- `js/menu-dasbor.js`: kelompok menu "Alumni dan Tracer". Tidak terhubung ke portal resmi; pengisian resmi tetap oleh alumni di portal.
- Uji baru `tools/uji-alumni.mjs` (51). Uji lain tidak berubah (`uji-lkpd-banner` 3 gagal dan `uji-lkpd-struktur` 1 gagal sudah ada sebelum perubahan ini). Dokumen: `docs-ALUMNI.md`.

## Edit LKPD v2 mengikuti form siswa
- `js/lkpd-v2-struktur.js` (baru, dimuat setelah `lkpd-v2-editor.js`): urutan tab editor LKPD v2 mengikuti form siswa (Info; Materi: Tujuan & teori, Rencana pertemuan, Gerbang masuk, Alat & K3; Lembar Kerja: Langkah, Tabel data, Pemeriksaan, Syarat kirim; Evaluasi; Penilaian). Soal gerbang masuk pindah dari tab Soal ke tab Gerbang masuk.
- **Rencana pertemuan** bisa diedit: judul, JP, menit, target praktik, kegiatan tiap pertemuan, kartu Lembar Kerja (judul, pisah per kegiatan), latihan soal, nama kegiatan, serta kegiatan, menit, dan saksi guru tiap langkah. Total JP dan alokasi waktu mengikuti pertemuan.
- **Tabel data**: judul, kegiatan, baris, desimal, catatan, nama kolom, tambah dari dua contoh, hapus. **Pemeriksaan**: kegiatan dan sumber hasil otomatis dari tabel. **K3**: kelompok dan butir APD berparaf. **Syarat kirim**: ringkasan, isian wajib, dan foto wajib.
- Tanpa perubahan, hasil simpan identik dengan modul asli (5 modul v2). Jumlah dan urutan langkah, butir K3, dan komponen tetap dikunci. Tidak ada perubahan server, Appwrite, atau Neon; `CBT_DB:'neon'` di `js/config.js` tidak disentuh; modul dipasang di atas kode LKPD baru (`LKPD-DDO-ALT-02` dan seterusnya).
- Uji baru `tools/uji-lkpd-struktur.mjs` (125; modul bertabel memakai salinan ALT-02 + `fixtur-tabel-x06.js`). Uji lain, `periksa`, dan `audit-izin` tidak berubah. Dokumen: `docs-LKPD-STRUKTUR.md`.

## Pembersihan: modul banner lama dan berkas sisa dibuang
- `js/lkpd-v2-banner.js` (banner gradien lama) dihapus bersama `tools/uji-lkpd-banner.mjs`: modul itu tidak lagi dimuat `index.html` dan tidak dirujuk berkas lain sejak kartu Kegiatan memakai kepala akordeon (`lk2-ph`, `lk2Bn`), sehingga polanya tidak pernah cocok dan ujinya gagal 3 butir sejak lama. Tampilan aplikasi tidak berubah.
- `js/lkpd-v2-x07.js` (sisa penggantian nama X-07 menjadi X-06, tidak dimuat) ikut dihapus. `up.sh` menghapus ketiga berkas ini setelah zip dipasang (zip tidak bisa menghapus).
- Seluruh uji (`periksa`, 32 skrip uji, `audit-izin`) kini lulus tanpa kegagalan.

## Administrasi Akademik: tabel Peta LKPD per prodi, CP, dan kelas
- `js/akademik.js`: tab Peta LKPD punya tampilan **Tabel** (bawaan) dan **Kartu**. Tabel 1: Rekap Prodi, CP, dan Kelas (jumlah LKPD · JP per CP untuk Kelas X, XI, XII, jumlah per prodi dan jumlah semua). Tabel 2: Daftar LKPD berkode (kode, kelas, semester, judul, TP, JP, status, kode lama). Filter dan pencarian berlaku untuk keduanya. Catatan usang "ID modul tidak diubah" diperbarui.
- Unduh Excel analisis: lembar baru **Rekap Prodi-CP-Kelas**. `css/app.css`: gaya `.akd-tbl` (gulir mendatar di HP, kolom kode tetap).
- Uji: `uji-akademik` 159 lulus (butir tabel dan Excel ditambah).

## LKPD: kode berbasis prodi dan CP (tanpa tingkat), kode lama tetap terbaca
- Kode baru `LKPD-<PRODI>-<CP>-<NN>` (mis. `LKPD-DDO-ALT-02`, `LKPD-TSM-PMT-03`); `DDO` = dasar bersama semua prodi otomotif, `TSM`, `TKR` disiapkan. Tingkat (X, XI, XII) tidak lagi ada di kode, hanya isian kelas, sehingga LKPD bisa naik atau turun tingkat tanpa mengubah kode. Rincian: `docs-LKPD-KODE.md`.
- `tools/matriks-lkpd.py`: menurunkan kode baru (`k`), kode lama (`ka`), `pr`, `cp`, dan blok `AKD_LKPD_PRODI`, `AKD_LKPD_CP`, `AKD_LKPD_ALIAS` (54 kode); nomor stabil; mode `--migrasi` mengonversi blok yang ada tanpa xlsx. `js/akademik-data.js`: Peta LKPD 54 baris berkode baru, padanan modul ikut.
- `js/lkpd-kode.js` (baru): `lkKodeBaru`, `lkKodeLama`, `lkKodeSama`, `lkKodeParse`, `lkKodeBerikut`, dan `lkKodeNormalisasi` (hasil, bukti, modul terkelola berkode lama dibaca sebagai kode baru di memori, dijalankan di `lkRefreshModules`).
- Lima modul LKPD v2 memakai id baru dengan `alias` kode lama, `prodi`, dan `cp` (X-06 menjadi DDO-ALT-02, X-12 menjadi DDO-ELK-01, X-18 menjadi DDO-KOM-03, XI-17 menjadi TSM-PMT-02, XI-18 menjadi TSM-PMT-03).
- Peta LKPD (Administrasi Akademik): dikelompokkan Prodi lalu CP (bawaan) atau Kelas saja; kartu memuat pill kelas dan kode lama; pencarian menerima kode lama; Excel menambah kolom Kode lama, Prodi, CP (singkatan).
- Editor LKPD guru, tab Info: pilihan Prodi dan CP, ID LKPD baru terisi otomatis dengan nomor berikutnya.
- Uji: `tools/uji-lkpd-kode.mjs` (baru, 40); `uji-akademik` disesuaikan (150); uji lain memakai kode baru dan tetap lulus.

## Link SEB: alamat tidak diubah di dalam SEB
- `js/nav.js`: `?go=cbt` tidak lagi dihapus dari alamat lewat `history.replaceState` bila dibuka di Safe Exam Browser (objek `SafeExamBrowser` atau UserAgent `SEB/`, `SEB_iOS`). Sebelumnya alamat yang dikirim ke server (`sebUrl`) menjadi `?s=medina&sesi=...` tanpa `go`, berbeda dari `startURL` di file .seb, sehingga hash Config Key bisa tidak cocok bila SEB menghitungnya dari alamat awal. Di luar SEB perilaku tetap (parameter `go` dihapus).
- Uji: `periksa`, `uji-cbt` 160, `audit-izin` tanpa temuan baru.

## CBT: jalur panas ke Neon (Postgres), opsional dan bisa dikembalikan
- `functions/cbt/src/neon.js` (baru), `functions/cbt/src/main.js`: lapisan dokumen memilih Neon untuk `soal_run`, `soal_hasil`, `soal_kunci` bila variabel fungsi `CBT_DB=neon` dan `NEON_URL` terisi; selain itu tetap Appwrite. Dokumen lama di Appwrite tetap terbaca dan terubah selama `CBT_LEGACY` bukan `0`. Kolom `sekolah` dan `prodi` (variabel `PRODI`, bawaan `tsm`) ikut disimpan.
- Aksi baru: `dok` (get, list, create, update, delete untuk klien; siswa hanya baca miliknya, `soal_kunci` hanya guru/admin), `dbUji` (admin: uji sambungan, `siapkan:true` membuat tabel), `dbSalin` (admin: salin data lama Appwrite ke Neon, berhenti di batas waktu dan melaporkan `sisa`). Terdaftar di `CBT_AKSI`.
- `js/neon-db.js` (baru, dimuat setelah core.js): `Cloud.db` dan `Cloud.list` untuk tiga koleksi itu lewat fungsi bila `CBT_DB:'neon'` dan `CBT_AMAN:true`; kode `404` dan `409` dipertahankan. `js/neon-admin.js` (baru): kartu admin di CBT Online (Uji sambungan, Siapkan tabel, Salin data lama). `js/config.js`: `CBT_DB:'appwrite'` (bawaan) dan `CBT_LEGACY:true`.
- `tools/gabung-cbt.mjs` menyalin `neon.js` ke `akun-admin`; `package.json` kedua fungsi menambah `pg` (dimuat hanya di mode Neon). `neon-schema.sql` dan `docs-NEON.md` baru.
- Uji: `tools/uji-neon.mjs` (51), `tools/uji-neon-klien.mjs` (18), `uji-cbt` 160 tetap lulus; `periksa` dan `audit-izin` tanpa temuan baru.

## CBT: jeda simpan jawaban lebih jarang dan bisa diatur (hemat kuota Appwrite gratis)
- `js/cbt.js`, `js/ujian-server.js`, `js/config.js`: simpan berkala 60 detik menjadi **90 detik** (`CBT_DENYUT`, dijepit 30 sampai 120 detik), simpan setelah jawaban berubah 10 sampai 14 detik menjadi **30 sampai 34 detik** (`CBT_SIMPAN`, dijepit 10 sampai 60 detik). Dikunci pengawas tetap 8 detik. Simpan saat aplikasi disembunyikan, online kembali, pindah soal tertentu, dan Selesai tidak berubah.
- Perkiraan: tulis database dan eksekusi fungsi per siswa per ujian turun sekitar separuh. Jawaban terakhir yang belum terkirim tetap ada di perangkat. Batas "tidak aktif" Pantau 2,5 menit tetap di atas 90 detik.
- Uji: `uji-cbt` 160, `periksa`, `audit-izin` tanpa temuan baru.

## CBT Online: ID sesi tampil dan bisa disalin
- `js/banksoal.js`: kartu sesi (guru/admin) menampilkan ID sesi dan tombol **Salin ID**, dipakai untuk `tools/buat-seb.mjs --sesi=ID`. Tidak ada perubahan server.

## SEB: link langsung ke sesi ujian
- `tools/buat-seb.mjs`: opsi baru `--sekolah`, `--go=cbt`, `--sesi=ID`. startURL memuat `?s=..&go=cbt&sesi=ID`; quitURL ikut membawa `?s=`.
- `js/nav.js`: membaca `?sesi=ID` (divalidasi), `navSesiId()`. `js/banksoal.js`: sesi tujuan tampil paling atas dengan tanda di CBT Online. Ujian tidak dimulai otomatis.
- Server tidak berubah: Config Key dihitung atas alamat lengkap yang dikirim SEB. Per-sesi = Config Key sendiri, gabungkan di `SEB_CONFIG_KEYS`.
- `docs-SEB.md`: bagian "Link SEB langsung ke sesi ujian". Uji: `uji-seb-keluar`, `uji-cbt` (160) lulus.

## LKPD v2: modul baru LKPD-X-18 (Membongkar, Memeriksa, dan Memasang Komponen sesuai Manual Servis)
- `js/lkpd-v2-x18.js` (baru, hanya data, Draft, tidak aktif): Kelas X Genap, TP X.6.4, job sheet praktik, **36 JP = 9 pertemuan x 4 JP (180 menit)** sesuai matriks ringkas jam revisi; unit SKKNI 034, 049 (L3), 051 (L3), 052 (L3) sebagai usulan yang perlu diverifikasi.
- Susunan: Pertemuan 1 (pemantik, materi, gerbang, APD, cek alat) dan Pertemuan 9 (penilaian kinerja, refleksi, remedial atau pengayaan) tanpa kegiatan; Pertemuan 2 sampai 8 = Kegiatan 1 sampai 7, satu kartu per pertemuan (tidak disatukan): 1 manual servis dan cover body, 2 pengencangan sesuai torsi dan urutan, 3 kepala silinder, 4 silinder, piston, dan ring, 5 generator section, 6 kopling dan transmisi (bak transmisi tidak dibuka; poros dan gigi tetap di LKPD-XI-17), 7 uji fungsi dan laporan servis. Tiap kegiatan menutup siklus bongkar, periksa, pasang sehingga engine utuh di akhir pertemuan.
- 42 langkah (waktu per kegiatan 100 sampai 135 menit, semua kurang dari 180), 12 komponen Pemeriksaan dan bukti, 12 soal latihan isian (torsi, kerataan, rasio kompresi, volume langkah, celah piston dan ring, hambatan stator, daya, plat kopling, persen waktu), gerbang 5 soal (3 PG, 1 PG kompleks, 1 PG kategori), 10 butir K3, 6 analisis, rubrik 6 aspek berbobot 100 dengan K3 sebagai aspek penghenti. Tanpa tabel F (`tabel:[]`).
- Angka spesifikasi (torsi, batas kerataan, celah, hambatan, tebal plat, oli) dikosongkan untuk diisi guru dari manual servis; angka pada soal hanya contoh hitung.
- `js/akademik-data.js` dan `tools/matriks-lkpd.py`: status Peta LKPD X-18 (dan X-12) menjadi Draft (V2). `index.html` dan `service-worker.js` memuat modul baru.
- Uji: `tools/uji-lkpd-x18.mjs` (baru, 48 lulus); xi18 100, x12 23, v2 280, master 39, format 69, semua 83, gerbang 47, akademik 149 lulus; `periksa` dan `audit-izin` tanpa temuan baru.

## LKPD v2: tombol Kunci kegiatan sesuai jumlah kegiatan
- `js/lkpd-kunci.js`: `lkkIsLockable` tidak lagi membatasi ke pertemuan tengah (`n>1 && n<total`). Setiap kegiatan yang kartunya tampil punya satu tombol kunci. Pada LKPD-XI-17 dan XI-18 (3 pertemuan) tombolnya kini **Kunci Kegiatan 1, 2, 3, 4** (sebelumnya hanya Kegiatan 2 dan 3). Pada modul 5 pertemuan (X-06) tidak berubah: pertemuan awal dan akhir tanpa kegiatan tetap tidak punya kunci. Pilihan "Sampai Kegiatan N" di Pengaturan guru ikut menampilkan semua kegiatan.
- Isian yang ikut terkunci per kegiatan tetap sama (langkah, pemeriksaan, soal latihan, waktu aktual, analisis); gerbang, K3, dan refleksi tetap bebas. Analisis XI-18 ikut Kegiatan 4 karena berada di pertemuan 3.
- Uji: `uji-lkpd-v2` 280 (ditambah 3 butir kunci XI-18), lainnya tetap lulus.

## LKPD: ceklis "Sudah terisi" pada Pemeriksaan dan bukti dihapus
- `js/lkpd.js`: kolom **Terisi** (kartu "Sudah terisi" di HP) pada tabel Hasil pemeriksaan dihapus. `lkRowOk` kini menganggap komponen terisi bila **Hasil aktual berisi dan Status dipilih** (bukan "Belum diperiksa"), sama dengan aturan LKPD v2 (`lk2Simpan` sudah menurunkan `row<i>` dari dua isian itu). Penghitung Periksa, syarat kirim, dan Analisis memakai aturan yang sama; draf lama yang hanya diceklis tanpa Status dihitung belum terisi.
- `js/lkpd-analisis.js`: keterangan "Terisi lengkap (centang dan hasil aktual)" menjadi "(hasil aktual dan status)".
- Uji: xi18 100, v2 277, master 39, format 69, semua 83, cetak 52, gerbang 47, foto 68, akademik 149, pandu-v2 45, pewaktu 40 lulus.

## LKPD v2: tabel F dihapus, hanya Pemeriksaan dan bukti yang dipakai (X-06, XI-17, XI-18)
- Tabel F1-F3 (kolom 1, 2, 3, Rata-rata, Standar, Status) dihapus dari LKPD-X-06, LKPD-XI-17, dan LKPD-XI-18 (`tabel:[]`, `cekAuto` dibuang). Hasil aktual, standar, status, dan foto kini hanya diisi di kartu **Pemeriksaan dan bukti** (Hasil aktual diisi manual, tidak lagi otomatis dari tabel).
- `js/lkpd-v2.js`: `lk2TabelPct` mengembalikan `null` bila modul tanpa tabel; nilai praktik (verifikasi dan skor) memakai Pemeriksaan saja tanpa dibagi dua dengan tabel; chip "Tabel %", catatan "Tabel n%" di Penilaian guru, dan blok "Data hasil pengukuran" di Detail tidak tampil. `v2.tabel` di data kiriman menjadi `null`. Mesin tabel tetap ada untuk modul lain yang memakai tabel.
- `js/lkpd-master.js`: butir "Tabel data" kini berbunyi "bila ada" (modul boleh tanpa tabel; tabel yang ada tetap harus punya kolom dan baris).
- Teks langkah, hint pemeriksaan, analisis (pertanyaan tentang 3 kali ukur diganti), rubrik Hasil kerja dan Prosedur, indikator, dan panduan observasi tidak lagi menyebut tabel F atau pengukuran 3 kali. Materi dan soal gerbang tentang koreksi nol alat tidak diubah.
- Uji: `tools/fixtur-tabel-x06.js` menyimpan tabel F X-06 lama khusus untuk uji mesin tabel (`uji-lkpd-v2`, `uji-lkpd-format`); `uji-lkpd-xi18` memeriksa tidak ada sisa rujukan tabel F. Lulus: xi18 100, v2 277, master 39, format 69, semua 83, akademik 149. `uji-lkpd-banner` gagal 3 butir sejak sebelum perubahan ini.

## Matriks ringkas jam revisi dipasang: LKPD-X-07 menjadi LKPD-X-06, XI-17 dan XI-18 menjadi 3 x 6 JP, Peta LKPD 54 LKPD
- **Kode modul Alat Ukur: LKPD-X-07 menjadi LKPD-X-06** (sesuai penomoran matriks ringkas; X-07 di matriks adalah Alat Diagnosis Dasar, 12 JP, belum ada modul). Berkas `js/lkpd-v2-x07.js` menjadi `js/lkpd-v2-x06.js`; master V2 (`LKMS.ID`), `LK.module`, padanan Peta LKPD, nama PDF (`LKPD X-06 ...`), dokumen, dan semua uji ikut diganti. Entri CHANGELOG di bawah ini yang menyebut X-07 adalah riwayat dan tidak diubah. Catatan: draf, pengumpulan, dan kunci yang sudah tersimpan dengan id lama `LKPD-X-07` tidak otomatis pindah; modul masih Draft, jadi sebaiknya belum ada data siswa.
- **Peta LKPD**: `tools/matriks-lkpd.py` ditulis ulang untuk membaca `Matriks_LKPD_TSM_Kelas_X-XII_ringkas_jam_revisi.xlsx` (sheet Ringkasan, Matriks Ringkas); `AKD_LKPD_MATRIKS` kini 54 LKPD (X 19, XI 23, XII 12), JP per kelas 432, 648, 352. Status aplikasi: X-06 Draft (master V2), XI-17 dan XI-18 Draft (V2). Padanan XI-17 dan XI-18 menjadi `tepat`.
- **JP per pertemuan**: Kelas X 4 JP, Kelas XI 6 JP, Kelas XII 6 JP. Kelas X disesuaikan ke kelipatan 4 JP (10 LKPD berubah 2 JP: X-01 16, X-04 32, X-05 28, X-06 20, X-08 32, X-09 16, X-10 28, X-13 20, X-14 16, X-19 32; total semester tetap 216). Sisa hanya LKPD-XII-10 (22 JP = 3 x 6 + 4).
- **LKPD-XI-17 dan XI-18**: 6 pertemuan x 3 JP diganti 3 pertemuan x 6 JP (270 menit); Pertemuan 2 memuat Kegiatan 2 dan 3 sebagai dua kartu. Karena hanya 3 pertemuan, hanya Pertemuan 2 yang dapat dikunci siswa.
- `js/lkpd-master.js`: butir "awal dan akhir tanpa kegiatan" tidak berlaku untuk modul 3 pertemuan. `js/lkpd-v2.js`: kalimat penilaian guru menyebut rentang pertemuan praktik dari data (`lk2PertPraktik`).
- Uji: `uji-akademik` 149, `uji-lkpd-xi18` 102, `uji-lkpd-v2` 274, `uji-lkpd-master` 39, `uji-lkpd-semua` 83 lulus. `uji-lkpd-banner` gagal sejak sebelum perubahan ini (3 pemeriksaan). Tidak ada perubahan Appwrite.

## LKPD v2: modul LKPD-XI-17 (Transmisi Manual) dan LKPD-XI-18 (Transmisi Otomatis/CVT), Draft, mengikuti matriks ringkas
- Mengikuti `Matriks_LKPD_TSM_Kelas_X-XII_ringkas.xlsx`: LKPD-XI-18 lama (Transmisi termasuk CVT, 36 JP) dipecah menjadi **LKPD-XI-17 Transmisi Manual** (unit SKKNI 051, level 3) dan **LKPD-XI-18 Transmisi Otomatis (CVT)** (unit 027), masing-masing 18 JP, TP XI.3.2, Kelas XI Genap. Pembagian 18 + 18 JP adalah usulan matriks. Berkas data baru `js/lkpd-v2-xi17.js` dan `js/lkpd-v2-xi18.js` (modul XI-18 sebelumnya digabung, kini hanya CVT).
- Tiap modul: 6 pertemuan x 3 JP (135 menit); pertemuan 1 (materi, gerbang masuk, APD) dan 6 (penilaian, refleksi) tanpa praktik; Kegiatan 1 sampai 4 masing-masing satu pertemuan dan satu kartu. XI-17: pembongkaran dan gigi, garpu pemilih dan bearing, keolengan poros (dial gauge), perakitan dan uji fungsi. XI-18: V-belt, puli primer dan roller, puli sekunder dan kopling sentrifugal (SST), perakitan dan uji fungsi.
- Isi tiap modul: gerbang masuk 5 soal (3 PG, 1 PG kompleks, 1 PG kategori), 6 soal latihan isian berkunci, tabel pengukuran 3 kali, K3 10 butir (4 APD), rubrik 6 aspek berbobot 100 (K3 penghenti), 8 indikator.
- Angka spesifikasi (standar, batas pakai, torsi, jenis dan jumlah oli) sengaja kosong: guru mengisinya dari manual servis. Padanan SKKNI hanya usulan dan perlu diverifikasi.
- `js/akademik-data.js`: padanan modul XI-17 dan XI-18 ke baris matriks lama XI-18 ditandai `sebagian`. Peta LKPD di aplikasi masih memakai matriks revisi2 (62 LKPD); penomoran matriks ringkas (54 LKPD) belum dipasang ke aplikasi. `index.html` dan `service-worker.js` dirilis ulang. Tidak ada perubahan Appwrite.
- Uji: `tools/uji-lkpd-xi18.mjs` (kini memeriksa XI-17 dan XI-18: 14 butir master, hitungan kunci, menit langkah, rubrik); `tools/uji-lkpd-semua.mjs` memeriksa cetak dan kunci untuk tiga modul v2.

## LKPD v2: ukuran huruf judul LKPD, Foto tambahan, dan Pembahasan latihan disamakan
- Judul LKPD (mis. "Penggunaan dan Perawatan Alat Ukur ..."), **Foto tambahan**, dan **Pembahasan latihan** kini 17 px, sama dengan judul banner (`.lk-h2s` di `css/app.css`). Tidak ada perubahan Appwrite.

## Perbaikan: kartu Kunci pertemuan kembali paling bawah (di bawah Pembahasan latihan)
- Pada mode Latihan, kartu Pembahasan latihan sempat tampil di bawah kartu Kunci pertemuan dan progres, dengan ruang kosong di antaranya. Kini Pembahasan disisipkan sebelum kartu Kunci (`js/lkpd-mode.js`), jadi kartu Kunci pertemuan dan progres menjadi kartu paling bawah dan ruang kosong hilang. Uji `uji-pandu-v2` 45 (1 baru). Tidak ada perubahan Appwrite.

## LKPD v2: Alat dan bahan lipat, kartu kegiatan seragam, kunci di kartu bawah dengan ikon gembok, overlay disesuaikan
- **Alat dan bahan** kini banner lipat (tertutup bawaan) seperti bagian Materi lainnya.
- **Kartu Kegiatan** memakai gaya banner Identitas praktik: judul 17 px (sebelumnya besar), latar gradasi dan garis hijau di kiri; isi kartu diberi bantalan sendiri (`.card.lk2-p` di `css/app.css`).
- **Kunci pertemuan dan progres dipindah ke kartu paling bawah** (banner lipat, `lk2BawahKartu`), tidak lagi di dalam bilah tombol bawah, sehingga bilah hanya berisi Simpan draf, Kirim LKPD, Cetak.
- **Ikon gembok** di kanan jam pewaktu pada kartu kegiatan yang sudah dikunci (`lk2Terkunci`, `lk2KunciIkon`). Kartu yang terkunci tidak dihitung waktunya (pewaktu tidak jalan walau kartu dibuka).
- **Overlay Materi & Prosedur / Lembar Kerja** lebih kecil dan posisinya tidak lagi bergantung pada skrip: menumpang di atas bilah tombol bawah (`.lk-ov-bar`), atau melayang di dasar layar bila tidak ada bilah menempel (tab Materi siswa, pratinjau). Ruang kosong di akhir halaman agar isi tidak tertutup.
- Uji `uji-pewaktu-pertemuan` 40 (gembok, banner Alat dan bahan, overlay dua mode); `uji-lkpd-v2` 274, `uji-pandu-v2` 44, `uji-lkpd-format` 69, `uji-pandu` 103 tetap lulus; diperiksa di Chromium tanpa galat. Tidak ada perubahan Appwrite.

## LKPD v2: pewaktu otomatis mengikuti kartu, banner lipat, overlay tombol Materi dan Lembar Kerja
- **Pewaktu tanpa tombol.** Tombol Mulai/Jeda/Lanjut/Selesai dihapus; kepala kartu hanya menampilkan jam (titik berdenyut saat berjalan). Kartu Kegiatan **terbuka = pewaktu jalan, tertutup = berhenti** dan waktunya tersimpan; membuka lagi melanjutkan. Berlaku untuk semua kartu Kegiatan (1 sampai 4). Pindah ke kartu lain, pindah tab, keluar dari LKPD, atau muat ulang juga menghentikan pewaktu (`lkcSelaras` di `js/lkpd-timer.js`, dipanggil dari `lk2Buka` dan tiap render). Kirim membekukan waktu; setelah Kirim berhasil kartu ditutup.
  - Ujian tetap berbasis jam dinding dan kolom waktu terkunci, tetapi waktu **bisa berhenti dengan menutup kartu** (sesuai permintaan).
- **Banner lipat** (tertutup secara bawaan, status diingat selama sesi, cetak membuka semua; `lk2Bn` di `js/lkpd-v2.js`): Materi: Tujuan pembelajaran, Rencana pertemuan, **Teori singkat** (sebelumnya "Memahami"), Gerbang masuk praktik, K3. Lembar Kerja: Identitas praktik, Analisis dan keputusan teknis, Refleksi. Gerbang dan K3 menampilkan ringkasan progres di judul. Saat Kirim menemukan isian kurang, banner yang memuatnya dibuka otomatis; tombol "Ke gerbang masuk" membuka banner Gerbang.
- **Overlay tombol** Materi & Prosedur dan Lembar Kerja melayang di bawah layar (di atas bilah tindakan bila menempel); dua tombol itu dipindah dari deretan tombol atas. Evaluasi dan Riwayat/Rekap tetap di atas. Tersembunyi saat cetak.
- Uji `uji-pewaktu-pertemuan` ditulis ulang (36 pemeriksaan); `uji-lkpd-v2` 274, `uji-pandu-v2` 44, `uji-lkpd-format` 69 tetap lulus; diperiksa juga di Chromium tanpa galat. (`uji-lkpd-banner` gagal sejak sebelum perubahan ini karena `lkpd-v2-banner.js` tidak dimuat aplikasi.) Tidak ada perubahan Appwrite.

## LKPD v2 (X-07): kartu Lembar Kerja terbuka otomatis saat dipilih
- Hanya satu kartu Lembar Kerja yang terbuka. Mengetuk judul kartu atau fokus ke isian di dalamnya membuka kartu itu dan menutup kartu sebelumnya; mengetuk judul kartu yang terbuka menutupnya (`lk2Buka`, `.lk2-p.is-open` di `js/lkpd-v2.js` dan `css/app.css`).
- Saat Kirim LKPD menemukan isian kurang, kartu yang memuat isian merah pertama dibuka otomatis. Cetak tetap membuka semua kartu.
- **Pewaktu pindah ke kepala kartu**: di bawah judul, di kanan pill Target (jam dan tombol Mulai/Jeda/Selesai), terlihat juga saat kartu tertutup (`lkcRow(m,c,true)`, `.lk2-pm` di `css/app.css`).
- **Tidak meloncat**: saat kartu lain menutup, judul kartu yang dipilih dijaga di posisi layar semula (`lk2Buka`). Perbaikan juga untuk ketukan judul yang sempat membuka lalu langsung menutup (fokus ke judul diabaikan).
- Uji tetap lulus (`uji-lkpd-v2` 274). Tidak ada perubahan Appwrite.

## LKPD v2: Kegiatan tidak digabung di Rencana pertemuan dan cetak
- Aturan tetap: **Kegiatan tidak boleh disatukan.** Lembar Kerja sudah memisahkan kartu Kegiatan 3 dan 4; kini Rencana pertemuan dan cetak juga memisahkannya.
- **Rencana pertemuan (Materi):** ringkasan menjadi "K1 25 + K2 20 + K3 20 + K4 15" (sebelumnya "K3+4 35"); Pertemuan 4 menyebut "target praktik K3 20 + K4 15 menit" dan menampilkan daftar langkah serta target menit tiap kegiatan sendiri (`lk2PraktikTeks` di `js/lkpd-v2.js`).
- **Cetak (`js/lkpd-format.js`):** tabel rencana dan spanduk pertemuan memakai teks yang sama; judul Kegiatan 3 dan 4 memuat target menit masing-masing.
- Uji `uji-lkpd-v2` 274 (2 baru). Tidak ada perubahan Appwrite.

## Perbaikan: Lembar Kerja tidak bisa dibuka (bentrok nama global LKC)
- **Penyebab:** pewaktu per pertemuan (`js/lkpd-timer.js`) dan `js/lkpd-cetak.js` sama-sama memakai variabel global `LKC`. Di peramban yang terakhir dimuat menimpa yang lain, sehingga membuka tab Lembar Kerja menimbulkan galat ("Cannot read properties of undefined") dan siswa tetap di Materi.
- **Perbaikan:** variabel pewaktu diganti menjadi `LKCT`. Uji pewaktu mendapat pemeriksaan agar nama itu tidak dipakai lagi; diuji juga di Chromium (gerbang dijawab, Lembar Kerja terbuka, pewaktu kartu berjalan, tanpa galat).

## Editor LKPD v2: nilai gambar skala bisa diubah, kunci disamakan; Kompeten Observasi v2 mengikuti KKM
- **Kolom nilai gambar skala di Editor** (soal isian bergambar): jangka sorong (ketelitian, skala utama, garis nonius), mikrometer (selubung, garis 0,5 mm, bidal), dial gauge (putaran, garis jarum besar), keolengan (garis terbesar dan terkecil). Gambar menampilkan bacaan hasil hitungan (`skgHitung` di `js/lkpd-skala-gambar.js`, `lkeGBox` di `js/lkpd-v2-editor.js`).
- **Peringatan bila kunci tidak cocok dengan gambar**, dengan tombol **Samakan kunci** yang mengisi kunci dari gambar. Peringatan tidak menghalangi simpan.
- **Keputusan Kompeten di Observasi v2** kini juga mensyaratkan nilai akhir minimal KKM (`S.kkm`); catatan lama tidak berubah karena menyimpan hasilnya sendiri.
- Uji baru `uji-editor-gambar` (20 pemeriksaan, termasuk 10 kunci X-07 sama dengan hitungan gambar). Uji lain tetap lulus. Tidak ada perubahan Appwrite.

## LKPD v2: pewaktu per pertemuan, bilah bawah ringkas, Detail guru dilipat
- **Pewaktu per kartu pertemuan (LKPD v2).** Pewaktu tunggal di bilah bawah diganti pewaktu di tiap kartu Lembar Kerja (`lkcRow`, `lkc*` di `js/lkpd-timer.js`); LKPD lama tetap memakai pewaktu tunggal. Pewaktu mengisi kolom "Waktu aktual" otomatis (menit, dibulatkan, minimal 1) dan jumlah semua kartu menjadi waktu kiriman (`lktSec`).
  - **Ujian: waktu tidak bisa dijeda.** Mulai lewat tombol atau otomatis saat kartu diisi; berbasis jam dinding sehingga tetap berjalan walau halaman ditutup atau dimuat ulang; hanya satu kartu berjalan; berhenti lewat Selesai (setelah itu tidak bisa dimulai lagi) atau saat Kirim. Kolom waktu terkunci (readonly) agar tidak diketik manual. Pewaktu tiap pertemuan terpisah, jadi jam dinding tidak lagi terus berjalan lintas hari.
  - **Latihan:** Mulai/Jeda/Lanjut bebas, memulai kartu lain menjeda kartu sebelumnya, kolom boleh diedit. Setelah Kirim semua pewaktu kartu dibersihkan.
- **Bilah bawah tab Materi tidak lagi lengket dan tanpa "Kirim LKPD"** (siswa); hanya Simpan draf dan Cetak. Bilah di Lembar Kerja dirapatkan (`.lk-lite`, `.lk-actions` di `css/app.css`).
- **Detail guru dilipat:** Gerbang masuk, Data hasil pengukuran, Hasil pemeriksaan dan foto bukti, Latihan membaca skala, serta Analisis dan refleksi kini bagian lipat (`lk2DetB`). Identitas, APD, Langkah (kontrol verifikasi), Waktu, dan Kartu nilai tetap terbuka. Cetak membuka semua.
- Uji: `uji-lkpd-v2` 272, `uji-pandu-v2` 44, `uji-lkpd-format` 69, `uji-skala-tanpa-label` 14, uji baru `uji-pewaktu-pertemuan` 21. Tidak ada perubahan Appwrite.

## LKPD-X-07: perbaikan dari evaluasi tim (alur siswa, waktu, nilai)
- **Pesan Kirim LKPD menyebut kolomnya.** Bila Status pemeriksaan belum dipilih, pesan kini berbunyi mis. "Pemeriksaan dan bukti: pilih Status pada \u201cPosisi nol jangka sorong\u201d"; siswa dibawa ke tab yang tepat dan kolom yang kurang diberi garis merah (`lk2Kurang`, `LK2.tandai`, kelas `.lk2-need` di `css/app.css`).
- **K3 wajib dicentang semua sebelum kirim** (sebelumnya lupa mencentang diam-diam memotong hingga 20 poin). Pesan menyebut nomor butir yang belum.
- **Latihan membaca skala pindah ke Lembar Kerja**, per pertemuan (J di Pertemuan 2, M di Pertemuan 3, D di Pertemuan 4), kunci jawaban `q0` sampai `q9` tetap sama sehingga tab Evaluasi, Detail guru, dan cetak tidak berubah. Akibatnya nilai teori ikut terhitung pada kiriman pertama dan dialog kirim tidak lagi menyebut 10 soal "belum dijawab" yang memang terkunci.
- **Gambar latihan tanpa label dan soal tanpa angka bacaan.** `skgSvg(g, true)` menggambar skala tanpa penanda jawaban (garis berimpit tidak merah, tanpa "bidal 28", "garis ke-45", "0,32 mm"). Soal latihan hanya menyebut ketelitian alat. Pembahasan, Detail guru, dan Kunci cetak tetap memakai gambar berlabel.
- **Koreksi nol alat di hitungan otomatis.** Rata-rata F1 dan F2 kini = rata-rata bacaan dikurangi nol alat (kosong dianggap 0), dibulatkan 2 desimal (`dec:2` pada data tabel; sebelumnya tiga desimal mentah, mis. 22,417). F1 kini punya kolom Standar dan Status seperti F2 dan F3.
- **Standar waktu pemula 25 / 20 / 20 / 15 menit (total 80 menit)** menggantikan 9 / 4 / 3 / 4 (20 menit). Menit langkah K1 4+15+6, K2 6+14, K3 8+12, K4 10+5; target Pertemuan 2, 3, 4 = 25, 20, 35. Teks rubrik Waktu mengikuti otomatis.
- **Bawaan terbit Latihan lalu Ujian** (`tahap:true`, `mode:'ujian'` pada data X-07). Pengaturan yang sudah disimpan guru lewat Kelola LKPD tetap menang atas bawaan ini.
- **Pembahasan mode Latihan v2 muncul di bagian bawah Lembar Kerja** (sebelumnya spanduk menjanjikan tab Evaluasi yang tidak ada pada tahap Latihan). Spanduk ikut diubah.
- **Alarm palsu "Cek nilai" pada LKPD v2 diperbaiki.** Pemeriksaan integritas menghitung ulang nilai dengan rumus LKPD lama; kini memakai `lk2ScoreFor` (rumus v2) sehingga nilai tersimpan dan hitung ulang sama.
- **Catatan guru tidak bocor ke siswa/kunci:** kalimat "Ubah soal bila dial gauge sekolah berbeda" dihapus dari pembahasan D1, dan tabel "Peta ke soal lama" (artefak migrasi) tidak lagi dicetak di Kunci.
- Uji: `uji-lkpd-v2` 272, `uji-pandu-v2` 44, `uji-lkpd-format` 69, berkas baru `uji-skala-tanpa-label` 14. Tidak ada perubahan Appwrite.

## LKPD-X-07: kartu kegiatan tidak digabung
- Aturan: **kartu kegiatan tidak boleh digabung.** Pertemuan 4 (4 JP) tetap memuat Kegiatan 3 dan 4, tetapi Lembar Kerja kini punya **4 kartu**: Kegiatan 1 jangka sorong (9 menit), Kegiatan 2 mikrometer (4), Kegiatan 3 dial gauge (3), Kegiatan 4 perawatan (4).
- Data: `kartu:{judul, per:{3:'...',4:'...'}}` pada pertemuan yang memuat beberapa kegiatan memisahkan kartunya (`lk2Kartu`, `lk2Pisah` di `js/lkpd-v2.js`).
- Waktu aktual: kartu terpisah memakai `mtk3` dan `mtk4` (bukan `mt4` gabungan). Detail guru dan cetak menampilkan waktu per kegiatan.
- Kunci hasil: satuan kunci kini satu kartu kegiatan. Kegiatan 3 memakai nomor 4 dan Kegiatan 4 nomor **404** (`lkkUnits`, `lkkDibuka` di `js/lkpd-kunci.js`). Tombol: Kunci Kegiatan 1, 2, 3, 4. Pengaturan guru "Sampai Kegiatan N" ikut memisahkan Kegiatan 3 dan 4. Latihan skala dial gauge ikut Kegiatan 3; analisis ikut Kegiatan 4.
- LKPD-X-07 masih Draft, jadi belum ada kunci atau waktu aktual siswa yang terpengaruh. Uji: `uji-lkpd-v2` 252, `uji-lkpd-format` 69. Tidak ada perubahan Appwrite.

## LKPD-X-07: proporsi praktik 20 menit disesuaikan
- Total praktik tetap **20 menit**, kini dibagi menurut beban kerja: jangka sorong **9** (9 pembacaan + cek nol), mikrometer **4** (3 titik + cek nol), dial gauge **3**, perawatan dan penyimpanan **4** (3 alat + 5R). Sebelumnya 10 / 4 / 3 / 3, perawatan terlalu singkat untuk tiga alat.
- Menit langkah: K1 2+5+2, K2 1+3, K3 1+2, K4 3+1. Target kartu Lembar Kerja: P2 9, P3 4, P4 7 (Kegiatan 3 3 + Kegiatan 4 4).
- Kartu Kegiatan 3 dan 4 kini menampilkan target menit tiap kegiatan; teks rubrik Waktu dan efisiensi dihitung dari menit langkah (tidak lagi ditulis manual).
- Uji: `uji-lkpd-v2` kini memeriksa proporsi, rubrik, dan target per kegiatan. Tidak ada perubahan Appwrite.

## LKPD-X-07 disesuaikan ke 5 pertemuan × 4 JP
- Modul LKPD-X-07 (master V2) kini **20 JP = 5 pertemuan × 4 JP (180 menit), total 900 menit**, sebelumnya 18 JP = 6 pertemuan × 3 JP (810 menit). Sesuai Peta LKPD (X-07 20 JP) dan aturan Kelas X 4 JP per pertemuan.
- Susunan: P1 (awal: pemantik, materi, gerbang masuk, APD, cek alat), P2 Kegiatan 1 jangka sorong, P3 Kegiatan 2 mikrometer, **P4 Kegiatan 3 dial gauge dan Kegiatan 4 perawatan (latihan 9–10 dan analisis)**, P5 (akhir: penilaian kinerja, refleksi, remedial atau pengayaan). Target praktik tetap 20 menit (10 + 4 + 6). Soal gerbang, latihan, langkah, tabel, dan rubrik tidak berubah.
- Lembar Kerja kini 3 kartu (Kegiatan 1, Kegiatan 2, Kegiatan 3 dan 4). Kartu yang memuat dua kegiatan memberi judul tiap kegiatan, waktu aktual dicatat per kartu (`mt4` untuk Kegiatan 3 dan 4). Kunci hasil: siswa bisa mengunci P2 sampai P4; Kegiatan 3 dan 4 terkunci bersama. Keterangan penilaian guru mengikuti jumlah pertemuan (Pertemuan 2–4).
- **Perhatian:** kunci waktu aktual `mt5` (Kegiatan 4 lama) dan `mt6` tidak dipakai lagi. LKPD-X-07 masih Draft dan belum aktif, jadi belum ada kiriman siswa yang terpengaruh; kiriman lama (bila ada) tetap terbaca tetapi `mt5` tidak tampil.
- Uji disesuaikan: `uji-lkpd-v2` 248, `uji-lkpd-format` 68, `uji-lkpd-master` 39, `uji-pandu-v2` 42. Tidak ada perubahan Appwrite.

## Peta LKPD: JP per pertemuan
- Satu pertemuan: **Kelas X 4 JP, Kelas XI dan XII 6 JP** (`AKD_LKPD_TARGET.*.jpp`). Peta LKPD dan ekspor Excel kini menampilkan rincian pertemuan tiap LKPD (mis. `6 × 6 JP`, atau `3 × 6 JP + 1 × 4 JP (sisa)`).
- Kelas XI semuanya pas. Kelas XII pas kecuali LKPD-XII-10 (22 JP, ada satu pertemuan 4 JP karena total 352 JP bukan kelipatan 6). Kelas X: 12 LKPD disesuaikan ke kelipatan 4 JP dengan total tetap 432 JP (X-01 16, X-03 20, X-04 16, X-05 32, X-06 20, X-07 20, X-11 16, X-12 16, X-13 28, X-17 20, X-18 8, X-24 8). Catatan penyesuaian ada pada tiap baris. Susunan modul LKPD-X-07 di aplikasi (6 pertemuan × 3 JP) tidak diubah.

## Peta LKPD: estimasi minggu dan status dirapikan
- Estimasi minggu tiap LKPD kini dihitung dari JP dibagi JP per minggu (X 12, XI 18, XII 22) dengan dua desimal. Sebelumnya dibulatkan satu desimal sehingga total Kelas XI tampak 35,8 minggu, bukan 36. Kartu kelas di Peta LKPD kini menampilkan total minggu per kelas.
- `AKD_LKPD_TARGET.mg` diganti `jpm` (JP per minggu) agar tidak tertukar dengan `mg` per baris (jumlah minggu).
- Status LKPD-X-07 pada matriks menjadi "Draft (master V2)" (sebelumnya "Belum dibuat"). `tools/matriks-lkpd.py` ikut diperbarui (`STATUS_APLIKASI`, hitung `mg` dari JP, kunci `jpm`) sehingga hasilnya sama bila matriks dibangun ulang dari xlsx.
- `tools/uji-akademik.mjs` kini 146 uji. Tidak ada perubahan Appwrite.

# Riwayat pembaruan dan rincian fitur per versi

## Kartu Lembar Kerja LKPD-X-07 disederhanakan
- Tab Lembar Kerja: kartu **Pertemuan 1** dan **6** tidak tampil (`sembunyi:true` di `js/lkpd-v2-x07.js`). Kartu 2 sampai 5 berjudul **Kegiatan 1 jangka Sorong**, **Kegiatan 2 mikrometer**, **Kegiatan 3 dial gauge**, **Kegiatan 4 perawatan** (`kartu:{judul}`).
- **Total praktik 20 menit untuk semua kegiatan**, dibagi per kegiatan (`praktik` pada pertemuan): jangka sorong 9, mikrometer 4, dial gauge 3, perawatan 4 (disesuaikan kemudian). Tiap langkah punya alokasi menit (`menit` pada `v2.langkah`): K1 2+5+2, K2 1+3, K3 1+2, K4 3+1; jumlahnya sama dengan target kegiatan (diuji). Menit pertemuan (135) tetap sebagai waktu belajar.
- Kartu Lembar Kerja disusun sistematis: judul kegiatan, target menit, catatan "Alokasi praktik N dari total 20 menit", Langkah kerja (dengan menit tiap langkah), tabel data, Pemeriksaan dan bukti, lalu Waktu aktual per kegiatan. Judul ganda "Kegiatan 1 · Jangka sorong" dihapus.
- Pewaktu bawah memakai total praktik (`lkmPraktik`): "Perkiraan/Target 20 menit praktik (semua kegiatan)". Rencana pertemuan, rekap waktu, rubrik Waktu dan efisiensi, serta cetak ikut menyesuaikan.
- **Nol alat dicek 1 kali di awal:** tabel F1 dan F2 punya satu isian "Nol alat (cek 1 kali di awal, mm)" di atas tabel (`nolSekali:true`), bukan kolom per baris. Kunci data tetap `t_F1_0_nol` dan `t_F2_0_nol`, jadi draf lama tetap terbaca. Kelengkapan tabel, detail guru, dan cetak ikut (cetak: satu baris "Nol alat" di atas tabel).
- **Hasil aktual terisi otomatis dari tabel** (`v2.cekAuto`, `lk2Auto`): posisi nol jangka sorong dan mikrometer dari isian nol; hasil ukur jangka sorong dan mikrometer dari rata-rata tabel; keolengan dari F3. Kolom hanya-baca, berubah langsung saat siswa mengetik di tabel, dan disimpan ke `actual<i>` seperti biasa. Dial gauge terpasang dan alat di kotak tetap diisi manual.
- **Kunci hanya pada mode Latihan:** tombol Kunci tidak muncul di Ujian, dan catatan kunci lama tidak memaksa isian saat Ujian (`lkkLatihan`). Yang bisa dikunci hanya kegiatan yang kartunya tampil; tombol, pesan, status guru, dan panel Pengaturan memakai nama "Kegiatan N" (`lkkLabel`).
- Uji baru: `tools/uji-lkpd-v2.mjs` 248 uji, `tools/uji-pandu.mjs` 103 uji.

## Pembeda LKPD Latihan dan Ujian
- **Latihan berpemandu, Ujian mandiri:** Latihan menampilkan kartu panduan dan membuka angka acuan lewat tombol Bantuan; Ujian menyembunyikan angka acuan, menampilkan kartu aturan "Ujian mandiri", dan (opsional) mewajibkan foto bukti pada semua komponen.
- **Latihan lalu Ujian di satu LKPD (tanpa salinan):** centang "Latihan dulu, baru Ujian" di Pengaturan. Siswa memulai dari Latihan (Tahap 1, tidak masuk rekap); setelah nilai mencapai KKM 1 kali atau 2 kali berturut-turut, LKPD yang sama otomatis menjadi Ujian (Tahap 2). Ujian gagal membawa siswa kembali ke Latihan (remedial) selama masih ada jatah. Tidak ada LKPD kedua, jadi siswa tidak bingung dengan judul ganda.
- **Gerbang masuk hanya di Latihan, Evaluasi hanya di Ujian (LKPD v2):** soal yang sama di dua tahap hanya menguji hafalan. Latihan memuat Gerbang masuk dan Lembar Kerja (tanpa tab Evaluasi, nilai dari praktik saja); Ujian memuat Lembar Kerja tanpa Gerbang masuk lalu Evaluasi. Pratinjau guru menampilkan versi Ujian.
- **Waktu LKPD v2:** alokasi total (810 menit = 18 JP) tidak lagi dipakai sebagai waktu mengerjakan. Kartu menampilkan "18 JP · 6 pertemuan"; pewaktu bertarget menit per pertemuan (135), tidak merah di Latihan; peringatan "terlalu cepat" di pemeriksaan integritas memakai waktu satu pertemuan.
- **Panel Pengaturan disusun ulang:** Ringkasan untuk siswa di atas, lalu bagian bernomor yang mengikuti mode (Aturan Latihan atau Aturan Ujian dan Latihan sebelum Ujian). Mencentang Latihan dulu langsung menampilkan kolom Syarat nilai.
- **Paket cepat:** tombol Paket Latihan dan Paket Ujian di Pengaturan LKPD (tanpa sorotan mode; paket baru tersimpan setelah Simpan pengaturan).
- Berkas baru `js/lkpd-pandu.js`, `docs-LATIHAN-UJIAN.md`, `tools/uji-pandu.mjs` (101 uji), `tools/uji-pandu-v2.mjs` (42 uji, render v2 asli). Tidak ada perubahan Appwrite. Rincian: `docs-LATIHAN-UJIAN.md`.

## Observasi LKPD Praktik: peringatan kelas tidak sesuai
- Bila Kelas daftar siswa berbeda dari kelas LKPD yang dipilih (mis. LKPD-X-07 dengan Kelas XII), muncul catatan merah di bawah pilihan LKPD. Catatan tidak menghalangi penyimpanan dan ikut berubah saat kelas atau LKPD diganti. `tools/uji-lkpd-v2.mjs` kini 224 uji.

## Formulir Observasi LKPD Praktik dirapikan
- Pemilih **LKPD yang diobservasi** dipindah ke bagian atas formulir dan menggantikan kolom "Unit / pekerjaan praktik" (judul LKPD tampil utuh di bawah pilihan, tersimpan otomatis sebagai unit). Blok "Formulir v2" di bawah daftar siswa dihapus.
- **Kompetensi / jobsheet** terisi otomatis dengan kode LKPD (tetap bisa diubah), dan **Kelas** mengikuti kelas LKPD. Mengganti LKPD memperbarui isian itu.
- `tools/uji-lkpd-v2.mjs` kini 223 uji.

## Observasi LKPD Praktik v1 dihapus
- Formulir **Observasi LKPD Praktik** baru kini selalu memakai formulir v2 (rubrik dari LKPD v2, skala 1-4 + nilai). Tombol "Pakai formulir lama" dan "Pakai formulir v2" dihapus; bila belum ada LKPD v2 tampil pesan "Belum ada LKPD v2 untuk diobservasi".
- Catatan v1 yang sudah tersimpan **tidak dihapus** (tetap di Rekap nilai, Excel, PDF, dan bisa dibuka/diubah dengan formulir lama) supaya nilai siswa tidak hilang. Observasi guru (supervisi) tidak berubah.
- `tools/uji-lkpd-v2.mjs` kini 221 uji.

## LKPD v1 dihapus
- 21 modul LKPD v1 bawaan (X-1 sampai X-6, XI-1 sampai XI-8, XII-1 sampai XII-7) dihapus dari aplikasi: data di `js/lkpd.js` (X-1) dan `js/lkpd-modul.js` (20 modul lain) dikosongkan. Yang tersisa hanya **LKPD v2** (LKPD-X-07, `js/lkpd-v2-x07.js`) beserta mesin LKPD, Master LKPD V2, dan editornya.
- Modul LKPD default kini LKPD-X-07. Padanan Peta LKPD hanya LKPD-X-07; modul aplikasi tanpa padanan kini kosong.
- **Tidak dihapus:** data di Appwrite (salinan modul tersimpan, pengumpulan dan riwayat siswa, hasil penilaian). Modul v1 yang pernah disimpan/diedit guru di Appwrite masih akan tampil; hapus lewat menu Hapus LKPD bila perlu. Bank soal bawaan (54 soal XI-3) tidak berubah.
- Tes disesuaikan: `uji-akademik` 144, `uji-lkpd-master` 39, `uji-lkpd-semua` 29 (semua lulus).

## Bank soal bawaan: hanya soal bentuk TKA dan level HOTS
- Dihapus dari bank soal **bawaan**: 1.266 soal (soal-tka.js 60 soal, 20 unit LKPD selain XI-3 masing-masing 60 soal, dan 6 soal level Pengetahuan dan Pemahaman di XI-3). Alasan: bukan bentuk TKA (PG 4 opsi, kompleks/kategori di luar aturan) atau tidak berlevel HOTS (Aplikasi atau Penalaran).
- Tersisa **54 soal** di `js/soal-lkpd/xi3.js` (LKPD XI-3 Pembongkaran dan Pemasangan Komponen CVT): 34 PG, 10 PG kompleks, 10 PG kategori, semuanya level Aplikasi atau Penalaran.
- `js/cp-peta.js` dipangkas ke 54 soal; `functions/cbt/src/bawaan.json` dan salinannya di `functions/akun-admin/src` dibangun ulang (54 soal). **Deploy ulang fungsi akun-admin** agar penilaian server memakai daftar baru.
- Soal buatan guru di Appwrite tidak disentuh. LKPD bawaan yang soal banknya habis memakai soal evaluasi bawaan modul sendiri; salinan LKPD tersimpan yang sudah bertanda quizV tidak berubah.
- Berkas lama `js/soal-lkpd/*.js` selain `xi3.js` ikut dihapus dari paket; hapus juga di folder proyek (lihat catatan pemasangan).

## Peta LKPD: dikelompokkan per Elemen CP
- Di tab **Peta LKPD**, di dalam tiap kelas (X, XI, XII), LKPD kini dikelompokkan lagi per **Elemen CP** (mis. Kelas X: Wawasan Dunia Otomotif, Kecakapan Kerja Dasar K3 dan Budaya Kerja, dst., 7 elemen; XI 7 elemen; XII 7 elemen). Tiap kelompok elemen menampilkan jumlah LKPD dan total JP, dan bisa dilipat.
- Chip baru **Kelompokkan: Elemen CP / Kelas saja** (bawaan Elemen CP). Filter kelas, Ada di aplikasi, dan pencarian tetap berfungsi; jumlah LKPD (62) dan JP per kelas tidak berubah. Tidak ada perubahan Appwrite.
- `tools/uji-akademik.mjs` kini 144 uji.

## Peta LKPD: daftar dan JP diselaraskan dengan Matriks LKPD revisi2
- Tab baru **Peta LKPD** di Administrasi Akademik (di antara Mata pelajaran dan Tata kelola; juga di laci menu). Hanya lihat, memuat **62 LKPD** dari `Matriks_LKPD_TSM_Kelas_X-XII_SKKNI_revisi2.xlsx`: kode, judul, jenis, semester, elemen CP, TP, JP, estimasi minggu, unit SKKNI, status matriks, serta catatan dan usulan revisi.
- Kartu JP per kelas dihitung dari data dan dibandingkan dengan target: X 24 LKPD = 432 JP, XI 25 LKPD = 648 JP, XII 13 LKPD = 352 JP (semuanya sesuai target). Filter Semua, Kelas X, XI, XII, dan Ada di aplikasi; pencarian judul, kode, TP, elemen CP; kelompok per kelas bisa dilipat.
- **Padanan modul**: 15 kode matriks diberi padanan awal ke modul aplikasi (tepat, sebagian, atau kelas beda), misalnya LKPD-X-07 dengan LKPD-X-07 (v2) dan X-2, LKPD-XI-04 dengan XI-5. Tujuh modul aplikasi tanpa padanan (XI-1, XI-4, XII-1, XII-3, XII-4, XII-5, XII-7) didaftar di bawah daftar. ID modul **tidak diubah** karena pengumpulan siswa tersimpan menurut ID.
- Durasi modul di aplikasi (menit) tidak diubah: itu waktu satu sesi praktik atau ujian, bukan alokasi JP matriks.
- Catatan PKL dari matriks ikut ditampilkan: PKL kelas XII 736 JP, paling sedikit 16 minggu (Permendikdasmen 13/2025 Tabel 13); angka 792 dan 828 JP berasal dari struktur lama. Belum ada menu PKL.
- Lembar baru **Peta LKPD** pada ekspor Excel Administrasi Akademik. Data dibangun oleh `tools/matriks-lkpd.py <berkas.xlsx>` ke blok `AKD_LKPD_*` di `js/akademik-data.js`; padanan modul (`AKD_LKPD_PADAN`) diubah manual. `tools/uji-akademik.mjs` kini 141 uji. Tidak ada perubahan Appwrite.

## Daftar mapel kembali lengkap per kelompok kurikulum SMK
- Halaman **Mata pelajaran** menampilkan lagi **semua mapel SMK** menurut struktur kurikulum: **Kelompok Umum** (PABP, Pendidikan Pancasila, Bahasa Indonesia, PJOK, Sejarah, Seni dan Budaya, Muatan Lokal), **Kelompok Kejuruan** (Matematika, Bahasa Inggris, Informatika, Projek IPAS, Dasar-Dasar Teknik Otomotif, Teknik Sepeda Motor, Kreativitas/Inovasi/Kewirausahaan, PKL), dan **Mata Pelajaran Pilihan**. Tiap kelompok bisa disembunyikan.
- Kelompok **Dasar-Dasar Program Keahlian Teknik Otomotif** dan **Kompetensi Keahlian Teknik Sepeda Motor** dihapus. Dasar-Dasar Teknik Otomotif dan Teknik Sepeda Motor beserta elemen CP-nya kini berada di Kelompok Kejuruan (`akGrupTampil` di `js/akademik.js`).
- Chip filter: Semua (bawaan), Umum, Kejuruan, Pilihan, Produktif. Chip Non-produktif dan tombol "Arsipkan n mapel non-produktif" dihapus supaya mapel umum tidak ikut terarsip.
- Angka Mata pelajaran dan Elemen CP menghitung semua mapel aktif; Tanpa pengampu tetap hanya menghitung mapel produktif. Bawaan kurikulum memuat 31 baris (14 mapel, DDTO dan TSM beserta elemen). Sinkronkan kurikulum melengkapi yang belum ada.
- Pilihan mapel di tugas mengajar dan form bank soal tetap hanya mapel produktif. Pengelompokan di Bank soal tidak berubah. `tools/uji-akademik.mjs` kini 123 uji. Tidak ada perubahan Appwrite.

## UKK bukan mata pelajaran (daftar mapel Administrasi Akademik)
- **UKK Teknik Sepeda Motor (TB-02)** tidak lagi tampil sebagai mata pelajaran. UKK (Uji Kompetensi Keahlian) adalah asesmen kompetensi, bukan baris mapel di struktur kurikulum SMK maupun e-Rapor SMK. Judul yang diawali "UKK" atau "Uji Kompetensi Keahlian" kini disaring seperti judul "LKPD": disembunyikan dari daftar, pilihan mapel, statistik, dan tidak diimpor lagi oleh Sinkronkan kurikulum (`akBukanMapel` di `js/akademik.js`).
- Data lama di Appwrite tidak dihapus; barisnya hanya disembunyikan. Soal bank soal yang mapelnya "UKK ..." tidak berubah. `tools/uji-akademik.mjs` kini 120 uji. Tidak ada perubahan Appwrite.

## Editor soal gerbang masuk LKPD v2
- Tab Soal Editor LKPD v2 kini bisa mengedit penuh **soal gerbang masuk**: teks, pilihan, kunci, bentuk (PG, kompleks, kategori), level Aplikasi/Penalaran, pembahasan wajib, foto, tambah, hapus, urut, dan duplikat (3 sampai 10 soal). Pemeriksaan dan penyimpanan otomatis ke `v2.gate.qs`.
- Turunan Master LKPD V2 dengan topik berbeda kini bisa memakai soal gerbang sendiri. Uji baru `tools/uji-lkpd-gerbang.mjs` (47 uji). Tidak ada perubahan Appwrite.

## Katalog SKKNI selaras dengan matriks LKPD (v105)
- Lima judul unit SKKNI di Administrasi Akademik memakai judul resmi Kepmenaker 147/2019 seperti pada `Matriks_LKPD_TSM_Kelas_X-XII_SKKNI.xlsx`: 035, 036 (ABS), 037, 038 (CBS/UBS), dan 042 (ACG/SMG) tidak lagi disingkat. Selebihnya (50 unit) sudah sama. Pemetaan unit ke elemen CP tidak diubah.
- `tools/uji-akademik.mjs` kini 116 uji. Berkas: `js/akademik-data.js`. Tidak ada perubahan Appwrite.

## Administrasi Akademik: tampilan dan submenu (v104)
- Laci menu: **Administrasi Akademik** menjadi kelompok dengan submenu Guru, Kelas, Daftar siswa, Mata pelajaran, Tata kelola (`js/menu-dasbor.js` dan `js/akademik.js`); baris tunggal lama di kelompok Beranda dihapus.
- Halaman: kepala dengan judul kecil, pil tahun ajaran dan sekolah, bilah tab berikon yang bisa digeser, jarak kartu seragam, avatar inisial pada kartu guru, garis pemisah pada tahun ajaran dan pemeriksaan, tombol hitungan tanpa garis tebal, satu kartu Acuan dan referensi. Gaya baru di `css/app.css` (awalan `.akd`), mengikuti mode terang dan gelap.
- `tools/uji-akademik.mjs` kini 111 uji (tab, bungkus halaman, submenu laci, grup menu). Tidak ada perubahan Appwrite.

## Administrasi Akademik: perapian dan validasi (v103)
- Validasi simpan: rombel ganda (sekolah + tahun ajaran), kode mapel kembar, JP mapel 1-40, mapel berelemen tidak bisa jadi elemen, tahun ajaran harus berurutan (2026/2027), tanggal selesai tidak lebih awal dari mulai.
- Atur anggota rombel membuang id ganda dan siswa rombel lain saat disimpan.
- Pencocokan kata kunci LKPD terkait: kata pendek (ev, ban, rem, ems, ecu, cvt, k3) harus kata utuh; kata panjang cocok di awal kata.
- Keluar akun mereset status tampilan (pilihan anggota, filter, pencarian, kelompok terbuka); daftar guru aman untuk kode sekolah huruf kecil; input JP tugas mengajar min 1; atribut style ganda pada kartu mapel dirapikan.
- Excel Tugas mengajar: kolom Tahun ajaran dan Status. `tools/uji-akademik.mjs` kini 87 uji. Perubahan: `js/akademik.js`, `tools/uji-akademik.mjs`, `docs-AKADEMIK.md`. Tidak ada perubahan Appwrite.

## Administrasi Akademik fokus mapel produktif (v102)
- Bawaan kurikulum dipersempit ke Dasar-Dasar Teknik Otomotif, Teknik Sepeda Motor (dengan elemen CP), dan PKL. Penanda `produktif` pada mapel, kotak **Mapel produktif** di formulir.
- Pemeriksaan pengampu, pilihan tugas mengajar, mapel pada bank soal, dan statistik hanya menghitung mapel produktif; tugas pada mapel non-produktif ditolak.
- Daftar mapel: chip Produktif dan Non-produktif, kelompok produktif lebih dulu. Tombol **Arsipkan mapel non-produktif** di Tata kelola (data tidak dihapus). Kolom Produktif di Excel.
- Perbaikan kecil: teks formulir profil guru tidak lagi menyebut guru dapat membaca profil SDM. `tools/uji-akademik.mjs` kini 61 uji. Tidak ada perubahan Appwrite.

## Administrasi Akademik: perbaikan tata kelola (v101)
- **Profil SDM hanya admin**: izin baca `label:guru` dicabut dari `akademik_sdm` (NIP/NUPTK sebelumnya terbaca semua guru). Aplikasi tidak lagi memuat atau menampilkan profil SDM untuk guru. **Koleksi yang sudah terpasang perlu dijalankan ulang**: `node tools/setup-appwrite.mjs --only=akademik_sdm` (memperbarui izin).
- **JP guru** dihitung dari tugas yang berlaku saja (rombel aktif, tahun ajaran sama dengan yang aktif). Pemeriksaan "guru belum bertugas" dan "mapel belum punya pengampu" memakai aturan yang sama; tugas yang tidak berlaku diberi keterangan di daftar.
- **Jumlah siswa rombel** seragam di kartu Kelas, daftar siswa, dan Excel (hanya akun siswa aktif).
- **Tiga pemeriksaan baru** di Tata kelola: siswa di lebih dari satu rombel, tingkat rombel berbeda dengan kelas akun, anggota nonaktif atau akunnya hilang.
- **Tugas mengajar divalidasi**: tingkat mapel harus cocok dengan rombel, JP bilangan bulat 1 sampai 40, mapel+rombel yang sudah diampu guru lain meminta konfirmasi.
- **Kode `TB-xx`** tidak lagi kembar; **tahun ajaran bawaan** berid tetap; tahun ajaran+semester ganda ditolak; hanya satu tahun ajaran aktif; urutan semester Genap di atas Ganjil.
- Berkas baru `tools/uji-akademik.mjs` (40 uji). Perubahan: `js/akademik.js`, `appwrite.json` (izin `akademik_sdm`), `docs-AKADEMIK.md`.

## LKPD-X-07 menjadi Master LKPD V2
- Halaman Kelola LKPD memuat kartu **Master LKPD V2** pada LKPD-X-07 dan **Kelengkapan sesuai master V2** pada LKPD v2 lain (14 butir daftar periksa).
- Tombol **Buat LKPD v2 dari master** membuka Editor LKPD dengan salinan master (draf, tidak aktif, mencatat `v2.dari`). Master tidak berubah.
- Berkas baru `js/lkpd-master.js` dan `tools/uji-lkpd-master.mjs` (39 uji). Rincian di `docs-LKPD-V2.md`. Tidak ada perubahan Appwrite.

## Cetak LKPD dan Cetak kunci berlaku untuk semua LKPD
- Format cetak PDF dan tombol **Cetak kunci** kini untuk semua LKPD: v2 (gerbang masuk) dan 21 LKPD v1 serta buatan guru (kunci dan pembahasan soal evaluasi). Hanya Guru dan Admin yang melihat tombol; LKPD tanpa soal tidak menampilkannya.
- Rincian di `docs-LKPD-V2.md`; uji baru `tools/uji-lkpd-semua.mjs` (848 pemeriksaan atas 22 LKPD). Tidak ada perubahan Appwrite.

## Kunci pertemuan: urutan bebas, kecuali pertemuan awal dan akhir
- Siswa boleh mengunci pertemuan mana saja yang sudah dibuka guru. Pertemuan awal (P1) dan akhir (terakhir) tidak bisa dikunci siswa. Pada LKPD-X-07: P2-P5.
- Kunci Pertemuan N hanya mengunci isian pertemuan N (dipetakan lewat kegiatan, latihan, dan analisis); gerbang, K3, dan refleksi tetap bebas. Bilah bawah menampilkan satu tombol per pertemuan yang belum terkunci.
- Catatan kunci tidak lagi berantai, jadi guru dapat membuka kunci pertemuan mana pun (tombol "Buka kunci PN" per pertemuan). Batas buka guru (`pertBuka`) tetap berlaku.
- Rincian di `docs-LKPD-V2.md` bagian 4C; uji kunci ditulis ulang (221 uji LKPD v2). Tidak ada perubahan Appwrite.

## Evaluasi LKPD v2 terbuka setelah praktik terverifikasi guru (KKM 75), nilai analisis oleh guru
- **Nilai analisis oleh guru:** Detail guru punya kolom "Nilai analisis (0-100)"; tidak lagi dihitung dari panjang jawaban. Wajib diisi saat "Simpan verifikasi guru" (tombol dipindah ke kartu "Penilaian praktik oleh guru" di akhir Detail).
- **Praktik terverifikasi:** langkah bersaksi hanya dihitung bila disaksikan guru, butir APD hanya bila berparaf, analisis dari nilai guru. Disimpan di `payload.v2.verif` (`n`, `praktik`, `kkm`, `lulus`).
- **Evaluasi terkunci** (hanya kartu soal latihan) sampai nilai praktik terverifikasi >= KKM (minimal 75). Pesan jelas untuk belum kirim, menunggu verifikasi, atau di bawah KKM. Guru dan pratinjau tidak terkunci.
- **Kirim Evaluasi:** kiriman terpisah, nilai = praktik terverifikasi x 85% + teori x 15%, dicatat di `lkpd` dan `hasil`; Detail guru menampilkan jawaban dan kunci.
- Rincian di `docs-LKPD-V2.md` bagian 4B. 36 uji baru di `tools/uji-lkpd-v2.mjs`. Tidak ada perubahan Appwrite.

## Foto pada Materi dan Soal evaluasi, Edit LKPD aman untuk v2
- **Materi**: Edit LKPD, tab Tujuan & teori, tiap topik teori punya tombol **Tambah foto / Ganti / Hapus foto**. Foto tampil di Materi siswa (Memahami / Teori ringkas) dan di cetak. Penanda disimpan sebagai elemen ketiga baris teori `[topik, uraian, 'drive:<id>']`.
- **Soal evaluasi**: tombol foto soal sudah ada untuk PG, PG kompleks, dan PG kategori. Soal **isian angka** (10 soal latihan membaca skala LKPD-X-07) kini punya editor sendiri (pertanyaan, foto, kunci, toleransi, satuan, pembahasan) dan fotonya tampil di soal siswa, detail guru, dan cetak. Tombol **+ Isian angka** tersedia di LKPD v2.
- **Edit LKPD v2 diperbaiki**: sebelumnya "Edit isi" pada LKPD-X-07 menampilkan 21 masalah palsu (alokasi 810 menit, menit langkah 0, soal isian), soal isian berlabel `undefined` dan dipaksa menjadi PG, serta objek `v2` hilang bila disimpan. Kini objek `v2` dan kolom lain dipertahankan, pemeriksaan menit tidak berlaku untuk v2, dan jumlah/urutan langkah, butir K3, dan komponen pemeriksaan dikunci (teks tetap bisa diubah) karena terhubung ke indeks v2.
- Foto diunggah ke Google Drive saat modul disinkronkan, lewat fungsi `foto-drive` yang sama dengan gambar soal; tidak ada perubahan Appwrite. Foto tidak ikut diekspor ke Excel.
- Berkas baru: `js/lkpd-v2-editor.js` (dimuat setelah `lkpd-samakan.js`), `tools/uji-lkpd-foto.mjs` (59 uji). Perubahan kecil pada `lkpd.js`, `lkpd-v2.js`, `lkpd-format.js` (memanggil `lkvMateriImg`).
- **Soal gerbang masuk v2**: tab Soal memuat bagian "Soal gerbang masuk" dengan tombol foto untuk soal dan pilihan (teks dan kunci tidak diubah). Foto disimpan di `v2.gate.qs[].qi/oi` dan diunggah ke Drive seperti foto lain.

## Latihan membaca skala: 10 soal, kode disembunyikan, bergambar
Latihan membaca skala LKPD X-07 menjadi 10 soal (tambahan J4 jangka sorong 45,55 mm dan M4 mikrometer 9,41 mm). Kode soal (J1, M1, D1, dst.) tidak lagi tampil; `id` tetap ada di data. Tiap soal bergambar SVG yang digambar otomatis dari angka soal (parameter `q.g`): skala jangka sorong, mikrometer, dial gauge, dan keolengan. Berkas baru: `js/lkpd-skala-gambar.js`; gaya `.skg` di `css/app.css`. Tidak ada perubahan Appwrite.

**Cetak dirapikan**: cetak LKPD kini benar-benar memakai format acuan (`js/lkpd-format.js` sebelumnya tidak dimuat `index.html`, sehingga cetak jatuh ke format lama). Lembar latihan memuat 10 soal bernomor tanpa kode, tiap soal dengan gambar skala; J4 dan M4 masuk daftar pertemuan 2 dan 3; judul pertemuan dan bukti indikator memakai "latihan soal 1–4, 5–8, 9–10". Tombol **Cetak kunci** (Guru dan Admin) dipasang kembali di `js/lkpd-v2.js`; kunci cetak bernomor 1–10. Uji diperbarui: `uji-lkpd-format.mjs` (10 soal, gambar, tanpa kode), `uji-lkpd-v2.mjs` (formulir observasi skala 1–4 + nilai untuk 6 aspek dan 8 indikator, Excel 21 kolom, draf ubah catatan).

## Gerbang masuk LKPD v2 dinilai otomatis dengan acuan TKA
Nilai gerbang = jumlah poin soal TKA / jumlah soal x 100 (PG 1/0; PG kompleks dan PG kategori nilai sebagian). Lembar Kerja terbuka bila nilai gerbang >= KKM (minimal 75). Kriteria 4 dari 5 soal benar dihapus. Gerbang adalah syarat kelayakan masuk praktik, bukan komponen nilai akhir. Detail guru menampilkan poin per soal; payload menambah `v2.gerbang`. Rincian dan skenario di `docs-LKPD-V2.md` bagian 4A. Tidak ada perubahan Appwrite.

## Format cetak PDF LKPD sesuai acuan
Cetak LKPD kini disusun dari data modul (`js/lkpd-format.js`) mengikuti format PDF LKPD SMKS Medina Bandung: banner pertemuan hijau, tabel isian, kotak centang, paraf, nomor halaman, untuk modul v2 dan semua versi lain. Rincian di `docs-LKPD-V2.md`. Tidak ada perubahan Appwrite.

Tombol **Cetak kunci** (Guru dan Admin) di samping Cetak mencetak Kunci dan Pembahasan Gerbang Masuk berformat PDF acuan; rincian di `docs-LKPD-V2.md`.

Dipindahkan dari README.md tanpa mengubah isi, agar README fokus pada panduan. Bagian di sini disusun menurut urutan versi lama ke baru; fitur yang masih dipakai juga dijelaskan di berkas `docs-*.md` (lihat indeks di README).

## Rekap kompetensi, label Latihan, dan cek sinkronisasi (v40)
- **Rekap kompetensi** (menu, Admin dan Guru): satu halaman per siswa berisi status Kompeten atau Belum kompeten tiap unit, nilai uji praktik, nilai LKPD, dan observasi praktik. Unduh PDF per siswa dan Excel (sheet Ringkasan, Per unit, Observasi). Aturan: nilai terbaru dari tiap sumber; unit Kompeten bila semua sumber yang ada Kompeten; nilai Latihan tidak dihitung; observasi hanya bukti pendukung. Guru hanya melihat observasi yang ia isi sendiri.
- **Rekap LKPD**: tiap pengumpulan berlabel Latihan atau Ujian, dengan filter Semua, Ujian, Latihan (muncul bila ada data Latihan).
- **Cek sinkronisasi** (menu, Admin dan Guru): menampilkan data yang menunggu terkirim, galat sinkron terakhir, dan tombol Bandingkan dengan server untuk observasi, hasil, dan LKPD (hanya membaca). Mendeteksi data yang belum terkirim, data yang hilang di server, dan observasi tanpa izin pemilik.
- Berkas baru: `js/kompetensi.js`, `js/lkpd-rekap-mode.js`, `js/cek-sinkron.js`. Tidak ada perubahan pada Appwrite.

## Bank soal (v41, bentuk soal mengikuti acuan TKA)
Menu **Bank soal** (terpisah dari LKPD): 60 soal TKA SMK bawaan (40 PG, 10 PG kompleks, 10 PG kategori), latihan dengan pembahasan, ujian bertimer dari sesi guru, riwayat siswa, serta pengelolaan bank soal, sesi, dan hasil (ekspor Excel) untuk Guru dan Admin. Koleksi baru: `banksoal`, `soal_sesi`, `soal_hasil` (`node tools/setup-appwrite.mjs --only=banksoal,soal_sesi,soal_hasil`). Berkas baru: `js/soal-tka.js`, `js/banksoal.js`, `css/banksoal.css`. Panduan di `docs-BANK-SOAL.md`.

**Impor dan ekspor soal (v47, Admin dan Guru)**: tab Bank soal punya tombol Impor soal, Template, dan Ekspor Excel. Impor memakai pratinjau, melewati soal ganda, dan hanya mengatur peruntukan, kelas, dan status untuk soal bawaan. Berkas baru: `js/banksoal-io.js`. Detail di `docs-BANK-SOAL.md`.

## Foto bukti per item dan Google Drive (v50)
LKPD punya tombol kamera di tiap komponen pada tabel Hasil pemeriksaan (satu foto per item) dan bagian Foto tambahan (maksimal 3). Foto diunggah ke Google Drive lewat Appwrite Function `foto-drive` (folder `functions/foto-drive`), database hanya menyimpan penanda `drive:<fileId>`. Kunci Google disimpan di environment variable fungsi, bukan di repo. Pemasangan dan uji di `docs-FOTO-DRIVE.md`. Berkas baru: `js/lkpd-drive.js`.

## Pembaruan v51: soal LKPD bentuk TKA, foto per item, dialog dalam aplikasi
- **Soal evaluasi LKPD**: tiap modul bawaan (21 modul) memakai 10 soal dari bank soal unitnya (`js/soal-lkpd/*.js`): 6 PG, 2 PG kompleks, 2 PG kategori (Benar/Salah). Komposisi diatur di `LKQ.MIX` pada `js/lkpd-soal.js`. Penilaian sama dengan Bank soal (nilai sebagian untuk kompleks dan kategori). Berkas baru: `js/lkpd-soal.js`.
- **Foto bukti**: foto tampil langsung di baris item pada tabel Hasil pemeriksaan (miniatur, ketuk untuk memperbesar). Bagian bawah hanya memuat foto tambahan. Foto dikecilkan (sisi 800 px, sekitar 60 KB). Tombol kamera memakai ikon.
- **Dialog dalam aplikasi**: `confirm()` dan `prompt()` bawaan peramban (yang menampilkan alamat situs) diganti dialog aplikasi, `js/dialog.js`.
- Cache service worker: `tbsm-v51`. Fungsi `foto-drive` tidak berubah, tidak perlu deploy ulang.

## Pembaruan v59: Editor LKPD terstruktur dan impor/ekspor modul
- **Editor Guru baru** (`js/lkpd-editor.js`): tab Info, Tujuan & teori, Alat & K3, Langkah, Pemeriksaan, Soal, Penilaian. Isi diedit sebagai baris terpisah (tanpa pemisah `|`), dengan tombol naik, turun, hapus, dan *Tempel banyak*. Soal diedit visual (PG, PG kompleks, PG kategori; ketuk huruf untuk menandai kunci), mode JSON tetap ada. Lencana per tab menunjukkan jumlah masalah, penghitung langsung untuk total menit langkah dan jumlah bobot, serta simpan otomatis ke perangkat dengan tombol Pulihkan. Pengaturan dari panel Pengaturan (mode, kesempatan, jadwal, foto wajib) tidak hilang saat modul disimpan.
- **Impor dan ekspor modul LKPD** (`js/lkpd-io.js`, Admin dan Guru): di daftar LKPD per kelas ada tombol Impor modul, Template, Ekspor kelas, Ekspor semua, dan Ekspor per modul. Satu berkas Excel dapat memuat banyak modul; detail di `docs-LKPD-MODULAR.md`.
- Tidak ada perubahan koleksi Appwrite. Cache service worker: `tbsm-v59`.

## Pembaruan v71: Rekap pengumpulan LKPD lebih rapi
Di halaman Rekap pengumpulan LKPD, deretan tombol Editor Guru, Materi & Prosedur, Lembar Kerja, Evaluasi, dan Rekap LKPD disembunyikan; chip kelas hanya muncul bila ada lebih dari satu kelas; chip Semua/Perlu dicek hanya muncul bila ada data yang perlu dicek; label Ujian di kartu hanya muncul bila ada data Latihan. Berkas baru: `js/lkpd-rekap-rapi.js`. Tidak ada perubahan Appwrite. Cache service worker: `tbsm-v71`.

## Pembaruan v72: pengamanan
Aksi `claim` pada fungsi `akun-admin` (pemetaan ID login tidak lagi bisa dipalsukan siswa), durasi ujian dipulihkan dari sesi guru, skrip `tools/hitung-sri.mjs` untuk SRI CDN. Urutan pemasangan wajib dibaca di `docs-PENGAMANAN-V72.md`. Cache service worker: `tbsm-v72`.

## Pembaruan v73: antrean modul LKPD tidak dikirim akun siswa
Antrean sinkron tersimpan per perangkat, bukan per akun. Perubahan modul LKPD sisa sesi guru/admin yang belum terkirim ikut dicoba dikirim saat siswa login di perangkat yang sama dan ditolak Appwrite (izin label lkpdeditor). Kini antrean modul hanya dihitung dan dikirim untuk guru/admin; untuk siswa tetap disimpan sampai guru/admin masuk. Cache service worker: `tbsm-v73`.

## Unit UKK 2026/2027 (v74)
Katalog uji praktik kini berisi 4 unit UKK (Kelas XII, 20 menit, kode KM25.2.2.2): UKK-1 Engine injeksi Vario KZR (16 item), UKK-2 CVT Beat Pop (9), UKK-3 Rem Supra X 125 karburator (13), UKK-4 Kelistrikan bodi Supra Fit (10). Tiap item lembar UKK menjadi butir proses kerja beserta standarnya; kolom Hasil Pemeriksaan dan Kesimpulan menjadi dua butir aspek Hasil. Butir wajib (penentu Kompeten): UKK-2 butir 9 (pemasangan CVT) dan UKK-3 butir 6 (kebocoran rem). Unit lama tetap di `JOBS_ARSIP` sehingga nilai lama tetap terbaca. Perubahan: `js/data.js`, versi `?v=74`, `CACHE=tbsm-v74`.

### Tampilan form UKK (v75)
Unit UKK ditampilkan seperti lembar UKK: identitas (satuan pendidikan, konsentrasi, kode, alokasi waktu, judul tugas, nama siswa, NIS/kelas, tanggal, penguji) dan tabel No, Nama item pekerjaan, Standar/Spesifikasi, Hasil Pemeriksaan (isian teks), Kesimpulan (Sesuai / Tidak sesuai). Di layar sempit tiap baris menjadi kartu. Skor = persentase butir Sesuai; butir Wajib tetap menentukan Kompeten. PDF per siswa (`UKK_nama_UKK-n.pdf`) memakai tata letak yang sama beserta catatan dan tanda tangan penguji. Isian Hasil Pemeriksaan ikut tersimpan di kolom catatan hasil. Berkas berubah: `js/data.js`, `js/views.js`, `js/actions.js`, `js/export.js`, `css/app.css`.

## Pembaruan v76: Form UKK mengikuti Lembar Kerja LKPD
Form UKK Perawatan Berkala (UKK-1 sampai UKK-4) kini memakai tampilan tab Lembar Kerja LKPD: kartu **Identitas praktik** (sekolah, konsentrasi, nama siswa, NIS, kelas, tanggal, tipe kendaraan, penguji) dan kartu **Hasil pemeriksaan** dengan kolom Komponen, Hasil aktual, Standar manual, Status (Belum diperiksa, Sesuai, Tidak sesuai), dan Catatan per item. Status Sesuai tetap menjadi butir terpenuhi pada skor. Catatan per item ikut tersimpan di rekap dan di PDF UKK. Berkas berubah: `js/views.js`, `js/actions.js`, `js/export.js`, `css/app.css`. Cache service worker: `tbsm-v76`.

## Pembaruan v80: Tata kelola UKK disamakan dengan modul LKPD
Berkas utama: `js/ukk-kelola.js` (ditulis ulang), dengan penyesuaian kecil di `js/ui.js`, `js/menu-dasbor.js`, `js/views.js`. Ekspor dan impor UKK sengaja belum dibuat.

**Alur menu (dua tingkat, seperti LKPD Praktik)**
- Dasbor punya kelompok **UKK** dengan satu baris per kelas (siswa hanya melihat kelasnya).
- Tingkat 1, daftar unit: kartu ringkas dengan **Kelola unit** dan **Tampilkan/Sembunyikan**; di atas ada **+ UKK baru**, **Tampilkan semua**, **Sembunyikan semua**.
- Tingkat 2, **Kelola unit**: tombol Pratinjau, Edit isi, Duplikat, Tampilkan/Sembunyikan, Kembalikan bawaan (unit bawaan yang sudah diedit), Hapus (unit buatan sendiri); tab **Hasil penilaian** (tombol Nilai siswa, statistik, daftar hasil, filter Penilaian atau Penilaian + Latihan) dan **Pengaturan** (tampil, kesempatan, jadwal buka/tutup, terapkan ke semua UKK kelas).
- Tombol back HP mundur satu tingkat: editor (konfirmasi bila ada perubahan), pratinjau, Kelola unit, daftar. Pindah menu atau kelas selalu kembali ke daftar.
- Ceklis Tampilkan di Pengaturan dan tombol Tampilkan/Sembunyikan selalu sinkron.

**Teknis**
- Dokumen UKK tetap di koleksi `lkpd_modules` (`jenis:'ukk'`), jadi sinkronisasi Appwrite, antrean offline, dan izin label `lkpdeditor` sama dengan modul LKPD. Tidak ada koleksi atau atribut baru.
- Semua penyimpanan lewat satu pintu `ukkStore`, yang memanggil `ukkValidateDoc`: ID 2–32 karakter (huruf, angka, _ atau -), judul maks. 180, tipe kendaraan wajib, kelas valid, status draft/published, waktu 1–600 menit, 1–60 butir (komponen maks. 200, standar maks. 300 karakter), identitas lembar maks. 120 karakter, kesempatan 0–9, jadwal tutup setelah buka, ukuran dokumen maks. sekitar 450 KB.
- ID unit baru tidak boleh bentrok dengan unit atau modul LKPD lain (koleksi dipakai bersama).
- Unit bawaan (UKK-1 sampai UKK-4) tidak dapat dihapus, hanya disembunyikan. Dokumen lama yang bertanda hapus pada unit bawaan dibaca sebagai disembunyikan. Unit buatan sendiri yang dihapus diarsipkan, nilai lama tetap terbaca di rekap.
- Unit baru dan hasil duplikat dimulai sebagai Draft, seperti modul LKPD. Jadwal dan kesempatan dipertahankan saat isi unit diedit.

**Pengeditan**
- Editor terstruktur bertab: **Info** (ID, kelas, judul, tipe kendaraan, waktu, SKKNI, status Draft/Terbit, aktif), **Identitas lembar** (sekolah, konsentrasi, kode, tahun, bentuk), **Butir pemeriksaan**.
- Butir diedit sebagai baris terpisah (komponen, standar, ceklis Butir wajib) dengan tombol naik, turun, hapus, tambah, dan **Tempel banyak** (`Komponen | Standar | wajib`).
- Lencana masalah per tab dan ringkasan tiga masalah pertama; penghitung butir dan butir wajib langsung.
- Draf otomatis di perangkat (`localStorage`, kunci `tbsm-ukk-ed-draft`, berlaku 14 hari) dengan tombol Pulihkan.
- **Simpan unit** atau **Simpan dan pratinjau**. Pratinjau menampilkan lembar versi siswa tanpa pengisian dan menyebut apa yang saat ini dilihat siswa (belum dibuka, ditutup, atau terbuka).
- Cache service worker `tbsm-v80`, skrip `?v=76`.

## Pembaruan v81: analisis nilai, mode Latihan/Ujian UKK, dan pelengkap UKK
- **Analisis nilai** (Rekap nilai > tab **Analisis**, Admin dan Guru): distribusi nilai (0–59, 60–69, 70–79, 80–89, 90–100), daftar siswa remedial (status pengumpulan terakhir belum kompeten), rekap per unit, per kelas, per siswa (diurutkan dari rata-rata terendah), dan tren bulanan. Filter kelas mengikuti Rekap nilai. Pilihan **Penilaian** (default) atau **Penilaian + Latihan**.
- **Unduh Excel analisis** menghasilkan tujuh lembar: Ringkasan, Distribusi, Per unit, Per kelas, Per siswa, Tren bulanan, dan Remedial. Tombol Unduh Excel rekap pada tab Data tidak berubah. Berkas baru: `js/nilai-analisis.js`.
- **Mode Latihan dan Ujian per unit UKK** (Kelola unit > Pengaturan): Latihan boleh diulang tanpa batas dan hasilnya tercatat sebagai Latihan (tidak masuk rekap). Ujian mencatat hasil siswa sebagai Penilaian sehingga masuk rekap dan kompetensi. Pengaturan kesempatan hanya tampil pada mode Ujian.
- **Kesempatan ujian** hanya dihitung dari pengerjaan Ujian siswa sendiri (dikenali dari akun pengirim), bukan dari penilaian yang dibuat guru. Unit yang sudah ada tetap berstatus Latihan agar perilakunya tidak berubah sampai guru memilih Ujian.
- **Label mode** tampil di kartu unit untuk guru dan siswa. Tombol siswa berbunyi Mulai ujian atau Mulai latihan sesuai mode.
- **Pelengkap UKK**: Kelola unit > Hasil penilaian kini punya tombol **Unduh Excel** (sheet Ringkasan, Hasil, Distribusi, dan Belum dinilai) serta panel **Analisis unit** dan daftar **Belum dinilai** untuk siswa kelas unit yang belum punya penilaian. Berkas baru: `js/ukk-xls.js`.
- Tidak ada perubahan koleksi Appwrite. Mode unit disimpan di dokumen `lkpd_modules` (`jenis:'ukk'`) bersama pengaturan lain.
- Analisis per butir UKK (persentase Sesuai per item) belum tersedia: status tiap butir belum disimpan di catatan hasil.
- Cache service worker: `tbsm-v81`. Skrip `?v=81`.

## Pembaruan v82: foto wajib terlihat di pengaturan guru dan admin
- Kartu modul LKPD menampilkan lencana **Foto wajib N item** bila ada komponen yang wajib difoto (guru dan admin).
- Panel Pengaturan modul menampilkan daftar komponen yang wajib foto (sesuai yang tersimpan) di bagian atas bagian Foto bukti wajib, atau pesan bahwa belum ada item yang diwajibkan.
- Cache service worker: `tbsm-v82`. Skrip `?v=82`.

## Pembaruan v83: tahap 1 foto wajib UKK
- Editor butir UKK punya ceklis **Wajib foto** (satu foto per butir). Pengaturan unit menampilkan daftar butir yang wajib foto, dan pratinjau memberi lencana **Foto**.
- Di form siswa, butir wajib foto punya tombol kamera. Foto diambil lewat kamera yang sama dengan LKPD, dikompres, dan disimpan di draft perangkat per peserta (atau per kelompok di mode Latihan). Foto belum dikirim ke Drive; itu tahap 2.
- Tombol Hitung hasil tidak bisa dijalankan sebelum semua foto wajib terisi. Kekurangannya ditampilkan di bilah bawah.
- Mengambil foto pertama juga memulai waktu, sama seperti mengisi butir pertama.
- Cache service worker: `tbsm-v83`. Skrip `?v=83`.

## Pembaruan v84: tahap 2 foto wajib UKK (unggah dan penyimpanan)
- Saat Simpan, foto per butir UKK dicatat ke koleksi `lkpd_bukti` memakai jalur yang sama dengan LKPD: label `c<nomor>|<nama komponen>`, ID hasil sebagai `lkpdId`, ID unit sebagai `moduleId`. Unggah ke Google Drive dilakukan oleh fungsi `foto-drive` yang sama dan dengan pengaturan folder dan ukuran yang sama.
- Pada mode Latihan kelompok, foto kini dicatat untuk setiap anggota (berkas di Drive hanya diunggah sekali, lalu dipakai bersama). Hasil kelompok yang disimpan sebelum perubahan ini tetap hanya punya foto pada anggota pertama.
- Hasil yang punya foto bukti mendapat catatan "Foto bukti: n butir" dan tombol **Lihat foto** di Hasil penilaian.
- Cache service worker: `tbsm-v84`. Skrip `?v=84`.

## Pembaruan v85: perbaikan urutan muat dan UKK ujian individu
- Perbaikan: `ukk-foto.js` kini dimuat setelah `uji-waktu.js`. Pada v83 dan v84, file itu dimuat terlalu awal sehingga penjaga Hitung hasil (foto wajib belum lengkap) tidak terpasang.
- UKK mode Ujian dinilai per siswa. Tombol Kelompok dinonaktifkan dan pemulihan kelompok dari draft atau dari Ulangi dibatalkan untuk unit Ujian. Mode Latihan tetap boleh kelompok.
- Cache service worker: `tbsm-v85`. Skrip `?v=85`.

## Pembaruan v86: tahap 3 PDF UKK sesuai lembar kerja
- PDF UKK memakai tata letak lembar kerja UKK: kotak RAHASIA dan Paket di kop, judul UJI KOMPETENSI KEAHLIAN, LEMBAR KERJA SISWA, dan UJIAN PRAKTIK KEJURUAN.
- Identitas memuat satuan, kompetensi keahlian, kode, alokasi waktu, bentuk soal, tipe kendaraan, judul tugas, nama, kelas, dan tanggal. Nomor peserta ditampilkan dalam 13 kotak yang diisi dari NIS.
- Tabel pemeriksaan memakai kolom No urut, Jenis pekerjaan, Standar/batas servis, Hasil pengukuran/analisis, dan Kesimpulan (Sesuai atau Tidak sesuai). Catatan per butir ikut ditampilkan di kolom hasil.
- Lampiran foto bukti pada halaman tersendiri, satu foto per butir.
- Pengesahan: kotak NILAI (skor, status, KKM) dan kotak PENGUJI dengan baris Penguji Internal dan Penguji Eksternal. Tempat dan tanggal diambil dari pengaturan unit.
- Editor identitas unit punya kolom baru **Nomor paket** (default 1) dan **Tempat pengesahan** (default Sumedang).
- Cache service worker: `tbsm-v86`. Skrip `?v=86`.

## Pembaruan v87: Cetak UKK memakai PDF baru, latihan bisa selesai lebih awal
- Tombol **Cetak** pada UKK membuat PDF yang sama dengan **Unduh PDF** (kop, identitas, nomor peserta, tabel, lampiran foto, dan pengesahan), lalu membukanya di tab baru untuk dicetak. Sebelumnya Cetak memakai tampilan HTML lama.
- PDF bisa dibuat saat ujian masih berjalan. Nilai dan status ditulis "Belum selesai" sampai Hitung hasil ditekan.
- Mode Latihan boleh menekan Hitung hasil ketika setiap peserta sudah mengisi minimal satu butir dan foto wajib lengkap. Butir yang kosong dihitung belum sesuai. Mode Ujian tetap mensyaratkan semua butir terisi.
- Cache service worker: `tbsm-v87`. Skrip `?v=87`.

## Pembaruan v88: lampiran foto, penguji, dan label Latihan UKK
- Lampiran foto di PDF UKK mempertahankan rasio asli (foto potret dari HP tidak lagi dipaksa menjadi lanskap). Tiga foto per baris, enam per halaman, ukuran lebih kecil.
- Kotak PENGUJI membagi dua kolom, kiri Penguji Internal dan kanan Penguji Eksternal, masing-masing dengan garis tanda tangan.
- Hasil latihan UKK ditampilkan sebagai **Latihan UKK** di Rekap nilai, Hasil penilaian UKK, Excel, dan PDF rekap. Nilai yang tersimpan tetap "Latihan", jadi filter dan rekap kompetensi tidak berubah.
- Cache service worker: `tbsm-v88`. Skrip `?v=88`.

## Pembaruan v89: PDF UKK bisa diunduh ulang dari Rekap
- Saat **Simpan**, rincian setiap butir UKK (status, hasil ukur, catatan, standar, dan identitas lembar) disimpan di kolom `payload` pada koleksi `hasil`. Identitas dan standar disimpan sebagai salinan saat ujian, jadi PDF lama tidak berubah walaupun unitnya diedit kemudian.
- Kartu hasil UKK di **Rekap nilai** (siswa dan guru) dan di **Hasil penilaian** (guru) punya tombol **Unduh PDF**. PDF memakai tata letak yang sama dengan Unduh PDF di layar hasil, termasuk foto bukti. Foto diambil dari perangkat, atau dari Google Drive bila belum ada di perangkat.
- Kelompok: PDF setiap anggota menampilkan nama seluruh anggota. Foto kini tersimpan untuk setiap anggota, sehingga PDF semua anggota memuat lampiran foto (hasil kelompok lama hanya punya foto pada anggota pertama).
- Hasil yang disimpan sebelum v89 tidak punya rincian, sehingga tombol Unduh PDF tidak muncul untuk hasil tersebut.
- **Perlu `appwrite push collections`** agar atribut `payload` (100.000 karakter) ditambahkan ke koleksi `hasil`.
- Cache service worker: `tbsm-v89`. Skrip `?v=89`.

**CBT online (Bank soal)**: token ujian, layar ujian ala CBT (navigasi nomor, ragu-ragu, layar penuh, kunci saat pindah tab), pemantauan langsung oleh guru (tambah waktu, akhiri, buka kunci), penilaian di server, daftar hadir cetak, dan analisis butir soal. Berkas baru: `js/cbt.js`, `js/cbt-staf.js`, `functions/cbt`, `tools/gabung-cbt.mjs`. Pemasangan di `docs-CBT.md`.

## Pembaruan UKK v90
- **Ujian siswa (mode Ujian)**: hasil tersimpan otomatis saat dihitung; tombol Ulangi dan catatan dikunci, siswa menekan Selesai. Mode Latihan boleh keluar saat berjalan (waktu tetap jalan, isian tersimpan).
- **Ekspor Excel UKK**: tombol Ekspor nilai kelas, sheet rincian butir (`js/ukk-butir.js`) dan impor/ekspor UKK (`js/ukk-io.js`).
- **Hapus satu pengumpulan LKPD (v91)**: Admin kini bisa menghapus satu pengumpulan dari halaman Detail (tombol "Hapus pengumpulan ini", ikut menghapus foto buktinya). Berkas: `js/lkpd-hapus.js`. Hapus nilai massal tetap di Administrasi > Hapus nilai.
- **Rekap LKPD per kelas (v93)**: Admin/Guru melihat semua kelas sekaligus, dikelompokkan per kelas dengan jumlah data dan rata-ratanya; tidak ada chip pilihan kelas. Berkas: `js/lkpd-rekap-kelas.js`.
- **Hapus nilai per baris (v94)**: di Rekap nilai, Admin punya tombol "Hapus nilai ini" di tiap kartu. Menghapus satu pengumpulan LKPD dari Detail kini ikut menghapus barisnya di Rekap nilai.
- **Kroscek navigasi (v95)**: (1) Tombol back HP kini nonaktif juga saat siswa mengerjakan atau mengirim CBT Online mode Ujian (sebelumnya hanya LKPD Ujian dan Unit Ujian). (2) Back dari sub-halaman Bank soal/CBT Online (Riwayat, Detail, Hasil, Atur latihan, form soal/sesi) kembali ke halaman utamanya dulu, bukan langsung ke Beranda. (3) Hasil penilaian yang belum disimpan meminta konfirmasi sebelum dibuang, baik lewat tombol back, menu laci, ganti peran, maupun keluar akun. (4) Pemulihan posisi setelah reload kini memeriksa izin peran aktif untuk tiap tab (`NAVPERM` di `js/nav.js`). (5) Menu Nilai Akhir UKK kini ikut kelompok UKK di laci (`js/ukk-akhir.js` dimuat sebelum `js/menu-dasbor.js`). Pemetaan back per tingkat: LKPD (editor, detail, modul), Observasi (form), Observasi UKK, Rekap kompetensi (detail), Bank soal/CBT (sub-halaman), Unit uji (ujian, hasil); tab lain langsung ke Beranda.

## Soal grup
Satu stimulus (teks atau gambar) untuk beberapa soal, di Bank soal dan kuis Editor LKPD, termasuk ujian dan cetak soal. Berkas baru: `js/soal-grup.js`, uji `tools/uji-grup.mjs`. Tidak ada perubahan Appwrite. Panduan di `docs-SOAL-GRUP.md`. Excel Bank soal dan LKPD punya kolom Grup dan Stimulus. Analisis butir lintas sesi di `js/butir.js`.

## Pra-unduh soal
Siswa menyiapkan gambar soal sesi sebelum token dirilis. Berkas baru: `js/pra-unduh.js`, uji `tools/uji-pra.mjs`. Tidak ada perubahan Appwrite atau fungsi. Panduan di `docs-PRA-UNDUH.md`.

## Format cetak PDF LKPD v2 dan gerbang PG
Nama berkas PDF `LKPD <id> <judul> <sekolah>`, tabel hanya untuk rencana pertemuan, F1 sampai F3, dan tanda tangan, soal PG/kompleks/kategori dan status tercetak sebagai kotak pilihan, unsur khusus aplikasi dibuang, nomor halaman. Gerbang masuk LKPD-X-07 berbentuk 5 soal PG (HOTS, bentuk TKA). Kolom `peran` akun jadi 64 karakter (`tools/perbesar-peran.mjs`). Rincian di `docs-LKPD-V2.md` dan `docs-PERAN-GANDA.md`.

## CP PKL di Peta LKPD
Prodi `PKL` dengan empat elemen CP (SFT, HSP, HSG, WIR) ditambahkan ke matriks (`tools/matriks-lkpd.py`, `AKD_LKPD_PRODI`, `AKD_LKPD_CP`), data `AKD_PKL_ELEMEN`/`AKD_PKL_TP` di `js/akademik-data.js`, mapel turunan `m_pkl_1..4`, pilihan Elemen CP kelas XII di Editor LKPD, kartu **CP PKL** di Peta LKPD, dan lembar Excel **CP PKL**. Total 54 LKPD dan 1432 JP tidak berubah. Uji: `tools/uji-akademik.mjs`, `tools/uji-lkpd-kode.mjs`. Panduan di `docs-LKPD-KODE.md`.

## Menu PKL: absensi selfie, tempat PKL, penempatan, jurnal, kunjungan, nilai, kelengkapan
- `js/pkl.js` (baru), menu **PKL** (kelompok Praktik Kerja Lapangan). Siswa: absen Masuk/Pulang/Izin/Sakit dengan selfie dan lokasi GPS, jurnal kegiatan, tempat dan pembimbing. Guru/Admin: Tempat PKL (perjanjian kerja sama, instruktur, kuota, koordinat), Penempatan, Absensi, Jurnal, Kunjungan monitoring, Nilai 4 TP, Kelengkapan 11 butir, Rekap, dan Excel. Kepala Sekolah hanya melihat. Panduan: `docs-PKL.md`.
- `appwrite.json`: koleksi baru `pkl`, `pkl_catat`, `pkl_nilai` (jalankan `node tools/setup-appwrite.mjs --only=pkl,pkl_catat,pkl_nilai`). Penempatan di `pkl` tanpa nama siswa; temuan audit `BACA-USERS:pkl` diterima di `tools/audit-izin.baseline.json`.
- `tools/uji-pkl.mjs` (68 butir). `tools/uji-lkpd-struktur.mjs`: dua butir lama menguji penanda `lks-grp` yang sudah diganti bilah berkelompok (`lke-gt`); ujinya disesuaikan, aplikasi tidak berubah.

## PKL: selfie ke Google Drive dan cetak PDF nilai dan jurnal
- **Selfie ke Drive**: `js/pkl.js` mengunggah selfie lewat fungsi `foto-drive` (nama `PKL_<Kelas>_<Nama>_<jenis>_<tanggal-jam>`), payload absen hanya `drive:<fileId>`; ditampilkan lewat aksi baru `getpkl` (izin dokumen `pkl_catat`), maksimal 3 pengambilan sekaligus. Fungsi belum dipasang: selfie tetap di payload. `functions/foto-drive` v1.2.0 dan arsip `functions/foto-drive.tar.gz`.
- **PDF**: Daftar Nilai PKL per siswa atau semua (Lampiran 5) dan Jurnal PKL (Lampiran 2); siswa dapat mencetak jurnalnya sendiri.
- `tools/uji-pkl.mjs` kini 99 butir (Drive, PDF, dan fungsi `getpkl`).


## PKL: semua pilihan (select) memakai lembar pilihan secara penuh dan sistematis
- `js/pkl.js`: semua `<select>` PKL (isian formulir dan saringan tab) kini dibuat oleh satu pembangun, `pkSelectHtml`, dari satu bentuk data (opsi `{v,l,ket,off}`, kelompok `{g,o}`). Lembar pilihan `js/bank-pilihan.js` terpakai penuh: judul (`data-judul`), keterangan kecil (`data-ket`), kelompok (`optgroup`), pilihan kosong terpisah, pilihan nonaktif, dan kotak Cari.
- **Formulir**: Siswa dikelompokkan (Belum ditempatkan / Sudah punya penempatan aktif, yang kedua nonaktif); Tempat dikelompokkan menurut kuota (yang penuh nonaktif) dengan keterangan kota, isi/kuota, dan status perjanjian; di Kunjungan dikelompokkan menurut kebutuhan monitoring (lebih dari 30 hari). Nilai: Belum dinilai / Sudah dinilai (dengan nilai akhir) / Belum ditempatkan. Guru: jumlah siswa bimbingan aktif. Status dan Cara punya keterangan.
- Keterangan pilihan terpilih tampil di bawah kolom. Nilai yang tersimpan tetapi sudah tidak ada di daftar (akun nonaktif, tempat dihapus) tetap tampil, tidak dikosongkan diam-diam. Pilihan nonaktif yang sedang terpilih tetap bisa dipertahankan saat ubah data.
- Pemicu terpusat (`PK_HOOK`): tempat di Penempatan mengisi instruktur; tempat di Kunjungan mengisi guru pembimbing bila masih kosong.
- **Saringan per tab** (tabel `PK_SARING`): Tempat (kota, bidang, perjanjian, monitoring), Penempatan (tempat, kelas, guru, status), Absensi (tempat, kelas, siswa, jenis), Jurnal (tempat, kelas, siswa, catatan), Kunjungan (tempat, guru, cara), Nilai, Kelengkapan, Rekap, dan daftar tempat di tampilan siswa (kota, bidang). Jumlah data tampil di keterangan, saringan yang nilainya sudah hilang otomatis dikosongkan, ada tombol Setel ulang. Tombol PDF nilai di tab Nilai mencetak yang sedang tampil.
- Tidak ada perubahan di `js/bank-pilihan.js`, data, atau Appwrite. `tools/uji-pkl.mjs` kini 130 butir.

## Judul PKL, tombol Simpan di atas, basmalah di bar atas
- **Judul**: semua layar PKL diawali kartu "Praktik Kerja Lapangan (PKL)" beserta nama sekolah aktif (`pkJudulHtml`). Kartu siswa yang lama berjudul "Penempatan saya".
- **Simpan di atas**: tombol Simpan (Kirim absen pada form absen) dan Batal kini tepat di bawah judul formulir, dengan pesan galat langsung di bawahnya. Tombol di bagian bawah dihapus.
- **Basmalah**: bar atas aplikasi (semua halaman dan semua peran) memuat lafaz basmalah di atas sapaan "Halo" (`.bsm` di `css/app.css`, `js/ui.js`).
- `tools/uji-pkl.mjs` kini 134 butir.

## Rebranding tiga identitas
- Ruang Vokasi, SMKS Medina Bandung, dan SMKS Darul Fatwa kini berdiri sendiri; tidak ada lagi identitas yang bercampur di beranda, layar muat, login, tentang, data terstruktur, manifest, dan judul tab. Lihat docs-IDENTITAS.md.

## 2026-12-18 — Pemantauan baca bertahap dan Cek sinkronisasi hemat
- Sinkronisasi bertahap ($updatedAt) untuk akun, hasil, LKPD, modul LKPD, dan observasi sudah ada di core.js; kini tiap pemuatan mencatat apakah koleksi dibaca bertahap atau penuh beserta alasannya, ditampilkan di kartu "Penggunaan database perangkat ini".
- Cek sinkronisasi: membandingkan jumlah dokumen di server lebih dulu (1 dokumen dibaca per koleksi). Daftar ID penuh hanya dibaca bila jumlah tidak cocok. Observasi tetap dibaca penuh karena izin per dokumen ikut diperiksa.

## 2026-12-18 — Arsip semester (Admin)
- Menu baru Sistem dan acuan > Arsip semester (js/arsip-semester.js): arsipkan hasil penilaian dan observasi/absensi yang lebih lama dari tanggal batas untuk satu sekolah. Alur: unduh arsip JSON (dan Excel ringkas) lalu hapus dari server dengan kata konfirmasi (ARSIP DF dst.). Tombol hapus baru aktif setelah arsip untuk pilihan yang sama diunduh.
- Dokumen yang sekolahnya tidak pasti atau belum terkirim dilewati. Tidak ada pembacaan server tambahan (memakai data yang sudah termuat).
- Pulihkan dari arsip: berkas JSON dikirim kembali lewat jalur sinkron biasa; id yang sudah ada dilewati.
- Hash berkas di index.html dan service-worker.js diselaraskan.

## 2026-12-18 — Beranda sekolah (?s=) diselaraskan dengan beranda utama
- publik.js: `rvSekolah` menggantikan susunan lama portal sekolah; hero tiga pilar, bagian rv-sec, penutup, dan footer sama dengan `rvBeranda`. Popup masuk kini juga dipakai di beranda sekolah.
- sekolah.js: judul tab sebelum masuk `<Sekolah> | Ruang Vokasi`.
- index.html: splash `?s=` menampilkan "Ruang Vokasi", nama sekolah, dan tiga kata pilar.
