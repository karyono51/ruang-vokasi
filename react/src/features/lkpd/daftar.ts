// Model daftar LKPD per kelas (padanan js/lkpd-mode.js `lkListView` beserta fungsi bantunya: lkmCfgBase, lkmCfg, lkmLock, lkmModeOf, lkmWaktuLabel, lkpGate,
// lkpCardExtra, lkpStaffTag, lkcModules, lkcRecs, lkElGroup, lkHasK, lkNilai). Fungsi murni: modul, kiriman, KKM, waktu sekarang, dan data Elemen CP
// diberikan lewat argumen, tidak dibaca dari S, LK, atau global lain. Hasilnya model data (bukan HTML): tiap kartu memuat penanda, status, dan tombol
// yang akan digambar tampilan React (E2b). Dibuktikan sama dengan JavaScript lama oleh tools/uji-lkpd-daftar.mjs (HTML lama dibandingkan dengan
// HTML yang dibangun dari model). Tanpa impor (seperti inti.ts fitur lain) supaya dibaca langsung oleh Node dan Vitest.

export type ModulDaftar = {
  id: string;
  title?: unknown;
  unit?: unknown;
  kelas?: unknown;
  status?: unknown;
  active?: unknown;
  mode?: unknown;
  maxTry?: unknown;
  buka?: unknown;
  tutup?: unknown;
  tahap?: unknown;
  gKali?: unknown;
  fotoUjian?: unknown;
  showKey?: unknown;
  hideTeori?: unknown;
  hideLangkah?: unknown;
  hidePetunjuk?: unknown;
  pandu?: unknown;
  duration?: unknown;
  skkni?: unknown;
  fotoWajib?: unknown;
  kunci?: unknown;
  pertBuka?: unknown;
  checks?: readonly unknown[];
  steps: readonly unknown[];
  quiz: readonly unknown[];
  v2?: { pertemuan?: unknown; jp?: unknown } | null;
};
export type RekamDaftar = { moduleId?: unknown; sid?: unknown; ts: number; score?: unknown; koreksi?: unknown; payload?: unknown };
export type KonfigLkpd = {
  mode: 'latihan' | 'ujian';
  maxTry: number;
  showKey: boolean;
  hideTeori: boolean;
  hideLangkah: boolean;
  hidePetunjuk: boolean;
  buka: unknown;
  tutup: unknown;
  tahap: boolean;
  gKali: 1 | 2;
  fotoUjian: boolean;
  pandu: boolean;
  fase?: 'latihan' | 'ujian';
};
export type GerbangTahap = { need: 1 | 2; run: number; ok: boolean; remedial: boolean; kkm: number; n: number; pernah: boolean };
export type Pil = { k: 'ok' | 'warn' | 'bad' | 'plain'; t: string };
export type Aksi = { act: string; v?: string; label: string; primer?: boolean; lewat?: 'act' | 'lkio' };
export type ElemenKartu = { urut: number; label: string };
export type KartuLkpd = {
  id: string;
  judul: string;
  /** Penanda Tampil atau Tersembunyi (hanya guru dan admin). */
  tampil: Pil | null;
  unit: string;
  waktu: string;
  ringkas: string;
  skkni: string;
  tag: Pil[];
  /** Status kerja: satu penanda, atau dua (nilai lalu "Menunggu guru"). */
  status: Pil[];
  kelasKartu: '' | 'st-ok' | 'st-bad';
  /** Alasan jadwal menutup LKPD bagi siswa (belum dibuka atau sudah ditutup); kosong bila terbuka. */
  kunci: string;
  aksi: Aksi[];
  elemen: ElemenKartu | null;
};
export type KonteksKartu = {
  staf: boolean;
  /** Daftar kiriman yang sudah disaring sekolah (padanan schHasilList(S.lkpd)). */
  rekam: readonly RekamDaftar[];
  sid: unknown;
  /** S.kkm apa adanya (dipakai penanda Kompeten); gerbang tahap memakai `Number(kkm) || 75`. */
  kkm: unknown;
  sekarang: number;
  /** Elemen CP modul (urutan dan label) atau null bila tidak terkait. */
  elemenDari?: (m: ModulDaftar) => ElemenKartu | null;
  /** Tombol Ekspor per kartu (js/lkpd-io.js, guru dan admin). */
  ekspor?: boolean;
  /** Tombol Analisis per kartu (js/lkpd-analisis.js, guru dan admin). */
  analisis?: boolean;
};

