// Tahap C: pilihan rombel Absensi dan keanggotaannya. Dipakai lewat PklInti.rombelAbsensi.
export type Siswa = { id: string; kelas?: string };
export type Kelas = { id: string; nama: string; tingkat?: string; anggota?: string[]; waliId?: string };
export type Pilihan = {
  key: string; nama: string; tingkat: string; ids?: string[]; wali?: string;
  tanpa?: boolean; used?: Record<string, string>; kelas?: string;
};

export const tahunOk = (namaTahunKelas: string, aktif: { nama?: unknown } | null) =>
  !aktif || !namaTahunKelas || namaTahunKelas === String(aktif.nama || '');

/** Rombel Administrasi Akademik; bila kosong, jatuh ke tingkat (Kelas X/XI/XII). */
export function susunPilihan(kelas: Kelas[], siswa: () => Siswa[], tingkat: string[]): Pilihan[] {
  if (!kelas.length) return tingkat.map((t) => ({ key: 'k' + t, nama: 'Kelas ' + t, tingkat: t, kelas: t }));
  const used: Record<string, string> = {};
  const op: Pilihan[] = kelas.map((k) => {
    (k.anggota || []).forEach((id) => { if (!used[id]) used[id] = k.nama; });
    return { key: k.id, nama: k.nama, tingkat: k.tingkat || '-', ids: k.anggota || [], wali: k.waliId || '' };
  });
  if (siswa().some((u) => !used[u.id])) op.push({ key: 'tanpa', nama: 'Belum punya rombel', tingkat: '-', tanpa: true, used });
  return op;
}
export const cariPilihan = (ops: Pilihan[], key: string): Pilihan =>
  ops.find((o) => o.key === key) || { key, nama: String(key || '-'), tingkat: '-', ids: [] };

export function anggota<T extends Siswa>(op: Pilihan, semua: T[]): T[] {
  if (op.ids) { const m = new Set(op.ids); return semua.filter((u) => m.has(u.id)); }
  if (op.tanpa) return semua.filter((u) => !op.used?.[u.id]);
  return semua.filter((u) => u.kelas === op.kelas);
}
/** Kunci rombel tempat siswa berada. */
export function rombelSiswa(ops: Pilihan[], u: Siswa): string {
  const o = ops.find((x) => x.ids?.includes(u.id)) || ops.find((x) => x.tanpa) || ops.find((x) => x.kelas === u.kelas) || ops[0];
  return o ? o.key : '';
}
export const namaRombel = (ops: Pilihan[], u: Siswa): string => {
  const k = rombelSiswa(ops, u);
  return ops.find((o) => o.key === k)?.nama || '';
};
/** Rombel dari Akademik saja (tanpa "Belum punya rombel"); kosong bila tidak ada. */
export const rombelAkademik = (ops: Pilihan[], id: string): string =>
  ops.find((o) => o.ids && !o.tanpa && o.ids.includes(id) && o.nama)?.nama || '';

export type SetSelfie = { rn?: string; ids?: (string | { id?: string })[] };
export const rombelSelfie = (sets: SetSelfie[], id: string): string =>
  sets.find((s) => s.rn && (s.ids || []).some((m) => (typeof m === 'object' && m && m.id !== undefined ? m.id : m) === id))?.rn || '';
