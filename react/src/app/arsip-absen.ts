// Menghasilkan js/arsip-absen.js (dimuat langsung oleh index.html, sesudah js/absensi.js). Urutan pemasangan menentukan urutan bungkus.
import { pasangBungkus, pasangPendengar } from '../features/absensi/arsip/mingguan';
import { pasangPkl } from '../features/absensi/arsip/pkl';
import { pasangSiswa } from '../features/absensi/arsip/siswa';

export { hitung } from '../features/absensi/arsip/mingguan';
export { akhir, senin } from '../features/absensi/arsip/dasar';

pasangBungkus();
pasangPendengar();
pasangSiswa();
pasangPkl();
