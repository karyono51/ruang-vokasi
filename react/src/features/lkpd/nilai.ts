// Inti nilai dan gerbang LKPD v2 (padanan js/lkpd-v2.js: lk2Num, lk2Fmt, lk2Calc, lk2Auto, lk2TabelPct, lk2Gate, lk2PraktikV, lk2Status, lk2ScoreFor).
// Fungsi murni: modul, jawaban (draf), KKM sekolah, dan daftar kiriman diberikan lewat argumen, tidak dibaca dari S, LK, atau global lain.
// Tanpa impor (seperti inti.ts fitur lain) supaya dibaca langsung oleh Node dan Vitest tanpa perubahan konfigurasi.
// Dibuktikan sama dengan JavaScript lama oleh tools/uji-lkpd-nilai.mjs. Kunci jawaban memakai nama yang sama dengan mesin lama (step<i>, safe<i>, actual<i>, q<i>, gate<i>, t_<tabel>_<baris>_<kolom>).

/* ---------- Penilai soal bentuk TKA (padanan lkqType, lkqAnswered, lkqPoint, lkqVerdict di js/lkpd-soal.js) ----------
   Format soal: PG {o, a:indeks}; kompleks {t:'kompleks', o, a:[indeks]}; kategori {t:'kategori', rows:[[pernyataan, benar]]}.
   Isian angka (js/lkpd-v2-soal.js) {t:'isian', kunci, tol, u}: jawaban teks, benar bila |jawaban - kunci| <= tol (bawaan 0,001), koma atau titik boleh.
   Jawaban: PG = angka; kompleks = daftar indeks; kategori = {nomorBaris: true|false}; isian = teks. */
export type Soal = {
  t?: unknown;
  q?: unknown;
  o?: unknown;
  a?: unknown;
  rows?: unknown;
  kunci?: unknown;
  tol?: unknown;
};
export type TipeSoal = 'pg' | 'kompleks' | 'kategori' | 'isian';
export type Vonis = ['ok' | 'warn' | 'bad', 'Benar' | 'Sebagian benar' | 'Salah' | 'Belum dijawab'];

const daftar = (x: unknown): unknown[] => (Array.isArray(x) ? (x as unknown[]) : []);
const barisKategori = (q: Soal): unknown[][] => daftar(q.rows).map((r) => (Array.isArray(r) ? (r as unknown[]) : []));

export function tipeSoal(q: Soal | null | undefined): TipeSoal {
  return q && q.t === 'isian' ? 'isian' : q && q.t === 'kompleks' ? 'kompleks' : q && q.t === 'kategori' ? 'kategori' : 'pg';
}

export function terjawab(q: Soal, a: unknown): boolean {
  const t = tipeSoal(q);
  if (t === 'isian') return typeof a === 'string' && a.trim() !== '';
  if (t === 'kompleks') return Array.isArray(a) && a.length > 0;
  if (t === 'kategori') return !!a && typeof a === 'object' && barisKategori(q).every((_r, i) => typeof (a as Record<number, unknown>)[i] === 'boolean');
  return typeof a === 'number';
}

/** Poin satu soal, 0..1. PG 1/0; kompleks (benar terpilih - salah terpilih) / jumlah kunci, minimal 0; kategori pernyataan tepat / jumlah pernyataan. */
export function poin(q: Soal, a: unknown): number {
  const t = tipeSoal(q);
  if (t === 'isian') {
    const n = bilangan(a);
    return isFinite(n) && Math.abs(n - (q.kunci as number)) <= ((q.tol as number) >= 0 ? (q.tol as number) : 0.001) + 1e-9 ? 1 : 0;
  }
  if (t === 'kompleks') {
    if (!Array.isArray(a)) return 0;
    const kunci = daftar(q.a);
    const benar = (a as unknown[]).filter((x) => kunci.indexOf(x) > -1).length;
    const salah = a.length - benar;
    return Math.max(0, (benar - salah) / kunci.length);
  }
  if (t === 'kategori') {
    if (!a || typeof a !== 'object') return 0;
    const baris = barisKategori(q);
    return baris.filter((r, i) => (a as Record<number, unknown>)[i] === r[1]).length / baris.length;
  }
  return a === q.a ? 1 : 0;
}

