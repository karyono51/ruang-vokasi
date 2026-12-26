# Ruang Vokasi (SIPAV)

> Sistem Pembelajaran dan Asesmen Vokasi untuk SMK/MAK; identitas sekolah dapat dikonfigurasi per sekolah. Dahulu bernama KBM Praktik TBSM dan Pakar1501. Pindah alamat: [`docs-PINDAH-REPO.md`](docs/docs-PINDAH-REPO.md).

Aplikasi penilaian dan pembelajaran praktik Teknik Bisnis Sepeda Motor untuk **SMKS Medina Bandung** dan **SMKS Darul Fatwa** (dua sekolah dalam satu sistem; alamat `?s=medina` atau `?s=df`, lihat [`docs-SEKOLAH.md`](docs/docs-SEKOLAH.md)). Situs statis (HTML, CSS, JS biasa), tanpa bundler. Data disimpan lokal di peramban atau di Appwrite.

## Memulai

### Jalankan lokal
Jalankan `node tools/bangun-dist.mjs && python3 -m http.server 8080 -d dist`. Mode lokal: login `admin` / `admin123`, **segera ganti sandi** di menu Akun.

### Memasang pembaruan
Dari folder proyek di Termux, setiap ada zip baru `tbsm*.zip` di Downloads:
```
cd ~/tbsm && sh up.sh "pesan singkat"
```
`up.sh` memasang zip, menjalankan `tools/rilis.mjs` (versi berkas otomatis), `tools/periksa.mjs` (sintaks, berkas, SRI, rahasia), dan `tools/audit-izin.mjs`, lalu commit dan push; bila ada pemeriksaan gagal, tidak ada yang dikirim. Catatan: `up.sh` hanya menimpa dan menambah berkas, tidak menghapus berkas lama yang sudah tidak ada di zip. Lihat [`docs-PASANG.md`](docs/docs-PASANG.md).

## Keamanan
Penegakan hak akses ada pada **izin koleksi Appwrite**, bukan pada tampilan. Jangan menaruh API key di repo. Rincian: [Panduan lengkap](docs/FITUR.md#keamanan).

## Dokumentasi
- [Panduan lengkap](docs/FITUR.md): fitur, deploy, Appwrite, struktur berkas, alat bantu
- [Indeks dokumentasi](docs/README.md): semua dokumen per topik
- [Riwayat pembaruan](CHANGELOG.md)
