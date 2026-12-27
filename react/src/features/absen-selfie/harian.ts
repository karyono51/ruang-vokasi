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
    for (const [id, x] of Object.entries(s.rows)) if (lebihBaru(x, h.rows[id])) h.rows[id] = x;
  }
  return [...hari.keys()].sort().map((t) => ({ r: { tanggal: t, guru: hari.get(t)!.guru.join('/') }, rows: hari.get(t)!.rows }));
}
