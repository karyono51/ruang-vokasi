# Regulasi PKL dan format jurnal (dicek 17 Des 2026)

Catatan ini merangkum apa yang diatur resmi tentang PKL SMK dan jurnalnya, dan dari mana format cetak aplikasi diambil. Yang tidak terbukti dari sumber dinyatakan tidak terbukti.

## Dasar
- **Permendikbud 50/2020** tentang Praktik Kerja Lapangan bagi Peserta Didik. PKL = pembelajaran di dunia kerja; bila tidak bisa di dunia kerja, diganti kewirausahaan atau pembelajaran berbasis projek (Tefa).
- **Permendikbudristek 12/2024** (kurikulum): PKL mata pelajaran, kelas XII (program 3 tahun) sekurang-kurangnya 1 semester atau 16 minggu efektif (736 JP); kelas XIII (4 tahun) sekurang-kurangnya 10 bulan (1.216 JP). Dikutip dari Panduan 2024 di bawah.
- **Panduan PKL sebagai Mata Pelajaran dalam Implementasi Kurikulum Merdeka**, Ditjen Pendidikan Vokasi, Juli 2024 (menggantikan edisi 2023 yang dirujuk kode lama). Lampiran: 1 Analisis CP-TP-ATP, **2 Jurnal Kegiatan PKL**, **3 Catatan Kegiatan PKL**, 4 Lembar Observasi, 5 Daftar Nilai, 6 Naskah Perjanjian Kerja Sama, 7 Kewirausahaan, 8 Pembagian JP guru, 9 Ringkasan untuk dunia kerja.
- Sebuah jurnal ilmiah (Pendas, Maret 2026) menyebut Permendikdasmen 13/2025 dan Keputusan Kepala BSKAP 046/H/KR/2025 sebagai regulasi terkini kurikulum. **Isinya belum diperiksa di sini**; periksa langsung bila dipakai sebagai dasar.

## Yang diatur tentang jurnal (Panduan 2024)
- Jurnal PKL diisi peserta didik dan **diketahui atau diberi catatan oleh pembimbing dan instruktur**; dapat fisik atau lewat sistem informasi. Isinya kegiatan yang dilaksanakan serta unit kerja/tempat pelaksanaannya.
- Guru mapel PKL bertugas memastikan peserta didik mengisi **jurnal harian**; instruktur membimbing, menilai, dan melapor berkala ke sekolah; pemantauan guru boleh daring atau luring, termasuk lewat kanal komunikasi daring.
- Hasil asesmen di rapor memuat keterangan dunia kerja berdasarkan jurnal PKL dan sertifikat/surat keterangan.
- Peserta tidak boleh shift malam; tidak menjadi pemimpin projek; jam dan beban kerja tidak boleh eksploitatif.

## Format Lampiran 2 (Jurnal Kegiatan PKL)
Isian atas: Nama Peserta Didik, Dunia Kerja Tempat PKL, Nama Instruktur, Nama Guru Pembimbing. Kolom: **No, Hari/Tanggal, Unit Kerja/Pekerjaan, Catatan\***. Catatan kaki: jurnal disusun peserta didik sebagai dokumen pekerjaan yang dilaksanakan; catatan diberikan pembimbing dunia kerja pada setiap kegiatan atau waktu tertentu.

**Keterbatasan pemeriksaan:** tabel Lampiran 2 pada PDF resmi berupa gambar sehingga teksnya tidak dapat diekstrak; kolom dan catatan kaki di atas diambil dari salinan dokumen formulir yang memuat isi yang sama. Cocokkan dengan PDF resmi (Lampiran 2, hlm. 38) sebelum dipakai sebagai berkas akreditasi/dinas. Lampiran 3 (Catatan Kegiatan PKL per tugas) belum dibuat di aplikasi.

## Jurnal "mingguan"
**Panduan SMK tidak memuat formulir jurnal atau laporan mingguan.** Format mingguan resmi hanya ditemukan pada panduan PKL/magang di lingkungan Ditjen Pendidikan Vokasi (Lampiran 5 "Format Laporan Mingguan", 2023), yang berlaku untuk peserta di unit kerja Ditjen itu sendiri, bukan format umum PKL SMK; tabelnya tidak bisa dibaca dari PDF. Karena itu cetak mingguan aplikasi (`js/pkl-mingguan.js`) adalah **Lampiran 2 yang dikelompokkan per minggu** (Senin-Minggu; minggu ke-1 = minggu yang memuat tanggal Mulai), dengan tambahan yang tidak ada di formulir resmi: baris rekap kehadiran minggu itu dan tanda tangan tiga pihak (peserta didik, instruktur, guru pembimbing) sebagai bentuk "diketahui" pembimbing dan instruktur. Bila sekolah memakai format mingguan sendiri, sesuaikan di `pkmgHalIsi` / `pkmgHalKosong`.

## Yang dicetak
- **Terisi**: satu halaman per minggu; tiap jurnal satu baris (Unit Kerja/Pekerjaan memuat unit dan uraian); hari kerja dalam periode PKL yang belum berjurnal tetap muncul kosong, atau berisi Izin/Sakit, supaya celahnya terlihat. Catatan memuat catatan pembimbing, nama pemberi, dan "Diketahui: ...". Kendala/pertanyaan siswa tidak dicetak.
- **Format kosong**: 5, 6, atau 7 baris (Senin-Jumat / Sabtu / setiap hari) dengan tinggi baris untuk tulisan tangan; identitas titik-titik, atau terisi bila satu siswa dipilih.

## Sumber
- Panduan PKL sebagai Mata Pelajaran (2024): kurikulum.kemdikbud.go.id/file/1725502167_manage_file.pdf
- Panduan Penyelenggaraan PKL SMK/Magang Mahasiswa Vokasi (Ditjen Pendidikan Vokasi, 2023): vokasi.kemdikbud.go.id (Lampiran 4 Jurnal Harian, Lampiran 5 Laporan Mingguan; konteks magang di Ditjen).
