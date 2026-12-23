/** Aturan penempatan, perjanjian, kunjungan, dan absen lintas malam. */
type Tugas = { id?: string; sid?: string; tempatId?: string; guruId?: string; status?: string };
type Absen = { sid?: string; tanggal?: string; tipe?: string; koreksi?: unknown; ts?: number };

/** Penempatan siswa yang berlaku: yang belum selesai lebih dulu; yang dibatalkan diabaikan. */
export function tugasSiswa<T extends Tugas>(semua: T[], sid: string): T | null {
  const L = semua.filter((t) => t.sid === sid && t.status !== 'dibatalkan');
  return L.find((t) => t.status !== 'selesai') || L[0] || null;
}
export function statusPks(t: { pks?: unknown; pksMitra?: unknown; pksSelesai?: string }, hariIni: string): [string, string] {
  if (!t.pks && !t.pksMitra) return ['bad', 'Perjanjian belum diisi'];
  if (t.pksSelesai && t.pksSelesai < hariIni) return ['bad', 'Perjanjian berakhir'];
  return ['ok', 'Perjanjian berlaku'];
}
export function kunjunganAkhir<K extends { tempatId?: string; tanggal?: unknown }>(semua: K[], tempatId: string): K | null {
  return semua.filter((k) => k.tempatId === tempatId).sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)))[0] || null;
}
export const terisi = (semua: Tugas[], tempatId: string, kecuali?: string) =>
  semua.filter((t) => t.tempatId === tempatId && t.status === 'aktif' && t.id !== kecuali).length;
export const bimbingan = (semua: Tugas[], guruId: string, kecuali?: string) =>
  semua.filter((t) => t.guruId === guruId && t.status === 'aktif' && t.id !== kecuali).length;

/** Absen masuk hari sebelumnya (kurang dari 18 jam) yang belum ditutup absen pulang: shift malam. */
export function masukMalam<A extends Absen>(absen: A[], sid: string, hariIni: string, sekarang: number): A | null {
  const L = absen.filter((x) => x.sid === sid);
  if (L.some((x) => x.tanggal === hariIni && x.tipe === 'masuk')) return null;
  return L.find((m) => m.tipe === 'masuk' && !m.koreksi && String(m.tanggal) < hariIni && sekarang - Number(m.ts) < 18 * 3600000
    && !L.some((p) => p.tipe === 'pulang' && p.tanggal === m.tanggal)) || null;
}
