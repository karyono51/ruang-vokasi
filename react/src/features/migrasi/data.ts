// Angka ukuran ada di ukuran.ts (otomatis). Di sini hanya catatan dan rencana; perbarui tiap versi.
// Bundel ini dapat diunduh siapa saja: jangan memuat rincian keamanan atau data sekolah.
export const TANGGAL = '25 Desember 2026';
export const VERSI = 93;
export type KunciTahap = 'formulir' | 'absen' | 'data' | 'cetak' | 'layar' | 'menu';
/** Urutan pengerjaan sisa pkl.js. `uji` = yang dicek di HP sesudah tahap itu. */
export const RENCANA: { kunci: KunciTahap; nama: string; uji: string }[] = [
  { kunci: 'formulir', nama: 'Formulir PKL', uji: 'Tambah, ubah, simpan, batal, dan lanjutkan draf.' },
  { kunci: 'absen', nama: 'Foto, koreksi, dan pengingat', uji: 'Selfie absen, koreksi oleh guru, pengingat jurnal.' },
  { kunci: 'data', nama: 'Data, orang, dan rekap', uji: 'Muat ulang, mode offline, lalu cocokkan angka rekap.' },
  { kunci: 'cetak', nama: 'PDF dan Excel', uji: 'PDF Daftar Nilai, PDF Jurnal, dan ekspor Excel.' },
  { kunci: 'layar', nama: 'Data layar siswa dan staf', uji: 'Buka semua tab sebagai guru dan siswa.' },
  { kunci: 'menu', nama: 'Tombol, menu, dan penutup', uji: 'Menu per peran, tombol Kembali, peta, lalu pkl.js dihapus.' },
];

