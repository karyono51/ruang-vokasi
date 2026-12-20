/* Daftar peran aplikasi: satu sumber bertipe untuk semua peran dan izin aplikasinya.
   Dibuktikan sama dengan JavaScript lama (core.js, kepsek.js, pengawas.js, peran-ukk.js, peran-hubin.js)
   oleh tools/uji-peran-registri.mjs. Berkas ini sengaja tanpa impor dan tanpa enum supaya bisa dibaca
   langsung oleh Node (type stripping) dan oleh Vitest.
   Izin di sini hanya pengatur tampilan di klien; pengamanan sebenarnya ada di izin koleksi Appwrite dan fungsi server. */

/* Urutan sama dengan URUT di klien setelah semua berkas peran dimuat (peran pertama yang cocok menjadi peran awal). */
export const URUTAN_PERAN = ['admin', 'kepsek', 'pengawassek', 'guru', 'hubin', 'pengujiin', 'penguji', 'proktor', 'siswa'] as const;
export type IdPeran = (typeof URUTAN_PERAN)[number];

export const DAFTAR_IZIN = ['akun', 'kkm', 'hapus', 'nilai', 'observasi', 'observasi-semua', 'akademik', 'pantau'] as const;
export type Izin = (typeof DAFTAR_IZIN)[number];

/* Label login Appwrite yang dikelola aplikasi (aksi setlabel di fungsi akun-admin). */
export const LABEL_KELOLA = ['admin', 'guru', 'proktor'] as const;
export type LabelServer = (typeof LABEL_KELOLA)[number];

export type DefinisiPeran = {
  label: string;
  izin: readonly Izin[];
  /** Tidak boleh mengubah data di aplikasi (dijaga aplikasi, bukan server). */
  hanyaLihat: boolean;
  /** Dihitung staf oleh isStaff() di klien. Proktor dan siswa bukan staf. */
  staf: boolean;
  /** Label login yang harus ada di Appwrite agar peran ini berfungsi. */
  labelServer: readonly LabelServer[];
};

export const PERAN: Record<IdPeran, DefinisiPeran> = {
  admin: { label: 'Admin', izin: ['akun', 'kkm', 'hapus', 'nilai', 'observasi', 'observasi-semua', 'akademik'], hanyaLihat: false, staf: true, labelServer: ['admin'] },
  kepsek: { label: 'Kepala Sekolah', izin: ['nilai', 'observasi', 'observasi-semua', 'akademik'], hanyaLihat: true, staf: true, labelServer: ['guru'] },
  pengawassek: { label: 'Pengawas Sekolah', izin: ['nilai', 'observasi', 'observasi-semua', 'akademik'], hanyaLihat: true, staf: true, labelServer: ['guru'] },
  guru: { label: 'Guru', izin: ['nilai', 'observasi'], hanyaLihat: false, staf: true, labelServer: ['guru'] },
  hubin: { label: 'Wakasek Hubin', izin: ['nilai'], hanyaLihat: false, staf: true, labelServer: ['guru'] },
  pengujiin: { label: 'Penguji Internal UKK', izin: ['observasi'], hanyaLihat: false, staf: true, labelServer: ['guru'] },
  penguji: { label: 'Penguji Eksternal UKK', izin: ['observasi'], hanyaLihat: false, staf: true, labelServer: ['guru'] },
  proktor: { label: 'Proktor', izin: ['pantau'], hanyaLihat: false, staf: false, labelServer: ['proktor'] },
  siswa: { label: 'Siswa', izin: [], hanyaLihat: false, staf: false, labelServer: [] },
};

export function adalahIdPeran(x: unknown): x is IdPeran {
  return typeof x === 'string' && (URUTAN_PERAN as readonly string[]).includes(x);
}

/* Sama dengan roleList() di core.js: peran tidak dikenal dibuang, diurutkan menurut URUTAN_PERAN, kosong menjadi siswa. */
export function uraiPeran(teks: string | null | undefined): IdPeran[] {
  const semua = String(teks ?? '').split(/[,\s]+/).filter(adalahIdPeran);
  semua.sort((a, b) => URUTAN_PERAN.indexOf(a) - URUTAN_PERAN.indexOf(b));
  return semua.length ? semua : ['siswa'];
}

/* Sama dengan peranLabel() di core.js. */
export function labelPeran(teks: string | null | undefined): string {
  return uraiPeran(teks).map((p) => PERAN[p].label).join(' + ');
}

export function bisa(peran: IdPeran, izin: Izin): boolean {
  return PERAN[peran].izin.includes(izin);
}

/* Label Appwrite yang harus dimiliki akun dengan kumpulan peran ini (urutan admin, guru, proktor). */
export function labelServerUntuk(peran: readonly IdPeran[]): LabelServer[] {
  return LABEL_KELOLA.filter((l) => peran.some((p) => PERAN[p].labelServer.includes(l)));
}