export function vonis(q: Soal, a: unknown): Vonis {
  const t = tipeSoal(q);
  if (t === 'isian') {
    if (typeof a !== 'string' || a.trim() === '') return ['warn', 'Belum dijawab'];
    return poin(q, a) >= 1 ? ['ok', 'Benar'] : ['bad', 'Salah'];
  }
  const disentuh = t === 'pg' ? typeof a === 'number' : t === 'kompleks' ? Array.isArray(a) && a.length > 0 : !!a && typeof a === 'object' && Object.keys(a).length > 0;
  if (!disentuh) return ['warn', 'Belum dijawab'];
  const p = poin(q, a);
  return p >= 1 ? ['ok', 'Benar'] : p > 0 ? ['warn', 'Sebagian benar'] : ['bad', 'Salah'];
}

/* ---------- Jawaban, modul, dan tipe ---------- */
export type Draf = Record<string, unknown>;
export type KolomTabel = { k: string; t?: string; dari?: string[]; a?: string; b?: string };
export type TabelV2 = { id: string; baris: string[]; kol: KolomTabel[]; dec?: number | null; nolSekali?: boolean };
export type Rubrik = { steps: number; safety: number; checks: number; analysis: number; practiceWeight: number; theoryWeight: number };
export type ModulV2 = {
  steps: readonly unknown[];
  safety: readonly unknown[];
  checks: readonly unknown[];
  quiz: readonly Soal[];
  rubric: Rubrik;
  v2: {
    gate: { qs: readonly Soal[] };
    tabel?: readonly TabelV2[];
    langkah: readonly { i: number; saksi?: unknown }[];
    apd?: readonly number[];
    analisis: readonly unknown[];
    cekAuto?: Readonly<Record<number, { t: string; f: string } | undefined>>;
  };
};
export type HasilTabel = Record<string, Record<string, number>[]>;

export const OFFSET_GERBANG = 100;
export const KKM_GERBANG_MIN = 75;
export const KKM_EVALUASI_MIN = 75;

export const teks = (x: unknown): string => String(x == null ? '' : x).trim();

/** Angka dari isian siswa: koma atau titik desimal, NaN bila bukan angka. */
export function bilangan(s: unknown): number {
  if (typeof s === 'number') return s;
  const t = String(s == null ? '' : s).trim().replace(/\s/g, '').replace(',', '.');
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
}

/** Pembulatan ke `dec` desimal (bawaan 3 bila tidak diberikan atau negatif), koma sebagai pemisah. Seperti JavaScript lama, `null` dibaca 0. */
export function format(n: unknown, dec?: number | null): string {
  if (typeof n !== 'number' || !isFinite(n)) return '';
  const f = Math.pow(10, (dec as number) >= 0 ? (dec as number) : 3);
  return String(Math.round((n + Number.EPSILON * Math.abs(n)) * f) / f).replace('.', ',');
}

export const kunciSel = (tabel: string, baris: number, kolom: string): string => 't_' + tabel + '_' + baris + '_' + kolom;

const kkmDari = (minimum: number, kkmSekolah: unknown): number => Math.max(minimum, +(kkmSekolah as number) || 0);
export const kkmGerbang = (kkmSekolah?: unknown): number => kkmDari(KKM_GERBANG_MIN, kkmSekolah);
export const kkmEvaluasi = (kkmSekolah?: unknown): number => kkmDari(KKM_EVALUASI_MIN, kkmSekolah);

