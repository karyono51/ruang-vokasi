# Tiga identitas yang berdiri sendiri (rebranding)

| Identitas | Alamat | Yang tampil | Yang tidak boleh tampil |
|---|---|---|---|
| Ruang Vokasi (platform) | `/` tanpa `?s=` | Merek Ruang Vokasi (biru tua `#0F2B50`, ikon topi wisuda), Kang Nono, alat bantu, panduan | Nama, logo, alamat, NPSN sekolah |
| SMKS Medina Bandung | `?s=medina`, `smk-medina/` | Logo, nama, alamat, NPSN, warna hijau `#006030` dengan aksen merah `#D80000`, manifest PWA "SMKS Medina" | Ruang Vokasi, Darul Fatwa |
| SMKS Darul Fatwa | `?s=df`, `smk-darul-fatwa/` | Logo, nama, alamat, NPSN, warna hijau `#00743A`, manifest PWA "SMKS Darul Fatwa" | Ruang Vokasi, Medina |

Sumber tunggal: `SCH_LIST` di `js/sekolah.js` (sekolah), `tools/bangun-seo.mjs` (halaman statis, JSON-LD, pintu sekolah). Setelah mengubah, jalankan `node tools/bangun-seo.mjs`, `node tools/rilis.mjs`, `node tools/bangun-dist.mjs`.
Layar masuk di dalam aplikasi, judul tab, kop PDF, dan footer mengikuti identitas yang sedang aktif. Halaman panduan statis, tentang, dan 404 adalah milik Ruang Vokasi dan tidak ditautkan dari tampilan sekolah.
Kredit "supported by @pakar1501" tetap tampil di footer semua identitas.

## SEO per identitas
- `smk-medina/` dan `smk-darul-fatwa/` kini halaman sekolah yang bisa diindeks: canonical, JSON-LD `HighSchool` (alamat, NPSN), gambar pratinjau 1200x630 (`assets/og-medina.jpg`, `assets/og-df.jpg`), masuk sitemap (14 alamat). Tombol Masuk menuju `../?s=...#masuk`; tidak ada pengalihan otomatis.
- Setelah deploy: kirim ulang `sitemap.xml`, Inspeksi URL kedua halaman sekolah lalu Minta pengindeksan, tambahkan properti Search Console bila ingin laporan terpisah.

## Konten beranda
- Ruang Vokasi: judul "Belajar. Berkarya. Berkompetensi.", 4 fokus (Digital Learning, Practical Learning, Assessment, Portfolio), 10 modul, infrastruktur bersama, lalu pustaka otomotif dan profil Kang Nono. Mengikuti kartu konsep awal.
- Sekolah: hanya nama, tombol Masuk, layanan aplikasi, dan profil sekolah. Tanpa chip, tanpa baris program keahlian, tanpa alat bantu otomotif.
- Kata "gratis" tidak dipakai di teks publik.

## Konsep platform terbaru (beranda Ruang Vokasi)
Urutan: hero, tiga langkah alur belajar, manfaat per peran (peserta didik, guru, sekolah), 10 modul berikon dalam 3 kelompok, infrastruktur bersama (Database, Storage, PWA, Offline, Sinkronisasi), FAQ platform (4 butir, ikut JSON-LD FAQPage), lalu pustaka otomotif dan profil Kang Nono. Nama teknologi backend tidak ditampilkan di teks publik.
Beranda sekolah: layanan aplikasi (6 modul) dan cara masuk (3 langkah).
