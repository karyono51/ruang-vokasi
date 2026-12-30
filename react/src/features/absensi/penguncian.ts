/* eslint-disable @typescript-eslint/no-explicit-any -- global aplikasi lama (JavaScript) dan dokumen mentah belum bertipe */
/* Penguncian absen: sesi absen (observasi, tipe absen) disimpan dan dihapus lewat fungsi akun-admin ke koleksi absen_kelas,
   yang memeriksa hak isi di server. Bacaan menggabungkan observasi (data lama) dan absen_kelas. */

// Global aplikasi lama (JavaScript); bentuknya milik inti aplikasi.
declare const Cloud: any, CFG: any, Appwrite: any, S: any, toast: any;
type D = Record<string, any>;

/* isian lewat cara lama (observasi) yang dibuat mulai 11 Januari 2027 00.00 WIB diabaikan */
const BATAS = Date.parse('2027-01-10T17:00:00Z');
export const sah = (d: D) => !(d.tipe === 'absen' && Date.parse(d.$createdAt) >= BATAS);
export const kosong = (p: string) => { try { return !Object.keys(JSON.parse(p).rows || {}).length; } catch { return false; } };

const tandaiHapus = () => { try { localStorage.setItem('tbsm-hapus-ts', String(Date.now())); } catch { /* penyimpanan penuh */ } };

async function fungsi(isi: D): Promise<D> {
  const cl = (Cloud.acc && Cloud.acc.client) || new Appwrite.Client().setEndpoint(CFG.APPWRITE_ENDPOINT).setProject(CFG.APPWRITE_PROJECT);
  const ex = await new Appwrite.Functions(cl).createExecution(CFG.FN_AKUN || 'akun-admin', JSON.stringify(isi), false, '/', 'POST', { 'content-type': 'application/json' });
  let j: D = {};
  try { j = JSON.parse(ex.responseBody || '{}'); } catch { /* balasan bukan JSON */ }
  if (j.ok) return j;
  throw Object.assign(new Error(j.error || 'Server belum bisa menyimpan absen. Akan dicoba lagi.'), { code: ex.responseStatusCode || 500 });
}

export function pasangPenguncian(): void {
  if (typeof Cloud === 'undefined' || !Cloud.on) return;
  const bungkusDb = () => {
    const db = Cloud.db;
    if (!db || db._kunciAbsen) return;
    db._kunciAbsen = 1;
    const hapusLama = db.deleteDocument;
    for (const m of ['createDocument', 'updateDocument']) {
      const asli = db[m];
      db[m] = async (...a: unknown[]) => {
        const [d, col, id, data] = a as [string, string, string, D | undefined];
        if (col !== 'observasi' || !data || data.tipe !== 'absen') return asli.apply(db, a);
        if (kosong(data.payload)) {
          /* semua status dikosongkan: sesinya dihapus di kedua koleksi */
          await fungsi({ action: 'absenHapus', id });
          try { await hapusLama.call(db, d, col, id); } catch (e) { if (!e || (e as D).type !== 'document_not_found') throw e; }
        } else await fungsi({ action: 'absenSimpan', id, data });
        Cloud.lcBersih();
        return { $id: id };
      };
    }
  };
  const init = Cloud.init;
  Cloud.init = function (this: unknown, ...a: unknown[]) { const r = init.apply(this, a); bungkusDb(); return r; };
  bungkusDb();

  async function hak(extra?: string[]): Promise<D[]> {
    let sejak = '', lanjut: unknown = null, out: D[] = [];
    for (const q of extra || []) {
      try { const o = JSON.parse(q); if (o.method === 'greaterThan' && o.attribute === '$updatedAt') sejak = o.values[0]; } catch { /* bukan kueri */ }
    }
    try {
      do { const j = await fungsi({ action: 'absenBaca', sejak, lanjut }); out = out.concat(j.docs || []); lanjut = j.lanjut; } while (lanjut);
    } catch (e) { console.warn('Absen belum terbaca lewat server:', e); tandaiHapus(); }
    return out;
  }
  const daftar = Cloud.list;
  Cloud.list = async function (this: unknown, col: string, extra?: string[]) {
    if (col !== 'observasi') return daftar.call(this, col, extra);
    const h: D[][] = await Promise.all([
      daftar.call(this, col, extra),
      daftar.call(this, 'absen_kelas', extra).catch((e: D) => { if (e && e.type === 'collection_not_found') return []; throw e; }),
      hak(extra),
    ]);
    const peta = new Map<string, D>();
    for (const d of h[0]!.filter(sah).concat(h[1]!, h[2]!)) peta.set(d.$id, d);
    return Array.from(peta.values());
  };

  const buang = Cloud.remove;
  Cloud.remove = async function (this: unknown, col: string, id: string) {
    if (col !== 'observasi' || !(S.observasi || []).some((r: D) => r.id === id && r.tipe === 'absen')) return buang.call(this, col, id);
    try { await fungsi({ action: 'absenHapus', id }); } catch (e) { toast('Gagal menghapus di server: ' + (e as Error).message); return false; }
    const ok = await buang.call(this, col, id);
    if (ok) tandaiHapus();
    return ok;
  };
}
