// Tombol bagikan, cabut, dan lokasi di layar guru absen selfie (tahap A). Dipakai lewat PklInti.guruAksi.
export type AlatGuru = {
  pesan(id: string): string; pesanGrup(id: string): string; yakin(kunci: string, teks: string, ok: string, bahaya: boolean): boolean;
  buka(url: string): void; bagikan(teks: string): boolean; cabut(id: string): void; toast(t: string): void;
  lokasi(berhasil: (lat: number, lng: number, acc: number) => void, gagal: () => void): boolean;
  isiTitik(lat: number | '', lng: number | '', pesan: string): void;
};
const wa = (t: string) => 'https://wa.me/?text=' + encodeURIComponent(t);

export function aksi(a: string, v: string, d: AlatGuru) {
  switch (a) {
    case 'aks-wa': d.buka(wa(d.pesan(v))); break;
    case 'aks-grup': {
      if (!d.yakin('aksgrup' + v, 'Bagikan link kelas ke grup?\nLink kelas menampilkan kehadiran dan foto SEMUA siswa rombel ini. Untuk privasi, Link ortu per siswa lebih aman dikirim ke masing-masing orangtua.', 'Bagikan', false)) break;
      const t = d.pesanGrup(v);
      if (!d.bagikan(t)) d.buka(wa(t));
      break;
    }
    case 'aks-cabut':
      if (d.yakin('akscabut' + v, 'Cabut link ini?\nOrang yang memegang link tidak bisa membuka laporan lagi.', 'Cabut', true)) d.cabut(v);
      break;
    case 'aks-lokhapus': d.isiTitik('', '', 'Titik sekolah dikosongkan. Zona tidak dicek setelah disimpan.'); break;
    case 'aks-lokasi': {
      const ada = d.lokasi(
        (lat, lng, acc) => d.isiTitik(+lat.toFixed(6), +lng.toFixed(6), `Lokasi terisi (akurasi ±${Math.round(acc)} m). Pastikan Anda sedang berada di sekolah.`),
        () => d.toast('Lokasi tidak tersedia. Aktifkan izin lokasi.'));
      d.toast(ada ? 'Mengambil lokasi…' : 'Perangkat tidak mendukung lokasi.');
      break;
    }
    default: return false;
  }
  return true;
}
