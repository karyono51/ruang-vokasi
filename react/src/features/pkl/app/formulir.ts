import { pkToday, pkFotoSrc, pkPut, pkUser, pkTugasSiswa, pkNm, pkKl, PK_HARI, pkNilaiAkhir, pkPredikat, pkO, pkNorm, pkFlat, pkOptSiswa, pkOptTempat, pkOptGuru, PK_NEGERI, PK_STATUS, PK_VERIF, PK_MODE } from './dataOrang';
import { pkSet } from './siswaAlat';
/* Formulir PKL: susun tampilan, buka, dan simpan. Dipindah dari js/pkl.js (tahap 1); penangan ketukan tetap di pkl.js.
   Nama di `declare` adalah global dari pkl.js dan berkas lama lain, dipanggil saat berjalan. */
type Obj = Record<string, unknown>;
type Fungsi = (...a: unknown[]) => unknown;
type Inti = Record<string, unknown> & Record<'tombolForm' | 'sesiForm' | 'isiForm', Record<string, Fungsi>>;
type Isian = { t: string; k: string; l: string };
declare const PklInti: Inti & Record<'skemaFormulir' | 'susunKolom' | 'nilaiAwal' | 'kepalaFormulir' | 'siapkanSimpan', Fungsi>;
declare const PK: { fk: string; f: (Obj & { id?: string }) | null; fno?: number; ft?: string; pesanUntuk?: string; simpan?: unknown; msg?: string; formulir?: unknown };
declare const S: { user: { id: string } | null };
declare const PK_KOREKSI: unknown, PK_DRAF: unknown;
declare const pkTP: Fungsi, pkOptKoreksi: () => ({ v: unknown } | null)[], pkbOptUntuk: Fungsi;
declare const pkFotoWajib: (k: string) => boolean, svg: Fungsi, esc: Fungsi, ICO: Record<string, string | undefined>;
declare const pkHanyaBimbingan: () => boolean;
declare const pkReact: (metode: string, id: string, data: unknown) => string;
declare const pkSidSaya: () => Obj, pkTempatSaya: () => unknown[], pkLokData: Fungsi, pkSuratData: Fungsi;
declare const uid: Fungsi, actRole: Fungsi, isStaff: Fungsi, pkBolehJurnal: Fungsi, pkBolehTempatkan: Fungsi;
declare const pkLokTempel: Fungsi, pkLokPendek: Fungsi;
declare const render: Fungsi, toast: Fungsi, pkbKirim: Fungsi, pkLokBuka: Fungsi, pkDrafHapus: Fungsi;

