// Aturan hitung PKL: hari kerja bengkel, rekap kehadiran, nilai akhir, predikat. Murni (tanpa DOM, tanpa data global,
// tanpa jam sistem: "hari ini" dikirim pemanggil). Ikut js/pkl-inti.js; js/pkl.js hanya mengambil datanya.

export function iso(d: Date): string {
  return `${d.getFullYear()}-${`0${d.getMonth() + 1}`.slice(-2)}-${`0${d.getDate()}`.slice(-2)}`;
}
const awalHari = (tgl: string): Date => new Date(`${tgl}T00:00:00`);

/** Baris berisi satu tanggal atau rentang "2026-12-21 sampai 2027-01-02" (paling banyak 62 hari per baris). */
export function tglLibur(teks: unknown): string[] {
  const out: string[] = [];
  String(teks || '').split(/\n|;/).forEach(baris => {
    const m = baris.match(/\d{4}-\d{2}-\d{2}/g);
    if (!m) return;
    const d = awalHari(m[0] ?? ''), e = awalHari(m[1] ?? m[0] ?? '');
    for (let n = 0; d <= e && n < 62; n++, d.setDate(d.getDate() + 1)) out.push(iso(d));
  });
  return out;
}

/** Jadwal = "angkahari|libur,libur" (0 = Minggu). Kosong = Senin-Jumat. */
export function masukKerja(tgl: string, jadwal?: string): boolean {
  const [hari = '', libur = ''] = String(jadwal || '12345').split('|');
  return hari.indexOf(String(awalHari(tgl).getDay())) > -1 && libur.indexOf(tgl) < 0;
}

export function hariKerja(a: string, b: string, jadwal?: string): number {
  if (!a || !b || b < a) return 0;
  let n = 0;
  for (const d = awalHari(a), e = awalHari(b); d <= e; d.setDate(d.getDate() + 1)) if (masukKerja(iso(d), jadwal)) n++;
  return n;
}

export type TugasRekap = { mulai?: string; selesai?: string };
export type CatatAbsen = { tanggal: string; tipe: string; lokasi?: string };
export type HasilRekap = { hadir: number; izin: number; sakit: number; alpa: number; hk: number; luar: number };

/** `absen` = catatan satu siswa (tanpa data uji, koreksi guru sudah diterapkan). */
export function rekap(tugas: TugasRekap | null | undefined, absen: CatatAbsen[], hariIni: string, jadwal: string): HasilRekap {
  const dari = tugas?.mulai || '';
  const sampai = tugas?.selesai && tugas.selesai < hariIni ? tugas.selesai : hariIni;
  const A = dari ? absen.filter(x => x.tanggal >= dari && x.tanggal <= sampai) : absen;
  const tanggal = (tipe: string) => [...new Set(A.filter(x => x.tipe === tipe).map(x => x.tanggal))];
  const h = tanggal('masuk'), iz = tanggal('izin'), sk = tanggal('sakit');
  // Hari ini belum selesai, jadi "tanpa keterangan" dihitung sampai kemarin.
  const d = awalHari(hariIni);
  d.setDate(d.getDate() - 1);
  const akhir = sampai >= hariIni ? iso(d) : sampai;
  const tercatat = [...new Set([...h, ...iz, ...sk])].filter(x => x <= akhir && masukKerja(x, jadwal)).length;
  return {
    hadir: h.length, izin: iz.length, sakit: sk.length,
    alpa: dari ? Math.max(0, hariKerja(dari, akhir, jadwal) - tercatat) : 0,
    hk: dari ? hariKerja(dari, sampai, jadwal) : 0,
    luar: A.filter(x => x.tipe === 'masuk' && x.lokasi === 'tidak').length,
  };
}

/** Tanggal "tanpa keterangan": hari kerja sejak mulai PKL sampai kemarin tanpa catatan hadir, izin, atau sakit. */
export function tanggalAlpa(tugas: TugasRekap | null | undefined, absen: CatatAbsen[], hariIni: string, jadwal: string): string[] {
  const dari = tugas?.mulai || '';
  if (!dari) return [];
  const sudah = new Set(absen.filter(x => ['masuk', 'izin', 'sakit'].includes(x.tipe)).map(x => x.tanggal));
  const hasil: string[] = [];
  for (const d = awalHari(dari); ; d.setDate(d.getDate() + 1)) {
    const t = iso(d);
    if (t >= hariIni || (tugas?.selesai && t > tugas.selesai)) return hasil;
    if (masukKerja(t, jadwal) && !sudah.has(t)) hasil.push(t);
  }
}

export type NilaiTp = { tp1?: unknown; tp2?: unknown; tp3?: unknown; tp4?: unknown };

/** Rata-rata TP yang terisi, satu desimal; null bila belum ada. */
export function nilaiAkhir(n: NilaiTp | null | undefined): number | null {
  if (!n) return null;
  const s = [n.tp1, n.tp2, n.tp3, n.tp4].filter(v => v !== '' && v != null).map(Number).filter(v => !Number.isNaN(v));
  return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length * 10) / 10 : null;
}

export function predikat(v: number | null | undefined): string {
  return v == null ? '' : v >= 90 ? 'Sangat baik' : v >= 75 ? 'Baik' : v >= 60 ? 'Cukup' : 'Perlu bimbingan';
}
