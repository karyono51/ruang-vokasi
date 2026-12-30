// Kartu kehadiran siswa di Beranda (tahap B). Menghasilkan HTML karena Beranda masih dirakit sebagai teks:
// kartu harus ikut sekali gambar agar tidak berkedip. Semua isi data di-escape.
import { fotoMini, hariPkl } from './siswa';

const aman = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
type Catat = Parameters<typeof fotoMini>[0][number] & { telat?: unknown };
/** `judul`, `kamera`, `barcode` = HTML tepercaya dari aplikasi (judul bagian dan ikon SVG). */
type Hias = { judul: string; kamera: string; barcode: string; tanggal: string; tipe: Record<string, string> };

const pil = (warna: string, teks: string) => `<span class="pill ${warna}">${aman(teks)}</span>`;
function status(catatan: Catat[], tipe: Record<string, string>, tandaiTelat: boolean) {
  const { masuk: m, pulang: p, izin: iz } = hariPkl(catatan);
  const telat = tandaiTelat && !!m?.telat;
  const isi = [
    m && pil(telat ? 'warn' : 'ok', `Masuk ${m.jam || ''}${telat ? ' · terlambat' : ''}`),
    p && pil('ok', `Pulang ${p.jam || ''}`),
    iz && pil('warn', tipe[iz.tipe] || iz.tipe),
  ].filter(Boolean).join(' ');
  return { html: isi || pil('plain', 'Belum absen hari ini'), lengkap: !!((m && p) || iz) };
}
const rangka = (label: string, judulBagian: string, nama: string, ket: string, st: string, tombol: string, lain: string) =>
  `<section class="aks-kartu" aria-label="${label}">${judulBagian}<div class="card"><div class="row sb"><div class="grow"><b>${aman(nama)}</b><div class="note">${aman(ket)}</div></div><div class="aks-st">${st}</div></div><div class="aks-two">${tombol}</div>${lain}</div></section>`;
const tombolBarcode = (ikon: string) => `<button type="button" class="btn" data-act="abme">${ikon} Barcode saya</button>`;

export function kartuKelas(h: Hias, rombel: string, catatan: Catat[], foto: (x: Catat) => string | null | undefined) {
  const s = status(catatan, h.tipe, true);
  const tombol = `<button type="button" class="btn primary" data-act="aks-buka"${s.lengkap ? ' disabled' : ''}>${h.kamera}${s.lengkap ? ' Sudah tercatat' : ' Absen selfie'}</button>`;
  return rangka('Kehadiran saya', h.judul, rombel || 'Kelas', h.tanggal, s.html, tombol + tombolBarcode(h.barcode), fotoMini(catatan, foto));
}

export function kartuPkl(h: Hias, tempat: string | undefined, catatan: Catat[], perluJurnal: boolean) {
  const tombol = `<button type="button" class="btn primary" data-act="aks-ke-pkl">${h.kamera} Selfie PKL</button>`;
  const jurnal = perluJurnal ? '<div class="row sb"><b>Jurnal hari ini belum diisi</b><button type="button" class="btn small primary" data-act="aks-jurnal">Isi jurnal</button></div>' : '';
  return rangka('Kehadiran PKL', h.judul, tempat || 'PKL', `${h.tanggal} · Selama PKL, absen lewat Selfie PKL.`, status(catatan, h.tipe, false).html, tombol + tombolBarcode(h.barcode), jurnal);
}
