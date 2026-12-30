import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { pasang } from './pasang';
import Atas, { type DataAtas } from '../features/absensi/Atas';
import Bilah, { type DataBilah } from '../features/absensi/Bilah';
import Isi, { type DataIsi } from '../features/absensi/Isi';
import { Massal, Saring, type DataSaring } from '../features/absensi/Saring';
import RekapAtas, { type DataRekapAtas } from '../features/absensi/RekapAtas';
import { BingkaiLembar, Kaki, Log, type DataKaki, type DataLog } from '../features/absensi/Bingkai';
import Halaman, { type DataHalaman } from '../features/absensi/Halaman';
import { Peta, Zoom, type DataPeta } from '../features/absensi/Peta';
import { SelfieBingkai, type DataBingkaiSelfie } from '../features/absensi/SelfieBingkai';
import { SelfieSiswa, type DataSelfieSiswa } from '../features/absensi/SelfieSiswa';
import Kamera, { type DataKamera } from '../features/absensi/Kamera';
import Kelola, { type DataKelola } from '../features/absensi/Kelola';
import Kartu, { type DataKartu } from '../features/absensi/Kartu';
import Lembar, { type DataLembar } from '../features/absensi/Lembar';
import { SelfieHarian, SelfieLink, type DataLink, SelfieAtur, SelfiePeriksa, type DataAtur, DataPeriksa, SelfieKepalaHari, SelfieKepalaBulan, SelfieRekap, type SiswaHarian, type SiswaRekap } from '../features/absensi/Selfie';
import { AbsenSaya, ArsipPkl, Evaluasi, SegarArsip, type DataEvaluasi, type DataSaya } from '../features/absensi/arsip/Kartu';
import Rekap, { type Baris } from '../features/absensi/Rekap';

// Bundel Absensi: dimuat malas oleh js/absensi.js saat tab Isi absen, Rekap, Selfie, atau lembar Keterangan dibuka. Hitungan tetap dari js/absensi.js.
// Digambar serentak (flushSync): tanpa HTML cadangan, daftar yang terlambat muncul membuat gulir melompat ke atas.
const tampil = (el: Element, isi: ReactNode) => flushSync(() => pasang(el, isi));

(window as unknown as { AbsensiReact: object }).AbsensiReact = {
  evaluasi: (el: Element, d: DataEvaluasi) => tampil(el, <Evaluasi {...d} />),
  segarArsip: (el: Element) => tampil(el, <SegarArsip />),
  arsipPkl: (el: Element, d: { gagal: boolean; teks: string }) => tampil(el, <ArsipPkl {...d} />),
  absenSaya: (el: Element, d: DataSaya) => tampil(el, <AbsenSaya {...d} />),
  kelola: (el: Element, d: DataKelola) => tampil(el, <Kelola key={d.rombel + d.bulan} {...d} />),
  atas: (el: Element, d: DataAtas) => tampil(el, <Atas {...d} />),
  bilah: (el: Element, d: DataBilah) => tampil(el, <Bilah {...d} />),
  rekapAtas: (el: Element, d: DataRekapAtas) => tampil(el, <RekapAtas {...d} />),
  kamera: (el: Element, d: DataKamera) => tampil(el, <Kamera {...d} />),
  kartu: (el: Element, d: DataKartu) => tampil(el, <Kartu {...d} />),
  lembar: (el: Element, { judul, ...d }: DataLembar & { judul: string }) => tampil(el, <BingkaiLembar nama={judul}><Lembar {...d} /></BingkaiLembar>),
  halaman: (el: Element, d: DataHalaman) => tampil(el, <Halaman {...d} />),
  peta: (el: Element, d: DataPeta) => tampil(el, <Peta {...d} />),
  zoom: (el: Element, d: { src: string; nama: string }) => tampil(el, <Zoom {...d} />),
  selfieBingkai: (el: Element, d: DataBingkaiSelfie) => tampil(el, <SelfieBingkai {...d} />),
  selfieSiswa: (el: Element, d: DataSelfieSiswa) => tampil(el, <SelfieSiswa {...d} />),
  log: (el: Element, d: DataLog) => tampil(el, <Log {...d} />),
  kaki: (el: Element, d: DataKaki) => tampil(el, <Kaki {...d} />),
  selfieHarian: (el: Element, d: { baris: SiswaHarian[]; kunci: string }) => tampil(el, <SelfieHarian {...d} />),
  selfieRekap: (el: Element, d: { baris: SiswaRekap[]; kunci: string }) => tampil(el, <SelfieRekap {...d} />),
  selfieLink: (el: Element, d: DataLink) => tampil(el, <SelfieLink {...d} />),
  selfieKepalaHari: (el: Element, d: Parameters<typeof SelfieKepalaHari>[0]) => tampil(el, <SelfieKepalaHari {...d} />),
  selfieKepalaBulan: (el: Element, d: Parameters<typeof SelfieKepalaBulan>[0]) => tampil(el, <SelfieKepalaBulan {...d} />),
  selfiePeriksa: (el: Element, d: DataPeriksa) => tampil(el, <SelfiePeriksa {...d} />),
  selfieAtur: (el: Element, d: DataAtur) => tampil(el, <SelfieAtur {...d} />),
  isi: (el: Element, d: DataIsi) => tampil(el, <Isi {...d} />),
  saring: (el: Element, d: DataSaring) => tampil(el, <Saring {...d} />),
  massal: (el: Element, d: { belum: number }) => tampil(el, <Massal {...d} />),
  rekap: (el: Element, d: { baris: Baris[]; hadir: boolean; kunci: string }) => tampil(el, <Rekap {...d} />),
};
