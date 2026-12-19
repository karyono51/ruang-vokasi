// Validasi dokumen koleksi `akademik` dan `akademik_sdm` dari server (padanan skema PKL dan Alumni). Hanya melaporkan; data tidak dibuang atau diubah.
// Batas ukuran mengikuti atribut di appwrite.json: jenis 12, sekolah 8, nama 200, oleh 64, payload 60000, ts bilangan bulat >= 0.
import * as z from 'zod/v4-mini';
import { JENIS } from './inti';

z.config({ jitless: true }); // CSP melarang eval

const JENIS_SDM = ['guru'] as const;
const payloadObjek = z.string().check(z.refine((s) => { try { const x: unknown = JSON.parse(s || '{}'); return !!x && typeof x === 'object' && !Array.isArray(x); } catch { return false; } }, 'payload bukan objek JSON'));

const dasar = {
  $id: z.string().check(z.minLength(1)),
  nama: z.optional(z.string().check(z.maxLength(200))),
  sekolah: z.optional(z.string().check(z.maxLength(8))),
  oleh: z.optional(z.string().check(z.maxLength(64))),
  ts: z.int().check(z.minimum(0)),
  payload: z.optional(z.string().check(z.maxLength(60000))),
};
const akademik = z.object({ ...dasar, jenis: z.string().check(z.refine((j) => (JENIS as readonly string[]).includes(j) && !(JENIS_SDM as readonly string[]).includes(j), 'jenis tidak dikenal di koleksi akademik')) });
const sdm = z.object({ ...dasar, jenis: z.string().check(z.refine((j) => (JENIS_SDM as readonly string[]).includes(j), 'jenis bukan guru')) });

export type Koleksi = 'akademik' | 'akademik_sdm';
export type MasalahAkademik = { id: string; kolom: string[] };

/** Periksa daftar dokumen satu koleksi. Kolom yang salah dilaporkan per dokumen; payload yang bukan objek JSON dihitung salah. */
export function periksaAkademik(koleksi: Koleksi, daftar: unknown[]): MasalahAkademik[] {
  const skema = koleksi === 'akademik_sdm' ? sdm : akademik;
  const hasil: MasalahAkademik[] = [];
  for (const d of daftar) {
    const r = skema.safeParse(d);
    const kolom = r.success ? [] : r.error.issues.map((i) => i.path.join('.') || '(dokumen)');
    const p = (d as { payload?: unknown } | null)?.payload;
    if (typeof p === 'string' && !kolom.includes('payload') && !payloadObjek.safeParse(p).success) kolom.push('payload');
    if (kolom.length) hasil.push({ id: String((d as { $id?: unknown } | null)?.$id || ''), kolom });
  }
  return hasil;
}
