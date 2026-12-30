// Saringan bersama Isi absen, Rekap, dan Selfie.
export type Hitung = Partial<Record<'B' | 'H' | 'T' | 'S' | 'I' | 'A', number>>;
export type Kode = 'all' | keyof Hitung;
const NAMA: Record<Kode, [string, string]> = { all: ['Semua', ''], B: ['Belum', 'none'], H: ['Hadir', 'ok'], T: ['Telat', 'warn'], S: ['Sakit', 'warn'], I: ['Izin', 'info'], A: ['Alpa', 'bad'] };

export const cocok = (h: Hitung, f: Kode) => f === 'all' || (h[f] ?? 0) > 0;
/** Angka tiap kotak = jumlah siswa yang punya status itu. */
export const kotak = (baris: Hitung[], kode: Kode[], f: Kode) => kode.map(k => ({
  k, jml: baris.filter(h => cocok(h, k)).length, label: NAMA[k][0], nada: NAMA[k][1], aktif: k === f,
}));
/** Status selfie satu hari; Terlambat terhitung Hadir. */
export function hitungHarian(status: string): Hitung {
  const k = ({ Hadir: 'H', Terlambat: 'H', Sakit: 'S', Izin: 'I', Alpa: 'A' } as const)[status as 'Hadir'];
  return { [k ?? 'B']: 1 };
}
export function geserBulan(bulan: string, n: number): string {
  const [y = 0, m = 1] = bulan.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const namaBulan = (b: string) => `${BULAN[Number(b.slice(5, 7)) - 1] ?? ''} ${b.slice(0, 4)}`;
