/** Isi dan nama berkas ekspor tempat PKL; null bila belum ada tempat. */
export function susunEkspor<T extends { nama?: unknown }>(tempat: T[], judul: unknown[], baris: (t: T) => unknown[], kode: unknown, hariIni: string): { data: unknown[][]; nama: string } | null {
  if (!tempat.length) return null;
  const urut = tempat.slice().sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id'));
  return { data: [judul, ...urut.map(baris)], nama: 'tempat-pkl-' + String(kode || 'semua').toLowerCase() + '-' + hariIni + '.xlsx' };
}