/* ---------- Tabel data: rata-rata dan selisih otomatis ---------- */
export function hitungTabel(m: Pick<ModulV2, 'v2'>, d: Draf): HasilTabel {
  const hasil: HasilTabel = {};
  (m.v2.tabel || []).forEach((t) => {
    hasil[t.id] = t.baris.map((_lb, r) => {
      const o: Record<string, number> = {};
      t.kol.forEach((c) => {
        if (c.t === 'rata') {
          const v = (c.dari as string[]).map((k) => bilangan(d[kunciSel(t.id, r, k)]));
          const adaNol = t.kol.some((x) => x.k === 'nol');
          let z = adaNol ? bilangan(d[kunciSel(t.id, t.nolSekali ? 0 : r, 'nol')]) : 0;
          if (!isFinite(z)) z = 0;
          let rata = v.every(isFinite) ? v.reduce((a, b) => a + b) / v.length - z : NaN;
          if (isFinite(rata) && (t.dec as number) >= 0) {
            const f = Math.pow(10, t.dec as number);
            rata = Math.round((rata + Number.EPSILON * Math.abs(rata)) * f) / f;
          }
          o[c.k] = rata;
        } else if (c.t === 'selisih') {
          const a = bilangan(d[kunciSel(t.id, r, c.a as string)]);
          const b = bilangan(d[kunciSel(t.id, r, c.b as string)]);
          o[c.k] = isFinite(a) && isFinite(b) ? a - b : NaN;
        }
      });
      return o;
    });
  });
  return hasil;
}

/** Isi otomatis "Hasil pemeriksaan" dari tabel (m.v2.cekAuto): null bila komponen tidak otomatis, '' bila belum ada isian. */
export function hasilOtomatis(m: Pick<ModulV2, 'v2'>, i: number, d: Draf, hitung?: HasilTabel): string | null {
  const A = m.v2 && m.v2.cekAuto && m.v2.cekAuto[i];
  if (!A) return null;
  const t = (m.v2.tabel || []).filter((x) => x.id === A.t)[0];
  if (!t) return null;
  if (A.f === 'nol') {
    const z = teks(d[kunciSel(t.id, 0, 'nol')]);
    return z === '' ? '' : z + ' mm';
  }
  const c = hitung || hitungTabel(m, d);
  const a: string[] = [];
  t.baris.forEach((lb, r) => {
    const baris = c[t.id] && c[t.id][r];
    const v = baris ? baris[A.f] : NaN;
    if (isFinite(v)) a.push((t.baris.length > 1 ? lb + ' ' : '') + format(v, t.dec));
  });
  return a.length ? a.join('; ') + ' mm' : '';
}

/** Kelengkapan tabel, 0..1; null bila modul tidak punya tabel. Kolom hitung tidak dihitung; nol alat sekali hanya di baris pertama. */
export function persenTabel(m: Pick<ModulV2, 'v2'>, d: Draf): number | null {
  const tabel = m.v2.tabel;
  if (!tabel || !tabel.length) return null;
  let tot = 0;
  let ok = 0;
  tabel.forEach((t) => {
    t.baris.forEach((_lb, r) => {
      t.kol.forEach((c) => {
        if (c.t === 'rata' || c.t === 'selisih') return;
        if (t.nolSekali && c.k === 'nol' && r > 0) return;
        tot++;
        if (teks(d[kunciSel(t.id, r, c.k)]) !== '') ok++;
      });
    });
  });
  return tot ? ok / tot : 0;
}

/** Baris Pemeriksaan dan bukti terisi: hasil tidak kosong dan status dipilih (bukan "Belum diperiksa"). Padanan lkRowOk di js/lkpd.js. */
export function barisOk(d: Draf, i: number): boolean {
  const st = d['status' + i];
  return String(d['actual' + i] || '').trim() !== '' && !!st && st !== 'Belum diperiksa';
}

/* ---------- Prasyarat masuk (gerbang) ---------- */
export const soalPilihan = (q: Soal | null | undefined): boolean => !!(q && (q.o || q.rows));
export const kunciGerbang = (i: number): string => 'q' + (OFFSET_GERBANG + i);
const gerbangTerjawab = (q: Soal, i: number, d: Draf): boolean => (soalPilihan(q) ? terjawab(q, d[kunciGerbang(i)]) : teks(d['gate' + i]).length >= 3);
const gerbangBenar = (q: Soal, i: number, d: Draf): boolean => soalPilihan(q) && terjawab(q, d[kunciGerbang(i)]) && poin(q, d[kunciGerbang(i)]) >= 1;
const gerbangPoin = (q: Soal, i: number, d: Draf): number => (soalPilihan(q) && terjawab(q, d[kunciGerbang(i)]) ? poin(q, d[kunciGerbang(i)]) : 0);

