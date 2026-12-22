// Baris tabel Jurnal Kegiatan PKL mingguan. Jumlah baris hari mengikuti pilihan "Baris tabel" (sama dengan format kosong).
import { iso } from './aturan';

export type Jurnal = { tanggal: string; unit?: string; uraian?: string; cat?: string; diberi?: string; verif?: string };
export type Absen = { tanggal: string; tipe: string; cat?: string };
export type BarisMinggu = { tgl: string; unit: string; uraian: string; cat: string; ada: number };

/** 5, 6, atau 7 hari mulai Senin; nilai lain menjadi 6. */
export const jumlahHari = (jml: unknown): number => Math.max(5, Math.min(7, Number(jml) || 6));

export function catatan(j: Jurnal): string {
  let t = String(j.cat || '').trim();
  if (t && j.diberi) t += '\n(' + j.diberi + ')';
  if (j.verif) {
    const v = ({ instruktur: 'instruktur', guru: 'guru pembimbing', keduanya: 'instruktur dan guru' } as Record<string, string>)[j.verif] || j.verif;
    t += (t ? '\n' : '') + 'Diketahui: ' + v;
  }
  return t;
}

/**
 * Tiap hari dalam jumlah pilihan selalu punya baris (kosong bila belum ada isi). Dua jurnal sehari menjadi dua baris.
 * Hari di luar jumlah pilihan hanya muncul bila ada jurnal, izin, atau sakit, agar data tidak hilang.
 * `hari` berisi tujuh tanggal Senin sampai Minggu; `jurnal` dan `absen` milik satu siswa.
 */
export function barisMinggu(hari: string[], jml: unknown, jurnal: Jurnal[], absen: Absen[]): BarisMinggu[] {
  const n = jumlahHari(jml), rows: BarisMinggu[] = [];
  hari.forEach((tgl, i) => {
    const js = jurnal.filter((j) => j.tanggal === tgl);
    if (js.length) {
      js.forEach((j) => rows.push({ tgl, unit: j.unit || '', uraian: j.uraian || '', cat: catatan(j), ada: 1 }));
      return;
    }
    const cari = (tipe: string) => absen.find((a) => a.tanggal === tgl && a.tipe === tipe);
    const izin = cari('izin'), a = izin || cari('sakit');
    if (a) rows.push({ tgl, unit: izin ? 'Izin' : 'Sakit', uraian: a.cat || '', cat: '', ada: 0 });
    else if (i < n) rows.push({ tgl, unit: '', uraian: '', cat: '', ada: 0 });
  });
  return rows;
}

/* ---------- Tanggal dan minggu (yyyy-mm-dd, waktu lokal) ---------- */
export function tambahHari(tgl: string, n: number): string {
  const d = new Date(`${tgl}T00:00:00`);
  d.setDate(d.getDate() + n);
  return iso(d);
}
/** Senin pada minggu yang memuat tanggal itu (Minggu ikut minggu sebelumnya). */
export function senin(tgl: string): string {
  const w = new Date(`${tgl}T00:00:00`).getDay() || 7;
  return tambahHari(tgl, 1 - w);
}
export const selisihMinggu = (a: string, b: string): number =>
  Math.round((Date.parse(`${b}T00:00:00`) - Date.parse(`${a}T00:00:00`)) / (7 * 86400000));

export type Periode = { awal: string; selesai?: string; jurnalAkhir?: string };
/** Daftar Senin dari awal paling dini sampai minggu ini (atau Selesai, atau jurnal terakhir bila lebih lambat); paling banyak 80. */
export function daftarSenin(periode: Periode[], hariIni: string): string[] {
  let awal = '', akhir = '';
  periode.forEach((p) => {
    let b = p.selesai && p.selesai < hariIni ? p.selesai : hariIni;
    if (p.jurnalAkhir && p.jurnalAkhir > b) b = p.jurnalAkhir;
    if (b < p.awal) b = p.awal;
    if (!awal || p.awal < awal) awal = p.awal;
    if (!akhir || b > akhir) akhir = b;
  });
  const out: string[] = [];
  if (!awal) return out;
  const e = senin(akhir);
  for (let s = senin(awal), n = 0; s <= e && n < 80; n++, s = tambahHari(s, 7)) out.push(s);
  return out;
}

export type RekapMinggu = { hadir: number; izin: number; sakit: number; alpa: number };
/** Hanya dalam periode PKL dan sampai hari ini; tanpa keterangan dihitung sampai kemarin. `absen` milik satu siswa. */
export function rekapMinggu(seninnya: string, absen: Absen[], periode: { mulai?: string; selesai?: string },
  hariIni: string, hariKerja: (tgl: string) => boolean): RekapMinggu {
  const r = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
  for (let i = 0; i < 7; i++) {
    const t = tambahHari(seninnya, i);
    if ((periode.mulai && t < periode.mulai) || (periode.selesai && t > periode.selesai) || t > hariIni) continue;
    const ada = (tipe: string) => absen.some((a) => a.tanggal === t && a.tipe === tipe);
    if (ada('masuk')) r.hadir++;
    else if (ada('izin')) r.izin++;
    else if (ada('sakit')) r.sakit++;
    else if (t < hariIni && hariKerja(t)) r.alpa++;
  }
  return r;
}
