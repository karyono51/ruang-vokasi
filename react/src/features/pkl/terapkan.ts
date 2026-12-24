// Alur setelah berkas diurai: pesan, konfirmasi, penyimpanan per lima baris, dan laporan hasil.
import { galat } from './tempatXls';
import { ringkasImpor } from './cari';
import type { Butir, Hasil } from './impor';

export type Io = {
  simpan: (koleksi: string, data: Butir['o']) => Promise<unknown>;
  info: (pesan: string) => Promise<unknown> | void;
  tanya: (pesan: string, tombol: string) => Promise<unknown> | boolean;
  lapor: (pesan: string) => void;
  gambar: () => void;
};
export type Jenis = { dk: string; judul: string; satuan: string };
type Simpanan = { baru: number; ubah: number; tunda: number };

export async function simpanSemua(dk: string, items: Butir[], simpan: Io['simpan']): Promise<Simpanan> {
  const r = { baru: 0, ubah: 0, tunda: 0 };
  for (let i = 0; i < items.length; i += 5) {
    await Promise.all(items.slice(i, i + 5).map((it) =>
      simpan(dk, it.o).then((ok) => ok, () => false).then((ok) => {
        if (it.baru) r.baru++; else r.ubah++;
        if (!ok) r.tunda++;
      })));
  }
  return r;
}

export function pesanNihil(h: Hasil): string {
  return 'Tidak ada baris yang dapat diimpor.'
    + (h.same ? ` ${h.same} baris sama dengan data yang sudah ada.` : '')
    + (h.kosong ? ` ${h.kosong} baris tanpa isian dilewati.` : '')
    + (h.contoh && !h.err.length && !h.same ? ' Hanya baris contoh yang ditemukan.' : '')
    + (h.err.length ? '\n\n' + galat(h) : '');
}

export function pesanTanya(h: Hasil, j: Jenis): string {
  return `Impor ${j.judul} PKL: ${ringkasImpor(h, j.satuan)}.`
    + (h.kosong ? `\n${h.kosong} baris tanpa isian dilewati.` : '')
    + (h.err.length ? '\n\nBaris yang ditolak tidak diimpor:\n' + galat(h) : '')
    + '\n\nSel kosong tidak menghapus data yang sudah ada.';
}

export function pesanSelesai(r: Simpanan, h: Hasil): string {
  return `Impor selesai: ${r.baru} baru, ${r.ubah} diperbarui`
    + (h.same ? `, ${h.same} tidak berubah` : '')
    + (h.err.length ? `, ${h.err.length} ditolak` : '')
    + (r.tunda ? `. ${r.tunda} tersimpan di perangkat dan dikirim saat online.` : '');
}

export async function lanjutkan(h: Hasil, j: Jenis, io: Io): Promise<void> {
  if (!h.ok.length) {
    await io.info(pesanNihil(h));
    return;
  }
  if (!(await io.tanya(pesanTanya(h, j), 'Terapkan ' + h.ok.length))) return;
  const r = await simpanSemua(j.dk, h.ok, io.simpan);
  io.lapor(pesanSelesai(r, h));
  io.gambar();
}