export type Gerbang = { n: number; total: number; ok: boolean; benar: number; auto: boolean; poin: number; nilai: number; kkm: number; lulus: boolean };

/** Nilai prasyarat = jumlah poin / jumlah soal x 100. Lulus bila nilai >= KKM (tidak pernah di bawah 75). Prasyarat lama (isian teks): lulus bila semua soal terjawab. */
export function hitungGerbang(m: Pick<ModulV2, 'v2'>, d: Draf, kkmSekolah?: unknown): Gerbang {
  const qs = m.v2.gate.qs;
  const kkm = kkmGerbang(kkmSekolah);
  const n = qs.filter((x, i) => gerbangTerjawab(x, i, d)).length;
  const b = qs.filter((x, i) => gerbangBenar(x, i, d)).length;
  const auto = qs.length > 0 && qs.every(soalPilihan);
  let jumlah = 0;
  qs.forEach((x, i) => { jumlah += gerbangPoin(x, i, d); });
  jumlah = Math.round(jumlah * 100) / 100;
  const nilai = auto ? Math.round((jumlah / qs.length) * 100) : 0;
  const ok = n === qs.length;
  return { n, total: qs.length, ok, benar: b, auto, poin: jumlah, nilai, kkm, lulus: auto ? nilai >= kkm : ok };
}

/* ---------- Praktik terverifikasi guru dan pembukaan Evaluasi ---------- */
export type Verifikasi = { s?: Record<string, unknown> | null; a?: Record<string, unknown> | null; n?: unknown } | null | undefined;
export type PraktikV = { praktik: number; kkm: number; lulus: boolean; st: number; stN: number; sf: number; sfN: number; rows: number; rowsN: number; tabel: number | null; ana: number | null };

/** Nilai praktik terverifikasi: langkah bersaksi dihitung bila disaksikan guru, butir APD bila berparaf, ditambah pemeriksaan, tabel, dan analisis (0-100 dari guru), dengan bobot rubrik. */
export function praktikTerverifikasi(m: ModulV2, p: Draf, vf: Verifikasi, kkmSekolah?: unknown): PraktikV {
  const V = m.v2;
  const r = m.rubric;
  const vs = (vf && vf.s) || {};
  const va = (vf && vf.a) || {};
  const saksi: Record<number, number> = {};
  const apd: Record<number, number> = {};
  V.langkah.forEach((l) => { if (l.saksi) saksi[l.i] = 1; });
  (V.apd || []).forEach((i) => { apd[i] = 1; });
  const st = m.steps.filter((_x, i) => p['step' + i] && (!saksi[i] || vs[i])).length;
  const sf = m.safety.filter((_x, i) => p['safe' + i] && (!apd[i] || va[i])).length;
  const rows = m.checks.filter((_x, i) => barisOk(p, i)).length;
  const tb = persenTabel(m, p);
  const n = vf && vf.n;
  const ana = typeof n === 'number' && isFinite(n) ? Math.max(0, Math.min(100, n)) : null;
  const chk = tb === null ? rows / m.checks.length : (rows / m.checks.length + tb) / 2;
  const kkm = kkmEvaluasi(kkmSekolah);
  const praktik = Math.round((st / m.steps.length) * r.steps + (sf / m.safety.length) * r.safety + chk * r.checks + (ana === null ? 0 : ana / 100) * r.analysis);
  return { praktik, kkm, lulus: praktik >= kkm, st, stN: m.steps.length, sf, sfN: m.safety.length, rows, rowsN: m.checks.length, tabel: tb === null ? null : Math.round(tb * 100), ana };
}

