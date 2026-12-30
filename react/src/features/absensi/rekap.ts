// Tahap C: rekap bulanan Absensi dan isi sheet Excel. Dipakai lewat PklInti.rekapAbsensi.
import { isi } from './data';
import { satuData, type Selfie, type SesiRekap } from '../absen-selfie/harian';
import { rekapSiswa } from '../absen-selfie/rekap';

type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export const kategori = (j: string) => (j === 'p' ? 'praktik' : 'hadir');

/** Kunci rombel sebuah sesi; dokumen lama (hanya tingkat) = 'k' + kelas. */
export const kunciSesi = (r: D): string => isi(r).rb || 'k' + r.kelas;

export type Saring = { bulan: string; jenis: string; semua: boolean; akun: string; bolehKelas: boolean };
/** Sesi absensi bulan itu yang boleh dilihat akun ini, urut tanggal. */
export function sesiBulan(obs: D[], s: Saring): D[] {
  const kat = kategori(s.jenis);
  return obs.filter((r) => r.tipe === 'absen' && r.kategori === kat && String(r.tanggal).slice(0, 7) === s.bulan
    && (s.semua || r.pengamatId === s.akun || (kat === 'hadir' && s.bolehKelas)) && Object.keys(isi(r).rows).length > 0)
    .sort((a, c) => String(a.tanggal).localeCompare(String(c.tanggal)));
}

/**
 * Kehadiran: manual, scan, dan selfie digabung jadi satu sesi per hari untuk anggota rombel.
 * Praktik: hanya sesi milik rombel itu (dokumen lama tanpa rb = 'k' + kelas).
 */
export function rekapBulan<U extends { id: string }>(a: {
  siswa: U[]; rombel: string; sesi: D[]; jenis: string; selfie: D[]; dihitung: (sid: string, tanggal: string) => boolean;
}) {
  const jadi = (r: D) => ({ r, rows: isi(r).rows });
  let sess: D[];
  if (kategori(a.jenis) === 'hadir') {
    const ang = new Set(a.siswa.map((u) => u.id));
    const t = a.sesi.map(jadi) as unknown as SesiRekap[];
    sess = satuData(t, a.selfie as unknown as Selfie[], (id) => ang.has(id));
  } else {
    sess = a.sesi.filter((r) => kunciSesi(r) === a.rombel).map(jadi);
  }
  const rec = a.siswa.map((u) => ({
    ...rekapSiswa(u.id, sess as Parameters<typeof rekapSiswa>[1], (t) => a.dihitung(u.id, t)), u,
  }));
  return { L: a.siswa, sess, rec };
}

export type Orang = { nis: string; nama: string; kelas: string };
export function barisRekap(rec: D[], jenis: string, orang: (u: D) => Orang,
  sess: D[], tgl: (t: string) => string, pkl: (sid: string, tanggal: string) => boolean): unknown[][] {
  const kepala = ['No', 'NIS', 'Nama Lengkap', 'Kelas', ...sess.map((s) => tgl(s.r.tanggal)), 'Hadir', 'Sakit', 'Izin', 'Alpa',
    jenis === 'h' ? 'Jumlah hari' : 'Jumlah sesi', '% Hadir', 'Dari scan', 'Dari manual', 'Dari selfie'];
  return [kepala, ...rec.map((o, i) => {
    const p = orang(o.u);
    return [i + 1, p.nis, p.nama, p.kelas, ...sess.map((s) => s.rows[o.u.id]?.s || (pkl(o.u.id, s.r.tanggal) ? 'PKL' : '–')), o.c.H, o.c.S, o.c.I, o.c.A, o.tot, o.tot ? o.pct : '', o.dari.s, o.dari.m, o.dari.f];
  })];
}
export function barisHarian(sess: D[], rec: D[], orang: (u: D) => Orang, tgl: (t: string) => string,
  pkl: (sid: string, tanggal: string) => boolean): unknown[][] {
  const kepala = ['No', 'NIS', 'Nama Lengkap', 'Kelas', ...sess.map((s) => `${tgl(s.r.tanggal)} (${String(s.r.guru || '').split(' ')[0]})`)];
  return [kepala, ...rec.map((o, i) => {
    const p = orang(o.u);
    return [i + 1, p.nis, p.nama, p.kelas, ...sess.map((s) => {
      const x = s.rows[o.u.id];
      return x ? x.s + (x.c ? ' - ' + x.c : '') : pkl(o.u.id, s.r.tanggal) ? 'PKL' : '';
    })];
  })];
}
const STATUS: Record<string, string> = { H: 'Hadir', S: 'Sakit', I: 'Izin', A: 'Alpa' };
/** Sheet "Data": satu baris per siswa per hari beserta sumbernya. */
export function barisData(sess: D[], siswa: D[], username: (u: D) => unknown, jam: (t: number) => string): unknown[][] {
  const h: unknown[][] = [['Tanggal', 'Nama', 'NIS/Username', 'Status', 'Sumber', 'Jam', 'Terlambat', 'Pengisi', 'Catatan']];
  sess.forEach((s) => siswa.forEach((u) => {
    const x = s.rows[u.id];
    if (!x || !STATUS[x.s]) return;
    h.push([s.r.tanggal, u.nama, username(u), STATUS[x.s], x.m === 's' ? 'Scan barcode' : x.m === 'f' ? 'Absen selfie' : 'Manual guru',
      x.jam || (x.t ? jam(x.t) : ''), x.tl ? 'Ya' : '', x.oleh != null ? x.oleh : x.m === 'f' ? '' : s.r.guru || '', x.c || '']);
  }));
  return h;
}

/** Kode per siswa per sesi, aturannya sama dengan rekapSiswa. */
export function matriks(sess: D[], rec: D[], nama: (u: D) => string, dihitung: (sid: string, tanggal: string) => boolean) {
  return {
    tanggal: sess.map((s) => String(s.r.tanggal)),
    baris: rec.map((o) => ({
      nama: nama(o.u),
      sel: sess.map((s) => s.rows[o.u.id]?.s || (dihitung(o.u.id, s.r.tanggal) ? '–' : 'P')),
    })),
  };
}
