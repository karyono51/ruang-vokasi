// Penguraian baris impor Penempatan, Monitoring, Nilai, dan Kelengkapan PKL. Membaca berkas, pratinjau, dan menyimpan tetap JavaScript.
import { kosong, teks, angka } from './tempatXls';

export type Sel = Record<string, unknown>;
export type Baris = { line: number; r: Sel };
export type Butir = { line: number; baru: boolean; rec: Sel | null | undefined; o: Sel };
export type Hasil = { ok: Butir[]; err: { line: number; msg: string }[]; same: number; contoh: number; kosong: number };
type Cari<K extends string, T> = { err: string } | ({ err?: undefined } & Record<K, T>);
export type Orang = { id: string; nama: string; kelas?: string };
export type Lingkungan = {
  maksTeks: number;
  hariIni?: string;
  tgl: (v: unknown) => string | null;
  uid: () => string;
  daftar: (nama: 'kunjungan' | 'tugas' | 'nilai') => Sel[];
  cariSiswa: (r: Sel) => Cari<'u', Orang>;
  cariTempat: (nama: string, kota: string) => Cari<'t', { id: string; nama: string; kuota?: number | string; instruktur?: string }>;
  tempatNama: (id: unknown) => string;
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
    if (L.hariIni && String(tgl) > L.hariIni) tolak('Tanggal monitoring tidak boleh melewati hari ini');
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

type Slot = { id: unknown; sid: unknown; tempatId: unknown; status: unknown; o: Sel; baru: boolean };

/** Penempatan: kuota dan satu penempatan aktif per siswa dihitung berurutan atas data lama dan baris yang sudah diterima. */
export function tugas(rows: Baris[], L: Lingkungan): Hasil {
  const virt: Slot[] = L.daftar('tugas').map((t) => ({ id: t.id, sid: t.sid, tempatId: t.tempatId, status: t.status || 'aktif', o: t, baru: false }));
  // baris Selesai/Dibatalkan diproses lebih dulu agar slot aktif dan kuota terbebas sebelum penempatan aktif baru
  const rank = (w: Baris) => (/^(selesai|batal|dibatal)/i.test(teks(w.r.status)) ? 0 : 1);
  const urut = Object.assign(rows.slice().sort((a, b) => rank(a) - rank(b) || a.line - b.line), { kosong: (rows as Baris[] & { kosong?: number }).kosong });
  return urai(urut, ({ r, line }) => {
    if (contoh(r.nama)) return 'contoh';
    const s = L.cariSiswa(r);
    if (s.err !== undefined) return tolak(s.err);
    const u = s.u;
    if (!L.peserta(u)) tolak(u.nama + ' bukan peserta PKL (kelas XII atau sudah punya penempatan)');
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
    const mulai = L.tgl(r.mulai);
    const selesai = L.tgl(r.selesai);
    if (mulai === null) tolak('Tanggal "Mulai" tidak terbaca (tulis yyyy-mm-dd atau dd/mm/yyyy): ' + teks(r.mulai));
    if (selesai === null) tolak('Tanggal "Selesai" tidak terbaca (tulis yyyy-mm-dd atau dd/mm/yyyy): ' + teks(r.selesai));
    let status = '';
    if (!kosong(r.status)) {
      const x = teks(r.status).toLowerCase();
      status = /^aktif/.test(x) ? 'aktif' : /^selesai/.test(x) ? 'selesai' : /^(batal|dibatal)/.test(x) ? 'dibatalkan'
        : tolak('Status harus Aktif, Selesai, atau Dibatalkan: ' + teks(r.status));
    }
    const calon = virt.filter((v) => v.sid === u.id && v.tempatId === tp.id);
    let ev: Slot | undefined = calon[0];
    if (calon.length > 1) {
      ev = mulai ? calon.find((c) => c.o.mulai === mulai) : undefined;
      if (!ev) tolak(`Siswa ini punya ${calon.length} penempatan di tempat yang sama. Isi Mulai persis seperti data yang ada.`);
    }
    if (ev?.baru) tolak(`Duplikat di dalam berkas: ${u.nama} di ${tp.nama}`);
    const ex = ev ? ev.o : null;
    let o: Sel;
    if (ex) o = { ...ex };
    else {
      if (!mulai || !selesai) tolak('Mulai dan Selesai wajib diisi untuk penempatan baru');
      o = { id: L.uid(), sid: u.id, status: 'aktif' };
    }
    o.sid = u.id;
    o.tempatId = tp.id;
    if (gu) { o.guruId = gu.id; o.guruNama = gu.nama; }
    if (mulai) o.mulai = mulai;
    if (selesai) o.selesai = selesai;
    if (status) o.status = status;
    const ins = teks(r.instruktur);
    if (ins) o.instruktur = ins;
    else if (!o.instruktur) o.instruktur = tp.instruktur || '';
    if ((o.selesai as string) < (o.mulai as string)) tolak('Tanggal selesai lebih awal dari mulai');
    const st = o.status || 'aktif';
    if (st === 'aktif') {
      const dup = virt.find((v) => v.sid === u.id && v.status === 'aktif' && v.id !== o.id);
      if (dup) tolak(`${u.nama} sudah punya penempatan aktif di ${L.tempatNama(dup.tempatId)}. Tulis baris penempatan lama sebagai Selesai atau Dibatalkan.`);
      if (tp.kuota && virt.filter((v) => v.tempatId === tp.id && v.status === 'aktif' && v.id !== o.id).length >= +tp.kuota) tolak(`Kuota ${tp.nama} (${tp.kuota}) sudah penuh`);
    }
    if (ev) { ev.tempatId = o.tempatId; ev.status = st; ev.o = { ...ex, ...o }; }
    else virt.push({ id: o.id, sid: o.sid, tempatId: o.tempatId, status: st, o, baru: true });
    if (ex && sama(ex, o, ['tempatId', 'guruId', 'instruktur', 'mulai', 'selesai', 'status'], { status: 'aktif' })) return 'sama';
    return { line, baru: !ex, rec: ex, o };
  });
}
