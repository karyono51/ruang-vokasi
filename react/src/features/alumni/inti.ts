// Logika murni modul Alumni dan Tracer (padanan fungsi `al*` di js/alumni.js). Tanpa React, tanpa akses database.
// Kesamaan dengan js/alumni.js dijaga oleh inti.test.ts, yang menjalankan kode lama dan membandingkan hasilnya.

export type Tracer = { kerja?: string; kuliah?: string; jenisKerja?: string; sesuai?: string; [kunci: string]: unknown };
export type Alumni = {
  id: string; r: 0 | 1; nisn: string; nama: string; prodi: string; sekolah: string; tahun: string | number;
  status: string; ts: number; oleh: string; hp: string; email: string; dudiLink: string; dudiStatus: string; t: Tracer;
};
/** Dokumen koleksi `alumni` di Appwrite (atribut sesuai appwrite.json). */
export type DokumenAlumni = {
  $id?: string; nisn?: string; nama?: string; prodi?: string; sekolah?: string; tahun?: number | string;
  status?: string; ts?: number; oleh?: string; payload?: string;
};
export type Saringan = { q: string; th: string; pr: string; st: string };

export const STATUS: readonly (readonly [string, string])[] = [
  ['bekerja', 'Bekerja'], ['kuliah', 'Melanjutkan studi'], ['wirausaha', 'Berwirausaha'], ['lainnya', 'Kegiatan lainnya'], ['menganggur', 'Belum bekerja/kuliah'],
];
export const DUDI: readonly (readonly [string, string])[] = [['', 'Belum'], ['diteruskan', 'Tautan diteruskan'], ['terisi', 'Atasan sudah mengisi']];
export const ASPEK: readonly string[] = [
  'Fasilitas pembelajaran', 'Pembelajaran teori', 'Pembelajaran praktik/keterampilan', 'Bimbingan karier', 'Pembelajaran terkait budaya kerja',
  'Pembelajaran terkait K-3', 'Pembelajaran bahasa asing', 'Pembelajaran teknologi informasi', 'Penanaman etika', 'Penanaman kejujuran',
  'Penanaman tanggung jawab', 'Penanaman kedisiplinan', 'Kemampuan berkomunikasi', 'Kemampuan menyelesaikan masalah', 'Kemampuan bekerja sama dalam tim',
];

const teks = (x: unknown): string => (x == null ? '' : String(x));

export const nisn = (x: unknown): string => teks(x).replace(/\D/g, '');

export function hp(x: unknown): string {
  let d = nisn(x);
  if (!d) return '';
  if (d.indexOf('0') === 0) d = '62' + d.slice(1);
  return d;
}

export function label(daftar: readonly (readonly [string, string])[], kode: string): string {
  const r = daftar.find((x) => x[0] === kode);
  return r ? r[1] : '';
}

/** Tracer dianggap terisi bila bagian kuliah dan kerja sudah dijawab. */
export const sudah = (r: Pick<Alumni, 't'>): boolean => !!(r.t && r.t.kuliah && r.t.kerja);

export function turunStatus(t: Tracer): string {
  if (t.kerja === 'Ya') return /^Berwirausaha|^Membantu/.test(t.jenisKerja || '') ? 'wirausaha' : 'bekerja';
  if (t.kuliah === 'Ya') return 'kuliah';
  if (t.kerja === 'Tidak') return 'menganggur';
  return '';
}

export const pct = (n: number, t: number): number => (t ? Math.round((n * 1000) / t) / 10 : 0);

export const urutNama = (a: Alumni, b: Alumni): number => teks(a.nama).localeCompare(teks(b.nama), 'id');

export function saring(rows: Alumni[], f: Saringan): Alumni[] {
  const q = f.q.trim().toLowerCase();
  return rows.filter((r) => {
    if (f.th && teks(r.tahun) !== f.th) return false;
    if (f.pr && r.prodi !== f.pr) return false;
    if (f.st === 'belum') { if (sudah(r)) return false; }
    else if (f.st && r.status !== f.st) return false;
    if (q && teks(r.nama).toLowerCase().indexOf(q) < 0 && teks(r.nisn).indexOf(q) < 0) return false;
    return true;
  }).sort(urutNama);
}

