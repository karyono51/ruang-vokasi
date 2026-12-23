/** Status kehadiran satu siswa PKL pada satu hari: [label, nada]. */
export function statusHari(g: { mulai?: string; selesai?: string }, tgl: string, tipe: string[], masukKerja: () => unknown): [string, string] {
  if (g.mulai && tgl < g.mulai) return ['Belum mulai', 'plain'];
  if (g.selesai && tgl > g.selesai) return ['Selesai', 'plain'];
  if (tipe.includes('izin')) return ['Izin', 'warn'];
  if (tipe.includes('sakit')) return ['Sakit', 'warn'];
  if (tipe.includes('masuk')) return ['Hadir', 'ok'];
  return masukKerja() ? ['Belum absen', 'warn'] : ['Libur', 'plain'];
}
