// Pemuatan data absen selfie: apa yang dibaca dari server, seberapa sering, dan keterangan penyegaran.
// Pembaca server dan penggabung salinan HP disuntik dari luar.
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Saring = Record<string, string[]>;
export type Daftar = (koleksi: string, saring: Saring) => Promise<D[]>;

/** Jam padat selfie (masuk 06.30-07.00, pulang 14.00-14.30): muat ulang tiap 2 menit; di luar itu tiap 10 menit. */
export const jeda = (jam: string) =>
  [['06:30', '07:00'], ['14:00', '14:30']].some(([a, b]) => jam >= a! && jam <= b!) ? 2 * 60000 : 10 * 60000;

/** Bacaan hemat untuk siswa: pengaturan, absen hari ini, lalu data PKL-nya (boleh gagal tanpa membatalkan yang lain). */
export async function bacaSiswa(o: {
  daftar: Daftar; saya: string; hariIni: () => string; urai: (d: D) => D;
  gabung: (koleksi: string, docs: D[]) => void; tambah: (koleksi: string, docs: D[]) => void;
  gabungKoreksi: (docs: D[]) => void; gabungJurnal: (docs: D[]) => void;
}) {
  const milik = (jenis: string[], hari?: boolean): Saring => ({ sid: [o.saya], jenis, ...(hari ? { tanggal: [o.hariIni()] } : {}) });
  const a = await o.daftar('pkl', { jenis: ['selfiekelas'] });
  const b = await o.daftar('pkl_catat', milik(['absenkelas'], true));
  o.gabung('selfiekelas', a); o.gabung('absenkelas', b.filter((d) => d.jenis === 'absenkelas'));
  try {
    const tg = await o.daftar('pkl_tugas', milik(['tugas']));
    const tid = [...new Set(tg.map((d) => o.urai(d).tempatId as string).filter(Boolean))];
    const tm = tid.length ? await o.daftar('pkl', { $id: tid }) : [];
    const ap = await o.daftar('pkl_catat', milik(['absen', 'jurnal', 'koreksi'], true));
    const jenis = (j: string) => ap.filter((d) => d.jenis === j);
    o.gabung('tugas', tg); o.tambah('tempat', tm); o.gabungKoreksi(jenis('koreksi')); o.gabung('absen', jenis('absen')); o.gabungJurnal(jenis('jurnal'));
  } catch { /* data PKL menyusul pada pemuatan berikutnya */ }
}

export function uraiTautan(docs: D[]): D[] {
  return docs.map((d) => {
    let p: D = {};
    try { p = JSON.parse(d.payload || '{}'); } catch { /* isi rusak: tetap tampil tanpa rincian */ }
    p.id = d.$id; p.ts = d.ts;
    return p;
  });
}

export function infoSegar(o: {
  sibuk: unknown; galatHari?: string; pesan?: string; t?: number;
  hari?: { n: number; t: string; m: number; p: number } | null; jam: (t: number) => string;
}): string {
  if (o.sibuk) return 'Memuat data terbaru…';
  if (o.galatHari && !o.pesan) return o.galatHari;
  if (o.pesan) return o.pesan + (o.t ? ' Terakhir berhasil pukul ' + o.jam(o.t) + '.' : '');
  if (!o.t) return 'Memuat data…';
  const h = o.hari;
  return 'Diperbarui pukul ' + o.jam(o.t) + (h ? ' · server mengembalikan ' + h.n + ' catatan tanggal ' + h.t + ' (' + h.m + ' masuk, ' + h.p + ' pulang)' : '') + '. Ketuk Segarkan untuk data terbaru.';
}

/** Jurnal hari ini dari server: catatan HP yang belum terkirim atau baru saja dibuat tetap dipertahankan. */
export function gabungJurnal(docs: D[], lokal: D[], sid: string, tgl: string, t0: number): D[] {
  const tunda = new Set(lokal.filter((x) => !x.r || x.d).map((x) => x.id));
  const baru = docs.filter((x) => !tunda.has(x.id)), ada = new Set(baru.map((x) => x.id));
  return baru.concat(lokal.filter((x) => !ada.has(x.id) && (x.sid !== sid || x.tanggal !== tgl || !x.r || x.d || (x.ts || 0) >= t0 - 5000)));
}

