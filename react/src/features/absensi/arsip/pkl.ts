/* eslint-disable @typescript-eslint/no-explicit-any -- global aplikasi lama (JavaScript) dan dokumen mentah belum bertipe */
// Arsip absen PKL: hanya di memori, digabung saat dibaca (tidak ikut sinkron). Termasuk hapus absen lewat server.
import { hitungKosong, pesanHapus, tambahHitung, wadah, type D, type Hitung } from './dasar';

// Global aplikasi lama (JavaScript); bentuknya milik inti aplikasi.
declare const Cloud: any, S: any, PK: any, toast: any, render: any, uiOk: any, ldCall: any, schKode: any, schNama: any, actRole: any, isStaff: any, pkOk: any, pkParse: any, pkSaveLocal: any;
declare let viewPkl: any, pkList: any, pkById: any, pkDel: any;

let P = { u: '', st: 0, L: [] as D[], pesan: '', sk: '' };
function akun(): void {
  const u = (S.user && S.user.id) + '|' + actRole();
  if (P.u !== u) P = { u, st: 0, L: [], pesan: '', sk: '' };
}
function muat(): void {
  akun();
  if (!Cloud.on || !S.user || P.st) return;
  const X = P, hasil: D[] = [];
  X.st = 1;
  const ambil = (mulai: number): Promise<unknown> => ldCall({ action: 'baca-arsip-pkl', mulai }).then((r: D) => {
    r.dokumen.forEach((d: D) => { const o = pkParse(d); o.arsip = true; hasil.push(o); });
    return r.lanjut != null ? ambil(r.lanjut) : null;
  });
  ambil(0).then(() => { if (P === X) { X.L = hasil; X.st = 2; X.pesan = ''; render(); } })
    .catch((e: Error) => { if (P === X) { X.st = 3; X.pesan = e.message; render(); } });
}
function hapus(m: string, mulai: number, t: Hitung): Promise<Hitung> {
  return ldCall({ action: 'hapus-arsip', jenis: 'pkl', minggu: m, mulai, sekolah: P.sk }).then((r: D) => {
    const buang = new Set<string>(r.ids);
    PK.D.absen = PK.D.absen.filter((x: D) => !(buang.has(x.id) && !x.d));
    pkSaveLocal();
    tambahHitung(t, r);
    return r.lanjut != null ? hapus(m, r.lanjut, t) : t;
  });
}
const tanpaInternet = () => navigator.onLine === false || /failed to fetch|networkerror|load failed/i.test(P.pesan);
function pemberitahuan(): string {
  if (P.st === 2) return '';
  const gagal = P.st === 3;
  return wadah('ar-pkl', 'arsipPkl', {
    gagal, teks: !gagal ? 'Memuat arsip absen dari Drive…' : tanpaInternet() ? 'Sedang tidak tersambung internet. Riwayat dan rekap lama mungkin belum lengkap.' : `Arsip absen gagal dimuat, riwayat dan rekap bisa belum lengkap (${P.pesan})`,
  });
}

export function pasangPkl(): void {
  if (typeof pkList === 'function') {
    const list = pkList;
    pkList = (k: string) => {
      const L: D[] = list(k);
      if (k !== 'absen' || !S.user) return L;
      akun();
      const ada = new Set(PK.D.absen.map((x: D) => x.id));
      return L.concat(P.L.filter(x => !ada.has(x.id) && pkOk(x) && (isStaff() || x.sid === S.user.id)));
    };
  }
  if (typeof pkById === 'function') {
    const byId = pkById;
    pkById = (k: string, id: string) => byId(k, id) || (k === 'absen' ? P.L.find(x => x.id === id) || null : null);
  }
  if (typeof viewPkl === 'function') {
    const view = viewPkl;
    viewPkl = function (this: unknown, ...a: unknown[]) {
      const h: string = view.apply(this, a);
      if (!Cloud.on) return h;
      akun();
      if (!P.st) setTimeout(muat, 0);
      return pemberitahuan() + h;
    };
  }
  /* ekspor dan cetak ditahan selama arsip belum lengkap */
  document.addEventListener('click', e => {
    if (S.tab !== 'pkl' || !Cloud.on || P.st === 2) return;
    if ((e.target as HTMLElement | null)?.closest?.('[data-act^="pkl-xls"],[data-act^="pkl-pdf"],[data-act^="pko"],[data-arxls="pkl"]')) {
      e.preventDefault(); e.stopImmediatePropagation(); toast('Tunggu arsip absen selesai dimuat, atau ketuk Coba lagi.');
    }
  }, true);
  /* Hapus absen (admin) lewat server: selfie, dokumen Appwrite, dan salinan di arsip Drive. */
  if (typeof pkDel === 'function') {
    const del = pkDel;
    pkDel = (k: string, id: string) => {
      const sama = (x: D) => x.id === id;
      const a = k === 'absen' && (P.L.find(sama) || (Cloud.on && PK.D.absen.find((x: D) => sama(x) && x.r)));
      if (!a) return del(k, id);
      toast('Menghapus data dan foto…');
      return ldCall({ action: 'hapus-dok-arsip', id, tanggal: a.tanggal, sekolah: schKode() }).then(() => {
        const beda = (x: D) => x.id !== id;
        P.L = P.L.filter(beda); PK.D.absen = PK.D.absen.filter(beda); pkSaveLocal(); toast('Data absen dihapus.');
      }).catch((e: Error) => toast('Hapus gagal: ' + e.message));
    };
  }
  document.addEventListener('click', e => {
    const b = (e.target as HTMLElement | null)?.closest?.('[data-arpklhapus],[data-arpsegar]') as HTMLButtonElement | null;
    if (!b) return;
    if (b.dataset.arpsegar) { P.st = 0; render(); return; }
    if (actRole() !== 'admin') return;
    const m = b.dataset.arpklhapus!, sk = schKode(), sn = schNama();
    if (!sk) return toast('Pilih sekolah dulu.');
    if (!uiOk('arpkl' + sk + m, `Hapus absen PKL ${sn} minggu ${m} dari Appwrite?\nData tetap ada di arsip Drive. Penghapusan tidak bisa dibatalkan.`, b, { ok: 'Hapus', cancel: 'Batal', danger: true })) return;
    b.disabled = true; P.st = 0; muat();
    const X = P;
    X.sk = sk;
    new Promise<void>((ok, no) => {
      let n = 0;
      (function tunggu() {
        if (X.st === 2) return ok();
        if (X.st === 3 || ++n > 120) return no(new Error('arsip belum terbaca, penghapusan dibatalkan.'));
        setTimeout(tunggu, 500);
      })();
    }).then(() => hapus(m, 0, hitungKosong()))
      .then(r => { toast(pesanHapus(sn, 'catatan', r)); render(); })
      .catch((x: Error) => toast('Hapus gagal: ' + x.message)).then(() => { b.disabled = false; });
  });
}