export function pkSchema(k: string) {
  return PklInti.skemaFormulir(k, { tp: pkTP(), optSiswa: pkOptSiswa, optTempat: pkOptTempat, optGuru: pkOptGuru, optKoreksi: pkOptKoreksi, optUntuk: function () { return pkbOptUntuk(); },
    koreksi: PK_KOREKSI, negeri: PK_NEGERI, hari: PK_HARI, status: PK_STATUS, mode: PK_MODE, verif: PK_VERIF });
}
export function pkKolom(fl: Isian, val: unknown, f?: Obj) {
  if (fl.t === 'foto') {
    const v = val == null ? '' : val;
    return { t: 'html', k: fl.k, html: PklInti.isiForm.foto!(fl.l, v, pkFotoWajib('jurnal'), v ? pkFotoSrc({ id: (f && f.id) || '', foto: v }) : '', svg(ICO.camera || '', 18), esc) };
  }
  const kolom = PklInti.susunKolom({ norm: pkNorm, datar: pkFlat, opsi: pkO }, fl, val, f || {}) as Obj;
  /* Kalender libur bengkel ikut menampilkan libur sekolah dari Pengaturan PKL. */
  return fl.k === 'libur' ? { ...kolom, umum: pkSet().libur || '' } : kolom;
}
export function pkDefault(k: string) {
  const u = PK.pesanUntuk;
  if (k === 'info') PK.pesanUntuk = '';
  return PklInti.nilaiAwal(k, { hariIni: pkToday(), guruSendiri: pkHanyaBimbingan() ? S.user!.id : '', tanggalDipilih: PK.ft, pesanUntuk: u });
}
export const PK_JUDUL = { koreksi: 'Koreksi absen', tempat: 'Tempat PKL', tugas: 'Penempatan siswa', jurnal: 'Jurnal kegiatan', jurnalcat: 'Catatan jurnal', kunjungan: 'Monitoring PKL', nilai: 'Nilai PKL', info: 'Pesan ke siswa' };
export function pkTombolData(aksi: string, label: string) { return { aksi, label, sibuk: !!PK.simpan, pesan: PK.msg || '' }; }
export function pkAksiAtas(aksi: string, label: string) { return pkReact('tombol', 'pk-tombol', function () { return pkTombolData(aksi, label); }); }
export function pkNilaiTeks(f: unknown) { return PklInti.isiForm.nilaiTeks!(pkNilaiAkhir(f), pkPredikat); }
export function pkFormView() {
  const k = PK.fk, F = pkSchema(k), f: Obj & { id?: string } = PK.f || {};
  let h = PklInti.kepalaFormulir(k, f, PK_JUDUL, function () { return pkHanyaBimbingan() && !(k === 'nilai' ? Object.keys(pkSidSaya()).length : pkTempatSaya().length); }, esc) as string;
  const kolom = PklInti.tombolForm.susunIsian!(k, F, function (fl: unknown) { const x = fl as Isian; return pkKolom(x, f[x.k], f); }, function () { return pkLokData(); }, function () { return pkSuratData(f); });
  PK.formulir = kolom;
  h += pkReact('formulir', 'pk-formulir', { id: k + ':' + (f.id || '') + ':' + (PK.fno || 0), kolom });
  if (k === 'nilai') h += '<div class="note" id="pk-na">' + pkNilaiTeks(f) + '</div>';
  return h + pkAksiAtas('pkl-save', k === 'info' ? 'Kirim' : 'Simpan') + '</div>';
}
export function pkEnvSimpan() {
  const me = S.user!;
  return { me, uid, hariIni: pkToday, peran: actRole, staf: isStaff, hanyaBimbingan: pkHanyaBimbingan,
    skema: pkSchema, fotoWajib: function () { return pkFotoWajib('jurnal'); }, bolehJurnal: function (t: unknown) { return pkBolehJurnal(me.id, t); },
    bolehTempatkan: pkBolehTempatkan, sidSaya: pkSidSaya, daftar: pkList, cari: pkById, user: pkUser, tugasSiswa: pkTugasSiswa,
    bolehKoreksi: function (sid: unknown) { return pkOptKoreksi().some(function (x) { return x && x.v === sid; }) || !!pkTugasSiswa(sid); },
    nama: pkNm, kelas: pkKl, lokTempel: pkLokTempel, lokPendek: pkLokPendek };
}
export function pkSesi() {
  return { pk: function () { return PK; }, render: function () { render(); }, toast: function (m: unknown) { toast(m); }, saya: function () { return S.user && S.user.id; },
    cari: function (k: unknown, i: unknown) { return pkById(k, i); }, awal: function (k: string) { return pkDefault(k); },
    siapkan: function () { return PklInti.siapkanSimpan(PK.fk, PK.f || {}, pkEnvSimpan()); }, info: function (x: unknown) { return pkbKirim(x); }, bukaTautan: function (t: unknown) { return pkLokBuka(t); },
    taruh: function (k: unknown, o: unknown) { return pkPut(k, o); }, drafHapus: function () { pkDrafHapus(); }, kunciDraf: typeof PK_DRAF === 'string' ? PK_DRAF : '' };
}
export function pkFormBuka(k: string, id?: string) { PklInti.sesiForm.buka!(pkSesi(), k, id); }
export function pkSimpan() { return PklInti.sesiForm.simpan!(pkSesi()); }
