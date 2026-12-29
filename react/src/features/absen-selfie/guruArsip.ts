// Tombol arsip, hapus, dan segarkan arsip mingguan absen selfie (khusus admin, tahap A). Dipakai lewat PklInti.guruArsip.
import { KETERANGAN, bisaArsip, bisaHapus, hapusBertahap, pesanHapus, type Balasan, type StatusArsip } from './arsip';

export type Arsip = { st: number; L: unknown[]; pesan: string; mg: string; sibuk?: boolean; hasil?: string };
export type AlatArsip = {
  kini(): Arsip; minggu: string; sekolah: string; namaSekolah: string;
  status(): StatusArsip; muat(): Promise<unknown>; gambar(): void; toast(t: string): void;
  arsipkan(): Promise<{ jumlah: number; berkas?: number; dibaca?: number | null }>;
  hapus(mulai: number): Promise<Balasan>; buang(ids: Set<string>): void; tunggu(ms: number): Promise<unknown>;
  tandai(nilai: 'arsip' | 'ubah' | 'hapus'): void;
  yakin(kunci: string, teks: string, lanjut: () => void): boolean;
};

export async function aksi(a: string, d: AlatArsip): Promise<void> {
  const { minggu: m, sekolah: sk, namaSekolah: sn } = d;
  if (!sk) { d.toast('Pilih sekolah dulu.'); return; }
  // objek arsip diganti saat akun atau peran berubah: hasil ditulis ke objek milik saat tombol diketuk
  const X = d.kini();
  if (X.sibuk) return;
  if (a === 'aks-arsegar') { void d.muat(); d.gambar(); return; }
  const s = d.status();
  if (a === 'aks-arsip') {
    if (!bisaArsip(s)) { d.toast(KETERANGAN[s] || 'Arsip tidak bisa dijalankan sekarang.'); d.gambar(); return; }
    X.sibuk = true; X.hasil = 'Mengarsipkan…'; d.gambar();
    try {
      const r = await d.arsipkan();
      X.hasil = r.jumlah
        ? `Terarsip dan terverifikasi: ${r.jumlah} catatan ${sn}${r.berkas ? ` dalam ${r.berkas} berkas rombel` : ''}.`
        : `Tidak ada catatan ${sn} untuk diarsipkan pada minggu ini.`;
      if (r.dibaca != null) X.hasil += ` Dibaca dari Appwrite: ${r.dibaca} dokumen.`;
      if (r.jumlah) d.tandai('arsip');
      await d.muat();
    } catch (e) { X.hasil = 'Arsip gagal: ' + (e as Error).message; }
  } else if (a === 'aks-arhapus') {
    if (!bisaHapus(s)) { d.toast(KETERANGAN[s] || 'Hapus tidak bisa dijalankan sekarang.'); d.gambar(); return; }
    if (!d.yakin('aksarhapus' + sk + m, `Hapus catatan absen selfie ${sn} minggu ${m} dari Appwrite?\nData tetap ada di arsip Drive. Penghapusan tidak bisa dibatalkan.`, () => { void aksi(a, d); })) return;
    X.sibuk = true; X.hasil = 'Memeriksa arsip…'; d.gambar();
    try {
      const ok = await d.muat();
      if (!ok || d.kini().st !== 2) throw new Error('arsip belum terbaca di aplikasi, penghapusan dibatalkan.');
      const t = await hapusBertahap(
        { panggil: d.hapus, buang: d.buang, tunggu: d.tunggu, lapor: (p) => { X.hasil = p; d.gambar(); } },
        { d: 0, s: 0, lewat: 0, gagal: 0 });
      X.hasil = pesanHapus(t, sn);
      // terkunci hanya bila tidak ada catatan yang berubah dan tidak ada yang gagal dihapus
      if (t.lewat) d.tandai('ubah'); else if (!t.gagal) d.tandai('hapus');
    } catch (e) { X.hasil = 'Hapus gagal: ' + (e as Error).message; }
  } else return;
  X.sibuk = false; d.gambar();
}

/** Isi kartu arsip; `kartuBuka` = kartu sedang terbuka. */
export function kartu(X: Arsip, kartuBuka: boolean) {
  const st = X.st === 3 ? `Arsip gagal dimuat, rekap minggu lama bisa belum lengkap (${X.pesan}). `
    : X.st < 2 ? 'Memuat arsip dari Drive… ' : `Arsip terbaca (${X.L.length} catatan). `;
  return { buka: kartuBuka, status: st + (X.hasil || '') };
}
