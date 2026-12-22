// Baris tabel Jurnal Kegiatan PKL mingguan. Jumlah baris hari mengikuti pilihan "Baris tabel" (sama dengan format kosong).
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
