/** Judul, jumlah, dan pesan kosong tiap tab PKL. `aktif` = banyaknya saringan yang menyala. */
const dari = (tampil: number, total: number, aktif: number) => tampil + (aktif ? ' dari ' + total : '');
const pesan = (total: number, apa: string, belum: string) => (total ? 'Tidak ada ' + apa + ' yang cocok dengan saringan.' : belum);

export const tempat = (tampil: number, total: number, aktif: number, bimbingan: boolean) => ({
  judul: (bimbingan ? 'Bengkel bimbingan saya' : 'Daftar tempat PKL') + ' (' + dari(tampil, total, aktif) + ')',
  kosong: pesan(total, 'tempat PKL', bimbingan ? 'Anda belum membimbing bengkel mana pun.' : 'Belum ada tempat PKL.'),
});
export const tugas = (tampil: number, total: number, aktif: number) => ({
  judul: 'Penempatan siswa (' + dari(tampil, total, aktif) + ')',
  kosong: pesan(total, 'penempatan', 'Belum ada penempatan.'),
});
/** Daftar jurnal dibatasi 60 baris, tetapi jumlahnya dihitung dari seluruh hasil saringan. */
export const jurnal = (tersaring: number, total: number, aktif: number) => ({
  jumlah: (aktif ? tersaring + ' dari ' : '') + total,
  kosong: pesan(total, 'jurnal', 'Belum ada jurnal.'),
});
export const kunjungan = (tampil: number, total: number, aktif: number) => ({
  jumlah: dari(tampil, total, aktif),
  kosong: pesan(total, 'monitoring', 'Belum ada monitoring.'),
});
export const nilai = (tampil: number, total: number, aktif: number) => ({
  jumlah: dari(tampil, total, aktif),
  semua: tampil ? (aktif ? 'PDF nilai yang tampil (' + tampil + ')' : 'PDF semua nilai') : '',
  kosong: pesan(total, 'nilai', 'Belum ada nilai.'),
});
export const cek = (total: number) => ({ kosong: pesan(total, 'siswa', 'Belum ada penempatan.') });
export const rekap = (tampil: number, total: number, aktif: number, bimbingan: boolean) => ({
  judul: 'Rekap PKL per siswa' + (aktif ? ' (' + tampil + ' dari ' + total + ')' : ''),
  catatan: (bimbingan ? 'Hanya siswa bimbingan Anda yang tampil, urut NIS.' : 'Seluruh siswa kelas tampil, termasuk yang belum ditempatkan (Tempat "-"), urut NIS.')
    + ' Tanpa keterangan = hari kerja bengkel sejak mulai PKL sampai kemarin, dikurangi hadir, izin, dan sakit. Libur yang diisi di Pengaturan PKL atau data tempat tidak dihitung.',
});