/** Kemajuan PKL dirinci karena baris JS hampir tidak berkurang walau layarnya sudah React. */
export const CATATAN = [
  'Versi 93: tahap 4, cetak PDF Daftar Nilai dan Jurnal serta ekspor Excel semua tab PKL ke TypeScript. Belum dicoba di HP.',
  'Versi 92: tahap 3, muat dan simpan data, daftar siswa dan guru, serta rekap kehadiran ke TypeScript. Sudah diuji di HP.',
  'Versi 91: tahap 2, pengingat jurnal, koreksi absen, dan terima foto absen ke TypeScript. Sudah diuji di HP.',
  'Versi 90: tahap 1, tampilan serta buka dan simpan formulir PKL ke TypeScript. Penangan ketukan dipindah di tahap penutup. Sudah diuji di HP.',
  'Versi 89: menu React-TS dirombak; angka kini diukur otomatis dari sumber dan sisa PKL dibagi per tahap. Kode PKL tidak berubah. Sudah diuji di HP.',
  'Versi 88b: surat perjanjian yang baru diunggah bisa dibuka sebelum disimpan. Sudah diuji di HP dan aman.',
  'Versi 88: pengaturan, koordinat, surat perjanjian, aturan absen, dan draf PKL dipindah dari pkl.js ke TypeScript. PKL belum 100%. Sudah diuji di HP; satu kendala surat perjanjian diperbaiki di 88b.',
  'Versi 87: ekspor dan impor Excel PKL ke TypeScript, tombol formulir pesan menjadi Kirim; 6 dari 7 berkas lama sudah dihapus. Tersisa pkl.js. Sudah diuji di HP dan aman.',
  'Versi 86: Beranda PKL dan pesan ke TypeScript; 5 dari 7 berkas lama sudah dihapus. Tersisa pkl.js dan pkl-io.js. Sudah diuji di HP dan aman.',
  'Versi 85: 4 dari 7 berkas JavaScript PKL sudah dihapus (database, cetak PDF daftar, jurnal mingguan, Excel Tempat PKL). Tersisa pkl.js, pkl-io.js, pkl-beranda.js. Sudah diuji di HP dan aman.',
  'Versi 84: muat data dan salinan perangkat PKL ke TypeScript. PKL belum 100%. Belum dicoba di HP.',
  'Versi 83: isian formulir, foto jurnal, teks nilai akhir, dan draf PKL ke TypeScript. PKL belum 100%. Belum dicoba di HP.',
  'Versi 82: buka layar absen, pilih jenis, dan urutan kirim absen ke TypeScript. PKL belum 100%. Belum dicoba di HP.',
  'Versi 81: urutan NIS, pilihan siswa dan guru, serta ID absen ke TypeScript. PKL belum 100%. Belum dicoba di HP.',
  'Versi 80: masa PKL, koreksi absen, pengingat jurnal, dan surat perjanjian ke TypeScript. Belum dicoba di HP.',
  'Versi 79: peta, foto, dan pengaturan PKL ke TypeScript. Belum dicoba di HP.',
  'Versi 70: tahap 2 dari 6. Cetak jurnal mingguan, kartunya, dan PDF jurnal siswa ke TypeScript. Belum dicoba di HP.',
  'Versi 69: sudah diuji di HP dan aman.',
  'Versi 69: tahap 1 dari 6. Penggerak antrean, GPS, foto, dan buka layar absen ke TypeScript. Belum dicoba di HP.',
  'Versi 68: baca dan timpa dokumen PKL ke TypeScript. Penerus daftar dokumen dan server Drive masih di pkl-repo.js. Belum dicoba di HP.',
  'Versi 67: judul dan catatan di atas formulir PKL ke TypeScript. Belum dicoba di HP.',
  'Versi 66: daftar kolom semua formulir PKL ke TypeScript. Belum dicoba di HP.',
  'Versi 65: pemeriksaan sebelum absen dikirim dan pemeriksaan zona lokasi ke TypeScript. Belum dicoba di HP.',
  'Versi 64: data layar formulir absen siswa ke TypeScript. Belum dicoba di HP.',
  'Versi 63: susunan isian formulir dan nilai awal formulir PKL ke TypeScript. Belum dicoba di HP.',
  'Versi 62: pengaturan, simpan koordinat, penempatan cepat, dan baca draf PKL ke TypeScript. Belum dicoba di HP.',
  'Versi 61: pemeriksaan dan penyiapan data tombol Simpan delapan formulir PKL ke TypeScript. Belum dicoba di HP.',
  'Versi 60: template impor PKL ke TypeScript. Sudah diuji di HP.',
  'Versi 59: konfirmasi, penyimpanan, dan laporan hasil impor PKL ke TypeScript. Sudah diuji di HP.',
  'Versi 58: baca berkas impor PKL ke TypeScript. Sudah diuji di HP.',
  'Versi 57: aturan muat dan hapus data PKL ke TypeScript. Pesan arsip saat offline diperjelas. Belum dicoba di HP.',
  'Versi 56: aturan antrean kirim PKL ke TypeScript. Catatan yang sama tidak lagi terkirim dua kali bersamaan. Sudah diuji di HP.',
  'Versi 55: koreksi absen dan kalender pengingat jurnal ke TypeScript. PKL belum 100%: angka baris PKL dihitung ulang, dan baris JavaScript-nya panjang-panjang.',
  'Versi 54: aturan kunci tombol absen PKL ke TypeScript.',
  'Versi 53: data Beranda PKL siswa ke TypeScript.',
  'Versi 52: data Beranda PKL pembimbing ke TypeScript.',
  'Versi 51: ringkasan PKL dan riwayat absen serta jurnal di layar siswa ke TypeScript.',
  'Versi 50: peringatan pada catatan absen PKL ke TypeScript.',
  'Versi 49: data absen harian, cetak bulanan, dan ringkasan koordinat PKL ke TypeScript.',
  'Versi 48: tombol ekspor dan data kotak saringan PKL ke TypeScript.',
  'Versi 47: judul, jumlah, dan pesan kosong tiap tab PKL ke TypeScript.',
  'Versi 46: susunan baris tiap tab PKL (Tempat, Penempatan, Absensi, Jurnal, Monitoring, Nilai, Kelengkapan, Rekap) ke TypeScript.',
  'Versi 45: saringan daftar PKL (pilihan, jumlah, dan daftar tersaring) ke TypeScript.',
  'Versi 44: susunan absen harian PKL (status, lokasi, catatan) ke TypeScript.',
  'Versi 43: susunan berkas ekspor Excel tempat PKL ke TypeScript.',
  'Versi 42: tombol Simpan dan Batal formulir PKL melayang di bawah layar.',
  'Versi 42: gambar halaman PDF jurnal mingguan ke TypeScript. Tombol Simpan dan Batal formulir PKL melayang di bawah layar.',
  'Versi 41: pengelompokan pilihan tempat PKL (kuota dan monitoring) ke TypeScript.',
  'Versi 40: aturan penempatan, status perjanjian, kunjungan terakhir, kuota, dan absen shift malam ke TypeScript.',
  'Versi 39: format tanggal dan ukuran baris jurnal mingguan ke TypeScript.',
  'Versi 38: pencocokan siswa, tempat, dan guru pada impor PKL ke TypeScript.',
  'Versi 37: ringkasan, pesan galat, dan perakitan data impor tempat PKL ke TypeScript.',
  'Versi 36: cetak PDF daftar PKL per tab ke TypeScript.',
  'Versi 35: pemeriksaan formulir penempatan dan koreksi absen ke TypeScript.',
  'Versi 34: status kehadiran harian di pemantauan PKL ke TypeScript. Beranda siswa kini memuat jurnal hari ini.',
  'Versi 33: aturan buka jurnal dan penjagaan catatan guru ke TypeScript. Perbaikan penempatan kosong setelah ganti akun. Jurnal akun contoh disembunyikan dari guru.',
  'Versi 32: unggah foto absen dan jurnal PKL ke TypeScript. Sudah diuji di HP.',
  'Versi 31: versi 25 sampai 30 sudah diuji di HP dan aman. Workflow bangun bundel kini menjalankan lint dan Vitest.',
  'Versi 30: hitungan evaluasi mingguan (harian dan PKL) ke TypeScript. Sudah diuji di HP.',
  'Versi 29: hitungan minggu jurnal PKL (Senin, nomor minggu, daftar minggu, rekap hadir) ke TypeScript. Sudah diuji di HP.',
  'Versi 28: catatan progres diperbarui. LKPD E5 (Analisa, baris Lembar Kerja, kartu tersaring) dan peran bertipe sudah React-TS.',
  'Versi 27: aturan impor Penempatan (kuota, satu penempatan aktif, pindah tempat) ke TypeScript. Sudah diuji di HP.',
  'Versi 26: aturan impor Monitoring, Nilai, dan Kelengkapan PKL ke TypeScript. Sudah diuji di HP.',
  'Versi 25: PDF jurnal minggu terpilih mengikuti pilihan Baris tabel; aturan barisnya di TypeScript. Kota tanda tangan mengikuti sekolah (Jatinangor atau Bandung).',
  'Versi 24: aturan Excel Tempat PKL ke TypeScript. Ekspor tab (versi 23) aman saat diuji.',
  'Versi 23: isi tabel ekspor Excel dan PDF PKL ke TypeScript. Kunci nama dan simpan monitoring sudah jalan di HP.',
  'Versi 22: tabel Absensi harian mengunci Nama Lengkap saat digeser.',
  'Versi 21: akses database PKL ke TypeScript. Di HP, absen selfie masuk, pulang, dan jurnal siswa sudah berhasil.',
  'Absen akun contoh hanya tampil di Admin, tidak di Guru.',
  'Versi 19 dan 20: xlsx 0.20.3, action Node 24, perbaikan impor CSV.',
];
export const PKL_SELESAI = ['Beranda', 'Tempat PKL', 'Penempatan', 'Absensi', 'Peta', 'Jurnal', 'Monitoring', 'Nilai', 'Kelengkapan', 'Rekap', 'Pengaturan'];

