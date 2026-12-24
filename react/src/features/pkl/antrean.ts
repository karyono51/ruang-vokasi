// Aturan antrean kirim PKL (padanan bagian kirim js/pkl.js). Tanpa DOM, database, dan data global.

export type Catatan = {
  id?: unknown; sid?: string; nama?: string; judul?: string; sekolah?: unknown; tanggal?: unknown; ts?: number;
  r?: number; d?: number; pm?: string; [k: string]: unknown;
};
export type Dokumen = {
  $id: string; $createdAt?: string; jenis: string; ts: number; sid?: string; tanggal?: string; sekolah?: string; payload?: string;
};

const LOKAL = ['r', 'd', 'err', 'fotoAda', 'dibuat', 'pm'];

export function kemas(jenis: string, o: Catatan, oleh: unknown) {
  const sisa: Record<string, unknown> = {};
  Object.keys(o).forEach(k => { if (!LOKAL.includes(k)) sisa[k] = o[k]; });
  return {
    jenis, sekolah: String(o.sekolah || '').slice(0, 8), nama: jenis === 'tugas' ? '' : String(o.nama || o.judul || '').slice(0, 200),
    ts: o.ts || Date.now(), oleh: String(oleh || '').slice(0, 64), sid: String(o.sid || '').slice(0, 64),
    tanggal: String(o.tanggal || '').slice(0, 10), payload: JSON.stringify(sisa),
  };
}

export function urai(d: Dokumen): Catatan {
  let o: Catatan = {};
  try { o = JSON.parse(d.payload || '{}') as Catatan; } catch { /* payload rusak: pakai kolom dokumen saja */ }
  o.id = d.$id; o.jenis = d.jenis; o.ts = d.ts; o.sid = d.sid || o.sid || ''; o.tanggal = d.tanggal || o.tanggal || '';
  o.sekolah = d.sekolah || o.sekolah || '';
  if (d.$createdAt) o.dibuat = d.$createdAt;
  o.r = 1; o.d = 0;
  return o;
}

/** Catatan belum terkirim milik akun lain di HP yang sama tidak boleh dikirim. */
export function bukanMilik(o: Catatan, saya: unknown, peran: string): boolean {
  if (!saya || o.r) return false;
  if (o.pm) return o.pm !== String(saya);
  return peran === 'guru' && !!o.sid && o.sid !== String(saya) && !/^kr_/.test(String(o.id));
}

/** ID tetap per siswa, tanggal, dan jenis absen: bentrok 409 berarti sudah tercatat di server. */
export function idAbsenTetap(jenis: string, id: unknown): boolean {
  return (jenis === 'absenkelas' && /^k_\d{8}[mpis]/.test(String(id))) || (jenis === 'absen' && /^p_\d{8}[mpis]/.test(String(id)));
}

const berjalan = new Map<string, { o: Catatan; ts?: number; janji: Promise<boolean> }>();

/** Satu pengiriman per catatan: permintaan kembar ikut menunggu, perubahan baru dikirim sesudahnya. */
export function sekali(jenis: string, o: Catatan, kirim: () => Promise<boolean>): Promise<boolean> {
  const kunci = jenis + ' ' + String(o.id), lama = berjalan.get(kunci);
  if (lama && lama.o === o && lama.ts === o.ts) return lama.janji;
  const janji: Promise<boolean> = (lama ? lama.janji.then(kirim, kirim) : kirim())
    .finally(() => { if (berjalan.get(kunci)?.janji === janji) berjalan.delete(kunci); });
  berjalan.set(kunci, { o, ts: o.ts, janji });
  return janji;
}
