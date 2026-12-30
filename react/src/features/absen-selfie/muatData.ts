// Penggabungan dan pemuatan data absen selfie (tahap B). Server, penyimpanan, dan DOM disuntik dari
// js/absen-selfie.js. Dipakai lewat PklInti.muatData.
import { gabungHari } from './guru';
import { uraiTautan } from './muat';

type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const idnya = (L: D[]) => new Set(L.map((x) => x.id));

/** Data server ditaruh di depan. Salinan HP dipertahankan bila belum terkirim atau dibuat sejak pembacaan dimulai. */
export function gabung(baru: D[], lokal: D[], t0?: number): D[] {
  const ada = idnya(baru);
  return baru.concat(lokal.filter((x) => (!x.r || x.d || (t0 && (x.ts || 0) >= t0 - 5000)) && !ada.has(x.id)));
}
export function tambah(baru: D[], lokal: D[]): D[] {
  const ada = idnya(baru);
  return baru.concat(lokal.filter((x) => !ada.has(x.id)));
}
export function gabungKoreksi(baru: D[], lokal: D[], sid: string, tgl: string, t0: number): D[] {
  const ada = idnya(baru);
  return baru.concat(lokal.filter((x) => !ada.has(x.id) && (x.sid !== sid || x.tanggal !== tgl || !x.r || x.d || (x.ts || 0) >= t0 - 5000)));
}

/** Hemat kuota: siswa memuat ulang hanya bila tanggal berganti atau jedanya sudah lewat. */
export const perluMuat = (st: { hari?: string; t?: number }, hariIni: string, kini: number, jeda: number) =>
  st.hari !== hariIni || kini - (st.t || 0) >= jeda;

export async function muatHari(t: string, st: { hariErr?: string; hariN?: unknown }, o: {
  baca: () => Promise<D[]>; akun: string; lokal: () => D[]; pasang: (L: D[]) => void;
}) {
  try {
    const rows = await o.baca();
    o.pasang(gabungHari(o.lokal() as never, rows as never, t) as D[]);
    st.hariErr = '';
    const jumlah = (tipe: string) => rows.filter((x) => x.tipe === tipe).length;
    st.hariN = { t, at: Date.now(), u: o.akun, n: rows.length, m: jumlah('masuk'), p: jumlah('pulang') };
  } catch (e) {
    st.hariN = null;
    st.hariErr = `Catatan tanggal ${t} gagal dibaca dari server: ${String((e as Error)?.message || e)}`;
  }
}

export function catatSegar(st: { segarMsg?: string; segarT?: number }, galat: string[]) {
  if (!galat.length) { st.segarMsg = ''; st.segarT = Date.now(); return; }
  st.segarMsg = galat.some((m) => /^Offline/.test(m))
    ? 'Offline: menampilkan data terakhir di perangkat.' : 'Sebagian data gagal dimuat; yang tampil bisa belum terbaru.';
}

export async function muatTautan(st: { tautan?: D[]; tautanMuat?: unknown; tautanT?: number; tautanU?: string; msg?: string; mode?: string }, o: {
  baca: () => Promise<D[]>; akun: () => string; gambar: () => void;
}) {
  try {
    st.tautan = uraiTautan(await o.baca());
    st.tautanMuat = 1; st.tautanT = Date.now(); st.tautanU = o.akun();
    if (st.mode === 'staf') o.gambar();
  } catch (e) {
    st.tautan = [];
    st.msg = 'Daftar link belum bisa dimuat: ' + String((e as Error)?.message || e);
  }
}

type Gambar = { getAttribute(n: string): string | null; setAttribute(n: string, v: string): void };
/** Isi foto yang sudah tiba tanpa menggambar ulang layar. Hasil = jumlah foto yang masih ditunggu. */
export function isiFoto(daftar: ArrayLike<Gambar>, cari: (id: string) => unknown, sumber: (a: unknown) => unknown) {
  let tunggu = 0;
  Array.from(daftar).forEach((im) => {
    if (im.getAttribute('src')) return;
    const a = cari(im.getAttribute('data-aksimg') || '');
    if (!a) return;
    const s = sumber(a);
    if (s) im.setAttribute('src', String(s)); else tunggu++;
  });
  return tunggu;
}
