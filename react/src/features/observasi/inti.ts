// Logika murni Observasi: padanan js/observasi.js (guru dan LKPD Praktik), hitungan js/observasi-v2.js,
// serta penilaian dan rekap js/observasi-ukk.js. Dibuktikan sama dengan JS lama oleh inti.test.ts.
// Tanpa global: pengguna, izin, lembar, dan kriteria lewat argumen.

export type Tipe = 'guru' | 'siswa' | 'ukk';
export type Butir = { id: string; no: number; t: string; g: string };
export type Definisi = { judul: string; grup: { g: string; t: string[] }[] };

export const BUTIR_GURU: Definisi = { judul: 'Observasi guru', grup: [
  { g: 'A. Perencanaan Pembelajaran', t: ['Tujuan pembelajaran dirumuskan dengan jelas', 'Kesesuaian materi dengan kompetensi dasar', 'Kesiapan media, alat, dan bahan praktik'] },
  { g: 'B. Pembukaan', t: ['Apersepsi dan motivasi siswa', 'Penyampaian tujuan dan alur kegiatan'] },
  { g: 'C. Kegiatan Inti', t: ['Penguasaan materi dan kebenaran konsep', 'Penggunaan metode yang variatif dan sesuai', 'Demonstrasi keterampilan praktik yang benar dan aman', 'Keterlibatan siswa dalam kegiatan', 'Pengelolaan kelas dan bengkel praktik', 'Penerapan K3 dan prosedur keselamatan kerja', 'Pemberian bimbingan dan umpan balik kepada siswa', 'Penggunaan bahasa dan komunikasi yang efektif', 'Pemanfaatan waktu pembelajaran'] },
  { g: 'D. Penutup', t: ['Penarikan kesimpulan dan refleksi bersama siswa', 'Evaluasi atau penilaian hasil belajar'] },
] };
export const BUTIR_SISWA: Definisi = { judul: 'Observasi LKPD Praktik', grup: [
  { g: 'A. Persiapan Kerja', t: ['Memakai APD dan pakaian praktik lengkap dan benar', 'Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan', 'Membaca dan memahami instruksi kerja (jobsheet/SOP)'] },
  { g: 'B. Proses Kerja', t: ['Mengikuti urutan langkah kerja sesuai SOP', 'Memilih dan menggunakan alat dengan benar', 'Ketepatan pemeriksaan dan pengukuran', 'Menerapkan K3 selama bekerja', 'Ketelitian dan kerapian kerja', 'Efisiensi penggunaan waktu'] },
  { g: 'C. Hasil Kerja', t: ['Hasil kerja sesuai standar dan spesifikasi', 'Merapikan dan membersihkan area kerja serta mengembalikan alat', 'Mengisi lembar kerja atau laporan dengan lengkap'] },
  { g: 'D. Sikap Kerja', t: ['Disiplin dan tanggung jawab', 'Kerja sama dalam tim', 'Kemandirian dan inisiatif', 'Komunikasi dan sikap saat bekerja'] },
] };

export function butir(tipe: Tipe): Butir[] {
  let n = 0;
  return (tipe === 'siswa' ? BUTIR_SISWA : BUTIR_GURU).grup.flatMap((g) => g.t.map((t) => { n++; return { id: 'o' + n, no: n, t, g: g.g }; }));
}

export const tipeDari = (r: { tipe?: unknown } | null | undefined): Tipe => (r?.tipe === 'ukk' ? 'ukk' : r?.tipe === 'siswa' ? 'siswa' : 'guru');

export const kategori = (rata: number): string => (rata >= 3.5 ? 'Sangat Baik' : rata >= 2.5 ? 'Baik' : rata >= 1.5 ? 'Cukup' : 'Kurang');