const teksAman = (x: unknown): string => String(x == null ? '' : x);
const ang = (x: unknown): number => parseInt(String(x), 10);

/* ---------- Konfigurasi, nilai, dan mode kiriman ---------- */
export function konfigDasar(m: Partial<ModulDaftar> | null | undefined): KonfigLkpd {
  return {
    mode: m && m.mode === 'latihan' ? 'latihan' : 'ujian',
    maxTry: Math.max(0, ang(m && m.maxTry) || 0),
    showKey: !m || m.showKey !== false,
    hideTeori: !m || m.hideTeori !== false,
    hideLangkah: !m || m.hideLangkah !== false,
    hidePetunjuk: !m || m.hidePetunjuk !== false,
    buka: (m && m.buka) || '',
    tutup: (m && m.tutup) || '',
    tahap: !!(m && m.tahap),
    gKali: m && ang(m.gKali) === 2 ? 2 : 1,
    fotoUjian: !!(m && m.fotoUjian),
    pandu: !m || m.pandu !== false,
  };
}

export const adaKoreksi = (x: Pick<RekamDaftar, 'koreksi'>): boolean => x.koreksi !== undefined && x.koreksi !== null && x.koreksi !== '';
export const nilaiRekam = (x: RekamDaftar): number => (adaKoreksi(x) ? Number(x.koreksi) : (x.score as number));

export function modeRekam(x: Pick<RekamDaftar, 'payload'>): 'latihan' | 'ujian' {
  try {
    const p = (typeof x.payload === 'string' ? JSON.parse(x.payload || '{}') : x.payload) as { mode?: unknown } | null;
    return p && p.mode === 'latihan' ? 'latihan' : 'ujian';
  } catch {
    return 'ujian';
  }
}

/** Kiriman satu modul: semua bila guru, hanya milik siswa yang sedang masuk bila siswa (padanan lkcRecs). */
export function rekamModul(rekam: readonly RekamDaftar[], moduleId: string, staf: boolean, sid: unknown): RekamDaftar[] {
  return rekam.filter((x) => x.moduleId === moduleId && (staf || x.sid === sid));
}

/** Status tahap Latihan sebelum Ujian untuk siswa; null bila LKPD tidak bertahap atau jatah Ujian habis (padanan lkpGate). `rekamSiswa` = kiriman siswa pada modul itu. */
export function gerbangTahap(m: ModulDaftar, rekamSiswa: readonly RekamDaftar[], kkmSekolah: unknown): GerbangTahap | null {
  const c = konfigDasar(m);
  if (c.mode !== 'ujian' || !c.tahap) return null;
  const need = c.gKali === 2 ? 2 : 1;
  const kkm = Number(kkmSekolah) || 75;
  const uj = rekamSiswa.filter((x) => modeRekam(x) !== 'latihan').sort((a, b) => a.ts - b.ts);
  const last = uj.length ? uj[uj.length - 1] : null;
  if (c.maxTry > 0 && uj.length >= c.maxTry) return null;
  const since = last && nilaiRekam(last) < kkm ? last.ts : 0;
  const la = rekamSiswa.filter((x) => modeRekam(x) === 'latihan' && x.ts > since).sort((a, b) => a.ts - b.ts);
  let run = 0;
  for (let i = la.length - 1; i >= 0; i--) {
    if (nilaiRekam(la[i]) >= kkm) run++;
    else break;
  }
  return { need, run: Math.min(run, need), ok: run >= need, remedial: since > 0, kkm, n: la.length, pernah: !!last };
}

