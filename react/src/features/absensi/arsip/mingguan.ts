/* eslint-disable @typescript-eslint/no-explicit-any -- global aplikasi lama (JavaScript) dan dokumen mentah belum bertipe */
// Evaluasi absensi mingguan (harian dan PKL) serta baca dan hapus arsip harian di Drive.
import { lebihBaru } from '../../absen-selfie/harian';
import { lembarMinggu, tanggalMinggu, type Lembar, type SiswaMinggu } from './lembarMinggu';
import { akhir, hitungKosong, pesanHapus, senin, tambahHitung, tglPanjang, wadah, ymd, type D, type Hitung } from './dasar';

// Global aplikasi lama (JavaScript); bentuknya milik inti aplikasi.
declare const Cloud: any, S: any, PK: any, AKA: any, AB: any, PklInti: any, XLSX: any, toast: any, render: any, save: any, uiConfirm: any, uiOk: any, ldCall: any, fromDoc: any, schKode: any, schNama: any, schObsList: any, pkNm: any, pkKl: any, abPay: any, abSiswaKelas: any, abSiswaAll: any, abGuru: any, abHubin: any, abPunyaWali: any, abSheetData: any, abUrut: any, abDocId: any, abRec: any, akaMuat: any, abNis: any, abRombelNama: any, abTanda: any, akunHitung: any;
declare let abViewRekap: any, abRekapData: any, abXls: any, abSet: any, pkTabRekap: any, pkList: any;

const AR = { m: {} as D, doc: {} as D, st: {} as D, pesan: '', u: '', sk: '' };

/* sama dengan rekap bulanan: manual, scan, dan selfie menjadi satu data per hari */
function sesi(awal: string, U: D): D[] {
  const z = akhir(awal);
  const L = (typeof schObsList === 'function' ? schObsList(S.observasi || []) : S.observasi || [])
    .filter((r: D) => { const t = String(r.tanggal); return r.tipe === 'absen' && r.kategori === 'hadir' && t >= awal && t <= z; })
    .map((r: D) => ({ r: { tanggal: String(r.tanggal), guru: r.guru }, rows: abPay(r).rows }));
  const A = typeof PklInti !== 'undefined' && PklInti.absen;
  if (!A || !A.satuData) return L;
  const siswa: D[] = typeof abSiswaKelas === 'function' ? abSiswaKelas() : typeof abSiswaAll === 'function' ? abSiswaAll() : [];
  const ang = new Set(siswa.map(u => u.id));
  const selfie = pkList('absenkelas').filter((x: D) => ang.has(x.sid) && x.tanggal >= awal && x.tanggal <= z);
  return A.satuData(L, selfie, (id: string) => !!U[id] && (typeof abGuru !== 'function' || !abGuru() || ang.has(id)));
}
const petaUser = (): D => Object.fromEntries((S.users || []).map((u: D) => [u.id, u]));

/* dokumen yang masih ada di Appwrite diutamakan; arsip hanya mengisi yang sudah dihapus */
function denganArsip<T>(fn: () => T): T {
  const asli: D[] = S.observasi || [], ada = new Set(asli.map(r => r.id));
  S.observasi = asli.concat(Object.keys(AR.doc).filter(id => !ada.has(id)).map(id => AR.doc[id]));
  try { return fn(); } finally { S.observasi = asli; }
}

/** Satu baris per siswa. Aturan hitung di features/pkl/evaluasi.ts. */
export function hitung(j: string, awal: string): D[] {
  if (j !== 'harian') return PklInti.evaluasiPkl(pkList('absen'), awal, (a: D) => ({ nama: pkNm(a), kelas: pkKl(a) }));
  return denganArsip(() => {
    const U = petaUser();
    return PklInti.evaluasiHarian(sesi(awal, U).map(s => ({ tanggal: s.r.tanggal, baris: s.rows })), awal,
      (id: string) => { const u = U[id]; return u && { nama: u.nama, kelas: u.kelas || '' }; });
  });
}