export type Kiriman = { moduleId?: unknown; sid?: unknown; payload?: unknown };
export type StatusSiswa = { ada: boolean; verif: boolean; praktik: number | null; lulus: boolean; kkm: number };

/** Status siswa pada satu modul: sudah mengirim, sudah diverifikasi guru, nilai praktik terverifikasi tertinggi, dan apakah Evaluasi terbuka. Kiriman Evaluasi tidak dihitung. */
export function statusSiswa(moduleId: string, sid: unknown, kiriman: readonly Kiriman[] | null | undefined, kkmSekolah?: unknown): StatusSiswa {
  const out: StatusSiswa = { ada: false, verif: false, praktik: null, lulus: false, kkm: kkmEvaluasi(kkmSekolah) };
  (kiriman || []).forEach((x) => {
    if (x.moduleId !== moduleId || x.sid !== sid) return;
    let p: { v2?: { evaluasi?: unknown; verif?: { ts?: unknown; praktik?: unknown } } };
    try { p = JSON.parse(String(x.payload || '{}')) as typeof p; } catch { p = {}; }
    if (p.v2 && p.v2.evaluasi) return;
    out.ada = true;
    const vf = p.v2 && p.v2.verif;
    if (vf && vf.ts && typeof vf.praktik === 'number') {
      out.verif = true;
      if (out.praktik === null || vf.praktik > out.praktik) out.praktik = vf.praktik;
    }
  });
  out.lulus = out.verif && (out.praktik as number) >= out.kkm;
  return out;
}

/* ---------- Skor otomatis dan nilai Evaluasi ---------- */
export const jumlahAnalisis = (m: Pick<ModulV2, 'v2'>, d: Draf): number => m.v2.analisis.filter((_x, i) => teks(d['ana' + i]).length >= 15).length;

export type SkorLkpd = { practice: number; theory: number; final: number; answered: number; correct: number; work: number; safe: number };

/** Skor otomatis satu draf (praktik dari isian siswa, teori dari soal), sebelum nilai koreksi guru. */
export function skorLkpd(m: ModulV2, d: Draf): SkorLkpd {
  const r = m.rubric;
  const safe = m.safety.filter((_x, i) => d['safe' + i]).length;
  const work = m.steps.filter((_x, i) => d['step' + i]).length;
  const rows = m.checks.filter((_x, i) => barisOk(d, i)).length;
  let correct = 0;
  let answered = 0;
  m.quiz.forEach((q, i) => { if (terjawab(q, d['q' + i])) answered++; correct += poin(q, d['q' + i]); });
  const tp = persenTabel(m, d);
  const chk = tp === null ? rows / m.checks.length : (rows / m.checks.length + tp) / 2;
  const ana = jumlahAnalisis(m, d) / m.v2.analisis.length;
  const practice = Math.round((work / m.steps.length) * r.steps + (safe / m.safety.length) * r.safety + chk * r.checks + ana * r.analysis);
  const theory = m.quiz.length ? Math.round((correct / m.quiz.length) * 100) : 0;
  return { practice, theory, final: Math.round(practice * (r.practiceWeight / 100) + theory * (r.theoryWeight / 100)), answered, correct, work, safe };
}

export type NilaiEvaluasi = { teori: number; akhir: number; terjawab: number; benar: number; kosong: number };

/** Nilai kiriman Evaluasi: praktik terverifikasi x bobot praktik + teori x bobot teori (padanan hitungan di lk2KirimEvaluasi). */
export function nilaiEvaluasi(m: Pick<ModulV2, 'quiz' | 'rubric'>, praktik: number, d: Draf): NilaiEvaluasi {
  let ans = 0;
  let benar = 0;
  m.quiz.forEach((q, i) => { if (terjawab(q, d['q' + i])) ans++; benar += poin(q, d['q' + i]); });
  const r = m.rubric;
  const teori = m.quiz.length ? Math.round((benar / m.quiz.length) * 100) : 0;
  return { teori, akhir: Math.round(praktik * (r.practiceWeight / 100) + teori * (r.theoryWeight / 100)), terjawab: ans, benar, kosong: m.quiz.length - ans };
}
