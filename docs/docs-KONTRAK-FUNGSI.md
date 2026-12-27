# Kontrak fungsi `foto-drive` (v116)

"Tiruan" = uji otomatis dengan Appwrite dan Drive tiruan, jalur berhasil dan ditolak. "Asli" = tercatat sudah dicoba di server asli.
Semua aksi selain `laporan`, `bulan`, `laporan-foto` menolak tanpa login (`uji-kontrak-fungsi.mjs`).

| Aksi | Uji tiruan | Asli |
|---|---|---|
| pkl-nilai | `uji-pkl-nilai-server` | Berhasil: ya. Penolakan: siswa ya, guru bukan pembimbing belum |
| koreksi | `uji-kontrak-aksi` | Berhasil: ya. Penolakan: siswa ya, guru bukan pembimbing belum |
| absen selfie (`upload`, `catat`) | `uji-gambar`, `uji-pkl`, `uji-pkl-catat` | Berhasil: ya. Penolakan: belum |
| cadangan-pulihkan, cadangan-isi | `uji-kontrak-aksi` | Sebagian: beberapa dokumen |
| label-pembimbing (baru) | `uji-kontrak-aksi` | Penolakan siswa: ya. Berhasil: belum tercatat |
| cadangan-buat, info, data, daftar, cek | `uji-cadangan`, `uji-kontrak-aksi` | Belum tercatat |
| laporan, bulan, laporan-foto | `uji-laporan`, `uji-laporan-server`, `uji-absen-selfie` | Belum tercatat |
| get, ping | `uji-kontrak-aksi` | Belum tercatat |
| peta | `uji-kontrak-aksi` | Penolakan siswa: ya. Berhasil: belum tercatat |
| getpkl, getpks, getsoal | `uji-pkl`, `uji-gambar` | Belum tercatat |
| arsip-absen, absen-saya, baca-arsip, baca-arsip-pkl, baca-arsip-selfie, hapus-arsip | `uji-arsip-absen` | Belum tercatat |
| hapus-dok-arsip | `uji-kontrak-aksi` | Penolakan siswa: ya. Berhasil: belum tercatat |

## Perlu dicoba di server asli
1. `label-pembimbing`: tempatkan satu siswa pada guru yang belum berlabel, lalu `node tools/label-sekolah.mjs` tidak lagi mencantumkan guru itu.
2. Guru bukan pembimbing pada `pkl-nilai` dan `koreksi`: `node tools/cek-penolakan-asli.mjs` dengan akun guru (setelah v116 di-deploy).

Penolakan terhadap siswa lolos di server asli (27 Des 2026): `pkl-nilai`, `koreksi`, `label-pembimbing`, `cadangan-info`, `hapus-dok-arsip`, `peta`.
