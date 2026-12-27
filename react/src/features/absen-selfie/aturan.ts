// Satu aturan kehadiran untuk layar guru DAN laporan orangtua. Dibangun juga ke functions/foto-drive/src/aturan-hadir.js.
export type TipeAbsen = 'masuk' | 'pulang' | 'izin' | 'sakit' | 'alpa';
export type CatatanAbsen = { sid: string; tanggal: string; tipe: TipeAbsen; telat?: boolean; manual?: boolean };
export type Hitungan = { H: number; T: number; I: number; S: number; A: number };

const PERINGKAT: Partial<Record<TipeAbsen, number>> = { masuk: 3, izin: 2, sakit: 1 };

/** Hari kelas = tanggal yang ada siswa masuk. Satu status per siswa per hari (masuk > izin > sakit). libur = siswa sedang PKL. bulan '' = semua catatan yang diberikan. */
export function rekap(ids: string[], recs: CatatanAbsen[], bulan: string, libur?: (sid: string, tgl: string) => boolean) {
  const per: Record<string, Hitungan> = {};
  ids.forEach((i) => { per[i] = { H: 0, T: 0, I: 0, S: 0, A: 0 }; });
  const status = new Map<string, { sid: string; tipe: TipeAbsen; telat: boolean }>();
  const hari = new Set<string>();
  for (const r of recs) {
    const nilai = PERINGKAT[r.tipe];
    if (!per[r.sid] || (bulan && String(r.tanggal).slice(0, 7) !== bulan)) continue;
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

export type IsianGuru = { sid: string; tanggal: string; s: 'H' | 'I' | 'S' | 'A'; t?: number };
const URUT = { H: 4, I: 3, S: 2, A: 1 } as const;
const JADI = { H: 'masuk', I: 'izin', S: 'sakit', A: 'alpa' } as const;
/** Gabung isian menu Absensi ke catatan selfie. Isian guru diutamakan; antar guru yang terbaru (t) menang.
 * Selfie masuk tetap dipakai bila guru mengisi Hadir. */
export function denganAbsensi<T extends CatatanAbsen>(recs: T[], isian: IsianGuru[]): (T | CatatanAbsen)[] {
  const guru = new Map<string, IsianGuru>();
  for (const x of isian) {
    const k = `${x.sid}|${x.tanggal}`, c = guru.get(k);
    const baru = !c || (x.t || 0) > (c.t || 0) || ((x.t || 0) === (c.t || 0) && URUT[x.s] > URUT[c.s]);
    if (URUT[x.s] && baru) guru.set(k, x);
  }
  const masuk = new Set<string>();
  const out: (T | CatatanAbsen)[] = recs.filter((r) => {
    const k = `${r.sid}|${r.tanggal}`, g = guru.get(k);
    if (!g || r.tipe === 'pulang') return true;
    const tetap = g.s === 'H' && r.tipe === 'masuk';
    if (tetap) masuk.add(k);
    return tetap;
  });
  guru.forEach((g, k) => { if (!masuk.has(k)) out.push({ sid: g.sid, tanggal: g.tanggal, tipe: JADI[g.s], manual: true }); });
  return out;
}
