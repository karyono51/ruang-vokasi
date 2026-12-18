import type { ReactNode } from 'react';

/** Kelompok tombol (kelas baku `.btn-row`): turun baris bila sempit, jarak 8 px; `akhir` = rata kanan; `kelas` = penanda tambahan. */
export default function KelompokTombol({ akhir = false, kelas, children }: { akhir?: boolean; kelas?: string; children: ReactNode }) {
  return <div className={['btn-row', akhir && 'end', kelas].filter(Boolean).join(' ')}>{children}</div>;
}
