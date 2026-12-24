/** Alasan tiap tombol absen PKL terkunci; teks kosong berarti terbuka. Server tetap memeriksa lagi saat menyimpan. */
type Data = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Kunci = { masuk: string; pulang: string; izin: string; sakit: string; /** Kunci total: PKL belum mulai atau sudah selesai. */ mulai: string };
export type IsianKunci = {
  hariIni: string;
  tugas: Data | null | undefined;
  /** Absen masuk kemarin malam yang belum ada pulangnya. */
  malam: { tanggal: string } | null | undefined;
  /** Catatan absen milik siswa ini saja. */
  absen: Data[];
  sedangPkl(): unknown;
  label: Record<string, string>;
};

export function absen(D: IsianKunci): Kunci {
  const { hariIni, tugas, malam } = D;
  const pada = (tanggal: string) => D.absen.filter((x) => x.tanggal === tanggal);
  const cari = (L: Data[], tipe: string) => L.find((x) => x.tipe === tipe);
  const hari = pada(hariIni);
  const semalam = malam ? pada(malam.tanggal) : hari;
  const K: Kunci = { masuk: '', pulang: '', izin: '', sakit: '', mulai: '' };
  const tercatat = (tipe: string, a: Data) => D.label[tipe] + ' sudah tercatat' + (a.jam ? ' (' + a.jam + ')' : '') + '.';

  if (tugas && !D.sedangPkl()) {
    const alasan = tugas.status === 'aktif' && tugas.mulai && hariIni < tugas.mulai
      ? 'Absen PKL dibuka mulai ' + tugas.mulai + '. Sebelum itu, gunakan absen harian di Beranda.'
      : 'PKL sudah selesai. Gunakan absen harian di Beranda.';
    // Masuk semalam yang belum pulang: Pulang masih boleh, sisanya terkunci.
    if (malam && tugas.status === 'aktif') {
      K.masuk = K.izin = K.sakit = alasan;
      return K;
    }
    K.mulai = K.masuk = K.pulang = K.izin = K.sakit = alasan;
    return K;
  }

  const masuk = cari(hari, 'masuk'), pulang = cari(semalam, 'pulang'), izin = cari(hari, 'izin'), sakit = cari(hari, 'sakit');
  if (masuk) K.masuk = tercatat('masuk', masuk);
  if (pulang) K.pulang = tercatat('pulang', pulang);
  else if (!cari(semalam, 'masuk')) K.pulang = 'Absen masuk belum tercatat.';
  if (izin) K.izin = tercatat('izin', izin);
  if (sakit) K.sakit = tercatat('sakit', sakit);
  if (masuk && pulang) {
    K.izin = K.izin || 'Absen hari ini sudah lengkap.';
    K.sakit = K.sakit || 'Absen hari ini sudah lengkap.';
  }
  return K;
}
