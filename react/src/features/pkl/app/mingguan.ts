import { pkPdfSiap, PK_TH, pkAscii, pkKop, pkPdfFoot, pkPdfIdent, pkIdentSiswa, pkJurnalSiswa } from './cetakPkl';
import { pkToday, pkList, pkSlug, pkContohTersembunyi, pkNisSiswa, pkUser, pkTugasSiswa, pkNm, pkTempatNama, pkHariTempat, pkMasukKerja, pkO } from './dataOrang';
/* Cetak Jurnal Kegiatan PKL per minggu (Lampiran 2 Panduan PKL dikelompokkan Senin-Minggu), terisi dan format kosong.
   Siswa hanya mencetak jurnalnya sendiri; guru hanya siswa bimbingannya; admin, hubin, dan kepsek semua siswa sekolahnya.
   Aturan baris di ../mingguan.ts, gambar halaman di ../halaman.ts, perintah dan kartu di ../cetakMingguan.ts. */
export const PKMG = { sid: '', senin: '', jml: '6' };
export const PKMG_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const PKMG_CAT1 = 'Jurnal kegiatan disusun oleh peserta didik sebagai dokumen pekerjaan yang dilaksanakan.';
export const PKMG_CAT2 = '*) Catatan diberikan oleh pembimbing dunia kerja pada setiap kegiatan atau waktu tertentu.';

export function pkmgTambah(tgl: string, n: number) { return PklInti.tambahHari(tgl, n); }
export function pkmgSenin(tgl: string) { return PklInti.senin(tgl); }
export function pkmgTglPendek(s: string) { return PklInti.tglPendek(s); }
export function pkmgTglPanjang(s: string) { return PklInti.tglPanjang(s); }
export function pkmgHariTgl(s: string) { return PklInti.hariTgl(s, PKMG_HARI); }
/* Minggu ke-1 = minggu yang memuat tanggal Mulai penempatan. Tanpa penempatan: jurnal tertua. */
export function pkmgAwal(sid: string) { return PklInti.awalJurnal(pkTugasSiswa(sid), pkJurnalSiswa(sid) as Dok, pkToday()); }
export function pkmgNomor(sid: string, senin: string) { return PklInti.selisihMinggu(pkmgSenin(pkmgAwal(sid)), senin) + 1; }
export function pkmgRentang(R: { tgl: string }[]) { return pkmgTglPanjang(R[0]!.tgl) + ' s.d. ' + pkmgTglPanjang(R[R.length - 1]!.tgl); }
/* Senin tiap minggu PKL beberapa siswa: dari minggu pertama sampai minggu ini (atau minggu Selesai / jurnal terakhir bila lebih lambat). */
export function pkmgDaftarSenin(sids: string[]) {
  return PklInti.daftarSenin(sids.map((sid) => {
    const tg = pkTugasSiswa(sid), J = pkJurnalSiswa(sid);
    return { awal: pkmgAwal(sid), selesai: tg && tg.selesai, jurnalAkhir: J.length ? J[J.length - 1].tanggal : '' };
  }), pkToday());
}

function absenSiswa(sid: string) { return pkList('absen').filter((x) => x.sid === sid && !x.uji); }
export function pkmgBaris(sid: string, senin: string) {
  const hari: string[] = [];
  for (let i = 0; i < 7; i++) hari.push(pkmgTambah(senin, i));
  return PklInti.barisMinggu(hari, PKMG.jml as Dok, pkJurnalSiswa(sid) as Dok, absenSiswa(sid) as Dok);
}
/* tinggi baris kosong agar satu halaman muat untuk 5, 6, atau 7 hari */
export function pkmgTinggi(n: number) { return PklInti.tinggiBaris(n); }
/* Rekap satu minggu: hanya dalam periode PKL; tanpa keterangan dihitung sampai kemarin (sama dengan pkRekap). */
export function pkmgRekap(sid: string, senin: string) {
  const tg = pkTugasSiswa(sid), hr = pkHariTempat(tg && tg.tempatId);
  return PklInti.rekapMinggu(senin, absenSiswa(sid) as Dok, { mulai: tg && tg.mulai, selesai: tg && tg.selesai }, pkToday(), (t: string) => pkMasukKerja(t, hr));
}

