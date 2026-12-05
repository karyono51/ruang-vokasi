# Pindah repo: praktik-tbsm menjadi ruang-vokasi

Alamat aplikasi berubah dari `karyono51.github.io/praktik-tbsm/` menjadi `karyono51.github.io/ruang-vokasi/`. GitHub Pages tidak mengalihkan alamat Pages lama sendiri, jadi alamat lama dipasangi repo kecil pengalih (zip terpisah, `pengalihan-praktik-tbsm.zip`). Urutan langkah lengkap ada di `BACA-SAYA.txt` di dalam zip itu. Ringkasnya:

1. Ganti nama repo di GitHub menjadi `ruang-vokasi`.
2. Termux: `git remote set-url origin https://github.com/karyono51/ruang-vokasi.git` (sebelum langkah 4).
3. `sh up.sh "pesan"` dengan zip aplikasi, tunggu Actions hijau.
4. Buat repo kosong `praktik-tbsm`, push isi zip pengalih, atur Pages ke branch `main` folder root.
5. Uji tiga bentuk alamat lama di satu HP.
6. Tambahkan properti baru di Search Console dan kirim `sitemap.xml`.

`up.sh` menolak jalan bila `origin` masih menunjuk `praktik-tbsm` (paksa dengan `PUSH_LAMA=1`), karena setelah langkah 4 nama itu milik repo pengalih.

## Yang berubah
- Semua alamat di `canonical`, `og:image`, JSON-LD, sitemap, 404, dokumentasi, dan uji memakai `ruang-vokasi`. `tools/bangun-seo.mjs` (`BASE`) adalah sumbernya.
- Merek publik Pakar1501 menjadi **Ruang Vokasi** (halaman, JSON-LD, manifest, gambar pratinjau `assets/og-ruang-vokasi.jpg`, ikon, favicon `assets/favicon.png`). Handle pribadi `@pakar1501` Kang Nono tidak diganti.
- Judul tab, kepala layar login, dan nama manifest sekolah memakai Ruang Vokasi. Struktur nama: produk RUANG VOKASI, sistem Sistem Pembelajaran dan Asesmen Vokasi (SIPAV), sasaran SMK/MAK, identitas sekolah dapat dikonfigurasi per sekolah. Tertulis di halaman Tentang.
- Halaman `smk-medina/` dan `smk-darul-fatwa/`: pintu masuk untuk tautan yang dibagikan (lihat `docs-SEKOLAH.md`).

## Yang sengaja tidak diubah
- Nama database Appwrite `tbsm` dan kunci `localStorage` `tbsm-*`, agar data yang ada tetap terbaca.
- Teks pada dokumen cetak dan ekspor (kaki PDF "KBM Praktik TBSM", judul "Rekap Nilai KBM Praktik TBSM", properti PDF hasil pindai, teks bawaan Modul Ajar). Ubah bila sekolah ingin dokumen cetak ikut bermerek Ruang Vokasi.
- Folder lokal `tbsm` dan pola zip `tbsm*.zip` di `up.sh` (alur Termux).

## Setelah deploy
- PWA yang sudah terpasang: alamat berubah, jadi pasang ulang dari alamat baru (aplikasi lama dialihkan otomatis oleh service worker pengalih).
- Appwrite dan Google OAuth: hostname `karyono51.github.io` tidak berubah, seharusnya aman. Tetap cek sekali di Appwrite Console (platform web) dan Google Cloud (origin yang diizinkan).
