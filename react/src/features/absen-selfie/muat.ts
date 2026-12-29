// Pemuatan data absen selfie: apa yang dibaca dari server, seberapa sering, dan keterangan penyegaran.
// Pembaca server dan penggabung salinan HP disuntik dari luar.
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Saring = Record<string, string[]>;
export type Daftar = (koleksi: string, saring: Saring) => Promise<D[]>;

/** Jam padat selfie (masuk 06.30-07.00, pulang 14.00-14.30): muat ulang tiap 2 menit; di luar itu tiap 10 menit. */
export const jeda = (jam: string) =>
  [['06:30', '07:00'], ['14:00', '14:30']].some(([a, b]) => jam >= a! && jam <= b!) ? 2 * 60000 : 10 * 60000;

/** Bacaan hemat untuk siswa: pengaturan, absen hari ini, lalu data PKL-nya (boleh gagal tanpa membatalkan yang lain). */
export async function bacaSiswa(o: {
  daftar: Daftar; saya: string; hariIni: () => string; urai: (d: D) => D;
  gabung: (koleksi: string, docs: D[]) => void; tambah: (koleksi: string, docs: D[]) => void;
  gabungKoreksi: (docs: D[]) => void; gabungJurnal: (docs: D[]) => void;
}) {
  const milik = (jenis: string[], hari?: boolean): Saring => ({ sid: [o.saya], jenis, ...(hari ? { tanggal: [o.hariIni()] } : {}) });
  const a = await o.daftar('pkl', { jenis: ['selfiekelas'] });
  const b = await o.daftar('pkl_catat', milik(['absenkelas'], true));
  o.gabung('selfiekelas', a); o.gabung('absenkelas', b.filter((d) => d.jenis === 'absenkelas'));
  try {
    const tg = await o.daftar('pkl_tugas', milik(['tugas']));
    const tid = [...new Set(tg.map((d) => o.urai(d).tempatId as string).filter(Boolean))];
    const tm = tid.length ? await o.daftar('pkl', { $id: tid }) : [];
    const ap = await o.daftar('pkl_catat', milik(['absen', 'jurnal', 'koreksi'], true));
    const jenis = (j: string) => ap.filter((d) => d.jenis === j);
    o.gabung('tugas', tg); o.tambah('tempat', tm); o.gabungKoreksi(jenis('koreksi')); o.gabung('absen', jenis('absen')); o.gabungJurnal(jenis('jurnal'));
  } catch { /* data PKL menyusul pada pemuatan berikutnya */ }
}

export function uraiTautan(docs: D[]): D[] {
  return docs.map((d) => {
    let p: D = {};
    try { p = JSON.parse(d.payload || '{}'); } catch { /* isi rusak: tetap tampil tanpa rincian */ }
    p.id = d.$id; p.ts = d.ts;
    return p;
  });
}

export function infoSegar(o: {
  sibuk: unknown; galatHari?: string; pesan?: string; t?: number;
  hari?: { n: number; t: string; m: number; p: number } | null; jam: (t: number) => string;
}): string {
  if (o.sibuk) return 'Memuat data terbaru…';
  if (o.galatHari && !o.pesan) return o.galatHari;
  if (o.pesan) return o.pesan + (o.t ? ' Terakhir berhasil pukul ' + o.jam(o.t) + '.' : '');
  if (!o.t) return 'Memuat data…';
  const h = o.hari;
  return 'Diperbarui pukul ' + o.jam(o.t) + (h ? ' · server mengembalikan ' + h.n + ' catatan tanggal ' + h.t + ' (' + h.m + ' masuk, ' + h.p + ' pulang)' : '') + '. Ketuk Segarkan untuk data terbaru.';
}
