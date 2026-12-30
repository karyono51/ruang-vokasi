// Alur kirim absen selfie siswa (tahap B): periksa isian, cek lokasi, susun catatan, simpan, lalu laporkan.
// Sengaja tanpa async: tanpa baca ulang lokasi, catatan diserahkan ke penyimpanan saat itu juga.
import { nilaiLokasi, periksa, zonaWajib, type Isian, type Setelan, type Titik } from './kirim';
import { bacaLokasi, perluBacaUlang } from './perangkat';

type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type StKirim = { kirim?: unknown; msg?: string; f?: Isian; gps?: Titik | null; gpsMsg?: string; t?: number };
export type AlatKirim = {
  me: { id: string }; setelan: (Setelan & { jamMasuk?: string }) | null; hariIni: string; jam: () => string;
  peran: string; pkl: boolean; tercatat: string[]; geolokasi: Geolocation | null | undefined;
  jarak: (a: number, b: number, c: number, d: number) => number;
  susun: (isi: D) => D; telat: (jam: string, batas?: string) => boolean; id: (tipe: string) => string;
  simpan: (o: D) => Promise<unknown>; pesanHasil: (tipe: string, o: D, ok: unknown) => string;
  gambar: () => void; tutup: () => void; muatUlang: () => void; toast: (t: string) => void;
};

export function kirim(st: StKirim, d: AlatKirim) {
  if (st.kirim) return;
  const f: Isian = st.f || { tipe: '' }, tipe = f.tipe, s = d.setelan;
  const gagal = (m: string) => { st.kirim = 0; st.msg = m; d.gambar(); };
  const salah = periksa(f, { peran: d.peran, aktif: !!s, pkl: d.pkl, hariIni: d.hariIni, tercatat: d.tercatat });
  if (salah) { if (salah.buangFoto) f.foto = ''; gagal(salah.pesan); return; }
  const set = s!;
  const lanjut = () => {
    const g = st.gps ?? null, L = nilaiLokasi(tipe, set, g, d.jarak);
    if (L.tolak) { gagal(L.tolak); return; }
    const jam = d.jam();
    const o = d.susun({
      id: d.id(tipe), me: d.me, st: set, tanggal: d.hariIni, jam, tipe, f, gps: g, jarak: L.jarak, lokasi: L.lokasi,
      telat: tipe === 'masuk' && d.telat(jam, set.jamMasuk),
    });
    d.simpan(o).then((ok) => {
      st.kirim = 0;
      d.toast(d.pesanHasil(tipe, o, ok));
      // sudah tercatat di server (mis. dari perangkat lain): muat ulang supaya kartu benar
      if (o.dup) { st.t = 0; d.tutup(); d.muatUlang(); return; }
      d.tutup();
    }, () => { st.kirim = 0; d.toast('Absen gagal dikirim. Coba lagi.'); d.gambar(); });
  };
  // tombol dikunci sejak sekarang (cek lokasi bisa sampai 12 detik); gagal() membukanya lagi
  st.kirim = 1; st.msg = ''; d.gambar();
  if (zonaWajib(tipe, set) && perluBacaUlang(st.gps ?? null, Date.now())) {
    if (!d.geolokasi) { gagal('Perangkat tidak mendukung lokasi.'); return; }
    st.gpsMsg = 'Memeriksa lokasi…'; d.gambar();
    bacaLokasi(d.geolokasi, 0, (g: Titik | null) => { st.gps = g; st.gpsMsg = g ? '' : 'Lokasi tidak tersedia.'; lanjut(); });
    return;
  }
  lanjut();
}
