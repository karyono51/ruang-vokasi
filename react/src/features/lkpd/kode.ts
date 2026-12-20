// Inti kode LKPD berbasis prodi dan CP: LKPD-<PRODI>-<CP>-<NN> (padanan js/lkpd-kode.js).
// Fungsi murni: data (peta alias, modul, nama prodi dan CP) diberikan lewat `Konteks`, tidak dibaca dari global.
// Dibuktikan sama dengan JavaScript lama oleh tools/uji-lkpd-inti.mjs. Tanpa impor supaya bisa dibaca langsung oleh Node dan Vitest.
// Tingkat (X, XI, XII) bukan bagian kode; kode lama (LKPD-X-06, ...) dikenali lewat peta alias dan isian alias pada modul.

export type ModulKode = { id?: unknown; alias?: unknown };
export type Konteks = {
  /** AKD_LKPD_ALIAS: kode lama -> kode baru. */
  alias?: Readonly<Record<string, string>> | null;
  /** LKPD_DEFAULT_MODULES: modul bawaan (boleh punya `alias`). */
  modulBawaan?: readonly ModulKode[] | null;
  /** LKPD_MODULES: semua modul yang sedang berlaku (bawaan dan terkelola). */
  modul?: readonly ModulKode[] | null;
  /** AKD_LKPD_PRODI: kode prodi -> nama. */
  prodi?: Readonly<Record<string, string>> | null;
  /** AKD_LKPD_CP: kode prodi -> (kode CP -> nama). */
  cp?: Readonly<Record<string, Readonly<Record<string, string>>>> | null;
};
export type KodeUrai = { prodi: string; cp: string; nn: string };

export const POLA_KODE = /^LKPD-([A-Z]{3})-([A-Z0-9]{2,4})-(\d{2})$/;
const PRODI_BAWAAN: Readonly<Record<string, string>> = { DDO: 'DDO', TSM: 'TSM', TKR: 'TKR' };
const punya = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

export function kodeUrai(id: unknown): KodeUrai | null {
  const m = POLA_KODE.exec(String(id || ''));
  return m ? { prodi: m[1], cp: m[2], nn: m[3] } : null;
}

/** Kode lama atau baru -> kode baru; id yang tidak dikenal dikembalikan apa adanya. */
export function kodeBaru(k: Konteks, id: unknown): string {
  const s = String(id == null ? '' : id);
  if (!s) return s;
  const a = k.alias || {};
  if (punya(a, s)) return a[s];
  const daftar = k.modulBawaan || [];
  for (const m of daftar) if (Array.isArray(m.alias) && m.alias.indexOf(s) > -1) return String(m.id);
  return s;
}

/** Kode baru -> kode lama (bila ada), kosong bila tidak ada. */
export function kodeLama(k: Konteks, id: unknown): string {
  const baru = kodeBaru(k, id);
  const a = k.alias || {};
  for (const kunci in a) if (punya(a, kunci) && a[kunci] === baru) return kunci;
  for (const m of k.modulBawaan || []) if (m.id === baru && Array.isArray(m.alias) && m.alias.length) return String(m.alias[0]);
  return '';
}

export const kodeSama = (k: Konteks, a: unknown, b: unknown): boolean => kodeBaru(k, a) === kodeBaru(k, b);

export function namaProdi(k: Konteks, p: string): string {
  const P = k.prodi || {};
  return P[p] || p || '';
}

export function daftarProdi(k: Konteks): [string, string][] {
  const P = k.prodi || PRODI_BAWAAN;
  return Object.keys(P).map((kunci) => [kunci, P[kunci]]);
}

export function namaCp(k: Konteks, p: string, c: string): string {
  const C = k.cp || {};
  return (C[p] && C[p][c]) || c || '';
}

export function daftarCp(k: Konteks, p: string): [string, string][] {
  const o = (k.cp || {})[p] || {};
  return Object.keys(o).map((kunci) => [kunci, o[kunci]]);
}

/** Kode berikutnya dalam satu prodi dan CP, dari peta alias dan modul yang ada. */
export function kodeBerikut(k: Konteks, prodi: string, cp: string): string {
  let n = 0;
  const pre = 'LKPD-' + prodi + '-' + cp + '-';
  const lihat = (id: unknown): void => {
    const s = String(id || '');
    if (s.indexOf(pre) === 0) {
      const v = parseInt(s.slice(pre.length), 10);
      if (v > n) n = v;
    }
  };
  const a = k.alias || {};
  Object.keys(a).forEach((kunci) => lihat(a[kunci]));
  (k.modul || []).forEach((m) => lihat(m.id));
  return pre + (n + 1 < 10 ? '0' : '') + (n + 1);
}

export type Rekaman = { id?: unknown; moduleId?: unknown };
export type Penyimpanan = { lkpd?: (Rekaman | null)[]; lkpdBukti?: (Rekaman | null)[]; lkpdModules?: (Rekaman | null)[] };

/** Data lama yang masih memuat kode lama dibaca sebagai kode baru. Mengubah daftar di tempat (seperti kode lama); mengembalikan jumlah id yang diganti. */
export function normalisasiKode(k: Konteks, s: Penyimpanan): number {
  let ganti = 0;
  for (const nama of ['lkpd', 'lkpdBukti', 'lkpdModules'] as const) {
    for (const x of s[nama] || []) {
      if (!x) continue;
      if (x.moduleId) {
        const b = kodeBaru(k, x.moduleId);
        if (b !== x.moduleId) { x.moduleId = b; ganti++; }
      }
      if (nama === 'lkpdModules' && x.id) {
        const c = kodeBaru(k, x.id);
        if (c !== x.id) { x.id = c; ganti++; }
      }
    }
  }
  return ganti;
}
