// Logika murni modul Akademik (padanan fungsi `ak*` di js/akademik.js). Tanpa React, tanpa akses database, tanpa keadaan global:
// data dan penyaring akun (`ok`, padanan schAkunOk) dikirim lewat parameter. Kesamaan dengan js/akademik.js dijaga oleh inti.test.ts,
// yang menjalankan kode lama dan membandingkan hasilnya.

export type Jenis = 'tahun' | 'kelas' | 'mapel' | 'tugas' | 'guru';
export const JENIS: readonly Jenis[] = ['tahun', 'kelas', 'mapel', 'tugas', 'guru'];

/** Satu rekaman Akademik di perangkat: kolom koleksi digabung dengan isi `payload` (padanan akParse). */
export type Rekaman = {
  id: string; r?: 0 | 1; d?: 0 | 1; bad?: 0 | 1; err?: string;
  jenis?: string; sekolah?: string; nama?: string; ts?: number; oleh?: string; payload?: string;
  aktif?: boolean; [kunci: string]: unknown;
};
export type Data = Record<Jenis, Rekaman[]>;
/** Dokumen koleksi `akademik` dan `akademik_sdm` di Appwrite (atribut sesuai appwrite.json). */
export type DokumenAkademik = {
  $id?: string; $updatedAt?: string; jenis?: string; sekolah?: string; nama?: string; ts?: number; oleh?: string; payload?: string;
};

/** Kolom milik koleksi (bukan isi payload): padanan AKX. */
export const KOLOM_KOLEKSI: readonly string[] = ['id', 'r', 'd', 'bad', 'err', 'jenis', 'sekolah', 'nama', 'ts', 'oleh', 'payload'];
/** Tingkat kelas, berurutan. */
export const TINGKAT: readonly string[] = ['X', 'XI', 'XII'];
export const URUT_MAPEL: readonly string[] = ['m_pabp', 'm_pan', 'm_bind', 'm_pjok', 'm_sej', 'm_seni', 'm_mulok', 'm_mtk', 'm_bing', 'm_info', 'm_ipas', 'm_ddo', 'm_tsm', 'm_kik', 'm_pkl', 'm_kka'];
export const GRUP: readonly (readonly [string, string])[] = [['umum', 'Kelompok Umum'], ['kejuruan', 'Kelompok Kejuruan'], ['pilihan', 'Mata Pelajaran Pilihan']];
/** Mapel yang dianggap produktif tanpa penanda eksplisit (padanan AKD_PRODUKTIF_ID di js/akademik-data.js). */
export const PRODUKTIF_ID: readonly string[] = ['m_ddo', 'm_tsm', 'm_pkl'];
/** Jeda pemuatan penuh data bertahap: 6 jam (padanan AK_FULL_MS). */
export const JEDA_MUAT_PENUH_MS = 6 * 3600 * 1000;

// Sama dengan String(x||'') di kode lama (nilai kosong, 0, dan false menjadi teks kosong).
const teks = (x: unknown): string => String(x || '');
const urutId = (a: unknown, b: unknown, angka: boolean): number => String(a).localeCompare(String(b), 'id', angka ? { numeric: true } : undefined);

/** Galat yang layak dicoba ulang (tanpa kode, 401, 408, 425, 429, atau 5xx): padanan akRetry. */
export function layakUlang(e: unknown): boolean {
  const c = e ? (e as { code?: number }).code : undefined;
  return !c || c === 401 || c === 408 || c === 425 || c === 429 || c >= 500;
}

/** Gabungkan isi payload ke rekaman (mengubah `o` di tempat, seperti akParse). Payload rusak diabaikan. */
export function urai<T extends Rekaman>(o: T): T {
  if (typeof o.payload === 'string') {
    try {
      const x: unknown = JSON.parse(o.payload || '{}');
      if (x && typeof x === 'object') Object.assign(o, x);
      else if (typeof x === 'string') for (let i = 0; i < x.length; i++) (o as Rekaman)[String(i)] = x[i];
    } catch { /* payload rusak: rekaman dipakai apa adanya */ }
  }
  return o;
}

/** Kemas kolom di luar kolom koleksi ke payload (mengubah `o` di tempat, seperti akPack). */
export function kemas(k: Jenis, o: Rekaman): Rekaman {
  const p: Record<string, unknown> = {};
  Object.keys(o).forEach((f) => { if (KOLOM_KOLEKSI.indexOf(f) < 0) p[f] = o[f]; });
  o.jenis = k;
  o.payload = JSON.stringify(p);
  return o;
}

