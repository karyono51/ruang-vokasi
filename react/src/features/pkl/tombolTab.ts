/** Data tombol ekspor dan kotak saringan tab PKL. Hak akses tetap diperiksa lagi oleh penangan tombolnya. */
export type Tombol = { impor?: boolean; xls?: boolean; act: string; v: string; label: string };

/** `aksi` = yang tersedia pada tab itu (imp, tpl, xls, pdf); `hanyaLihat` menyembunyikan impor dan template. */
export function tab(nama: string, aksi: string[], hanyaLihat: boolean, labelPdf?: string) {
  const t: Tombol[] = [];
  if (aksi.includes('imp') && !hanyaLihat) t.push({ impor: true, act: '', v: nama, label: 'Impor Excel' });
  if (aksi.includes('tpl') && !hanyaLihat) t.push({ act: 'pkl-tpl-tab', v: nama, label: 'Template' });
  if (aksi.includes('xls')) t.push({ act: 'pkl-xls-tab', v: nama, label: nama === 'rekap' ? 'Excel tabel ini' : 'Ekspor Excel' });
  if (aksi.includes('pdf')) t.push({ act: 'pkl-pdf-tab', v: nama, label: labelPdf as string });
  return t;
}

export function tempat(hanyaLihat: boolean) {
  const t: Tombol[] = [];
  if (!hanyaLihat) t.push({ impor: true, xls: true, act: '', v: '', label: 'Impor Excel' }, { act: 'pkl-tpl-tempat', v: '', label: 'Template' });
  t.push({ act: 'pkl-xls-tempat', v: '', label: 'Ekspor Excel' }, { act: 'pkl-pdf-tab', v: 'tempat', label: 'Cetak PDF' });
  return t;
}

export function kotak(nama: string, item: unknown[] | undefined, buka: unknown, aktif: number, tampil: number, total: number, satuan: Record<string, string>) {
  return { item: item || [], buka: !!buka, aktif, tampil, total, satuan: satuan[nama] || 'data' };
}
