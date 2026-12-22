// Potret 22 Des 2026, sesudah bingkai semua tab PKL dipindah. Perbarui saat tahap migrasi selesai.
// Bundel ini dapat diunduh siapa saja: jangan memuat rincian keamanan atau data sekolah.
export type Status = 'Sebagian' | 'Belum';
export type Modul = { nama: string; status: Status; ts: number; js: number; sudah: string };
export const TANGGAL = '22 Desember 2026';
export const BARIS = { ts: 4438, js: 31542 };
const m = (nama: string, ts: number, js: number, sudah = ''): Modul => ({ nama, ts, js, sudah, status: ts ? 'Sebagian' : 'Belum' });
export const MODUL: Modul[] = [
  m('PKL', 1275, 2688, 'Semua tab staf, ringkasan, koreksi, pengaturan, dan banyak daftar.'),
  m('LKPD', 1320, 6863, 'Daftar kartu, panel Pengaturan, sebagian Lembar Kerja.'),
  m('Observasi', 589, 2188, 'Daftar, sebagian formulir, rekap dan detail UKK.'),
  m('Akademik', 461, 1081, 'Daftar dan dasbor Guru/Kelas, formulir Rombel dan Guru, tugas mengajar.'),
  m('Alumni', 334, 437, 'Daftar, dasbor, formulir tracer.'),
  m('Bank soal', 0, 2389), m('CBT', 0, 1092), m('Absen selfie', 0, 1458), m('Halaman publik', 0, 460),
];
/** Kemajuan PKL dirinci karena baris JS hampir tidak berkurang walau layarnya sudah React. */
export const PKL_SELESAI = ['Beranda', 'Tempat PKL', 'Penempatan', 'Absensi', 'Peta', 'Jurnal', 'Monitoring', 'Nilai', 'Kelengkapan', 'Rekap', 'Pengaturan'];
export const PKL_SISA = ['Logika hitung dan alur simpan', 'Akses database', 'Ekspor Excel dan PDF', 'Jurnal mingguan dan evaluasi mingguan', 'Bingkai formulir dan sebagian tampilan kecil'];
export const BERIKUT = ['Uji semua tab PKL di HP.', 'Pindahkan aturan hitung PKL (rekap dan nilai) ke TypeScript dengan uji pembanding.', 'Lalu akses database PKL, terakhir ekspor/PDF.', 'Setelah itu Bank soal atau CBT.'];

export const TUJUAN = 'Aplikasi React + TypeScript (strict) yang modular, aman, dan siap produksi lewat migrasi bertahap, bukan tulis ulang. Fitur, data, dan ID database lama dipertahankan.';
export const TEKNOLOGI: [string, boolean][] = [['React 19', true], ['TypeScript strict', true], ['Vite', true], ['Vitest', true], ['ESLint', true], ['Zod', true], ['Error Boundary', true],
  ['React Router', false], ['Zustand', false], ['TanStack Query', false], ['TanStack Table', false], ['React Hook Form', false], ['Tailwind', false], ['Prettier', false]];
export const TAHAP = ['Audit sumber', 'Validasi teknologi', 'Inti arsitektur', 'Migrasi fitur', 'Integrasi database (data nyata)', 'Keamanan dan performa', 'Pengujian', 'Produksi dan rollback'];
export const ATURAN: { judul: string; butir: string[] }[] = [
  { judul: 'Langkah tiap modul', butir: ['Audit dan petakan dependensi.', 'Implementasi React-TS dan integrasi database.', 'Uji, bandingkan dengan perilaku lama, periksa otorisasi.', 'Deploy dengan rencana rollback. Kode lama dihapus setelah pengganti terbukti.'] },
  { judul: 'Keamanan', butir: ['Izin per peran dan fitur, diperiksa di server.', 'Data antarsekolah terpisah; input divalidasi.', 'Tidak ada rahasia di frontend. Menyembunyikan tombol bukan pengamanan.'] },
  { judul: 'Larangan', butir: ['Mengarang hasil audit atau mengklaim selesai tanpa uji.', 'Menghapus fitur atau mengganti database tanpa persetujuan.', 'Mematikan strict, memakai data tiruan sebagai bukti integrasi, menambah dependensi berlebihan.'] },
];