/** Dokumen Appwrite menjadi rekaman perangkat: padanan akParse(fromDoc(d)). */
export function dariDokumen(d: Record<string, unknown>): Rekaman {
  const o: Rekaman = { id: d.$id as string };
  Object.keys(d).forEach((k) => { if (k[0] !== '$') o[k] = d[k]; });
  o.r = 1;
  return urai(o);
}

/** Mundur 2 detik dari cap waktu server supaya dokumen yang tertulis hampir bersamaan tetap terbaca (akIncIso). */
export function mundurIso(iso: string): string {
  const t = Date.parse(iso);
  return isNaN(t) ? iso : new Date(t - 2000).toISOString();
}
/** Cap `$updatedAt` terbesar dari daftar dokumen, minimal `dasar` (akIncMax). */
export function terbaruIso(docs: readonly { $updatedAt?: string }[] | null | undefined, dasar?: string): string {
  let m = dasar || '';
  (docs || []).forEach((d) => { if (d.$updatedAt && d.$updatedAt > m) m = d.$updatedAt; });
  return m;
}

export const aktif = <T extends { aktif?: unknown }>(a: readonly T[]): T[] => a.filter((x) => x.aktif !== false);
export const tahunAktif = (tahun: readonly Rekaman[]): Rekaman | null => tahun.filter((t) => t.aktif)[0] || null;
export const tahunNama = (tahun: readonly Rekaman[], id: unknown): string => { const t = tahun.filter((x) => x.id === id)[0]; return t ? teks(t.nama) : ''; };
export const cariId = (a: readonly Rekaman[], id: unknown): Rekaman | null => a.filter((x) => x.id === id)[0] || null;

/** Kelompok yang ditampilkan di halaman Mata pelajaran (akGrupTampil). */
export const grupTampil = (m: Rekaman | null | undefined): string => (m && (m.kelompok === 'umum' || m.kelompok === 'pilihan') ? m.kelompok : 'kejuruan');
/** Kelompok untuk penanda produktif dan bank soal: dasar, konsentrasi, atau kelompok kurikulum (akGrupKey). */
export function grupKunci(m: Rekaman): string {
  const k = teks(m.komponen), id = teks(m.id);
  if (id === 'm_ddo' || id.indexOf('m_ddo_') === 0 || /^Dasar-Dasar Program Keahlian/i.test(k)) return 'dasar';
  if (id === 'm_tsm' || id.indexOf('m_tsm_') === 0 || /^Konsentrasi Keahlian/i.test(k)) return 'konsentrasi';
  return GRUP.some((x) => x[0] === m.kelompok) ? (m.kelompok as string) : 'kejuruan';
}
/** Judul LKPD dan UKK bukan mata pelajaran (akBukanMapel). */
export const bukanMapel = (m: Rekaman | null | undefined): boolean => /^\s*(LKPD|UKK|Uji\s+Kompetensi\s+Keahlian)\b/i.test(teks(m && m.nama));
/** Mapel produktif: penanda eksplisit, atau dasar program keahlian, konsentrasi keahlian, PKL beserta elemen CP-nya (akProduktif). */
export function produktif(m: Rekaman | null | undefined, idProduktif: readonly string[] = PRODUKTIF_ID): boolean {
  if (!m) return false;
  if (typeof m.produktif === 'boolean') return m.produktif;
  if (idProduktif.indexOf(m.id) > -1 || (m.induk && idProduktif.indexOf(m.induk as string) > -1)) return true;
  const g = grupKunci(m);
  return g === 'dasar' || g === 'konsentrasi';
}

/** Mapel terurut menurut struktur kurikulum; elemen CP mengikuti induknya (akMapelAll). `ok` = penyaring akun/sekolah (schAkunOk). */
export function mapelUrut(mapel: readonly Rekaman[], ok: (o: Rekaman) => boolean): Rekaman[] {
  const by: Record<string, Rekaman> = {};
  mapel.forEach((m) => { by[m.id] = m; });
  const rank = (m: Rekaman): number[] => {
    const induk = m.induk ? by[m.induk as string] : undefined;
    const t = induk || m;
    let g = GRUP.map((x) => x[0]).indexOf(grupTampil(t));
    if (g < 0) g = 1;
    const i = URUT_MAPEL.indexOf(t.id);
    return [g, i > -1 ? i : URUT_MAPEL.length, m === t ? 0 : 1, m === t ? 0 : (+(m.urut as number) || 0)];
  };
  return mapel.filter((m) => ok(m) && !bukanMapel(m)).sort((a, b) => {
    const x = rank(a), y = rank(b);
    for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] - y[i];
    return urutId(teks(a.kode), teks(b.kode), true) || urutId(a.nama, b.nama, false);
  });
}
/** Kelas terurut menurut tingkat lalu nama (akKelasAll). */
export const kelasUrut = (kelas: readonly Rekaman[], ok: (o: Rekaman) => boolean): Rekaman[] =>
  kelas.filter(ok).sort((a, b) => TINGKAT.indexOf(a.tingkat as string) - TINGKAT.indexOf(b.tingkat as string) || urutId(a.nama, b.nama, true));

