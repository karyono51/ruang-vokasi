import { bacaLokasi, fotoTerlaluLama, perluBacaUlang } from '../absen-selfie/perangkat';
import { nilaiLokasi, periksa, zonaWajib } from '../absen-selfie/kirim';
// Perhitungan murni PKL (tanpa DOM dan tanpa data global). Dibangun menjadi js/pkl-inti.js, dimuat sebelum pkl.js.

export { iso, tglLibur, masukKerja, hariKerja, rekap, tanggalAlpa, nilaiAkhir, predikat } from './aturan';

/** Jarak dua koordinat dalam meter (haversine). */
export function jarak(a: number, b: number, c: number, d: number): number {
  const R = 6371000, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r;
  const h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
}

/** "-6.9175, 107.6191" atau tautan Google Maps lengkap menjadi [lintang, bujur]; null bila tidak terbaca. */
export function lokTempel(v: unknown): [number, number] | null {
  let t = String(v || '').replace(/[()]/g, '').trim();
  const h = /https?:\/\/\S+/i.exec(t);
  if (h) t = h[0];
  let m: RegExpExecArray | null = null;
  if (/^https?:\/\//i.test(t)) {
    let u = t;
    try { u = decodeURIComponent(t); } catch { /* tautan tidak utuh: pakai apa adanya */ }
    m = /!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/.exec(u)
      || /@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/.exec(u)
      || /[?&](?:q|ll|query|center|destination)=(-?\d{1,2}(?:\.\d+)?)[,+](-?\d{1,3}(?:\.\d+)?)/.exec(u);
  } else m = /^\s*(-?\d{1,3}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)\s*$/.exec(t);
  if (!m) return null;
  const la = +m[1].replace(',', '.'), ln = +m[2].replace(',', '.');
  return Math.abs(la) <= 90 && Math.abs(ln) <= 180 ? [la, ln] : null;
}

type Tugas = { status?: string; mulai?: string; selesai?: string };

/** Jurnal perlu diingatkan: PKL aktif hari ini, sudah absen masuk, tidak izin/sakit, belum ada jurnal. */
export function perluJurnal(g: Tugas | null | undefined, hari: string, tipeAbsen: string[], adaJurnal: boolean): boolean {
  if (!g || g.status !== 'aktif' || (g.mulai && hari < g.mulai) || (g.selesai && hari > g.selesai)) return false;
  if (tipeAbsen.includes('izin') || tipeAbsen.includes('sakit') || !tipeAbsen.includes('masuk')) return false;
  return !adaJurnal;
}