/** Kelas warna pill; label lama dan label skala UKK/v2 sama-sama dikenali. */
export function kelasKategori(k: unknown): 'ok' | 'warn' | 'bad' {
  if (k === 'Sangat Kompeten' || k === 'Kompeten' || k === 'Sangat Baik' || k === 'Baik') return 'ok';
  return k === 'Cukup Kompeten' || k === 'Cukup' ? 'warn' : 'bad';
}

export type Nilai = Readonly<Record<string, unknown>>;

/** Hitungan formulir skor 1-4 (guru dan LKPD Praktik format lama). Hanya angka yang dihitung; formulir selalu menyimpan angka. */
export function hitung(nilai: Nilai | null | undefined, tipe: Tipe) {
  const daftar = butir(tipe), n = daftar.length;
  let tot = 0, done = 0;
  for (const i of daftar) {
    const v = nilai?.[i.id];
    if (typeof v === 'number' && v >= 1 && v <= 4) { tot += v; done++; }
  }
  const rata = done ? tot / done : 0;
  return { done, n, tot, max: n * 4, rata: Math.round(rata * 100) / 100, nilai: Math.round((tot / (n * 4)) * 100), kat: kategori(rata) };
}

export type Muatan = Record<string, unknown> & { nilai: Record<string, unknown>; cat: Record<string, unknown> };
/** obsPay: payload rusak atau bukan objek menjadi muatan kosong. */
export function muatan(payload: unknown): Muatan {
  try {
    const p = JSON.parse((payload as string) || '{}') as Muatan;
    p.nilai = p.nilai || {}; p.cat = p.cat || {};
    return p;
  } catch { return { nilai: {}, cat: {} }; }
}

export type Rekaman = { id: string; tipe?: unknown; guru?: unknown; guruId?: unknown; mapel?: unknown; kelas?: unknown; tanggal?: unknown; ts?: number; skor?: unknown; kategori?: unknown; pengamat?: unknown; pengamatId?: unknown; payload?: unknown };

export const angka = (v: unknown): number => Number(v) || 0;

/** obsVisible sesudah penyaring sekolah (schObsList tetap di JS): tipe, akun contoh, kepemilikan, urut terbaru. */
export function terlihat<R extends Rekaman>(daftar: readonly R[], tipe: Tipe, o: { semua: boolean; userId: string; tampilNama: (nama: unknown) => boolean }): R[] {
  return daftar
    .filter((r) => tipeDari(r) === tipe && (tipe !== 'siswa' || o.tampilNama(r.guru)) && (o.semua || r.pengamatId === o.userId))
    .sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)) || (b.ts as number) - (a.ts as number));
}

