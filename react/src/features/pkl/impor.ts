// Penguraian baris impor Monitoring, Nilai, dan Kelengkapan PKL. Membaca berkas, pratinjau, dan menyimpan tetap JavaScript.
import { kosong, teks, angka } from './tempatXls';

export type Sel = Record<string, unknown>;
export type Baris = { line: number; r: Sel };
export type Butir = { line: number; baru: boolean; rec: Sel | null | undefined; o: Sel };
export type Hasil = { ok: Butir[]; err: { line: number; msg: string }[]; same: number; contoh: number; kosong: number };
type Cari<K extends string, T> = { err: string } | ({ err?: undefined } & Record<K, T>);
export type Orang = { id: string; nama: string; kelas?: string };
export type Lingkungan = {
  maksTeks: number;
  tgl: (v: unknown) => string | null;
  uid: () => string;
  daftar: (nama: 'kunjungan' | 'tugas' | 'nilai') => Sel[];
  cariSiswa: (r: Sel) => Cari<'u', Orang>;
  cariTempat: (nama: string, kota: string) => Cari<'t', { id: string }>;
  cariGuru: (nama: string) => Cari<'g', Orang>;
  peserta: (u: Orang) => boolean;
  user: (id: unknown) => Orang | null | undefined;
  tugasSiswa: (sid: string) => Sel | null | undefined;
  cekOf: (sid: string) => (Sel & { items?: Sel }) | null | undefined;
  kolomCek: string[];
  labelCek: string[];
};

class Tolak extends Error {}
const tolak = (msg: string): never => { throw new Tolak(msg); };
const contoh = (v: unknown) => /^\(contoh\)/i.test(teks(v));

function sama(ex: Sel, o: Sel, keys: string[], def: Sel = {}) {
  const isi = (v: unknown, k: string) => String(v == null || v === '' ? def[k] ?? '' : v);
  return keys.every((k) => isi(ex[k], k) === isi(o[k], k));
}

type Langkah = (w: Baris) => 'contoh' | 'sama' | Butir;
function urai(rows: Baris[] & { kosong?: number }, langkah: Langkah): Hasil {
  const h: Hasil = { ok: [], err: [], same: 0, contoh: 0, kosong: rows.kosong || 0 };
  for (const w of rows) {
    try {
      const x = langkah(w);
      if (x === 'contoh') h.contoh++;
      else if (x === 'sama') h.same++;
      else h.ok.push(x);
    } catch (e) {
      if (!(e instanceof Tolak)) throw e;
      h.err.push({ line: w.line, msg: e.message });
    }
  }
  h.ok.sort((a, b) => a.line - b.line);
  h.err.sort((a, b) => a.line - b.line);
  return h;
}

function teksPanjang(v: unknown, maks: number, pesan: string) {
  const t = teks(v, 1);
  return t.length > maks ? tolak(`${pesan} (maksimal ${maks} karakter)`) : t;
}

export function kunjungan(rows: Baris[], L: Lingkungan): Hasil {
  const lihat: Record<string, number> = {};
  return urai(rows, ({ r, line }) => {
    if (contoh(r.tempat)) return 'contoh';
    const tgl = L.tgl(r.tanggal);
    if (kosong(r.tanggal)) tolak('Tanggal kosong');
    if (tgl === null) tolak('Tanggal tidak terbaca (tulis yyyy-mm-dd atau dd/mm/yyyy): ' + teks(r.tanggal));
    if (kosong(r.tempat)) tolak('Tempat PKL kosong');
    const tc = L.cariTempat(teks(r.tempat), teks(r.kota));
    if (tc.err !== undefined) return tolak(tc.err);
    const tp = tc.t;
    let gu: Orang | null = null;
    if (!kosong(r.guru)) {
      const gc = L.cariGuru(teks(r.guru));
      if (gc.err !== undefined) return tolak(gc.err);
      gu = gc.g;
    }
    let mode = '';
    if (!kosong(r.mode)) {
      const s = teks(r.mode).toLowerCase();
      mode = /daring|online|telepon|video/.test(s) ? 'daring' : /langsung|kunjung|luring|datang/.test(s) ? 'luring'
        : tolak('Cara harus "Kunjungan langsung" atau "Daring": ' + teks(r.mode));
    }
    const kunci = tgl + '|' + tp.id;
    if (lihat[kunci]) tolak(`Duplikat di dalam berkas (tanggal dan tempat sama dengan baris ${lihat[kunci]})`);
    lihat[kunci] = line;
    const ex = L.daftar('kunjungan').find((k) => k.tanggal === tgl && k.tempatId === tp.id) ?? null;
    const o: Sel = ex ? { ...ex } : { id: L.uid(), mode: 'luring' };
    o.tanggal = tgl;
    o.tempatId = tp.id;
    if (mode) o.mode = mode;
    if (gu) { o.guruId = gu.id; o.guruNama = gu.nama; }
    else if (!ex) {
      const g0 = L.daftar('tugas').find((x) => x.tempatId === tp.id && x.status === 'aktif' && x.guruId);
      const u0 = g0 && L.user(g0.guruId);
      if (u0) { o.guruId = u0.id; o.guruNama = u0.nama; }
    }
    const tm = teks(r.temuan, 1);
    const tl = teks(r.tindak, 1);
    if (tm.length > L.maksTeks || tl.length > L.maksTeks) tolak(`Temuan atau tindak lanjut terlalu panjang (maksimal ${L.maksTeks} karakter)`);
    if (tm) o.temuan = tm;
    if (tl) o.tindak = tl;
    if (ex && sama(ex, o, ['guruId', 'mode', 'temuan', 'tindak'], { mode: 'luring' })) return 'sama';
    return { line, baru: !ex, rec: ex, o };
  });
}

