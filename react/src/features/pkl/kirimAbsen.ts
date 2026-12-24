/** Pemeriksaan sebelum absen siswa dikirim. Kamera, GPS, dan antrean tetap di js/pkl.js. */
type Isian = { tipe: string; foto?: string; fotoLangsung?: unknown; fotoTgl?: string; cat?: unknown };
type Catatan = { sid?: string; tanggal?: string; tipe?: string };
type Masukan = {
  f: Isian; sid: string; hariIni: string; peran: string; ditempatkan: boolean; wajib: unknown; nama: string;
  belumDibuka: () => string | undefined; masukMalam: () => { tanggal: string } | null | undefined; absen: () => Catatan[];
};
export type Hasil = { pesan: string; hapusFoto?: boolean; tanggal?: undefined } | { pesan?: undefined; tanggal: string };

export function periksaKirim(m: Masukan): Hasil {
  const { f } = m, tipe = f.tipe, hadir = tipe === 'masuk' || tipe === 'pulang', nama = m.nama.toLowerCase();
  if (hadir && f.foto && !f.fotoLangsung) return { pesan: 'Ambil selfie langsung dari kamera.', hapusFoto: true };
  if (m.peran !== 'siswa') return { pesan: 'Absen PKL hanya bisa diisi oleh siswa.' };
  if (f.foto && f.fotoTgl !== m.hariIni) return { pesan: 'Foto bukan diambil hari ini. Ambil ulang.', hapusFoto: true };
  if (!m.ditempatkan) return { pesan: 'Anda belum ditempatkan di tempat PKL. Hubungi guru pembimbing.' };
  const tunggu = m.belumDibuka();
  if (tunggu) return { pesan: tunggu };
  if (m.wajib && !f.foto) return { pesan: hadir ? 'Ambil selfie terlebih dahulu.' : 'Lampirkan foto terlebih dahulu.' };
  if (!hadir && !String(f.cat || '').trim()) return { pesan: 'Isi keterangan ' + nama + '.' };
  const tanggal = (tipe === 'pulang' ? m.masukMalam()?.tanggal : undefined) ?? m.hariIni;
  const A = m.absen().filter((x) => x.sid === m.sid && x.tanggal === tanggal);
  const ada = A.some((x) => x.tipe === tipe);
  if (hadir && ada) return { pesan: 'Absen ' + nama + ' hari ini sudah tercatat.' };
  if (tipe === 'pulang' && !A.some((x) => x.tipe === 'masuk')) return { pesan: 'Absen masuk hari ini belum tercatat.' };
  if ((tipe === 'izin' || tipe === 'sakit') && ada) return { pesan: 'Keterangan ' + nama + ' hari ini sudah tercatat.' };
  return { tanggal };
}

type Gps = { lat: number; lng: number; acc: number } | null | undefined;
type Tempat = { lat?: unknown; lng?: unknown; radius?: unknown } | null | undefined;
export function periksaLokasi(g: Gps, tp: Tempat, berkoordinat: unknown, wajibZona: unknown, nama: string,
  hitung: (a: number, b: number, c: number, d: number) => number) {
  let jarak: number | null = null, lok = '?';
  const rad = tp ? Number(tp.radius) || 200 : 200;
  if (g && berkoordinat && tp) {
    jarak = hitung(Number(tp.lat), Number(tp.lng), g.lat, g.lng);
    lok = jarak <= rad + Math.min(g.acc || 0, 200) ? 'ya' : 'tidak';
  }
  let galat = '';
  if (wajibZona) {
    if (!g) galat = 'Lokasi belum terbaca. Aktifkan izin lokasi, ketuk Muat ulang lokasi, lalu kirim lagi.';
    else if ((g.acc || 0) > 500) galat = 'Akurasi lokasi terlalu rendah (±' + g.acc + ' m). Pindah ke area terbuka, ketuk Muat ulang lokasi, lalu kirim lagi.';
    else if (lok === 'tidak') galat = 'Absen ditolak: Anda ±' + jarak + ' m dari titik tempat PKL (batas ' + rad + ' m). Absen ' + nama.toLowerCase() + ' hanya bisa di dalam zona tempat PKL. Bila Anda sudah di sana, ketuk Muat ulang lokasi lalu kirim lagi.';
  }
  return { galat, lok, jarak };
}
