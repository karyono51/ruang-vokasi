import type { Baris } from './Rekap';

export type Hari = { n: number; tgl: string; w: number };

export function hariSebulan(bulan: string): Hari[] {
  const [y, m] = bulan.split('-').map(Number);
  return Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => ({
    n: i + 1, tgl: `${bulan}-${String(i + 1).padStart(2, '0')}`, w: new Date(y, m - 1, i + 1).getDay(),
  }));
}

// Alpa: hari kerja dalam masa PKL, sampai hari ini, tanpa catatan (sama dengan tab Rekap)
export const kode = (s: Baris, h: Hari, hariIni: string): string => s.catat[h.tgl] ??
  (s.hari.includes(String(h.w)) && !s.libur.includes(h.tgl) && s.mulai && h.tgl >= s.mulai && h.tgl <= hariIni && (!s.selesai || h.tgl <= s.selesai) ? 'A' : '');

export function jumlah(k: string[]) {
  const n = (c: string) => k.filter(x => x === c).length;
  return { H: n('H') + n('L'), I: n('I'), S: n('S'), A: n('A') };
}
