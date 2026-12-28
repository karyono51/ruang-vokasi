// Aturan menu Absensi: siapa melihat rombel mana, hitungan hari itu, dan rekap per siswa. Tanpa data global.
export type Rombel = { key: string; wali?: string; ids?: string[] };
export type Baris = { s: string; m?: string };
export type Sesi = { r: { tanggal: string }; rows: Record<string, Baris> };

/** Selain admin, Hubin, dan siswa, absen kelas mengikuti wali kelas. */
export const ikutWali = (peran: string) => !!peran && !['admin', 'hubin', 'siswa'].includes(peran);

/** `j`: 'h' Kehadiran, 'p' Praktik. Hubin hanya Kehadiran pada rombel yang punya siswa PKL. */
export function rombelBoleh<T extends Rombel>(daftar: T[], peran: string, saya: string, j: string, pkl: (sid: string) => boolean): T[] {
  if (peran === 'hubin') return j === 'p' ? [] : daftar.filter((o) => !o.ids || o.ids.some(pkl));
  if (!ikutWali(peran) || j === 'p') return daftar;
  return daftar.filter((o) => !!o.wali && o.wali === saya);
}

const kosong = () => ({ H: 0, S: 0, I: 0, A: 0 });
type Status = keyof ReturnType<typeof kosong>;
const sah = (s?: string): s is Status => s === 'H' || s === 'S' || s === 'I' || s === 'A';

/** B = belum diisi, P = sedang PKL dan tidak ditagih. */
export function hitungSesi(baris: Record<string, Baris>, ids: string[], ditandai: (sid: string) => boolean) {
  const c = { ...kosong(), B: 0, P: 0 };
  for (const id of ids) {
    const s = baris[id]?.s;
    if (sah(s)) c[s]++;
    else if (ditandai(id)) c.P++;
    else c.B++;
  }
  return c;
}

/** `dihitung(tanggal)`: apakah hari tanpa status ikut pembagi persen. */
export function rekapSiswa(sid: string, sesi: Sesi[], dihitung: (tanggal: string) => boolean) {
  const c = kosong(), dari = { s: 0, m: 0, f: 0 };
  let tot = 0;
  for (const h of sesi) {
    const x = h.rows[sid];
    if (x || dihitung(h.r.tanggal)) tot++;
    if (x && sah(x.s)) {
      c[x.s]++;
      dari[x.m === 's' ? 's' : x.m === 'f' ? 'f' : 'm']++;
    }
  }
  return { c, dari, tot, pkl: sesi.length - tot, pct: tot ? Math.round((c.H * 100) / tot) : 0 };
}
