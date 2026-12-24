/** Data tab Absensi (per tanggal dan cetak bulanan) serta ringkasan koordinat tempat PKL. Tanpa DOM dan data global. */
type Data = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export function koord(tanpa: number, total: number, hanyaLihat: boolean, saringKoord: unknown) {
  if (!tanpa || hanyaLihat) return null;
  return { jumlah: tanpa, total, saringAktif: saringKoord === 'belum' };
}

export function padaTanggal(absen: Data[], tanggal: string, tampil: (a: Data) => boolean) {
  return absen.filter((x) => x.tanggal === tanggal && tampil(x)).sort((a, b) => String(a.jam).localeCompare(String(b.jam)));
}

/** Siswa aktif yang belum absen pada hari kerja bengkelnya, dalam rentang PKL-nya. Data uji admin tidak dihitung. */
export function belum(tugas: Data[], absen: Data[], tanggal: string, hariKerja: (g: Data) => boolean) {
  const sudah = new Set(absen.filter((x) => !x.uji && ['masuk', 'izin', 'sakit'].includes(x.tipe)).map((x) => String(x.sid)));
  return tugas.filter((g) => !sudah.has(String(g.sid)) && !(g.mulai && tanggal < g.mulai) && !(g.selesai && tanggal > g.selesai) && hariKerja(g));
}

const KODE: Record<string, string> = { izin: 'I', sakit: 'S' };
export type AlatBulanan = { nama(g: Data): string; kelas(g: Data): string; namaTempat(id: string): string; hariTempat(id: string): string };

/** Kode per siswa per tanggal: H hadir, L di luar lokasi, I izin, S sakit. Izin/sakit menimpa hadir. */
export function bulanan(absen: Data[], tugas: Data[], A: AlatBulanan) {
  const catat: Record<string, Record<string, string>> = {};
  absen.forEach((a) => {
    if (a.uji) return;
    const c = a.tipe === 'masuk' ? (a.lokasi === 'tidak' ? 'L' : 'H') : KODE[a.tipe];
    if (!c) return;
    const x = (catat[a.sid] = catat[a.sid] || {});
    if (c === 'I' || c === 'S' || !x[a.tanggal]) x[a.tanggal] = c;
  });
  return tugas.map((g) => {
    const [hari, libur] = A.hariTempat(g.tempatId).split('|');
    return {
      id: g.id, nama: A.nama(g), kelas: A.kelas(g), tempat: A.namaTempat(g.tempatId), mulai: g.mulai || '', selesai: g.selesai || '',
      hari, libur: (libur || '').split(','), catat: catat[g.sid] || {},
    };
  }).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
}
