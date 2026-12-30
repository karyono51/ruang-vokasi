// Tahap D: data layar Absensi (tanggal, daftar Isi absen, saringan, potongan menu). Dipakai lewat PklInti.layarAbsensi.
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export const STATUS: Record<string, [string, string]> = { H: ['Hadir', 'ok'], S: ['Sakit', 'warn'], I: ['Izin', 'plain'], A: ['Alpa', 'bad'] };
export const daftarStatus = () => Object.entries(STATUS).map(([k, [label, nada]]) => ({ k, label, nada }));
const SARING: [string, string][] = [['all', 'Semua'], ['B', 'Belum'], ['H', 'Hadir'], ['S', 'Sakit'], ['I', 'Izin'], ['A', 'Alpa']];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const dua = (n: number) => String(n).padStart(2, '0');

export function urai(t: unknown): Date | null {
  const p = String(t).split('-');
  if (p.length !== 3) return null;
  const d = new Date(+p[0]!, +p[1]! - 1, +p[2]!);
  return isNaN(d.getTime()) ? null : d;
}
const ymd = (d: Date) => `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
export const jam = (t: number) => { const d = new Date(t); return `${dua(d.getHours())}.${dua(d.getMinutes())}`; };
export function tglIndo(t: unknown): string {
  const p = String(t).split('-');
  return p.length === 3 ? `${+p[2]!} ${BULAN[+p[1]! - 1]} ${p[0]}` : String(t);
}
export function hariIndo(t: unknown, hariIni: string): string {
  const d = urai(t);
  return d ? `${HARI[d.getDay()]}, ${tglIndo(t)}${t === hariIni ? ' · hari ini' : ''}` : String(t || '');
}
export function geser(t: string, n: number): string {
  const d = urai(t);
  return d ? ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)) : t;
}
export const nadaStatus = (k: string) => (k === 'H' ? 'ok' : k === 'S' ? 'warn' : k === 'I' ? 'info' : k === 'A' ? 'bad' : 'none');
export const saringSah = (f: string) => (SARING.some((x) => x[0] === f) ? f : 'all');

export type Orang = { id: string; nama: string; username?: unknown };
export function barisIsi(L: Orang[], R: D, f: string, pkl: (u: Orang) => boolean, username: (u: Orang) => unknown) {
  return L.map((u, i) => ({ u, no: i + 1, x: R[u.id] }))
    .filter(({ u, x }) => f === 'all' || (f === 'B' ? !(x && STATUS[x.s]) && !pkl(u) : !!x && x.s === f))
    .map(({ u, no, x }) => {
      const st: string = x ? x.s : '';
      const info = String(username(u))
        + (x ? (x.m === 'f' ? ` · selfie ${x.jam}${x.tl ? ' · terlambat' : ''}` : ` · ${jam(x.t)}${x.m === 's' ? ' · scan' : ''}${x.oleh ? ' · oleh ' + x.oleh : ''}`) : '')
        + (x && x.c ? ' · ' + x.c : '') + (!x && pkl(u) ? ' · sedang PKL' : '');
      return { id: String(u.id), no, nama: String(u.nama), info, st: st || '', nada: nadaStatus(st) };
    });
}
export const chipSaring = (hitung: D, n: number, f: string) => SARING.map(([k, label]) => ({
  k, jml: k === 'all' ? n : hitung[k], label, nada: k === 'all' ? '' : nadaStatus(k === 'B' ? '' : k), aktif: f === k,
}));
/** Siswa yang belum punya status; yang sedang PKL tidak ditagih. */
export const belumDiisi = <U extends { id: string }>(L: U[], R: D, pkl: (id: string) => boolean): U[] => L.filter((u) => !R[u.id] && !pkl(u.id));

const baris = (act: string, v: string, ikon: string, judul: string, ket: string, chev: string, extra = '') =>
  `<button type="button" class="srow" data-act="${act}" data-v="${v}"${extra}><span class="ico">${ikon}</span><span class="st"><b>${judul}</b><small>${ket}</small></span>${chev}</button>`;
export const menuAbsensi = (ikon: string, chev: string, aktif: boolean) =>
  baris('menu', 'absensi', ikon, 'Absensi', 'Scan barcode, kehadiran dan praktik', chev, aktif ? ' aria-current="page"' : '');
export const menuBarcode = (ikon: string, chev: string) =>
  baris('abme', 'barcode', ikon, 'Barcode saya', 'Kartu absensi kehadiran dan praktik', chev);
export const kartuBeranda = () =>
  '<div class="card"><div class="row sb"><div class="grow"><b>Barcode absensi saya</b><div class="note">Tunjukkan ke guru untuk absensi kehadiran dan praktik.</div></div><button type="button" class="btn small primary" data-act="abme">Tampilkan</button></div></div>';
/** Sisipkan tombol barcode di depan tombol Ubah tiap akun siswa. */
export const sisipTombolAkun = (html: string, tombol: (id: string) => string) =>
  html.replace(/<button type="button" class="btn small" data-act="akunedit" data-v="([^"]+)">/g, (m, id: string) => tombol(id) + m);
