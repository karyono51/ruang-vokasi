// Tahap C: aturan data absensi (barcode, ID sesi, gabungan isian, susunan sesi). Dipakai lewat PklInti.dataAbsensi.
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export function hash(t: unknown): string {
  const s = String(t);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
export const cek = (id: string) => hash(`tbsm:${id}`).slice(-4);
export const isiKode = (id: string) => `TBSM|${id}|${cek(id)}`;
export function uraiKode(t: unknown): string | null {
  const p = String(t || '').trim().split('|');
  return p.length === 3 && p[0] === 'TBSM' && p[1] && cek(p[1]) === p[2] ? p[1] : null;
}
export const idSesi = (rb: string, tgl: string, j: string, akun: string) =>
  `ab-${String(tgl).replace(/-/g, '').slice(2)}-${j}-${hash(rb)}-${hash(akun)}`;
export function isi(r: D): D {
  try {
    const p = JSON.parse(r.payload || '{}');
    if (!p.rows) p.rows = {};
    return p;
  } catch { return { v: 2, rows: {} }; }
}

const URUT: Record<string, number> = { masuk: 3, izin: 2, sakit: 1 };
/** Absen selfie hanya mengisi siswa yang belum punya status; pulang saja tidak dihitung hadir. */
export function pakaiSelfie(rows: D, siswa: { id: string }[], catatan: D[], t: string): D {
  const sf: D = {};
  catatan.forEach((x) => {
    if (String(x.tanggal) !== t || !URUT[x.tipe]) return;
    const c = sf[x.sid];
    if (c && !(URUT[x.tipe] > URUT[c.tipe] || (x.tipe === c.tipe && String(x.jam || '') < String(c.jam || '')))) return;
    sf[x.sid] = { tipe: x.tipe, jam: x.jam || '', tl: !!x.telat, c: x.cat || '' };
  });
  const out: D = { ...rows };
  siswa.forEach((u) => {
    const f = sf[u.id];
    if (out[u.id] || !f) return;
    out[u.id] = { s: f.tipe === 'masuk' ? 'H' : f.tipe === 'izin' ? 'I' : 'S', m: 'f', jam: f.jam, tl: f.tl };
    if (f.c) out[u.id].c = f.c;
  });
  return out;
}
const hadirKelas = (r: D) => r.tipe === 'absen' && r.kategori === 'hadir';
export function manualHadir(obs: D[]) {
  return obs.filter(hadirKelas).flatMap((r) => Object.entries<D>(isi(r).rows)
    .map(([sid, x]) => ({ sid, tanggal: String(r.tanggal), s: x.s, t: x.t || 0 })));
}
/** Isian pengisi lain ikut tampil; yang terbaru menang dan tidak disalin ke sesi sendiri. */
export function gabungGuru(milik: D, obs: D[], t: string, akun: string): D {
  const out: D = { ...milik };
  obs.forEach((r) => {
    if (!hadirKelas(r) || String(r.tanggal) !== t || r.pengamatId === akun) return;
    Object.entries<D>(isi(r).rows).forEach(([sid, x]) => {
      if (!out[sid] || (x.t || 0) > (out[sid].t || 0)) out[sid] = { oleh: r.guru || '', ...x };
    });
  });
  return out;
}
/** st null = hapus status siswa. Mengubah p lalu menghasilkan jumlah hadir dan isi simpanan. */
export function ubahSesi(p: D, sid: string, st: string | null, ex: { m?: string; c?: unknown }, kini: number) {
  const lama = p.rows[sid] || {};
  if (st == null) delete p.rows[sid];
  else {
    const c = ex.c != null ? String(ex.c).trim().slice(0, 200) : lama.c || '';
    p.rows[sid] = { s: st, t: kini, m: ex.m || 'm', ...(c ? { c } : {}) };
  }
  const hadir = Object.values<D>(p.rows).filter((x) => x.s === 'H').length;
  return { hadir, payload: JSON.stringify(p), berisi: Object.keys(p.rows).length > 0 };
}