/** Konfigurasi yang berlaku bagi orang yang sedang masuk: LKPD bertahap yang belum lulus tahap Latihan tampil sebagai Latihan bagi siswa (padanan lkmCfg). */
export function konfigBerlaku(m: ModulDaftar, staf: boolean, gerbang: GerbangTahap | null): KonfigLkpd {
  const c = konfigDasar(m);
  c.fase = c.mode;
  if (c.tahap && c.mode === 'ujian' && !staf) {
    const g = gerbang;
    if (g && !g.ok) {
      c.mode = 'latihan';
      c.fase = 'latihan';
      c.showKey = true;
      c.pandu = true;
      c.maxTry = 0;
      c.fotoUjian = false;
    }
  }
  return c;
}

/* ---------- Jadwal dan label waktu ---------- */
const waktuMs = (s: unknown): number => {
  const t = s ? new Date(s as string).getTime() : 0;
  return isNaN(t) ? 0 : t;
};
export function formatJadwal(s: unknown): string {
  const t = waktuMs(s);
  return t ? new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
}
/** Alasan LKPD belum bisa dibuka siswa karena jadwal; kosong bila terbuka (padanan lkmLock). */
export function kunciJadwal(c: Pick<KonfigLkpd, 'buka' | 'tutup'>, sekarang: number): string {
  const b = waktuMs(c.buka);
  const t = waktuMs(c.tutup);
  if (b && sekarang < b) return 'Belum dibuka. Dibuka ' + formatJadwal(c.buka);
  if (t && sekarang > t) return 'Sudah ditutup sejak ' + formatJadwal(c.tutup);
  return '';
}
/** "20 JP · 5 pertemuan" untuk LKPD v2, selain itu "<durasi> menit" (padanan lkmWaktuLabel). */
export function labelWaktu(m: Pick<ModulDaftar, 'duration' | 'v2'> | null | undefined): string {
  const P = m && m.v2 && Array.isArray(m.v2.pertemuan) ? (m.v2.pertemuan as unknown[]) : [];
  return P.length && m && m.v2 && m.v2.jp ? String(m.v2.jp) + ' JP · ' + P.length + ' pertemuan' : (m ? teksAman(m.duration) : '') + ' menit';
}

/* ---------- Pemilihan modul per kelas ---------- */
export const nomorLkpd = (id: unknown): number => {
  const n = parseInt(String(id).split('-').pop() as string, 10);
  return isNaN(n) ? 999 : n;
};
/** Modul satu kelas: guru melihat semua, siswa hanya yang terbit dan aktif; urut menurut nomor akhir kode lalu kode (padanan lkcModules). */
export function modulKelas<M extends ModulDaftar>(daftar: readonly M[], kelas: unknown, staf: boolean, sekolahOk: (m: M) => boolean = () => true): M[] {
  return daftar
    .filter((m) => m.kelas === kelas && sekolahOk(m) && (staf || (m.status === 'published' && m.active !== false)))
    .sort((a, b) => nomorLkpd(a.id) - nomorLkpd(b.id) || String(a.id).localeCompare(String(b.id)));
}
/** Kelas yang ditampilkan: kelas terpilih bila boleh, selain itu kelas pertama yang boleh. */
export const kelasAktif = (boleh: readonly string[], kelas: string): string => (boleh.indexOf(kelas) < 0 ? boleh[0] : kelas);
export const infoKelas = (peta: Readonly<Record<string, { judul: string; sub: string } | undefined>>, kelas: string): { judul: string; sub: string } => peta[kelas] || { judul: 'Kelas ' + kelas, sub: '' };

/** Urutkan kartu menurut Elemen CP; kartu tanpa elemen di akhir. Bila tak satu pun punya elemen, urutan tetap (padanan lkElGroup). */
export function urutkanElemen(kartu: readonly KartuLkpd[]): KartuLkpd[] {
  if (!kartu.some((k) => k.elemen)) return kartu.slice();
  return kartu
    .map((k, i) => ({ o: k.elemen ? k.elemen.urut : 9999, i, k }))
    .sort((a, b) => a.o - b.o || a.i - b.i)
    .map((x) => x.k);
}