export const TUJUAN = 'Aplikasi React + TypeScript (strict) yang modular, aman, dan siap produksi lewat migrasi bertahap, bukan tulis ulang. Fitur, data, dan ID database lama dipertahankan.';
export const TEKNOLOGI: [string, boolean][] = [['React 19', true], ['TypeScript strict', true], ['Vite', true], ['Vitest', true], ['ESLint', true], ['Zod', true], ['Error Boundary', true],
  ['React Router', false], ['Zustand', false], ['TanStack Query', false], ['TanStack Table', false], ['React Hook Form', false], ['Tailwind', false], ['Prettier', false]];
export const TAHAP = ['Audit sumber (selesai)', 'Validasi teknologi (laporan selesai, ada keputusan menunggu)', 'Inti arsitektur (sebagian)', 'Migrasi fitur (berjalan)', 'Integrasi database (data nyata)', 'Keamanan dan performa', 'Pengujian', 'Produksi dan rollback'];
export const ATURAN: { judul: string; butir: string[] }[] = [
  { judul: 'Langkah tiap modul', butir: ['Audit dan petakan dependensi.', 'Implementasi React-TS dan integrasi database.', 'Uji, bandingkan dengan perilaku lama, periksa otorisasi.', 'Deploy dengan rencana rollback. Kode lama dihapus setelah pengganti terbukti.'] },
  { judul: 'Keamanan', butir: ['Izin per peran dan fitur, diperiksa di server.', 'Data antarsekolah terpisah; input divalidasi.', 'Tidak ada rahasia di frontend. Menyembunyikan tombol bukan pengamanan.'] },
  { judul: 'Larangan', butir: ['Mengarang hasil audit atau mengklaim selesai tanpa uji.', 'Menghapus fitur atau mengganti database tanpa persetujuan.', 'Mematikan strict, memakai data tiruan sebagai bukti integrasi, menambah dependensi berlebihan.'] },
];