export const tugasGuru = (tugas: readonly Rekaman[], uid: unknown): Rekaman[] => tugas.filter((t) => t.guruId === uid);
export const tugasMapel = (tugas: readonly Rekaman[], id: unknown): Rekaman[] => tugas.filter((t) => t.mapelId === id);
export const tugasKelas = (tugas: readonly Rekaman[], id: unknown): Rekaman[] => tugas.filter((t) => t.kelasId === id);
/** Tugas berlaku: rombel masih aktif dan tahun ajarannya sama dengan tahun ajaran aktif; semester tidak membedakan (akBerlaku). */
export function berlaku(t: Rekaman, d: Pick<Data, 'kelas' | 'tahun'>): boolean {
  const k = cariId(d.kelas, t.kelasId);
  if (!k || k.aktif === false) return false;
  const ta = tahunAktif(d.tahun);
  if (!ta) return true;
  const n = tahunNama(d.tahun, t.tahunId || k.tahunId);
  return !n || n === teks(ta.nama);
}
export const tugasGuruAktif = (d: Pick<Data, 'tugas' | 'kelas' | 'tahun'>, uid: unknown): Rekaman[] => tugasGuru(d.tugas, uid).filter((t) => berlaku(t, d));
export const tugasMapelAktif = (d: Pick<Data, 'tugas' | 'kelas' | 'tahun'>, id: unknown): Rekaman[] => tugasMapel(d.tugas, id).filter((t) => berlaku(t, d));
/** Jumlah JP mengajar guru pada tugas yang berlaku (akJp). */
export const jp = (d: Pick<Data, 'tugas' | 'kelas' | 'tahun'>, uid: unknown): number => tugasGuruAktif(d, uid).reduce((s, t) => s + (+(t.jp as number) || 0), 0);
/** Peta id siswa ke id rombel aktifnya (akAnggotaPeta). */
export function anggotaPeta(kelas: readonly Rekaman[]): Record<string, string> {
  const m: Record<string, string> = {};
  kelas.forEach((k) => { if (k.aktif === false) return; ((k.anggota as string[] | undefined) || []).forEach((id) => { m[id] = k.id; }); });
  return m;
}
/** Mapel tanpa elemen aktif di bawahnya (akLeaf). */
export const daun = (mapel: readonly Rekaman[], m: Rekaman): boolean => !mapel.some((x) => x.induk === m.id && x.aktif !== false);

