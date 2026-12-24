/** GPS, pengecilan foto, dan pilihan jenis saat layar absen dibuka. */
type Titik = { lat: number; lng: number; acc: number; t: number };
export type AlatGps = { geo?: Geolocation; isi: (g: Titik | null, pesan: string) => void; gambar: () => void; diAbsen: () => boolean };

const titik = (p: GeolocationPosition): Titik => ({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy), t: Date.now() });
const DITOLAK = 'Lokasi tidak tersedia. Aktifkan izin lokasi agar kehadiran tercatat di tempat PKL.';

export function gps(a: AlatGps) {
  if (!a.geo) { a.isi(null, 'Perangkat tidak mendukung lokasi.'); return; }
  a.isi(null, 'Mengambil lokasi…');
  const usai = (g: Titik | null, pesan: string) => { a.isi(g, pesan); if (a.diAbsen()) a.gambar(); };
  a.geo.getCurrentPosition((p) => usai(titik(p), ''), () => usai(null, DITOLAK), { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
}

export function gpsSegar(a: AlatGps, lanjut: () => void) {
  if (!a.geo) { a.isi(null, 'Perangkat tidak mendukung lokasi.'); lanjut(); return; }
  a.isi(null, 'Memeriksa lokasi…'); a.gambar();
  a.geo.getCurrentPosition((p) => { a.isi(titik(p), ''); lanjut(); }, () => { a.isi(null, DITOLAK); lanjut(); },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
}

/** Foto JPEG kecil dengan cap waktu; null bila gagal dibaca atau tetap terlalu besar. */
export function kecilkan(file: Blob, cb: (u: string | null) => void, cap: string, maks: number) {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onerror = () => { URL.revokeObjectURL(url); cb(null); };
  img.onload = () => {
    let sisi = 480, out: string | null = null;
    for (let t = 0; t < 4 && !out; t++) {
      const k = Math.min(1, sisi / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0, c.width, c.height);
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, c.height - 22, c.width, 22);
      g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText(cap, 8, c.height - 7);
      for (let q = 0.7; q >= 0.4; q -= 0.1) {
        const u = c.toDataURL('image/jpeg', q);
        if (u.length <= maks) { out = u; break; }
      }
      sisi = Math.round(sisi * 0.75);
    }
    URL.revokeObjectURL(url); cb(out);
  };
  img.src = url;
}

type Catatan = { sid?: string; tanggal?: string; tipe?: string };
type Kunci = Record<string, string | undefined> & { mulai?: string };
export function pilihBuka(sid: string, hariIni: string, K: Kunci, absen: Catatan[], masukMalam: () => boolean): { pesan: string; tipe?: undefined } | { pesan?: undefined; tipe: string } {
  if (K.mulai) return { pesan: K.mulai };
  const buka = ['masuk', 'pulang', 'izin', 'sakit'].filter((k) => !K[k]);
  if (!buka.length) return { pesan: 'Absen hari ini sudah lengkap.' };
  const A = absen.filter((x) => x.sid === sid && x.tanggal === hariIni), ada = (t: string) => A.some((x) => x.tipe === t);
  const pref = masukMalam() || (ada('masuk') && !ada('pulang')) ? 'pulang' : 'masuk';
  return { tipe: K[pref] ? buka[0]! : pref };
}
