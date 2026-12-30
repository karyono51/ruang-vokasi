// Kode harian rekap selfie; hari kelas dan status mengikuti aturan.rekap.
type R = { sid: string; tanggal: string; tipe: string; telat?: unknown; manual?: unknown };
const PERINGKAT: Record<string, number> = { masuk: 3, izin: 2, sakit: 1 };

export function matriksSelfie(ids: string[], recs: R[], bulan: string, libur?: (sid: string, t: string) => boolean) {
  const status = new Map<string, R>(), hari = new Set<string>();
  for (const r of recs) {
    if (!ids.includes(r.sid) || (bulan && String(r.tanggal).slice(0, 7) !== bulan)) continue;
    if (r.manual) hari.add(r.tanggal);
    const n = PERINGKAT[r.tipe];
    if (!n) continue;
    const k = r.sid + '|' + r.tanggal, c = status.get(k);
    if (!c || n > PERINGKAT[c.tipe]! || (r.tipe === 'masuk' && c.tipe === 'masuk' && r.telat && !c.telat)) status.set(k, r);
    if (r.tipe === 'masuk') hari.add(r.tanggal);
  }
  const tanggal = [...hari].sort();
  const kode = (sid: string, t: string) => {
    const c = status.get(sid + '|' + t);
    if (c) return c.tipe === 'masuk' ? (c.telat ? 'T' : 'H') : c.tipe === 'izin' ? 'I' : 'S';
    return libur?.(sid, t) ? 'P' : 'A';
  };
  return { tanggal, sel: (sid: string) => tanggal.map((t) => kode(sid, t)) };
}