const dataUji = (m: string): number => pkList('absen').filter((a: D) => a.uji && a.tanggal >= m && a.tanggal <= akhir(m)).length;
export function kartu(j: 'harian' | 'pkl'): string {
  const m: string = AR.m[j] || (AR.m[j] = senin()), n = hitung(j, m).length, uji = j === 'pkl' ? dataUji(m) : 0;
  return wadah('ar-kartu-' + j, 'evaluasi', {
    jenis: j, minggu: m, pesan: j === 'harian' ? AR.pesan : '', admin: S.role === 'admin' && !!Cloud.on,
    ket: `${tglPanjang(m)} s.d. ${tglPanjang(akhir(m))} · ${n} siswa tercatat${uji ? ` (+${uji} data uji, ikut diarsipkan)` : ''}${j === 'pkl' ? '. Alpa PKL tidak dihitung di sini.' : ''}`,
  });
}

function seninBulan(b: string): string[] {
  const a: string[] = [], d = new Date(senin(b + '-01') + 'T00:00:00');
  for (;;) { const y = ymd(d); if (y.slice(0, 7) > b) return a; a.push(y); d.setDate(d.getDate() + 7); }
}
function muat(minggu: string[]): Promise<boolean | undefined> {
  if (!Cloud.on || !S.user) return Promise.resolve(false);
  const u = S.user.id + '|' + S.role;
  if (AR.u !== u) { AR.u = u; AR.doc = {}; AR.st = {}; }
  const perlu = minggu.filter(w => !AR.st[w]);
  if (!perlu.length) return Promise.resolve(false);
  perlu.forEach(w => { AR.st[w] = 1; });
  AR.pesan = 'Memuat arsip dari Drive…';
  return ldCall({ action: 'baca-arsip', minggu: perlu }).then((r: D) => {
    if (AR.u !== u) return;
    r.dokumen.forEach((d: D) => { AR.doc[d.$id] = fromDoc(d); });
    perlu.forEach(w => { AR.st[w] = 2; });
    AR.pesan = ''; render(); return true;
  }).catch((x: Error) => {
    perlu.forEach(w => { AR.st[w] = 3; });
    AR.pesan = `Arsip Drive gagal dimuat, rekap bisa belum lengkap. Ketuk tombol segarkan arsip. (${x.message})`;
    render();
  });
}

/* ekspor Excel harian: jangan diam-diam membuat berkas tanpa data arsip */
function siapEkspor(minggu: string[]): Promise<boolean> {
  if (!Cloud.on) return Promise.resolve(true);
  const sf = minggu.length && typeof AKA !== 'undefined' ? AKA.st : 0;
  const tunda = (p: string) => { toast(p); return Promise.resolve(false); };
  if (minggu.length && (sf === 1 || (typeof PK !== 'undefined' && PK.loading))) return tunda('Absen selfie masih dimuat, coba lagi sebentar.');
  if (sf === 3) return uiConfirm('Arsip selfie gagal dimuat, isi Excel bisa belum lengkap. Tetap ekspor?', { ok: 'Ekspor' });
  if (minggu.some(w => AR.st[w] === 1)) return tunda('Arsip masih dimuat, coba lagi sebentar.');
  if (!minggu.some(w => AR.st[w] === 3)) return Promise.resolve(true);
  return uiConfirm('Arsip Drive gagal dimuat, isi Excel bisa belum lengkap. Tetap ekspor?', { ok: 'Ekspor' });
}

