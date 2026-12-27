// Satu kehadiran per siswa per hari untuk rekap Excel guru. Aturannya sama dengan denganAbsensi di aturan.ts:
// antar guru yang terbaru (t) menang; bila waktunya sama, H > I > S > A.
export type BarisSesi = { s: string; t?: number; [k: string]: unknown };
export type SesiRekap = { r: { tanggal: string; guru?: string }; rows: Record<string, BarisSesi> };

const URUT: Record<string, number> = { H: 4, I: 3, S: 2, A: 1 };

export function lebihBaru(x: BarisSesi, c?: BarisSesi): boolean {
  const u = URUT[x.s] || 0;
  if (!u) return false;
  if (!c) return true;
  const a = x.t || 0, b = c.t || 0;
  return a > b || (a === b && u > (URUT[c.s] || 0));
}

/** Gabungkan sesi bertanggal sama. Nama pengisi (kata pertama) digabung dengan "/". */
export function satuPerHari(sesi: SesiRekap[]): SesiRekap[] {
  const hari = new Map<string, { guru: string[]; rows: Record<string, BarisSesi> }>();
  for (const s of sesi) {
    const t = String(s.r.tanggal);
    let h = hari.get(t);
    if (!h) { h = { guru: [], rows: {} }; hari.set(t, h); }
    const nama = String(s.r.guru || '').split(' ')[0]!;
    if (nama && !h.guru.includes(nama)) h.guru.push(nama);
    for (const [id, x] of Object.entries(s.rows)) if (lebihBaru(x, h.rows[id])) h.rows[id] = { ...x, oleh: s.r.guru || '' };
  }
  return [...hari.keys()].sort().map((t) => ({ r: { tanggal: t, guru: hari.get(t)!.guru.join('/') }, rows: hari.get(t)!.rows }));
}

export type Selfie = { sid: string; tanggal: string; tipe: string; jam?: string; telat?: boolean; cat?: string };
const PERINGKAT: Record<string, number> = { masuk: 3, izin: 2, sakit: 1 };
const STATUS: Record<string, string> = { masuk: 'H', izin: 'I', sakit: 'S' };

export const sumber = (x: BarisSesi): 'Scan barcode' | 'Manual guru' | 'Absen selfie' =>
  x.m === 's' ? 'Scan barcode' : x.m === 'f' ? 'Absen selfie' : 'Manual guru';

/** Satu data kehadiran dari tiga sumber (manual, scan, selfie): satu status per siswa per hari.
 * Isian guru (manual atau scan) diutamakan; selfie mengisi yang kosong. Hanya siswa yang lolos `ikut`. */
export function satuData(sesi: SesiRekap[], selfie: Selfie[], ikut: (sid: string) => boolean): (SesiRekap & { r: { virtual?: number } })[] {
  const guru = satuPerHari(sesi.map((s) => ({ r: s.r, rows: Object.fromEntries(Object.entries(s.rows).filter(([id]) => ikut(id))) })));
  const hari = new Map(guru.map((h) => [h.r.tanggal, h as SesiRekap & { r: { virtual?: number } }]));
  const pilih = new Map<string, Selfie>();
  for (const x of selfie) {
    const n = PERINGKAT[x.tipe];
    if (!n || !ikut(x.sid)) continue;
    const k = `${x.sid}|${x.tanggal}`, c = pilih.get(k);
    if (!c || n > PERINGKAT[c.tipe]! || (x.tipe === c.tipe && String(x.jam || '') < String(c.jam || ''))) pilih.set(k, x);
  }
  for (const x of pilih.values()) {
    const t = String(x.tanggal);
    let h = hari.get(t);
    if (!h) { h = { r: { tanggal: t, guru: 'Selfie', virtual: 1 }, rows: {} }; hari.set(t, h); }
    const ada = h.rows[x.sid];
    if (!ada) h.rows[x.sid] = { s: STATUS[x.tipe]!, m: 'f', jam: x.jam || '', tl: !!x.telat, ...(x.cat ? { c: x.cat } : {}) };
    else if (ada.s === 'H' && x.tipe === 'masuk') h.rows[x.sid] = { ...ada, jam: x.jam || '', tl: !!x.telat };
  }
  return [...hari.values()].filter((h) => Object.keys(h.rows).length).sort((a, b) => a.r.tanggal.localeCompare(b.r.tanggal));
}
