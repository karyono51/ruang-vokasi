// Validasi dokumen koleksi `alumni` dari server (padanan skema PKL, Tahap B). Hanya melaporkan; data tidak dibuang atau diubah.
import * as z from 'zod/v4-mini';
import { STATUS } from './inti';

z.config({ jitless: true }); // CSP melarang eval

const dokumen = z.object({
  $id: z.string().check(z.minLength(1)),
  nisn: z.string().check(z.regex(/^\d{10}$/)),
  nama: z.string().check(z.minLength(1)),
  tahun: z.union([z.number(), z.string().check(z.regex(/^((19|20)\d{2})?$/))]),
  status: z.string().check(z.refine((s) => s === '' || STATUS.some((x) => x[0] === s), 'status tidak dikenal')),
  payload: z.optional(z.string().check(z.refine((s) => { try { return typeof JSON.parse(s) === 'object'; } catch { return false; } }, 'payload bukan JSON'))),
});

export type MasalahAlumni = { id: string; kolom: string[] };

export function periksaAlumni(daftar: unknown[]): MasalahAlumni[] {
  const hasil: MasalahAlumni[] = [];
  for (const d of daftar) {
    const r = dokumen.safeParse(d);
    if (!r.success) hasil.push({ id: String((d as { $id?: unknown })?.$id || ''), kolom: r.error.issues.map((i) => i.path.join('.')) });
  }
  return hasil;
}
