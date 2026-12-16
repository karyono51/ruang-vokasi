// Validasi dokumen PKL dari server (Tahap B). Hanya melaporkan: data tidak pernah dibuang atau diubah.
import * as z from 'zod/v4-mini';

z.config({ jitless: true }); // CSP melarang eval

const teks = z.string().check(z.minLength(1));
const tanggal = z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/));
// Data lama menyimpan angka sebagai angka atau teks; kosong dianggap belum diisi.
const angka = z.optional(z.nullable(z.union([z.number(), z.string().check(z.regex(/^\s*(-?\d+([.,]\d+)?)?\s*$/))])));
const id = teks;

const skema: Record<string, z.ZodMiniType> = {
  tempat: z.object({ id, nama: teks, lat: angka, lng: angka, radius: angka }),
  tugas: z.object({ id, sid: teks, tempatId: teks }),
  absen: z.object({ id, sid: teks, tanggal, tipe: z.enum(['masuk', 'pulang', 'izin', 'sakit']) }),
  jurnal: z.object({ id, sid: teks, tanggal }),
  nilai: z.object({ id, sid: teks }),
  koreksi: z.object({ id, sid: teks }),
};

export type Masalah = { jenis: string; id: string; kolom: string[] };

/** Daftar dokumen yang tidak sesuai skema. Jenis tanpa skema dilewati. */
export function periksa(data: Record<string, unknown[]>): Masalah[] {
  const hasil: Masalah[] = [];
  for (const [jenis, daftar] of Object.entries(data)) {
    const s = skema[jenis];
    if (!s) continue;
    for (const d of daftar) {
      const r = s.safeParse(d);
      if (!r.success) hasil.push({ jenis, id: String((d as { id?: unknown })?.id || ''), kolom: r.error.issues.map((i) => i.path.join('.')) });
    }
  }
  return hasil;
}