export function tanggalPanjang(s: unknown): string {
  const p = String(s || '').split('-');
  if (p.length !== 3) return String(s || '-');
  return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

/* ---------- LKPD Praktik v2 (skala 1-4 + nilai, berbobot) ---------- */
export type RubrikV2 = { aspek: readonly { id: string; b: number; stop?: unknown }[]; indikator: readonly unknown[] };
const RENTANG_V2: readonly (readonly [number, number] | null)[] = [null, [0, 60], [61, 74], [75, 90], [91, 100]];
const validV2 = (l: number, v: unknown): boolean => {
  const r = RENTANG_V2[l];
  return !!r && typeof v === 'number' && Number.isInteger(v) && v >= r[0] && v <= r[1];
};

export function hitungV2(nilai: Nilai | null | undefined, o: RubrikV2, kkm = 75) {
  const nl: Nilai = nilai || {};
  const baru = Object.keys(nl).some((k) => k.startsWith('l_')), fi = nl._fi === 2;
  let done = 0, sum = 0, doneI = 0, kom = 0;
  for (const a of o.aspek) {
    if (baru) {
      const v = nl[a.id];
      if (validV2(Number(nl['l_' + a.id]), v)) { done++; sum += ((v as number) * a.b) / 100; }
    } else {
      const v = Number(nl[a.id]);
      if (v >= 1 && v <= 4) { done++; sum += (v / 4) * a.b; }
    }
  }
  o.indikator.forEach((_, i) => {
    if (fi) {
      const l = Number(nl['l_i' + i]);
      if (validV2(l, nl['i' + i])) { doneI++; if (l >= 3) kom++; }
    } else if (Number(nl['i' + i]) === 1) kom++;
  });
  const n = o.aspek.length, nKom = o.indikator.length;
  const stop = o.aspek.some((a) => !!a.stop && Number(nl[(baru ? 'l_' : '') + a.id]) === 1);
  const lengkap = done === n && (!fi || doneI === nKom), bulat = Math.round(sum);
  return { done, n, doneI: fi ? doneI : 0, fi, tDone: done + (fi ? doneI : 0), tN: n + (fi ? nKom : 0), nilai: bulat, kom, nKom, stop, lengkap, baru, kompeten: lengkap && kom === nKom && !stop && bulat >= (kkm || 75) };
}

/* ---------- Observasi UKK ---------- */
export type Kriteria = readonly number[];
export const KRITERIA_BAWAAN: Kriteria = [61, 75, 91];

export const kategoriUkk = (n: unknown, kr: Kriteria = KRITERIA_BAWAAN): string => {
  const x = angka(n);
  return x >= kr[2] ? 'Sangat Kompeten' : x >= kr[1] ? 'Kompeten' : x >= kr[0] ? 'Cukup Kompeten' : 'Belum Kompeten';
};

export function rentang(skala: unknown, kr: Kriteria = KRITERIA_BAWAAN): { min: number; max: number } | null {
  const l = Number(skala);
  if (!Number.isInteger(l) || l < 1 || l > 4) return null;
  return { min: l === 1 ? 0 : kr[l - 2], max: l === 4 ? 100 : kr[l - 1] - 1 };
}

export const nilaiSah = (skala: unknown, v: unknown, kr?: Kriteria): boolean => {
  const r = rentang(skala, kr);
  return !!r && typeof v === 'number' && Number.isInteger(v) && v >= r.min && v <= r.max;
};

/** Pesan galat tiga batas kriteria, atau '' bila sah. */
export function galatKriteria(b: unknown): string {
  if (!Array.isArray(b) || b.length !== 3) return 'Isi ketiga batas.';
  for (const x of b) if (typeof x !== 'number' || !Number.isInteger(x)) return 'Batas harus bilangan bulat.';
  if (b[0] < 1) return 'Batas Cukup Kompeten minimal 1.';
  if (!(b[0] < b[1] && b[1] < b[2])) return 'Urutan batas harus naik: Cukup < Kompeten < Sangat Kompeten.';
  return b[2] > 100 ? 'Batas Sangat Kompeten maksimal 100.' : '';
}

export type Lembar = { tk?: string; grup: readonly { g?: string; items: readonly { id: string }[] }[] };
export type SumberUkk = { v?: unknown; kr?: Kriteria | null; sel?: unknown; nilai?: Nilai; lvl?: Nilai };

/** obuHitung. `berlaku` = kriteria saat ini; observasi tersimpan memakai `kr` miliknya (tanpa `kr` = bawaan). */
export function hitungUkk(src: SumberUkk | null | undefined, lembar: Lembar, berlaku: Kriteria = KRITERIA_BAWAAN) {
  const butirnya = lembar.grup.flatMap((g) => g.items), n = butirnya.length;
  const nl: Nilai = src?.nilai || {}, lv: Nilai = src?.lvl || {}, v2 = !!src && src.v === 2;
  const kr = v2 ? src.kr || (src.sel !== undefined ? berlaku : KRITERIA_BAWAAN) : berlaku;
  let done = 0, sum = 0, kom = 0;
  for (const i of butirnya) {
    const v = nl[i.id];
    if (v2) { if (nilaiSah(lv[i.id], v, kr)) { done++; sum += v as number; } }
    else if (v === 1 || v === 0) { done++; if (v === 1) kom++; }
  }
  const nilai = v2 ? (done ? Math.round(sum / n) : 0) : Math.round((kom / n) * 100);
  return { n, done, sum, kom, belum: done - kom, nilai, ok: nilai >= 75, hasil: kategoriUkk(nilai, berlaku), v2 };
}

/** Nilai awal lembar kelas XII: bagian A dan C = 85, lainnya 61. Lembar lain kosong. */
export function nilaiAwal(lembar: Lembar | null | undefined, berlaku: Kriteria = KRITERIA_BAWAAN) {
  const o: { lvl: Record<string, number>; nilai: Record<string, number> } = { lvl: {}, nilai: {} };
  if (!lembar || lembar.tk !== 'XII') return o;
  for (const g of lembar.grup) {
    const nm = String(g.g || '');
    const v = /^\s*[AC]\s*[.)\-:]/i.test(nm) || /persiapan|k3/i.test(nm) ? 85 : 61;
    const l = [1, 2, 3, 4].find((k) => nilaiSah(k, v, berlaku));
    if (l) for (const i of g.items) { o.lvl[i.id] = l; o.nilai[i.id] = v; }
  }
  return o;
}