export function daftarTahun(rows: Alumni[]): string[] {
  const m: Record<string, 1> = {};
  rows.forEach((r) => { if (r.tahun) m[teks(r.tahun)] = 1; });
  return Object.keys(m).sort().reverse();
}

function bacaPayload(p: string | undefined): Partial<Alumni> {
  try {
    const o: unknown = JSON.parse(p || '{}');
    if (!o || typeof o !== 'object') return {};
    const d = o as Record<string, unknown>;
    return { hp: teks(d.hp), email: teks(d.email), dudiLink: teks(d.dudiLink), dudiStatus: teks(d.dudiStatus), t: d.t && typeof d.t === 'object' ? (d.t as Tracer) : {} };
  } catch { return {}; }
}

export function dariDoc(d: DokumenAlumni): Alumni {
  return {
    id: d.$id || '', r: 1, nisn: d.nisn || '', nama: d.nama || '', prodi: d.prodi || '', sekolah: d.sekolah || '', tahun: d.tahun || '',
    status: d.status || '', ts: d.ts || 0, oleh: d.oleh || '', hp: '', email: '', dudiLink: '', dudiStatus: '', t: {}, ...bacaPayload(d.payload),
  };
}

export function keDoc(r: Alumni, sekarang: number): Required<Omit<DokumenAlumni, '$id'>> {
  const p = { hp: r.hp || '', email: r.email || '', dudiLink: r.dudiLink || '', dudiStatus: r.dudiStatus || '', t: r.t || {} };
  return {
    nisn: r.nisn, nama: r.nama, prodi: r.prodi || '', sekolah: r.sekolah || '', tahun: parseInt(teks(r.tahun), 10) || 0,
    status: r.status || '', ts: r.ts || sekarang, oleh: teks(r.oleh).slice(0, 64), payload: JSON.stringify(p),
  };
}

export type Dasbor = {
  n: number; sudah: number; persenSudah: number;
  status: { kode: string; label: string; jumlah: number; persen: number }[]; tanpaStatus: number;
  sesuai: { dari: number; ya: number; persen: number };
  aspek: { a: string; n: number; rata: number }[];
  belum: Alumni[];
};

/** `rows` = alumni sekolah ini; `th` = tahun lulus yang dipilih ('' = semua). */
export function ringkasDasbor(semua: Alumni[], th: string): Dasbor {
  const rows = semua.filter((r) => !th || teks(r.tahun) === th);
  const n = rows.length, ada = rows.filter(sudah).length;
  const hitung: Record<string, number> = {};
  STATUS.forEach((s) => { hitung[s[0]] = 0; });
  let tanpa = 0;
  rows.forEach((r) => { if (hitung[r.status] != null) hitung[r.status]++; else tanpa++; });
  const ber = rows.filter((r) => sudah(r) && (r.status === 'bekerja' || r.status === 'wirausaha') && r.t.sesuai);
  const ya = ber.filter((r) => r.t.sesuai === 'Sesuai').length;
  const aspek = ASPEK.map((a, i) => {
    const v = rows.map((r) => r.t && r.t['asp' + (i + 1)]).filter((x): x is number => typeof x === 'number' && x > 0);
    return { a, n: v.length, rata: v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0 };
  });
  return {
    n, sudah: ada, persenSudah: pct(ada, n),
    status: STATUS.map((s) => ({ kode: s[0], label: s[1], jumlah: hitung[s[0]], persen: pct(hitung[s[0]], n) })), tanpaStatus: tanpa,
    sesuai: { dari: ber.length, ya, persen: pct(ya, ber.length) },
    aspek, belum: rows.filter((r) => !sudah(r)).sort(urutNama),
  };
}
