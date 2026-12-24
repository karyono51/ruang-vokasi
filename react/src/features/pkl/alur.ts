/** Penggerak antrean PKL: simpan di HP, unggah foto, kirim, dan tangani bentrok. */
import { sekali, idAbsenTetap } from './antrean';
import { pertahankanCatatan } from './jurnal';

type Cat = { id?: string; r?: number; d?: number; ts?: number; pm?: string; sekolah?: unknown; dup?: number; err?: string; [k: string]: unknown };
export type Alur = {
  aktif: () => unknown; siap: () => boolean; data: () => Record<string, Cat[]>; koleksi: Record<string, string>; staf: () => boolean;
  foto: (o: Cat) => Promise<unknown>; ambil: (col: string, id: string) => unknown; urai: (d: unknown) => unknown; kemas: (k: string, o: Cat) => unknown;
  timpa: (col: string, id: string, data: unknown) => unknown; baru: (col: string, id: string, data: unknown) => unknown; ubah: (col: string, id: string, data: unknown) => unknown;
  simpan: () => void; bukanMilik: (o: Cat) => boolean; saya: () => unknown; sekolah: () => string; remote: (k: string, o: Cat) => Promise<boolean>;
};

export async function kirim(a: Alur, k: string, o: Cat): Promise<boolean> {
  const col = a.koleksi[k]!;
  try {
    if (k === 'absen' || k === 'jurnal' || k === 'absenkelas') await a.foto(o);
    // jurnal siswa dari salinan lama: catatan guru di server dipertahankan
    if (k === 'jurnal' && o.r && !a.staf()) pertahankanCatatan(o as never, a.urai(await a.ambil(col, o.id!)) as never);
    const data = a.kemas(k, o);
    if (!o.r) {
      try { await a.baru(col, o.id!, data); }
      catch (e) {
        if (!e || (e as { code?: number }).code !== 409) throw e;
        // ID absen tetap: 409 berarti sudah tercatat; server dipertahankan, salinan HP dibuang
        if (idAbsenTetap(k, o.id!)) {
          o.dup = 1;
          const L = a.data()[k]!, i = L.indexOf(o);
          if (i > -1) L.splice(i, 1);
          a.simpan();
          return true;
        }
        await a.timpa(col, o.id!, data);
      }
      o.r = 1;
    } else await a.ubah(col, o.id!, data);
    o.d = 0; delete o.err; a.simpan();
    return true;
  } catch (e) {
    o.err = (e as Error | null)?.message || 'gagal'; a.simpan();
    return false;
  }
}

export function remote(a: Alur, k: string, o: Cat): Promise<boolean> {
  if (!a.siap()) return Promise.resolve(true);
  return sekali(k, o as never, () => kirim(a, k, o));
}

export async function kuras(a: Alur): Promise<void> {
  const D = a.data();
  for (const k in D) for (const o of D[k]!.slice()) {
    if (a.bukanMilik(o)) continue;
    if (!o.r || o.d) await a.remote(k, o);
  }
}

export function taruh(a: Alur, k: string, o: Cat): Promise<boolean> {
  o.ts = Date.now(); o.sekolah = o.sekolah || a.sekolah() || ''; o.d = 1;
  // pm: akun lain di HP yang sama tidak boleh mengirim catatan baru ini
  if (!o.r && !o.pm && a.saya()) o.pm = String(a.saya());
  const L = a.data()[k]!, i = L.findIndex((x) => x.id === o.id!);
  if (i < 0) L.push(o); else L[i] = o;
  a.simpan();
  if (!a.aktif()) { o.r = 1; o.d = 0; a.simpan(); return Promise.resolve(true); }
  return a.remote(k, o);
}
