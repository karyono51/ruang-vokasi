// Logika panel Pengaturan LKPD untuk guru dan admin (padanan js/lkpd-mode.js: pembuka panel di penangan `lkm-open`, lkmApply, lkmSave, penangan `lkm-mode`, `lkm-foto-*`,
// `lkm-clear`, dan perubahan isian `data-lkm`; js/lkpd-pandu.js: lkpTerapkanPaket dan lkpRingkas). Fungsi murni: modul dan draf diberikan lewat argumen, hasilnya objek
// baru (draf lama tidak diubah), tidak membaca LKM, S, atau global lain. Penyimpanan (lkModuleStore), toast, dan render tetap di JS lama.
// Dibuktikan sama dengan JavaScript lama oleh tools/uji-lkpd-pengaturan.mjs. Impor hanya tipe (dihapus saat dijalankan), jadi tetap terbaca langsung oleh Node dan Vitest.
import type { KonfigLkpd, ModulDaftar } from './daftar';

// Salinan kecil dari waktuMs di daftar.ts: impor nilai dari berkas lain tidak bisa dibaca langsung oleh Node tanpa ekstensi.
const waktuMs = (s: unknown): number => {
  const t = s ? new Date(s as string).getTime() : 0;
  return isNaN(t) ? 0 : t;
};

/** Draf pengaturan yang sedang diedit (LKM.d). Nilai bisa berupa teks karena berasal dari isian formulir. */
export type DrafPengaturan = Record<string, unknown>;
export type JenisPaket = 'latihan' | 'ujian';
export type RencanaSimpan = { id: string; penuh: boolean };

/** Draf awal saat panel dibuka (padanan penangan `lkm-open`). `konfig` = konfigurasi yang berlaku bagi guru (konfigBerlaku(m, true, null)). */
export function pengaturanAwal(m: ModulDaftar, konfig: KonfigLkpd): DrafPengaturan {
  return {
    tampil: m.status === 'published' && m.active !== false,
    mode: konfig.mode,
    maxTry: konfig.maxTry,
    showKey: konfig.showKey,
    hideTeori: konfig.hideTeori,
    hideLangkah: konfig.hideLangkah,
    hidePetunjuk: konfig.hidePetunjuk,
    tahap: konfig.tahap,
    gKali: konfig.gKali,
    fotoUjian: konfig.fotoUjian,
    pandu: konfig.pandu,
    buka: konfig.buka,
    tutup: konfig.tutup,
    semua: false,
    fotoWajib: Array.isArray(m.fotoWajib) ? (m.fotoWajib as unknown[]).slice() : [],
    kunci: m.kunci !== false,
    pertBuka: parseInt(String(m.pertBuka), 10) || 0,
  };
}

/** Paket cepat Latihan atau Ujian: mengisi semua aturan sekaligus; jadwal dan status tampil tidak diubah (padanan lkpTerapkanPaket). */
export function terapkanPaket(d: DrafPengaturan, jenis: string): DrafPengaturan {
  const n: DrafPengaturan = { ...d };
  if (jenis === 'latihan') {
    n.mode = 'latihan'; n.maxTry = 0; n.showKey = true; n.pandu = true; n.fotoUjian = false; n.tahap = false; n.gKali = 1;
  } else {
    n.mode = 'ujian'; n.maxTry = 1; n.showKey = false; n.hideTeori = true; n.hideLangkah = true; n.hidePetunjuk = true; n.fotoUjian = true;
    if (!n.gKali) n.gKali = 1;
  }
  return n;
}

/** Butir ringkasan efek untuk siswa, dari pilihan yang sedang diatur (belum tersimpan). Tiap butir berupa fragmen HTML dengan <b>; tanpa teks dari pengguna (padanan lkpRingkas). */
export function ringkasanSiswa(m: { checks: readonly unknown[] }, d: DrafPengaturan): string[] {
  const li: string[] = [];
  const mx = parseInt(String(d.maxTry), 10) || 0;
  const fw = Array.isArray(d.fotoWajib) ? d.fotoWajib.length : 0;
  if (d.mode === 'latihan') {
    li.push('Boleh diulang tanpa batas; nilai <b>tidak masuk</b> Rekap nilai');
    li.push('Kunci dan pembahasan: <b>' + (d.showKey ? 'tampil' : 'tidak tampil') + '</b>');
    li.push('Panduan bertahap dan Bantuan angka acuan: <b>' + (d.pandu !== false ? 'aktif' : 'mati') + '</b>');
    li.push('Prasyarat masuk soal: <b>tampil</b>; Evaluasi: <b>tidak tampil</b> (hanya di Ujian)');
  } else {
    li.push('Kesempatan mengirim: <b>' + (mx ? mx + ' kali' : 'tidak terbatas') + '</b>; nilai <b>masuk</b> Rekap nilai dan dikoreksi guru');
    const h = [d.hideTeori && 'teori', d.hideLangkah && 'penjelasan langkah', d.hidePetunjuk && 'petunjuk komponen', 'angka acuan'].filter(Boolean);
    li.push('Disembunyikan: <b>' + h.join(', ') + '</b>');
    li.push('Prasyarat masuk soal: <b>tidak tampil</b> (hanya di Latihan); Evaluasi: <b>tampil</b> setelah praktik diverifikasi guru');
    li.push('Foto bukti: <b>' + (d.fotoUjian ? 'wajib pada semua ' + m.checks.length + ' komponen' : fw ? 'wajib pada ' + fw + ' komponen' : 'opsional') + '</b>');
    li.push('Alur: <b>' + (d.tahap ? 'Latihan dulu (KKM ' + (Number(d.gKali) === 2 ? '2 kali berturut-turut' : '1 kali') + '), lalu otomatis Ujian di LKPD ini' : 'langsung Ujian') + '</b>');
  }
  li.push('Status: <b>' + (d.tampil ? 'tampil ke siswa' : 'draft (disembunyikan)') + '</b>' + (d.buka || d.tutup ? '; terjadwal' : ''));
  return li;
}

