/** Susunan data isian formulir PKL dan nilai awal formulir baru. */
type Opsi = { v: unknown; ket?: string };
export type Isian = { k: string; l: string; t: string; r?: unknown; ph?: string; o?: unknown; fb?: string; jd?: string; cari?: unknown };
type Alat = { norm: (l: unknown) => Opsi[]; datar: (l: Opsi[]) => Opsi[]; opsi: (v: string, l: string, ket: string) => Opsi };

export function susunKolom(a: Alat, fl: Isian, val: unknown, f: object) {
  const v = val == null ? '' : String(val);
  const x = { t: fl.t, k: fl.k, l: fl.l + (fl.r ? ' *' : ''), cur: v, ph: fl.ph };
  if (fl.t !== 'select') return x;
  let L = a.norm(typeof fl.o === 'function' ? (fl.o as (f: object) => unknown)(f) : fl.o);
  if (v && !a.datar(L).some((o) => String(o.v) === v)) L = L.concat([a.opsi(v, fl.fb || '(data tidak ditemukan)', 'Pilih ulang')]);
  const sel = a.datar(L).find((o) => String(o.v) === v);
  return { ...x, opsi: L, ket: sel?.ket || '', judul: fl.jd || fl.l, cari: !!fl.cari };
}

type Konteks = { hariIni: string; guruSendiri: string; tanggalDipilih?: string; pesanUntuk?: string };
export function nilaiAwal(k: string, c: Konteks): Record<string, unknown> {
  const t = c.hariIni;
  if (c.guruSendiri && k === 'kunjungan') return { tanggal: t, mode: 'luring', guruId: c.guruSendiri };
  if (k === 'tempat') return { negeri: 'dalam', radius: 200 };
  if (k === 'tugas') return { status: 'aktif', mulai: t };
  if (k === 'koreksi') return { tanggal: c.tanggalDipilih || t, tipe: 'masuk' };
  if (k === 'info') return { untuk: c.pesanUntuk || 'semua', prioritas: 'biasa' };
  if (k === 'jurnal' || k === 'kunjungan') return { tanggal: t, mode: 'luring' };
  return {};
}
