// Tahap C: kapan data Absensi dibaca ulang (hemat baca server). Dipakai lewat PklInti.muatAbsensi.
const LIMA_MENIT = 300000, SETENGAH_JAM = 1800000, SEMENIT = 60000;

/** Selfie satu tanggal dibaca paling cepat 5 menit sekali; tombol Segarkan memaksa. */
export const perluSelfie = (paksa: boolean, terakhir: number, kini: number) => paksa || kini - terakhir >= LIMA_MENIT;
/** Gagal baca: boleh dicoba lagi setelah 1 menit. */
export const catatSelfie = (ok: boolean, kini: number) => (ok ? kini : kini - (LIMA_MENIT - SEMENIT));
/** Data PKL: admin/Hubin membaca penuh tiap 5 menit, lainnya tugas tiap 30 menit. */
export const jedaPkl = (penuh: boolean) => (penuh ? LIMA_MENIT : SETENGAH_JAM);
export const catatPkl = (ada: unknown, penuh: boolean, kini: number) => (ada ? kini : kini - jedaPkl(penuh) + SEMENIT);
/** Rekap memuat ulang data PKL paling cepat semenit sekali. */
export const perluRekap = (terakhir: number, kini: number) => kini - terakhir > SEMENIT;
