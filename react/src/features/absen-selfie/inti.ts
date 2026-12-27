// Aturan murni absen selfie kelas (gelombang 5), salinan perilaku js/absen-selfie.js.
export type TipeAbsen = 'masuk' | 'pulang' | 'izin' | 'sakit' | 'alpa';
export type CatatanAbsen = { sid: string; tanggal: string; tipe: TipeAbsen; telat?: boolean; manual?: boolean };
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
    if (!per[r.sid] || String(r.tanggal).slice(0, 7) !== bulan) continue;
    if (r.manual) hari.add(r.tanggal); // hari yang diabsen guru tetap hari kelas, termasuk Alpa
    if (!nilai) continue;
    const k = `${r.sid}|${r.tanggal}`, c = status.get(k);
    if (!c || nilai > PERINGKAT[c.tipe]! || (r.tipe === 'masuk' && c.tipe === 'masuk' && r.telat && !c.telat))
      status.set(k, { sid: r.sid, tipe: r.tipe, telat: !!r.telat });
    if (r.tipe === 'masuk' || r.manual) hari.add(r.tanggal);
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

export type IsianGuru = { sid: string; tanggal: string; s: 'H' | 'I' | 'S' | 'A' };
const URUT = { H: 4, I: 3, S: 2, A: 1 } as const;
const JADI = { H: 'masuk', I: 'izin', S: 'sakit', A: 'alpa' } as const;
/** Gabung isian menu Absensi ke catatan selfie. Isian guru diutamakan; selfie masuk tetap dipakai bila guru mengisi Hadir. */
export function denganAbsensi(recs: CatatanAbsen[], isian: IsianGuru[]): CatatanAbsen[] {
  const guru = new Map<string, IsianGuru>();
  for (const x of isian) {
    const k = `${x.sid}|${x.tanggal}`, c = guru.get(k);
    if (URUT[x.s] && (!c || URUT[x.s] > URUT[c.s])) guru.set(k, x);
  }
  const masuk = new Set<string>();
  const out = recs.filter((r) => {
    const k = `${r.sid}|${r.tanggal}`, g = guru.get(k);
    if (!g || r.tipe === 'pulang') return true;
    const tetap = g.s === 'H' && r.tipe === 'masuk';
    if (tetap) masuk.add(k);
    return tetap;
  });
  guru.forEach((g, k) => { if (!masuk.has(k)) out.push({ sid: g.sid, tanggal: g.tanggal, tipe: JADI[g.s], manual: true }); });
  return out;
}
