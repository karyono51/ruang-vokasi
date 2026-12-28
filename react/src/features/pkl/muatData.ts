/* Muat dan salinan perangkat data PKL. Padanan pkLoad, pkSaveLocal, pkLoadLocal, dan pkPeriksa di js/pkl.js; database dan penyimpanan disuntik. */
import { bolehInkremental, gabung, sejakTenang, tandaBaru, waktuTanda } from './muat';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Data = any;

/** Salinan untuk HP: data foto yang sudah terkirim tidak ikut disimpan (hemat ruang). */
export function salinan(D: Data, cloud: unknown): string {
  const out: Data = {};
  Object.keys(D).forEach((k) => {
    out[k] = D[k].map((o: Data) => {
      if (cloud && o.r && !o.d && typeof o.foto === 'string' && o.foto.indexOf('data:') === 0) {
        const c = { ...o };
        delete c.foto; c.fotoAda = 1;
        return c;
      }
      return o;
    });
  });
  return JSON.stringify(out);
}

export function pulihkan(D: Data, teks: string | null) {
  const j = JSON.parse(teks || 'null');
  if (j) Object.keys(D).forEach((k) => { if (Array.isArray(j[k])) D[k] = j[k]; });
}

export type Alat = {
  PK: Data; saya(): string | undefined; cloud(): unknown; siap(): unknown; lokal(): void; kuras(): Promise<unknown>; staf(): boolean;
  inc(): Data; tulisInc(o: Data): void; hapusInc(): void; db: unknown; penuh: number; koleksi: Record<string, string>; semua: string[];
  kueri(staf: boolean, saya: string, sejak: Data): [string, unknown][]; daftar(col: string, q: unknown): Promise<Data[]>; urai(d: Data): Data;
  periksa(rows: Data): void; simpan(): void; selesai(): void;
};

export async function muat(A: Alat) {
  const PK = A.PK;
  if (PK.loading || !A.saya()) return;
  PK.loading = true; PK.err = [];
  try {
    if (!PK.loaded) A.lokal();
    if (A.siap()) {
      await A.kuras();
      const me = A.saya() as string, staf = A.staf();
      /* staf: setelah pembacaan penuh, tiap muat hanya dokumen yang berubah ($updatedAt) yang dibaca; penuh lagi tiap A.penuh (dokumen yang dihapus di perangkat lain ikut hilang) */
      const inc = staf ? A.inc() : null, incOn = bolehInkremental(inc, me, A.db, Date.now(), A.penuh, PK.D);
      /* muat akun bukan staf mengganti salinan bersama dengan data miliknya saja: staf berikutnya di HP ini harus muat penuh */
      if (!staf) A.hapusInc();
      const jobs = A.kueri(staf, me, incOn ? sejakTenang(inc) : null);
      const rows: Data = {}, ok: Record<string, boolean> = {}, mx: Record<string, string> = {};
      await Promise.all(jobs.map(async ([col, q]) => {
        try {
          (await A.daftar(col, q)).forEach((d) => {
            const o = A.urai(d);
            if (d.$updatedAt && (!mx[col] || d.$updatedAt > mx[col]!)) mx[col] = d.$updatedAt;
            if (PK.D[o.jenis] && A.koleksi[o.jenis] === col) (rows[o.jenis] = rows[o.jenis] || []).push(o);
          });
          ok[col] = ok[col] !== false;
        } catch (e) { ok[col] = false; PK.err.push(col + ': ' + ((e as Data)?.message || e)); }
      }));
      Object.keys(PK.D).forEach((k) => {
        if (ok[A.koleksi[k]!] !== true) return;
        /* siswa: absen kelas dimuat oleh absen-selfie.js (hanya hari ini); jangan dikosongkan di sini */
        if (!staf && (k === 'absenkelas' || k === 'selfiekelas')) return;
        PK.D[k] = gabung(PK.D[k], rows[k] || [], incOn && staf);
      });
      A.periksa(rows);
      if (staf && ['pkl', 'pkl_tugas', 'pkl_catat', 'pkl_nilai'].every((c) => ok[c] === true)) {
        const s = tandaBaru(incOn ? inc.s : {}, mx, A.semua, new Date().toISOString());
        const kini = Date.now();
        A.tulisInc({ u: me, db: A.db, s, a: waktuTanda(incOn ? inc : null, s, mx, kini), t: kini, full: incOn ? inc.full : Date.now(), pt: PK.D.tugas.length + PK.D.tempat.length });
      }
      A.simpan();
    } else if (A.cloud()) PK.err.push('Offline: memakai salinan terakhir di perangkat.');
  } finally { PK.loading = false; PK.loaded = true; A.selesai(); }
}