function isiMinggu(j: string, m: string): Lembar[] {
  const U = petaUser(), h = j === 'harian';
  const orang = (u: D): SiswaMinggu => ({ id: u.id, nis: abNis(u), nama: u.nama, kelas: abRombelNama(u) });
  const sel = new Map<string, { s: string; t?: number }>(), hari = new Set<string>();
  const isi = (sid: string, t: string, x: { s: string; t?: number }) => {
    const k = `${sid}|${t}`;
    hari.add(t);
    if (lebihBaru(x, sel.get(k))) sel.set(k, x);
  };
  let siswa: D[];
  if (h) {
    denganArsip(() => sesi(m, U).forEach((r: D) => Object.entries(r.rows).forEach(([id, x]) => isi(id, r.r.tanggal, x as { s: string; t?: number }))));
    siswa = abSiswaKelas().filter((u: D) => typeof akunHitung !== 'function' || akunHitung(u));
  } else {
    const ikut = new Set<string>();
    pkList('absen').forEach((a: D) => {
      const k = a.tipe === 'masuk' ? 'H' : a.tipe === 'sakit' ? 'S' : a.tipe === 'izin' ? 'I' : '';
      if (a.uji || !k || a.tanggal < m || a.tanggal > akhir(m)) return;
      ikut.add(a.sid); hari.add(a.tanggal);
      if (!sel.has(`${a.sid}|${a.tanggal}`)) sel.set(`${a.sid}|${a.tanggal}`, { s: k });
    });
    siswa = [...ikut].map(id => U[id]).filter(Boolean);
  }
  return lembarMinggu(siswa.sort(abUrut).map(orang), tanggalMinggu(m, t => hari.has(t)),
    (sid, t) => sel.get(`${sid}|${t}`)?.s || (h && abTanda(sid, t) ? 'PKL' : '–'), tglPanjang, h);
}

function xlsMingguan(j: string, m: string): void {
  const L = hitung(j, m);
  if (!L.length) return toast('Belum ada data pada minggu ini.');
  if (typeof XLSX === 'undefined') return toast('Pustaka Excel belum termuat.');
  const h = j === 'harian';
  const wb = XLSX.utils.book_new();
  for (const l of isiMinggu(j, m)) {
    const w = XLSX.utils.aoa_to_sheet(l.isi);
    w['!cols'] = l.isi[0]!.map((_, i) => ({ wch: i === 2 ? 30 : i === 1 ? 14 : i === 0 ? 5 : 11 }));
    XLSX.utils.book_append_sheet(wb, w, l.nama);
  }
  if (h && typeof abSheetData === 'function') {
    const U = petaUser();
    denganArsip(() => XLSX.utils.book_append_sheet(wb, abSheetData(sesi(m, U), (S.users || []).slice().sort(abUrut)), 'Data'));
  }
  XLSX.writeFile(wb, `Absensi-${j}-${m}.xlsx`);
}

export function hapus(m: string, mulai: number, t: Hitung): Promise<Hitung> {
  return ldCall({ action: 'hapus-arsip', minggu: m, mulai, sekolah: AR.sk }).then((r: D) => {
    const buang = new Set<string>(r.ids);
    S.observasi = (S.observasi || []).filter((x: D) => !(x.tipe === 'absen' && buang.has(x.id) && !x.d));
    save();
    tambahHitung(t, r);
    return r.lanjut != null ? hapus(m, r.lanjut, t) : t;
  });
}

