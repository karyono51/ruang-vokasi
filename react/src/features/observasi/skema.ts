// Validasi dokumen koleksi `observasi` (guru, LKPD Praktik, UKK). Hanya melaporkan; data tidak dibuang atau diubah.
// Batas mengikuti atribut di appwrite.json.
import * as z from 'zod/v4-mini';

z.config({ jitless: true }); // CSP melarang eval

const teks = (maks: number) => z.string().check(z.maxLength(maks));
const wajib = (maks: number) => z.string().check(z.minLength(1), z.maxLength(maks));
const opsi = <T extends z.core.SomeType>(t: T) => z.optional(z.nullable(t)); // Appwrite mengembalikan null untuk atribut kosong
const payload = z.string().check(z.maxLength(20000), z.refine((s) => {
  try { const x: unknown = JSON.parse(s || '{}'); return !!x && typeof x === 'object' && !Array.isArray(x); } catch { return false; }
}, 'payload bukan objek JSON'));

export const skemaObservasi = z.object({
  $id: z.string().check(z.minLength(1)),
  ts: z.int().check(z.minimum(0), z.maximum(9007199254740991)),
  tipe: opsi(teks(8)),
  guruId: opsi(teks(64)),
  guru: wajib(120),
  mapel: wajib(120),
  kelas: wajib(8),
  tanggal: wajib(10),
  pengamat: opsi(teks(120)),
  pengamatId: wajib(64),
  skor: z.int().check(z.minimum(0), z.maximum(100)),
  kategori: wajib(16),
  payload,
});

export type MasalahObservasi = { id: string; kolom: string[] };
export function periksaObservasi(daftar: unknown[]): MasalahObservasi[] {
  const hasil: MasalahObservasi[] = [];
  for (const d of daftar) {
    const r = skemaObservasi.safeParse(d);
    if (!r.success) hasil.push({ id: String((d as { $id?: unknown } | null)?.$id || ''), kolom: [...new Set(r.error.issues.map((i) => i.path.join('.') || '(dokumen)'))] });
  }
  return hasil;
}