/* ---------- Rekap nilai UKK ---------- */
export const BELUM_DINILAI = 'Belum dinilai';
export type SiswaRekap = { id: string; nama: string; nis: string; kelas: string; contoh: boolean };
export type BarisRekap = { key: string; nama: string; nis: string; kelas: string; c: boolean; per: Record<string, { id: string; nilai: number; kat: string }>; n: number; avg: number; kat: string };

export function urutNis(a: { nis: string; nama: string }, b: { nis: string; nama: string }): number {
  const x = String(a.nis || '').replace(/\D/g, ''), y = String(b.nis || '').replace(/\D/g, '');
  if (x && !y) return -1;
  if (!x && y) return 1;
  if (x !== y) return x.length - y.length || (x < y ? -1 : 1);
  return String(a.nama).localeCompare(String(b.nama), 'id');
}

/** obuRekapData. `sumber` sudah disaring (sekolah, izin, rombel, akun contoh); `utuh` menyertakan seluruh daftar siswa. */
export function rekap(sumber: readonly Rekaman[], o: { kelas: string; utuh: boolean; semua: boolean; siswa: readonly SiswaRekap[]; lembarDari: (r: Rekaman) => string; namaContoh: (nama: unknown) => boolean; kriteria?: Kriteria }): BarisRekap[] {
  const peta = new Map<string, BarisRekap>(), arr: BarisRekap[] = [];
  const baru = (key: string, nama: string, nis: string, kelas: string, c: boolean): BarisRekap => ({ key, nama, nis, kelas, c, per: {}, n: 0, avg: 0, kat: BELUM_DINILAI });
  if (o.utuh) for (const u of o.siswa) {
    const b = baru(u.id, u.nama, u.nis || '', u.kelas || o.kelas || '', u.contoh);
    peta.set(u.id, b); arr.push(b);
    const nk = String(u.nama).trim().toLowerCase() + '|' + b.kelas;
    if (!peta.has(nk)) peta.set(nk, b);
  }
  const urut = [...sumber].sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)) || (a.ts as number) - (b.ts as number));
  for (const r of urut) {
    const key = (r.guruId as string) || String(r.guru).trim().toLowerCase() + '|' + String(r.kelas);
    const p = muatan(r.payload);
    let b = peta.get(key);
    if (!b) { b = baru(key, r.guru as string, '', r.kelas as string, o.namaContoh(r.guru)); peta.set(key, b); arr.push(b); }
    if (p.nis) b.nis = p.nis as string;
    b.kelas = r.kelas as string;
    b.per[o.lembarDari(r)] = { id: r.id, nilai: angka(r.skor), kat: kategoriUkk(r.skor, o.kriteria) };
  }
  const hasil = o.semua ? arr : arr.filter((b) => !b.c);
  for (const b of hasil) {
    const v = Object.values(b.per);
    b.n = v.length;
    b.avg = b.n ? Math.round(v.reduce((t, x) => t + x.nilai, 0) / b.n) : 0;
    b.kat = b.n ? kategoriUkk(b.avg, o.kriteria) : BELUM_DINILAI;
  }
  const namaUrut = (a: BarisRekap, b: BarisRekap) => String(a.nama).localeCompare(String(b.nama));
  return hasil.sort((a, b) => (o.utuh && o.kelas ? urutNis(a, b) : String(a.kelas).localeCompare(String(b.kelas)) || (o.utuh ? urutNis(a, b) : namaUrut(a, b))));
}