/* ---------- Kartu LKPD ---------- */
const pil = (k: Pil['k'], t: string): Pil => ({ k, t });

export function kartuLkpd(m: ModulDaftar, kn: KonteksKartu): KartuLkpd {
  const { staf } = kn;
  const rekamM = rekamModul(kn.rekam, m.id, staf, kn.sid);
  const gerbang = staf ? null : gerbangTahap(m, rekamModul(kn.rekam, m.id, false, kn.sid), kn.kkm);
  const c = konfigBerlaku(m, staf, gerbang);
  const uj = rekamM.filter((x) => modeRekam(x) !== 'latihan');
  const la = rekamM.filter((x) => modeRekam(x) === 'latihan');
  const terbit = m.status === 'published' && m.active !== false;
  let status: Pil[] = [];
  let kelasKartu: KartuLkpd['kelasKartu'] = '';
  let kunci = '';
  const aksi: Aksi[] = [];
  const tag: Pil[] = [pil(c.mode === 'latihan' ? 'ok' : 'warn', c.mode === 'latihan' ? 'Latihan' : 'Ujian')];
  if (c.mode === 'ujian' && c.maxTry) tag.push(pil('plain', c.maxTry + '× kesempatan'));
  if (c.buka) tag.push(pil('plain', 'Buka ' + formatJadwal(c.buka)));
  if (c.tutup) tag.push(pil('plain', 'Tutup ' + formatJadwal(c.tutup)));
  if (staf) {
    const rata = uj.length ? Math.round(uj.reduce((t, x) => t + nilaiRekam(x), 0) / uj.length) : 0;
    const belum = uj.filter((x) => !adaKoreksi(x)).length;
    const bagian: string[] = [];
    if (uj.length) bagian.push(uj.length + ' pengumpulan · rata-rata ' + rata + (belum ? ' · ' + belum + ' belum dikoreksi' : ''));
    if (la.length) bagian.push(la.length + ' percobaan latihan');
    status = [pil('plain', bagian.length ? bagian.join(' · ') : 'Belum ada pengumpulan')];
    aksi.push({ act: 'lkc-open', v: m.id, label: 'Buka LKPD', primer: true }, { act: 'lkc-preview', v: m.id, label: 'Pratinjau' }, { act: 'lkc-edit', v: m.id, label: 'Edit' });
    if (kn.ekspor) aksi.push({ act: 'exp-one', v: m.id, label: 'Ekspor', lewat: 'lkio' });
    if (kn.analisis) aksi.push({ act: 'lka-open', v: m.id, label: 'Analisis' });
    aksi.push({ act: 'lkm-open', v: m.id, label: 'Pengaturan' }, { act: 'lk-toggle', v: m.id, label: terbit ? 'Sembunyikan' : 'Tampilkan' });
  } else {
    kunci = kunciJadwal(c, kn.sekarang);
    const dipakai = uj.length;
    const habis = c.mode === 'ujian' && c.maxTry > 0 && dipakai >= c.maxTry;
    let l: RekamDaftar | undefined;
    if (c.mode === 'latihan') {
      l = la.slice().sort((a, b) => b.ts - a.ts)[0];
      status = [pil('plain', l ? 'Skor latihan terakhir ' + nilaiRekam(l) + ' · ' + la.length + ' percobaan' : 'Belum dicoba')];
    } else {
      l = uj.slice().sort((a, b) => b.ts - a.ts)[0];
      if (l) {
        const v = nilaiRekam(l);
        const ok = v >= (kn.kkm as number);
        kelasKartu = ok ? 'st-ok' : 'st-bad';
        status = [pil(ok ? 'ok' : 'bad', (ok ? 'Kompeten' : 'Belum kompeten') + ' · ' + v)];
        if (!adaKoreksi(l)) status.push(pil('plain', 'Menunggu guru'));
      } else {
        status = [pil('plain', 'Belum dikerjakan')];
      }
      if (c.maxTry) tag.push(pil(habis ? 'bad' : 'plain', 'Kesempatan ' + dipakai + '/' + c.maxTry));
    }
    if (gerbang) {
      if (gerbang.ok) tag.push(pil('ok', 'Tahap 2: Ujian' + (gerbang.remedial ? ' ulang' : '')));
      else {
        tag.push(pil('warn', 'Tahap 1: Latihan ' + gerbang.run + '/' + gerbang.need));
        if (gerbang.remedial) tag.push(pil('bad', 'Remedial'));
      }
    }
    if (!kunci) aksi.push({ act: 'lkc-open', v: m.id, primer: true, label: habis ? 'Lihat materi' : c.mode === 'latihan' ? (l ? 'Latihan lagi' : 'Mulai latihan') : l ? 'Buka lagi' : 'Mulai praktik' });
  }
  if (staf && c.mode === 'ujian' && c.tahap) tag.push(pil('plain', 'Bertahap: Latihan ≥ KKM ' + (c.gKali === 2 ? '2× berturut-turut ' : '') + 'lalu Ujian'));
  if (staf && Array.isArray(m.fotoWajib) && m.fotoWajib.length) tag.push(pil('warn', 'Foto wajib ' + m.fotoWajib.length + ' item'));
  return {
    id: m.id,
    judul: teksAman(m.title),
    tampil: staf ? pil(terbit ? 'ok' : 'warn', terbit ? 'Tampil' : 'Tersembunyi') : null,
    unit: teksAman(m.unit),
    waktu: labelWaktu(m),
    ringkas: m.steps.length + ' langkah, ' + m.quiz.length + ' soal',
    skkni: m.skkni ? teksAman(m.skkni) : '',
    tag,
    status,
    kelasKartu,
    kunci,
    aksi,
    elemen: kn.elemenDari ? kn.elemenDari(m) : null,
  };
}