/** Pesan kesalahan bila jadwal tidak masuk akal; kosong bila boleh disimpan (padanan pemeriksaan di lkmSave). */
export const kesalahanJadwal = (d: DrafPengaturan): string => (d.buka && d.tutup && waktuMs(d.tutup) <= waktuMs(d.buka) ? 'Waktu tutup harus setelah waktu buka' : '');

/** Salinan modul dengan pengaturan diterapkan. `penuh` = LKPD yang sedang diedit (semua bidang, termasuk tampil, jadwal, tahap, foto wajib, kunci); bukan penuh = LKPD lain di kelas yang sama saat "terapkan ke semua" (hanya mode, kesempatan, pembahasan, dan foto Ujian). Padanan lkmApply tanpa penyimpanan. */
export function terapkanPengaturan(src: Record<string, unknown>, d: DrafPengaturan, penuh: boolean): Record<string, unknown> {
  const cp: Record<string, unknown> = { ...src };
  delete cp.r;
  delete cp.d;
  cp.mode = d.mode;
  cp.maxTry = Math.max(0, parseInt(String(d.maxTry), 10) || 0);
  cp.showKey = !!d.showKey;
  cp.hideTeori = !!d.hideTeori;
  cp.hideLangkah = !!d.hideLangkah;
  cp.hidePetunjuk = !!d.hidePetunjuk;
  cp.fotoUjian = !!d.fotoUjian;
  cp.pandu = d.pandu !== false;
  if (penuh) {
    delete cp.gerbang;
    if (d.mode === 'ujian' && d.tahap) {
      cp.tahap = true;
      cp.gKali = parseInt(String(d.gKali), 10) === 2 ? 2 : 1;
    } else {
      delete cp.tahap;
      delete cp.gKali;
    }
  }
  if (penuh && d.kunci !== undefined) {
    cp.kunci = !!d.kunci;
    cp.pertBuka = Math.max(0, parseInt(String(d.pertBuka), 10) || 0);
  }
  if (penuh) {
    cp.fotoWajib = ((d.fotoWajib as number[]) || []).filter((i) => (cp.checks as unknown[])[i]).sort((a, b) => a - b);
    cp.status = d.tampil ? 'published' : 'draft';
    cp.active = !!d.tampil;
    if (d.buka) cp.buka = d.buka;
    else delete cp.buka;
    if (d.tutup) cp.tutup = d.tutup;
    else delete cp.tutup;
  }
  return cp;
}

/** Urutan penyimpanan saat tombol Simpan: LKPD yang diedit lebih dulu (penuh), lalu bila "terapkan ke semua", LKPD lain di kelas itu (padanan lkmSave). */
export function rencanaSimpan(idDiedit: string, modulKelas: readonly { id: string }[], semua: unknown): RencanaSimpan[] {
  const r: RencanaSimpan[] = [{ id: idDiedit, penuh: true }];
  if (semua) modulKelas.forEach((x) => { if (x.id !== idDiedit) r.push({ id: x.id, penuh: false }); });
  return r;
}
export const pesanSimpan = (jumlah: number): string => (jumlah > 1 ? 'Pengaturan diterapkan ke ' + jumlah + ' LKPD' : 'Pengaturan tersimpan');

/* ---------- Perubahan kecil pada draf (penangan klik dan ubah di panel) ---------- */
/** Isian formulir `data-lkm`: kotak centang menyimpan true atau false, isian lain menyimpan teksnya. */
export const ubahIsian = (d: DrafPengaturan, nama: string, nilai: unknown): DrafPengaturan => ({ ...d, [nama]: nilai });
export const pilihMode = (d: DrafPengaturan, mode: string): DrafPengaturan => ({ ...d, mode });
export const kosongkanJadwal = (d: DrafPengaturan): DrafPengaturan => ({ ...d, buka: '', tutup: '' });
/** Centang atau lepas satu komponen yang wajib foto (kotak `data-lkm-foto`). */
export function ubahFotoWajib(d: DrafPengaturan, indeks: number, centang: boolean): DrafPengaturan {
  const w = ((d.fotoWajib as number[]) || []).filter((x) => x !== indeks);
  if (centang) w.push(indeks);
  return { ...d, fotoWajib: w };
}
export const fotoWajibSemua = (d: DrafPengaturan, checks: readonly unknown[]): DrafPengaturan => ({ ...d, fotoWajib: checks.map((_c, i) => i) });
export const fotoWajibKosong = (d: DrafPengaturan): DrafPengaturan => ({ ...d, fotoWajib: [] });
