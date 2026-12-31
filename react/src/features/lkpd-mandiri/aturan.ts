// Hak akses, salin, urutkan, dan cek sebelum terbit. Murni, tanpa DOM atau server.
// PENTING: aturan akses ini wajib diulang di server sebelum menu dibuka untuk guru.
import type { Daftar, Lkpd } from './skema';

export type Akun = { id: string; nama: string; peran: 'admin' | 'guru' | 'siswa'; sekolah: string };
export type Aksi = 'lihat' | 'ubah' | 'salin' | 'hapus';

export function boleh(a: Akun, l: Lkpd, aksi: Aksi): boolean {
  if (a.peran === 'admin') return true;
  const terjangkau = l.master || l.dibagikan || l.sekolah === a.sekolah;
  if (a.peran === 'siswa') return aksi === 'lihat' && l.status === 'terbit' && l.sekolah === a.sekolah;
  if (!l.master && l.pemilik === a.id) return true;
  return (aksi === 'lihat' || aksi === 'salin') && terjangkau && (l.master || l.status === 'terbit');
}

export const idBaru = (): string => crypto.randomUUID();

export function kosong(a: Akun, buatId = idBaru): Lkpd {
  return { versi: 1, id: buatId(), pemilik: a.id, sekolah: a.sekolah, dibagikan: false, master: false, status: 'draf',
    judul: '', kelas: '', mapel: '', tujuan: [], k3: [], langkah: [], soal: [], rubrik: [], refleksi: [], tabel: [], latihanSkala: false };
}

export function salin(a: Akun, l: Lkpd, namaAsal: string, buatId = idBaru): Lkpd {
  if (a.peran === 'siswa' || !boleh(a, l, 'salin')) throw new Error('Tidak boleh menyalin LKPD ini');
  return { ...structuredClone(l), id: buatId(), pemilik: a.id, sekolah: a.sekolah, dibagikan: false, master: false,
    status: 'draf', asal: { id: l.id, nama: namaAsal } };
}

/** Geser satu butir naik (-1) atau turun (1). ID tetap, jadi jawaban siswa tidak tertukar. */
export function geser(l: Lkpd, daftar: Daftar, butirId: string, arah: -1 | 1): Lkpd {
  const isi: { id: string }[] = [...l[daftar]];
  const i = isi.findIndex(x => x.id === butirId), j = i + arah;
  if (i < 0 || j < 0 || j >= isi.length) return l;
  [isi[i], isi[j]] = [isi[j], isi[i]];
  return { ...l, [daftar]: isi };
}

const WAJIB: [Daftar, string][] = [['tujuan', 'Tujuan belajar'], ['k3', 'Keselamatan kerja (K3)'], ['langkah', 'Langkah kerja'],
  ['soal', 'Soal'], ['rubrik', 'Cara menilai'], ['refleksi', 'Refleksi']];

/** Kekurangan sebelum terbit. `bagian` dipakai editor untuk langsung menuju isiannya. */
export function kekurangan(l: Lkpd): { bagian: Daftar | 'identitas'; pesan: string }[] {
  const hasil: { bagian: Daftar | 'identitas'; pesan: string }[] = [];
  if (!l.judul.trim() || !l.kelas.trim() || !l.mapel.trim()) hasil.push({ bagian: 'identitas', pesan: 'Lengkapi judul, kelas, dan mata pelajaran' });
  for (const [bagian, nama] of WAJIB) {
    if (!l[bagian].length) hasil.push({ bagian, pesan: `${nama} belum diisi` });
    else if (l[bagian].some(x => !x.teks.trim())) hasil.push({ bagian, pesan: `${nama}: ada isian kosong` });
  }
  return hasil;
}

/** Yang boleh mengoreksi: admin, pemilik, dan guru yang mengajar kelas itu (sekolah sama). */
export function bolehKoreksi(a: Akun, l: Lkpd, kelasAjar: string[] = []): boolean {
  if (a.peran === 'admin') return true;
  if (a.peran !== 'guru') return false;
  return l.pemilik === a.id || (l.sekolah === a.sekolah && kelasAjar.includes(l.kelas));
}