export const teksKosong = (staf: boolean): string => (staf ? 'Belum ada LKPD untuk kelas ini.' : 'Belum ada LKPD tampil untuk kelas ini. Hubungi guru.');

/** Kartu semua modul satu kelas, sudah urut Elemen CP. */
export const daftarKartu = (modul: readonly ModulDaftar[], kn: KonteksKartu): KartuLkpd[] => urutkanElemen(modul.map((m) => kartuLkpd(m, kn)));

export type HalamanDaftar = {
  judul: string;
  sub: string;
  jumlah: number;
  catatan: string;
  tombolAtas: Aksi[];
  kartu: KartuLkpd[];
  kosong: string;
};

/** Halaman daftar satu kelas: judul, catatan, tombol atas, kartu (sudah urut Elemen CP), dan teks bila kosong (padanan lkListView tanpa panel pengaturan). */
export function halamanDaftar(modul: readonly ModulDaftar[], info: { judul: string; sub: string }, jumlahKelasBoleh: number, kn: KonteksKartu): HalamanDaftar {
  const { staf } = kn;
  const kartu = daftarKartu(modul, kn);
  return {
    judul: info.judul,
    sub: info.sub,
    jumlah: modul.length,
    catatan:
      (staf
        ? 'Mode guru: atur tampil/sembunyi, mode Ujian atau Latihan, kesempatan, dan jadwal tiap LKPD lewat tombol Pengaturan. Nilai Ujian masuk rekap, nilai Latihan tidak.'
        : 'Kerjakan LKPD, lampirkan foto bukti, lalu kirim. LKPD berstatus Latihan boleh diulang dan tidak dinilai; LKPD berstatus Ujian dinilai guru.') +
      ' ' +
      (jumlahKelasBoleh > 1 ? 'Ganti kelas lewat menu di dasbor.' : 'LKPD di sini khusus kelas kamu.'),
    tombolAtas: staf
      ? [{ act: 'lkc-new', label: '+ LKPD baru', primer: true }, { act: 'lkc-rekap', label: 'Rekap kelas' }, { act: 'lkm-showall', label: 'Tampilkan semua' }, { act: 'lkm-hideall', label: 'Sembunyikan semua' }]
      : [{ act: 'lkc-rekap', label: 'Riwayat saya' }],
    kartu,
    kosong: teksKosong(staf),
  };
}
