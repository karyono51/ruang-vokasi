// Aturan murni absen selfie kelas (gelombang 5), salinan perilaku js/absen-selfie.js.
export type TipeAbsen = 'masuk' | 'pulang' | 'izin' | 'sakit';
export type CatatanAbsen = { sid: string; tanggal: string; tipe: TipeAbsen; telat?: boolean };
export type Hitungan = { H: number; T: number; I: number; S: number; A: number };

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const PERINGKAT: Partial<Record<TipeAbsen, number>> = { masuk: 3, izin: 2, sakit: 1 };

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

/** Hari kelas = tanggal yang ada siswa masuk. Satu status per siswa per hari (masuk > izin > sakit). libur = siswa sedang PKL. */
export function rekap(ids: string[], recs: CatatanAbsen[], bulan: string, libur?: (sid: string, tgl: string) => boolean) {
  const per: Record<string, Hitungan> = {};
  ids.forEach((i) => { per[i] = { H: 0, T: 0, I: 0, S: 0, A: 0 }; });
  const status = new Map<string, { sid: string; tipe: TipeAbsen; telat: boolean }>();
  const hari = new Set<string>();
  for (const r of recs) {
    const nilai = PERINGKAT[r.tipe];
    if (!per[r.sid] || String(r.tanggal).slice(0, 7) !== bulan || !nilai) continue;
    const k = `${r.sid}|${r.tanggal}`, c = status.get(k);
    if (!c || nilai > PERINGKAT[c.tipe]! || (r.tipe === 'masuk' && c.tipe === 'masuk' && r.telat && !c.telat))
      status.set(k, { sid: r.sid, tipe: r.tipe, telat: !!r.telat });
    if (r.tipe === 'masuk') hari.add(r.tanggal);
  }
  status.forEach((c) => {
    const p = per[c.sid]!;
    if (c.tipe === 'masuk') { p.H++; if (c.telat) p.T++; } else if (c.tipe === 'izin') p.I++; else p.S++;
  });
  for (const i of ids) {
    let n = 0;
    hari.forEach((t) => { if ((libur && libur(i, t)) || status.has(`${i}|${t}`)) n++; });
    per[i]!.A = hari.size - n;
  }
  return { hari: hari.size, per };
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
