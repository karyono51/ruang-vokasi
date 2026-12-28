// Aturan murni absen selfie kelas (gelombang 5), salinan perilaku js/absen-selfie.js.
export * from './aturan';
export { satuPerHari, satuData, sumber } from './harian';
export { ikutWali, rombelBoleh, hitungSesi, rekapSiswa } from './rekap';

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export function tanggalRamah(t?: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(t || ''));
  if (!m) return String(t || '');
  const d = new Date(+m[1]!, +m[2]! - 1, +m[3]!);
  return `${HARI[d.getDay()]}, ${+m[3]!} ${BULAN[+m[2]! - 1]} ${m[1]}`;
}

export const normal = (s?: string): string => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export function telat(jam?: string, batas?: string): boolean {
  const pola = /^\d{2}:\d{2}$/;
  return !!(batas && pola.test(batas) && pola.test(jam || '') && (jam as string) > batas);
}

export const ymd = (d: Date): string => `${d.getFullYear()}-${('0' + (d.getMonth() + 1)).slice(-2)}-${('0' + d.getDate()).slice(-2)}`;
const geser = (t: string, n: number): Date => { const d = new Date(`${t}T00:00:00`); d.setDate(d.getDate() + n); return d; };
/** Senin pada minggu tanggal t; lalu = minggu sebelumnya. */
export function senin(t: string, lalu?: boolean): string {
  const d = geser(t, lalu ? -7 : 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return ymd(d);
}
export const akhirMinggu = (m: string): string => ymd(geser(m, 6));

/* Penggabungan catatan server dengan salinan di HP. r = sudah terkirim, d = perlu dikirim, ts = waktu simpan. */
export type Dok = { id: string; sid?: string; tanggal?: string; r?: unknown; d?: unknown; ts?: number };
const tertunda = (x: Dok): boolean => !x.r || !!x.d;
const baruSaja = (x: Dok, t0?: number): boolean => !!t0 && (x.ts || 0) >= t0 - 5000;
const idnya = (L: Dok[]): Set<string> => new Set(L.map((o) => o.id));

/** Hasil baca penuh: catatan lama dibuang kecuali belum terkirim atau dibuat saat pembacaan berjalan. */
export function gabung<T extends Dok>(lama: T[], baru: T[], t0?: number): T[] {
  const ada = idnya(baru);
  return baru.concat(lama.filter((x) => (tertunda(x) || baruSaja(x, t0)) && !ada.has(x.id)));
}
/** Hasil baca sebagian: hanya dokumen yang terbaca diganti. */
export function tambah<T extends Dok>(lama: T[], baru: T[]): T[] {
  const ada = idnya(baru);
  return baru.concat(lama.filter((x) => !ada.has(x.id)));
}
/** Ganti milik satu siswa pada satu tanggal; yang lain tetap. */
export function gabungKoreksi<T extends Dok>(lama: T[], baru: T[], sid: string, tgl: string, t0: number): T[] {
  const ada = idnya(baru);
  return baru.concat(lama.filter((x) => !ada.has(x.id) && (x.sid !== sid || x.tanggal !== tgl || tertunda(x) || (x.ts || 0) >= t0 - 5000)));
}
/** Seperti koreksi, tetapi jurnal yang belum terkirim tidak ditimpa versi server. */
export function gabungJurnal<T extends Dok>(lama: T[], baru: T[], sid: string, tgl: string, t0: number): T[] {
  const tunda = idnya(lama.filter(tertunda));
  return gabungKoreksi(lama, baru.filter((o) => !tunda.has(o.id)), sid, tgl, t0);
}
/** ID tetap per siswa, tanggal, dan jenis; null bila bahan tidak sah (pemanggil memakai ID acak). */
export function idTetap(sid?: string, tgl?: string, tipe?: string): string | null {
  const c = ({ masuk: 'm', pulang: 'p', izin: 'i', sakit: 's' } as Record<string, string>)[tipe as string], x = String(sid || '');
  return c && /^[A-Za-z0-9_-]{1,25}$/.test(x) && /^\d{4}-\d{2}-\d{2}$/.test(String(tgl)) ? `k_${String(tgl).replace(/-/g, '')}${c}${x}` : null;
}
