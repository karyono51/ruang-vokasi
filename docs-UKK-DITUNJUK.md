# Penunjukan ujian UKK kelas XII

## Alur
1. Admin/penguji: Observasi UKK > panel **Penunjukan ujian UKK** > pilih siswa (urut nama) dan unit > **Tunjuk ujian**. **Cabut** membatalkan.
2. Siswa XII yang ditunjuk: Beranda menampilkan kartu "Kamu ditunjuk mengikuti Ujian UKK: [unit]" dan tombol **Mulai ujian**.
3. Setelah siswa menyimpan hasil Penilaian unit itu, penunjukan terpakai. Penguji dapat menunjuk ulang.

Hanya unit kelas XII bermode Ujian yang bisa ditunjuk. Kelas X dan XI tidak dibatasi.

## Barcode
Admin menyalakan **Barcode UKK siswa** di Tata Kelola (izin `hapus`). Kartu barcode siswa berisi `UKK|<id akun>|<cek>`. Penguji memindai, memilih unit, dan langsung ke lembar observasi. Barcode absensi juga dikenali. Dua slot penguji internal (Siswa A/B) tetap berfungsi.

## Penyimpanan
Koleksi `soal_sesi`, tanpa perubahan skema.
- `ukt_<id akun penguji>`: `payload = {jenis:'ukktunjuk', jn:'tj', ent:[[idSiswa, idUnit, ts]], pn}`.
- `ukt_cfg_<kode sekolah>`: `payload = {jenis:'ukktunjuk', jn:'cfg', bar:1}`.
Jumlah dokumen = jumlah penguji (bukan siswa) agar kuota baca Appwrite aman. `bsLatPisah` memisahkan dokumen ini dari daftar sesi biasa.

## Batas
- Maksimal 400 entri per dokumen dan 14 hari; entri lama dipangkas otomatis.
- Penegakan di klien (seperti kesempatan ujian); belum ada pemeriksaan server.
- Menunjuk/mencabut butuh internet.

## Sinkron ke siswa
Siswa XII di Beranda memeriksa perubahan tiap 5 detik (hanya dokumen yang berubah; 20 detik bila 10 menit tanpa perubahan). Jika kuota baca menipis, naikkan `UKT_POLL` di `js/ukk-tunjuk.js`.
