# Kontrak fungsi `foto-drive` (v115)

"Tiruan" = uji otomatis dengan Appwrite dan Drive tiruan, jalur berhasil dan ditolak. "Asli" = tercatat sudah dicoba di server asli.
Semua aksi selain `laporan`, `bulan`, `laporan-foto` menolak tanpa login (`uji-kontrak-fungsi.mjs`).

| Aksi | Uji tiruan | Asli |
|---|---|---|
| pkl-nilai | `uji-pkl-nilai-server` | Berhasil: ya. Penolakan: belum |
| koreksi | `uji-kontrak-aksi` | Berhasil: ya. Penolakan: belum |
| absen selfie (`upload`, `catat`) | `uji-gambar`, `uji-pkl`, `uji-pkl-catat` | Berhasil: ya. Penolakan: belum |
| cadangan-pulihkan, cadangan-isi | `uji-kontrak-aksi` | Sebagian: beberapa dokumen |
| label-pembimbing (baru) | `uji-kontrak-aksi` | Belum |
| cadangan-buat, info, data, daftar, cek | `uji-cadangan`, `uji-kontrak-aksi` | Belum tercatat |
| laporan, bulan, laporan-foto | `uji-laporan`, `uji-laporan-server`, `uji-absen-selfie` | Belum tercatat |
| get, peta, ping | `uji-kontrak-aksi` | Belum tercatat |
| getpkl, getpks, getsoal | `uji-pkl`, `uji-gambar` | Belum tercatat |
| arsip-absen, absen-saya, baca-arsip, baca-arsip-pkl, baca-arsip-selfie, hapus-arsip | `uji-arsip-absen` | Belum tercatat |
| hapus-dok-arsip | `uji-kontrak-aksi` | Belum tercatat |

## Perlu dicoba di server asli
1. `label-pembimbing`: tempatkan satu siswa pada guru yang belum berlabel, lalu `node tools/label-sekolah.mjs` tidak lagi mencantumkan guru itu.
2. Penolakan `pkl-nilai` dan `koreksi` hanya diuji tiruan.
