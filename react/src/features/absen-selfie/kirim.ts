// Aturan kirim absen selfie siswa (dulu di aksKirim, js/absen-selfie.js). Murni: tanpa DOM, jaringan, atau jam perangkat.
export type Isian = { tipe: string; foto?: string; fotoTgl?: string; fotoLangsung?: boolean; cat?: string };
export type Titik = { lat: number; lng: number; acc: number; t?: number };
export type Setelan = { lat?: number | string | null; lng?: number | string | null; radius?: number | string; tolak?: string };
export type Konteks = { peran: string; aktif: boolean; pkl: boolean; hariIni: string; tercatat: string[] };

const NAMA: Record<string, string> = { masuk: 'Masuk', pulang: 'Pulang', izin: 'Izin', sakit: 'Sakit' };
export const wajibHadir = (tipe: string) => tipe === 'masuk' || tipe === 'pulang';

/** Pesan penolakan, atau null bila boleh dikirim. buangFoto: foto harus diambil ulang. */
export function periksa(f: Isian, k: Konteks): { pesan: string; buangFoto?: boolean } | null {
  const hadir = wajibHadir(f.tipe), nama = NAMA[f.tipe];
  if (k.peran !== 'siswa') return { pesan: 'Absen selfie hanya bisa diisi oleh siswa.' };
  if (!k.aktif) return { pesan: 'Absen selfie belum diaktifkan untuk kelas Anda.' };
  if (!nama) return { pesan: 'Pilih Masuk, Pulang, Izin, atau Sakit.' };
  if (k.pkl) return { pesan: 'Anda sedang PKL. Tutup lembar ini, lalu absen lewat Selfie PKL.' };
  if (hadir && f.foto && !f.fotoLangsung) return { pesan: 'Ambil selfie langsung dari kamera.', buangFoto: true };
  if (f.foto && f.fotoTgl !== k.hariIni) return { pesan: 'Foto bukan diambil hari ini. Ambil ulang.', buangFoto: true };
  if (hadir && !f.foto) return { pesan: 'Ambil selfie terlebih dahulu.' };
  if (!hadir && !String(f.cat || '').trim()) return { pesan: 'Isi keterangan ' + nama.toLowerCase() + '.' };
  if (k.tercatat.includes(f.tipe)) return { pesan: 'Absen ' + nama.toLowerCase() + ' hari ini sudah tercatat.' };
  if (f.tipe === 'pulang' && !k.tercatat.includes('masuk')) return { pesan: 'Absen masuk hari ini belum tercatat.' };
  return null;
}

const adaTitik = (s: Setelan) => s.lat != null && s.lat !== '' && s.lng != null && s.lng !== '';
/** Zona wajib: hanya Masuk/Pulang, titik sekolah terisi, dan setelan "tolak". */
export const zonaWajib = (tipe: string, s: Setelan) => wajibHadir(tipe) && adaTitik(s) && s.tolak === 'tolak';

export function nilaiLokasi(tipe: string, s: Setelan, g: Titik | null, jarakM: (a: number, b: number, c: number, d: number) => number) {
  let jarak: number | null = null, lokasi = '?';
  const rad = Number(s.radius) || 150;
  if (g && adaTitik(s)) {
    jarak = jarakM(Number(s.lat), Number(s.lng), g.lat, g.lng);
    lokasi = jarak <= rad + Math.min(g.acc || 0, 200) ? 'ya' : 'tidak';
  }
  let tolak = '';
  if (zonaWajib(tipe, s)) {
    if (!g) tolak = 'Lokasi belum terbaca. Aktifkan izin lokasi, ketuk Muat ulang lokasi, lalu kirim lagi.';
    else if ((g.acc || 0) > 500) tolak = 'Akurasi lokasi terlalu rendah (±' + g.acc + ' m). Pindah ke area terbuka, ketuk Muat ulang lokasi, lalu kirim lagi.';
    else if (lokasi === 'tidak') tolak = 'Absen ditolak: Anda ±' + jarak + ' m dari titik sekolah (batas ' + rad + ' m). Bila sudah di sekolah, ketuk Muat ulang lokasi lalu kirim lagi.';
  }
  return { jarak, lokasi, tolak };
}
