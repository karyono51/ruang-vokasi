// Router Ruang Vokasi (pengganti js/rute.js). Dimuat PALING AKHIR. Global lama dipakai lewat kontrak di bawah.
// Alamat ditulis dengan replaceState agar tombol Kembali HP (back.js) tidak berubah.
// Di Safe Exam Browser / Exambro alamat tidak disentuh (hash Config Key dan startURL harus tetap).
import { alamatDikunci, bersih, idDari, namaHalaman, slugDari, type DaftarMenu } from './alamat';

declare const S: { user?: unknown; tab: string; kelas: string };
declare const V: { mode: string };
declare const MENU_ITEM: DaftarMenu;
// eslint-disable-next-line prefer-const -- global lama yang dibungkus di bawah
declare let render: (...a: unknown[]) => unknown;
declare const toast: (pesan: string) => void;
declare const schCfg: undefined | (() => { nama: string } | null | undefined);
declare const bkUjian: undefined | (() => boolean);
declare const Cloud: undefined | { google?: () => void; acc: { createOAuth2Session(p: string, ok: string, gagal: string): void } };
type Jendela = { SafeExamBrowser?: unknown; CFG?: { EXAMBRO_UA: string; SEB_UA: string }; pubJudul?: () => string };

const TUNGGU = 'tbsm-rute';
const JUDUL_AWAL = document.title;
const w = window as unknown as Jendela;

function kunci() {
  if (w.SafeExamBrowser) return true;
  const penanda = (w.CFG && `${w.CFG.EXAMBRO_UA},${w.CFG.SEB_UA}`) || 'SEB/,SEB_iOS,TBSM-EXAM';
  return alamatDikunci(String(navigator.userAgent || ''), penanda);
}
function simpan(s: string) {
  try { if (s) sessionStorage.setItem(TUNGGU, s); else sessionStorage.removeItem(TUNGGU); } catch { /* penyimpanan ditolak */ }
}
function baca() {
  try { return sessionStorage.getItem(TUNGGU) || ''; } catch { return ''; }
}
function idAktif() {
  if (S.tab === 'lkpd') return `lkpd:${S.kelas}`;
  if (S.tab === 'katalog') return `kelas:${S.kelas}`;
  return S.tab;
}
function tulis(slug: string) {
  const url = location.pathname + location.search + (slug ? `#${slug}` : '');
  if (url !== location.pathname + location.search + location.hash) history.replaceState(history.state, '', url);
}
function sinkron() {
  if (!S.user) return;
  const id = idAktif();
  const nama = V.mode === 'exam' ? 'Penilaian praktik' : V.mode === 'result' ? 'Hasil penilaian' : namaHalaman(MENU_ITEM, id);
  const sk = typeof schCfg === 'function' && schCfg();
  document.title = (nama ? `${nama} | ` : '') + (sk ? sk.nama : 'Ruang Vokasi');
  if (V.mode === 'list' && !kunci()) tulis(slugDari(MENU_ITEM, id));
}
// Buka menu lewat jalur klik yang sama (cek kelas, konfirmasi hasil belum disimpan).
function buka(slug: string) {
  if (!S.user) return;
  const id = slug === 'beranda' ? 'beranda' : idDari(MENU_ITEM, slug);
  const r = id ? document.querySelector<HTMLElement>(`#drawer .srow[data-act="menu"][data-v="${id}"]`) : null;
  if (!r) {
    if (id) toast('Menu itu tidak tersedia untuk peran aktif');
    sinkron();
    return;
  }
  if (id !== idAktif() || V.mode !== 'list') r.click();
  else sinkron();
}

const awal = bersih(MENU_ITEM, location.hash);
if (awal) simpan(awal);
let sedang = false;
let pernahMasuk = false;
let pernahKeluar = false;
const lama = render;
render = function (this: unknown, ...a: unknown[]) {
  const hasil = lama.apply(this, a);
  try {
    if (!S.user) {
      document.title = (w.pubJudul && w.pubJudul()) || JUDUL_AWAL;
      // Keluar: bersihkan alamat agar akun berikutnya mulai dari Beranda.
      if (pernahMasuk) { pernahMasuk = false; pernahKeluar = true; simpan(''); tulis(''); }
    } else {
      pernahMasuk = true;
      const t = sedang ? '' : baca();
      if (t) {
        simpan('');
        sedang = true;
        try { buka(t); } finally { sedang = false; }
      } else if (!sedang) sinkron();
    }
  } catch (e) {
    console.warn('rute', e);
  }
  return hasil;
};
// Alamat diketik atau tautan #... membuat entri riwayat baru (state kosong).
let baru = false;
window.addEventListener('popstate', e => {
  baru = !e.state;
  // Entri lama masih bisa membawa alamat menu sesudah keluar.
  if (!S.user) {
    if (pernahKeluar && !kunci()) setTimeout(() => { if (!S.user) tulis(''); }, 0);
    return;
  }
  if (!baru) setTimeout(() => { try { sinkron(); } catch { /* layar belum siap */ } }, 0);
});
window.addEventListener('hashchange', e => {
  const ketik = baru;
  baru = false;
  if (!S.user || kunci()) return;
  // Siswa yang sedang ujian tidak boleh dipindah lewat alamat.
  if (!ketik || (typeof bkUjian === 'function' && bkUjian())) { sinkron(); return; }
  const s = bersih(MENU_ITEM, e.newURL.includes('#') ? e.newURL : '');
  if (s) buka(s);
  else sinkron();
});
// Login Google: alamat kembali tanpa bagian #; tujuan tetap diingat di sessionStorage.
if (typeof Cloud !== 'undefined') {
  Cloud.google = function (this: NonNullable<typeof Cloud>) {
    const u = location.href.split('#')[0]!;
    this.acc.createOAuth2Session('google', u, u);
  };
}
