// Ringkasan rancangan untuk menu React-TS. Tanpa impor agar bundel tetap kecil.
export const MANDIRI: { judul: string; butir: string[] }[] = [
  { judul: 'Prinsip', butir: ['Dikembangkan dari layar LKPD baru yang sudah ada.',
    'Guru membuat dari nol atau menyalin, tanpa mengubah script.', 'Jawaban siswa dikunci ke ID butir, bukan nomor urut.'] },
  { judul: 'Isi LKPD', butir: ['Wajib: identitas, tujuan, K3, langkah, soal, cara menilai, refleksi.', 'Pilihan: tabel data dan latihan baca skala.'] },
  { judul: 'Hak akses', butir: ['Guru: penuh atas LKPD sendiri; milik guru lain yang sudah terbit hanya lihat dan salin.',
    'Master: hanya admin yang mengubah.', 'Sekolah lain hanya melihat bila dibagikan.', 'Koreksi: pemilik, guru kelas, dan admin.', 'Siswa: hanya LKPD terbit sekolahnya.',
    'Dijaga di aplikasi sejak v235; izin server aktif setelah fungsi di-deploy dan izin koleksi diubah.'] },
  { judul: 'Data aplikasi', butir: ['Guru, LKPD, peta unit ke elemen CP, dan Bank Soal dibaca langsung dari aplikasi.', 'Yang diambil menjadi salinan di draf; aslinya tidak berubah.'] },
  { judul: 'Regulasi', butir: ['Permendikdasmen 1/2026 (Standar Proses): rencana minimal memuat tujuan, langkah, dan asesmen; pembelajaran mendalam.', 'CP: Kepka BSKAP 046/H/KR/2025.', 'Periksa lagi bila ada perubahan sebelum dipakai resmi.'] },
  { judul: 'Tahapan', butir: ['1. Struktur data dan hak akses (selesai di kode, belum di server).', '2. Layar LKPD baru: ID otomatis, salin, Bank Soal.',
    '2a. Tab Info layar LKPD baru digambar React-TS (v223).', '2b. Salinan membawa pertemuan, prasyarat, dan tabel data (v226). Berikutnya: menyunting pertemuan dan tabel.', '3. Layar siswa.', '4. Koreksi, rekap, PDF.', '5. Uji satu LKPD non-alat-ukur dengan satu guru lain.'] },
];
