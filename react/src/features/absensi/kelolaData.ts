export type Tgl = { tanggal: string };
export type BarisKelola = { tgl: string; sesi: number; selfie: number };

/** Tanggal dalam satu bulan yang punya data absen, terbaru di atas. */
export function daftarKelola(bulan: string, sesi: Tgl[], selfie: Tgl[]): BarisKelola[] {
  const m = new Map<string, BarisKelola>();
  const tambah = (L: Tgl[], k: 'sesi' | 'selfie') => L.forEach(x => {
    if (!x.tanggal.startsWith(bulan + '-')) return;
    const b = m.get(x.tanggal) ?? { tgl: x.tanggal, sesi: 0, selfie: 0 };
    b[k]++;
    m.set(x.tanggal, b);
  });
  tambah(sesi, 'sesi');
  tambah(selfie, 'selfie');
  return [...m.values()].sort((a, b) => b.tgl.localeCompare(a.tgl));
}