/** Kata kunci pendek (3 huruf atau kurang) harus kata utuh, yang lebih panjang cocok pada awal kata. `t` sudah dibungkus spasi (akKataCocok). */
export const kataCocok = (t: string, k: string): boolean => (k.length <= 3 ? t.indexOf(' ' + k + ' ') > -1 : t.indexOf(' ' + k) > -1);
export const norm = (s: unknown): string => teks(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------- Tampilan daftar dan dasbor (E2) ---------- */
/** Akun yang tampil di kartu guru. `kontak` = email, atau angka username bila email kosong (disiapkan js/akademik.js). */
export type AkunGuru = { id: string; nama: string; email?: string; kontak: string; sekolah?: string };
export type ProfilSdm = { nip?: string; nuptk?: string; tugasTambahan?: string };
/** Kode sekolah ke nama pendek, mis. { DF: 'Darul Fatwa', MEDINA: 'Medina' } (padanan SCH_LIST[k].pendek). */
export type PetaSekolah = Record<string, string>;

const kode = (v: unknown): string => teks(v).toUpperCase();
/** Kode sekolah yang dikenal, atau '' (akSek). */
export const sekKode = (peta: PetaSekolah, v: unknown): string => (peta[kode(v)] ? kode(v) : '');
/** Nama pendek sekolah; 'Semua sekolah' bila kosong atau tak dikenal (akSekLabel). */
export const sekLabel = (peta: PetaSekolah, v: unknown): string => (sekKode(peta, v) ? peta[kode(v)] : 'Semua sekolah');

export type KartuGuru = {
  id: string; nama: string; kontak: string; sekolah: string; sekolahNada: 'dasar' | 'warn';
  jp: number; wali: string[]; tambahan: string; mapel: string; adaTugas: boolean;
};
/** Ringkasan tiga angka di atas daftar guru: jumlah guru, yang sudah bertugas, total JP/minggu. */
export function ringkasGuru(d: Pick<Data, 'tugas' | 'kelas' | 'tahun'>, guru: readonly AkunGuru[]): { guru: number; bertugas: number; jp: number } {
  return {
    guru: guru.length,
    bertugas: guru.filter((u) => tugasGuruAktif(d, u.id).length).length,
    jp: guru.reduce((s, u) => s + jp(d, u.id), 0),
  };
}
/** Penyaring pencarian guru: nama atau email, huruf kecil dan tanda baca diabaikan. */
export function saringGuru(guru: readonly AkunGuru[], q: string): AkunGuru[] {
  const k = norm(q);
  return guru.filter((u) => !k || norm(u.nama + ' ' + (u.email || '')).indexOf(k) > -1);
}
/** Isi satu kartu guru. `kelasWali` = rombel yang boleh dipakai untuk label wali (sudah disaring ke sekolah yang sedang dibuka, padanan akOk); bawaan semua rombel. */
export function kartuGuru(d: Data, u: AkunGuru, profil: ProfilSdm | null, sek: PetaSekolah, kelasWali: readonly Rekaman[] = d.kelas): KartuGuru {
  const tg = tugasGuruAktif(d, u.id), nm: string[] = [];
  tg.forEach((t) => { const m = cariId(d.mapel, t.mapelId); if (m) { const n = teks(m.nama); if (nm.indexOf(n) < 0) nm.push(n); } });
  const dikenal = !!sekKode(sek, u.sekolah), semua = kode(u.sekolah) === 'ALL';
  const wali = kelasWali.filter((k) => k.waliId === u.id && k.aktif !== false).map((k) => 'Wali ' + teks(k.nama));
  return {
    id: u.id, nama: u.nama,
    kontak: u.kontak + (profil && profil.nip ? ' · NIP ' + profil.nip : '') + (profil && profil.nuptk ? ' · NUPTK ' + profil.nuptk : ''),
    sekolah: dikenal ? sekLabel(sek, u.sekolah) : semua ? 'Semua sekolah' : 'Sekolah belum diatur',
    sekolahNada: dikenal || semua ? 'dasar' : 'warn',
    jp: jp(d, u.id), wali, tambahan: profil && profil.tugasTambahan ? teks(profil.tugasTambahan) : '',
    mapel: nm.slice(0, 4).join(', ') + (nm.length > 4 ? ' dan ' + (nm.length - 4) + ' lainnya' : ''), adaTugas: nm.length > 0,
  };
}

export type KartuRombel = {
  id: string; nama: string; tingkat: string; sekolah: string; siswa: number; tahun: string; arsip: boolean; wali: string; tugas: string;
};
/** Isi satu kartu rombel. `nama` memetakan id akun ke nama (js/akademik.js memberi '(akun tidak ditemukan)' bila tak ada). */
export function kartuRombel(d: Data, k: Rekaman, jumlahSiswa: number, nama: Record<string, string>, sek: PetaSekolah): KartuRombel {
  const tg = tugasKelas(d.tugas, k.id), ta = cariId(d.tahun, k.tahunId), nmAkun = (id: unknown): string => nama[teks(id)] || '(akun tidak ditemukan)';
  return {
    id: k.id, nama: teks(k.nama), tingkat: teks(k.tingkat), sekolah: sekLabel(sek, k.sekolah), siswa: jumlahSiswa, tahun: ta ? teks(ta.nama) : '', arsip: k.aktif === false,
    wali: k.waliId ? nmAkun(k.waliId) : 'belum ditetapkan',
    tugas: tg.length ? tg.slice(0, 5).map((t) => { const m = cariId(d.mapel, t.mapelId); return (m ? teks(m.nama) : '?') + ' (' + nmAkun(t.guruId) + ')'; }).join('; ') + (tg.length > 5 ? ' dan ' + (tg.length - 5) + ' lainnya' : '') : '',
  };
}
