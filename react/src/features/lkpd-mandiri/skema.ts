// E-LKPD Mandiri: struktur data. Jawaban siswa dikunci ke `id` butir, bukan nomor urut.
import { z } from 'zod';

const teks = z.string().trim().max(4000);
const id = z.string().regex(/^[a-z0-9-]{4,36}$/);
const butir = z.object({ id, teks });

export const skemaLkpd = z.object({
  versi: z.literal(1),
  id,
  pemilik: z.string(), // id akun; kosong = master bawaan
  sekolah: z.string().min(1),
  dibagikan: z.boolean(), // boleh dilihat dan disalin sekolah lain
  master: z.boolean(),
  status: z.enum(['draf', 'terbit', 'sembunyi']),
  asal: z.object({ id: z.string(), nama: z.string() }).optional(),
  judul: teks, kelas: teks, mapel: teks,
  guru: teks.optional(), elemen: z.string().optional(), // dari data aplikasi
  tujuan: z.array(butir),
  k3: z.array(butir),
  langkah: z.array(butir.extend({ pertemuan: z.number().int().min(1) })),
  soal: z.array(butir.extend({ skor: z.number().min(0).max(100), opsi: z.array(teks).optional(), kunci: z.array(z.number().int().min(0)).optional(), sumber: z.string().optional() })),
  rubrik: z.array(butir),
  refleksi: z.array(butir),
  // Bagian pilihan: tidak wajib untuk topik apa pun.
  tabel: z.array(butir.extend({ satuan: teks })).default([]),
  latihanSkala: z.boolean().default(false),
}).superRefine((d, ctx) => {
  const semua = [d.tujuan, d.k3, d.langkah, d.soal, d.rubrik, d.refleksi, d.tabel].flat().map(x => x.id);
  if (new Set(semua).size !== semua.length) ctx.addIssue({ code: 'custom', message: 'ID butir ganda' });
});

export type Lkpd = z.infer<typeof skemaLkpd>;
export type Daftar = 'tujuan' | 'k3' | 'langkah' | 'soal' | 'rubrik' | 'refleksi';
