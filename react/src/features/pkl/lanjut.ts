// Tahap 6 bagian 2: masa PKL, koreksi absen, pengingat jurnal, dan surat perjanjian. Tanpa data global.

type Tugas = { sid?: string; status?: string; mulai?: string; selesai?: string; tempatId?: string; guruId?: string };

/** Penempatan bila PKL sedang berjalan pada tanggal itu, atau null. */
export function sedangPkl<T extends Tugas>(g: T | null | undefined, tgl: string): T | null {
  if (!g || g.status !== 'aktif' || (g.mulai && tgl < g.mulai) || (g.selesai && tgl > g.selesai)) return null;
  return g;
}

/** Tanggal tercakup masa PKL siswa (penempatan selesai tetap dihitung menurut tanggalnya). */
export function masaPkl(tugas: Tugas[], sid: string, tgl: string): boolean {
  return tugas.some((t) => !!(t.sid === sid && t.status !== 'dibatalkan'
    && (t.mulai ? tgl >= t.mulai : t.status === 'aktif') && (t.selesai ? tgl <= t.selesai : t.status === 'aktif')));
}

export function adaBimbingan(tugas: Tugas[], guruId: string): boolean {
  return tugas.some((g) => g.guruId === guruId && g.status !== 'dibatalkan');
}

type Koreksi = { id?: string; sid?: string; tanggal?: string; tipe?: string; nama?: string; cat?: string };

export function barisKoreksi<K extends Koreksi>(daftar: K[], tanggal: string, jenis: string[][], nama: (k: K) => string) {
  return daftar.filter((k) => k.tanggal === tanggal).map((k) => ({
    id: k.id, nama: k.nama || nama(k), jenis: (jenis.find((x) => x[0] === k.tipe) || ['', k.tipe])[1], cat: k.cat || '',
  }));
}

export function pilihanKoreksi<T extends Tugas, O>(tugas: T[], hanyaGuru: string | null, pilih: (nilai: string, label: string, ket?: string) => O,
  nama: (g: T) => string, tempat: (id: string | undefined) => string): O[] {
  return [pilih('', '(pilih siswa)')].concat(tugas
    .filter((g) => g.status !== 'dibatalkan' && (hanyaGuru === null || g.guruId === hanyaGuru))
    .map((g) => pilih(g.sid as string, nama(g), tempat(g.tempatId))));
}

/** Notifikasi jurnal: sekali sehari, setelah jam pulang. */
export function waktunyaIngat(perlu: boolean, jam: string, jamPulang: () => string, terakhir: string | null, hari: string): boolean {
  return perlu && !(jam < jamPulang()) && terakhir !== hari;
}

type Surat = { id?: string; nama?: string; data?: string; pksFile?: string };
export type Buka =
  | { cara: 'data'; data: string; nama?: string }
  | { cara: 'drive'; fileId: string; nama: string }
  | { cara: 'kosong' };

/** Sumber surat perjanjian: data lama, data lokal, atau berkas di Drive. */
export function sumberSurat(t: Surat, slug: (n: string | undefined) => string, bisaDrive: boolean): Buka {
  if (t.data && !t.pksFile) return { cara: 'data', data: t.data };
  const ref = String(t.pksFile || '');
  const nama = () => 'surat-perjanjian-' + slug(t.nama) + '.pdf';
  if (ref.startsWith('data:')) return { cara: 'data', data: ref, nama: nama() };
  if (ref.startsWith('drive:') && bisaDrive) return { cara: 'drive', fileId: ref.slice(6), nama: nama() };
  return { cara: 'kosong' };
}