/** Membungkus layar lama menu Absensi: kartu evaluasi, data arsip pada rekap, dan penjaga sesi terarsip. */
export function pasangBungkus(): void {
  if (typeof abRekapData === 'function') { const rd = abRekapData; abRekapData = () => denganArsip(rd); }
  if (typeof abViewRekap === 'function') {
    const view = abViewRekap;
    abViewRekap = () => {
      const h: string = view() + (typeof abPunyaWali !== 'function' || (abPunyaWali() && !abHubin()) ? kartu('harian') : '');
      /* arsip absen selfie ikut satu data rekap */
      if (Cloud.on && S.user && typeof akaMuat === 'function' && AKA.st === 0) akaMuat().then(() => { if (S.tab === 'absensi' && AB.tab === 'rekap') render(); });
      setTimeout(() => { muat(seninBulan(AB.rk.bulan)).then(() => muat([AR.m.harian])); }, 0);
      return h + wadah('ar-segar', 'segarArsip', {});
    };
  }
  if (typeof pkTabRekap === 'function') { const rk = pkTabRekap; pkTabRekap = () => kartu('pkl') + rk(); }
  if (typeof abXls === 'function') { const xls = abXls; abXls = () => siapEkspor(seninBulan(AB.rk.bulan)).then(ok => { if (ok) xls(); }); }
  /* sesi yang sudah dipindah ke arsip tidak boleh dibuat ulang sebagian */
  if (typeof abSet === 'function') {
    const set = abSet;
    abSet = (...a: unknown[]) => {
      const [rb, t, j] = a;
      if (AR.doc[abDocId(rb, t, j)] && !abRec(rb, t, j)) { toast('Sesi ini sudah diarsipkan dan tidak bisa diubah.'); return false; }
      return set(...a);
    };
  }
}

const cari = (e: Event, s: string) => (e.target as HTMLElement | null)?.closest?.(s) as HTMLButtonElement | null;

export function pasangPendengar(): void {
  document.addEventListener('change', e => {
    const t = e.target as HTMLInputElement | null;
    if (t?.dataset?.ar && t.value) { AR.m[t.dataset.ar] = senin(t.value); render(); }
  });
  document.addEventListener('click', e => {
    const b = cari(e, '[data-arxls],[data-arkirim]');
    if (!b) return;
    const j = (b.dataset.arxls || b.dataset.arkirim)!, m: string = AR.m[j];
    if (b.dataset.arxls) { void siapEkspor(j === 'harian' ? [m] : []).then(ok => { if (ok) xlsMingguan(j, m); }); return; }
    b.disabled = true;
    ldCall({ action: 'arsip-absen', jenis: j, minggu: m, sekolah: schKode() }).then((r: D) => {
      toast((r.jumlah ? `Terarsip dan terverifikasi: ${r.jumlah} dokumen ${schNama()}${r.berkas ? ` dalam ${r.berkas} berkas rombel` : ''}.` : `Tidak ada data ${schNama()} untuk diarsipkan.`)
        + (r.dibaca != null ? ` Dibaca dari Appwrite: ${r.dibaca} dokumen${r.penyaring === 'penuh' ? ' (kueri ditolak, pembacaan penuh)' : ''}.` : ''));
    }).catch((x: Error) => toast('Arsip gagal: ' + x.message)).then(() => { b.disabled = false; });
  });
  document.addEventListener('click', e => {
    const b = cari(e, '[data-arhapus],[data-arsegar]');
    if (!b) return;
    if (b.dataset.arsegar) { AR.st = {}; AR.doc = {}; AR.pesan = ''; if (typeof AKA !== 'undefined') AKA.st = 0; render(); return; }
    const m = b.dataset.arhapus!, sk = schKode(), sn = schNama();
    if (!sk) return toast('Pilih sekolah dulu.');
    if (!uiOk('arhapus' + sk + m, `Hapus absensi harian ${sn} minggu ${m} dari Appwrite?\nData tetap ada di arsip Drive. Penghapusan tidak bisa dibatalkan, dan sesi tidak bisa diubah lagi.`, b, { ok: 'Hapus', cancel: 'Batal', danger: true })) return;
    b.disabled = true; AR.sk = sk; delete AR.st[m];
    muat([m]).then(() => {
      if (AR.st[m] !== 2) throw new Error('arsip belum terbaca di aplikasi, penghapusan dibatalkan.');
      return hapus(m, 0, hitungKosong());
    }).then(r => { toast(pesanHapus(sn, 'sesi', r)); render(); })
      .catch((x: Error) => toast('Hapus gagal: ' + x.message)).then(() => { b.disabled = false; });
  });
}
