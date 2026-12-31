// Arsip mingguan absen selfie: status minggu, kunci tombol, pesan, dan penghapusan bertahap.
// Jaringan, jeda, dan penyimpanan disuntik dari luar.
import { akhirMinggu } from './inti';

export type Dokumen = { id: string; tanggal?: string; sekolah?: string; d?: unknown };
export type StatusArsip = 'belum' | 'arsip' | 'ubah' | 'hapus' | 'berjalan' | 'memuat' | 'gagal';

export const sekolahCocok = (x: { sekolah?: string }, sk?: string) => {
  const k = String(x.sekolah || '').toUpperCase();
  return !k || k === String(sk || '').toUpperCase();
};

/** `muat`: 2 = arsip Drive terbaca, 3 = gagal dibaca, lainnya = sedang dimuat. `tanda` = catatan di perangkat. */
export function statusArsip(o: { minggu: string; sekolah: string; hariIni: string; muat: number; tanda: string; arsip: Dokumen[]; lokal: Dokumen[] }): StatusArsip {
  const akhir = akhirMinggu(o.minggu);
  if (akhir >= o.hariIni) return 'berjalan';
  const hapus = o.tanda === 'hapus';
  if (o.muat === 3) return hapus ? 'hapus' : 'gagal';
  if (o.muat !== 2) return hapus ? 'hapus' : 'memuat';
  const dalam = (x: Dokumen) => String(x.tanggal) >= o.minggu && String(x.tanggal) <= akhir && sekolahCocok(x, o.sekolah);
  const arsip = o.arsip.filter(dalam), ids = new Set(arsip.map((x) => x.id));
  if (!arsip.length) return 'belum';
  if (o.tanda === 'ubah' || o.lokal.some((x) => !x.d && dalam(x) && !ids.has(x.id))) return 'ubah';
  return hapus ? 'hapus' : 'arsip';
}

export const bisaArsip = (s: StatusArsip) => s === 'belum' || s === 'ubah' || s === 'gagal';
export const bisaHapus = (s: StatusArsip) => s === 'arsip';

export const KETERANGAN: Partial<Record<StatusArsip, string>> = {
  berjalan: 'Minggu ini belum selesai, belum bisa diarsipkan.',
  memuat: 'Memeriksa status arsip…',
  belum: 'Minggu ini belum diarsipkan. Arsipkan dulu sebelum menghapus.',
  arsip: 'Minggu ini sudah diarsipkan ke Drive (otomatis atau manual). Tombol arsip dikunci; catatan di Appwrite siap dihapus.',
  ubah: 'Ada catatan baru atau berubah sesudah diarsipkan. Arsipkan ulang dulu, baru hapus.',
  hapus: 'Minggu ini sudah diarsipkan dan dihapus dari Appwrite. Kedua tombol dikunci; datanya aman di Drive.',
  gagal: 'Arsip Drive belum terbaca. Ketuk Segarkan arsip; menghapus baru bisa setelah arsip terbaca.',
};

/** Tanda per sekolah dan minggu: isi penyimpanan HP ditimpa salinan memori (nilai kosong = dihapus). */
export function bacaTanda(mentah: string | null, memori: Record<string, string>): Record<string, string> {
  let o: Record<string, string> = {};
  try { o = (JSON.parse(mentah || '{}') as Record<string, string>) || {}; } catch { /* rusak: mulai kosong */ }
  for (const k in memori) { if (memori[k]) o[k] = memori[k]!; else delete o[k]; }
  return o;
}

export type Total = { d: number; s: number; lewat: number; gagal: number; tahan?: number };

export function pesanHapus(t: Total, sekolah: string): string {
  const p = [`${t.d} catatan ${sekolah} dihapus sekarang`];
  if (t.s) p.push(`${t.s} sudah terhapus sebelumnya`);
  if (t.lewat) p.push(`${t.lewat} berubah (arsipkan ulang dulu)`);
  if (t.gagal) p.push(`${t.gagal} GAGAL dihapus, masih ada di Appwrite (cek izin hapus akun admin)`);
  return p.join(', ') + '.';
}

export type Balasan = { ids: string[]; dihapus?: number; sudah?: number; berubah?: number; gagal?: number; tertahan?: unknown; tunggu?: number; lanjut?: number | null };

/** Hapus bertahap. Bila Appwrite menahan (429/502/503/504), tunggu lalu lanjut dari posisi yang sama, maksimal 6 kali. */
export async function hapusBertahap(o: {
  panggil: (mulai: number) => Promise<Balasan>;
  buang: (ids: Set<string>) => void;
  lapor: (pesan: string) => void;
  tunggu: (ms: number) => Promise<unknown>;
}, t: Total, mulai = 0): Promise<Total> {
  const tahan = async (ms: number) => {
    t.tahan = (t.tahan || 0) + 1;
    if (t.tahan > 6) throw new Error('Appwrite masih membatasi laju (429) sesudah beberapa kali menunggu. Tunggu beberapa menit lalu ulangi.');
    o.lapor(`Appwrite membatasi laju, menunggu ${Math.round(ms / 1000)} detik lalu melanjutkan (sudah ${t.d} terhapus)…`);
    await o.tunggu(ms);
  };
  for (;;) {
    let r: Balasan;
    try { r = await o.panggil(mulai); } catch (e) {
      if (!/\((429|502|503|504)\)/.test(String((e as Error)?.message || e))) throw e;
      await tahan(10000);
      continue;
    }
    o.buang(new Set(r.ids));
    t.d += r.dihapus ?? r.ids.length; t.s += r.sudah || 0; t.lewat += r.berubah || 0; t.gagal += r.gagal || 0;
    if (r.lanjut == null) return t;
    if (r.tertahan) await tahan(r.tunggu || 8000);
    mulai = r.lanjut;
  }
}

/** Hapus satu catatan selfie lewat fungsi foto-drive: catatan di Appwrite, salinan di arsip Drive, dan fotonya sekaligus. */
export async function hapusCatatan(
  o: { id: string; tanggal: string; sekolah: string },
  fungsi: (isi: Record<string, string>) => Promise<{ jenis?: string }>,
): Promise<boolean> {
  const r = await fungsi({ action: 'hapus-dok-arsip', jenis: 'selfie', id: o.id, tanggal: o.tanggal, sekolah: o.sekolah });
  // fungsi versi lama mengabaikan jenis dan membalas "berhasil" tanpa menyentuh arsip selfie
  if (r.jenis !== 'selfie') throw new Error('Fungsi foto-drive di Appwrite belum diperbarui, data belum terhapus tuntas.');
  return true;
}

/** Ringkasan sesudah merapikan catatan ganda. */
export function pesanGanda(ok: number, gagal: number, sisa: number, mingguArsip: string[]): string {
  return `${ok} catatan ganda dihapus` + (gagal ? `, ${gagal} GAGAL dihapus (cek izin hapus akun admin)` : '') + '. '
    + (sisa ? `${sisa} kelompok masih ganda.` : 'Tidak ada ganda yang tersisa.')
    + (mingguArsip.length ? ` Minggu yang sudah diarsipkan (${mingguArsip.join(', ')}) perlu diarsipkan ulang agar arsip Drive ikut bersih.` : '');
}