export function pkmgKota() { return (typeof schEf === 'function' ? schEf().kota : 'Bandung'); }
export function pkmgEnv() {
  return { ascii: pkAscii, kop: pkKop, identPdf: pkPdfIdent, gayaKepala: PK_TH, cat: [PKMG_CAT1, PKMG_CAT2], hari: PKMG_HARI, nis: pkNisSiswa, identitas: pkIdentSiswa, nomor: pkmgNomor,
    baris: pkmgBaris, rekap: pkmgRekap, rentang: pkmgRentang, hariTgl: pkmgHariTgl, tglPanjang: pkmgTglPanjang, hariIni: pkToday, kota: pkmgKota, tinggi: pkmgTinggi };
}
export function pkmgHalIsi(doc: Dok, sid: string, senin: string) { return PklInti.halamanIsi(pkmgEnv() as Dok, doc, sid, senin); }
export function pkmgHalKosong(doc: Dok, sid: string, jml: Dok) { return PklInti.halamanKosong(pkmgEnv() as Dok, doc, sid, jml); }

export function pkmgCetakEnv() {
  return { st: PKMG, masuk: () => !!S.user, saya: () => S.user!.id, staf: () => isStaff(), tugas: pkTugasSiswa, jurnal: pkJurnalSiswa,
    tugasSaya: () => pkListSaya('tugas'), contoh: pkContohTersembunyi, nama: (id: string) => pkNm({ sid: id }), daftar: pkmgDaftarSenin, senin: pkmgSenin, hariIni: pkToday,
    siap: pkPdfSiap, toast, doc: pkmgBuatDoc, nomor: pkmgNomor, baris: pkmgBaris, isi: pkmgHalIsi, kosong: pkmgHalKosong, kaki: pkPdfFoot, user: pkUser, slug: pkSlug, kode: () => pkoKode(),
    tambah: pkmgTambah, pendek: pkmgTglPendek, opsi: pkO, pilihHtml: (a: string, L: Dok, c: string, o: Dok) => bpSelect(a, L, c, o).html, tempat: pkTempatNama };
}
function env() { return pkmgCetakEnv() as Dok; }
export function pkmgSiswaBoleh() { return PklInti.cetak.siswaBoleh(env()); }
export function pkmgPilih() { return PklInti.cetak.pilih(env()); }
export function pkMingguKartu() { return PklInti.cetak.kartu(env()); }
export function pkmgBuatDoc() { return new (window as Dok).jspdf.jsPDF({ unit: 'mm', format: 'a4' }); }
export function pkmgIsi() { return PklInti.cetak.isi(env()); }
export function pkmgSemua() { return PklInti.cetak.semua(env()); }
export function pkmgKosong() { return PklInti.cetak.kosong(env()); }

export function pasangMingguan() {
  document.addEventListener('click', (e) => {
    const t = e.target as Dok, b = t.closest && t.closest('[data-act^="pkl-mg-"]');
    if (!b || !S.user) return;
    const a = b.dataset.act;
    if (a === 'pkl-mg-isi') pkmgIsi(); else if (a === 'pkl-mg-semua') pkmgSemua(); else if (a === 'pkl-mg-kosong') pkmgKosong();
  });
  document.addEventListener('change', (e) => {
    const t = e.target as Dok;
    if (!t || !t.dataset || t.dataset.pkmg === undefined || !S.user) return;
    const k = t.dataset.pkmg;
    if (k === 'sid') { PKMG.sid = t.value; PKMG.senin = ''; render(); }
    else if (k === 'senin') PKMG.senin = t.value;
    else if (k === 'jml') PKMG.jml = t.value;
  });
}
