import { pkToday, pkJam, pkLoadLocal, pkTugasSiswa, pkNm, pkTempatNama, pkHariTempat, pkO } from './dataOrang';
import { pkTglRingkas } from './cetakPkl';
/* Pengingat jurnal (tanpa server push), koreksi absen, dan terima foto absen. Dipindah dari js/pkl.js (tahap 2);
   pewaktu dan penangan ketukan tetap di pkl.js. Nama di `declare` adalah global yang dipanggil saat berjalan. */
type Fungsi = (...a: unknown[]) => unknown;
type Baris = { sid?: string; tanggal?: string; tipe?: string; uji?: unknown };
declare const PklInti: { perluJurnal: Fungsi; lain: Record<'jamPulang' | 'ics' | 'terapkanKoreksi', Fungsi>; lanjut: Record<'waktunyaIngat' | 'pilihanKoreksi' | 'barisKoreksi', Fungsi>; foto: { terima: Fungsi } };
declare const PK: { loaded?: boolean; loading?: unknown };
declare const S: { user: { id: string } | null };
declare const Cloud: { on?: unknown; db?: unknown };
declare const Appwrite: { Query: { equal: (k: string, v: unknown[]) => unknown } };
declare const pkSiswaBukanXII: ((sid: string) => boolean) | undefined;
declare const pkReactMod: (modul: string, glob: string, metode: string, id: string, data: unknown) => string, pkTempatSaya: () => unknown;
declare const isStaff: () => boolean, isLihat: () => boolean, toast: (m: string) => void, render: Fungsi, pkCompress: Fungsi;
/* diimpor, bukan declare: nama global yang sama membuat bundler mengganti nama fungsi di repo.ts */
import { pkRepoDaftar } from './repo';

export function pkJamPulang(tp: unknown) { return PklInti.lain.jamPulang!(tp); }
export function pkPerluJurnal(sid: string) {
  if (typeof pkSiswaBukanXII === 'function' && pkSiswaBukanXII(sid)) return null;
  const g = pkTugasSiswa(sid), d = pkToday(), sama = function (x: Baris) { return x.sid === sid && x.tanggal === d; };
  const tipe = pkList('absen').filter(function (x) { return sama(x) && !x.uji; }).map(function (x) { return x.tipe; });
  return PklInti.perluJurnal(g, d, tipe, pkList('jurnal').some(sama)) ? { tugas: g, tempat: pkById('tempat', g!.tempatId) } : null;
}
export function pkIngatData() { return { perlu: !!pkPerluJurnal(S.user!.id), izin: typeof Notification !== 'undefined' && Notification.permission === 'default' }; }
export function pkIngatHtml() {
  if (!S.user || !pkTugasSiswa(S.user.id)) return '';
  return pkReactMod('js/pkl-siswa-react.js', 'PklSiswa', 'ingat', 'pk-ingat', pkIngatData);
}
/* berkas kalender berulang pada hari kerja bengkel, di jam pulang, sampai PKL selesai */
export function pkIcs(g: unknown, tp: unknown, jadwal: unknown) { return PklInti.lain.ics!(g, tp, jadwal, pkToday(), new Date()) as string; }
export function pkKalender() {
  const g = pkTugasSiswa(S.user!.id);
  if (!g) return;
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([pkIcs(g, pkById('tempat', g.tempatId), pkHariTempat(g.tempatId))], { type: 'text/calendar' }));
  a.href = url; a.download = 'pengingat-jurnal-pkl.ics'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  toast('Buka berkas yang terunduh, lalu simpan ke kalender.');
}
/* notifikasi sekali sehari, setelah jam pulang, selama aplikasi masih terbuka atau saat dibuka lagi */
export function pkIngatCek() {
  try {
    if (!S.user || isStaff() || typeof Notification === 'undefined' || Notification.permission !== 'granted' || !navigator.serviceWorker) return;
    if (!PK.loaded && !PK.loading) pkLoadLocal();
    const p = pkPerluJurnal(S.user.id), kunci = 'tbsm-ingat-jurnal-' + S.user.id;
    if (!PklInti.lanjut.waktunyaIngat!(!!p, pkJam(), function () { return pkJamPulang(p!.tempat); }, localStorage.getItem(kunci), pkToday())) return;
    localStorage.setItem(kunci, pkToday());
    /* jurnal mungkin sudah diisi dari HP lain: satu pembacaan per hari */
    const cek = Cloud.on && Cloud.db && navigator.onLine !== false ? pkRepoDaftar('pkl_catat', [Appwrite.Query.equal('sid', [S.user.id]), Appwrite.Query.equal('jenis', ['jurnal']), Appwrite.Query.equal('tanggal', [pkToday()])]) : Promise.resolve([]);
    cek.catch(function () { return []; }).then(function (L: unknown[]) { if (!L.length) pkIngatKirim(); });
  } catch { /* pengingat tidak boleh mengganggu aplikasi */ }
}
export function pkIngatKirim() {
  try {
    navigator.serviceWorker.ready.then(function (r) { r.showNotification('Jurnal PKL belum diisi', { body: 'Tulis kegiatan hari ini sebelum lupa.', icon: 'assets/icon-192.png', tag: 'jurnal-pkl' }); });
  } catch { /* sama seperti di atas */ }
}
/* Koreksi absen disimpan di pkl_nilai (hanya staf yang bisa membaca). Satu koreksi per siswa per tanggal. */
export const PK_KOREKSI = [['masuk', 'Hadir'], ['izin', 'Izin'], ['sakit', 'Sakit'], ['alpa', 'Tanpa keterangan (batalkan absen)']];
export function pkOptKoreksi() {
  return PklInti.lanjut.pilihanKoreksi!(pkList('tugas'), pkTempatSaya() ? S.user!.id : null, function (v: unknown, l: unknown, ket: unknown) { return pkO(v, l, ket); }, pkNm, pkTempatNama);
}
export function pkTerapkanKoreksi(A: unknown, K: unknown) { return PklInti.lain.terapkanKoreksi!(A, K); }
export function pkKoreksiData(d: unknown) {
  const baris = PklInti.lanjut.barisKoreksi!(pkList('koreksi'), d, PK_KOREKSI, pkNm) as { id?: string; cat: string }[];
  if (typeof pkById !== 'function') return { boleh: !isLihat(), baris };
  /* tanggal dan status salinan untuk siswa ditampilkan supaya kegagalan kirim tidak diam-diam */
  return { boleh: !isLihat(), baris: baris.map((b) => {
    const s = pkById('koreksisiswa', b.id) as { r?: number; d?: number; err?: string } | null;
    const status = s && s.r && !s.d ? 'Terkirim ke siswa' : 'BELUM terkirim ke siswa' + (s && s.err ? ' (' + s.err + ')' : '');
    return { ...b, cat: [pkTglRingkas(d as string), b.cat, status].filter(Boolean).join(' · ') };
  }) };
}
export function pklFotoTerima(file: unknown, inp: unknown) {
  PklInti.foto.terima({ pk: function () { return PK; }, render: function () { render(); }, kecilkan: pkCompress, hariIni: pkToday }, file, inp);
}
