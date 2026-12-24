// Aturan muat dan hapus data PKL (padanan pkLoad/pkDel di js/pkl.js). Tanpa DOM, database, dan data global.

export type Baris = { id?: unknown; r?: number; d?: number; [k: string]: unknown };
export type Tanda = { u?: unknown; db?: unknown; full: number; pt?: number; s: Record<string, string> };

/** Staf boleh hanya membaca dokumen yang berubah bila salinan di HP masih sah. */
export function bolehInkremental(inc: Tanda | null, saya: unknown, db: unknown, kini: number, batas: number,
  data: Record<string, unknown[] | undefined>): boolean {
  if (!inc || inc.u !== saya || inc.db !== db || !(kini - inc.full < batas) || !data.tugas) return false;
  if (data.tugas.length + (data.tempat?.length ?? 0) > 0) return true;
  return inc.pt === 0 && Object.values(data).some(a => !!a?.length);
}

/** Gabungkan hasil server ke salinan di HP. Catatan yang belum terkirim tidak ditimpa saat muat inkremental. */
export function gabung<T extends Baris>(lokal: T[], server: T[], inkremental: boolean): T[] {
  if (inkremental) {
    const hasil = lokal.slice();
    server.forEach(o => {
      const i = hasil.findIndex(y => y.id === o.id);
      const lama = hasil[i];
      if (!lama) hasil.push(o);
      else if (lama.r && !lama.d) hasil[i] = o;
    });
    return hasil;
  }
  const hasil = server.slice();
  lokal.filter(x => !x.r || x.d).forEach(x => {
    const i = hasil.findIndex(y => y.id === x.id);
    if (i < 0) hasil.push(x); else hasil[i] = x;
  });
  return hasil;
}

/** Waktu ubah terakhir per koleksi, untuk muat berikutnya. */
export function tandaBaru(lama: Record<string, string>, terbaru: Record<string, string>, koleksi: string[], kini: string): Record<string, string> {
  const s = { ...lama };
  koleksi.forEach(c => {
    const m = terbaru[c], l = s[c];
    s[c] = m && (!l || m > l) ? m : (l || kini);
  });
  return s;
}

/** Hapus dari HP dulu; bila server menolak atau offline, kembalikan ke daftar yang sedang berlaku. */
export async function hapus<T extends Baris>(daftar: () => T[], id: unknown, opsi: {
  server: boolean; hapusServer: () => Promise<boolean>; simpan: () => void; pesan: (teks: string) => void;
}): Promise<void> {
  const a = daftar(), i = a.findIndex(x => x.id === id), o = a[i];
  if (!o) return;
  a.splice(i, 1); opsi.simpan();
  if (!opsi.server || !o.r) return;
  let ok = false;
  try { ok = await opsi.hapusServer(); } catch (e) { opsi.pesan(e instanceof Error ? e.message : String(e)); }
  if (ok) return;
  const kini = daftar();
  if (!kini.some(x => x.id === id)) { kini.push(o); opsi.simpan(); }
}
