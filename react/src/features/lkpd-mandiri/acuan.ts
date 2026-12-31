// Ringkasan rancangan untuk menu React-TS. Tanpa impor agar bundel tetap kecil.
export const MANDIRI: { judul: string; butir: string[] }[] = [
  { judul: 'Prinsip', butir: ['Modul baru di aplikasi yang sama. LKPD lama tetap dipakai sampai Mandiri siap.',
    'Guru membuat dari nol atau menyalin, tanpa mengubah script.', 'Jawaban siswa dikunci ke ID butir, bukan nomor urut.'] },
  { judul: 'Isi LKPD', butir: ['Wajib: identitas, tujuan, K3, langkah, soal, cara menilai, refleksi.', 'Pilihan: tabel data dan latihan baca skala.'] },
  { judul: 'Hak akses', butir: ['Guru: penuh atas LKPD sendiri; milik guru lain yang sudah terbit hanya lihat dan salin.',
    'Master: hanya admin yang mengubah.', 'Sekolah lain hanya melihat bila dibagikan.', 'Koreksi: pemilik, guru kelas, dan admin.', 'Siswa: hanya LKPD terbit sekolahnya.',
    'Wajib dijaga di server sebelum dibuka untuk guru.'] },
  { judul: 'Tahapan', butir: ['1. Struktur data dan hak akses (selesai di kode, belum di server).', '2. Editor guru: kosong dan salin (uji coba di perangkat, belum ke server).',
    '3. Layar siswa.', '4. Koreksi, rekap, PDF.', '5. Uji satu LKPD non-alat-ukur dengan satu guru lain.'] },
];
