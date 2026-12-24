/** Alur baca berkas impor (setelah izin diperiksa di JS). Sama dengan pkoImpor dan pkxImpor versi lama. */
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Xlsx = { read(b: unknown, o: object): D; utils: { sheet_to_json(ws: unknown, o: object): D[] } };
export async function bacaLembar(X: Xlsx, file: { arrayBuffer(): Promise<ArrayBuffer> }, cocok: (nama: string) => boolean): Promise<D[] | null> {
  const wb = X.read(await file.arrayBuffer(), { type: 'array' });
  if (!wb.SheetNames || !wb.SheetNames.length) return null;
  const nm = (wb.SheetNames as string[]).filter(cocok)[0] || wb.SheetNames[0];
  return X.utils.sheet_to_json(wb.Sheets[nm], { defval: '', raw: true });
}

export type AlatTempat = {
  maks: number; kolom(h: string): { k?: string } | null | undefined; urai(raw: D[]): D; ringkas(h: D): string; galat(h: D): string;
  info: ((m: string) => unknown) | null; tanya: ((m: string, o: object) => unknown) | null; toast(m: string): void; terapkan(ok: D[]): Promise<D>; gambar(): void;
};
export async function imporTempat(raw: D[], A: AlatTempat) {
  if (!raw.length) return A.toast('Berkas kosong atau judul kolom tidak terbaca. Pakai tombol Template.');
  if (!Object.keys(raw[0]).some((h) => { const c = A.kolom(h); return c && c.k === 'nama'; })) return A.toast('Kolom "Nama dunia kerja" tidak ditemukan. Pakai tombol Template.');
  if (raw.length > A.maks) return A.toast('Maksimal ' + A.maks + ' baris per impor.');
  const h = A.urai(raw);
  if (!h.ok.length) {
    const m = 'Tidak ada baris yang dapat diimpor.' + (h.same ? ' ' + h.same + ' baris sama dengan data yang sudah ada.' : '') + (h.contoh && !h.err.length && !h.same ? ' Hanya baris contoh yang ditemukan.' : '') + (h.err.length ? '\n\n' + A.galat(h) : '');
    if (A.info) await A.info(m); else A.toast(m.split('\n')[0]);
    return;
  }
  const msg = 'Impor Tempat PKL: ' + A.ringkas(h) + '.' + (h.err.length ? '\n\nBaris yang ditolak tidak diimpor:\n' + A.galat(h) : '') + '\n\nSel kosong tidak menghapus data yang sudah ada.';
  if (!(A.tanya ? await A.tanya(msg, { ok: 'Terapkan ' + h.ok.length }) : true)) return;
  const r = await A.terapkan(h.ok);
  A.toast('Impor selesai: ' + r.baru + ' baru, ' + r.ubah + ' diperbarui' + (h.same ? ', ' + h.same + ' tidak berubah' : '') + (h.err.length ? ', ' + h.err.length + ' ditolak' : '') + (r.tunda ? '. ' + r.tunda + ' tersimpan di perangkat dan dikirim saat online.' : ''));
  A.gambar();
}
