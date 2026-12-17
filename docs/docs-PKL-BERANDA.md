# Beranda PKL dan komunikasi pembimbing-siswa

Tab/kartu **Beranda** di menu PKL (`js/pkl-beranda.js` + `react/src/features/pkl/Beranda.tsx`). Tanpa koleksi baru, tanpa perubahan fungsi server, tanpa pembacaan database tambahan.

## Siswa
- **Pesan dari pembimbing** (label Baru dan Penting; dianggap terbaca setelah Beranda tampil beberapa detik).
- **Catatan terbaru di jurnal** (3 terakhir).
- **Hubungi**: guru pembimbing (WhatsApp bila pembimbing mengisi nomornya), instruktur (WhatsApp/telepon dari kontak instruktur di data tempat), bengkel (telepon). Tombol **kabar siap kirim** lewat WhatsApp (izin terlambat, kendala, minta konsultasi) berisi nama, kelas, dan tempat siswa.
- **Kendala / pertanyaan untuk pembimbing**: kolom baru (opsional) pada formulir jurnal. Tampil di Beranda pembimbing sampai dijawab lewat Catatan jurnal. Ikut payload jurnal lewat fungsi `catat`, jadi tidak perlu deploy ulang fungsi.

## Guru pembimbing, Wakasek Hubin, admin
- Ringkasan hari ini dan **Perlu perhatian**: kendala siswa yang belum dijawab (tombol Jawab), siswa belum absen (tombol Kirim pesan), jurnal menunggu catatan, tempat > 30 hari belum dimonitor.
- **Siswa hari ini** (belum absen paling atas), tombol Kirim pesan per siswa.
- **Tulis pesan**: penerima semua siswa bimbingan, satu tempat PKL, atau satu siswa; prioritas Biasa/Penting. Guru hanya bisa memilih siswa bimbingannya. Maks. 60 penerima per kirim. **Pesan terkirim** dapat dihapus (semua penerima sekaligus; guru hanya miliknya, admin semua).
- **Nomor WhatsApp saya**: disimpan di perangkat pembimbing (bukan di akun) dan ikut pada pesan yang ia kirim; siswa memakai nomor dari pesan terakhir pembimbingnya. Tanpa nomor, tombol WhatsApp ke guru tidak muncul.
- Kepala Sekolah/pengawas (hanya lihat) tidak dapat mengirim pesan.
- Tab bawaan staf kini Beranda (tab yang terakhir dipakai pada sesi tetap diingat).

## Penyimpanan
Pesan = dokumen jenis `info` di koleksi `pkl`, satu dokumen per penerima dengan `sid` siswa itu, sehingga siswa memuatnya lewat kueri `sid=dirinya` yang sudah ada. Guru/admin menulis; payload: judul, isi, dari, dariNama, hp, grup, untuk, penting, tanggal.

## Batas yang perlu diketahui
- Koleksi `pkl` dapat dibaca semua pengguna login (alasan sama dengan penempatan lama). Siswa lain tidak melihat pesan di layar, tetapi **isinya bukan rahasia secara teknis**. Formulir pesan memperingatkan; jangan menulis teguran pribadi atau data sensitif. Bila perlu pesan tertutup, jalur yang tepat adalah koleksi baru berizin per dokumen (belum dibuat).
- Ini bukan obrolan dua arah waktu-nyata. Siswa menjawab lewat WhatsApp atau kolom kendala pada jurnal.
- Tidak ada notifikasi dorong; siswa melihat pesan saat membuka aplikasi.
- WhatsApp membuka aplikasi WhatsApp di HP; nomor yang tidak valid diabaikan.

## Cetak jurnal mingguan
Kartu **Cetak jurnal mingguan** di Beranda siswa/guru dan tab Jurnal. Lihat `docs-REGULASI-PKL.md`.

## Uji
`node tools/uji-pkl-beranda.mjs`, `node tools/uji-pkl-mingguan.mjs`, `cd react && npm test` (`beranda.test.tsx`).