/** Catatan yang masih ada di Appwrite atau HP diutamakan di atas salinan arsip Drive. */
export function tambahArsip<T extends { id: string }>(daftar: T[], arsip: T[]): T[] {
  const ada = new Set(daftar.map((x) => x.id));
  return daftar.concat(arsip.filter((x) => !ada.has(x.id)));
}

export type WadahArsip = { st: number; L: D[]; pesan: string; p?: Promise<boolean> };
/** Baca arsip Drive bertahap ke wadah X. `masihSama` mencegah hasil akun lama menggambar ulang layar. */
export function muatArsip(X: WadahArsip, o: {
  panggil: (mulai: number) => Promise<{ dokumen: D[]; lanjut?: number | null }>; urai: (d: D) => D;
  masihSama: () => boolean; gambar: () => void;
}, paksa?: boolean): Promise<boolean> {
  if (paksa) X.st = 0;
  if (X.st === 1 || X.st === 2) return X.p || Promise.resolve(true);
  const hasil: D[] = [];
  X.st = 1; X.pesan = '';
  const ambil = async (mulai: number): Promise<void> => {
    const r = await o.panggil(mulai);
    for (const d of r.dokumen) { const x = o.urai(d); x.arsip = true; hasil.push(x); }
    if (r.lanjut != null) await ambil(r.lanjut);
  };
  X.p = ambil(0).then(() => {
    if (o.masihSama()) { X.L = hasil; X.st = 2; X.pesan = ''; o.gambar(); }
    return true;
  }).catch((e: Error) => {
    if (o.masihSama()) { X.st = 3; X.pesan = e.message; o.gambar(); }
    return false;
  });
  return X.p;
}

/** Tombol Segarkan di layar guru. Ditahan 10 detik agar tidak membebani server. */
export async function segarkan(st: { segarBusy?: unknown; segarT?: number; tgl?: string }, o: {
  sedangMuat: boolean; hariIni: string; muatSemua: () => Promise<unknown>; catatGalat: (p: string) => void;
  muatHari: (t: string) => Promise<unknown>; catatSegar: () => void; gambar: () => void; toast: (t: string) => void;
}) {
  if (st.segarBusy) return;
  if (o.sedangMuat) { o.toast('Sedang memuat, tunggu sebentar.'); return; }
  if (st.segarT && Date.now() - st.segarT < 10000) { o.toast('Baru saja diperbarui.'); return; }
  st.segarBusy = 1; o.gambar();
  try { await o.muatSemua(); } catch (e) { o.catatGalat(String((e as Error)?.message || e)); }
  await o.muatHari(st.tgl || o.hariIni);
  st.segarBusy = 0; o.catatSegar(); o.gambar();
}

/** Muat penempatan PKL. Staf: sesudah sekali penuh hanya yang berubah dibaca (`inc`). */
export async function muatTugas(o: {
  staf: boolean; akun: string; db: string; lokal: D[]; simpanan: () => string | null; tulisSimpanan: (isi: string) => void;
  inc?: (sebelum: { c: { t: unknown } } | null) => Promise<{ inc: boolean; arr: D[]; st: unknown }>;
  semua: () => Promise<D[]>; gabung: (docs: D[]) => void; pasang: (daftar: D[]) => void; simpanLokal: () => void;
}) {
  if (o.staf && o.inc) {
    let x: { u?: string; db?: string; st?: unknown } | null = null;
    try { x = JSON.parse(o.simpanan() || 'null'); } catch { /* simpanan rusak: baca penuh */ }
    const sah = x && x.u === o.akun && x.db === o.db && o.lokal.length;
    const r = await o.inc(sah ? { c: { t: x!.st } } : null);
    const ada = new Set(r.arr.map((y) => y.id));
    o.pasang(r.inc ? r.arr : r.arr.concat(o.lokal.filter((y) => (!y.r || y.d) && !ada.has(y.id))));
    o.simpanLokal();
    try { o.tulisSimpanan(JSON.stringify({ u: o.akun, db: o.db, st: r.st })); } catch { /* penyimpanan penuh */ }
    return true;
  }
  o.gabung(await o.semua()); o.simpanLokal();
  return true;
}
