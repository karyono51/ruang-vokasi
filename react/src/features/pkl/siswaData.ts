/** Ringkasan PKL untuk staf dan baris layar PKL siswa. Tanpa DOM dan data global. */
type Data = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type AlatRingkas = {
  jalan(g: Data): unknown;
  masuk(g: Data): unknown;
  kunjunganAkhir(tempatId: string): { tanggal?: string } | null | undefined;
  hariSejak(tanggal: string | undefined): number | null;
};
type Isian = { tempat: Data[]; tugas: Data[]; absen: Data[]; jurnal: Data[]; nilai: number; belum: number | null };

export function ringkas(D: Isian, hariIni: string, A: AlatRingkas) {
  const hadir = D.absen.filter((x) => x.tanggal === hariIni && x.tipe === 'masuk' && !x.uji);
  const sid = hadir.map((x) => x.sid);
  const wajib = D.tugas.filter((g) => sid.includes(g.sid) || (A.jalan(g) && A.masuk(g))).length;
  const perluMonitor = D.tempat.filter((t) => {
    const k = A.kunjunganAkhir(t.id);
    if (!D.tugas.some((g) => g.tempatId === t.id && A.jalan(g))) return false;
    return (k ? (A.hariSejak(k.tanggal) as number) : 999) > 30;
  }).length;
  return {
    kartu: [
      [['Tempat PKL', String(D.tempat.length)], ['Siswa PKL', String(D.tugas.length), D.belum == null ? 'bimbingan Anda' : D.belum + ' belum ditempatkan'], ['Hadir hari ini', hadir.length + '/' + wajib]],
      [['Jurnal baru', String(D.jurnal.filter((x) => !x.verif).length), 'menunggu catatan'], ['Perlu dimonitor', String(perluMonitor), '> 30 hari'], ['Nilai', String(D.nilai), 'sudah diisi']],
    ],
  };
}

/** Absen di luar periode penempatan tampil di riwayat tetapi tidak dihitung Hadir. Data uji admin tidak diberi tanda ini. */
export const luarPeriode = (a: Data, mulai: string, selesai: string) => !a.uji && !!((mulai && a.tanggal < mulai) || (selesai && a.tanggal > selesai));

export function riwayat(absen: Data[], tipe: Record<string, string>, foto: (o: Data) => string, luar: (a: Data) => boolean) {
  return absen.slice(0, 12).map((a) => ({
    id: a.id, tipe: tipe[a.tipe] || a.tipe, tanggal: a.tanggal || '', jam: a.jam || '', foto: foto(a), fotoAda: !!(a.foto || a.fotoAda),
    lokasi: a.lokasi === 'ya' ? ['ok', 'Di lokasi'] : a.lokasi === 'tidak' ? ['warn', 'Di luar lokasi' + (a.jarak != null ? ' ±' + a.jarak + ' m' : '')] : null,
    cat: a.cat || '', terkirim: !!a.r, luarPeriode: luar(a), uji: !!a.uji, nama: a.nama || '',
  }));
}

/** Minggu PKL berjalan, jumlah minggu, persen masa PKL, dan sisa hari. null bila periode belum lengkap. */
export function kemajuan(mulai: string, selesai: string, hariIni: string) {
  if (!mulai || !selesai || selesai < mulai) return null;
  const hari = (t: string) => Math.round(Date.parse(t + 'T00:00:00Z') / 86400000);
  const senin = (t: string) => hari(t) - ((new Date(t + 'T00:00:00Z').getUTCDay() + 6) % 7);
  const total = (senin(selesai) - senin(mulai)) / 7 + 1;
  const kini = hariIni < mulai ? 0 : Math.min(total, (senin(hariIni) - senin(mulai)) / 7 + 1);
  const lama = hari(selesai) - hari(mulai) + 1, lewat = Math.min(lama, Math.max(0, hari(hariIni) - hari(mulai) + 1));
  return { minggu: kini, total, persen: Math.round((lewat / lama) * 100), sisa: Math.max(0, hari(selesai) - hari(hariIni)) };
}

/** Kuota satu tempat untuk daftar siswa. isi null = jumlah belum diketahui. */
export function kuotaTempat(kuota: unknown, isi: number | null): { teks: string; nada: 'ok' | 'warn' | 'plain'; sisa: number | null } {
  const k = +(kuota as number) || 0;
  if (isi == null) return { teks: k ? 'Kuota ' + k : 'Kuota belum ditentukan', nada: 'plain', sisa: null };
  if (!k) return { teks: isi + ' siswa PKL · kuota belum ditentukan', nada: 'plain', sisa: null };
  const sisa = Math.max(0, k - isi);
  return { teks: isi + ' dari ' + k + ' siswa · ' + (sisa ? 'sisa ' + sisa : 'penuh'), nada: sisa ? 'ok' : 'warn', sisa };
}

const DIKETAHUI: Record<string, string> = { instruktur: 'instruktur', guru: 'guru pembimbing', keduanya: 'instruktur dan guru' };

/** Jurnal boleh diubah siswa selama belum diberi catatan dan belum 7 hari. */
export function jurnalSaya(jurnal: Data[], foto: (o: Data) => string, sekarang: number) {
  return jurnal.slice(0, 15).map((j) => ({
    id: j.id, tanggal: j.tanggal || '', unit: j.unit || '', uraian: j.uraian || '', kendala: j.kendala || '', cat: j.cat || '',
    diketahui: j.verif ? DIKETAHUI[j.verif] || j.verif : '', terkirim: !!j.r, foto: foto(j), fotoAda: !!(j.foto || j.fotoAda),
    bolehUbah: !j.verif && sekarang - j.ts < 7 * 86400000,
  }));
}
