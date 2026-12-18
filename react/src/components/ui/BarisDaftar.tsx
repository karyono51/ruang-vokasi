import type { ReactNode } from 'react';

/** Satu butir dalam daftar kartu: garis pemisah di atas, jarak seragam (kelas `.dv` di css/komponen.css).
 *  `rapat` = jarak 6 px (butir yang berisi baris miniatur); bawaan 8 px. */
export default function BarisDaftar({ rapat = false, children }: { rapat?: boolean; children: ReactNode }) {
  return <div className={rapat ? 'dv rapat' : 'dv'}>{children}</div>;
}
