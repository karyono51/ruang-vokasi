# Cara memasang pembaruan (satu perintah)

> **CATATAN PENTING: push repo dari `~/tbsm`, bukan `~/tbsm/tbsm`.**
> Zip pembaruan sudah berawalan folder `tbsm/`, jadi harus diekstrak ke folder induk (`unzip -d ..`, sudah dikerjakan `up.sh`). Jangan memakai `unzip -d .` di dalam `~/tbsm`, karena akan terbentuk `~/tbsm/tbsm` dan berkas di akar repo tidak ikut diperbarui.
> Periksa: `ls ~/tbsm/tbsm` harus menjawab "No such file or directory". Bila folder itu ada, pastikan isinya hanya salinan lama, lalu hapus: `rm -rf ~/tbsm/tbsm`.

Pertama kali saja (karena up.sh baru ada di zip ini), jalankan cara lama sekali:
```
cp ~/storage/downloads/tbsm-ringkas.zip ~/tbsm/ && cd ~/tbsm && unzip -o tbsm-ringkas.zip -d .. && rm tbsm-ringkas.zip
```
Sesudah itu, setiap ada zip baru di Downloads:
```
cd ~/tbsm && sh up.sh "pesan singkat"
```
up.sh mengerjakan semuanya: memasang zip terbaru bernama tbsm*.zip, menstempel versi, memeriksa sintaks, rahasia, dan izin koleksi
(sama seperti yang dijalankan GitHub Actions, jadi galat ketahuan di ponsel sebelum deploy), lalu commit dan push.
Bila ada pemeriksaan yang gagal, up.sh berhenti, mengembalikan isi folder seperti semula, dan tidak mengirim apa pun.

- `sh up.sh --cek`: lihat zip dan versi yang akan dipasang, tanpa mengubah apa pun.
- Pesan commit boleh dikosongkan (dibuat dari versi dan judul CHANGELOG).
- Zip lebih lama daripada yang terpasang ditolak. Untuk sengaja kembali: `TURUN=1 sh up.sh "pesan" /lokasi/berkas.zip`.

## Push ditolak (`fetch first` atau cabang bercabang)
Terjadi bila GitHub punya commit yang belum ada di HP, misalnya dari workflow "Bangun bundel React". `up.sh` kini menyamakannya sendiri sebelum memasang zip. Bila skrip berhenti dan menyebut daftar berkas, ada perubahan di GitHub di luar hasil build: jangan dipaksa (`git push -f`), periksa dulu berkas tersebut.
