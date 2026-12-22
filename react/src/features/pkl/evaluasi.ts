// Evaluasi kehadiran mingguan (harian per sesi, PKL per hari). Perhitungan murni; tampilannya di js/arsip-absen.js.
import { tambahHari } from './mingguan';

export type BarisEvaluasi = { nama: string; kelas: string; H: number; S: number; I: number; A: number };
export type Identitas = { nama: string; kelas: string };
export type SesiHarian = { tanggal: string; baris: Record<string, { s: string }> };
export type AbsenPkl = { sid: string; tanggal: string; tipe: string; uji?: unknown };

const dalamMinggu = (senin: string) => {
  const akhir = tambahHari(senin, 6);
  return (t: string) => t >= senin && t <= akhir;
};
const baru = (i: Identitas): BarisEvaluasi => ({ nama: i.nama, kelas: i.kelas, H: 0, S: 0, I: 0, A: 0 });
const urut = (m: Map<string, BarisEvaluasi>) =>
  [...m.values()].sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id'));

/** Siswa yang tidak dikenal dilewati. */
export function evaluasiHarian(sesi: SesiHarian[], senin: string, siswa: (id: string) => Identitas | undefined): BarisEvaluasi[] {
  const m = new Map<string, BarisEvaluasi>(), dalam = dalamMinggu(senin);
  sesi.forEach((r) => {
    if (!dalam(String(r.tanggal))) return;
    Object.entries(r.baris).forEach(([id, x]) => {
      let b = m.get(id);
      if (!b) {
        const u = siswa(id);
        if (!u) return;
        b = baru(u);
        m.set(id, b);
      }
      if (x.s === 'H' || x.s === 'S' || x.s === 'I' || x.s === 'A') b[x.s]++;
    });
  });
  return urut(m);
}

/** Data uji dan absen pulang dilewati; satu tanggal dihitung sekali (catatan pertama). Alpa tidak dihitung. */
export function evaluasiPkl<T extends AbsenPkl>(absen: T[], senin: string, siswa: (a: T) => Identitas): BarisEvaluasi[] {
  const m = new Map<string, BarisEvaluasi>(), sudah = new Set<string>(), dalam = dalamMinggu(senin);
  absen.forEach((a) => {
    if (a.uji || !dalam(a.tanggal) || a.tipe === 'pulang') return;
    let b = m.get(a.sid);
    if (!b) {
      b = baru(siswa(a));
      m.set(a.sid, b);
    }
    const k = a.tipe === 'masuk' ? 'H' : a.tipe === 'sakit' ? 'S' : a.tipe === 'izin' ? 'I' : '';
    const hari = `${a.sid}|${a.tanggal}`;
    if (k && !sudah.has(hari)) {
      sudah.add(hari);
      b[k]++;
    }
  });
  return urut(m);
}