/* ---------- Model daftar (layar) ---------- */
/** `bolehUbah`: id yang boleh diubah menurut obsBoleh di JS (aturan peran tetap di satu tempat). */
export type OpsiDaftar = { q: string; bolehUbah: readonly string[] };
export function modelDaftar(terlihatSemua: readonly Rekaman[], o: OpsiDaftar) {
  const q = o.q.toLowerCase(), jumlah = terlihatSemua.length;
  const boleh = new Set(o.bolehUbah);
  const cocok = terlihatSemua.filter((r) => !q || (String(r.guru) + ' ' + String(r.mapel) + ' ' + String(r.kelas) + ' ' + String(r.pengamat || '')).toLowerCase().includes(q));
  return {
    jumlah,
    rata: jumlah ? Math.round(terlihatSemua.reduce((t, r) => t + angka(r.skor), 0) / jumlah) : 0,
    orang: new Set(terlihatSemua.map((r) => String(r.guru))).size,
    kartu: cocok.map((r) => ({ r, boleh: boleh.has(r.id) })),
  };
}

/* ---------- Model daftar Observasi UKK (layar) ---------- */
/** Kelas pill kesimpulan UKK (padanan obuPill di js/observasi-ukk.js). */
export const kelasPillUkk = (kat: string): string => (kat === 'Sangat Kompeten' ? 'ok sk' : kat === 'Kompeten' ? 'ok' : kat === 'Cukup Kompeten' ? 'warn' : 'bad');

/**
 * `bolehUbah`: id yang boleh diubah menurut obsBoleh di JS (aturan peran tetap di satu tempat).
 * `namaLembar`: nama lembar per id catatan (obuLb(obuKey(r)).nama di JS; data lembar ada di JS).
 * `kriteria`: batas kesimpulan yang berlaku saat ini (OBU_KRI; admin bisa mengubahnya).
 */
export type OpsiDaftarUkk = { q: string; bolehUbah: readonly string[]; namaLembar: Readonly<Record<string, string>>; kriteria: Kriteria };

/** Beda dengan modelDaftar: pencarian hanya pada nama, kelas, penguji (tanpa mapel); statistik memakai ambang Kompeten 75 tetap. */
export function modelDaftarUkk(daftar: readonly Rekaman[], o: OpsiDaftarUkk) {
  const q = o.q.toLowerCase(), jumlah = daftar.length, boleh = new Set(o.bolehUbah);
  const cocok = daftar.filter((r) => !q || (String(r.guru) + ' ' + String(r.kelas) + ' ' + String(r.pengamat || '')).toLowerCase().includes(q));
  return {
    jumlah,
    kompeten: daftar.filter((r) => angka(r.skor) >= 75).length,
    rata: jumlah ? Math.round(daftar.reduce((t, r) => t + angka(r.skor), 0) / jumlah) : 0,
    kartu: cocok.map((r) => {
      const kat = kategoriUkk(r.skor, o.kriteria);
      return { r, kat, kelasPill: kelasPillUkk(kat), lembar: o.namaLembar[r.id] ?? '', boleh: boleh.has(r.id) };
    }),
  };
}
