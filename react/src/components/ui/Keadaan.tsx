import type { ReactNode } from 'react';

/** Daftar kosong: teks catatan biasa. */
export function KeadaanKosong({ children }: { children: ReactNode }) {
  return <div className="note">{children}</div>;
}

/** Hasil aksi yang perlu dibacakan pembaca layar (menyimpan, menempatkan, dst.). */
export function PesanStatus({ children }: { children: ReactNode }) {
  return <p className="note" role="status">{children}</p>;
}

/** Bagian yang gagal digambar. Memakai kelas `.err` (token --bad dan --bad-bg), jadi ikut mode gelap. */
export function KeadaanGalat({ children }: { children: ReactNode }) {
  return <div role="alert" className="err">{children}</div>;
}
