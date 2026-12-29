// Tombol bagikan, cabut, dan lokasi di layar guru absen selfie (tahap A). Dipakai lewat PklInti.guruAksi.
export type AlatGuru = {
  pesan(id: string): string; pesanGrup(id: string): string; yakin(kunci: string, teks: string, ok: string, bahaya: boolean): boolean;
  buka(url: string): void; bagikan(teks: string): boolean; cabut(id: string): void; toast(t: string): void;
  lokasi(berhasil: (lat: number, lng: number, acc: number) => void, gagal: () => void): boolean;
  lipat(kunci: string): void; segar(): void;
  isiTitik(lat: number | '', lng: number | '', pesan: string): void;
};
const wa = (t: string) => 'https://wa.me/?text=' + encodeURIComponent(t);

export function aksi(a: string, v: string, d: AlatGuru) {
  switch (a) {
    case 'aks-lipat': d.lipat(v); break;
    case 'aks-segar': d.segar(); break;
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

type Tautan = { id: string; sid?: string; rn?: string };
const cari = (L: Tautan[], id: string): Partial<Tautan> => L.find((y) => y.id === id) || {};
export const pesanGrup = (L: Tautan[], id: string, sekolah: string, url: string) =>
  `Rekap kehadiran selfie kelas ${cari(L, id).rn || ''} (${sekolah}). Buka tautan ini untuk melihat kehadiran dan foto absen seluruh siswa:\n${url}`;
export function pesanSiswa(L: Tautan[], id: string, sekolah: string, url: string, nama: (sid: string) => string) {
  const x = cari(L, id);
  return `Laporan kehadiran selfie ${x.sid ? nama(x.sid) + ' · ' : ''}${x.rn || ''} (${sekolah}). Buka tautan ini untuk melihat rekap dan foto absen:\n${url}`;
}

export type IsiGuru = { rb: string; form: Record<string, unknown> | null; dirty: number; lokMsg: string; bulan: string; tgl: string; durasi: number };
export type AlatIsian = { gambar(): void; muatHari(tgl: string): void; form(): Record<string, unknown> };
/** Perubahan kolom di layar guru (rombel, bulan, tanggal, masa berlaku, pengaturan). */
export function isian(k: string, v: string, st: IsiGuru, d: AlatIsian) {
  if (k === 'rb') { st.rb = v; st.form = null; st.dirty = 0; st.lokMsg = ''; d.gambar(); return; }
  if (k === 'bulan') { if (/^\d{4}-\d{2}$/.test(v)) st.bulan = v; d.gambar(); return; }
  if (k === 'tgl') {
    const sah = /^\d{4}-\d{2}-\d{2}$/.test(v);
    if (sah) st.tgl = v;
    d.gambar();
    if (sah) d.muatHari(v);
    return;
  }
  if (k === 'durasi') { st.durasi = +v || 30; return; }
  const F = d.form(); st.dirty = 1; F[k] = v;
}
