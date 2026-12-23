/** Format tanggal dan ukuran baris jurnal mingguan. */
const format = (s: string, opsi: Intl.DateTimeFormatOptions): string => {
  const d = new Date(s + 'T00:00:00');
  return isNaN(d.getTime()) ? String(s) : d.toLocaleDateString('id-ID', opsi);
};
export const tglPendek = (s: string) => format(s, {day:'numeric',month:'short'});
export const tglPanjang = (s: string) => format(s, {day:'numeric',month:'long',year:'numeric'});
export function hariTgl(s: string, hari: string[]): string {
  const d = new Date(s + 'T00:00:00');
  return isNaN(d.getTime()) ? String(s) : hari[d.getDay()] + ', ' + d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
export function awalJurnal(tugas: { mulai?: string } | null | undefined, jurnal: { tanggal?: string }[], hariIni: string): string {
  return tugas?.mulai || jurnal[0]?.tanggal || hariIni;
}
/** Tinggi baris kosong agar satu halaman muat 5, 6, atau 7 hari. */
export const tinggiBaris = (n: number) => Math.min(26, Math.floor(132 / n));
