// Validasi dokumen koleksi `lkpd`, `lkpd_modules`, dan `lkpd_bukti` dari server (padanan skema Akademik, PKL, Alumni). Hanya melaporkan; data tidak dibuang atau diubah.
// Batas mengikuti atribut di appwrite.json. Atribut `payload` pada lkpd dan lkpd_modules harus berisi objek JSON bila ada.
import * as z from 'zod/v4-mini';

z.config({ jitless: true }); // CSP melarang eval

const MAKS_ANGKA = 9007199254740991;
const teks = (maks: number) => z.string().check(z.maxLength(maks));
const wajibTeks = (maks: number) => z.string().check(z.minLength(1), z.maxLength(maks));
const nilai = z.int().check(z.minimum(0), z.maximum(100));
const waktu = z.int().check(z.minimum(0), z.maximum(MAKS_ANGKA));
const id = z.string().check(z.minLength(1));
// Atribut opsional yang belum diisi dikembalikan Appwrite sebagai null.
const opsi = <T extends z.core.SomeType>(t: T) => z.optional(z.nullable(t));
const payloadObjek = z.string().check(z.maxLength(500000), z.refine((s) => { try { const x: unknown = JSON.parse(s || '{}'); return !!x && typeof x === 'object' && !Array.isArray(x); } catch { return false; } }, 'payload bukan objek JSON'));

const lkpd = z.object({
  $id: id,
  ts: waktu,
  moduleId: wajibTeks(32),
  moduleTitle: teks(180),
  kelas: teks(8),
  siswa: teks(128),
  sid: wajibTeks(36),
  score: nilai,
  practice: nilai,
  theory: nilai,
  kompeten: z.boolean(),
  payload: payloadObjek,
  oleh: opsi(teks(64)),
  koreksi: opsi(nilai),
  umpan: opsi(teks(1000)),
  verifOleh: opsi(teks(128)),
  verifTs: opsi(waktu),
});
const modul = z.object({
  $id: id,
  moduleId: wajibTeks(32),
  title: teks(180),
  kelas: teks(16),
  fase: teks(8),
  duration: z.int().check(z.minimum(1), z.maximum(600)),
  status: teks(16),
  active: z.boolean(),
  payload: payloadObjek,
  updatedAt: waktu,
  updatedBy: opsi(teks(64)),
});
const bukti = z.object({
  $id: id,
  lkpdId: wajibTeks(36),
  sid: wajibTeks(36),
  moduleId: wajibTeks(32),
  ts: waktu,
  label: opsi(teks(100)),
  data: z.string().check(z.maxLength(300000)),
});

export type KoleksiLkpd = 'lkpd' | 'lkpd_modules' | 'lkpd_bukti';
export type MasalahLkpd = { id: string; kolom: string[] };
const SKEMA = { lkpd, lkpd_modules: modul, lkpd_bukti: bukti } as const;

/** Periksa daftar dokumen satu koleksi LKPD. Kolom yang salah dilaporkan per dokumen; tidak melempar galat untuk dokumen yang bukan objek. */
export function periksaLkpd(koleksi: KoleksiLkpd, daftar: unknown[]): MasalahLkpd[] {
  const skema = SKEMA[koleksi];
  const hasil: MasalahLkpd[] = [];
  for (const d of daftar) {
    const r = skema.safeParse(d);
    const kolom = r.success ? [] : r.error.issues.map((i) => i.path.join('.') || '(dokumen)');
    if (kolom.length) hasil.push({ id: String((d as { $id?: unknown } | null)?.$id || ''), kolom: [...new Set(kolom)] });
  }
  return hasil;
}
