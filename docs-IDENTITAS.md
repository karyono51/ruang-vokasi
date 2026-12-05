# Tiga identitas yang berdiri sendiri (rebranding)

| Identitas | Alamat | Yang tampil | Yang tidak boleh tampil |
|---|---|---|---|
| Ruang Vokasi (platform) | `/` tanpa `?s=` | Merek Ruang Vokasi (biru tua `#0F2B50`, ikon topi wisuda), Kang Nono, alat bantu, panduan | Nama, logo, alamat, NPSN sekolah |
| SMKS Medina Bandung | `?s=medina`, `smk-medina/` | Logo, nama, alamat, NPSN, warna hijau `#006030` dengan aksen merah `#D80000`, manifest PWA "SMKS Medina" | Ruang Vokasi, Darul Fatwa, @pakar1501 |
| SMKS Darul Fatwa | `?s=df`, `smk-darul-fatwa/` | Logo, nama, alamat, NPSN, warna hijau `#00743A`, manifest PWA "SMKS Darul Fatwa" | Ruang Vokasi, Medina, @pakar1501 |

Sumber tunggal: `SCH_LIST` di `js/sekolah.js` (sekolah), `tools/bangun-seo.mjs` (halaman statis, JSON-LD, pintu sekolah). Setelah mengubah, jalankan `node tools/bangun-seo.mjs`, `node tools/rilis.mjs`, `node tools/bangun-dist.mjs`.
Layar masuk di dalam aplikasi, judul tab, kop PDF, dan footer mengikuti identitas yang sedang aktif. Halaman panduan statis, tentang, dan 404 adalah milik Ruang Vokasi dan tidak ditautkan dari tampilan sekolah.
