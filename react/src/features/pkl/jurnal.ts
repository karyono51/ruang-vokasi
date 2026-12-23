/** Aturan alur simpan jurnal PKL. */
export type MasukanJurnal = {
  tugas: { mulai?: string } | null | undefined;
  hariIni: string;
  tanggal?: string;
  sedangPkl: (hari: string) => unknown;
  malam: () => unknown;
  sudahMasuk: (tanggal: string) => boolean;
};

/** '' bila jurnal boleh ditulis, selain itu alasan penolakannya. */
export function bolehJurnal(m: MasukanJurnal): string {
  const t = m.hariIni, tgl = m.tanggal || t;
  if (!m.tugas) return 'Anda belum ditempatkan di tempat PKL.';
  if (m.tugas.mulai && tgl < m.tugas.mulai) return 'Jurnal dibuka mulai ' + m.tugas.mulai + '.';
  if (tgl === t && !m.sedangPkl(t) && !m.malam()) return 'PKL sudah selesai, jurnal baru ditutup.';
  if (m.sudahMasuk(tgl)) return '';
  if (tgl === t && m.malam()) return '';
  return 'Tulis jurnal dibuka setelah absen masuk' + (tgl === t ? ' hari ini' : ' pada ' + tgl) + '.';
}

/** Kiriman ulang siswa tidak boleh menimpa catatan dan verifikasi guru di server. */
export function pertahankanCatatan(o: Record<string, unknown>, server: Record<string, unknown>): void {
  for (const k of ['cat', 'verif', 'diberi']) if (server[k]) o[k] = server[k];
}