export { periksa } from './skema';
export { repoKueri, repoBuat, repoLewatServer, repoBaru, repoUbah, repoHapus, repoUnggahFoto, repoAmbil, repoTimpa } from './repo';
export { tabelEkspor } from './ekspor';
export * as xls from './tempatXls';
export { barisMinggu, jumlahHari, tambahHari, senin, selisihMinggu, daftarSenin, rekapMinggu } from './mingguan';
export * as impor from './impor';
export { evaluasiHarian, evaluasiPkl } from './evaluasi';
export { bolehJurnal, pertahankanCatatan } from './jurnal';
export { statusHari } from './pantau';
export { periksaPenempatan, periksaKoreksi } from './formulir';
export { cetakPdf } from './pdf';
export { cariSiswa, cariTempat, cariGuru, ringkasImpor } from './cari';
export { tglPendek, tglPanjang, hariTgl, awalJurnal, tinggiBaris } from './tanggal';
export { tugasSiswa, statusPks, kunjunganAkhir, terisi, bimbingan, masukMalam } from './penempatan';
export { pilihanTempat } from './pilihan';
export { halamanIsi, halamanKosong } from './halaman';
export { susunEkspor } from './tulisXls';
export { absenHarian } from './absenHarian';
export { saring } from './saring';
export * as tab from './susunTab';
export * as judul from './judulTab';
export * as tombol from './tombolTab';
export * as absenTab from './absenTab';
export * as tanda from './tandaAbsen';
export * as siswaData from './siswaData';
export * as beranda from './berandaData';
export * as kunci from './kunciAbsen';
export * as lain from './lain';
export * as antrean from './antrean';
export * as muat from './muat';
export * as berkas from './berkas';
export { lanjutkan } from './terapkan';
export * as template from './template';
export { siapkanSimpan } from './siapSimpan';
export * as lain2 from './siapLain';
export { susunKolom, nilaiAwal } from './kolom';
export { dataFormAbsen } from './absenForm';
export { periksaKirim, periksaLokasi } from './kirimAbsen';
export { skemaFormulir } from './skemaForm';
export { kepalaFormulir } from './layarForm';
export * as alur from './alur';
export * as sesiForm from './sesiForm';
export * as tombolForm from './tombolForm';
export * as perangkat from './perangkat';
export * as cetak from './cetakMingguan';
export * as daftar from './daftarData';
export { lembar as lembarBuku } from './bukuKerja';
export * as pdfNilai from './pdfNilai';
export * as imporBerkas from './imporBerkas';
export * as foto from './fotoPkl';
export * as petaPilih from './petaPilih';
export * as petaSetelan from './petaSetelan';
export * as lanjut from './lanjut';
export * as bagian3 from './bagian3';
export * as layarAbsen from './layarAbsen';
export * as isiForm from './isiForm';
export * as muatData from './muatData';

/** Aturan absen selfie kelas (gelombang 5), dipakai js/absen-selfie.js lewat PklInti.absen. */
export * as absen from '../absen-selfie/inti';

export const kirimAbsen = { periksa, nilaiLokasi, zonaWajib, bacaLokasi, fotoTerlaluLama, perluBacaUlang };

/** Data layar guru absen selfie, dipakai js/absen-selfie.js lewat PklInti.guruAbsen. */
export * as guruAbsen from '../absen-selfie/guru';
export * as arsipAbsen from '../absen-selfie/arsip';
export * as simpanAbsen from '../absen-selfie/simpan';
export * as petaAbsen from '../absen-selfie/petaSekolah';
export * as muatAbsen from '../absen-selfie/muat';

/** Layar dan catatan absen selfie siswa, dipakai js/absen-selfie.js lewat PklInti.selfieSiswa. */
export * as kartuSiswa from '../absen-selfie/kartu';
export * as dataSelfie from '../absen-selfie/muatData';
export * as alurKirim from '../absen-selfie/alurKirim';
export * as selfieSiswa from '../absen-selfie/siswa';
/** Tombol guru absen selfie, dipakai js/absen-selfie.js lewat PklInti.guruAksi. */
export * as guruAturan from '../absen-selfie/guruAturan';
/** Tombol guru absen selfie */
export * as guruAksi from '../absen-selfie/guruAksi';
/** Ketukan dan isian absen selfie (PklInti.selfiePeristiwa). */
export * as selfiePeristiwa from '../absen-selfie/peristiwa';
export * as guruSimpan from '../absen-selfie/guruSimpan';
export * as guruGanda from '../absen-selfie/guruGanda';
export * as guruArsip from '../absen-selfie/guruArsip';
export * as guruLayar from '../absen-selfie/guruLayar';
export * as layarSiswa from '../absen-selfie/layarSiswa';
export * as dataAbsensi from '../absensi/data';
export * as rombelAbsensi from '../absensi/rombel';
export * as rekapAbsensi from '../absensi/rekap';
export * as muatAbsensi from '../absensi/muat';
export * as layarAbsensi from '../absensi/layar';
export * as tombolAbsensi from '../absensi/tombol';
export * as pemindaiAbsensi from '../absensi/pemindai';
export * as kameraBersama from '../kamera/kamera';
export { matriksSelfie } from '../absen-selfie/matriks';