export function nilai(rows: Baris[], L: Lingkungan): Hasil {
  const lihat: Record<string, number> = {};
  return urai(rows, ({ r, line }) => {
    if (contoh(r.nama)) return 'contoh';
    const s = L.cariSiswa(r);
    if (s.err !== undefined) return tolak(s.err);
    const u = s.u;
    if (!L.peserta(u)) tolak(u.nama + ' bukan peserta PKL (kelas XII atau sudah punya penempatan)');
    const p: Sel = {};
    for (const i of [1, 2, 3, 4]) {
      const v = r['tp' + i];
      if (kosong(v)) continue;
      const n = angka(v);
      if (n == null || n < 0 || n > 100) tolak(`TP${i} harus angka 0 sampai 100: ${teks(v)}`);
      else p['tp' + i] = Math.round(n * 100) / 100;
    }
    for (const k of ['catGuru', 'catInstr']) {
      const t = teksPanjang(r[k], L.maksTeks, 'Catatan terlalu panjang');
      if (t) p[k] = t;
    }
    if (lihat[u.id]) tolak(`Duplikat di dalam berkas: ${u.nama} (sama dengan baris ${lihat[u.id]})`);
    lihat[u.id] = line;
    const ex = L.daftar('nilai').find((x) => x.sid === u.id) ?? null;
    const o: Sel = ex ? { ...ex } : { id: L.uid(), tp1: '', tp2: '', tp3: '', tp4: '' };
    Object.assign(o, p, { sid: u.id, nama: u.nama, kelas: u.kelas || '' });
    const tg = L.tugasSiswa(u.id);
    if (tg) o.tempatId = tg.tempatId;
    if (ex && sama(ex, o, ['tp1', 'tp2', 'tp3', 'tp4', 'catGuru', 'catInstr'])) return 'sama';
    return { line, baru: !ex, rec: ex, o };
  });
}

function ya(v: unknown): boolean | null {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v === 1 ? true : v === 0 ? false : null;
  const s = teks(v).toLowerCase();
  if (/^(ya|y|iya|sudah|ok|v|x|1|true|✓|✔|lengkap|ada|selesai)$/.test(s)) return true;
  return /^(belum|tidak|t|n|no|0|false|-|kosong)$/.test(s) ? false : null;
}

export function cek(rows: Baris[], L: Lingkungan): Hasil {
  const lihat: Record<string, number> = {};
  const punya = new Set(L.daftar('tugas').filter((t) => t.status !== 'dibatalkan').map((t) => t.sid));
  return urai(rows, ({ r, line }) => {
    if (contoh(r.nama)) return 'contoh';
    const s = L.cariSiswa(r);
    if (s.err !== undefined) return tolak(s.err);
    const u = s.u;
    if (!punya.has(u.id)) tolak(u.nama + ' belum punya penempatan PKL');
    const p: Record<string, boolean> = {};
    L.kolomCek.forEach((k, i) => {
      const v = r[k];
      if (kosong(v)) return;
      const y = ya(v);
      if (y === null) tolak(`Kolom "${L.labelCek[i]}" harus Ya atau Belum: ${teks(v)}`);
      else p[k] = y;
    });
    if (lihat[u.id]) tolak(`Duplikat di dalam berkas: ${u.nama} (sama dengan baris ${lihat[u.id]})`);
    lihat[u.id] = line;
    const ex = L.cekOf(u.id);
    const o: Sel = ex ? { ...ex } : { id: 'cek_' + u.id, sid: u.id };
    Object.assign(o, { items: { ...(ex?.items ?? {}), ...p }, sid: u.id, nama: u.nama });
    const beda = Object.keys(p).some((k) => !!ex?.items?.[k] !== p[k]);
    if ((ex && !beda) || (!ex && !Object.values(p).some(Boolean))) return 'sama';
    return { line, baru: !ex, rec: ex, o };
  });
}
