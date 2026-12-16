import type { ReactNode } from 'react';

/** Daftar kosong: teks catatan biasa. */
export function KeadaanKosong({ children }: { children: ReactNode }) {
  return <div className="note">{children}</div>;
}

/** Hasil aksi yang perlu dibacakan pembaca layar (menyimpan, menempatkan, dst.). */
export function PesanStatus({ children }: { children: ReactNode }) {
  return <p className="note" role="status">{children}</p>;
}

/** Bagian yang gagal digambar. */
export function KeadaanGalat({ children }: { children: ReactNode }) {
  return <div role="alert" style={{ padding: '12px', border: '1px solid #c0392b', borderRadius: '8px' }}>{children}</div>;
}
