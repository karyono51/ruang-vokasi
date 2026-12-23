/** Pemeriksaan formulir PKL sebelum disimpan. '' berarti lolos. */
type Penempatan = { id?: string; sid?: string; tempatId?: string; status?: string; mulai?: string; selesai?: string };

export function periksaPenempatan(o: Penempatan, semua: Penempatan[], tempat: { kuota?: unknown } | null | undefined): string {
  if (o.mulai && o.selesai && o.selesai < o.mulai) return 'Tanggal selesai lebih awal dari mulai.';
  if (o.status !== 'aktif') return '';
  const lain = semua.filter((x) => x.id !== o.id && x.status === 'aktif');
  if (lain.some((x) => x.sid === o.sid)) return 'Siswa ini sudah punya penempatan aktif. Ubah yang lama menjadi Selesai atau Dibatalkan.';
  if (tempat?.kuota && lain.filter((x) => x.tempatId === o.tempatId).length >= +tempat.kuota) return 'Kuota tempat ini (' + String(tempat.kuota) + ') sudah penuh.';
  return '';
}

export function periksaKoreksi(boleh: boolean, tanggal: string, hariIni: string): string {
  if (!boleh) return 'Pilih siswa yang sudah ditempatkan.';
  return tanggal > hariIni ? 'Tanggal belum lewat.' : '';
}
